import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  computeRenderedGaze,
  createGazeSmoother,
  limitCursorStep,
  resetGazeSmoother,
  updateGazeSmoother,
} from '../utils/gazeSmoothing'

const CALIBRATION_CONFIG = {
  centerTolerance: 0.16,
  verticalTolerance: 0.20,
  minFaceSize: 0.14,
  maxFaceSize: 0.55,
  forwardThreshold: 0.55,
  gazeCenterThreshold: 0.16,
}

export const TRACKING_PROFILES = {
  standard: {
    leftThreshold: 0.42,
    rightThreshold: 0.58,
    shuffleTopThreshold: 0.34,
    zoneSwitchDelay: 0.28,
    gazeSmoothSize: 10,
    maxMissedLandmarks: 12,
    trackingLossGrace: 1.8,
    holdSeconds: 2.2,
    postCalibrationPauseSeconds: 0.65,
    trackingLostToSetupDelay: 7.0,
    trackingReacquireSeconds: 0.65,
    setupStableSeconds: 1.0,
    baselineCaptureSeconds: 0.8,
    softLossGrace: 1.8,
    holdGraceSeconds: 0.22,
    holdDecayRate: 0.55,
    targetMargin: 0.06,
    stickyTargetSeconds: 0.18,
  },
  accessible: {
    leftThreshold: 0.47,
    rightThreshold: 0.53,
    shuffleTopThreshold: 0.34,
    zoneSwitchDelay: 0.14,
    gazeSmoothSize: 7,
    maxMissedLandmarks: 24,
    trackingLossGrace: 3.0,
    holdSeconds: 1.35,
    postCalibrationPauseSeconds: 0.20,
    trackingLostToSetupDelay: 14.0,
    trackingReacquireSeconds: 0.25,
    setupStableSeconds: 0.45,
    baselineCaptureSeconds: 0.4,
    softLossGrace: 3.0,
    holdGraceSeconds: 0.50,
    holdDecayRate: 0.20,
    targetMargin: 0.24,
    stickyTargetSeconds: 0.55,
    magnetStrength: 0.28,
    maxCursorStepPerFrame: 0.065,
    outlierJumpThreshold: 0.22,
    selectQualityThreshold: 0.58,
    moveQualityThreshold: 0.28,
    selectionLockoutMs: 700,
  },
  veryAccessible: {
    leftThreshold: 0.48,
    rightThreshold: 0.52,
    shuffleTopThreshold: 0.34,
    zoneSwitchDelay: 0.10,
    gazeSmoothSize: 5,
    maxMissedLandmarks: 30,
    trackingLossGrace: 4.0,
    holdSeconds: 1.0,
    postCalibrationPauseSeconds: 0.15,
    trackingLostToSetupDelay: 18.0,
    trackingReacquireSeconds: 0.20,
    setupStableSeconds: 0.35,
    baselineCaptureSeconds: 0.3,
    softLossGrace: 4.0,
    holdGraceSeconds: 0.65,
    holdDecayRate: 0.15,
    targetMargin: 0.28,
    stickyTargetSeconds: 0.75,
    magnetStrength: 0.32,
    maxCursorStepPerFrame: 0.06,
    outlierJumpThreshold: 0.20,
    selectQualityThreshold: 0.50,
    moveQualityThreshold: 0.24,
    selectionLockoutMs: 700,
  },
}

const TRACKING_PRESETS = TRACKING_PROFILES

const TRACKING_CONFIG = {
  ...TRACKING_PROFILES.accessible,
  leftThreshold: 0.42,
  rightThreshold: 0.58,
  shuffleTopThreshold: 0.34,
  headRecoveryMoveThreshold: 0.055,
  headRecoveryStableThreshold: 0.014,
  headRecoveryDisplacementX: 0.12,
  headRecoveryDisplacementY: 0.11,
  headRecoveryStableSeconds: 0.55,
  controlDeadzoneX: 0.006,
  controlDeadzoneY: 0.008,
  outputSmoothing: 0.22,
}

const CONTROL_GAINS = {
  eyePrimary: 7.4,
  eyeFallback: 3.4,
  head: 0.12,
  headY: 1.9,
  eyeFallbackY: 1.25,
  irisY: 2.9,
}

const STATUS = {
  idle: 'idle',
  setup: 'setup',
  awaitingConfirmation: 'awaitingConfirmation',
  gazeCenterCapture: 'gazeCenterCapture',
  readyPause: 'readyPause',
  tracking: 'tracking',
  softLost: 'softLost',
  reacquiring: 'reacquiring',
  trackingLost: 'trackingLost',
  error: 'error',
}

function averagePoint(landmarks, indices) {
  let x = 0
  let y = 0
  let count = 0
  for (const index of indices) {
    const point = landmarks[index]
    if (point) {
      x += point.x
      y += point.y
      count += 1
    }
  }
  return count ? { x: x / count, y: y / count } : null
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max)
}

function applyDeadzone(value, deadzone) {
  if (Math.abs(value) <= deadzone) return 0
  return Math.sign(value) * (Math.abs(value) - deadzone)
}

function median(values) {
  const sorted = values.filter(Number.isFinite).sort((a, b) => a - b)
  if (!sorted.length) return null
  return sorted[Math.floor(sorted.length / 2)]
}

export function getTrackingQuality(metrics = {}, previousMetrics = null, state = STATUS.tracking, profile = TRACKING_PROFILES.accessible) {
  const reasons = []
  if (!metrics.faceDetected) {
    return {
      score: 0,
      level: 'weak',
      reasons: ['face-missing'],
      canMoveCursor: false,
      canSelect: false,
      irisConfidence: 0,
      eyeConfidence: 0,
      headConfidence: 0,
    }
  }

  const selectQualityThreshold = profile.selectQualityThreshold ?? 0.62
  const moveQualityThreshold = profile.moveQualityThreshold ?? 0.35
  const hasEyes = Boolean(metrics.leftEye && metrics.rightEye)
  const irisConfidence = metrics.irisAvailable ? 1 : 0
  const eyeConfidence = hasEyes ? 1 : 0
  const sizeConfidence = metrics.sizeOk ? 1 : 0.45
  const headConfidence = clamp(metrics.forwardScore ?? (metrics.headFacingForward ? 0.70 : 0.50), 0, 1)
  let stabilityConfidence = 0.8
  const previousFaceCenter = previousMetrics?.faceCenter || previousMetrics
  if (previousFaceCenter) {
    const motion = Math.hypot(metrics.faceCenter.x - previousFaceCenter.x, metrics.faceCenter.y - previousFaceCenter.y)
    stabilityConfidence = 1 - clamp(motion / 0.10, 0, 1)
    if (motion > 0.10) reasons.push('face-moving')
  }
  if (!hasEyes) reasons.push('eyes-weak')
  if (!metrics.irisAvailable) reasons.push('iris-missing')
  if (!metrics.sizeOk) reasons.push('face-size')
  if (state === STATUS.softLost || state === STATUS.reacquiring) reasons.push(state)

  const score = clamp(
    0.24 +
    eyeConfidence * 0.24 +
    irisConfidence * 0.10 +
    sizeConfidence * 0.12 +
    headConfidence * 0.12 +
    stabilityConfidence * 0.18,
    0,
    1,
  )
  const level = score >= selectQualityThreshold ? 'strong' : score >= moveQualityThreshold ? 'medium' : 'weak'

  return {
    score,
    level,
    reasons,
    canMoveCursor: score >= moveQualityThreshold && hasEyes,
    canSelect: score >= selectQualityThreshold && hasEyes && state === STATUS.tracking,
    irisConfidence,
    eyeConfidence,
    headConfidence,
  }
}

export function computeAccessibleGazeOffset(metrics = {}, baseline = {}, quality = {}) {
  const qualityScore = typeof quality === 'number' ? quality : quality.score || 0
  const irisConfidence = typeof quality === 'number' ? (metrics.irisAvailable ? 1 : 0) : quality.irisConfidence || 0
  const eyeConfidence = typeof quality === 'number' ? (metrics.leftEye && metrics.rightEye ? 1 : 0) : quality.eyeConfidence || 0
  if (!baseline || !metrics.leftEye || !metrics.rightEye) {
    const headX = metrics.faceCenter ? metrics.faceCenter.x - (baseline?.faceCenterX ?? 0.5) : 0
    const headY = metrics.faceCenter ? metrics.faceCenter.y - (baseline?.faceCenterY ?? 0.5) : 0
    return { x: headX * 1.15, y: headY * 1.25, usingIris: false, usingEyeFallback: false, usingHeadFallback: true }
  }

  const currentEyeCenterX = (metrics.leftEye.x + metrics.rightEye.x) / 2
  const currentEyeCenterY = (metrics.leftEye.y + metrics.rightEye.y) / 2
  const eyeX = currentEyeCenterX - baseline.eyeCenterX
  const eyeY = currentEyeCenterY - baseline.eyeCenterY
  const headX = metrics.faceCenter.x - baseline.faceCenterX
  const headY = metrics.faceCenter.y - baseline.faceCenterY
  let irisX = 0
  let irisY = 0
  let usingIris = false

  if (
    baseline.irisAvailable &&
    metrics.irisAvailable &&
    metrics.leftIris &&
    metrics.rightIris &&
    metrics.leftEye &&
    metrics.rightEye &&
    metrics.leftEyeOuter &&
    metrics.leftEyeInner &&
    metrics.rightEyeOuter &&
    metrics.rightEyeInner
  ) {
    const leftEyeWidth = Math.max(Math.abs(metrics.leftEyeOuter.x - metrics.leftEyeInner.x), 0.0001)
    const rightEyeWidth = Math.max(Math.abs(metrics.rightEyeOuter.x - metrics.rightEyeInner.x), 0.0001)
    const leftRelX = (metrics.leftIris.x - metrics.leftEye.x) / leftEyeWidth
    const rightRelX = (metrics.rightIris.x - metrics.rightEye.x) / rightEyeWidth
    const leftRelY = (metrics.leftIris.y - metrics.leftEye.y) / leftEyeWidth
    const rightRelY = (metrics.rightIris.y - metrics.rightEye.y) / rightEyeWidth
    irisX = ((leftRelX + rightRelX) / 2) - ((baseline.leftIrisRelativeX + baseline.rightIrisRelativeX) / 2)
    irisY = ((leftRelY + rightRelY) / 2) - ((baseline.leftIrisRelativeY + baseline.rightIrisRelativeY) / 2)
    usingIris = Number.isFinite(irisX) && Math.abs(irisX) < 1.5
  }

  let irisWeight = 0
  let eyeWeight = 0
  let headWeight = 1
  if (usingIris && irisConfidence >= 0.75 && qualityScore >= 0.75) {
    irisWeight = 0.78
    eyeWeight = 0.17
    headWeight = 0.05
  } else if (usingIris && qualityScore >= 0.45) {
    irisWeight = 0.58
    eyeWeight = 0.30
    headWeight = 0.12
  } else if (eyeConfidence > 0 && metrics.faceDetected) {
    irisWeight = 0
    eyeWeight = 0.55
    headWeight = 0.45
  }

  return {
    x: irisX * CONTROL_GAINS.eyePrimary * irisWeight + eyeX * CONTROL_GAINS.eyeFallback * eyeWeight + headX * 1.1 * headWeight,
    y: irisY * CONTROL_GAINS.irisY * irisWeight + eyeY * CONTROL_GAINS.eyeFallbackY * eyeWeight + headY * CONTROL_GAINS.headY * headWeight,
    usingIris,
    usingEyeFallback: eyeWeight > 0,
    usingHeadFallback: headWeight > 0,
  }
}

export function useAdaptiveGazeSmoothing(rawGaze, quality, speed, targetInfo = {}) {
  const qualityScore = typeof quality === 'number' ? quality : quality?.score || 0
  const nearTarget = Boolean(targetInfo?.zone && targetInfo.zone !== 'center')
  if (qualityScore < 0.45) return nearTarget ? 0.10 : 0.07
  if (speed > 0.08) return qualityScore > 0.75 ? 0.58 : 0.42
  if (speed > 0.035) return qualityScore > 0.75 ? 0.42 : 0.30
  return qualityScore > 0.75 ? 0.24 : 0.18
}

function getAdaptiveSmoothing(speed, quality, targetInfo = {}) {
  return useAdaptiveGazeSmoothing(null, quality, speed, targetInfo)
}

export function computeMagneticTarget(gazePoint, targetRegions, profile = {}, previousTarget = null, now = 0) {
  if (!targetRegions || !gazePoint) return { zone: null, center: null, distance: Infinity, inside: false, near: false, sticky: false }
  const margin = profile.targetMargin ?? 0.10
  let best = null
  for (const [zone, region] of Object.entries(targetRegions)) {
    if (!region) continue
    const x1 = region.x1 ?? region.left ?? 0
    const y1 = region.y1 ?? region.top ?? 0
    const x2 = region.x2 ?? region.right ?? 1
    const y2 = region.y2 ?? region.bottom ?? 1
    const pad = region.pad ?? margin
    const center = { x: region.centerX ?? (x1 + x2) / 2, y: region.centerY ?? (y1 + y2) / 2 }
    const inside = gazePoint.x >= x1 && gazePoint.x <= x2 && gazePoint.y >= y1 && gazePoint.y <= y2
    const near = gazePoint.x >= x1 - pad && gazePoint.x <= x2 + pad && gazePoint.y >= y1 - pad && gazePoint.y <= y2 + pad
    const distance = Math.hypot(gazePoint.x - center.x, gazePoint.y - center.y)
    if ((inside || near) && (!best || distance < best.distance)) {
      best = { zone, center, distance, inside, near, sticky: false }
    }
  }

  if (!best && previousTarget?.zone && previousTarget.expiresAt && now <= previousTarget.expiresAt) {
    return { ...previousTarget, sticky: true, near: true }
  }
  return best || { zone: null, center: null, distance: Infinity, inside: false, near: false, sticky: false }
}

function targetZoneFromRegions(gazeX, gazeY, targetRegions, profile, previousTarget, now) {
  if (!targetRegions) return null
  return computeMagneticTarget({ x: gazeX, y: gazeY }, targetRegions, profile, previousTarget, now).zone
}

export function updateDwellProgress({
  currentTarget,
  previousTarget,
  deltaSeconds,
  quality,
  isNearTarget,
  selectionEnabled,
  presentationReady,
  progress,
  holdSeconds,
  holdGraceSeconds,
  holdDecayRate,
  graceRemainingSeconds = 0,
  profile = {},
}) {
  const qualityLevel = quality?.level || (quality?.score >= 0.75 ? 'strong' : quality?.score >= 0.45 ? 'medium' : 'weak')
  const target = currentTarget || previousTarget || 'center'
  if (!selectionEnabled || !presentationReady) {
    return { target, progress, completed: false, paused: true, reason: presentationReady ? 'selection-disabled' : 'presentation-active' }
  }
  if (!currentTarget || currentTarget === 'center') {
    const decay = isNearTarget || graceRemainingSeconds > 0 ? holdDecayRate * 0.55 : holdDecayRate * 1.4
    const nextProgress = clamp(progress - (deltaSeconds * decay) / holdSeconds, 0, 1)
    return { target: previousTarget || 'center', progress: nextProgress, completed: false, paused: true, reason: 'off-target' }
  }
  if (qualityLevel === 'medium') {
    const mediumRate = profile?.holdSeconds <= 1.05 ? 0.35 : 0.12
    const nextProgress = clamp(progress + (deltaSeconds * mediumRate) / holdSeconds, 0, 1)
    return { target, progress: nextProgress, completed: false, paused: true, reason: 'quality-medium' }
  }
  if (qualityLevel === 'weak') {
    const nextProgress = clamp(progress - (deltaSeconds * holdDecayRate * 0.35) / holdSeconds, 0, 1)
    return { target, progress: nextProgress, completed: false, paused: true, reason: 'quality-weak' }
  }
  const nextProgress = clamp(progress + deltaSeconds / holdSeconds, 0, 1)
  return {
    target,
    progress: nextProgress,
    completed: nextProgress >= 1,
    paused: false,
    reason: 'dwelling',
    holdGraceSeconds,
  }
}

export function updateDwellIntent(args = {}) {
  return updateDwellProgress(args)
}

function cameraDebugPanelEnabled() {
  if (typeof import.meta === 'undefined' || !import.meta.env?.DEV) return false
  if (typeof window === 'undefined') return false
  return window.localStorage?.getItem('storyApp:cameraDebugPanel') === 'true'
}

function evaluateFaceMetrics(landmarks) {
  if (!landmarks || landmarks.length === 0) {
    return {
      faceDetected: false,
      centered: false,
      verticalCentered: false,
      sizeOk: false,
      headFacingForward: false,
      gazeCentered: false,
      faceSize: 0,
      faceCenter: { x: 0.5, y: 0.5 },
      gazeOffsetX: 0,
      gazeOffsetY: 0,
      irisAvailable: false,
      eyePoints: [],
      leftEye: null,
      rightEye: null,
      leftIris: null,
      rightIris: null,
      chin: null,
      noseTip: null,
      leftEyeOuter: null,
      leftEyeInner: null,
      rightEyeOuter: null,
      rightEyeInner: null,
    }
  }

  const leftEye = averagePoint(landmarks, [33, 133, 159, 145, 153, 154, 155, 173])
  const rightEye = averagePoint(landmarks, [362, 263, 386, 374, 380, 381, 382, 390])
  const leftIris = averagePoint(landmarks, [468, 469, 470, 471, 472])
  const rightIris = averagePoint(landmarks, [473, 474, 475, 476, 477])
  const noseTip = landmarks[1] || landmarks[4] || null
  const chin = landmarks[152] || null
  const leftEyeOuter = landmarks[33] || null
  const leftEyeInner = landmarks[133] || null
  const rightEyeOuter = landmarks[263] || null
  const rightEyeInner = landmarks[362] || null

  const hasEyes = !!leftEye && !!rightEye
  const hasIris = !!leftIris && !!rightIris
  const hasNose = !!noseTip

  if (!hasEyes || !hasNose) {
    return {
      faceDetected: false,
      centered: false,
      verticalCentered: false,
      sizeOk: false,
      headFacingForward: false,
      gazeCentered: false,
      faceSize: 0,
      faceCenter: { x: 0.5, y: 0.5 },
      gazeOffsetX: 0,
      gazeOffsetY: 0,
      irisAvailable: false,
      eyePoints: [],
      leftEye: null,
      rightEye: null,
      leftIris: null,
      rightIris: null,
      chin: null,
      noseTip: null,
      leftEyeOuter: null,
      leftEyeInner: null,
      rightEyeOuter: null,
      rightEyeInner: null,
    }
  }

  const minX = Math.min(...landmarks.map((p) => p.x))
  const maxX = Math.max(...landmarks.map((p) => p.x))
  const minY = Math.min(...landmarks.map((p) => p.y))
  const maxY = Math.max(...landmarks.map((p) => p.y))
  const faceCenter = { x: (minX + maxX) / 2, y: (minY + maxY) / 2 }
  const faceWidth = maxX - minX
  const faceHeight = maxY - minY
  const faceSize = Math.max(faceWidth, faceHeight)

  const centered = Math.abs(faceCenter.x - 0.5) <= CALIBRATION_CONFIG.centerTolerance
  const verticalCentered = Math.abs(faceCenter.y - 0.5) <= CALIBRATION_CONFIG.verticalTolerance
  const sizeOk = faceSize >= CALIBRATION_CONFIG.minFaceSize && faceSize <= CALIBRATION_CONFIG.maxFaceSize

  const eyeVerticalDiff = Math.abs(leftEye.y - rightEye.y)
  const eyeRotateScore = 1 - clamp(eyeVerticalDiff / 0.06, 0, 1)

  const eyeMidX = (leftEye.x + rightEye.x) / 2
  const noseOffset = Math.abs(eyeMidX - noseTip.x)
  const noseAlignmentScore = 1 - clamp(noseOffset / 0.08, 0, 1)

  const forwardScore = clamp(eyeRotateScore * 0.55 + noseAlignmentScore * 0.45, 0, 1)
  const headFacingForward = forwardScore >= CALIBRATION_CONFIG.forwardThreshold

  // Compute iris relative position (normalized by eye width)
  const leftEyeWidth =
    leftEyeOuter && leftEyeInner
      ? Math.max(Math.abs(leftEyeOuter.x - leftEyeInner.x), 0.0001)
      : 0.0001
  const rightEyeWidth =
    rightEyeOuter && rightEyeInner
      ? Math.max(Math.abs(rightEyeOuter.x - rightEyeInner.x), 0.0001)
      : 0.0001

  const leftIrisRelativeX = hasIris ? (leftIris.x - leftEye.x) / leftEyeWidth : 0
  const rightIrisRelativeX = hasIris ? (rightIris.x - rightEye.x) / rightEyeWidth : 0
  const gazeOffsetX = hasIris ? (leftIrisRelativeX + rightIrisRelativeX) / 2 : 0
  const leftIrisRelativeY = hasIris ? (leftIris.y - leftEye.y) / leftEyeWidth : 0
  const rightIrisRelativeY = hasIris ? (rightIris.y - rightEye.y) / rightEyeWidth : 0
  const gazeOffsetY = hasIris ? (leftIrisRelativeY + rightIrisRelativeY) / 2 : 0
  const gazeCentered = hasIris
    ? Math.abs(gazeOffsetX) <= CALIBRATION_CONFIG.gazeCenterThreshold
    : true

  const eyePoints = [
    { x: leftEye.x, y: leftEye.y, label: 'Left eye' },
    { x: rightEye.x, y: rightEye.y, label: 'Right eye' },
  ]
  if (hasIris) {
    eyePoints.push({ x: leftIris.x, y: leftIris.y, label: 'Left iris' })
    eyePoints.push({ x: rightIris.x, y: rightIris.y, label: 'Right iris' })
  }

  return {
    faceDetected: true,
    centered,
    verticalCentered,
    sizeOk,
    headFacingForward,
    gazeCentered,
    faceSize,
    faceCenter,
    gazeOffsetX,
    gazeOffsetY,
    forwardScore,
    noseOffset,
    irisAvailable: hasIris,
    eyePoints,
    leftEye,
    rightEye,
    leftIris,
    rightIris,
    chin,
    noseTip,
    leftEyeOuter,
    leftEyeInner,
    rightEyeOuter,
    rightEyeInner,
  }
}

export default function CameraTracker({
  onLeftHold,
  onRightHold,
  onShuffleHold,
  enabled,
  selectionEnabled = true,
  setGazeDirection,
  setGazeX,
  setGazeY,
  onProgressChange,
  trackingProfile = 'accessible',
  dwellSeconds,
  reacquireMode = 'soft',
  targetRegions = null,
  onTrackingQualityChange,
  onTrackingStateChange,
  onGazeTargetChange,
  onSoftLossChange,
  magneticTargetsEnabled = true,
  choicePresentationActive = false,
}) {
  const MEDIA_PIPE_BASE = '/vendor/mediapipe'
  const activeTrackingConfig = useMemo(() => {
    const preset = TRACKING_PRESETS[trackingProfile] || TRACKING_PRESETS.accessible
    return {
      ...TRACKING_CONFIG,
      ...preset,
      holdSeconds: Number.isFinite(dwellSeconds) ? dwellSeconds : preset.holdSeconds,
    }
  }, [dwellSeconds, trackingProfile])
  const videoRef = useRef(null)
  const streamRef = useRef(null)
  const rafRef = useRef(null)
  const landmarksRef = useRef(null)
  const faceMeshRef = useRef(null)
  const faceMeshCameraRef = useRef(null)
  const callbacksRef = useRef({
    onLeftHold: () => {},
    onRightHold: () => {},
    onShuffleHold: () => {},
    setGazeDirection: () => {},
    setGazeX: () => {},
    setGazeY: () => {},
    onProgressChange: () => {},
    onTrackingQualityChange: () => {},
    onTrackingStateChange: () => {},
    onGazeTargetChange: () => {},
    onSoftLossChange: () => {},
  })
  const configRef = useRef(activeTrackingConfig)
  const targetRegionsRef = useRef(targetRegions)
  const magneticTargetsEnabledRef = useRef(magneticTargetsEnabled)
  const choicePresentationActiveRef = useRef(choicePresentationActive)
  const gazeBufferRef = useRef([])
  const gazeYBufferRef = useRef([])
  const baselineSamplesRef = useRef([])
  const baselineCaptureStartRef = useRef(null)
  const readyPauseStartRef = useRef(null)
  const draggingPointRef = useRef(null)
  const selectionEnabledRef = useRef(selectionEnabled)
  const calibrationUpdateCounterRef = useRef(0)
  const missingTargetRegionsWarningRef = useRef(false)
  const attachVideoRef = useCallback((node) => {
    videoRef.current = node
    if (node && streamRef.current) {
      node.srcObject = streamRef.current
      node.muted = true
      node.playsInline = true
      node.play().catch(() => {})
    }
  }, [])
  const confirmedZoneRef = useRef('center')
  const pendingZoneRef = useRef({ candidate: 'center', startedAt: null })
  const holdZoneRef = useRef('center')
  const holdDurationRef = useRef(0)
  const lastTickTimeRef = useRef(null)
  const missedLandmarksRef = useRef(0)
  const lostTrackingStartRef = useRef(null)
  const trackingReacquireStartRef = useRef(null)
  const stateRef = useRef(STATUS.idle)
  const setupStableTimeRef = useRef(0)
  const baselineRef = useRef(null)
  const neutralBiasRef = useRef(0)
  const neutralBiasFrameCountRef = useRef(0)
  const neutralBiasCalibratedRef = useRef(false)
  const faceMapRef = useRef(null)
  const smoothedCenterRef = useRef({ x: 0.5, y: 0.5 })
  const smoothedSizeRef = useRef(0)
  const headRecoveryRef = useRef({ active: false, stableSeconds: 0, lastCenter: null })
  const smoothedGazeOutputRef = useRef({ x: 0.5, y: 0.5 })
  const controlGazeOutputRef = useRef({ x: 0.5, y: 0.5 })
  const gazeSmootherRef = useRef(createGazeSmoother(activeTrackingConfig))
  const magneticTargetRef = useRef(null)
  const previousMetricsRef = useRef(null)
  const quickRebaselineSamplesRef = useRef([])
  const softLossActiveRef = useRef(false)
  const lastGazeTargetRef = useRef(null)
  const lastQualityCallbackRef = useRef(0)
  const lastUiUpdateRef = useRef(0)
  const holdGraceUntilRef = useRef(null)
  const selectionLockoutUntilRef = useRef(0)
  const diagnosticsRef = useRef({
    trackingQuality: 0,
    lossReason: '',
    softLossCount: 0,
    hardLossCount: 0,
    reacquireSamples: [],
    baselineCreatedAt: null,
    usingIris: false,
    usingEyeFallback: false,
    usingHeadFallback: false,
  })
  const [state, setState] = useState(STATUS.idle)
  const [error, setErrorState] = useState(null)
  const [started, setStarted] = useState(false)
  const [retryCount, setRetryCount] = useState(0)

  const setStateWithRef = (next) => {
    if (stateRef.current !== next) callbacksRef.current.onTrackingStateChange(next)
    stateRef.current = next
    setState(next)
  }

  const [faceMetrics, setFaceMetrics] = useState({
    faceDetected: false,
    centered: false,
    verticalCentered: false,
    sizeOk: false,
    headFacingForward: false,
    gazeCentered: false,
    faceSize: 0,
    faceCenter: { x: 0.5, y: 0.5 },
    gazeOffsetX: 0,
    gazeOffsetY: 0,
    irisAvailable: false,
    eyePoints: [],
    leftEye: null,
    rightEye: null,
    leftIris: null,
    rightIris: null,
    chin: null,
    noseTip: null,
    leftEyeOuter: null,
    leftEyeInner: null,
    rightEyeOuter: null,
    rightEyeInner: null,
  })
  const [, setGazeDirectionState] = useState(null)
  const [, setGazeXState] = useState(0.5)
  const [, setProgress] = useState(0)
  const [debugInfo, setDebugInfo] = useState({
    state: STATUS.idle,
    faceDetected: false,
    irisAvailable: false,
    baselineExists: false,
    eyeDeltaPrimary: 0,
    eyeDeltaFallback: 0,
    headDelta: 0,
    controlOffset: 0,
    gazeX: 0.5,
    candidateZone: 'center',
    usingPrimaryIris: false,
    trackingQuality: 0,
    lossReason: '',
    currentProfile: 'accessible',
    currentDwellSeconds: TRACKING_PRESETS.accessible.holdSeconds,
  })
  const [showEyeMarkers, setShowEyeMarkers] = useState(false)
  const [calibrationPoints, setCalibrationPoints] = useState({
    leftEye: { x: 0.3, y: 0.4 },
    rightEye: { x: 0.7, y: 0.4 },
    nose: { x: 0.5, y: 0.5 },
    chin: { x: 0.5, y: 0.7 },
  })
  const [baseline, setBaseline] = useState(null)
  const [draggingPoint, setDraggingPoint] = useState(null)
  const [setupStableTime, setSetupStableTime] = useState(0)

	  useEffect(() => {
	    callbacksRef.current = {
	      onLeftHold: onLeftHold || (() => {}),
	      onRightHold: onRightHold || (() => {}),
	      onShuffleHold: onShuffleHold || (() => {}),
	      setGazeDirection: setGazeDirection || (() => {}),
	      setGazeX: setGazeX || (() => {}),
	      setGazeY: setGazeY || (() => {}),
	      onProgressChange: onProgressChange || (() => {}),
      onTrackingQualityChange: onTrackingQualityChange || (() => {}),
      onTrackingStateChange: onTrackingStateChange || (() => {}),
      onGazeTargetChange: onGazeTargetChange || (() => {}),
      onSoftLossChange: onSoftLossChange || (() => {}),
	    }
	  }, [onLeftHold, onRightHold, onShuffleHold, setGazeDirection, setGazeX, setGazeY, onProgressChange, onTrackingQualityChange, onTrackingStateChange, onGazeTargetChange, onSoftLossChange])

  useEffect(() => {
    configRef.current = activeTrackingConfig
    gazeSmootherRef.current.profile = activeTrackingConfig
  }, [activeTrackingConfig])

  useEffect(() => {
    targetRegionsRef.current = targetRegions
    if (
      !targetRegions &&
      !missingTargetRegionsWarningRef.current &&
      typeof import.meta !== 'undefined' &&
      import.meta.env?.DEV
    ) {
      console.warn('[CameraTracker] targetRegions missing; falling back to loose threshold targeting.')
      missingTargetRegionsWarningRef.current = true
    }
  }, [targetRegions])

  useEffect(() => {
    magneticTargetsEnabledRef.current = magneticTargetsEnabled
  }, [magneticTargetsEnabled])

  useEffect(() => {
    choicePresentationActiveRef.current = choicePresentationActive
  }, [choicePresentationActive])

  useEffect(() => {
    selectionEnabledRef.current = selectionEnabled
  }, [selectionEnabled])

  useEffect(() => {
    draggingPointRef.current = draggingPoint
  }, [draggingPoint])

  const resetCameraState = () => {
    landmarksRef.current = null
    missedLandmarksRef.current = 0
    gazeBufferRef.current = []
    gazeYBufferRef.current = []
    baselineSamplesRef.current = []
    baselineCaptureStartRef.current = null
    readyPauseStartRef.current = null
    calibrationUpdateCounterRef.current = 0
    confirmedZoneRef.current = 'center'
    pendingZoneRef.current = { candidate: 'center', startedAt: null }
    holdZoneRef.current = 'center'
    holdDurationRef.current = 0
    lastTickTimeRef.current = null
    lostTrackingStartRef.current = null
    trackingReacquireStartRef.current = null
    setupStableTimeRef.current = 0
    baselineRef.current = null
    neutralBiasRef.current = 0
    neutralBiasFrameCountRef.current = 0
    neutralBiasCalibratedRef.current = false
    faceMapRef.current = null
    smoothedCenterRef.current = { x: 0.5, y: 0.5 }
    smoothedSizeRef.current = 0
    headRecoveryRef.current = { active: false, stableSeconds: 0, lastCenter: null }
    smoothedGazeOutputRef.current = { x: 0.5, y: 0.5 }
    controlGazeOutputRef.current = { x: 0.5, y: 0.5 }
    resetGazeSmoother(gazeSmootherRef.current, { x: 0.5, y: 0.5 })
    magneticTargetRef.current = null
    previousMetricsRef.current = null
    quickRebaselineSamplesRef.current = []
    softLossActiveRef.current = false
    lastGazeTargetRef.current = null
    lastQualityCallbackRef.current = 0
    holdGraceUntilRef.current = null
    selectionLockoutUntilRef.current = 0
    diagnosticsRef.current = {
      trackingQuality: 0,
      lossReason: '',
      softLossCount: 0,
      hardLossCount: 0,
      reacquireSamples: [],
      baselineCreatedAt: null,
      usingIris: false,
      usingEyeFallback: false,
      usingHeadFallback: false,
    }
    setDraggingPoint(null)
    setFaceMetrics({
      faceDetected: false,
      centered: false,
      verticalCentered: false,
      sizeOk: false,
      headFacingForward: false,
      gazeCentered: false,
      faceSize: 0,
      faceCenter: { x: 0.5, y: 0.5 },
      gazeOffsetX: 0,
      gazeOffsetY: 0,
      irisAvailable: false,
      eyePoints: [],
      leftEye: null,
      rightEye: null,
      leftIris: null,
      rightIris: null,
      chin: null,
      noseTip: null,
      leftEyeOuter: null,
      leftEyeInner: null,
      rightEyeOuter: null,
      rightEyeInner: null,
    })
    setGazeDirectionState(null)
    setProgress(0)
    setSetupStableTime(0)
    callbacksRef.current.onProgressChange(0)
    callbacksRef.current.setGazeDirection(null)
    callbacksRef.current.setGazeY(0.5)
    setBaseline(null)
    setCalibrationPoints({
      leftEye: { x: 0.3, y: 0.4 },
      rightEye: { x: 0.7, y: 0.4 },
      nose: { x: 0.5, y: 0.5 },
      chin: { x: 0.5, y: 0.7 },
    })
    setDraggingPoint(null)
  }

  const stopCameraSession = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current)
    rafRef.current = null
    if (faceMeshCameraRef.current) {
      faceMeshCameraRef.current.stop()
      faceMeshCameraRef.current = null
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop())
      streamRef.current = null
    }
    if (faceMeshRef.current) {
      try { faceMeshRef.current.close() } catch { /* ignore */ }
      faceMeshRef.current = null
    }
  }

  const quickRebaselineFromCurrentFace = (metrics, reason = 'quick-recenter') => {
    const samples = quickRebaselineSamplesRef.current.length
      ? quickRebaselineSamplesRef.current
      : metrics?.leftEye && metrics?.rightEye
        ? [metrics]
        : []
    if (!samples.length) return false
    const pointMedian = (getter, fallback) => {
      const xs = samples.map((sample) => getter(sample)?.x).filter(Number.isFinite)
      const ys = samples.map((sample) => getter(sample)?.y).filter(Number.isFinite)
      return xs.length && ys.length ? { x: median(xs), y: median(ys) } : fallback
    }
    const sampleMetrics = metrics || samples[samples.length - 1]
    const leftEye = pointMedian((sample) => sample.leftEye, sampleMetrics.leftEye)
    const rightEye = pointMedian((sample) => sample.rightEye, sampleMetrics.rightEye)
    const faceCenter = pointMedian((sample) => sample.faceCenter, sampleMetrics.faceCenter)
    const leftEyeWidths = samples.map((sample) => sample.leftEyeOuter && sample.leftEyeInner
      ? Math.max(Math.abs(sample.leftEyeOuter.x - sample.leftEyeInner.x), 0.0001)
      : null).filter(Number.isFinite)
    const rightEyeWidths = samples.map((sample) => sample.rightEyeOuter && sample.rightEyeInner
      ? Math.max(Math.abs(sample.rightEyeOuter.x - sample.rightEyeInner.x), 0.0001)
      : null).filter(Number.isFinite)
    const leftEyeWidth = median(leftEyeWidths) || baselineRef.current?.leftEyeWidth || 0.0001
    const rightEyeWidth = median(rightEyeWidths) || baselineRef.current?.rightEyeWidth || 0.0001
    const irisSamples = samples.filter((sample) => sample.irisAvailable && sample.leftIris && sample.rightIris)
    const irisAvailable = irisSamples.length >= samples.length * 0.35
    const leftIris = pointMedian((sample) => sample.leftIris, sampleMetrics.leftIris)
    const rightIris = pointMedian((sample) => sample.rightIris, sampleMetrics.rightIris)
    const nextBaseline = {
      ...(baselineRef.current || {}),
      leftEye,
      rightEye,
      nose: sampleMetrics.noseTip || baselineRef.current?.nose || calibrationPoints.nose,
      chin: sampleMetrics.chin || baselineRef.current?.chin || calibrationPoints.chin,
      eyeCenterX: (leftEye.x + rightEye.x) / 2,
      eyeCenterY: (leftEye.y + rightEye.y) / 2,
      faceCenterX: faceCenter.x,
      faceCenterY: faceCenter.y,
      leftEyeWidth,
      rightEyeWidth,
      irisAvailable,
      leftIrisRelativeX: irisAvailable && leftIris ? (leftIris.x - leftEye.x) / leftEyeWidth : null,
      rightIrisRelativeX: irisAvailable && rightIris ? (rightIris.x - rightEye.x) / rightEyeWidth : null,
      leftIrisRelativeY: irisAvailable && leftIris ? (leftIris.y - leftEye.y) / leftEyeWidth : null,
      rightIrisRelativeY: irisAvailable && rightIris ? (rightIris.y - rightEye.y) / rightEyeWidth : null,
    }
    baselineRef.current = nextBaseline
    setBaseline(nextBaseline)
    diagnosticsRef.current.baselineCreatedAt = performance.now()
    gazeBufferRef.current = []
    gazeYBufferRef.current = []
    quickRebaselineSamplesRef.current = []
    neutralBiasRef.current = 0
    neutralBiasFrameCountRef.current = 0
    neutralBiasCalibratedRef.current = false
    diagnosticsRef.current.baselineCreatedAt = performance.now()
    diagnosticsRef.current.lossReason = reason
    return true
  }

  const enterSoftLoss = (reason, currentTime) => {
    if (!lostTrackingStartRef.current) lostTrackingStartRef.current = currentTime
    diagnosticsRef.current.lossReason = reason
    diagnosticsRef.current.softLossCount += softLossActiveRef.current ? 0 : 1
    softLossActiveRef.current = true
    callbacksRef.current.onSoftLossChange(true)
    quickRebaselineSamplesRef.current = []
    return STATUS.softLost
  }

  const enterReacquiring = (reason, currentTime) => {
    diagnosticsRef.current.lossReason = reason
    if (!trackingReacquireStartRef.current) {
      trackingReacquireStartRef.current = currentTime
      diagnosticsRef.current.reacquireStartedAt = currentTime
      quickRebaselineSamplesRef.current = []
    }
    return STATUS.reacquiring
  }

  const enterHardLoss = (reason, currentTime) => {
    diagnosticsRef.current.lossReason = reason
    diagnosticsRef.current.hardLossCount += 1
    callbacksRef.current.onSoftLossChange(false)
    softLossActiveRef.current = false
    lostTrackingStartRef.current = currentTime
    trackingReacquireStartRef.current = null
    quickRebaselineSamplesRef.current = []
    return STATUS.trackingLost
  }

  const resumeFromSoftLoss = (metrics) => {
    const ok = quickRebaselineFromCurrentFace(metrics, diagnosticsRef.current.lossReason || 'soft-reacquire')
    if (ok) {
      callbacksRef.current.onSoftLossChange(false)
      softLossActiveRef.current = false
      lostTrackingStartRef.current = null
      trackingReacquireStartRef.current = null
      readyPauseStartRef.current = performance.now()
    }
    return ok
  }

  const applyGentleDriftCorrection = (metrics, candidateZone, quality, deltaSeconds) => {
    const currentBaseline = baselineRef.current
    if (!currentBaseline || candidateZone !== 'center' || quality < 0.55 || holdDurationRef.current > 0) return
    if (!metrics.leftEye || !metrics.rightEye || !metrics.faceDetected) return
    const driftRate = Math.min(deltaSeconds * 0.018, 0.006)
    currentBaseline.faceCenterX += (metrics.faceCenter.x - currentBaseline.faceCenterX) * driftRate
    currentBaseline.faceCenterY += (metrics.faceCenter.y - currentBaseline.faceCenterY) * driftRate
    currentBaseline.eyeCenterX += (((metrics.leftEye.x + metrics.rightEye.x) / 2) - currentBaseline.eyeCenterX) * driftRate
    currentBaseline.eyeCenterY += (((metrics.leftEye.y + metrics.rightEye.y) / 2) - currentBaseline.eyeCenterY) * driftRate
  }

  useEffect(() => {
    if (!enabled || !started) return
    let mounted = true
    let loadErrorCount = 0

    const loadExternalScript = (src, globalCheck) => {
      return new Promise((resolve, reject) => {
        if (globalCheck && window[globalCheck]) return resolve()
        const existing = document.querySelector(`script[src="${src}"]`)
        if (existing) {
          existing.addEventListener('load', () => resolve())
          existing.addEventListener('error', () => reject(new Error(`Failed to load ${src}`)))
          return
        }
        const script = document.createElement('script')
        script.src = src
        script.async = false
        script.crossOrigin = 'anonymous'
        script.onload = () => resolve()
        script.onerror = () => reject(new Error(`Failed to load script ${src}`))
        document.head.appendChild(script)
      })
    }

    const loadAndStart = async () => {
      setErrorState(null)
      setStateWithRef(STATUS.setup)
      try {
        stopCameraSession()
        resetCameraState()

        try {
          const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false })
          streamRef.current = stream
          if (!mounted) return
          if (videoRef.current) {
            videoRef.current.srcObject = stream
            try { await videoRef.current.play() } catch (err) { console.warn('Video play failed', err) }
          }
        } catch (camErr) {
          console.warn('Camera access failed', camErr)
          setErrorState(camErr?.message || 'Camera access denied')
          setStateWithRef(STATUS.error)
          return
        }

        const modelRoot = MEDIA_PIPE_BASE
        await loadExternalScript(`${modelRoot}/face_mesh.js`, 'FaceMesh')
        await loadExternalScript(`${modelRoot}/camera_utils.js`, 'Camera')
        if (!mounted) return

        const FaceMeshClass = window.FaceMesh
        const CameraClass = window.Camera
        if (!FaceMeshClass) throw new Error('FaceMesh global not available')
        if (!CameraClass) throw new Error('Camera utils global not available')

        const faceMesh = new FaceMeshClass({ locateFile: (file) => `${modelRoot}/${file}` })
        faceMeshRef.current = faceMesh
        faceMesh.setOptions({
          maxNumFaces: 1,
          refineLandmarks: true,
          enableFaceGeometry: false,
          useCpuInference: true,
          // Lower thresholds are intentional for accessibility: many students
          // move, lean, blink, or give inconsistent eye contact.
          minDetectionConfidence: 0.45,
          minTrackingConfidence: 0.35,
          selfieMode: true,
        })

        await faceMesh.initialize()
        faceMesh.onResults((results) => {
          if (!mounted) return
          if (results.multiFaceLandmarks && results.multiFaceLandmarks[0]) {
            landmarksRef.current = results.multiFaceLandmarks[0]
            missedLandmarksRef.current = 0
            loadErrorCount = 0
          } else {
            missedLandmarksRef.current += 1
            if (missedLandmarksRef.current >= configRef.current.maxMissedLandmarks) {
              landmarksRef.current = null
            }
          }
        })

        if (videoRef.current) {
          faceMeshCameraRef.current = new CameraClass(videoRef.current, {
            onFrame: async () => {
              if (!mounted) return
              if (!videoRef.current) return
              const videoEl = videoRef.current
              if (videoEl.videoWidth <= 0 || videoEl.videoHeight <= 0) return
              try {
                await faceMesh.send({ image: videoEl })
              } catch (err) {
                loadErrorCount += 1
                console.warn('FaceMesh send failed', err)
                if (loadErrorCount > 20) {
                  throw new Error('FaceMesh has repeated failures; check assets or connection')
                }
              }
            },
            width: 640,
            height: 480,
          })
          await faceMeshCameraRef.current.start()
          if (!mounted) return
          tick()
        }
      } catch (exc) {
        console.warn('CameraTracker init failed', exc)
        setErrorState(exc?.message || String(exc))
        setStateWithRef(STATUS.error)
      }
    }

    const tick = () => {
      if (!mounted) return
      const lm = landmarksRef.current
      const currentTime = performance.now()
      const lastTime = lastTickTimeRef.current || currentTime
      const deltaSeconds = Math.min((currentTime - lastTime) / 1000, 0.1)
      lastTickTimeRef.current = currentTime
      const trackingConfig = configRef.current

      const metrics = evaluateFaceMetrics(lm)
      const trackingQuality = getTrackingQuality(metrics, previousMetricsRef.current, stateRef.current, trackingConfig)
      const trackingQualityScore = trackingQuality.score
      diagnosticsRef.current.trackingQuality = trackingQualityScore
      if (currentTime - lastQualityCallbackRef.current >= 100) {
        callbacksRef.current.onTrackingQualityChange(trackingQuality)
        lastQualityCallbackRef.current = currentTime
      }
      const shouldUpdateUi = currentTime - lastUiUpdateRef.current >= 100
      if (shouldUpdateUi) {
        setFaceMetrics(metrics)
        lastUiUpdateRef.current = currentTime
      }

      let effectiveState = stateRef.current

      if (effectiveState === STATUS.readyPause) {
        if (!readyPauseStartRef.current) {
          readyPauseStartRef.current = currentTime
        }
        const readyPauseElapsed = (currentTime - readyPauseStartRef.current) / 1000
        holdZoneRef.current = 'center'
        holdDurationRef.current = 0
        confirmedZoneRef.current = 'center'
        pendingZoneRef.current = { candidate: 'center', startedAt: null }
        setProgress(0)
        callbacksRef.current.onProgressChange(0)

        if (readyPauseElapsed >= trackingConfig.postCalibrationPauseSeconds) {
          readyPauseStartRef.current = null
          effectiveState = STATUS.tracking
        }
      }

      // FIX 1d: Collect baseline samples during gazeCenterCapture (forgiving, time-based)
      if (effectiveState === STATUS.gazeCenterCapture) {
        if (metrics.faceDetected && metrics.leftEye && metrics.rightEye && metrics.leftEyeOuter && metrics.leftEyeInner && metrics.rightEyeOuter && metrics.rightEyeInner) {
          const leftEyeWidth = Math.max(Math.abs(metrics.leftEyeOuter.x - metrics.leftEyeInner.x), 0.0001)
          const rightEyeWidth = Math.max(Math.abs(metrics.rightEyeOuter.x - metrics.rightEyeInner.x), 0.0001)
          const leftIrisRelX = metrics.irisAvailable && metrics.leftIris ? (metrics.leftIris.x - metrics.leftEye.x) / leftEyeWidth : null
          const rightIrisRelX = metrics.irisAvailable && metrics.rightIris ? (metrics.rightIris.x - metrics.rightEye.x) / rightEyeWidth : null
          const leftIrisRelY = metrics.irisAvailable && metrics.leftIris ? (metrics.leftIris.y - metrics.leftEye.y) / leftEyeWidth : null
          const rightIrisRelY = metrics.irisAvailable && metrics.rightIris ? (metrics.rightIris.y - metrics.rightEye.y) / rightEyeWidth : null

          baselineSamplesRef.current.push({
            leftEyeX: metrics.leftEye.x,
            leftEyeY: metrics.leftEye.y,
            rightEyeX: metrics.rightEye.x,
            rightEyeY: metrics.rightEye.y,
            faceCenterX: metrics.faceCenter.x,
            faceCenterY: metrics.faceCenter.y,
            leftEyeWidth,
            rightEyeWidth,
            leftIrisRelX,
            rightIrisRelX,
            leftIrisRelY,
            rightIrisRelY,
            irisAvailable: metrics.irisAvailable,
          })
        }

        const elapsed = (currentTime - (baselineCaptureStartRef.current || currentTime)) / 1000
        // Non-blocking: auto-continue quickly with graceful fallback.
        if (elapsed >= trackingConfig.baselineCaptureSeconds) {
          const finalized = finalizeBaselineFromSamples(metrics)
          if (finalized) {
            rafRef.current = requestAnimationFrame(tick)
            return
          }
        }
      }

      // Separate readiness rules for different states
      const readyForSetup = metrics.faceDetected
      const readyForLiveTracking = metrics.faceDetected && metrics.leftEye && metrics.rightEye

      // SETUP and AWAITING CONFIRMATION: calibration marker tracking and readiness check
      if (effectiveState === STATUS.setup || effectiveState === STATUS.awaitingConfirmation) {
        if (metrics.faceDetected && lm && !draggingPointRef.current) {
          // FIX 7: Throttle calibration updates and use functional updater with current state
          calibrationUpdateCounterRef.current += 1
          if (calibrationUpdateCounterRef.current % 4 === 0) {
            setCalibrationPoints(prev => ({
              leftEye: metrics.leftEye || prev.leftEye,
              rightEye: metrics.rightEye || prev.rightEye,
              nose: metrics.noseTip || prev.nose,
              chin: metrics.chin || prev.chin,
            }))
          }

          if (effectiveState === STATUS.setup) {
            if (readyForSetup) {
              setupStableTimeRef.current = Math.min(setupStableTimeRef.current + deltaSeconds, trackingConfig.setupStableSeconds)
            } else {
              setupStableTimeRef.current = Math.max(setupStableTimeRef.current - deltaSeconds * 0.5, 0)
            }
            setSetupStableTime(setupStableTimeRef.current)

            if (setupStableTimeRef.current >= trackingConfig.setupStableSeconds) {
              effectiveState = STATUS.awaitingConfirmation
              setupStableTimeRef.current = 0
              setSetupStableTime(0)
            }
          }
        } else {
          setupStableTimeRef.current = 0
          setSetupStableTime(0)
        }
      }

      // Apply smoothing to face center and size for visual stability
      if (effectiveState === STATUS.tracking && metrics.faceDetected) {
        smoothedCenterRef.current = {
          x: smoothedCenterRef.current.x * 0.85 + metrics.faceCenter.x * 0.15,
          y: smoothedCenterRef.current.y * 0.85 + metrics.faceCenter.y * 0.15,
        }
        smoothedSizeRef.current = smoothedSizeRef.current * 0.85 + metrics.faceSize * 0.15
      }

      // TRACKING STATE: eye-first tracking with iris or eye center fallback
      let eyeDeltaPrimary = 0
      let eyeDeltaFallback = 0
      let headDelta = 0
      let controlOffset = 0
      let controlOffsetY = 0
      let usePrimaryIris = false
      let eyeDeltaPrimaryY = 0

      const activeBaseline = baselineRef.current
      const canMoveCursor =
        activeBaseline &&
        (effectiveState === STATUS.tracking || effectiveState === STATUS.readyPause) &&
        readyForLiveTracking &&
        trackingQuality.canMoveCursor

      if (canMoveCursor) {
        const currentEyeCenterX = (metrics.leftEye.x + metrics.rightEye.x) / 2
        const currentEyeCenterY = (metrics.leftEye.y + metrics.rightEye.y) / 2
        eyeDeltaFallback = currentEyeCenterX - activeBaseline.eyeCenterX

        headDelta = metrics.faceCenter.x - activeBaseline.faceCenterX
        const headDeltaY = metrics.faceCenter.y - activeBaseline.faceCenterY
        const eyeDeltaFallbackY = currentEyeCenterY - activeBaseline.eyeCenterY

        const previousFaceCenter = headRecoveryRef.current.lastCenter
        const frameHeadMotion = previousFaceCenter
          ? Math.hypot(metrics.faceCenter.x - previousFaceCenter.x, metrics.faceCenter.y - previousFaceCenter.y)
          : 0
        headRecoveryRef.current.lastCenter = metrics.faceCenter

        const headNeedsRecovery =
          frameHeadMotion > trackingConfig.headRecoveryMoveThreshold ||
          Math.abs(headDelta) > trackingConfig.headRecoveryDisplacementX ||
          Math.abs(headDeltaY) > trackingConfig.headRecoveryDisplacementY ||
          !metrics.headFacingForward

        if (headNeedsRecovery && trackingQualityScore < 0.45) {
          effectiveState = reacquireMode === 'soft'
            ? enterSoftLoss('head-motion', currentTime)
            : enterHardLoss('head-motion', currentTime)
          headRecoveryRef.current = { active: false, stableSeconds: 0, lastCenter: metrics.faceCenter }
        }

        if (headRecoveryRef.current.active) {
          gazeBufferRef.current = []
          gazeYBufferRef.current = []
          confirmedZoneRef.current = 'center'
          pendingZoneRef.current = { candidate: 'center', startedAt: null }
          holdZoneRef.current = 'center'
          holdDurationRef.current = 0
          setGazeDirectionState(null)
          callbacksRef.current.setGazeDirection(null)
          setProgress(0)
          callbacksRef.current.onProgressChange(0)

          const headHasSettled =
            metrics.headFacingForward &&
            metrics.gazeCentered &&
            metrics.sizeOk &&
            frameHeadMotion <= trackingConfig.headRecoveryStableThreshold

          if (headHasSettled) {
            headRecoveryRef.current.stableSeconds += deltaSeconds
          } else {
            headRecoveryRef.current.stableSeconds = 0
          }

          if (headRecoveryRef.current.stableSeconds >= trackingConfig.headRecoveryStableSeconds) {
            const nextBaseline = {
              ...activeBaseline,
              faceCenterX: metrics.faceCenter.x,
              faceCenterY: metrics.faceCenter.y,
              eyeCenterX: currentEyeCenterX,
              eyeCenterY: currentEyeCenterY,
            }
            if (
              metrics.irisAvailable &&
              metrics.leftIris &&
              metrics.rightIris &&
              activeBaseline.leftEyeWidth > 0 &&
              activeBaseline.rightEyeWidth > 0
            ) {
              nextBaseline.irisAvailable = true
              nextBaseline.leftIrisRelativeX = (metrics.leftIris.x - metrics.leftEye.x) / activeBaseline.leftEyeWidth
              nextBaseline.rightIrisRelativeX = (metrics.rightIris.x - metrics.rightEye.x) / activeBaseline.rightEyeWidth
              nextBaseline.leftIrisRelativeY = (metrics.leftIris.y - metrics.leftEye.y) / activeBaseline.leftEyeWidth
              nextBaseline.rightIrisRelativeY = (metrics.rightIris.y - metrics.rightEye.y) / activeBaseline.rightEyeWidth
            }
            baselineRef.current = nextBaseline
            setBaseline(nextBaseline)
            neutralBiasRef.current = 0
            neutralBiasFrameCountRef.current = 0
            neutralBiasCalibratedRef.current = false
            headRecoveryRef.current = { active: false, stableSeconds: 0, lastCenter: metrics.faceCenter }
          }

          lostTrackingStartRef.current = null
        }

        const headIsMoving = headRecoveryRef.current.active || frameHeadMotion > trackingConfig.headRecoveryStableThreshold

        if (!headRecoveryRef.current.active && (
          activeBaseline.irisAvailable &&
          metrics.irisAvailable &&
          metrics.leftIris &&
          metrics.rightIris &&
          activeBaseline.leftIrisRelativeX !== null &&
          activeBaseline.rightIrisRelativeX !== null &&
          activeBaseline.leftIrisRelativeY !== null &&
          activeBaseline.rightIrisRelativeY !== null &&
          activeBaseline.leftEyeWidth > 0 &&
          activeBaseline.rightEyeWidth > 0
        )) {
          const currentLeftIrisRelativeX = (metrics.leftIris.x - metrics.leftEye.x) / activeBaseline.leftEyeWidth
          const currentRightIrisRelativeX = (metrics.rightIris.x - metrics.rightEye.x) / activeBaseline.rightEyeWidth
          const currentLeftIrisRelativeY = (metrics.leftIris.y - metrics.leftEye.y) / activeBaseline.leftEyeWidth
          const currentRightIrisRelativeY = (metrics.rightIris.y - metrics.rightEye.y) / activeBaseline.rightEyeWidth

          const currentIrisAverage = (currentLeftIrisRelativeX + currentRightIrisRelativeX) / 2
          const baselineIrisAverage = (activeBaseline.leftIrisRelativeX + activeBaseline.rightIrisRelativeX) / 2
          const currentIrisAverageY = (currentLeftIrisRelativeY + currentRightIrisRelativeY) / 2
          const baselineIrisAverageY = (activeBaseline.leftIrisRelativeY + activeBaseline.rightIrisRelativeY) / 2

          eyeDeltaPrimary = currentIrisAverage - baselineIrisAverage
          eyeDeltaPrimaryY = currentIrisAverageY - baselineIrisAverageY

          usePrimaryIris = !headIsMoving && Number.isFinite(eyeDeltaPrimary) && Math.abs(eyeDeltaPrimary) <= 1.5
        }
        if (!headRecoveryRef.current.active) {
          let headAssist = 0
          if (headIsMoving) {
            headAssist = clamp(headDelta, -0.20, 0.20) * CONTROL_GAINS.head
          }

          if (usePrimaryIris) {
            controlOffset = eyeDeltaPrimary * CONTROL_GAINS.eyePrimary + headAssist
          } else {
            controlOffset = eyeDeltaFallback * CONTROL_GAINS.eyeFallback + headAssist
          }

          // Compute gaze zone early for neutral bias centering check
          const tentativeCandidateZone =
            (0.5 + controlOffset) < trackingConfig.leftThreshold
              ? 'left'
              : (0.5 + controlOffset) > trackingConfig.rightThreshold
                ? 'right'
                : 'center'

          // Calibrate neutral bias only when user appears centered and stable
          const canLearnNeutralBias =
            tentativeCandidateZone === 'center' &&
            Math.abs(headDelta) < 0.02 &&
            Math.abs(controlOffset) < 0.04 &&
            metrics.faceDetected

          if (!neutralBiasCalibratedRef.current && canLearnNeutralBias) {
            neutralBiasRef.current += controlOffset
            neutralBiasFrameCountRef.current += 1
            if (neutralBiasFrameCountRef.current >= 20) {
              neutralBiasRef.current /= neutralBiasFrameCountRef.current
              neutralBiasRef.current = clamp(neutralBiasRef.current, -0.05, 0.05)
              neutralBiasCalibratedRef.current = true
            }
          }

          // Apply neutral bias correction
          if (neutralBiasCalibratedRef.current) {
            controlOffset -= neutralBiasRef.current
          }

          const irisYAssist = usePrimaryIris && Number.isFinite(eyeDeltaPrimaryY)
            ? eyeDeltaPrimaryY * CONTROL_GAINS.irisY
            : 0
          controlOffsetY = clamp(
            headDeltaY * CONTROL_GAINS.headY +
            eyeDeltaFallbackY * CONTROL_GAINS.eyeFallbackY +
            irisYAssist,
            -0.50,
            0.50,
          )
        }
        const accessibleOffset = computeAccessibleGazeOffset(metrics, activeBaseline, trackingQuality)
        controlOffset = accessibleOffset.x
        controlOffsetY = accessibleOffset.y
        usePrimaryIris = accessibleOffset.usingIris
        diagnosticsRef.current.usingIris = accessibleOffset.usingIris
        diagnosticsRef.current.usingEyeFallback = accessibleOffset.usingEyeFallback
        diagnosticsRef.current.usingHeadFallback = accessibleOffset.usingHeadFallback
        controlOffset = clamp(applyDeadzone(controlOffset, trackingConfig.controlDeadzoneX), -0.42, 0.42)
        controlOffsetY = clamp(applyDeadzone(controlOffsetY, trackingConfig.controlDeadzoneY), -0.42, 0.42)

        gazeBufferRef.current.push(controlOffset)
        if (gazeBufferRef.current.length > trackingConfig.gazeSmoothSize) gazeBufferRef.current.shift()
        gazeYBufferRef.current.push(controlOffsetY)
        if (gazeYBufferRef.current.length > trackingConfig.gazeSmoothSize) gazeYBufferRef.current.shift()
        lostTrackingStartRef.current = null
      } else if (
        activeBaseline &&
        (effectiveState === STATUS.tracking || effectiveState === STATUS.readyPause) &&
        metrics.faceDetected &&
        trackingQualityScore >= 0.45
      ) {
        const headFallback = computeAccessibleGazeOffset(metrics, activeBaseline, trackingQuality)
        controlOffset = clamp(applyDeadzone(headFallback.x, trackingConfig.controlDeadzoneX), -0.42, 0.42)
        controlOffsetY = clamp(applyDeadzone(headFallback.y, trackingConfig.controlDeadzoneY), -0.42, 0.42)
        diagnosticsRef.current.usingIris = false
        diagnosticsRef.current.usingEyeFallback = false
        diagnosticsRef.current.usingHeadFallback = true
        gazeBufferRef.current.push(controlOffset)
        if (gazeBufferRef.current.length > trackingConfig.gazeSmoothSize) gazeBufferRef.current.shift()
        gazeYBufferRef.current.push(controlOffsetY)
        if (gazeYBufferRef.current.length > trackingConfig.gazeSmoothSize) gazeYBufferRef.current.shift()
        lostTrackingStartRef.current = null
      } else if (effectiveState === STATUS.tracking && activeBaseline && !readyForLiveTracking) {
        gazeBufferRef.current = []
        gazeYBufferRef.current = []
        if (!lostTrackingStartRef.current) {
          lostTrackingStartRef.current = currentTime
        }
      }

      // Handle tracking loss with grace period
      if (lostTrackingStartRef.current && effectiveState === STATUS.tracking) {
        const lostSeconds = (currentTime - lostTrackingStartRef.current) / 1000
        if (lostSeconds >= trackingConfig.trackingLossGrace) {
          effectiveState = reacquireMode === 'soft'
            ? enterSoftLoss('landmarks-missing', currentTime)
            : enterHardLoss('landmarks-missing', currentTime)
        }
      }

      if (effectiveState === STATUS.softLost || effectiveState === STATUS.reacquiring) {
        if (!lostTrackingStartRef.current) lostTrackingStartRef.current = currentTime
        const totalLostSeconds = (currentTime - lostTrackingStartRef.current) / 1000
        const softProgress = clamp(holdDurationRef.current / trackingConfig.holdSeconds, 0, 1)
        const decayedSoftProgress = clamp(softProgress - (deltaSeconds * trackingConfig.holdDecayRate * 0.25) / trackingConfig.holdSeconds, 0, 1)
        holdDurationRef.current = decayedSoftProgress * trackingConfig.holdSeconds
        if (shouldUpdateUi) setProgress(decayedSoftProgress)
        callbacksRef.current.onProgressChange(decayedSoftProgress)

        if (trackingQualityScore >= 0.45 && readyForLiveTracking && activeBaseline) {
          quickRebaselineSamplesRef.current.push(metrics)
          if (quickRebaselineSamplesRef.current.length > 18) quickRebaselineSamplesRef.current.shift()
          effectiveState = enterReacquiring(diagnosticsRef.current.lossReason || 'soft-reacquire', currentTime)
          const reacquireSeconds = (currentTime - trackingReacquireStartRef.current) / 1000
          if (reacquireSeconds >= trackingConfig.trackingReacquireSeconds) {
            resumeFromSoftLoss(metrics)
            const startedAt = diagnosticsRef.current.reacquireStartedAt || currentTime
            diagnosticsRef.current.reacquireSamples.push(currentTime - startedAt)
            diagnosticsRef.current.reacquireSamples = diagnosticsRef.current.reacquireSamples.slice(-8)
            effectiveState = STATUS.readyPause
          }
        } else {
          trackingReacquireStartRef.current = null
          quickRebaselineSamplesRef.current = []
        }

        if (effectiveState === STATUS.softLost && totalLostSeconds >= trackingConfig.softLossGrace) {
          effectiveState = enterHardLoss('soft-loss-timeout', currentTime)
        }
      }

      // TRACKING LOST STATE: pause selection until head and eyes are found again.
      if (effectiveState === STATUS.trackingLost) {
        if (!lostTrackingStartRef.current) {
          lostTrackingStartRef.current = currentTime
        }
        const totalLostSeconds = (currentTime - lostTrackingStartRef.current) / 1000

        // Freeze cursor, clear direction
        gazeBufferRef.current = []
        gazeYBufferRef.current = []
        confirmedZoneRef.current = 'center'
        pendingZoneRef.current = { candidate: 'center', startedAt: null }
        holdZoneRef.current = 'center'
        holdDurationRef.current = 0
        setGazeDirectionState(null)
        callbacksRef.current.setGazeDirection(null)
        setProgress(0)
        callbacksRef.current.onProgressChange(0)

        const foundHeadAndEyes =
          readyForLiveTracking &&
          trackingQualityScore >= 0.45

        if (foundHeadAndEyes && activeBaseline) {
          if (!trackingReacquireStartRef.current) {
            trackingReacquireStartRef.current = currentTime
            quickRebaselineSamplesRef.current = []
          }
          quickRebaselineSamplesRef.current.push(metrics)
          if (quickRebaselineSamplesRef.current.length > 18) quickRebaselineSamplesRef.current.shift()
          const reacquireSeconds = (currentTime - trackingReacquireStartRef.current) / 1000
          if (reacquireSeconds >= trackingConfig.trackingReacquireSeconds) {
            quickRebaselineFromCurrentFace(metrics, 'hard-reacquire')
            trackingReacquireStartRef.current = null
            lostTrackingStartRef.current = null
            readyPauseStartRef.current = currentTime
            effectiveState = STATUS.readyPause
          }
        } else {
          trackingReacquireStartRef.current = null
        }

        if (effectiveState === STATUS.trackingLost && readyForLiveTracking && !activeBaseline) {
          lostTrackingStartRef.current = null
          trackingReacquireStartRef.current = null
          effectiveState = STATUS.setup
        } else if (effectiveState === STATUS.trackingLost && totalLostSeconds >= trackingConfig.trackingLostToSetupDelay) {
          gazeBufferRef.current = []
          gazeYBufferRef.current = []
          neutralBiasRef.current = 0
          neutralBiasFrameCountRef.current = 0
          neutralBiasCalibratedRef.current = false
          lostTrackingStartRef.current = currentTime
        }
      }

      const smoothedOffset = gazeBufferRef.current.length
        ? gazeBufferRef.current.reduce((sum, value) => sum + value, 0) / gazeBufferRef.current.length
        : 0
      const smoothedYOffset = gazeYBufferRef.current.length
        ? gazeYBufferRef.current.reduce((sum, value) => sum + value, 0) / gazeYBufferRef.current.length
        : 0

      // Compute gaze position. During readyPause the cursor can move, but selection is disabled.
      const shouldAllowCursorMovement =
        (effectiveState === STATUS.tracking || effectiveState === STATUS.readyPause) && activeBaseline !== null
      const liveGazeX = clamp(0.5 + smoothedOffset, 0, 1)
      const expandedYOffset = smoothedYOffset < 0
        ? smoothedYOffset * 1.75
        : smoothedYOffset * 1.18
      const liveGazeY = clamp(0.5 + expandedYOffset, 0, 1)
      const targetGazeX = shouldAllowCursorMovement ? liveGazeX : 0.5
      const targetGazeY = shouldAllowCursorMovement ? liveGazeY : 0.5
      const rawGaze = { x: targetGazeX, y: targetGazeY }
      const filteredGaze = shouldAllowCursorMovement
        ? updateGazeSmoother(gazeSmootherRef.current, rawGaze, trackingQuality, currentTime).point
        : limitCursorStep(controlGazeOutputRef.current, { x: 0.5, y: 0.5 }, trackingConfig.maxCursorStepPerFrame)
      const controlGaze = filteredGaze
      controlGazeOutputRef.current = controlGaze

      const magneticTarget = magneticTargetsEnabledRef.current
        ? computeMagneticTarget(controlGaze, targetRegionsRef.current, trackingConfig, magneticTargetRef.current, currentTime)
        : { zone: null, center: null, near: false, inside: false }
      if (magneticTarget.zone) {
        magneticTargetRef.current = {
          ...magneticTarget,
          expiresAt: currentTime + trackingConfig.stickyTargetSeconds * 1000,
        }
      }

      const magneticGaze = computeRenderedGaze(controlGaze, magneticTarget, trackingQuality, trackingConfig)
      const renderTarget = magneticGaze
      const previousGaze = smoothedGazeOutputRef.current
      const speed = Math.hypot(renderTarget.x - previousGaze.x, renderTarget.y - previousGaze.y)
      const smoothing = shouldAllowCursorMovement ? getAdaptiveSmoothing(speed, trackingQuality, magneticTarget) : 0.06
      const renderedGaze = {
        x: previousGaze.x + (renderTarget.x - previousGaze.x) * smoothing,
        y: previousGaze.y + (renderTarget.y - previousGaze.y) * smoothing,
      }
      const smoothedGaze = limitCursorStep(previousGaze, renderedGaze, trackingConfig.maxCursorStepPerFrame)
      if (Math.abs(renderTarget.x - smoothedGaze.x) < 0.003) smoothedGaze.x = renderTarget.x
      if (Math.abs(renderTarget.y - smoothedGaze.y) < 0.003) smoothedGaze.y = renderTarget.y
      smoothedGazeOutputRef.current = smoothedGaze
      const gazeXValue = smoothedGaze.x
      const gazeYValue = smoothedGaze.y

      // Large choice targets get a soft magnetic region so students do not need
      // perfect fixation. The cursor stays smooth, while selection can infer intent
      // from a nearby gaze point and preserve dwell through small slips.
      const regionZone = magneticTarget.zone || targetZoneFromRegions(controlGaze.x, controlGaze.y, targetRegionsRef.current, trackingConfig, magneticTargetRef.current, currentTime)
      const candidateZone = regionZone ||
        (controlGaze.y < trackingConfig.shuffleTopThreshold
          ? 'shuffle'
          : controlGaze.x < trackingConfig.leftThreshold
            ? 'left'
            : controlGaze.x > trackingConfig.rightThreshold
              ? 'right'
              : 'center')

      applyGentleDriftCorrection(metrics, candidateZone, trackingQualityScore, deltaSeconds)

      const canShowDirection = (effectiveState === STATUS.tracking || effectiveState === STATUS.readyPause || effectiveState === STATUS.reacquiring) && trackingQuality.canMoveCursor
      const visualZone = canShowDirection && candidateZone !== 'center' ? candidateZone : null

      if (visualZone !== lastGazeTargetRef.current) {
        lastGazeTargetRef.current = visualZone
        callbacksRef.current.onGazeTargetChange(visualZone)
      }

      if (shouldUpdateUi) setGazeXState(gazeXValue)
      callbacksRef.current.setGazeX(gazeXValue)
      callbacksRef.current.setGazeY(gazeYValue)
      if (shouldUpdateUi) setGazeDirectionState(visualZone)
      callbacksRef.current.setGazeDirection(visualZone)

      if (shouldUpdateUi) {
        setDebugInfo({
          state: effectiveState,
          faceDetected: metrics.faceDetected,
          irisAvailable: metrics.irisAvailable,
          baselineExists: !!baselineRef.current,
          eyeDeltaPrimary,
          eyeDeltaFallback,
          headDelta,
          controlOffset,
          gazeX: gazeXValue,
          candidateZone,
          usingPrimaryIris: usePrimaryIris,
          trackingQuality: trackingQualityScore,
          lossReason: diagnosticsRef.current.lossReason,
          currentProfile: trackingProfile,
          currentDwellSeconds: trackingConfig.holdSeconds,
        })
      }

      if (effectiveState !== stateRef.current) {
        setStateWithRef(effectiveState)
      }

      // Hold selection logic (only in tracking state)
      let zone = confirmedZoneRef.current
      const canBuildDwell =
        trackingQuality.canSelect ||
        (trackingProfile === 'veryAccessible' && trackingQualityScore >= 0.48 && candidateZone !== 'center')
      const canSelect = canBuildDwell && effectiveState === STATUS.tracking
      const presentationReady = !choicePresentationActiveRef.current
      const isSelectionLocked = currentTime < selectionLockoutUntilRef.current
      const shouldDriveHold = selectionEnabledRef.current && presentationReady && canSelect && activeBaseline !== null && !isSelectionLocked

      if (!shouldDriveHold) {
        confirmedZoneRef.current = 'center'
        pendingZoneRef.current = { candidate: 'center', startedAt: null }
      } else if (activeBaseline) {
        if (candidateZone === confirmedZoneRef.current) {
          pendingZoneRef.current = { candidate: candidateZone, startedAt: null }
          zone = candidateZone
        } else {
          if (pendingZoneRef.current.candidate !== candidateZone) {
            pendingZoneRef.current = { candidate: candidateZone, startedAt: currentTime }
          }
          const elapsedZone = (currentTime - (pendingZoneRef.current.startedAt || currentTime)) / 1000
          const switchDelay = trackingConfig.zoneSwitchDelay
          if (elapsedZone >= switchDelay) {
            confirmedZoneRef.current = candidateZone
            zone = candidateZone
            pendingZoneRef.current = { candidate: candidateZone, startedAt: null }
          } else {
            zone = confirmedZoneRef.current
          }
        }
      }

      if (shouldDriveHold && (zone === 'left' || zone === 'right' || zone === 'shuffle')) {
        holdGraceUntilRef.current = currentTime + trackingConfig.holdGraceSeconds * 1000
        if (holdZoneRef.current !== zone) {
          const previousHoldZone = holdZoneRef.current
          holdZoneRef.current = zone
          holdDurationRef.current = previousHoldZone === zone ? holdDurationRef.current : 0
        }
        const dwellResult = updateDwellProgress({
          currentTarget: zone,
          previousTarget: holdZoneRef.current,
          deltaSeconds,
          quality: trackingQuality,
          isNearTarget: magneticTarget.near,
          selectionEnabled: selectionEnabledRef.current,
          presentationReady,
          progress: clamp(holdDurationRef.current / trackingConfig.holdSeconds, 0, 1),
          holdSeconds: trackingConfig.holdSeconds,
          holdGraceSeconds: trackingConfig.holdGraceSeconds,
          holdDecayRate: trackingConfig.holdDecayRate,
          profile: trackingConfig,
        })
        holdDurationRef.current = dwellResult.progress * trackingConfig.holdSeconds
        const progressValue = dwellResult.progress
        setGazeDirectionState(zone)
        callbacksRef.current.setGazeDirection(zone)
        setProgress(progressValue)
        callbacksRef.current.onProgressChange(progressValue)

        if (dwellResult.completed) {
          selectionLockoutUntilRef.current = currentTime + (trackingConfig.selectionLockoutMs || 700)
          holdZoneRef.current = 'center'
          holdDurationRef.current = 0
          gazeBufferRef.current = []
          setGazeDirectionState(null)
          callbacksRef.current.setGazeDirection(null)
          setProgress(0)
          callbacksRef.current.onProgressChange(0)
          if (zone === 'left') callbacksRef.current.onLeftHold()
          if (zone === 'right') callbacksRef.current.onRightHold()
          if (zone === 'shuffle') callbacksRef.current.onShuffleHold?.()
          confirmedZoneRef.current = 'center'
          pendingZoneRef.current = { candidate: 'center', startedAt: null }
        }
      } else {
        const withinGrace = holdGraceUntilRef.current && currentTime <= holdGraceUntilRef.current
        if (!withinGrace && holdDurationRef.current > 0) {
          const heldTarget = holdZoneRef.current && holdZoneRef.current !== 'center' ? holdZoneRef.current : null
          const dwellResult = updateDwellProgress({
            currentTarget: null,
            previousTarget: heldTarget,
            deltaSeconds,
            quality: trackingQuality,
            isNearTarget: magneticTarget.zone === heldTarget || magneticTarget.near,
            selectionEnabled: selectionEnabledRef.current,
            presentationReady,
            progress: clamp(holdDurationRef.current / trackingConfig.holdSeconds, 0, 1),
            holdSeconds: trackingConfig.holdSeconds,
            holdGraceSeconds: trackingConfig.holdGraceSeconds,
            holdDecayRate: trackingConfig.holdDecayRate,
            profile: trackingConfig,
          })
          holdDurationRef.current = dwellResult.progress * trackingConfig.holdSeconds
          const decayedProgress = clamp(holdDurationRef.current / trackingConfig.holdSeconds, 0, 1)
          if (shouldUpdateUi) setProgress(decayedProgress)
          callbacksRef.current.onProgressChange(decayedProgress)
        } else if (!withinGrace) {
          holdZoneRef.current = 'center'
          holdDurationRef.current = 0
          if (shouldUpdateUi) setProgress(0)
          callbacksRef.current.onProgressChange(0)
        }
      }

      previousMetricsRef.current = metrics

      rafRef.current = requestAnimationFrame(tick)
    }

    const cleanup = () => {
      mounted = false
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
      stopCameraSession()
      resetCameraState()
    }

    loadAndStart()
    return cleanup
  // The animation loop reads live values from refs; adding frame-local callbacks
  // here would restart the camera session during calibration.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, started, retryCount])

  const startCamera = () => {
    setErrorState(null)
    setStateWithRef(STATUS.setup)
    setStarted(true)
    setRetryCount((count) => count + 1)
  }

  const recalibrateCamera = () => {
    setErrorState(null)
    setStateWithRef(STATUS.setup)
    resetCameraState()
  }

  const handleTeacherRecenter = () => {
    if (quickRebaselineFromCurrentFace(faceMetrics, 'teacher-recenter')) {
      readyPauseStartRef.current = performance.now()
      setStateWithRef(STATUS.readyPause)
    }
  }

  const beginReadyPause = (metrics = faceMetrics) => {
    readyPauseStartRef.current = performance.now()
    gazeBufferRef.current = []
    holdZoneRef.current = 'center'
    holdDurationRef.current = 0
    confirmedZoneRef.current = 'center'
    pendingZoneRef.current = { candidate: 'center', startedAt: null }
    setGazeDirectionState(null)
    callbacksRef.current.setGazeDirection(null)
    setProgress(0)
    callbacksRef.current.onProgressChange(0)
    smoothedCenterRef.current = { x: metrics.faceCenter.x, y: metrics.faceCenter.y }
    smoothedSizeRef.current = metrics.faceSize
    setStateWithRef(STATUS.readyPause)
  }

  // FIX 1c: Two-phase baseline capture with averaging
  const handleConfirmCalibration = () => {
    baselineSamplesRef.current = []
    baselineCaptureStartRef.current = performance.now()
    setStateWithRef(STATUS.gazeCenterCapture)
  }

  const finalizeBaselineFromSamples = (currentMetrics = faceMetrics) => {
    const samples = baselineSamplesRef.current
    
    // If no samples at all, use fallback
    if (samples.length === 0) {
      fallbackSingleFrameBaseline()
      return true
    }

    // Compute aggregates from available samples
    const avg = samples.reduce((acc, s) => ({
      leftEyeX: acc.leftEyeX + s.leftEyeX,
      leftEyeY: acc.leftEyeY + s.leftEyeY,
	      rightEyeX: acc.rightEyeX + s.rightEyeX,
	      rightEyeY: acc.rightEyeY + s.rightEyeY,
	      faceCenterX: acc.faceCenterX + s.faceCenterX,
	      faceCenterY: acc.faceCenterY + s.faceCenterY,
	      leftIrisRelX: acc.leftIrisRelX + (s.leftIrisRelX ?? 0),
      rightIrisRelX: acc.rightIrisRelX + (s.rightIrisRelX ?? 0),
      leftIrisRelY: acc.leftIrisRelY + (s.leftIrisRelY ?? 0),
      rightIrisRelY: acc.rightIrisRelY + (s.rightIrisRelY ?? 0),
      leftEyeWidth: acc.leftEyeWidth + s.leftEyeWidth,
      rightEyeWidth: acc.rightEyeWidth + s.rightEyeWidth,
      irisCount: acc.irisCount + (s.irisAvailable ? 1 : 0),
	    }), { leftEyeX:0, leftEyeY:0, rightEyeX:0, rightEyeY:0, faceCenterX:0, faceCenterY:0, leftIrisRelX:0, rightIrisRelX:0, leftIrisRelY:0, rightIrisRelY:0, leftEyeWidth:0, rightEyeWidth:0, irisCount:0 })

    const n = samples.length
    // Only use iris if we have sufficient iris samples (50% or more)
    const irisAvailable = avg.irisCount >= n * 0.5

    const nextBaseline = {
      leftEye: { x: avg.leftEyeX / n, y: avg.leftEyeY / n },
      rightEye: { x: avg.rightEyeX / n, y: avg.rightEyeY / n },
      nose: calibrationPoints.nose,
	      chin: calibrationPoints.chin,
	      eyeCenterX: ((avg.leftEyeX + avg.rightEyeX) / 2) / n,
	      eyeCenterY: ((avg.leftEyeY + avg.rightEyeY) / 2) / n,
	      faceCenterX: avg.faceCenterX / n,
	      faceCenterY: avg.faceCenterY / n,
      irisAvailable,
      leftIrisRelativeX: irisAvailable ? avg.leftIrisRelX / avg.irisCount : null,
      rightIrisRelativeX: irisAvailable ? avg.rightIrisRelX / avg.irisCount : null,
      leftIrisRelativeY: irisAvailable ? avg.leftIrisRelY / avg.irisCount : null,
      rightIrisRelativeY: irisAvailable ? avg.rightIrisRelY / avg.irisCount : null,
      leftEyeWidth: avg.leftEyeWidth / n,
      rightEyeWidth: avg.rightEyeWidth / n,
    }

    baselineRef.current = nextBaseline
    setBaseline(nextBaseline)
    diagnosticsRef.current.baselineCreatedAt = performance.now()

    gazeBufferRef.current = []
    neutralBiasRef.current = 0
    neutralBiasFrameCountRef.current = 0
    neutralBiasCalibratedRef.current = false
    baselineSamplesRef.current = []
    baselineCaptureStartRef.current = null

    beginReadyPause(currentMetrics)
    return true
  }

  const fallbackSingleFrameBaseline = () => {
    if (!faceMetrics.leftEye || !faceMetrics.rightEye || !faceMetrics.leftEyeOuter || !faceMetrics.leftEyeInner || !faceMetrics.rightEyeOuter || !faceMetrics.rightEyeInner) {
      setStateWithRef(STATUS.setup)
      return
    }
    const leftEyeWidth = Math.max(Math.abs(faceMetrics.leftEyeOuter.x - faceMetrics.leftEyeInner.x), 0.0001)
    const rightEyeWidth = Math.max(Math.abs(faceMetrics.rightEyeOuter.x - faceMetrics.rightEyeInner.x), 0.0001)
    const leftIrisRelativeX = faceMetrics.irisAvailable && faceMetrics.leftIris ? (faceMetrics.leftIris.x - faceMetrics.leftEye.x) / leftEyeWidth : null
    const rightIrisRelativeX = faceMetrics.irisAvailable && faceMetrics.rightIris ? (faceMetrics.rightIris.x - faceMetrics.rightEye.x) / rightEyeWidth : null
    const leftIrisRelativeY = faceMetrics.irisAvailable && faceMetrics.leftIris ? (faceMetrics.leftIris.y - faceMetrics.leftEye.y) / leftEyeWidth : null
    const rightIrisRelativeY = faceMetrics.irisAvailable && faceMetrics.rightIris ? (faceMetrics.rightIris.y - faceMetrics.rightEye.y) / rightEyeWidth : null
    const nextBaseline = {
      leftEye: calibrationPoints.leftEye,
      rightEye: calibrationPoints.rightEye,
      nose: calibrationPoints.nose,
	      chin: calibrationPoints.chin,
	      eyeCenterX: (calibrationPoints.leftEye.x + calibrationPoints.rightEye.x) / 2,
	      eyeCenterY: (calibrationPoints.leftEye.y + calibrationPoints.rightEye.y) / 2,
	      faceCenterX: faceMetrics.faceCenter.x,
	      faceCenterY: faceMetrics.faceCenter.y,
      irisAvailable: faceMetrics.irisAvailable,
      leftIrisRelativeX,
      rightIrisRelativeX,
      leftIrisRelativeY,
      rightIrisRelativeY,
      leftEyeWidth,
      rightEyeWidth,
    }
    baselineRef.current = nextBaseline
    setBaseline(nextBaseline)
    gazeBufferRef.current = []
    neutralBiasRef.current = 0
    neutralBiasFrameCountRef.current = 0
    neutralBiasCalibratedRef.current = false
    beginReadyPause(faceMetrics)
  }



  const handleTryAgainCalibration = () => {
    setDraggingPoint(null)
    setupStableTimeRef.current = 0
    setSetupStableTime(0)
    gazeBufferRef.current = []
    readyPauseStartRef.current = null
    confirmedZoneRef.current = 'center'
    pendingZoneRef.current = { candidate: 'center', startedAt: null }
    holdZoneRef.current = 'center'
    holdDurationRef.current = 0
    setGazeDirectionState(null)
    callbacksRef.current.setGazeDirection(null)
    setProgress(0)
    callbacksRef.current.onProgressChange(0)
    setStateWithRef(STATUS.setup)
  }

  const handleQuickStart = () => {
    if (quickRebaselineFromCurrentFace(faceMetrics, 'quick-start')) {
      readyPauseStartRef.current = performance.now()
      setStateWithRef(STATUS.readyPause)
    } else {
      fallbackSingleFrameBaseline()
    }
  }

  // Handle drag listeners for calibration points (mouse and touch)
  React.useEffect(() => {
    if (!draggingPoint) return

    const handlePointerMove = (e) => {
      if (!videoRef.current) return
      const rect = videoRef.current.getBoundingClientRect()
      let x, y
      if (e.touches) {
        e.preventDefault()
        x = (e.touches[0].clientX - rect.left) / rect.width
        y = (e.touches[0].clientY - rect.top) / rect.height
      } else {
        x = (e.clientX - rect.left) / rect.width
        y = (e.clientY - rect.top) / rect.height
      }
      const clampedX = Math.max(0, Math.min(1, x))
      const clampedY = Math.max(0, Math.min(1, y))

      setCalibrationPoints((prev) => ({
        ...prev,
        [draggingPoint]: { x: clampedX, y: clampedY },
      }))
    }

    const handlePointerUp = () => {
      setDraggingPoint(null)
    }

    document.addEventListener('mousemove', handlePointerMove)
    document.addEventListener('touchmove', handlePointerMove, { passive: false })
    document.addEventListener('mouseup', handlePointerUp)
    document.addEventListener('touchend', handlePointerUp)
    return () => {
      document.removeEventListener('mousemove', handlePointerMove)
      document.removeEventListener('touchmove', handlePointerMove)
      document.removeEventListener('mouseup', handlePointerUp)
      document.removeEventListener('touchend', handlePointerUp)
    }
  }, [draggingPoint])

  const renderEyeMarkers = () => {
    if (!showEyeMarkers || !faceMetrics.eyePoints?.length) return null
    return (
      <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
        {faceMetrics.eyePoints.map((point, index) => (
          <div
            key={`${point.label}-${index}`}
            style={{
              position: 'absolute',
              left: `${point.x * 100}%`,
              top: `${point.y * 100}%`,
              width: 12,
              height: 12,
              marginLeft: -6,
              marginTop: -6,
              borderRadius: '50%',
              background: index < 2 ? 'rgba(0, 200, 255, 0.9)' : 'rgba(255, 192, 0, 0.9)',
              boxShadow: '0 0 0 4px rgba(0,0,0,0.12)',
            }}
            title={point.label}
          />
        ))}
      </div>
    )
  }

  const renderCalibrationOverlay = () => {
    const showConfirmation = state === STATUS.awaitingConfirmation
    const showSetup = state === STATUS.setup || state === STATUS.trackingLost

    // Calculate adaptive oval dimensions from face bounds
    const faceSize = faceMetrics.faceSize
    const ovalScale = faceSize > 0 ? Math.max(0.6, Math.min(1.4, faceSize / 0.25)) : 1.0
    const outerWidth = 280 * ovalScale
    const outerHeight = 320 * ovalScale
    const innerWidth = 140 * ovalScale
    const innerHeight = 160 * ovalScale
    const headWidth = 80 * ovalScale
    const headHeight = 80 * ovalScale

    const handlePointMouseDown = (pointKey) => (e) => {
      e.preventDefault()
      setDraggingPoint(pointKey)
    }

    const handlePointTouchStart = (pointKey) => (e) => {
      e.preventDefault()
      setDraggingPoint(pointKey)
    }

    const renderCalibrationPoint = (key, label, color) => {
      const point = calibrationPoints[key]
      if (!point) return null
      const isActive = draggingPoint === key
      return (
        <div
          key={key}
          onMouseDown={handlePointMouseDown(key)}
          onTouchStart={handlePointTouchStart(key)}
          style={{
            position: 'absolute',
            left: `${point.x * 100}%`,
            top: `${point.y * 100}%`,
            width: isActive ? 40 : 32,
            height: isActive ? 40 : 32,
            marginLeft: isActive ? -20 : -16,
            marginTop: isActive ? -20 : -16,
            borderRadius: '50%',
            background: color,
            border: `3px solid rgba(255,255,255,${isActive ? 1 : 0.85})`,
            cursor: isActive ? 'grabbing' : 'grab',
            boxShadow: `0 0 0 ${isActive ? 12 : 6}px rgba(0,0,0,${isActive ? 0.4 : 0.25}), inset 0 0 8px rgba(255,255,255,${isActive ? 0.6 : 0.3})`,
            transition: isActive ? 'none' : 'all 0.15s ease',
            zIndex: isActive ? 10 : 5,
            userSelect: 'none',
            touchAction: 'none',
          }}
          title={label}
        >
          <div style={{ position: 'absolute', top: -28, left: '50%', transform: 'translateX(-50%)', fontSize: 12, color: '#fff', fontWeight: 700, whiteSpace: 'nowrap', textShadow: '0 2px 4px rgba(0,0,0,0.9)', pointerEvents: 'none' }}>
            {label}
          </div>
        </div>
      )
    }

    return (
      <>
        <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
          {showSetup && (
            <>
              <div style={{ position: 'absolute', left: `${faceMetrics.faceCenter.x * 100}%`, top: `${faceMetrics.faceCenter.y * 100}%`, width: outerWidth, height: outerHeight, marginLeft: -outerWidth / 2, marginTop: -outerHeight / 2, borderRadius: 180, border: '3px dashed rgba(255,255,255,0.75)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 18 }}>
                <div style={{ width: innerWidth, height: innerHeight, borderRadius: '50% 50% 42% 42%', border: '3px solid rgba(255,255,255,0.85)', display: 'flex', justifyContent: 'center', alignItems: 'flex-end', paddingBottom: 10 }}>
                  <div style={{ width: headWidth, height: headHeight, borderRadius: '50%', border: '3px solid rgba(255,255,255,0.75)' }} />
                </div>
              </div>
              <div style={{ position: 'absolute', right: 16, bottom: 16, color: '#ccc', fontSize: 12, textAlign: 'right', maxWidth: 200 }}>
                <div>Hold steady ({setupStableTime.toFixed(1)}s / {configRef.current.setupStableSeconds.toFixed(1)}s)</div>
                <div style={{ marginTop: 4, fontSize: 11 }}>
                  {!faceMetrics.faceDetected ? 'Face not detected' :
                   setupStableTime >= 2.5 ? 'Ready to confirm' :
                   'Hold steady'}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Calibration points overlay */}
        <div style={{ position: 'absolute', inset: 0, pointerEvents: 'auto' }}>
          {renderCalibrationPoint('leftEye', 'Left Eye', 'rgba(0, 200, 255, 0.8)')}
          {renderCalibrationPoint('rightEye', 'Right Eye', 'rgba(0, 200, 255, 0.8)')}
          {renderCalibrationPoint('nose', 'Nose', 'rgba(255, 192, 0, 0.8)')}
          {renderCalibrationPoint('chin', 'Chin', 'rgba(255, 192, 0, 0.8)')}
        </div>

        {/* Status label */}
        <div style={{ position: 'absolute', left: 16, top: 16, color: '#fff', fontSize: 14, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1.2 }}>
          {showConfirmation ? 'Ready — Drag to adjust' : 'Setting up...'}
        </div>

        {/* Confirmation buttons */}
        {showConfirmation && (
          <div style={{ position: 'absolute', left: 16, bottom: 16, right: 16, display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
            <button
              onClick={handleQuickStart}
              style={{ padding: '10px 16px', borderRadius: 8, border: 'none', background: '#1976d2', color: '#fff', cursor: 'pointer', fontSize: 13, fontWeight: 700 }}
            >
              Quick Start
            </button>
            <button
              onClick={handleTryAgainCalibration}
              style={{ padding: '10px 16px', borderRadius: 8, border: '1px solid rgba(255,255,255,0.3)', background: 'rgba(255,255,255,0.1)', color: '#fff', cursor: 'pointer', fontSize: 13, fontWeight: 600 }}
            >
              Try Again
            </button>
            <button
              onClick={handleConfirmCalibration}
              style={{ padding: '10px 16px', borderRadius: 8, border: 'none', background: '#4caf50', color: '#fff', cursor: 'pointer', fontSize: 13, fontWeight: 600 }}
            >
              Confirm & Track
            </button>
          </div>
        )}

        {cameraDebugPanelEnabled() && renderDebugPanel()}
      </>
    )
  }

  const handleSkipGazeCenterCapture = () => {
    baselineSamplesRef.current = []
    baselineCaptureStartRef.current = null
    fallbackSingleFrameBaseline()
  }

  const renderReadyPause = () => {
    const trackingConfig = configRef.current
    const startTime = readyPauseStartRef.current || performance.now()
    const elapsed = (performance.now() - startTime) / 1000
    const remaining = Math.max(trackingConfig.postCalibrationPauseSeconds - elapsed, 0)
    const progress = 1 - remaining / trackingConfig.postCalibrationPauseSeconds

    return (
      <div style={{
        position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.35)',
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        zIndex: 3,
        pointerEvents: 'none'
      }}>
        <div style={{ color: '#fff', fontSize: 18, fontWeight: 800, marginBottom: 6, textShadow: '0 2px 8px rgba(0,0,0,0.5)' }}>
          Get ready
        </div>
        <div style={{
          width: 44, height: 44, borderRadius: '50%', background: '#4caf50',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: '#fff', fontSize: 20, fontWeight: 900,
          boxShadow: '0 0 0 10px rgba(76,175,80,0.22), 0 0 0 20px rgba(76,175,80,0.1)'
        }}>
          {Math.max(Math.ceil(remaining), 1)}
        </div>
        <div style={{ marginTop: 18, width: 150, height: 6, background: 'rgba(255,255,255,0.28)', borderRadius: 4, overflow: 'hidden' }}>
          <div style={{ width: `${progress * 100}%`, height: '100%', background: '#4caf50', transition: 'width 0.1s linear' }} />
        </div>
      </div>
    )
  }

  const renderLostTrackingPause = () => {
    const trackingConfig = configRef.current
    const reacquireStart = trackingReacquireStartRef.current
    const reacquireProgress = reacquireStart
      ? Math.min((performance.now() - reacquireStart) / 1000 / trackingConfig.trackingReacquireSeconds, 1)
      : 0
    const foundAgain = reacquireProgress > 0

    return (
      <div className="gaze-lost-pause" role="status" aria-live="polite">
        <div className="gaze-lost-pause__logo" aria-hidden="true">
          <span className="gaze-lost-pause__question">?</span>
          <div className="gaze-lost-pause__face">
            <span className="gaze-lost-pause__eye gaze-lost-pause__eye--left" />
            <span className="gaze-lost-pause__eye gaze-lost-pause__eye--right" />
            <span className="gaze-lost-pause__mouth" />
          </div>
        </div>
        <div className="gaze-lost-pause__title">Where did you go?</div>
        <div className="gaze-lost-pause__body">
          {foundAgain ? 'I found your eyes. Hold still for a moment.' : 'Move your face back into view.'}
        </div>
        <div className="gaze-lost-pause__meter" aria-hidden="true">
          <div style={{ width: `${reacquireProgress * 100}%` }} />
        </div>
      </div>
    )
  }

  const renderSoftLossStatus = () => (
    <div className="gaze-soft-loss" role="status" aria-live="polite" style={{
      position: 'absolute',
      left: 12,
      right: 12,
      bottom: 10,
      padding: '8px 10px',
      borderRadius: 14,
      background: 'rgba(25, 118, 210, 0.9)',
      color: '#fff',
      fontSize: 13,
      fontWeight: 800,
      textAlign: 'center',
      boxShadow: '0 8px 20px rgba(0,0,0,0.25)',
      pointerEvents: 'none',
      zIndex: 4,
    }}>
      {state === STATUS.reacquiring ? 'I found you' : 'I am finding your eyes'}
    </div>
  )

  const renderGazeCenterCapture = () => {
    const trackingConfig = configRef.current
    const startTime = baselineCaptureStartRef.current || performance.now()
    const elapsed = (performance.now() - startTime) / 1000
    const progress = Math.min(elapsed / trackingConfig.baselineCaptureSeconds, 1)
    
    return (
      <div style={{
        position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.82)',
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        zIndex: 9999
      }}>
        <div style={{ color: '#fff', fontSize: 22, fontWeight: 700, marginBottom: 12 }}>
          Look here if you can
        </div>
        <div style={{ color: 'rgba(255,255,255,0.7)', fontSize: 14, marginBottom: 28, textAlign: 'center', maxWidth: 300 }}>
          It is okay if you cannot look directly at the dot. This will continue automatically.
        </div>
        <div style={{
          width: 56, height: 56, borderRadius: '50%', background: '#0a84ff',
          boxShadow: '0 0 0 14px rgba(10,132,255,0.25), 0 0 0 28px rgba(10,132,255,0.12)'
        }} />
        <div style={{ marginTop: 32, width: 220, height: 8, background: 'rgba(255,255,255,0.2)', borderRadius: 4, overflow: 'hidden' }}>
          <div style={{ width: `${progress * 100}%`, height: '100%', background: '#4caf50', transition: 'width 0.1s linear' }} />
        </div>
        <button
          onClick={handleSkipGazeCenterCapture}
          style={{
            marginTop: 28,
            padding: '10px 16px',
            borderRadius: 8,
            border: '1px solid rgba(255,255,255,0.3)',
            background: 'rgba(255,255,255,0.1)',
            color: '#fff',
            cursor: 'pointer',
            fontSize: 13,
            fontWeight: 600
          }}
        >
          Skip and Get Ready
        </button>
      </div>
    )
  }

  const renderSilhouette = () => {
    // Render a stable silhouette during tracking to show face presence
    // without jittery landmark markers. Uses smoothed position and size.
    const center = smoothedCenterRef.current || { x: 0.5, y: 0.5 }
    const size = smoothedSizeRef.current || faceMetrics.faceSize || 0.2
    const ovalScale = Math.max(0.6, Math.min(1.4, size / 0.25))
    const outerWidth = 280 * ovalScale
    const outerHeight = 320 * ovalScale
    const headWidth = 80 * ovalScale
    const headHeight = 80 * ovalScale
    
    return (
      <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
        <div
          style={{
            position: 'absolute',
            left: `${center.x * 100}%`,
            top: `${center.y * 100}%`,
            width: outerWidth,
            height: outerHeight,
            marginLeft: -outerWidth / 2,
            marginTop: -outerHeight / 2,
            borderRadius: 180,
            border: '2px solid rgba(255, 255, 255, 0.35)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 18,
          }}
        >
          <div
            style={{
              width: headWidth,
              height: headHeight,
              borderRadius: '50%',
              border: '2px solid rgba(255, 255, 255, 0.4)',
            }}
          />
        </div>
      </div>
    )
  }

  const renderCalibrationCaption = () => (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18, width: '100%', maxWidth: 520, marginTop: 18 }}>
      <div style={{ textAlign: 'center', maxWidth: 520 }}>
        <div style={{ fontSize: 20, fontWeight: 700, color: '#222' }}>Calibration</div>
        <div style={{ marginTop: 6, color: '#555', fontSize: 15 }}>Hold your face steady in the outline for 2-3 seconds. Then drag the points to fine-tune alignment.</div>
        <button
          type="button"
          onClick={() => setShowEyeMarkers((visible) => !visible)}
          style={{ marginTop: 12, padding: '8px 12px', borderRadius: 10, border: '1px solid rgba(0,0,0,0.08)', background: '#fff', cursor: 'pointer', fontSize: 13 }}
        >
          {showEyeMarkers ? 'Hide eye markers' : 'Show eye markers'}
        </button>
      </div>
    </div>
  )

	  const renderCompactOverlay = () => {
	    const activeBaseline = baselineRef.current || baseline
	    const ready = state === STATUS.tracking && activeBaseline !== null
	    const gettingReady = state === STATUS.readyPause && activeBaseline !== null
      const softlyLost = state === STATUS.softLost
      const reacquiring = state === STATUS.reacquiring
	    const color = ready ? '#4caf50' : reacquiring ? '#36c4ff' : softlyLost ? '#ffca28' : '#ff9800'
	    const label = ready ? 'Tracking' : reacquiring ? 'I found you' : softlyLost ? 'Finding eyes' : gettingReady ? 'Get ready' : 'Not ready'
    return (
      <>
        <div style={{ position: 'absolute', left: 8, top: 8, width: 12, height: 12, borderRadius: '50%', background: color, boxShadow: `0 0 0 4px ${color}40` }} />
        <button
          type="button"
          onClick={recalibrateCamera}
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: '100%',
            height: '100%',
            border: 'none',
            background: 'transparent',
            cursor: 'pointer',
            padding: 0,
          }}
        />
        <div style={{ position: 'absolute', right: 12, top: 10, display: 'flex', flexDirection: 'column', gap: 2, textAlign: 'right' }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: '#fff' }}>{label}</div>
	          <div style={{ fontSize: 12, color: '#ccc' }}>
              {ready ? 'Eye-driven gaze tracking' : reacquiring ? 'Almost ready' : softlyLost ? 'Cursor is paused' : gettingReady ? 'Selection starts soon' : 'Tap to recalibrate'}
            </div>
        </div>
        <button
          type="button"
          onClick={() => setShowEyeMarkers((visible) => !visible)}
          style={{ position: 'absolute', left: 10, bottom: 10, padding: '10px 14px', borderRadius: 14, border: '1px solid rgba(255,255,255,0.18)', background: 'rgba(255,255,255,0.08)', color: '#fff', cursor: 'pointer', fontSize: 12 }}
        >
          {showEyeMarkers ? 'Hide eye markers' : 'Show eye markers'}
        </button>
        <button
          type="button"
          onClick={handleTeacherRecenter}
          style={{ position: 'absolute', right: 10, bottom: 10, padding: '10px 14px', borderRadius: 14, border: '1px solid rgba(255,255,255,0.18)', background: 'rgba(76,175,80,0.22)', color: '#fff', cursor: 'pointer', fontSize: 12, fontWeight: 700 }}
        >
          Teacher Recenter
        </button>
      </>
    )
  }

  const renderDebugPanel = () => (
    <div style={{ position: 'absolute', left: 16, top: 48, padding: '10px 12px', background: 'rgba(0,0,0,0.72)', color: '#fff', fontSize: 11, borderRadius: 10, lineHeight: 1.5, maxWidth: 280, zIndex: 2 }}>
      <div style={{ fontWeight: 700, marginBottom: 4 }}>Debug</div>
      <div>state: {debugInfo.state}</div>
      <div>faceDetected: {debugInfo.faceDetected ? 'yes' : 'no'}</div>
      <div>irisAvailable: {debugInfo.irisAvailable ? 'yes' : 'no'}</div>
      <div>baselineExists: {debugInfo.baselineExists ? 'yes' : 'no'}</div>
      <div>usingPrimaryIris: {debugInfo.usingPrimaryIris ? 'yes' : 'no'}</div>
      <div>quality: {(debugInfo.trackingQuality || 0).toFixed(2)}</div>
      <div>profile: {debugInfo.currentProfile}</div>
      <div>dwell: {debugInfo.currentDwellSeconds}s</div>
      <div>lossReason: {debugInfo.lossReason || 'none'}</div>
      <div>eyeDeltaPrimary: {debugInfo.eyeDeltaPrimary.toFixed(3)}</div>
      <div>eyeDeltaFallback: {debugInfo.eyeDeltaFallback.toFixed(3)}</div>
      <div>headDelta: {debugInfo.headDelta.toFixed(3)}</div>
      <div>controlOffset: {debugInfo.controlOffset.toFixed(3)}</div>
      <div>gazeX: {debugInfo.gazeX.toFixed(3)}</div>
      <div>candidateZone: {debugInfo.candidateZone}</div>
    </div>
  )

  const renderErrorState = () => (
    <div style={{ textAlign: 'center', padding: 24, maxWidth: 380 }}>
      <div style={{ color: '#b00020', fontSize: 18, fontWeight: 700, marginBottom: 14 }}>Camera error</div>
      <div style={{ color: '#333', marginBottom: 18 }}>{error || 'Unable to start the camera.'}</div>
      <button onClick={() => { setErrorState(null); setStarted(false); setStateWithRef(STATUS.idle) }} style={{ padding: '10px 16px', fontSize: 14, borderRadius: 10 }}>Try again</button>
    </div>
  )

  const renderIntro = () => (
    <div style={{ textAlign: 'center', maxWidth: 520, display: 'flex', flexDirection: 'column', gap: 18, alignItems: 'center' }}>
      <div style={{ fontSize: 20, fontWeight: 700 }}>Enable the camera to begin calibration</div>
      <div style={{ color: '#555', fontSize: 15, lineHeight: 1.6 }}>The tracker will guide you through a quick alignment step. After calibration, the camera will shrink to a small status badge.</div>
      <button onClick={startCamera} style={{ padding: '14px 20px', borderRadius: 10, fontSize: 16, background: '#1976d2', color: '#fff', border: 'none', cursor: 'pointer' }}>Enable Camera</button>
      <div style={{ color: '#777', fontSize: 13 }}>If you don't see a prompt, allow camera access in browser settings.</div>
    </div>
  )

  const isCompactCamera = state === STATUS.tracking || state === STATUS.readyPause || state === STATUS.softLost || state === STATUS.reacquiring
  const isModalCamera = !isCompactCamera

  const getTrackerShellStyle = () => {
    if (isCompactCamera) {
      return {
        position: 'fixed',
        top: 82,
        right: 18,
        width: 180,
        height: 52,
        zIndex: 1000,
        pointerEvents: 'auto',
      }
    }

    return {
      position: 'fixed',
      inset: 0,
      zIndex: 1000,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 16,
      padding: 18,
      background: 'rgba(10, 18, 32, 0.56)',
      backdropFilter: 'blur(3px)',
      pointerEvents: 'auto',
    }
  }

  const getVideoWrapperStyle = () => {
    if (isCompactCamera) {
      return {
        position: 'relative',
        width: 170,
        height: 42,
        borderRadius: 18,
        overflow: 'hidden',
        background: 'rgba(20,20,20,0.92)',
        boxShadow: '0 12px 32px rgba(0,0,0,0.35)',
      }
    }
    return {
      position: 'relative',
      width: 'min(88vw, 460px)',
      height: 'min(58vh, 340px)',
      minHeight: 280,
      background: '#111',
      borderRadius: 24,
      overflow: 'hidden',
      boxShadow: '0 20px 45px rgba(0,0,0,0.30)',
    }
  }

	  const getVideoStyle = () => ({
    position: 'absolute',
    inset: 0,
    width: '100%',
    height: '100%',
    objectFit: 'cover',
	    filter: isCompactCamera ? 'brightness(0.35) saturate(0.9)' : 'brightness(0.35) blur(0.5px) saturate(0.9)',
	    transform: isCompactCamera ? 'scale(1.2) scaleX(-1)' : 'scaleX(-1)',
  })

  return (
    <div style={getTrackerShellStyle()}>
      <div style={getVideoWrapperStyle()}>
        <video
          ref={attachVideoRef}
          muted
          playsInline
          autoPlay
          style={getVideoStyle()}
        />
        {(state === STATUS.setup || state === STATUS.awaitingConfirmation) && renderEyeMarkers()}
        {(state === STATUS.setup || state === STATUS.awaitingConfirmation) && renderCalibrationOverlay()}
        {(state === STATUS.softLost || state === STATUS.reacquiring) && renderSoftLossStatus()}
        {state === STATUS.trackingLost && renderLostTrackingPause()}
	        {(state === STATUS.tracking || state === STATUS.readyPause || state === STATUS.softLost || state === STATUS.reacquiring) && renderSilhouette()}
	        {(state === STATUS.tracking || state === STATUS.readyPause || state === STATUS.softLost || state === STATUS.reacquiring) && renderCompactOverlay()}
	        {state === STATUS.readyPause && renderReadyPause()}
	      </div>
	      {state === STATUS.gazeCenterCapture && renderGazeCenterCapture()}
      {(state === STATUS.setup || state === STATUS.awaitingConfirmation) && renderCalibrationCaption()}
      {state === STATUS.idle && renderIntro()}
      {state === STATUS.error && renderErrorState()}
    </div>
  )
}

function clamp(value, min = 0, max = 1) {
  return Math.min(max, Math.max(min, value))
}

function distance(a = {}, b = {}) {
  return Math.hypot((a.x ?? 0.5) - (b.x ?? 0.5), (a.y ?? 0.5) - (b.y ?? 0.5))
}

export function resetGazeSmoother(smoother, point = { x: 0.5, y: 0.5 }) {
  if (!smoother) return null
  const safePoint = { x: clamp(point.x ?? 0.5), y: clamp(point.y ?? 0.5) }
  smoother.filtered = safePoint
  smoother.lastRaw = safePoint
  smoother.lastTime = null
  smoother.pendingOutlier = null
  smoother.outlierFrames = 0
  return smoother
}

export function createGazeSmoother(profile = {}) {
  return resetGazeSmoother({
    profile,
    filtered: { x: 0.5, y: 0.5 },
    lastRaw: { x: 0.5, y: 0.5 },
    lastTime: null,
    pendingOutlier: null,
    outlierFrames: 0,
  })
}

export function filterGazeOutlier(rawGaze, previousFilteredGaze, profile = {}, smoother = null) {
  if (!rawGaze) return previousFilteredGaze || { x: 0.5, y: 0.5 }
  const safeRaw = { x: clamp(rawGaze.x ?? 0.5), y: clamp(rawGaze.y ?? 0.5) }
  const previous = previousFilteredGaze || safeRaw
  const jump = distance(safeRaw, previous)
  const threshold = profile.outlierJumpThreshold ?? 0.18
  if (jump <= threshold) {
    if (smoother) {
      smoother.pendingOutlier = null
      smoother.outlierFrames = 0
    }
    return safeRaw
  }

  if (!smoother) return previous
  const pendingJump = smoother.pendingOutlier ? distance(safeRaw, smoother.pendingOutlier) : Infinity
  smoother.outlierFrames = pendingJump < threshold * 0.45 ? smoother.outlierFrames + 1 : 1
  smoother.pendingOutlier = safeRaw
  return smoother.outlierFrames >= 3 ? safeRaw : previous
}

export function smoothGazePosition(rawGaze, previousGaze, quality = {}, speed = 0, profile = {}) {
  const level = quality?.level || 'weak'
  const score = quality?.score ?? 0
  let alpha = 0.04
  if (level === 'strong') {
    alpha = speed > 0.12 ? 0.32 : speed > 0.045 ? 0.24 : 0.18
  } else if (level === 'medium' || score >= (profile.moveQualityThreshold ?? 0.35)) {
    alpha = speed > 0.08 ? 0.20 : 0.12
  }
  const previous = previousGaze || rawGaze || { x: 0.5, y: 0.5 }
  const raw = rawGaze || previous
  return {
    x: clamp(previous.x + (raw.x - previous.x) * alpha),
    y: clamp(previous.y + (raw.y - previous.y) * alpha),
  }
}

export function limitCursorStep(previousRendered, nextRendered, maxStep = 0.045) {
  const previous = previousRendered || nextRendered || { x: 0.5, y: 0.5 }
  const next = nextRendered || previous
  const step = distance(previous, next)
  if (!step || step <= maxStep) return { x: clamp(next.x), y: clamp(next.y) }
  const ratio = maxStep / step
  return {
    x: clamp(previous.x + (next.x - previous.x) * ratio),
    y: clamp(previous.y + (next.y - previous.y) * ratio),
  }
}

export function computeRenderedGaze(controlGaze, magneticTarget = {}, quality = {}, profile = {}) {
  const base = controlGaze || { x: 0.5, y: 0.5 }
  const center = magneticTarget?.center
  const qualityScore = quality?.score ?? 0
  if (!center || qualityScore < (profile.moveQualityThreshold ?? 0.35)) {
    return { x: clamp(base.x), y: clamp(base.y) }
  }
  const magnetStrength = magneticTarget.inside
    ? (profile.magnetStrength ?? 0.18)
    : (profile.magnetStrength ?? 0.18) * 0.55
  return {
    x: clamp(base.x + (center.x - base.x) * magnetStrength),
    y: clamp(base.y + (center.y - base.y) * magnetStrength),
  }
}

export function updateGazeSmoother(smoother, rawPoint, quality = {}, now = 0) {
  const active = smoother || createGazeSmoother()
  const profile = active.profile || {}
  const filteredRaw = filterGazeOutlier(rawPoint, active.filtered, profile, active)
  const deltaSeconds = active.lastTime ? Math.max((now - active.lastTime) / 1000, 0.001) : 0.016
  const speed = distance(filteredRaw, active.filtered) / deltaSeconds
  const smoothed = smoothGazePosition(filteredRaw, active.filtered, quality, speed, profile)
  active.filtered = limitCursorStep(active.filtered, smoothed, profile.maxCursorStepPerFrame ?? 0.045)
  active.lastRaw = rawPoint || active.lastRaw
  active.lastTime = now
  return {
    point: active.filtered,
    rawPoint: filteredRaw,
    speed,
    outlierHeld: filteredRaw !== rawPoint,
  }
}

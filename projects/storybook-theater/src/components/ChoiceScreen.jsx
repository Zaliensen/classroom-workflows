import React, { Suspense, lazy, useState, useEffect, useRef, useCallback, useMemo } from 'react'
import { flushSync } from 'react-dom'
import ChoiceCard from './ChoiceCard'
import LogoManHost from '../host/LogoManHost'
import L3StoryBuilder from '../level3/Level3StoryBuilder'
import { useChoicePresentationMachine } from '../engagement/choicePresentationMachine'
import { resolveEngagementSettings } from '../engagement/engagementSettings'
import { speakAsync, stopSpeaking } from '../utils/speech'
import { playGeneratedStinger } from '../utils/childrenGameMusic'
import { playChoiceSound, playDwellMilestoneSounds, resetChoiceSoundDwellMilestones } from '../engagement/choiceSoundEffects'
import './ChoiceScreen.css'

// Camera implementation remains in source for review; it is not loaded or activated.
const CameraTracker = () => null

const CELEBRATION_DURATION_MS = 900
const LEVEL3_CELEBRATION_DURATION_MS = 1000
const EYE_GAZE_AUTO_SHUFFLE_IDLE_MS = 16000
const DEFAULT_GAZE_TARGET_REGIONS = {
  left: { x1: 0.03, y1: 0.36, x2: 0.49, y2: 0.94, pad: 0.12 },
  right: { x1: 0.51, y1: 0.36, x2: 0.97, y2: 0.94, pad: 0.12 },
  shuffle: { x1: 0.38, y1: 0, x2: 0.62, y2: 0.18, pad: 0.05 },
}
const GAZE_MAGNET_POINTS = {
  left: { x: 0.25, y: 0.66 },
  right: { x: 0.75, y: 0.66 },
  shuffle: { x: 0.5, y: 0.08 },
}
const GUIDE_MESSAGES = {
  idle: ['Pick a story world!', 'Look at one big card.', 'I am ready with you.'],
  left: ['You found one!', 'Keep looking!', 'Almost there!'],
  right: ['You found one!', 'Keep looking!', 'Almost there!'],
  shuffle: ['New choices?', 'Look up to shuffle.'],
  listening: ['Listen first.', 'Then choose.'],
  selected: ['Great choosing!', 'Wow!', 'You did it!'],
  softLost: ['Finding your eyes.', 'I will wait.'],
  reacquiring: ['I found you!', 'Ready again.'],
}

function cleanClassToken(value, fallback = 'story') {
  const token = String(value || '').trim().toLowerCase().replace(/[_\s]+/g, '-').replace(/[^a-z0-9-]/g, '')
  return token || fallback
}

function celebrationThemeKey(option = {}, themeChoice = {}, storyContext = {}) {
  const text = [
    option.theme,
    option.themeFamily,
    option.resolvedFamilyKey,
    option.id,
    option.label,
    themeChoice?.theme,
    themeChoice?.id,
    themeChoice?.label,
    storyContext?.theme?.theme,
    storyContext?.theme?.id,
    storyContext?.theme?.label,
    ...(option.tags || []),
    ...(themeChoice?.tags || []),
    ...(storyContext?.theme?.tags || []),
  ].filter(Boolean).join(' ').toLowerCase()

  if (/\bspace|rocket|moon|star|alien|astronaut\b/.test(text)) return 'space'
  if (/\brobot|future|cyber\b/.test(text)) return 'robot'
  if (/\bfire|firestation|firefighter|truck|hose\b/.test(text)) return 'fire'
  if (/\bpolice|city|street|town|community|helper|construction|hospital\b/.test(text)) return 'community'
  if (/\bcastle|knight|crown|royal|dragon|wizard|magic|fairy|shadow|villain\b/.test(text)) return text.includes('shadow') || text.includes('villain') ? 'dark' : 'castle'
  if (/\bforest|jungle|garden|park|nature|tree|leaf\b/.test(text)) return 'forest'
  if (/\bocean|sea|pirate|ship|treasure|island|underwater\b/.test(text)) return text.includes('pirate') || text.includes('treasure') ? 'pirate' : 'ocean'
  if (/\bsnow|ice|arctic|winter|cold\b/.test(text)) return 'snow'
  if (/\bdesert|sand|oasis|cactus\b/.test(text)) return 'desert'
  if (/\bsport|soccer|basketball|baseball|field|score|goal|ball\b/.test(text)) return 'sports'
  if (/\bschool|class|book|library|teacher|pencil|science\b/.test(text)) return 'school'
  if (/\bfood|pizza|kitchen|snack|chef|cake|candy|icecream\b/.test(text)) return 'food'
  if (/\bmusic|band|dance|song\b/.test(text)) return 'music'
  if (/\bweather|rain|storm|cloud\b/.test(text)) return 'weather'
  if (/\beaster|christmas|halloween|holiday|birthday|party|circus|rainbow\b/.test(text)) return 'holiday'
  if (/\banimal|zoo|pet|puppy|bird|deer|penguin|dinosaur|farm\b/.test(text)) return 'animal'
  if (/\btrain|car|boat|airport|transport|travel\b/.test(text)) return 'transport'
  return 'community'
}

function celebrationMotionKey(option = {}) {
  return cleanClassToken(option.choiceAnimation || option.animation || 'celebration', 'celebration')
}

function playCelebrationMusic(context) {
  playGeneratedStinger(context)
}

function clamp(value, min = 0, max = 1) {
  return Math.min(max, Math.max(min, value))
}

function normalizeTrackingQuality(value) {
  if (value && typeof value === 'object') return value
  const score = Number.isFinite(value) ? value : 1
  return {
    score,
    level: score >= 0.75 ? 'strong' : score >= 0.45 ? 'medium' : 'weak',
    canMoveCursor: score >= 0.45,
    canSelect: score >= 0.75,
    reasons: [],
  }
}

function GuidePuppet({ gazeDirection, gazePoint, progress, selectionActive, isListening, celebration, trackingState, trackingQuality, directionsVisible }) {
  const softLost = trackingState === 'softLost'
  const reacquiring = trackingState === 'reacquiring'
  const activeState = celebration ? 'selected' : softLost ? 'softLost' : reacquiring ? 'reacquiring' : isListening ? 'listening' : gazeDirection || 'idle'
  const messages = GUIDE_MESSAGES[activeState] || GUIDE_MESSAGES.idle
  const message = messages[Math.min(messages.length - 1, Math.floor((progress || 0) * messages.length))]
  const cursorLookX = clamp((0.5 - (gazePoint?.x ?? 0.5)) * 2, -1, 1)
  const cursorLookY = clamp(((gazePoint?.y ?? 0.5) - 0.48) * 2, -1, 1)
  const lookAmount = gazeDirection === 'left' ? -1 : gazeDirection === 'right' ? 1 : cursorLookX
  const isChoosing = gazeDirection === 'left' || gazeDirection === 'right'

  return (
    <div
      className={[
        'choice-guide',
        `choice-guide--${activeState}`,
        isChoosing ? 'choice-guide--choosing' : '',
        !directionsVisible ? 'choice-guide--roaming' : '',
        selectionActive ? 'choice-guide--ready' : 'choice-guide--waiting',
      ].filter(Boolean).join(' ')}
      aria-live="polite"
    >
      {directionsVisible && (
        <div className="choice-guide__bubble">{softLost ? 'Finding your eyes.' : reacquiring ? 'I found you!' : message}</div>
      )}
      <div
        className="choice-guide__puppet"
        style={{
          '--guide-look': lookAmount,
          '--guide-look-x': cursorLookX,
          '--guide-look-y': cursorLookY,
          '--guide-quality': trackingQuality?.score ?? 1,
        }}
      >
        <span className="choice-guide__monster-fur" aria-hidden="true" />
        <span className="choice-guide__monster-horn choice-guide__monster-horn--left" aria-hidden="true" />
        <span className="choice-guide__monster-horn choice-guide__monster-horn--right" aria-hidden="true" />
        <span className="choice-guide__monster-feet" aria-hidden="true" />
        <span className="choice-guide__monster-arm choice-guide__monster-arm--left" aria-hidden="true" />
        <span className="choice-guide__monster-arm choice-guide__monster-arm--right" aria-hidden="true" />
        <span className="choice-guide__monster-eye choice-guide__monster-eye--left" aria-hidden="true" />
        <span className="choice-guide__monster-eye choice-guide__monster-eye--right" aria-hidden="true" />
        <span className="choice-guide__monster-nose" aria-hidden="true" />
        <span className="choice-guide__monster-mouth" aria-hidden="true" />
        <span className="choice-guide__monster-belly" aria-hidden="true">★</span>
      </div>
    </div>
  )
}

function StarCursor({ mode, gaze, gazeDirection, progress, trackingQuality, trackingState, selected }) {
  const quality = normalizeTrackingQuality(trackingQuality)
  const cursorState = selected
    ? 'selected'
    : trackingState === 'softLost'
      ? 'softLost'
      : trackingState === 'reacquiring'
        ? 'reacquiring'
        : progress > 0.02
          ? 'dwelling'
          : gazeDirection
            ? 'nearTarget'
            : mode === 'head'
              ? 'tracking'
              : 'idle'
  const cursorClassName = [
    'choice-gaze-star',
    mode === 'head' ? 'choice-gaze-star--head' : 'choice-gaze-star--touch',
    gazeDirection ? 'choice-gaze-star--targeting' : '',
    progress > 0.78 ? 'choice-gaze-star--nearly-there' : '',
    `choice-gaze-star--${cursorState}`,
  ].filter(Boolean).join(' ')

  return (
    <div
      className={cursorClassName}
      style={{
        '--gaze-x': `${clamp(gaze.x) * 100}%`,
        '--gaze-y': `${clamp(gaze.y) * 100}%`,
        '--gaze-progress': progress,
        '--tracking-quality': quality.score,
      }}
      aria-hidden="true"
    >
      <span className="choice-gaze-star__halo" />
      <span className="choice-gaze-star__glyph">★</span>
      <span className="choice-gaze-star__sparkle choice-gaze-star__sparkle--one" />
      <span className="choice-gaze-star__sparkle choice-gaze-star__sparkle--two" />
    </div>
  )
}

export default function ChoiceScreen({ name, prompt, data, index, storyProgress = null, onSelect, onShuffle, mode, setMode, touchChoiceCount = 2, themeChoice, storyContext = {}, level3ThemePlan = null, onLevel3Complete, soundEnabled = true, engagementSettings = {} }) {
  const round = data?.[index]
  const resolvedEngagementSettings = resolveEngagementSettings(engagementSettings)
  const [highlight, setHighlight] = useState(null)
  const [gazeDirection, setGazeDirection] = useState(null)
  const [gazeX, setGazeX] = useState(0.5)
  const [gazeY, setGazeY] = useState(0.5)
  const [displayGaze, setDisplayGaze] = useState({ x: 0.5, y: 0.5 })
  const [trackingQuality, setTrackingQuality] = useState(normalizeTrackingQuality(1))
  const [trackingState, setTrackingState] = useState('idle')
  const [gazeTarget, setGazeTarget] = useState(null)
  const [dwellTarget, setDwellTarget] = useState(null)
  const [softLossActive, setSoftLossActive] = useState(false)
  const [targetRegions, setTargetRegions] = useState(DEFAULT_GAZE_TARGET_REGIONS)
  const [progress, setProgress] = useState(0)
  const [celebration, setCelebration] = useState(null)
  const [level3EntryActive, setLevel3EntryActive] = useState(mode === 'level3_drag')
  const [isPromptReading, setIsPromptReading] = useState(mode === 'head')
  const [canSelect, setCanSelect] = useState(mode !== 'head')
  const [showDirectionOverlay, setShowDirectionOverlay] = useState(true)
  const timeoutRef = useRef(null)
  const modeUpdateTimerRef = useRef(null)
  const selectingRef = useRef(false)
  const readingRunRef = useRef(0)
  const displayGazeRef = useRef({ x: 0.5, y: 0.5 })
  const targetGazeRef = useRef({ x: 0.5, y: 0.5 })
  const choiceAreaRef = useRef(null)
  const leftCardRef = useRef(null)
  const rightCardRef = useRef(null)
  const shuffleRef = useRef(null)
  const lastRegionUpdateRef = useRef(0)
  const autoShuffleTimerRef = useRef(null)
  const presentation = useChoicePresentationMachine({
    enabled: Boolean(round),
    prompt: prompt || 'Make a choice!',
    leftLabel: round?.left?.label || '',
    rightLabel: round?.right?.label || '',
    choicePresentation: resolvedEngagementSettings.choicePresentation,
    eyeGazeActivation: resolvedEngagementSettings.eyeGazeActivation,
    languageMode: resolvedEngagementSettings.hostLanguageMode,
  })
  const restartPresentation = presentation.restart
  const confirmPresentation = presentation.confirm
  const selectionActive =
    canSelect &&
    !celebration &&
    (
      mode !== 'head' ||
      !soundEnabled ||
      resolvedEngagementSettings.eyeGazeActivation === 'always' ||
      presentation.isSelectionActive
    )
  const selectionReady = selectionActive
  const eyeGazeDwellSeconds = resolvedEngagementSettings.dwellSeconds
  const gesture = celebration
    ? 'celebrate'
    : dwellTarget && progress >= 0.5
      ? 'nod'
      : gazeDirection === 'left'
        ? 'lookLeft'
        : gazeDirection === 'right'
          ? 'lookRight'
          : presentation.hostGesture
  const hostExpression = softLossActive
    ? 'gentleConcern'
    : trackingState === 'reacquiring'
      ? 'happy'
      : progress >= 0.5
        ? 'excited'
        : presentation.hostExpression
  const activeMeterTarget = progress > 0.001
    ? (dwellTarget || gazeDirection || gazeTarget)
    : (gazeDirection || gazeTarget)
  const isLevel3Mode = mode === 'level3_drag' || level3EntryActive
  const visibleTouchChoiceCount = mode === 'touch' ? Math.min(4, Math.max(2, Number(touchChoiceCount) || 2)) : 2
  const visibleChoiceEntries = useMemo(() => {
    const seen = new Set()
    const add = (choices, option, side) => {
      const key = String(option?.id || option?.label || '').toLowerCase()
      if (!option || !key || seen.has(key)) return
      seen.add(key)
      choices.push({ option, side })
    }
    const choices = []
    add(choices, round?.left, 'left')
    add(choices, round?.right, 'right')
    ;(round?.options || []).forEach((option) => {
      add(choices, option, `choice-${choices.length + 1}`)
    })
    return choices.slice(0, visibleTouchChoiceCount)
  }, [round, visibleTouchChoiceCount])

  const handleModeChange = useCallback((nextMode) => {
    if (nextMode === 'head') return // Camera mode is omitted from this publication review.
    if (nextMode === mode || (nextMode === 'level3_drag' && isLevel3Mode)) {
      return
    }
    if (modeUpdateTimerRef.current) {
      window.clearTimeout(modeUpdateTimerRef.current)
      modeUpdateTimerRef.current = null
    }

    if (nextMode === 'level3_drag') {
      flushSync(() => setLevel3EntryActive(true))
      modeUpdateTimerRef.current = window.setTimeout(() => {
        modeUpdateTimerRef.current = null
        setMode(nextMode)
      }, 80)
      return
    }

    setLevel3EntryActive(false)
    setMode(nextMode)
  }, [isLevel3Mode, mode, setMode])

  useEffect(() => {
    setShowDirectionOverlay(true)
    if (!round || isLevel3Mode || mode === 'touch') return undefined
    const timer = window.setTimeout(() => {
      setShowDirectionOverlay(false)
    }, 7000)
    return () => window.clearTimeout(timer)
  }, [isLevel3Mode, mode, round?.beat, round?.left?.id, round?.right?.id, prompt])

  useEffect(() => {
    if (mode === 'level3_drag') {
      setLevel3EntryActive(true)
      return undefined
    }
    setLevel3EntryActive(false)
    return undefined
  }, [mode])

  useEffect(() => () => {
    if (modeUpdateTimerRef.current) {
      window.clearTimeout(modeUpdateTimerRef.current)
    }
  }, [])

  const handlePickOption = useCallback((option, side = 'choice') => {
    if (selectingRef.current || !selectionActive) return
    if (option) {
      selectingRef.current = true
      readingRunRef.current += 1
      confirmPresentation()
      stopSpeaking()
      setHighlight(side)
      setGazeDirection(null)
      setDwellTarget(null)
      setProgress(0)
      setCelebration({ side, option })
      playChoiceSound('selectionSuccess', { soundEnabled, target: side })
      if (timeoutRef.current) clearTimeout(timeoutRef.current)
      timeoutRef.current = window.setTimeout(() => {
        setCelebration(null)
        setHighlight(null)
        selectingRef.current = false
        onSelect({ ...option, beat: round?.beat })
      }, CELEBRATION_DURATION_MS)
    }
  },[selectionActive, round, onSelect, confirmPresentation, soundEnabled])

  const handlePick = useCallback((side)=>{
    const option = side === 'left' ? round?.left : round?.right
    handlePickOption(option, side)
  }, [handlePickOption, round])

  const onLeftHold = useCallback(()=>{
    if (!selectionActive) return
    setHighlight('left')
    if (timeoutRef.current) clearTimeout(timeoutRef.current)
    timeoutRef.current = window.setTimeout(() => { handlePick('left') }, 50)
  }, [selectionActive, handlePick])

  const onRightHold = useCallback(()=>{
    if (!selectionActive) return
    setHighlight('right')
    if (timeoutRef.current) clearTimeout(timeoutRef.current)
    timeoutRef.current = window.setTimeout(() => { handlePick('right') }, 50)
  }, [selectionActive, handlePick])

  const handleLevel3Complete = useCallback((result) => {
    if (!result) return
    playChoiceSound('selectionSuccess', { soundEnabled, target: 'level3' })
    onLevel3Complete?.(result)
  }, [onLevel3Complete, soundEnabled])

  const handleShuffle = useCallback(() => {
    if (selectingRef.current || !round || !onShuffle) return
    if (timeoutRef.current) clearTimeout(timeoutRef.current)
    readingRunRef.current += 1
    stopSpeaking()
    setHighlight(null)
    setGazeDirection(null)
    setDwellTarget(null)
    setProgress(0)
    setCelebration(null)
    setIsPromptReading(false)
    setCanSelect(false)
    onShuffle()
  }, [onShuffle, round])

  useEffect(() => {
    if (!round?.left || !round?.right) return
    const leftLabel = String(round.left.label || '').trim().toLowerCase()
    const rightLabel = String(round.right.label || '').trim().toLowerCase()
    if (!leftLabel || leftLabel !== rightLabel) return
    console.error(
      `[EyeGaze] Both choices have the same label "${round.left.label}". ` +
      `This should not happen. Forcing a shuffle before rendering the duplicate pair.`,
    )
    handleShuffle()
  }, [handleShuffle, round])

  const onShuffleHold = useCallback(() => {
    if (!selectionActive) return
    handleShuffle()
  }, [selectionActive, handleShuffle])

  const handleChoiceAreaPointerMove = useCallback((event) => {
    if (mode !== 'touch') return
    const rect = event.currentTarget.getBoundingClientRect()
    if (!rect.width || !rect.height) return
    const nextX = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width))
    const nextY = Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height))
    setGazeX(nextX)
    setGazeY(nextY)
  }, [mode])

  const readPromptAndChoices = useCallback(async () => {
    if (!round) return
    const runId = readingRunRef.current + 1
    readingRunRef.current = runId
    setGazeDirection(null)
    setDwellTarget(null)
    setProgress(0)
    stopSpeaking()

    if (!soundEnabled) {
      setIsPromptReading(false)
      setCanSelect(true)
      return
    }

    const shouldWaitForPrompt = mode === 'head'
    setCanSelect(!shouldWaitForPrompt)
    setIsPromptReading(shouldWaitForPrompt)
    restartPresentation()

    if (isLevel3Mode) {
      await speakAsync(prompt || 'Build a sentence!', { rate: 1.02, pitch: 1.68 })
    } else {
      await speakAsync(prompt || 'Make a choice!', { rate: 1.0, pitch: 1.7 })
      for (const entry of visibleChoiceEntries) {
        await speakAsync(entry.option?.label || '', { rate: 1.03, pitch: 1.68 })
      }
    }

    if (readingRunRef.current !== runId) return
    setIsPromptReading(false)
    setCanSelect(true)
  }, [isLevel3Mode, mode, prompt, restartPresentation, round, soundEnabled, visibleChoiceEntries])

  useEffect(() => {
    if (!soundEnabled) {
      readingRunRef.current += 1
      stopSpeaking()
      setIsPromptReading(false)
      setCanSelect(true)
    }
  }, [soundEnabled])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      readPromptAndChoices()
    }, 0)
    return () => {
      window.clearTimeout(timer)
      readingRunRef.current += 1
      stopSpeaking()
    }
  }, [readPromptAndChoices])

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }
    }
  }, [])

  useEffect(() => {
    if (!celebration?.option || !soundEnabled) return undefined
    playChoiceSound('selectionCelebration', { soundEnabled, target: celebration.side, cooldownMs: 700 })
    playCelebrationMusic({
      screen: 'choices',
      mode,
      beat: round?.beat,
      themeId: storyContext?.theme?.id || themeChoice?.id || celebration.option.theme,
      themeFamily: storyContext?.theme?.resolvedFamilyKey || storyContext?.theme?.id || themeChoice?.id,
      label: celebration.option.label,
      choiceLeft: round?.left?.label,
      choiceRight: round?.right?.label,
      tags: [
        ...(celebration.option.tags || []),
        ...(storyContext?.theme?.tags || []),
        ...(themeChoice?.tags || []),
      ],
      choiceSerial: `${round?.beat || 'choice'}-${celebration.side}-${celebration.option.id || celebration.option.label}`,
    })
    const speechTimer = window.setTimeout(() => {
      speakAsync(celebration.option.label || 'Great choice!', {
        rate: 0.66,
        pitch: 1.76,
        volume: 1,
      }).catch(() => {})
    }, 300)

    return () => {
      window.clearTimeout(speechTimer)
    }
  }, [celebration, mode, round, soundEnabled, storyContext, themeChoice])

  useEffect(() => {
    if (!soundEnabled || !(gazeTarget === 'left' || gazeTarget === 'right' || gazeTarget === 'shuffle')) return
    playChoiceSound('gazeEnterCard', { soundEnabled, target: gazeTarget, cooldownMs: 700 })
  }, [gazeTarget, soundEnabled])

  useEffect(() => {
    playDwellMilestoneSounds(progress, { soundEnabled, target: dwellTarget || gazeTarget || 'choice' })
    if (progress <= 0.001) resetChoiceSoundDwellMilestones()
  }, [dwellTarget, gazeTarget, progress, soundEnabled])

  useEffect(() => {
    if (trackingState === 'softLost') playChoiceSound('softLost', { soundEnabled, cooldownMs: 1200 })
    if (trackingState === 'reacquiring') playChoiceSound('reacquired', { soundEnabled, cooldownMs: 1200 })
  }, [soundEnabled, trackingState])

  useEffect(() => {
    targetGazeRef.current = { x: gazeX, y: gazeY }
  }, [gazeX, gazeY])

  useEffect(() => {
    if (mode === 'head') return
    const next = { x: gazeX, y: gazeY }
    const current = displayGazeRef.current
    if (
      Math.abs(current.x - next.x) < 0.001 &&
      Math.abs(current.y - next.y) < 0.001
    ) {
      return
    }
    displayGazeRef.current = next
    setDisplayGaze(next)
  }, [gazeX, gazeY, mode])

  useEffect(() => {
    const nextTarget = gazeDirection || gazeTarget
    if (nextTarget === 'left' || nextTarget === 'right' || nextTarget === 'shuffle') {
      setDwellTarget(nextTarget)
    } else if (progress <= 0.001) {
      setDwellTarget(null)
    }
  }, [gazeDirection, gazeTarget, progress])

  useEffect(() => {
    if (autoShuffleTimerRef.current) {
      window.clearTimeout(autoShuffleTimerRef.current)
      autoShuffleTimerRef.current = null
    }

    const studentIsActivelySelecting =
      progress > 0.02 ||
      softLossActive ||
      celebration ||
      selectingRef.current

    if (
      mode !== 'head' ||
      !selectionActive ||
      !round ||
      !onShuffle ||
      studentIsActivelySelecting
    ) {
      return undefined
    }

    autoShuffleTimerRef.current = window.setTimeout(() => {
      if (!selectingRef.current) {
        handleShuffle()
      }
    }, EYE_GAZE_AUTO_SHUFFLE_IDLE_MS)

    return () => {
      if (autoShuffleTimerRef.current) {
        window.clearTimeout(autoShuffleTimerRef.current)
        autoShuffleTimerRef.current = null
      }
    }
  }, [celebration, handleShuffle, mode, onShuffle, progress, round, selectionActive, softLossActive])

  useEffect(() => {
    const measureTargetRegions = () => {
      const now = performance.now()
      if (now - lastRegionUpdateRef.current < 80) return
      lastRegionUpdateRef.current = now
      const normalizeRect = (element, fallback) => {
        if (!element) return fallback
        const rect = element.getBoundingClientRect()
        if (!rect.width || !rect.height) return fallback
        return {
          x1: clamp(rect.left / window.innerWidth),
          y1: clamp(rect.top / window.innerHeight),
          x2: clamp(rect.right / window.innerWidth),
          y2: clamp(rect.bottom / window.innerHeight),
          centerX: clamp((rect.left + rect.width / 2) / window.innerWidth),
          centerY: clamp((rect.top + rect.height / 2) / window.innerHeight),
          pad: resolvedEngagementSettings.targetMargin ?? fallback?.pad ?? 0.16,
        }
      }
      setTargetRegions({
        left: normalizeRect(leftCardRef.current, DEFAULT_GAZE_TARGET_REGIONS.left),
        right: normalizeRect(rightCardRef.current, DEFAULT_GAZE_TARGET_REGIONS.right),
        shuffle: normalizeRect(shuffleRef.current, DEFAULT_GAZE_TARGET_REGIONS.shuffle),
      })
    }

    measureTargetRegions()
    window.addEventListener('resize', measureTargetRegions)
    window.addEventListener('scroll', measureTargetRegions, true)
    const id = window.setInterval(measureTargetRegions, 500)
    return () => {
      window.removeEventListener('resize', measureTargetRegions)
      window.removeEventListener('scroll', measureTargetRegions, true)
      window.clearInterval(id)
    }
  }, [mode, round, resolvedEngagementSettings.targetMargin])

  useEffect(() => {
    if (mode !== 'head') return undefined

    let frameId = 0
    const tick = () => {
      const current = displayGazeRef.current
      const rawTarget = targetGazeRef.current
      const magnetPoint = gazeDirection ? GAZE_MAGNET_POINTS[gazeDirection] : null
      const magnetStrength = mode === 'head' && magnetPoint
        ? (gazeDirection === 'shuffle' ? 0.28 : 0.42)
        : 0
      const target = magnetPoint
        ? {
            x: rawTarget.x + (magnetPoint.x - rawTarget.x) * magnetStrength,
            y: rawTarget.y + (magnetPoint.y - rawTarget.y) * magnetStrength,
          }
        : rawTarget
      const distance = Math.hypot(target.x - current.x, target.y - current.y)
      const quality = normalizeTrackingQuality(trackingQuality)
      const confidence = clamp(quality.score, 0.25, 1)
      const responsiveness = mode === 'head'
        ? clamp(0.14 + distance * 1.9, 0.16, 0.48) * confidence
        : 0.58
      const next = {
        x: current.x + (target.x - current.x) * responsiveness,
        y: current.y + (target.y - current.y) * responsiveness,
      }

      if (Math.abs(target.x - next.x) < 0.0015) next.x = target.x
      if (Math.abs(target.y - next.y) < 0.0015) next.y = target.y

      if (
        Math.abs(current.x - next.x) >= 0.001 ||
        Math.abs(current.y - next.y) >= 0.001
      ) {
        displayGazeRef.current = next
        setDisplayGaze(next)
      } else if (
        Math.abs(current.x - target.x) < 0.0015 &&
        Math.abs(current.y - target.y) < 0.0015
      ) {
        displayGazeRef.current = target
      }
      frameId = window.requestAnimationFrame(tick)
    }

    frameId = window.requestAnimationFrame(tick)
    return () => window.cancelAnimationFrame(frameId)
  }, [gazeDirection, mode, trackingQuality])

  const guidePromptText = selectionActive
    ? (mode === 'touch' ? 'Tap a big card to choose.' : 'Look at a big card to choose.')
    : soundEnabled ? 'Listen first. Choices will wait.' : 'Choose when you are ready.'
  const progressCurrent = Number(storyProgress?.current) || index + 1
  const progressTotal = Number(storyProgress?.total) || data?.length || 1
  const statusText = isPromptReading && soundEnabled ? 'Listening...' : round ? `Story step ${progressCurrent} of ${progressTotal}` : 'Waiting for the next choice...'

  return (
    <div className={`choice-screen choice-screen--mode-${cleanClassToken(mode)}`}>
      {celebration && (
        <div
          className={`choice-celebration choice-celebration--${celebration.side}`}
          aria-live="polite"
        >
          <div className="choice-celebration__stars" aria-hidden="true">
            {Array.from({ length: 12 }).map((_, starIndex) => <span key={starIndex}>★</span>)}
          </div>
          <div className="choice-celebration__orbit" aria-hidden="true">
            <div className="choice-celebration__emoji-comet">
              <div className="choice-celebration__emoji-circle">
                {celebration.option.image || '★'}
              </div>
            </div>
          </div>
          <div className="choice-celebration__music-bars" aria-hidden="true">
            <span />
            <span />
            <span />
            <span />
          </div>
          <div className="choice-celebration__logo-man" aria-hidden="true">
            <div className="choice-celebration__logo-head">
              <span />
              <span />
              <i />
            </div>
            <strong>{celebration.option.image || '★'}</strong>
          </div>
          <div
            className={[
              'choice-celebration__mascot',
              `choice-celebration__mascot--${celebration.side}`,
              `choice-celebration__mascot--theme-${celebrationThemeKey(celebration.option, themeChoice, storyContext)}`,
              `choice-celebration__mascot--motion-${celebrationMotionKey(celebration.option)}`,
            ].join(' ')}
            aria-hidden="true"
          >
            <div className="choice-celebration__hat" />
            <div className="choice-celebration__face">
              <span className="choice-celebration__eye" />
              <span className="choice-celebration__eye" />
              <span className="choice-celebration__smile" />
            </div>
            <div className="choice-celebration__book">
              {celebration.option.image || '★'}
            </div>
            <div className="choice-celebration__badge">
              {celebration.option.image || '★'}
            </div>
          </div>
          <div className="choice-celebration__text">
            Great choice!
            <span>{celebration.option.label}</span>
          </div>
        </div>
      )}
      <div className="choice-screen__background" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
      <div className="choice-screen__mode-controls">
        <button disabled={!!celebration} onClick={()=>handleModeChange('touch')} data-active={mode === 'touch'}>Touch</button>
        <button disabled title="Camera is disabled in this review" data-active={false}>Eye Gaze (disabled)</button>
        <button
          disabled={!!celebration}
          onClick={()=>handleModeChange('level3_drag')}
          data-active={isLevel3Mode}
        >
          Level 3
        </button>
        <button disabled={!!celebration || !round} onClick={readPromptAndChoices}>Repeat</button>
      </div>
      <button
        ref={shuffleRef}
        type="button"
        disabled={!!celebration || !round}
        onClick={handleShuffle}
        className={`choice-screen__shuffle ${gazeDirection === 'shuffle' ? 'choice-screen__shuffle--gazed' : ''}`}
      >
        {gazeDirection === 'shuffle' ? `Shuffling ${Math.ceil(progress * 100)}%` : 'Shuffle Choices'}
      </button>
      <main className="choice-screen__stage">
        <section
          className={`choice-screen__guide-zone ${showDirectionOverlay ? '' : 'choice-screen__guide-zone--directions-hidden'}`}
          style={{
            '--guide-stage-x': clamp(displayGaze.x, 0.15, 0.85),
            '--guide-stage-y': clamp(displayGaze.y, 0.18, 0.62),
          }}
        >
          <GuidePuppet
            gazeDirection={gazeDirection}
            gazePoint={displayGaze}
            progress={progress}
            selectionActive={selectionActive}
            isListening={isPromptReading}
            celebration={celebration}
            trackingState={trackingState}
            trackingQuality={trackingQuality}
            directionsVisible={showDirectionOverlay}
          />
          <LogoManHost
            placement="choice"
            compact
            quiet
            state={presentation.hostState}
            expression={hostExpression}
            gesture={gesture}
            side={gazeDirection || gazeTarget || null}
          />
          <div className="choice-screen__prompt-panel" aria-hidden={!showDirectionOverlay}>
            {!isLevel3Mode && <h1>{prompt || 'Make a choice'}</h1>}
            <p>{name ? `Story for ${name}` : 'Story adventure'}</p>
            <strong>{guidePromptText}</strong>
          </div>
          <div
            aria-live="polite"
            className={`choice-screen__state-pill ${selectionActive ? 'choice-screen__state-pill--ready' : 'choice-screen__state-pill--listening'}`}
            aria-hidden={!showDirectionOverlay}
          >
            {selectionActive ? 'Now choose.' : soundEnabled ? 'Listen first.' : 'Ready.'}
          </div>
        </section>

        {isLevel3Mode ? (
          <div className="choice-screen__level3-stage">
            <L3StoryBuilder
              key={`level3-${storyContext?.theme?.id || 'story'}-${name}`}
              studentName={name || 'Student'}
              themePlan={level3ThemePlan || storyContext.level3ThemePlan}
              promptReady={selectionActive}
              disabled={!selectionActive || !!celebration}
              onComplete={handleLevel3Complete}
            />
          </div>
        ) : (
          <div
            ref={choiceAreaRef}
            onPointerMove={handleChoiceAreaPointerMove}
            className={`choice-screen__choices choice-screen__choices--count-${visibleChoiceEntries.length}`}
          >
            <StarCursor
            mode={mode}
            gaze={displayGaze}
            gazeDirection={activeMeterTarget}
            progress={progress}
              trackingQuality={trackingQuality}
              trackingState={trackingState}
              selected={Boolean(celebration)}
            />
            {visibleChoiceEntries.map(({ option, side }) => {
              const isGazeSide = side === 'left' || side === 'right'
              const slotRef = side === 'left' ? leftCardRef : side === 'right' ? rightCardRef : null
              const isNear = isGazeSide && (gazeTarget === side || gazeDirection === side || activeMeterTarget === side)
              return (
                <div
                  key={option.id || `${side}-${option.label}`}
                  ref={slotRef}
                  className="choice-screen__choice-slot"
                  data-gaze-near={isNear}
                >
                  <ChoiceCard
                    side={side}
                    option={option}
                    onClick={() => { if(mode==='touch') handlePickOption(option, side) }}
                    highlighted={highlight===side || (isGazeSide && (gazeTarget===side || gazeDirection===side))}
                    countdown={0}
                    progress={activeMeterTarget === side ? progress : 0}
                    disabled={!selectionActive || !!celebration}
                    activeChoiceSide={presentation.activeChoiceSide}
                    selected={highlight === side}
                    confirmed={celebration?.side === side}
                    shouldCalmMotion={presentation.shouldCalmMotion}
                    gazeTarget={gazeTarget}
                    trackingQuality={trackingQuality}
                    isNearTarget={gazeTarget === side}
                    isDwellPaused={!selectionReady || softLossActive || trackingQuality.level === 'medium'}
                    selectionReady={selectionReady}
                  />
                </div>
              )
            })}
          </div>
        )}
      </main>

      <div className="choice-screen__footer">
        {mode==='head' && round && (
          <Suspense fallback={<div>Loading Eye Gaze...</div>}>
            <CameraTracker
              enabled={true}
              selectionEnabled={!celebration && selectionActive}
              trackingProfile={resolvedEngagementSettings.trackingProfile}
              dwellSeconds={eyeGazeDwellSeconds}
              onLeftHold={onLeftHold}
              onRightHold={onRightHold}
              onShuffleHold={onShuffleHold}
              setGazeDirection={setGazeDirection}
              setGazeX={setGazeX}
              setGazeY={setGazeY}
              onProgressChange={setProgress}
              onTrackingQualityChange={(quality) => setTrackingQuality(normalizeTrackingQuality(quality))}
              onTrackingStateChange={setTrackingState}
              onGazeTargetChange={setGazeTarget}
              onSoftLossChange={setSoftLossActive}
              magneticTargetsEnabled
              choicePresentationActive={!selectionActive}
              targetRegions={targetRegions}
            />
          </Suspense>
        )}
        <div>{statusText}</div>
      </div>
    </div>
  )
}

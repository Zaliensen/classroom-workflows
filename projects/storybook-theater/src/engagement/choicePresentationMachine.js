import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { hostStateForPresentation } from '../host/logoManHostMapper.js'

export const CHOICE_PRESENTATION_STATES = [
  'idle',
  'attentionCue',
  'readQuestion',
  'presentLeft',
  'presentRight',
  'readyToChoose',
  'selecting',
  'confirmed',
  'transitioning',
]

const PRESENTATION_DURATIONS = {
  fast: {
    attentionCue: 250,
    readQuestion: 420,
    presentLeft: 520,
    presentRight: 520,
    readyToChoose: 150,
  },
  normal: {
    attentionCue: 420,
    readQuestion: 680,
    presentLeft: 740,
    presentRight: 740,
    readyToChoose: 180,
  },
  slow: {
    attentionCue: 620,
    readQuestion: 1000,
    presentLeft: 1100,
    presentRight: 1100,
    readyToChoose: 240,
  },
}

export function createChoicePresentationTimeline(choicePresentation = 'normal') {
  const durations = PRESENTATION_DURATIONS[choicePresentation] || PRESENTATION_DURATIONS.normal
  return [
    { step: 'attentionCue', durationMs: durations.attentionCue },
    { step: 'readQuestion', durationMs: durations.readQuestion },
    { step: 'presentLeft', durationMs: durations.presentLeft },
    { step: 'presentRight', durationMs: durations.presentRight },
    { step: 'readyToChoose', durationMs: durations.readyToChoose },
    { step: 'selecting', durationMs: 0 },
  ]
}

export function getPresentationSnapshot(step = 'idle', options = {}) {
  const gateAfterPrompt = options.eyeGazeActivation !== 'always'
  const ready = step === 'readyToChoose' || step === 'selecting' || step === 'confirmed'
  const isSelectionActive = gateAfterPrompt ? ready : step !== 'idle'
  const host = hostStateForPresentation(step, options)

  return {
    currentPresentationStep: step,
    isSelectionActive,
    activeChoiceSide: host.activeChoiceSide,
    shouldCalmMotion: host.shouldCalmMotion || ready,
    hostGesture: host.hostGesture,
    hostExpression: host.hostExpression,
    hostState: host.hostState,
    hostMessage: host.hostMessage,
  }
}

export function useChoicePresentationMachine({
  enabled = true,
  prompt = '',
  leftLabel = '',
  rightLabel = '',
  choicePresentation = 'normal',
  eyeGazeActivation = 'afterPromptOnly',
  languageMode = 'simple',
  onStepChange,
} = {}) {
  const [step, setStep] = useState('idle')
  const [runId, setRunId] = useState(0)
  const timersRef = useRef([])

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((timer) => window.clearTimeout(timer))
    timersRef.current = []
  }, [])

  const restart = useCallback(() => {
    clearTimers()
    setStep(enabled ? 'attentionCue' : 'idle')
    setRunId((id) => id + 1)
  }, [clearTimers, enabled])

  const confirm = useCallback(() => {
    clearTimers()
    setStep('confirmed')
    const timer = window.setTimeout(() => setStep('transitioning'), 520)
    timersRef.current = [timer]
  }, [clearTimers])

  useEffect(() => {
    restart()
    return clearTimers
  }, [restart, clearTimers, prompt, leftLabel, rightLabel, choicePresentation, eyeGazeActivation])

  useEffect(() => {
    if (!enabled || step === 'idle') return undefined
    const timeline = createChoicePresentationTimeline(choicePresentation)
    const currentIndex = timeline.findIndex((item) => item.step === step)
    if (currentIndex < 0) return undefined
    const current = timeline[currentIndex]
    if (!current.durationMs || currentIndex >= timeline.length - 1) return undefined
    const timer = window.setTimeout(() => {
      setStep(timeline[currentIndex + 1]?.step || 'selecting')
    }, current.durationMs)
    timersRef.current.push(timer)
    return () => window.clearTimeout(timer)
  }, [choicePresentation, enabled, runId, step])

  useEffect(() => {
    onStepChange?.(step)
  }, [onStepChange, step])

  return useMemo(() => ({
    ...getPresentationSnapshot(step, {
      prompt,
      leftLabel,
      rightLabel,
      eyeGazeActivation,
      languageMode,
    }),
    restart,
    confirm,
  }), [confirm, eyeGazeActivation, languageMode, leftLabel, prompt, restart, rightLabel, step])
}

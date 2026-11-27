import { useCallback, useEffect, useRef, useState } from 'react'
import { stopSpeaking } from './speech'
import { buildMusicScore, playGeneratedStinger, scheduleScoreStep } from './childrenGameMusic'

const DEFAULT_MUSIC_CONTEXT = {
  screen: 'name',
  mode: 'name',
  label: 'name screen',
}

export default function useBackgroundMusic({ initialSoundEnabled = true } = {}) {
  const [soundEnabled, setSoundEnabled] = useState(initialSoundEnabled)
  const [soundStarted, setSoundStarted] = useState(false)
  const audioContextRef = useRef(null)
  const masterGainRef = useRef(null)
  const filterRef = useRef(null)
  const timerRef = useRef(null)
  const stepRef = useRef(0)
  const soundEnabledRef = useRef(initialSoundEnabled)
  const musicContextRef = useRef(DEFAULT_MUSIC_CONTEXT)
  const scoreRef = useRef(buildMusicScore(DEFAULT_MUSIC_CONTEXT))

  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current)
      timerRef.current = null
    }
  }, [])

  const scheduleLoop = useCallback(() => {
    if (typeof window === 'undefined') return
    clearTimer()
    const playNext = () => {
      if (!audioContextRef.current || !masterGainRef.current) return
      if (audioContextRef.current.state === 'suspended') {
        audioContextRef.current.resume?.().catch(() => {})
      }
      scheduleScoreStep(audioContextRef.current, filterRef.current || masterGainRef.current, scoreRef.current, stepRef.current)
      stepRef.current += 1
    }

    playNext()
    timerRef.current = window.setInterval(playNext, scoreRef.current.tempoMs)
  }, [clearTimer])

  const stopMusic = useCallback((updateState = true) => {
    clearTimer()

    if (audioContextRef.current) {
      audioContextRef.current.close()
      audioContextRef.current = null
      masterGainRef.current = null
      filterRef.current = null
    }

    if (updateState) {
      setSoundStarted(false)
    }
  }, [clearTimer])

  const startMusic = useCallback(() => {
    if (!soundEnabledRef.current || audioContextRef.current || typeof window === 'undefined') return

    const AudioContextClass = window.AudioContext || window.webkitAudioContext
    if (!AudioContextClass) return

    const audioContext = new AudioContextClass()
    const masterGain = audioContext.createGain()
    const filter = audioContext.createBiquadFilter()
    const score = scoreRef.current

    masterGain.gain.setValueAtTime(0.0001, audioContext.currentTime)
    masterGain.gain.exponentialRampToValueAtTime(score.volume || 0.04, audioContext.currentTime + 0.18)
    filter.type = 'lowpass'
    filter.frequency.setValueAtTime(score.filter || 2200, audioContext.currentTime)
    filter.Q.setValueAtTime(0.7, audioContext.currentTime)
    filter.connect(masterGain)
    masterGain.connect(audioContext.destination)

    audioContextRef.current = audioContext
    masterGainRef.current = masterGain
    filterRef.current = filter
    scheduleLoop()
    setSoundStarted(true)
  }, [scheduleLoop])

  const setMusicContext = useCallback((nextContext = {}) => {
    const mergedContext = {
      ...DEFAULT_MUSIC_CONTEXT,
      ...nextContext,
    }
    musicContextRef.current = mergedContext
    const previousTempo = scoreRef.current?.tempoMs
    const nextScore = buildMusicScore(mergedContext)
    scoreRef.current = nextScore
    stepRef.current = 0

    if (audioContextRef.current && masterGainRef.current) {
      const now = audioContextRef.current.currentTime
      masterGainRef.current.gain.cancelScheduledValues(now)
      masterGainRef.current.gain.setTargetAtTime(nextScore.volume || 0.04, now, 0.16)
      if (filterRef.current) {
        filterRef.current.frequency.cancelScheduledValues(now)
        filterRef.current.frequency.setTargetAtTime(nextScore.filter || 2200, now, 0.18)
      }
      if (previousTempo !== nextScore.tempoMs) {
        scheduleLoop()
      }
    }
  }, [scheduleLoop])

  const playChoiceMusic = useCallback((choiceContext = {}) => {
    if (!soundEnabledRef.current) return
    playGeneratedStinger({
      ...musicContextRef.current,
      ...choiceContext,
      mode: 'choice-confirmation',
    })
  }, [])

  useEffect(() => () => stopMusic(false), [stopMusic])

  const startAfterGesture = useCallback(() => {
    if (soundEnabledRef.current) {
      startMusic()
    }
  }, [startMusic])

  const toggleSound = useCallback((event) => {
    event?.stopPropagation()

    if (!soundEnabledRef.current) {
      soundEnabledRef.current = true
      setSoundEnabled(true)
      startMusic()
      return
    }

    soundEnabledRef.current = false
    setSoundEnabled(false)
    stopSpeaking()
    stopMusic()
  }, [startMusic, stopMusic])

  return {
    soundEnabled,
    soundStarted,
    startAfterGesture,
    toggleSound,
    setMusicContext,
    playChoiceMusic,
  }
}

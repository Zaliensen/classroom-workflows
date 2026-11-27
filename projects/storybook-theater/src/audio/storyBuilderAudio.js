import { playStoryMotif, playStoryTone, resolveStoryAudioSettings } from './soundEffects.js'

const MOTIFS = {
  wordPicked: [
    { frequency: 523.25, duration: 0.08, type: 'triangle', volume: 0.24 },
  ],
  blankFilled: [
    { frequency: 493.88, duration: 0.08, type: 'sine', volume: 0.24 },
    { frequency: 659.25, duration: 0.1, type: 'triangle', volume: 0.22, delay: 0.07 },
  ],
  pageTurn: [
    { frequency: 392, duration: 0.08, type: 'sine', volume: 0.18 },
    { frequency: 523.25, duration: 0.1, type: 'sine', volume: 0.18, delay: 0.06 },
  ],
  storyComplete: [
    { frequency: 523.25, duration: 0.12, type: 'triangle', volume: 0.28 },
    { frequency: 659.25, duration: 0.13, type: 'triangle', volume: 0.26, delay: 0.1 },
    { frequency: 783.99, duration: 0.16, type: 'sine', volume: 0.22, delay: 0.2 },
  ],
  gentleError: [
    { frequency: 349.23, duration: 0.09, type: 'sine', volume: 0.16 },
  ],
}

export function shouldUseStoryBuilderAudio(settings = {}) {
  const resolved = resolveStoryAudioSettings(settings)
  return resolved.enabled && !resolved.reducedSensory
}

export function playStoryBuilderSound(eventName, settings = {}) {
  const motif = MOTIFS[eventName]
  if (motif) {
    return playStoryMotif(motif, {
      settings,
      cooldownKey: `story-builder:${eventName}`,
      cooldownMs: eventName === 'storyComplete' ? 900 : 220,
    })
  }

  return playStoryTone({
    frequency: 440,
    duration: 0.08,
    volume: 0.18,
    settings,
    cooldownKey: `story-builder:${eventName || 'tone'}`,
  })
}

export function playWordPicked(settings) {
  return playStoryBuilderSound('wordPicked', settings)
}

export function playBlankFilled(settings) {
  return playStoryBuilderSound('blankFilled', settings)
}

export function playPageTurn(settings) {
  return playStoryBuilderSound('pageTurn', settings)
}

export function playStoryComplete(settings) {
  return playStoryBuilderSound('storyComplete', settings)
}

export function playGentleCorrection(settings) {
  return playStoryBuilderSound('gentleError', settings)
}

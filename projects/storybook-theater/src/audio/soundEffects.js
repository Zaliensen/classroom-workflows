export const STORY_AUDIO_DEFAULTS = {
  enabled: true,
  reducedSensory: false,
  volume: 0.42,
}

const cooldowns = new Map()

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value))
}

function nowMs() {
  return typeof performance !== 'undefined' ? performance.now() : Date.now()
}

function getAudioContext() {
  if (typeof window === 'undefined') return null
  const AudioContextClass = window.AudioContext || window.webkitAudioContext
  if (!AudioContextClass) return null
  window.__storyBuilderAudioContext ||= new AudioContextClass()
  return window.__storyBuilderAudioContext
}

export function resolveStoryAudioSettings(settings = {}) {
  const sensoryLevel = settings.sensoryLevel || settings.sensoryMode || ''
  const soundEffects = settings.soundEffects ?? settings.soundEnabled ?? settings.enabled
  const reducedSensory = Boolean(
    settings.reducedSensory
      || settings.reduceSensory
      || settings.prefersReducedMotion
      || sensoryLevel === 'reduced'
      || soundEffects === 'off',
  )

  return {
    enabled: soundEffects !== false && soundEffects !== 'off' && settings.enabled !== false,
    reducedSensory,
    volume: clamp(Number.isFinite(settings.volume) ? settings.volume : STORY_AUDIO_DEFAULTS.volume, 0, 1),
  }
}

export function canPlayStorySound(key, cooldownMs = 180) {
  const current = nowMs()
  const last = cooldowns.get(key) || 0
  if (current - last < cooldownMs) return false
  cooldowns.set(key, current)
  return true
}

export function resetStorySoundCooldowns() {
  cooldowns.clear()
}

export function playStoryTone({
  frequency = 440,
  duration = 0.12,
  type = 'sine',
  volume = 0.35,
  delay = 0,
  settings,
  cooldownKey = '',
  cooldownMs = 180,
} = {}) {
  const resolved = resolveStoryAudioSettings(settings)
  if (!resolved.enabled || resolved.reducedSensory) return false
  if (cooldownKey && !canPlayStorySound(cooldownKey, cooldownMs)) return false

  const context = getAudioContext()
  if (!context) return false
  if (context.state === 'suspended') context.resume().catch(() => {})

  const start = context.currentTime + delay
  const oscillator = context.createOscillator()
  const gain = context.createGain()
  oscillator.type = type
  oscillator.frequency.setValueAtTime(frequency, start)
  gain.gain.setValueAtTime(0.0001, start)
  gain.gain.exponentialRampToValueAtTime(clamp(volume * resolved.volume, 0.0002, 0.85), start + 0.015)
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration)
  oscillator.connect(gain)
  gain.connect(context.destination)
  oscillator.start(start)
  oscillator.stop(start + duration + 0.02)
  return true
}

export function playStoryMotif(notes = [], options = {}) {
  const resolved = resolveStoryAudioSettings(options.settings)
  if (!resolved.enabled || resolved.reducedSensory) return false
  if (options.cooldownKey && !canPlayStorySound(options.cooldownKey, options.cooldownMs || 260)) return false

  notes.forEach((note) => {
    playStoryTone({
      ...options,
      ...note,
      settings: { ...resolved, enabled: true },
      cooldownKey: '',
    })
  })
  return notes.length > 0
}

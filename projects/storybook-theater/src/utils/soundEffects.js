export const SOUND_EFFECT_VOLUMES = {
  choicePresented: 0.30,
  gazeEnterCard: 0.35,
  dwellStart: 0.35,
  dwellHalfway: 0.45,
  dwellAlmostDone: 0.55,
  selectionSuccess: 0.90,
  selectionCelebration: 0.95,
  softLost: 0.28,
  reacquired: 0.50,
  keyboardFun: 0.35,
}

const cooldowns = new Map()

function getAudioContext() {
  if (typeof window === 'undefined') return null
  const AudioContextClass = window.AudioContext || window.webkitAudioContext
  if (!AudioContextClass) return null
  if (!window.__storyAppSoundContext) {
    window.__storyAppSoundContext = new AudioContextClass()
  }
  return window.__storyAppSoundContext
}

function playTone(context, output, frequency, start, duration, volume, type = 'sine') {
  const oscillator = context.createOscillator()
  const gain = context.createGain()
  oscillator.type = type
  oscillator.frequency.setValueAtTime(frequency, start)
  gain.gain.setValueAtTime(0.0001, start)
  gain.gain.exponentialRampToValueAtTime(Math.max(volume, 0.0002), start + 0.018)
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration)
  oscillator.connect(gain)
  gain.connect(output)
  oscillator.start(start)
  oscillator.stop(start + duration + 0.02)
}

function shouldPlay(key, cooldownMs = 0) {
  const now = typeof performance !== 'undefined' ? performance.now() : Date.now()
  const last = cooldowns.get(key) || 0
  if (now - last < cooldownMs) return false
  cooldowns.set(key, now)
  return true
}

export function playSoundEffect(type, {
  soundEnabled = true,
  volume = 1,
  target = '',
  cooldownMs = 0,
} = {}) {
  if (!soundEnabled) return false
  const baseVolume = SOUND_EFFECT_VOLUMES[type] ?? 0.35
  const cooldownKey = `${type}:${target}`
  const resolvedCooldown = cooldownMs || (type === 'gazeEnterCard' ? 700 : type.startsWith('selection') ? 700 : 220)
  if (!shouldPlay(cooldownKey, resolvedCooldown)) return false
  const context = getAudioContext()
  if (!context) return false
  if (context.state === 'suspended') context.resume().catch(() => {})
  const master = context.createGain()
  master.gain.setValueAtTime(Math.min(baseVolume * volume, 1), context.currentTime)
  master.connect(context.destination)
  const start = context.currentTime + 0.01

  if (type === 'selectionSuccess' || type === 'selectionCelebration') {
    playTone(context, master, 523.25, start, 0.16, 0.95, 'triangle')
    playTone(context, master, 659.25, start + 0.12, 0.18, 0.82, 'triangle')
    playTone(context, master, 783.99, start + 0.24, 0.22, 0.74, 'sine')
    playTone(context, master, 1046.5, start + 0.42, 0.12, 0.46, 'sine')
    playTone(context, master, 1318.5, start + 0.52, 0.12, 0.34, 'sine')
    return true
  }

  if (type === 'dwellAlmostDone') {
    playTone(context, master, 659.25, start, 0.12, 0.45, 'sine')
    playTone(context, master, 880, start + 0.1, 0.14, 0.38, 'sine')
    return true
  }

  if (type === 'dwellHalfway') {
    playTone(context, master, 587.33, start, 0.14, 0.34, 'sine')
    return true
  }

  if (type === 'reacquired') {
    playTone(context, master, 523.25, start, 0.10, 0.34, 'triangle')
    playTone(context, master, 659.25, start + 0.09, 0.12, 0.26, 'triangle')
    return true
  }

  const frequency = type === 'softLost' ? 392 : type === 'gazeEnterCard' ? 523.25 : 440
  playTone(context, master, frequency, start, 0.11, 0.28, 'sine')
  return true
}

export function resetSoundEffectCooldowns() {
  cooldowns.clear()
}

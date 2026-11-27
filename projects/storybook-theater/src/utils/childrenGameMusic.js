const NOTE = {
  C3: 130.81,
  D3: 146.83,
  Eb3: 155.56,
  E3: 164.81,
  F3: 174.61,
  G3: 196.0,
  A3: 220.0,
  Bb3: 233.08,
  B3: 246.94,
  C4: 261.63,
  D4: 293.66,
  Eb4: 311.13,
  E4: 329.63,
  F4: 349.23,
  G4: 392.0,
  A4: 440.0,
  Bb4: 466.16,
  B4: 493.88,
  C5: 523.25,
  D5: 587.33,
  Eb5: 622.25,
  E5: 659.25,
  F5: 698.46,
  G5: 783.99,
  A5: 880.0,
  Bb5: 932.33,
  B5: 987.77,
  C6: 1046.5,
  D6: 1174.66,
  E6: 1318.51,
  F6: 1396.91,
  G6: 1567.98,
}

const THEME_PROFILES = {
  name: {
    tempoMs: 340,
    wave: 'square',
    harmonyWave: 'triangle',
    scale: [NOTE.C5, NOTE.D5, NOTE.E5, NOTE.G5, NOTE.A5, NOTE.C6],
    bass: [NOTE.C3, NOTE.F3, NOTE.G3, NOTE.C4],
    motif: [0, 2, 4, 2, 1, 3, 5, 3],
    sparkle: 1,
    percussion: 'soft',
    volume: 0.04,
  },
  space: {
    tempoMs: 420,
    wave: 'sine',
    harmonyWave: 'triangle',
    scale: [NOTE.C5, NOTE.D5, NOTE.E5, NOTE.G5, NOTE.B5, NOTE.C6],
    bass: [NOTE.C3, NOTE.G3, NOTE.B3, NOTE.E4],
    motif: [0, 3, 5, 4, 2, 5, 3, 1],
    sparkle: 1.35,
    filter: 1600,
    percussion: 'pulse',
    volume: 0.045,
  },
  castle: {
    tempoMs: 390,
    wave: 'triangle',
    harmonyWave: 'sine',
    scale: [NOTE.D4, NOTE.F4, NOTE.G4, NOTE.A4, NOTE.C5, NOTE.D5],
    bass: [NOTE.D3, NOTE.A3, NOTE.Bb3, NOTE.C4],
    motif: [0, 2, 4, 5, 4, 2, 1, 0],
    sparkle: 0.75,
    percussion: 'drum',
    volume: 0.046,
  },
  dark: {
    tempoMs: 410,
    wave: 'triangle',
    harmonyWave: 'sine',
    scale: [NOTE.C4, NOTE.Eb4, NOTE.F4, NOTE.G4, NOTE.Bb4, NOTE.C5],
    bass: [NOTE.C3, NOTE.Eb3, NOTE.G3, NOTE.Bb3],
    motif: [0, 1, 3, 4, 2, 3, 1, 0],
    sparkle: 0.35,
    percussion: 'tick',
    volume: 0.041,
  },
  forest: {
    tempoMs: 370,
    wave: 'triangle',
    harmonyWave: 'sine',
    scale: [NOTE.G4, NOTE.A4, NOTE.B4, NOTE.D5, NOTE.E5, NOTE.G5],
    bass: [NOTE.G3, NOTE.D3, NOTE.E3, NOTE.C3],
    motif: [0, 2, 1, 3, 4, 3, 1, 2],
    sparkle: 1.1,
    percussion: 'wood',
    volume: 0.043,
  },
  ocean: {
    tempoMs: 430,
    wave: 'sine',
    harmonyWave: 'triangle',
    scale: [NOTE.F4, NOTE.G4, NOTE.A4, NOTE.C5, NOTE.D5, NOTE.F5],
    bass: [NOTE.F3, NOTE.C3, NOTE.D3, NOTE.A3],
    motif: [0, 1, 3, 4, 3, 1, 2, 0],
    sparkle: 0.9,
    filter: 1200,
    percussion: 'wave',
    volume: 0.044,
  },
  pirate: {
    tempoMs: 330,
    wave: 'square',
    harmonyWave: 'triangle',
    scale: [NOTE.D4, NOTE.F4, NOTE.G4, NOTE.A4, NOTE.C5, NOTE.D5],
    bass: [NOTE.D3, NOTE.A3, NOTE.D3, NOTE.C3],
    motif: [0, 2, 4, 2, 5, 4, 2, 0],
    sparkle: 0.5,
    percussion: 'drum',
    volume: 0.046,
  },
  robot: {
    tempoMs: 285,
    wave: 'square',
    harmonyWave: 'square',
    scale: [NOTE.C4, NOTE.E4, NOTE.G4, NOTE.B4, NOTE.C5, NOTE.E5],
    bass: [NOTE.C3, NOTE.C3, NOTE.G3, NOTE.E3],
    motif: [0, 4, 1, 3, 2, 5, 3, 1],
    sparkle: 0.6,
    percussion: 'beep',
    volume: 0.04,
  },
  fire: {
    tempoMs: 310,
    wave: 'sawtooth',
    harmonyWave: 'triangle',
    scale: [NOTE.E4, NOTE.G4, NOTE.A4, NOTE.B4, NOTE.D5, NOTE.E5],
    bass: [NOTE.E3, NOTE.B3, NOTE.A3, NOTE.G3],
    motif: [0, 1, 3, 5, 4, 2, 3, 1],
    sparkle: 0.45,
    percussion: 'drum',
    volume: 0.039,
  },
  community: {
    tempoMs: 345,
    wave: 'triangle',
    harmonyWave: 'sine',
    scale: [NOTE.C5, NOTE.D5, NOTE.F5, NOTE.G5, NOTE.A5, NOTE.C6],
    bass: [NOTE.C3, NOTE.F3, NOTE.G3, NOTE.C4],
    motif: [0, 1, 2, 4, 3, 2, 4, 5],
    sparkle: 1,
    percussion: 'soft',
    volume: 0.043,
  },
  snow: {
    tempoMs: 460,
    wave: 'sine',
    harmonyWave: 'triangle',
    scale: [NOTE.A4, NOTE.B4, NOTE.C5, NOTE.E5, NOTE.F5, NOTE.A5],
    bass: [NOTE.A3, NOTE.E3, NOTE.F3, NOTE.C3],
    motif: [0, 2, 4, 5, 3, 4, 2, 1],
    sparkle: 1.5,
    percussion: 'chime',
    volume: 0.041,
  },
  desert: {
    tempoMs: 405,
    wave: 'triangle',
    harmonyWave: 'sine',
    scale: [NOTE.D4, NOTE.Eb4, NOTE.F4, NOTE.G4, NOTE.A4, NOTE.C5],
    bass: [NOTE.D3, NOTE.A3, NOTE.F3, NOTE.Eb3],
    motif: [0, 1, 3, 2, 4, 3, 1, 0],
    sparkle: 0.55,
    percussion: 'wood',
    volume: 0.04,
  },
  sports: {
    tempoMs: 275,
    wave: 'square',
    harmonyWave: 'triangle',
    scale: [NOTE.C5, NOTE.E5, NOTE.F5, NOTE.G5, NOTE.A5, NOTE.C6],
    bass: [NOTE.C3, NOTE.G3, NOTE.F3, NOTE.G3],
    motif: [0, 2, 4, 5, 4, 3, 2, 5],
    sparkle: 0.7,
    percussion: 'drum',
    volume: 0.044,
  },
  school: {
    tempoMs: 360,
    wave: 'triangle',
    harmonyWave: 'sine',
    scale: [NOTE.F4, NOTE.G4, NOTE.A4, NOTE.C5, NOTE.D5, NOTE.F5],
    bass: [NOTE.F3, NOTE.C3, NOTE.D3, NOTE.A3],
    motif: [0, 2, 4, 2, 1, 3, 4, 5],
    sparkle: 1.05,
    percussion: 'soft',
    volume: 0.04,
  },
  food: {
    tempoMs: 315,
    wave: 'triangle',
    harmonyWave: 'square',
    scale: [NOTE.G4, NOTE.A4, NOTE.B4, NOTE.D5, NOTE.E5, NOTE.G5],
    bass: [NOTE.G3, NOTE.D3, NOTE.E3, NOTE.B3],
    motif: [0, 2, 1, 4, 2, 5, 4, 3],
    sparkle: 0.9,
    percussion: 'wood',
    volume: 0.043,
  },
  music: {
    tempoMs: 250,
    wave: 'square',
    harmonyWave: 'triangle',
    scale: [NOTE.C5, NOTE.D5, NOTE.E5, NOTE.G5, NOTE.A5, NOTE.C6, NOTE.D6],
    bass: [NOTE.C3, NOTE.E3, NOTE.F3, NOTE.G3],
    motif: [0, 2, 4, 6, 5, 3, 4, 2],
    sparkle: 1.25,
    percussion: 'beep',
    volume: 0.045,
  },
  weather: {
    tempoMs: 445,
    wave: 'sine',
    harmonyWave: 'triangle',
    scale: [NOTE.D4, NOTE.F4, NOTE.A4, NOTE.C5, NOTE.D5, NOTE.F5],
    bass: [NOTE.D3, NOTE.A3, NOTE.F3, NOTE.C3],
    motif: [0, 3, 4, 2, 1, 2, 4, 5],
    sparkle: 0.8,
    filter: 1000,
    percussion: 'wave',
    volume: 0.039,
  },
  holiday: {
    tempoMs: 320,
    wave: 'triangle',
    harmonyWave: 'square',
    scale: [NOTE.C5, NOTE.D5, NOTE.E5, NOTE.G5, NOTE.A5, NOTE.C6],
    bass: [NOTE.C3, NOTE.G3, NOTE.A3, NOTE.F3],
    motif: [0, 2, 4, 5, 4, 2, 1, 3],
    sparkle: 1.45,
    percussion: 'chime',
    volume: 0.043,
  },
  animal: {
    tempoMs: 350,
    wave: 'triangle',
    harmonyWave: 'sine',
    scale: [NOTE.E4, NOTE.G4, NOTE.A4, NOTE.B4, NOTE.D5, NOTE.E5],
    bass: [NOTE.E3, NOTE.B3, NOTE.G3, NOTE.A3],
    motif: [0, 2, 1, 3, 2, 4, 5, 3],
    sparkle: 0.95,
    percussion: 'wood',
    volume: 0.042,
  },
  transport: {
    tempoMs: 300,
    wave: 'square',
    harmonyWave: 'triangle',
    scale: [NOTE.F4, NOTE.A4, NOTE.C5, NOTE.D5, NOTE.F5, NOTE.G5],
    bass: [NOTE.F3, NOTE.C3, NOTE.F3, NOTE.D3],
    motif: [0, 2, 3, 4, 2, 5, 3, 1],
    sparkle: 0.6,
    percussion: 'tick',
    volume: 0.04,
  },
}

function hashString(value) {
  let hash = 2166136261
  const text = String(value || '')
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index)
    hash = Math.imul(hash, 16777619)
  }
  return hash >>> 0
}

function rng(seed) {
  let value = seed >>> 0
  return () => {
    value += 0x6D2B79F5
    let next = value
    next = Math.imul(next ^ (next >>> 15), next | 1)
    next ^= next + Math.imul(next ^ (next >>> 7), next | 61)
    return ((next ^ (next >>> 14)) >>> 0) / 4294967296
  }
}

export function inferMusicTheme(context = {}) {
  const text = [
    context.mode,
    context.screen,
    context.themeKey,
    context.theme,
    context.themeId,
    context.themeFamily,
    context.beat,
    context.label,
    context.sentence,
    context.prompt,
    context.choiceLeft,
    context.choiceRight,
    ...(context.tags || []),
  ].filter(Boolean).join(' ').toLowerCase()

  if (context.screen === 'name') return 'name'
  if (/\bspace|rocket|moon|star|alien|astronaut|observatory\b/.test(text)) return 'space'
  if (/\brobot|future|cyber|factory|circuit\b/.test(text)) return 'robot'
  if (/\bfire|firestation|firefighter|hose|lava|volcano\b/.test(text)) return 'fire'
  if (/\bvillain|shadow|lair|spy|trap|dark\b/.test(text)) return 'dark'
  if (/\bcastle|knight|crown|royal|dragon|wizard|magic|fairy\b/.test(text)) return 'castle'
  if (/\bforest|jungle|garden|park|tree|leaf|nature|farm\b/.test(text)) return 'forest'
  if (/\bpirate|treasure|ship|map|island\b/.test(text)) return 'pirate'
  if (/\bocean|sea|reef|underwater|boat|water\b/.test(text)) return 'ocean'
  if (/\bsnow|ice|arctic|winter|cold\b/.test(text)) return 'snow'
  if (/\bdesert|sand|oasis|cactus\b/.test(text)) return 'desert'
  if (/\bsport|soccer|basketball|baseball|field|score|goal|ball\b/.test(text)) return 'sports'
  if (/\bschool|class|book|library|teacher|pencil|science|lab|museum\b/.test(text)) return 'school'
  if (/\bfood|pizza|kitchen|snack|chef|cake|candy|ice cream|icecream\b/.test(text)) return 'food'
  if (/\bmusic|band|dance|song|drum|speaker|microphone\b/.test(text)) return 'music'
  if (/\bweather|rain|storm|cloud|wind|sunny|rainbow\b/.test(text)) return 'weather'
  if (/\beaster|christmas|halloween|holiday|birthday|party|circus\b/.test(text)) return 'holiday'
  if (/\banimal|zoo|pet|puppy|bird|dinosaur|friend stuck|rescue\b/.test(text)) return 'animal'
  if (/\btrain|car|airport|airplane|transport|travel|road\b/.test(text)) return 'transport'
  if (/\bpolice|city|street|town|community|helper|construction|hospital|safety\b/.test(text)) return 'community'
  return 'community'
}

export function buildMusicScore(context = {}) {
  const theme = inferMusicTheme(context)
  const profile = THEME_PROFILES[theme] || THEME_PROFILES.community
  const seedText = [
    theme,
    context.screen,
    context.beat,
    context.pageIndex,
    context.label,
    context.sentence,
    context.choiceLeft,
    context.choiceRight,
    context.shuffleStep,
    context.choiceSerial,
  ].filter((value) => value !== undefined && value !== null).join('|')
  const random = rng(hashString(seedText))
  const motifShift = Math.floor(random() * profile.scale.length)
  const motif = profile.motif.map((degree, index) => {
    const variation = random() > 0.72 ? (random() > 0.5 ? 1 : -1) : 0
    return Math.max(0, Math.min(profile.scale.length - 1, (degree + motifShift + variation + index) % profile.scale.length))
  })
  const accentEvery = context.screen === 'story' ? 6 : context.beat === 'theme' ? 4 : 5
  const tempoNudge = Math.floor((random() - 0.5) * 36)

  return {
    ...profile,
    theme,
    motif,
    tempoMs: Math.max(220, profile.tempoMs + tempoNudge),
    accentEvery,
    seed: hashString(seedText),
  }
}

function createVoice(audioContext, output, frequency, start, duration, volume, type, detune = 0) {
  if (!frequency || frequency <= 0) return
  const oscillator = audioContext.createOscillator()
  const gain = audioContext.createGain()
  oscillator.type = type
  oscillator.frequency.setValueAtTime(frequency, start)
  oscillator.detune.setValueAtTime(detune, start)
  gain.gain.setValueAtTime(0.0001, start)
  gain.gain.exponentialRampToValueAtTime(Math.max(volume, 0.0002), start + 0.018)
  gain.gain.exponentialRampToValueAtTime(Math.max(volume * 0.38, 0.0001), start + Math.max(duration * 0.48, 0.03))
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration)
  oscillator.connect(gain)
  gain.connect(output)
  oscillator.start(start)
  oscillator.stop(start + duration + 0.03)
}

function createNoise(audioContext, output, start, duration, volume, filterFrequency = 900) {
  const bufferSize = Math.max(1, Math.floor(audioContext.sampleRate * duration))
  const buffer = audioContext.createBuffer(1, bufferSize, audioContext.sampleRate)
  const data = buffer.getChannelData(0)
  for (let index = 0; index < bufferSize; index += 1) {
    data[index] = (Math.random() * 2 - 1) * (1 - index / bufferSize)
  }
  const source = audioContext.createBufferSource()
  const filter = audioContext.createBiquadFilter()
  const gain = audioContext.createGain()
  filter.type = 'bandpass'
  filter.frequency.setValueAtTime(filterFrequency, start)
  filter.Q.setValueAtTime(0.8, start)
  gain.gain.setValueAtTime(0.0001, start)
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.01)
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration)
  source.buffer = buffer
  source.connect(filter)
  filter.connect(gain)
  gain.connect(output)
  source.start(start)
  source.stop(start + duration + 0.03)
}

function percussion(audioContext, output, score, stepIndex, start) {
  if (score.percussion === 'chime' && stepIndex % 4 === 3) {
    createVoice(audioContext, output, score.scale[4] * 2, start + 0.05, 0.16, 0.025 * score.sparkle, 'sine')
    createVoice(audioContext, output, score.scale[5] * 2, start + 0.1, 0.13, 0.02 * score.sparkle, 'triangle')
  }
  if (score.percussion === 'wood' && stepIndex % 2 === 0) {
    createNoise(audioContext, output, start, 0.045, 0.018, 650)
  }
  if (score.percussion === 'drum' && stepIndex % 4 === 0) {
    createVoice(audioContext, output, score.bass[stepIndex % score.bass.length] * 0.5, start, 0.08, 0.04, 'sine')
  }
  if (score.percussion === 'beep' && stepIndex % 2 === 1) {
    createVoice(audioContext, output, score.scale[stepIndex % score.scale.length] * 2, start + 0.06, 0.07, 0.024, 'square')
  }
  if (score.percussion === 'tick' && stepIndex % 2 === 0) {
    createNoise(audioContext, output, start, 0.032, 0.012, 1300)
  }
  if (score.percussion === 'wave' && stepIndex % 4 === 2) {
    createNoise(audioContext, output, start, 0.2, 0.01, 420)
  }
  if (score.percussion === 'pulse' && stepIndex % 4 === 0) {
    createVoice(audioContext, output, score.bass[stepIndex % score.bass.length], start, 0.18, 0.018, 'sine')
  }
}

export function scheduleScoreStep(audioContext, masterGain, score, stepIndex) {
  if (!audioContext || !masterGain || !score) return
  const start = audioContext.currentTime + 0.012
  const degree = score.motif[stepIndex % score.motif.length]
  const nextDegree = score.motif[(stepIndex + 2) % score.motif.length]
  const melody = score.scale[degree]
  const harmony = score.scale[nextDegree] * (nextDegree < degree ? 2 : 1)
  const bass = score.bass[Math.floor(stepIndex / 2) % score.bass.length]
  const isAccent = stepIndex % score.accentEvery === score.accentEvery - 1

  createVoice(audioContext, masterGain, melody, start, isAccent ? 0.28 : 0.2, isAccent ? 0.075 : 0.055, score.wave)
  createVoice(audioContext, masterGain, harmony, start + 0.045, 0.16, 0.022, score.harmonyWave, isAccent ? 4 : -3)
  if (stepIndex % 2 === 0) {
    createVoice(audioContext, masterGain, bass, start, 0.26, 0.028, 'sine')
  }
  if (isAccent && score.sparkle > 0.6) {
    createVoice(audioContext, masterGain, melody * 2, start + 0.16, 0.14, 0.018 * score.sparkle, 'triangle')
  }
  percussion(audioContext, masterGain, score, stepIndex, start)
}

export function playGeneratedStinger(context = {}) {
  if (typeof window === 'undefined') return
  const AudioContextClass = window.AudioContext || window.webkitAudioContext
  if (!AudioContextClass) return

  const audioContext = new AudioContextClass()
  const master = audioContext.createGain()
  const score = buildMusicScore({ ...context, choiceSerial: Date.now() })
  const now = audioContext.currentTime
  master.gain.setValueAtTime(0.0001, now)
  master.gain.exponentialRampToValueAtTime(0.25, now + 0.04)
  master.gain.exponentialRampToValueAtTime(0.0001, now + 1.95)
  master.connect(audioContext.destination)

  score.motif.slice(0, 7).forEach((degree, index) => {
    const frequency = score.scale[degree]
    const start = now + index * 0.13
    createVoice(audioContext, master, frequency, start, 0.19, 0.11, index % 2 ? score.harmonyWave : score.wave)
    if (index % 2 === 1) {
      createVoice(audioContext, master, frequency * 1.5, start + 0.04, 0.14, 0.03, 'triangle')
    }
  })
  score.bass.slice(0, 4).forEach((frequency, index) => {
    createVoice(audioContext, master, frequency, now + index * 0.28, 0.22, 0.055, 'sine')
  })

  audioContext.resume?.().catch(() => {})
  window.setTimeout(() => {
    audioContext.close?.().catch(() => {})
  }, 2300)
}

const CARTOON_VOICE_HINTS = [
  ['junior', 120],
  ['shelley', 110],
  ['superstar', 105],
  ['good news', 100],
  ['bubbles', 95],
  ['samantha', 90],
  ['google us english', 88],
  ['microsoft jenny', 86],
  ['jenny', 84],
  ['aria', 82],
  ['zira', 78],
  ['karen', 72],
  ['victoria', 70],
  ['english', 20],
]

let cachedVoice = null

function getVoices() {
  if (typeof window === 'undefined' || !window.speechSynthesis) return []
  // Publication review: never fall back to a remote or unspecified voice.
  return window.speechSynthesis.getVoices().filter(voice => voice.localService === true)
}

function scoreVoice(voice) {
  const name = voice.name.toLowerCase()
  const lang = voice.lang?.toLowerCase() || ''
  let score = lang.startsWith('en-us') ? 35 : lang.startsWith('en') ? 25 : 0
  if (voice.localService) score += 8
  for (const [hint, value] of CARTOON_VOICE_HINTS) {
    if (name.includes(hint)) score += value
  }
  if (/alex|fred|daniel|ralph|whisper|monotone/i.test(name)) score -= 30
  return score
}

function pickFriendlyVoice() {
  if (cachedVoice) return cachedVoice
  const voices = getVoices()
  if (!voices.length) return null
  cachedVoice = [...voices].sort((a, b) => scoreVoice(b) - scoreVoice(a))[0] || null
  return cachedVoice
}

if (typeof window !== 'undefined' && window.speechSynthesis) {
  window.speechSynthesis.onvoiceschanged = () => {
    cachedVoice = null
  }
}

function getExpressiveSettings(text, options) {
  const cleanText = String(text || '')
  const isQuestion = /\?$/.test(cleanText.trim())
  const isChoiceCue = /\b(left choice|right choice|choose|great|wow|yes)\b/i.test(cleanText)
  const isShort = cleanText.trim().split(/\s+/).length <= 3

  return {
    rate: options.rate ?? (isShort ? 1.0 : isChoiceCue ? 1.03 : 0.98),
    pitch: options.pitch ?? (isQuestion ? 1.72 : isChoiceCue ? 1.68 : 1.6),
    volume: options.volume ?? 1,
  }
}

export function stopSpeaking() {
  if (typeof window !== 'undefined' && window.speechSynthesis) {
    window.speechSynthesis.cancel()
  }
}

export function speakAsync(text, options = {}) {
  return new Promise((resolve) => {
    if (!text || typeof window === 'undefined' || !window.speechSynthesis) {
      resolve()
      return
    }

    const utterance = new SpeechSynthesisUtterance(text)
    const voice = pickFriendlyVoice()
    if (!voice) {
      resolve()
      return
    }
    const settings = getExpressiveSettings(text, options)
    if (voice) utterance.voice = voice
    utterance.rate = settings.rate
    utterance.pitch = settings.pitch
    utterance.volume = settings.volume
    utterance.onend = resolve
    utterance.onerror = resolve
    window.speechSynthesis.speak(utterance)
  })
}

export function speakNow(text, options = {}) {
  stopSpeaking()
  return speakAsync(text, options)
}

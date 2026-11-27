function clean(value = '') {
  return String(value || '').replace(/\s+/g, ' ').trim()
}

function stripArticle(value = '') {
  return clean(value).replace(/^(?:the|a|an)\s+/i, '')
}

function normalized(value = '') {
  return stripArticle(value)
    .replace(/[.!?]+$/g, '')
    .toLowerCase()
}

const GENERIC_HELPER_LABELS = /^(?:friend|guide|teacher|helper buddy|helper|city helper|community helper|story helper|story guide|friendly helper|idea helper|careful guide|careful helper|kind helper|brave helper|clever helper|patient helper|friendly neighbor)$/i
const GENERIC_HELPER_VARIANTS = /^(?:careful|kind|brave|clever|patient|friendly)\s+(?:friend|guide|teacher|helper|neighbor)$/i
const GENERIC_ATTEMPT_LABELS = /^(?:make a careful search plan|open a safe path|ask the helper to clear the way|move one piece at a time|guide everyone around safely|mark a safe path|look for another path|bring a bright light|find the power button|check the cord|shine a small light|look for a safe switch|hold the light carefully|press the sound button|ask the helper to listen|try the song again|find the volume button|ask everyone to listen|find the pump|check the air valve|add air slowly|test the bounce|try one more pump|pull gently|use both hands carefully|try another gentle pull|bring a towel|start with the biggest spill|check if more help is needed)$/i

const GENERIC_FALLBACK_PATTERNS = [
  /\bstory\s+(?:choice|item|object|place|spot|plan|table)\b/i,
  /\btheme\s+(?:choice|item|object|place|spot|plan)\b/i,
  /\b(?:bright|sparkle|helper|story|world|land|theme)\s+sign\b/i,
  /\bclue spot\b/i,
  /\bnearby spot\b/i,
  /\bhelper smiled at\b/i,
  /\bkeep going safely\b/i,
  /\bhelped the plan work\b/i,
  /\bproblem was solved with care\b/i,
  /\bhard part was solved\b/i,
  /\beveryone knew what to do\b/i,
  /\bday felt bright again\b/i,
  /\bmade everyone smile\b/i,
  /\bready for the goal\b/i,
  /\bcould be used\b/i,
  /\bcould help again\b/i,
  /\bthe helper felt proud\b/i,
]

export function isGenericFallbackChoiceLabel(label = '', beat = '') {
  const text = normalized(label)
  if (!text) return true
  if (beat === 'helper' && (GENERIC_HELPER_LABELS.test(text) || GENERIC_HELPER_VARIANTS.test(text))) return true
  if (beat === 'attempt' && GENERIC_ATTEMPT_LABELS.test(text)) return true
  return GENERIC_FALLBACK_PATTERNS.some((pattern) => pattern.test(text))
}

export function filterGenericFallbackChoiceLabels(labels = [], beat = '') {
  return labels.filter((label) => !isGenericFallbackChoiceLabel(label, beat))
}

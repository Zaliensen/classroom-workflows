const phrase = (...parts) => parts.join(' ')

const BLOCKED_LABELS = new Set([
  '[object object]',
  'objectprop',
  'object prop',
  'storyobject',
  phrase('story', 'object'),
  'genericobject',
  phrase('generic', 'object'),
  'unknownobject',
  'unknown object',
  'unknown',
  'true',
  'false',
  'undefined',
  'null',
])

const CATEGORY_PATTERNS = [
  ['paper', /\b(wrapping paper|paper|card|map|recipe)\b/i],
  ['gift', /\b(gift|present|wrapping paper)\b/i],
  ['puzzle', /\b(puzzle|answer|question|clue)\b/i],
  ['space', /\b(telescope|stars?|moon|rocket|planet)\b/i],
  ['tool', /\b(key|hose|ladder|whistle|pencil|spoon|battery)\b/i],
  ['toy', /\b(toy|ball|robot|drum)\b/i],
  ['sign', /\b(sign|street light|traffic cone|badge)\b/i],
  ['food', /\b(cake|treat|carrot|food|recipe|spoon)\b/i],
  ['music', /\b(radio|speaker|microphone|music|drum)\b/i],
]

function cleanText(value = '') {
  return String(value || '').replace(/\s+/g, ' ').trim()
}

function cleanKey(value = '') {
  return cleanText(value)
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+(.)/g, (_, letter) => letter.toUpperCase())
    .replace(/[^a-z0-9]/gi, '')
    .replace(/^[A-Z]/, (letter) => letter.toLowerCase())
}

function isBlockedLabel(value = '') {
  const clean = cleanText(value).toLowerCase()
  return !clean || BLOCKED_LABELS.has(clean) || BLOCKED_LABELS.has(clean.replace(/\s+/g, ''))
}

function classify(label = '') {
  return CATEGORY_PATTERNS
    .filter(([, pattern]) => pattern.test(label))
    .map(([category]) => category)
}

function valueFromObject(value = {}) {
  const fields = ['label', 'text', 'name', 'title', 'objectName', 'object', 'role', 'id', 'key']
  for (const field of fields) {
    const candidate = value?.[field]
    if (typeof candidate === 'string' || typeof candidate === 'number') {
      const clean = cleanText(candidate)
      if (!isBlockedLabel(clean)) return { label: clean, source: field }
    }
    if (candidate && typeof candidate === 'object') {
      const nested = valueFromObject(candidate)
      if (nested) return { ...nested, source: `${field}.${nested.source}` }
    }
  }
  return null
}

export function normalizeSceneEntity(value, fallbackLabel = '') {
  if (value === null || value === undefined || typeof value === 'boolean') return null

  let source = 'value'
  let label = ''
  if (typeof value === 'string' || typeof value === 'number') {
    label = cleanText(value)
  } else if (typeof value === 'object') {
    const extracted = valueFromObject(value)
    if (!extracted) {
      label = cleanText(fallbackLabel)
      source = 'fallback'
    } else {
      label = extracted.label
      source = extracted.source
    }
  }

  if (isBlockedLabel(label)) {
    label = cleanText(fallbackLabel)
    source = 'fallback'
  }
  if (isBlockedLabel(label)) return null

  const explicitKey = typeof value === 'object' && value?.key && !isBlockedLabel(value.key)
    ? cleanKey(value.key)
    : ''
  const key = explicitKey || cleanKey(label)
  if (!key || isBlockedLabel(key)) return null

  return {
    key,
    label,
    type: 'object',
    source,
    categories: classify(label),
  }
}

export function isBlockedSceneLabel(value = '') {
  return isBlockedLabel(value)
}


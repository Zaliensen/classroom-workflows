const STATE_WORDS = new Set([
  'missing',
  'lost',
  'hidden',
  'broken',
  'stuck',
  'blocked',
  'fallen',
  'messy',
  'dirty',
  'spilled',
  'locked',
  'closed',
  'confusing',
  'torn',
  'smudged',
  'unfinished',
  'flat',
  'quiet',
  'dark',
])

const STATE_ALIASES = {
  confusing: 'confusing',
  smudged: 'confusing',
  torn: 'confusing',
  locked: 'locked',
  closed: 'blocked',
}

const OBJECT_KEY_ALIASES = [
  ['castle gate', 'castleGate'],
  ['castle wall', 'castleWall'],
  ['clue spot', 'clueCard'],
  ['clue card', 'clueCard'],
  ['answer card', 'answerCard'],
  ['puzzle board', 'puzzleBoard'],
  ['map table', 'mapTable'],
  ['secret plan', 'secretPlan'],
  ['vault door', 'vaultDoor'],
  ['hidden switch', 'hiddenSwitch'],
  ['traffic cone', 'trafficCone'],
  ['street sign', 'streetSign'],
  ['crosswalk sign', 'crosswalkSign'],
  ['christmas tree', 'christmasTree'],
  ['decorated tree', 'christmasTree'],
  ['team bench', 'teamBench'],
  ['rescue radio', 'rescueRadio'],
  ['first aid kit', 'firstAidKit'],
  ['rescue dog', 'rescueDog'],
  ['rescue path', 'rescuePath'],
  ['trail sign', 'trailSign'],
  ['supply cart', 'supplyCart'],
  ['group', 'group'],
  ['people', 'group'],
  ['basketball', 'basketball'],
  ['wrapping paper', 'wrappingPaper'],
  ['crown gems', 'crownGems'],
  ['gift', 'gift'],
  ['egg', 'egg'],
  ['basket', 'basket'],
  ['shield', 'shield'],
  ['snowman', 'snowman'],
  ['sign', 'sign'],
  ['alarm', 'alarm'],
  ['gadget', 'gadget'],
  ['key', 'key'],
  ['map', 'map'],
]

function clean(value = '') {
  return String(value || '').replace(/\s+/g, ' ').trim()
}

function stripArticle(value = '') {
  return clean(value).replace(/^(?:the|a|an)\s+/i, '')
}

export function isStateWord(value = '') {
  return STATE_WORDS.has(clean(value).toLowerCase())
}

export function stripStatePrefix(label = '') {
  let text = stripArticle(label)
  let changed = true
  while (changed) {
    changed = false
    const [first, ...rest] = text.split(/\s+/)
    if (first && isStateWord(first) && rest.length) {
      text = rest.join(' ')
      changed = true
    }
  }
  return clean(text)
}

export function objectKeyFromLabel(label = '') {
  const text = stripArticle(stripStatePrefix(label)).toLowerCase()
  const found = OBJECT_KEY_ALIASES.find(([phrase]) => new RegExp(`\\b${phrase.replace(/\s+/g, '\\s+')}\\b`, 'i').test(text))
  if (found) return found[1]
  return text
    .replace(/[^a-z0-9]+(.)/g, (_, character) => character.toUpperCase())
    .replace(/^[A-Z]/, (character) => character.toLowerCase())
}

export function extractObjectAndState(label = '', context = {}) {
  const raw = stripArticle(label)
  const firstWord = raw.split(/\s+/)[0]?.toLowerCase() || ''
  const state = isStateWord(firstWord) ? STATE_ALIASES[firstWord] || firstWord : context.state || ''
  const objectLabel = stripStatePrefix(raw)
  const key = objectKeyFromLabel(objectLabel)
  return {
    objectKey: key,
    objectLabel: objectLabel || stripArticle(label),
    state,
  }
}

export function normalizeStoryObjectEntity(value, context = {}) {
  if (!value) {
    return {
      objectKey: context.objectKey || '',
      objectLabel: context.objectLabel || '',
      state: context.state || '',
    }
  }
  const label = typeof value === 'object' ? value.label || value.objectLabel || value.key : value
  const extracted = extractObjectAndState(label, context)
  return {
    ...extracted,
    objectKey: context.objectKey || value.objectKey || value.key || extracted.objectKey,
    objectLabel: stripStatePrefix(context.objectLabel || label || extracted.objectLabel),
    state: context.state || value.state || value.problemState || extracted.state,
  }
}

export function hasRepeatedStateObjectPhrase(sentence = '') {
  const text = clean(sentence).toLowerCase()
  return [
    'missing shield was missing',
    'missing key was missing',
    'lost map was lost',
    'broken sign was broken',
    'stuck sled was stuck',
    'messy table was messy',
    'flat basketball was flat',
    'messy basketball was missing',
  ].some((phrase) => text.includes(phrase))
}

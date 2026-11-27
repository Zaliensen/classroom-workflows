import { normalizeSceneEntity } from './sceneEntityNormalizer.js'

function cleanText(value = '') {
  return String(value || '').replace(/\s+/g, ' ').trim()
}

const KNOWN_PROP_KEYS = {
  'toy': 'toy',
  'kite': 'kite',
  'rope': 'rope',
  'gift': 'gift',
  'present': 'present',
  'wrapping-paper': 'wrappingPaper',
  'answer-card': 'answerCard',
  'question-card': 'questionCard',
  'puzzle-piece': 'puzzlePiece',
  'puzzle-board': 'puzzleBoard',
  'clue-card': 'clueCard',
  'telescope': 'telescope',
  'stars': 'stars',
  'moon': 'moon',
  'decorated-tree': 'gift',
  'street-light': 'streetLight',
  'street-sign': 'streetSign',
  'crosswalk-sign': 'crosswalkSign',
  'treasure-map': 'treasureMap',
}

export function propKeyFromLabel(label = '') {
  const clean = cleanText(label)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
  if (KNOWN_PROP_KEYS[clean]) return KNOWN_PROP_KEYS[clean]
  return clean ? `custom-${clean}` : ''
}

export const SCENE_OBJECT_PATTERNS = [
  ['kite', 'kite', /\bkites?\b/i],
  ['rope', 'rope', /\b(rescue rope|sail rope|ship rope|rope|string)\b/i],
  ['toy', 'toy', /\btoy\b/i],
  ['present', 'present', /\bpresents?\b/i],
  ['wrapping paper', 'wrappingPaper', /\b(wrapping paper|gift wrap|wrap paper|paper roll|ribbon)\b/i],
  ['answer card', 'answerCard', /\b(answers?|answer card)\b/i],
  ['question card', 'questionCard', /\b(question card|question)\b/i],
  ['puzzle piece', 'puzzlePiece', /\b(tricky puzzle|puzzle piece|puzzle)\b/i],
  ['puzzle board', 'puzzleBoard', /\bpuzzle board\b/i],
  ['clue card', 'clueCard', /\b(clue|clue card)\b/i],
  ['telescope', 'telescope', /\btelescope\b/i],
  ['stars', 'stars', /\bstars?\b(?!\s+map)\b/i],
  ['moon', 'moon', /\bmoon\b/i],
  ['gift', 'gift', /\b(gifts?|presents?)\b/i],
  ['rescue radio', 'rescueRadio', /\brescue radio\b/i],
  ['first aid kit', 'firstAidKit', /\bfirst aid kit\b/i],
  ['group', 'group', /\b(group|people)\b/i],
  ['sign', 'sign', /\bsign\b/i],
  ['street light', 'streetLight', /\bstreet light|signal light\b/i],
  ['radio', 'radio', /\bradio|walkie talkie\b/i],
  ['hose', 'hose', /\bhose\b/i],
  ['treasure map', 'treasureMap', /\btreasure map\b/i],
  ['map', 'map', /\bmap\b/i],
  ['robot', 'robot', /\brobot\b/i],
  ['battery', 'battery', /\bbattery\b/i],
  ['basket', 'basket', /\bbasket\b/i],
  ['ball', 'ball', /\b(ball|basketball|soccer ball)\b/i],
  ['book', 'book', /\b(book|story book)\b/i],
]

export function parseSceneIntent({ sentence = '', beat = '', actionType = '', targetObject = '' } = {}) {
  const normalizedTarget = normalizeSceneEntity(targetObject)
  const targetLabel = normalizedTarget?.label || (typeof targetObject === 'string' ? targetObject : '')
  const text = cleanText(`${sentence} ${targetLabel}`)
  const lower = text.toLowerCase()
  const matchedObject = SCENE_OBJECT_PATTERNS.find(([, , pattern]) => pattern.test(text))
  const objectLabel = matchedObject?.[0] || cleanText(targetLabel)
  const objectKey = matchedObject?.[1] || propKeyFromLabel(objectLabel)

  let action = actionType || 'help'
  if (/\bfly|flies|flying\b/.test(lower) && /\bkite\b/.test(lower)) action = 'flyKite'
  if (/\bshare\b/.test(lower) && /\btoy\b/.test(lower)) action = 'give'
  if (/\bcount\b/.test(lower) && /\bstars?\b(?!\s+map)\b/.test(lower)) action = 'count'
  else if (/\btricky puzzle|cannot find the answer|unsolved\b/.test(lower)) action = beat === 'problem' ? 'noticeProblem' : 'solve'
  else if (/\blook for answers?|search for answers?|look for clues?\b/.test(lower)) action = 'search'
  else if (/\bwrap|wrapped|wrapping paper|gift wrap\b/.test(lower)) action = /\bmissing|lost\b/.test(lower) || beat === 'problem' ? 'noticeProblem' : 'wrap'
  else if (/\bfind|found\b/.test(lower)) action = 'find'
  else if (/\bfix|fixed|repair\b/.test(lower)) action = 'fix'
  else if (beat === 'intro' || beat === 'hero') action = 'intro'
  else if (beat === 'setting') action = 'setting'
  else if (beat === 'goal') action = 'goal'
  else if (beat === 'endingFeeling') action = 'celebrate'

  let problemState = null
  if (/\bmissing|lost\b/.test(lower)) problemState = objectKey === 'answerCard' || objectKey === 'clueCard' ? 'missingAnswer' : 'missing'
  else if (/\btricky puzzle|cannot find the answer|unsolved\b/.test(lower)) problemState = 'unsolved'
  else if (/\bbroken|broke\b/.test(lower)) problemState = 'broken'
  else if (/\bstuck|tangled\b/.test(lower)) problemState = 'stuck'

  let backgroundHint = ''
  if (/\bastronomer|telescope|observatory\b/.test(lower)) backgroundHint = 'astronomyRoom'
  if (/\bcount\b/.test(lower) && /\bstars?\b/.test(lower)) backgroundHint = 'starrySky'
  if (/\btricky puzzle|answers?|clue|puzzle\b/.test(lower)) backgroundHint = 'puzzleRoom'
  if (/\bchristmas tree|decorated tree\b/.test(lower)) backgroundHint = ''
  if (/\bchristmas market\b/.test(lower)) backgroundHint = 'christmasMarket'
  if (/\bholiday market\b/.test(lower)) backgroundHint = 'holidayMarket'
  if (/\brescue trail|trail sign\b/.test(lower)) backgroundHint = 'rescueTrail'
  if (/\brescue base|radio desk\b/.test(lower)) backgroundHint = 'rescueBase'
  if (/\bambulance bay|ambulance shelf|ambulance\b/.test(lower)) backgroundHint = 'ambulanceBay'
  if (/\bwrapping|wrap the gifts?|gift table\b/.test(lower)) backgroundHint = 'giftTableRoom'
  if (/\bkite\b/.test(lower)) backgroundHint = 'cityPark'

  return {
    actionType: action,
    objectLabel,
    objectKey,
    problemState,
    backgroundHint,
  }
}

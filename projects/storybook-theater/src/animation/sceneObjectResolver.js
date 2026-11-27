import { normalizeSceneEntity } from './sceneEntityNormalizer.js'
import { propTypeFromLabel } from './props/propRegistry.js'

function cleanText(value = '') {
  return String(value || '').replace(/\s+/g, ' ').trim()
}

function entity(label, key = '') {
  const normalized = normalizeSceneEntity({ label, key: key || label }, label)
  return normalized ? { ...normalized, key: key || propTypeFromLabel(label) || normalized.key } : null
}

function firstMemoryObject(memory = {}) {
  return normalizeSceneEntity(
    memory.problemObject || memory.actionObject || memory.goalObject || memory.needObject || memory.targetObject,
  )
}

function baseResult({ primary, secondary = null, actionType = 'help', problemState = null, propStateStart = 'ready', propStateEnd = 'ready', backgroundHint = '' }) {
  return {
    primary,
    secondary,
    targetObjectKey: primary?.key || '',
    targetObjectLabel: primary?.label || '',
    secondaryObjectKey: secondary?.key || '',
    secondaryObjectLabel: secondary?.label || '',
    propKey: primary?.key || '',
    propLabel: primary?.label || '',
    secondaryPropKey: secondary?.key || '',
    secondaryPropLabel: secondary?.label || '',
    actionType,
    problemState,
    propStateStart,
    propStateEnd,
    backgroundHint,
  }
}

export function extractSceneObjectFromSentence(sentence = '', storyMemory = {}) {
  const text = cleanText(sentence)
  const lower = text.toLowerCase()
  const memoryEntity = firstMemoryObject(storyMemory)

  if (/\bkites?\b/.test(lower)) {
    const tangled = /\btangled|stuck|caught\b/.test(lower)
    return baseResult({
      primary: entity('kite', 'kite'),
      secondary: entity('kite string', 'rope'),
      actionType: /\bfly|flies|flying\b/.test(lower) ? 'flyKite' : tangled || /\bmissing|lost\b/.test(lower) ? 'noticeProblem' : 'goal',
      problemState: tangled ? 'tangled' : /\bmissing|lost\b/.test(lower) ? 'missing' : null,
      propStateStart: tangled ? 'tangled' : /\bmissing|lost\b/.test(lower) ? 'missing' : 'held',
      propStateEnd: /\bfly|flies|flying\b/.test(lower) ? 'flying' : tangled ? 'tangled' : 'held',
      backgroundHint: 'cityPark',
    })
  }

  if (/\b(rescue rope|sail rope|ship rope|rope|string)\b/.test(lower)) {
    return baseResult({
      primary: entity('rope', 'rope'),
      actionType: /\bpull|rescue|save|use\b/.test(lower) ? (/rescue|save/.test(lower) ? 'rescue' : 'pull') : /\bfind|found\b/.test(lower) ? 'find' : 'help',
      problemState: /\bstuck|trapped|tangled\b/.test(lower) ? 'stuck' : null,
      propStateStart: /\bfind|found\b/.test(lower) ? 'hidden' : /\bpull|rescue|use\b/.test(lower) ? 'coiled' : 'held',
      propStateEnd: /\bpull|rescue|use\b/.test(lower) ? 'used' : /\bfind|found\b/.test(lower) ? 'found' : 'held',
      backgroundHint: 'forestBridge',
    })
  }

  if (/\bwrap\b/.test(lower) && /\bgifts?|presents?\b/.test(lower)) {
    return baseResult({
      primary: entity('gift', 'gift'),
      secondary: entity('wrapping paper', 'wrappingPaper'),
      actionType: /missing|lost/.test(lower) ? 'noticeProblem' : 'wrap',
      problemState: /missing|lost/.test(lower) ? 'missing' : null,
      propStateStart: /missing|lost/.test(lower) ? 'missing' : 'unwrapped',
      propStateEnd: /missing|lost/.test(lower) ? 'missing' : 'wrapped',
      backgroundHint: 'giftTableRoom',
    })
  }

  if (/\bwrapping paper|gift wrap|wrap paper|paper roll|ribbon\b/.test(lower)) {
    return baseResult({
      primary: entity('wrapping paper', 'wrappingPaper'),
      secondary: /\bgifts?|presents?\b/.test(lower) ? entity('gift', 'gift') : null,
      actionType: /\bfind|found\b/.test(lower) ? 'find' : /\bmissing|lost\b/.test(lower) ? 'noticeProblem' : 'wrap',
      problemState: /\bmissing|lost\b/.test(lower) ? 'missing' : null,
      propStateStart: /\bfind|found\b/.test(lower) ? 'hidden' : /\bmissing|lost\b/.test(lower) ? 'missing' : 'held',
      propStateEnd: /\bfind|found\b/.test(lower) ? 'found' : /\bmissing|lost\b/.test(lower) ? 'missing' : 'used',
      backgroundHint: 'giftTableRoom',
    })
  }

  if (/\btoy\b/.test(lower)) {
    return baseResult({
      primary: entity('toy', 'toy'),
      actionType: /\bshare|give\b/.test(lower) ? 'give' : /\bmissing|lost\b/.test(lower) ? 'noticeProblem' : 'goal',
      problemState: /\bmissing|lost\b/.test(lower) ? 'missing' : null,
      propStateStart: /\bmissing|lost\b/.test(lower) ? 'missing' : 'held',
      propStateEnd: /\bshare|give\b/.test(lower) ? 'shared' : /\bmissing|lost\b/.test(lower) ? 'missing' : 'found',
      backgroundHint: 'playroom',
    })
  }

  if (/\blook for answers?|search for answers?|look for clues?\b/.test(lower)) {
    return baseResult({
      primary: entity('answer card', 'answerCard'),
      secondary: entity('clue card', 'clueCard'),
      actionType: 'search',
      problemState: 'missingAnswer',
      propStateStart: 'hidden',
      propStateEnd: 'found',
      backgroundHint: 'puzzleRoom',
    })
  }

  if (/\btricky puzzle|cannot find the answer|puzzle\b/.test(lower)) {
    return baseResult({
      primary: entity('puzzle piece', 'puzzlePiece'),
      secondary: entity('answer card', 'answerCard'),
      actionType: /\bsolve|solved\b/.test(lower) ? 'solve' : 'noticeProblem',
      problemState: /\bcannot find the answer|answer\b/.test(lower) ? 'missingAnswer' : 'unsolved',
      propStateStart: 'unsolved',
      propStateEnd: /\bsolve|solved\b/.test(lower) ? 'solved' : 'unsolved',
      backgroundHint: 'puzzleRoom',
    })
  }

  if (/\bcount\b/.test(lower) && /\bstars?\b(?!\s+map)\b/.test(lower)) {
    return baseResult({
      primary: entity('stars', 'stars'),
      actionType: 'count',
      propStateStart: 'visible',
      propStateEnd: 'countedStars',
      backgroundHint: 'starrySky',
    })
  }

  if (/\bstars?\b(?!\s+map)\b/.test(lower)) {
    return baseResult({
      primary: entity('stars', 'stars'),
      actionType: 'lookUp',
      propStateStart: 'visible',
      propStateEnd: 'visible',
      backgroundHint: 'starrySky',
    })
  }

  if (/\btelescope\b/.test(lower)) {
    return baseResult({
      primary: entity('telescope', 'telescope'),
      actionType: /\bfix|repair|fixed\b/.test(lower) ? 'fix' : /\bbroken|broke\b/.test(lower) ? 'noticeProblem' : 'lookUp',
      problemState: /\bbroken|broke\b/.test(lower) ? 'broken' : null,
      propStateStart: /\bbroken|broke\b/.test(lower) || /\bfix|repair\b/.test(lower) ? 'broken' : 'normal',
      propStateEnd: /\bfix|repair|fixed\b/.test(lower) ? 'fixed' : /\bpoint\b/.test(lower) ? 'pointedAtSky' : 'normal',
      backgroundHint: 'astronomyRoom',
    })
  }

  const nounRules = [
    ['planet', 'planet', /\bplanet\b/, /\bfind|found\b/.test(lower) ? 'find' : 'lookUp'],
    ['helmet', 'helmet', /\bhelmet\b/, /\bfind|found|look for\b/.test(lower) ? 'find' : 'noticeProblem'],
    ['gift', 'gift', /\bgifts?|presents?\b/, 'goal'],
    ['sign', 'sign', /\bsign\b/, /\bfix|fixed\b/.test(lower) ? 'fix' : 'noticeProblem'],
    ['robot', 'robot', /\brobot\b/, /\bfix|fixed\b/.test(lower) ? 'fix' : 'noticeProblem'],
    ['battery', 'battery', /\bbattery\b/, /\bfind|found\b/.test(lower) ? 'find' : 'place'],
    ['treasure map', 'treasureMap', /\btreasure map\b/, /\bfind|found\b/.test(lower) ? 'find' : 'read'],
    ['map', 'map', /\bmap\b/, /\bfind|found\b/.test(lower) ? 'find' : 'read'],
    ['radio', 'radio', /\bradio\b/, /\bfind|found\b/.test(lower) ? 'find' : 'fix'],
    ['hose', 'hose', /\bhose\b/, /\bfind|found\b/.test(lower) ? 'find' : 'fix'],
    ['basket', 'basket', /\bbasket\b/, 'carry'],
    ['book', 'book', /\bbook|story book\b/, 'read'],
    ['moon', 'moon', /\bmoon\b/, 'lookUp'],
  ]
  const match = nounRules.find(([, , pattern]) => pattern.test(lower))
  if (match) {
    const [, key, , action] = match
    const found = /\bfind|found\b/.test(lower)
    const missing = /\bmissing|lost\b/.test(lower)
    const broken = /\bbroken|broke\b/.test(lower)
    return baseResult({
      primary: entity(match[0], key),
      actionType: found ? 'find' : missing || broken ? 'noticeProblem' : action,
      problemState: missing ? 'missing' : broken ? 'broken' : null,
      propStateStart: found ? 'hidden' : missing ? 'missing' : broken ? 'broken' : 'ready',
      propStateEnd: found ? 'found' : broken && /fix/.test(action) ? 'fixed' : 'ready',
    })
  }

  if (memoryEntity) {
    const key = propTypeFromLabel(memoryEntity.label) || memoryEntity.key
    return baseResult({
      primary: { ...memoryEntity, key },
      actionType: /\bfind|found\b/.test(lower) ? 'find' : /\bfix|fixed\b/.test(lower) ? 'fix' : 'help',
      propStateStart: /\bfind|found\b/.test(lower) ? 'hidden' : 'ready',
      propStateEnd: /\bfind|found\b/.test(lower) ? 'found' : 'ready',
    })
  }

  return baseResult({ primary: null })
}

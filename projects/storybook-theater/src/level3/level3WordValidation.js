const VERB_STARTERS = new Set([
  'add',
  'bring',
  'build',
  'carry',
  'celebrate',
  'clean',
  'clear',
  'cross',
  'decorate',
  'feed',
  'find',
  'finish',
  'fix',
  'follow',
  'free',
  'get',
  'give',
  'help',
  'look',
  'make',
  'move',
  'open',
  'pack',
  'plant',
  'play',
  'pull',
  'raise',
  'reach',
  'read',
  'rescue',
  'ride',
  'score',
  'search',
  'share',
  'start',
  'stay',
  'turn',
  'water',
])

const OBJECT_BLOCKED_PATTERNS = [
  /[.!?;:]/,
  /\b(to|so|because|before|after|when|while|until|unless)\b/i,
  /\b(is|are|was|were|be|being|been|am|do|does|did|can|could|would|should|will|won't|can't)\b/i,
]

const ROLE_PARTS_OF_SPEECH = {
  noun: 'noun',
  object: 'noun',
  goalObject: 'noun',
  problemObject: 'noun',
  actionObject: 'noun',
  resultObject: 'noun',
  needObject: 'noun',
  caredAbout: 'noun',
  wearable: 'noun',
  themeWord: 'noun',
  verb: 'verb',
  actionVerb: 'verb',
  goalVerb: 'verb',
  rewardVerb: 'verb',
  adjective: 'adjective',
  characterAdjective: 'adjective',
  settingAdjective: 'adjective',
  planAdjective: 'adjective',
  objectAdjective: 'adjective',
  wearableAdjective: 'adjective',
  resultWord: 'adjective',
  feeling: 'feeling',
  helper: 'noun',
  person: 'noun',
  place: 'place',
  placeObject: 'place',
  setting: 'place',
}

const ACTION_OBJECT_COMPATIBILITY = {
  add: ['food', 'plant', 'flower', 'tree', 'garden', 'container', 'basket', 'tool'],
  build: ['structure', 'toy', 'snow', 'project', 'nest', 'fort', 'snowman', 'shelter'],
  carry: ['tool', 'food', 'bag', 'box', 'map', 'basket', 'ball', 'shell', 'egg'],
  clap: ['sound', 'music', 'show', 'game', 'person', 'animal', 'team'],
  clean: ['mess', 'surface', 'table', 'floor', 'bowl', 'room', 'path', 'shell', 'egg'],
  clear: ['path', 'gate', 'goal', 'street', 'bridge', 'trail', 'snow', 'blocker'],
  bounce: ['ball', 'toy', 'game'],
  feed: ['animal', 'person', 'food', 'snack'],
  fill: ['ball', 'container', 'food', 'gift', 'toy'],
  find: ['object', 'tool', 'food', 'wearable', 'map', 'key', 'friend', 'place'],
  fix: ['tool', 'vehicle', 'structure', 'toy', 'gate', 'nest', 'machine', 'light', 'ball', 'sound', 'safety', 'paper', 'food', 'container', 'wearable', 'egg'],
  free: ['vehicle', 'toy', 'animal', 'person', 'stuckObject', 'path'],
  give: ['object', 'gift', 'food', 'tool', 'wearable'],
  grow: ['plant', 'seed', 'flower', 'tree', 'garden'],
  help: ['person', 'animal', 'team', 'friend'],
  cheer: ['person', 'animal', 'team', 'friend'],
  guide: ['person', 'animal', 'team', 'friend', 'vehicle', 'path'],
  hug: ['person', 'animal', 'team', 'friend'],
  lift: ['structure', 'tool', 'vehicle', 'toy', 'container', 'safety', 'paper', 'shell', 'egg', 'blocker'],
  light: ['light', 'tool', 'machine', 'structure'],
  move: ['vehicle', 'toy', 'object', 'tool', 'gate', 'door', 'blocker', 'path', 'stuckObject'],
  open: ['container', 'door', 'gate', 'box', 'chest'],
  paint: ['surface', 'sign', 'banner', 'flag', 'wall', 'toy'],
  patch: ['tool', 'vehicle', 'structure', 'toy', 'machine', 'safety', 'paper', 'container', 'wearable', 'egg'],
  plant: ['plant', 'seed', 'flower', 'tree'],
  press: ['button', 'switch', 'machine', 'light', 'tool'],
  pull: ['vehicle', 'rope', 'sled', 'stuckObject'],
  push: ['button', 'switch', 'machine', 'tool', 'vehicle', 'toy', 'blocker', 'stuckObject'],
  read: ['paper', 'book', 'map', 'recipe', 'story'],
  ride: ['vehicle', 'sled', 'bike'],
  roll: ['ball', 'wheel', 'wagon', 'vehicle', 'toy'],
  score: ['goal', 'point', 'game'],
  share: ['food', 'gift', 'treat', 'toy', 'paper'],
  sing: ['sound', 'music', 'show', 'animal', 'person', 'team'],
  sort: ['tool', 'food', 'block', 'book', 'card', 'supply', 'paper'],
  stack: ['block', 'toy', 'box', 'structure'],
  stand: ['structure', 'tool', 'vehicle', 'toy', 'container', 'safety', 'paper'],
  steady: ['structure', 'tool', 'vehicle', 'toy', 'container', 'safety', 'paper', 'shell', 'egg'],
  stir: ['food', 'soup', 'bowl', 'pot'],
  tap: ['button', 'drum', 'bell', 'light', 'tool', 'toy', 'machine', 'sound', 'ball', 'shell', 'egg'],
  turn: ['button', 'switch', 'machine', 'tool', 'paper', 'book', 'map'],
  wave: ['flag', 'banner', 'wand', 'hand', 'person', 'team'],
  water: ['plant', 'flower', 'tree', 'garden'],
}

const OBJECT_CATEGORY_PATTERNS = [
  [/\begg\b/i, 'egg'],
  [/\b(?:lamp|lantern|light|flashlight|headlight|glow|candle|moon|star)\b/i, 'light'],
  [/animal|pet|fish|bird|dino|dinosaur|bug|butterfly|dog|cat|pony|horse|seal|penguin/i, 'animal'],
  [/friend|child|kid|team|group|class|helper|guest|people|person|patient/i, 'person'],
  [/team|group|class|people|friends/i, 'team'],
  [/song|drum|bell|speaker|horn|whistle|music|sound|stage|show/i, 'sound'],
  [/button|switch|gadget|robot|battery|machine|panel|rocket|engine|tool|toolbox|hammer|wrench|measuring tape|tape|radio|radar|phone|lamp|lantern|light|shield|helmet|mask|paddle|umbrella|test tube|microscope|clock|register|control pad|controller/i, 'tool'],
  [/robot|gadget|machine|battery|panel|engine|clock|register|control pad|controller|radar/i, 'machine'],
  [/car|boat|train|wagon|sled|bike|bus|rocket|ship|plane/i, 'vehicle'],
  [/gate|door|bridge|tower|wall|house|nest|fort|castle|building|track|path|road|trail|street|crosswalk|tent/i, 'structure'],
  [/path|road|trail|street|crosswalk|bridge|gate|track|route/i, 'path'],
  [/seed|flower|tree|leaf|garden|plant/i, 'plant'],
  [/cake|cookie|pizza|soup|snack|treat|food|cocoa|juice|bowl|pot|candy|lollipop|hay/i, 'food'],
  [/shell|seashell/i, 'shell'],
  [/block|toy|kite|puzzle|puppet|game/i, 'toy'],
  [/flag|banner|sign|paper|book|map|card|ticket|recipe|gift|present|journal|pass|chart|plan/i, 'paper'],
  [/\b(?:basket|box|bag|bucket|cup|chest|canteen|bottle|jug|case|tube)\b/i, 'container'],
  [/rope|string|ribbon/i, 'rope'],
  [/wheel|ball/i, 'ball'],
  [/paint|mud|mess|spill|smudge|dust/i, 'mess'],
  [/table|floor|wall|sign|banner|flag|paper/i, 'surface'],
  [/shield|helmet|mask|cone|crosswalk|traffic|radio|first aid|safety/i, 'safety'],
  [/helmet|mask|hat|cap|goggles|glove|boot|shoe|costume|cape|apron|vest|coat|scarf|mitten|crown|badge/i, 'wearable'],
  [/gift|present|treat|snack|cake|cookie|pizza|food/i, 'gift'],
]

const GENERIC_OBJECT_CATEGORIES = new Set(['object', 'problemobject', 'actionobject', 'resultobject', 'goalobject', 'themeword'])

const PROBLEM_WORD_COMPATIBILITY = {
  blocked: ['path', 'structure', 'vehicle', 'stuckObject', 'blocker'],
  broken: ['tool', 'machine', 'vehicle', 'structure', 'toy', 'sound', 'safety', 'paper', 'food', 'container', 'wearable', 'egg'],
  closed: ['container', 'door', 'gate', 'structure'],
  dark: ['light', 'tool', 'place', 'structure'],
  dim: ['light', 'tool', 'place', 'structure'],
  fallen: ['structure', 'tool', 'vehicle', 'toy', 'container', 'safety', 'paper', 'shell', 'egg'],
  flat: ['ball', 'vehicle', 'toy'],
  hungry: ['person', 'animal', 'team'],
  messy: ['mess', 'surface', 'container', 'food', 'toy', 'shell', 'egg'],
  quiet: ['sound', 'music', 'person', 'animal', 'team'],
  spilled: ['mess', 'surface', 'container', 'food'],
  stuck: ['path', 'structure', 'vehicle', 'stuckObject', 'tool', 'toy', 'machine', 'blocker', 'shell', 'egg'],
  tangled: ['rope', 'plant', 'paper', 'toy'],
  tired: ['person', 'animal', 'team'],
  unfinished: ['paper', 'structure', 'toy', 'food', 'tool'],
  waiting: ['person', 'animal', 'team'],
  wobbly: ['structure', 'tool', 'vehicle', 'toy', 'container', 'safety', 'paper', 'shell', 'egg'],
}

const RESULT_WORD_COMPATIBILITY = {
  bright: ['light', 'surface', 'structure'],
  bouncy: ['ball', 'toy', 'game'],
  clean: ['mess', 'surface', 'container', 'food', 'toy', 'tool', 'shell', 'egg'],
  clear: ['path', 'structure', 'surface', 'paper'],
  fixed: ['tool', 'machine', 'vehicle', 'structure', 'toy', 'sound', 'safety', 'paper', 'food', 'container', 'wearable'],
  free: ['vehicle', 'toy', 'animal', 'person', 'team', 'stuckObject', 'path', 'tool'],
  full: ['ball', 'container', 'food', 'gift', 'toy'],
  open: ['container', 'door', 'gate', 'structure', 'path'],
  safe: ['person', 'animal', 'team', 'path', 'structure', 'vehicle', 'safety', 'tool', 'shell', 'egg'],
  singing: ['sound', 'music', 'person', 'animal', 'team'],
  sorted: ['tool', 'food', 'block', 'book', 'card', 'supply', 'paper', 'toy'],
  steady: ['structure', 'tool', 'vehicle', 'toy', 'container', 'safety', 'paper', 'shell', 'egg'],
  finished: ['paper', 'structure', 'toy', 'food', 'tool'],
}

function cleanText(value) {
  return String(value || '').replace(/\s+/g, ' ').trim()
}

function normalize(value) {
  return cleanText(value).toLowerCase()
}

const NON_HUMAN_ADJECTIVES = new Set([
  'blocked',
  'broken',
  'closed',
  'confusing',
  'dim',
  'dirty',
  'empty',
  'fallen',
  'fixed',
  'flat',
  'found',
  'hidden',
  'jammed',
  'locked',
  'lost',
  'messy',
  'missing',
  'open',
  'ripped',
  'scattered',
  'smudged',
  'spilled',
  'stuck',
  'tangled',
  'torn',
  'unfinished',
])

const PROBLEM_ONLY_ADJECTIVES = new Set([
  'blocked',
  'broken',
  'closed',
  'confusing',
  'dim',
  'dirty',
  'empty',
  'fallen',
  'flat',
  'hidden',
  'jammed',
  'locked',
  'lost',
  'messy',
  'missing',
  'ripped',
  'scattered',
  'smudged',
  'spilled',
  'stuck',
  'tangled',
  'torn',
  'unfinished',
])

const FORBIDDEN_LEVEL3_WORD_PATTERNS = [
  /\bmissing\b/i,
  /\blost\b/i,
  /\bfound\b/i,
  /\bhidden\b/i,
  /\bsearch(?:ed|ing)?\b/i,
  /\blook(?:ed)? for\b/i,
  /\bfind\b/i,
]

function firstWord(value) {
  return normalize(value).split(' ')[0] || ''
}

function normalizePartOfSpeech(value = '') {
  const clean = normalize(value)
  if (clean.includes('verb') || clean.includes('action')) return 'verb'
  if (clean.includes('adjective') || clean.includes('describing')) return 'adjective'
  if (clean.includes('feeling')) return 'feeling'
  if (clean.includes('place') || clean.includes('setting') || clean.includes('where')) return 'place'
  if (clean.includes('helper') || clean.includes('person')) return 'noun'
  if (clean.includes('noun') || clean.includes('object') || clean.includes('thing')) return 'noun'
  return clean || 'word'
}

export function partOfSpeechForRole(role = '') {
  return ROLE_PARTS_OF_SPEECH[role] || normalizePartOfSpeech(role)
}

export function displayPartOfSpeech(partOfSpeech = '') {
  const normalized = normalizePartOfSpeech(partOfSpeech)
  if (normalized === 'verb') return 'Verb'
  if (normalized === 'adjective') return 'Adjective'
  if (normalized === 'feeling') return 'Feeling'
  if (normalized === 'place') return 'Place'
  if (normalized === 'noun') return 'Noun'
  return 'Word'
}

export function isGoalPhraseAsObject(value = '') {
  const clean = normalize(value)
  if (!clean) return false
  if (clean.startsWith('to ')) return true
  if (OBJECT_BLOCKED_PATTERNS.some((pattern) => pattern.test(clean))) return true
  const words = clean.split(' ')
  if (VERB_STARTERS.has(words[0]) && words.length > 1) return true
  return words.length > 4
}

export function isConcreteObjectLabel(value = '') {
  const clean = cleanText(value)
  if (!clean) return false
  return !isGoalPhraseAsObject(clean)
}

export function normalizeWordMetadata(word = {}, fallback = {}) {
  const label = cleanText(word.label || word.text || word.name || word.value || fallback.label)
  const semanticRole = word.semanticRole || word.allowedRole || word.role || fallback.semanticRole || fallback.role || 'themeWord'
  const partOfSpeech = normalizePartOfSpeech(word.partOfSpeech || fallback.partOfSpeech || partOfSpeechForRole(semanticRole))
  const themeIdentity = word.themeIdentity || fallback.themeIdentity || {}
  const semanticCategories = [
    ...(word.semanticCategories || []),
    ...(word.categories || []),
    ...(fallback.semanticCategories || []),
  ].filter(Boolean)

  return {
    ...word,
    id: word.id || fallback.id || `${themeIdentity.contentPackKey || themeIdentity.subThemeId || themeIdentity.themeFamily || 'level3'}-${semanticRole}-${normalize(label).replace(/[^a-z0-9]+/g, '-')}`,
    label,
    text: word.text || label,
    partOfSpeech,
    partOfSpeechLabel: displayPartOfSpeech(partOfSpeech),
    semanticRole,
    allowedRole: word.allowedRole || semanticRole,
    blankType: word.blankType || semanticRole,
    semanticCategories: [...new Set(semanticCategories)],
    themeFamily: word.themeFamily || fallback.themeFamily || themeIdentity.themeFamily,
    subThemeId: word.subThemeId || fallback.subThemeId || themeIdentity.subThemeId,
    themeId: word.themeId || fallback.themeId || themeIdentity.themeId,
    source: word.source || fallback.source || 'level3',
    themeIdentity,
  }
}

export function actionKeyForWord(word = {}) {
  const source = word.actionKey || word.label || word.actionType
  return firstWord(source)
}

export function objectCategoriesForWord(word = {}) {
  const label = `${word.label || ''} ${word.objectLabel || ''} ${word.objectKey || ''}`.trim()
  const inferredCategories = OBJECT_CATEGORY_PATTERNS
    .filter(([pattern]) => pattern.test(label))
    .map(([, category]) => category)
  const inferred = /\begg\b/i.test(label)
    ? ['egg', ...inferredCategories.filter((category) => !['animal', 'person', 'team'].includes(category))]
    : inferredCategories
  const semanticText = [
    word.objectType,
    word.entityType,
    word.semanticRole,
    ...(word.semanticCategories || []),
    ...(word.objectTypes || []),
  ].filter(Boolean).map(normalize).join(' ')
  const derived = [
    /\b(?:stuck|blocked|jammed|trapped)\b/.test(semanticText) ? 'stuckObject' : '',
    /\b(?:blocking|blocker|blocked)\b/.test(semanticText) ? 'blocker' : '',
    /\b(?:person|people|team|group|class|friend|helper|animal)\b/.test(semanticText) ? 'person' : '',
    /\b(?:team|group|class|people|friends)\b/.test(semanticText) ? 'team' : '',
    /\b(?:place|setting|location)\b/.test(semanticText) ? 'place' : '',
  ].filter(Boolean)
  return [
    word.objectType,
    word.entityType,
    word.semanticRole,
    ...(word.semanticCategories || []),
    ...(word.objectTypes || []),
    ...inferred,
    ...derived,
  ].filter(Boolean).map(normalize)
}

export function actionFitsObject(actionWord = {}, objectWord = {}) {
  const action = actionKeyForWord(actionWord)
  if (!action || !objectWord?.label) return true
  const explicitAllowed = objectWord.allowedActions || []
  if (explicitAllowed.map(normalize).some((allowed) => allowed.includes(action) || action.includes(allowed))) return true
  const compatibleCategories = ACTION_OBJECT_COMPATIBILITY[action]
  if (!compatibleCategories) return false
  const objectCategories = objectCategoriesForWord(objectWord)
  if (!objectCategories.length) return actionWord.supportOnly !== true
  const concreteCategories = objectCategories.filter((category) => !GENERIC_OBJECT_CATEGORIES.has(category))
  const compatible = compatibleCategories.map(normalize)
  return compatible.some((category) => concreteCategories.includes(category))
}

function wordFitsObjectByMap(word = {}, objectWord = {}, compatibilityMap = {}) {
  const label = normalize(word.label)
  if (!label || !objectWord?.label) return true
  if (label === 'ready' || label === 'not ready') return true
  const compatibleCategories = compatibilityMap[label]
  if (!compatibleCategories) return word.supportOnly !== true
  const objectCategories = objectCategoriesForWord(objectWord)
  const concreteCategories = objectCategories.filter((category) => !GENERIC_OBJECT_CATEGORIES.has(category))
  if (!concreteCategories.length) return word.supportOnly !== true
  return compatibleCategories.map(normalize).some((category) => concreteCategories.includes(category))
}

export function problemWordFitsObject(word = {}, objectWord = {}) {
  return wordFitsObjectByMap(word, objectWord, PROBLEM_WORD_COMPATIBILITY)
}

export function resultWordFitsObject(word = {}, objectWord = {}) {
  return wordFitsObjectByMap(word, objectWord, RESULT_WORD_COMPATIBILITY)
}

export function wordMatchesBlankPartOfSpeech(word = {}, blank = {}) {
  return normalizePartOfSpeech(word.partOfSpeech) === normalizePartOfSpeech(blank.partOfSpeech)
}

function semanticRoleFitsBlank(word = {}, blank = {}) {
  if (word.canFillBlankIds?.includes(blank.id)) return true
  if (word.allowedRole === blank.allowedRole || word.semanticRole === blank.semanticRole) return true
  const partOfSpeech = normalizePartOfSpeech(blank.partOfSpeech)
  if (['place', 'feeling'].includes(partOfSpeech)) return true
  if (partOfSpeech === 'verb') {
    const roleGroups = {
      goalVerb: ['goalVerb'],
      actionVerb: ['actionVerb'],
      rewardVerb: ['rewardVerb'],
    }
    return (roleGroups[blank.semanticRole] || []).includes(word.semanticRole)
  }
  if (partOfSpeech === 'adjective') {
    const roleGroups = {
      characterAdjective: ['characterAdjective'],
      settingAdjective: ['settingAdjective'],
      planAdjective: ['planAdjective'],
      objectAdjective: ['objectAdjective', 'resultWord'],
      resultWord: ['resultWord'],
      problemWord: ['problemWord'],
    }
    return (roleGroups[blank.semanticRole] || []).includes(word.semanticRole)
  }
  if (partOfSpeech === 'noun' && ['helper', 'person', 'themeWord'].includes(word.semanticRole)) return ['helper', 'person', 'themeWord'].includes(blank.semanticRole)
  return false
}

function isProblemStateWord(word = {}) {
  return word.semanticRole === 'problemWord' || NON_HUMAN_ADJECTIVES.has(normalize(word.label))
}

export function getWordValidationErrors(word = {}, context = {}) {
  const normalized = normalizeWordMetadata(word, context)
  const errors = []

  if (!normalized.label) errors.push({ type: 'missing-label', message: 'Word is missing a label.' })
  if (/[a-z][A-Z]/.test(String(word.label || normalized.label || ''))) {
    errors.push({ type: 'internal-state-label', message: `Word "${word.label || normalized.label}" looks like an internal state name.` })
  }
  FORBIDDEN_LEVEL3_WORD_PATTERNS.forEach((pattern) => {
    if (pattern.test(normalized.label)) {
      errors.push({ type: 'forbidden-preschool-story-word', message: `Word "${normalized.label}" uses old find-or-missing story language.` })
    }
  })
  if (!normalized.partOfSpeech) errors.push({ type: 'missing-part-of-speech', message: `Word "${normalized.label}" is missing a part of speech.` })
  if (!normalized.semanticRole) errors.push({ type: 'missing-semantic-role', message: `Word "${normalized.label}" is missing a semantic role.` })
  if (normalized.partOfSpeech === 'noun' && ['goalObject', 'problemObject', 'actionObject', 'resultObject', 'needObject', 'themeWord'].includes(normalized.semanticRole) && !isConcreteObjectLabel(normalized.label)) {
    errors.push({ type: 'goal-phrase-as-object', message: `Object word "${normalized.label}" looks like a goal phrase.` })
  }
  if (context.expectedThemeFamily && normalized.themeFamily && normalized.themeFamily !== context.expectedThemeFamily) {
    errors.push({ type: 'theme-mismatch', message: `Word "${normalized.label}" belongs to "${normalized.themeFamily}", not "${context.expectedThemeFamily}".` })
  }

  return errors
}

export function validateLevel3Word(word = {}, context = {}) {
  const errors = getWordValidationErrors(word, context)
  return { ok: errors.length === 0, errors, word: normalizeWordMetadata(word, context) }
}

export function validateWordFitsBlank(word = {}, blank = {}, context = {}) {
  const normalizedWord = normalizeWordMetadata(word, context)
  const normalizedBlank = {
    ...blank,
    partOfSpeech: normalizePartOfSpeech(blank.partOfSpeech || partOfSpeechForRole(blank.semanticRole || blank.allowedRole)),
    semanticRole: blank.semanticRole || blank.allowedRole || blank.blankType,
    allowedRole: blank.allowedRole || blank.semanticRole || blank.blankType,
  }
  const errors = getWordValidationErrors(normalizedWord, context)

  if (!wordMatchesBlankPartOfSpeech(normalizedWord, normalizedBlank)) {
    errors.push({ type: 'part-of-speech-mismatch', message: `"${normalizedWord.label}" is a ${normalizedWord.partOfSpeech}, not a ${normalizedBlank.partOfSpeech}.` })
  }
  if (!semanticRoleFitsBlank(normalizedWord, normalizedBlank)) {
    errors.push({ type: 'role-mismatch', message: `"${normalizedWord.label}" does not fill "${normalizedBlank.id || normalizedBlank.semanticRole}".` })
  }
  if (normalizedBlank.semanticRole === 'characterAdjective' && isProblemStateWord(normalizedWord)) {
    errors.push({ type: 'non-human-adjective', message: `"${normalizedWord.label}" is a problem state, not a person describing word.` })
  }
  if (normalizedBlank.semanticRole === 'resultWord' && PROBLEM_ONLY_ADJECTIVES.has(normalize(normalizedWord.label))) {
    errors.push({ type: 'unresolved-result-word', message: `"${normalizedWord.label}" keeps the problem instead of solving it.` })
  }
  if (normalizedBlank.semanticRole === 'problemWord' && context.objectWord && !problemWordFitsObject(normalizedWord, context.objectWord)) {
    errors.push({ type: 'implausible-problem-object', message: `"${normalizedWord.label}" does not fit "${context.objectWord.label}".` })
  }
  if (normalizedBlank.semanticRole === 'resultWord' && context.objectWord && !resultWordFitsObject(normalizedWord, context.objectWord)) {
    errors.push({ type: 'implausible-result-object', message: `"${normalizedWord.label}" does not fit "${context.objectWord.label}".` })
  }
  if (normalizedWord.canFillBlankIds?.length && !normalizedWord.canFillBlankIds.includes(normalizedBlank.id)) {
    errors.push({ type: 'blank-id-mismatch', message: `"${normalizedWord.label}" is not available for this blank.` })
  }
  if (normalizedBlank.requiredCategories?.length) {
    const categories = objectCategoriesForWord(normalizedWord)
    const missing = normalizedBlank.requiredCategories.filter((category) => !categories.includes(normalize(category)) && normalize(category) !== normalize(normalizedWord.semanticRole))
    missing.forEach((category) => errors.push({ type: 'missing-required-category', message: `"${normalizedWord.label}" is missing category "${category}".` }))
  }
  if (normalizedBlank.semanticRole === 'goalObject' && context.goalVerbWord && !actionFitsObject(context.goalVerbWord, normalizedWord)) {
    errors.push({ type: 'action-object-mismatch', message: `"${normalizedWord.label}" does not fit the selected action.` })
  }
  if (normalizedBlank.semanticRole === 'actionObject' && context.actionVerbWord && !actionFitsObject(context.actionVerbWord, normalizedWord)) {
    errors.push({ type: 'action-object-mismatch', message: `"${normalizedWord.label}" does not fit the selected action.` })
  }
  if ((normalizedBlank.semanticRole === 'goalVerb' || normalizedBlank.semanticRole === 'actionVerb') && context.objectWord && !actionFitsObject(normalizedWord, context.objectWord)) {
    errors.push({ type: 'action-object-mismatch', message: `"${normalizedWord.label}" does not fit "${context.objectWord.label}".` })
  }

  return { ok: errors.length === 0, errors, word: normalizedWord, blank: normalizedBlank }
}

export function filterCompatibleWords(words = [], blank = {}, context = {}) {
  return words
    .map((word) => normalizeWordMetadata(word, context))
    .filter((word) => validateWordFitsBlank(word, blank, context).ok)
    .sort((a, b) => {
      const role = blank.semanticRole || blank.allowedRole || blank.blankType
      const priority = (word) => {
        const roleMatch = word.semanticRole === role || word.allowedRole === role
        if (roleMatch && word.source === 'storyPlan') return 0
        if (roleMatch && word.source === 'problemChain') return 1
        if (word.canFillBlankIds?.includes(blank.id)) return 2
        if (roleMatch) return 3
        if (word.supportOnly !== true) return 4
        return 5
      }
      return priority(a) - priority(b) || String(a.label || '').localeCompare(String(b.label || ''))
    })
}

export function groupWordsByPartOfSpeech(words = []) {
  return words.reduce((groups, word) => {
    const normalized = normalizeWordMetadata(word)
    const key = normalized.partOfSpeech === 'noun' && normalized.semanticRole === 'placeObject' ? 'places' : `${normalized.partOfSpeech}s`
    groups[key] = groups[key] || []
    groups[key].push(normalized)
    return groups
  }, { nouns: [], verbs: [], adjectives: [], feelings: [], places: [] })
}

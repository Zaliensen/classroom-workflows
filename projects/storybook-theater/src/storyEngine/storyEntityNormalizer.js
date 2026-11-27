const ACTION_PATTERNS = [
  ['makeSafe', /^(?:make|keep)\s+(?:the\s+)?(.+?)\s+safe$/i],
  ['protect', /^protect\s+(?:the\s+)?(.+)$/i],
  ['pass', /^pass\s+(?:the\s+)?(.+)$/i],
  ['wrap', /^wrap\s+(?:the\s+)?(.+)$/i],
  ['count', /^count\s+(?:the\s+)?(.+)$/i],
  ['find', /^find\s+(?:the\s+)?(.+)$/i],
  ['share', /^share\s+(?:the\s+)?(.+)$/i],
  ['make', /^make\s+(?:a\s+|the\s+)?(.+)$/i],
  ['build', /^build\s+(?:a\s+|the\s+)?(.+)$/i],
  ['start', /^start\s+(?:a\s+|the\s+)?(.+)$/i],
  ['light', /^light\s+(?:a\s+|the\s+)?(.+)$/i],
  ['decorate', /^decorate\s+(?:a\s+|the\s+)?(.+)$/i],
  ['roll', /^roll\s+(?:a\s+|the\s+)?(.+)$/i],
  ['launch', /^launch\s+(?:a\s+|the\s+)?(.+)$/i],
  ['test', /^test\s+(?:a\s+|the\s+)?(.+)$/i],
  ['tap', /^tap\s+(?:a\s+|the\s+)?(.+)$/i],
  ['ride', /^ride\s+(?:a\s+|the\s+)?(.+)$/i],
  ['cross', /^cross\s+(?:a\s+|the\s+)?(.+)$/i],
  ['score', /^score\s+(?:a\s+|the\s+)?(.+)$/i],
  ['play', /^play\s+(?:a\s+|the\s+)?(.+)$/i],
  ['sing', /^sing\s+(?:a\s+|the\s+)?(.+)$/i],
  ['dance', /^dance\s+(?:a\s+|the\s+)?(.+)$/i],
  ['serve', /^serve\s+(?:a\s+|the\s+)?(.+)$/i],
  ['cook', /^cook\s+(?:a\s+|the\s+)?(.+)$/i],
  ['bake', /^bake\s+(?:a\s+|the\s+)?(.+)$/i],
  ['guide', /^guide\s+(?:a\s+|the\s+)?(.+)$/i],
  ['move', /^move\s+(?:a\s+|the\s+)?(.+)$/i],
  ['pull', /^pull\s+(?:a\s+|the\s+)?(.+)$/i],
  ['push', /^push\s+(?:a\s+|the\s+)?(.+)$/i],
  ['call', /^call\s+(?:a\s+|the\s+)?(.+)$/i],
  ['fix', /^fix\s+(?:the\s+)?(.+)$/i],
  ['read', /^read\s+(?:the\s+)?(.+)$/i],
  ['feed', /^feed\s+(?:the\s+)?(.+)$/i],
  ['open', /^open\s+(?:the\s+)?(.+)$/i],
  ['help', /^help\s+(?:the\s+)?(.+)$/i],
  ['save', /^save\s+(?:the\s+)?(.+)$/i],
  ['plant', /^plant\s+(?:the\s+)?(.+)$/i],
  ['restore', /^bring back\s+(?:the\s+)?(.+)$/i],
  ['restore', /^restore\s+(?:the\s+)?(.+)$/i],
]

const ACTION_NOUN_EXCEPTIONS = /^(?:test\s+(?:tube|button|table|bench|tray)|paint\s+(?:brush|bucket|cup|pot|tray|table)|scoop\s+(?:spoon|scooper)|reading\s+(?:rug|lamp|glasses|corner)|rolling\s+pin|serving\s+(?:tray|window|counter)|wrapping\s+paper|dance\s+(?:floor|splashes)|play\s+(?:mat|room|tiles|toys|stones)|ride\s+cones|score\s+cards?|light\s+(?:dots|bulbs(?:\s+on\s+the\s+string)?)|rescue\s+(?:radio|rope|bag|kit|ladder|base)|stamp\s+(?:pad|ticket|card)|race\s+(?:track|flag|car)|building\s+blocks?)$/i

const OBJECT_ALIASES = {
  crosswalk: 'crosswalk',
  neighborhood: 'neighborhood',
  castle: 'castle',
  ball: 'ball',
  basketball: 'basketball',
  gifts: 'gift',
  gift: 'gift',
  stars: 'stars',
  toy: 'toy',
  sign: 'sign',
  book: 'book',
  puppy: 'puppy',
  group: 'group',
  'forest magic': 'forestMagic',
  'magic seed': 'magicSeed',
  'magic trees': 'magicTrees',
  'glowing trail': 'glowingTrail',
  people: 'group',
  'first aid kit': 'firstAidKit',
  'rescue radio': 'rescueRadio',
  'rescue path': 'rescuePath',
  door: 'door',
}

const ABSTRACT_OBJECTS = new Set(['others', 'everyone', 'friends', 'someone', 'job', 'story'])

function clean(value = '') {
  return String(value || '').replace(/\s+/g, ' ').trim()
}

function stripArticle(value = '') {
  return clean(value).replace(/^(?:the|a|an)\s+/i, '')
}

function keyFromObject(label = '') {
  const object = stripArticle(label).toLowerCase()
  return OBJECT_ALIASES[object] || object.replace(/[^a-z0-9]+(.)/g, (_, char) => char.toUpperCase()).replace(/^[A-Z]/, (char) => char.toLowerCase())
}

export function isActionPhrase(value = '') {
  const text = clean(value)
  if (ACTION_NOUN_EXCEPTIONS.test(text)) return false
  return ACTION_PATTERNS.some(([, pattern]) => pattern.test(text))
}

export function isConcreteObject(value = '') {
  const text = stripArticle(value).toLowerCase()
  if (!text || ABSTRACT_OBJECTS.has(text)) return false
  if (isActionPhrase(text)) return false
  return /\b(group|people|crosswalk|sign|cone|light|shield|gate|basketball|ball|gift|egg|basket|toy|book|door|map|clue|plan|radio|hose|key|puppy|stars?|kit|path)\b/i.test(text)
}

export function splitActionPhrase(value = '', context = {}) {
  const text = clean(value)
  if (ACTION_NOUN_EXCEPTIONS.test(text)) {
    const objectLabel = stripArticle(text)
    return {
      actionKey: context.actionKey || '',
      actionLabel: context.actionLabel || '',
      objectKey: keyFromObject(objectLabel),
      objectLabel,
      isActionPhrase: false,
    }
  }
  const found = ACTION_PATTERNS.find(([, pattern]) => pattern.test(text))
  if (!found) {
    const objectLabel = stripArticle(text)
    return {
      actionKey: context.actionKey || '',
      actionLabel: context.actionLabel || '',
      objectKey: keyFromObject(objectLabel),
      objectLabel,
      isActionPhrase: false,
    }
  }
  const [, pattern] = found
  const match = text.match(pattern)
  const rawObject = stripArticle(match?.[1] || '')
  const objectLabel = ABSTRACT_OBJECTS.has(rawObject.toLowerCase())
    ? context.fallbackObjectLabel || ''
    : rawObject
  return {
    actionKey: found[0],
    actionLabel: text,
    objectKey: keyFromObject(objectLabel),
    objectLabel,
    isActionPhrase: true,
  }
}

export function normalizeGoalPhrase(value = '', context = {}) {
  const rawValue = value && typeof value === 'object' ? value.label || value.actionLabel : value
  const split = splitActionPhrase(rawValue, context)
  return {
    actionKey: split.actionKey || context.actionKey || 'help',
    actionLabel: split.actionLabel || clean(rawValue || context.actionLabel || 'help'),
    objectKey: split.objectKey || context.objectKey || '',
    objectLabel: split.objectLabel || context.objectLabel || '',
    sentence: context.studentName ? `${context.studentName} wants to ${split.actionLabel || rawValue || 'help'}.` : '',
  }
}

export function normalizeObjectPhrase(value = '', context = {}) {
  const label = value && typeof value === 'object' ? value.label || value.objectLabel : value
  if (isActionPhrase(label)) {
    const split = splitActionPhrase(label, context)
    return {
      objectKey: split.objectKey || context.fallbackObjectKey || context.objectKey || '',
      objectLabel: split.objectLabel || context.fallbackObjectLabel || context.objectLabel || '',
      actionKey: split.actionKey,
      actionLabel: split.actionLabel,
      repairedFromActionPhrase: true,
    }
  }
  const objectLabel = stripArticle(label || context.objectLabel || '')
  return {
    objectKey: context.objectKey || keyFromObject(objectLabel),
    objectLabel,
    actionKey: context.actionKey || '',
    actionLabel: context.actionLabel || '',
    repairedFromActionPhrase: false,
  }
}

export function normalizeStoryEntity(value, role = 'object', context = {}) {
  if (role === 'goal') return normalizeGoalPhrase(value, context)
  if (role === 'object') return normalizeObjectPhrase(value, context)
  const label = stripArticle(value && typeof value === 'object' ? value.label : value)
  return { label, key: keyFromObject(label), role }
}

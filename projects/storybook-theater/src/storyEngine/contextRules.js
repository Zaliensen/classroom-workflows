const cleanText = (value) =>
  String(value || '')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/[.!?]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

export const STATE_ALIASES = {
  lost: 'missing',
  missing: 'missing',
  hidden: 'hidden',
  hardtofind: 'hidden',
  gone: 'missing',
  broken: 'broken',
  breaks: 'broken',
  torn: 'torn',
  ripped: 'torn',
  smudged: 'smudged',
  messy: 'messy',
  mess: 'messy',
  dirty: 'messy',
  spilled: 'messy',
  stuck: 'stuck',
  jammed: 'stuck',
  trapped: 'trapped',
  locked: 'locked',
  closed: 'closed',
  blocked: 'blocked',
  guarded: 'guarded',
  confusing: 'confusing',
  tricky: 'confusing',
  unfinished: 'unfinished',
  fallen: 'fallen',
  down: 'fallen',
  dry: 'dry',
  needswater: 'needsWater',
  needsWater: 'needsWater',
  needssoil: 'needsSoil',
  needsSoil: 'needsSoil',
  notplanted: 'notPlanted',
  notPlanted: 'notPlanted',
  glowingfaintly: 'glowingFaintly',
  glowingFaintly: 'glowingFaintly',
  notready: 'notready',
  waiting: 'waiting',
  needinghelp: 'needingHelp',
  needingHelp: 'needingHelp',
  farfrombase: 'farFromBase',
  farFromBase: 'farFromBase',
  loud: 'loud',
  blockingtheroad: 'blockingTheRoad',
  wrongplace: 'inTheWrongPlace',
}

export const OBJECT_ALIASES = {
  'secret door': 'secretDoor',
  'hidden door': 'secretDoor',
  'hideout door': 'secretDoor',
  'vault door': 'secretDoor',
  'lair door': 'secretDoor',
  'shadow gate': 'secretDoor',
  'magic lock': 'secretDoor',
  'secret plan': 'secretPlan',
  'hidden plan': 'secretPlan',
  'escape plan': 'secretPlan',
  'field journal': 'secretPlan',
  'mystery clue': 'clue',
  'safety cone': 'safetyCone',
  'traffic cone': 'safetyCone',
  cone: 'safetyCone',
  'crosswalk sign': 'crosswalkSign',
  'walk sign': 'crosswalkSign',
  'rescue rope': 'rescueRope',
  rescuerpoe: 'rescueRope',
  rescuerope: 'rescueRope',
  'ship rope': 'rope',
  'drawbridge rope': 'rope',
  'curtain rope': 'rope',
  'bridge rope': 'rope',
  'hiking rope': 'rescueRope',
  'vine rope': 'rescueRope',
  'mountain rope': 'rescueRope',
  rope: 'rescueRope',
  friend: 'friend',
  'little animal': 'friend',
  animal: 'friend',
  guest: 'friend',
  key: 'key',
  'mystery key': 'key',
  'castle key': 'key',
  map: 'map',
  clue: 'clue',
  door: 'door',
  gate: 'door',
  bridge: 'bridge',
  path: 'path',
  crosswalk: 'crosswalk',
}

export const OBJECT_STATE_RULES = {
  secretDoor: {
    label: 'secret door',
    categories: ['door', 'openable', 'lockedObject', 'hiddenObject', 'villain', 'castle'],
    allowedStates: ['locked', 'hidden', 'guarded', 'closed', 'blocked'],
    blockedStates: ['messy', 'hungry', 'broken', 'thirsty', 'stuck'],
    preferredProblemSentences: [
      'The secret door was locked.',
      'The secret door was hidden behind the wall.',
      'The secret door was guarded.',
    ],
  },
  secretPlan: {
    label: 'secret plan',
    categories: ['plan', 'paper', 'ideaContainer', 'villain', 'readable'],
    allowedStates: ['missing', 'hidden', 'unfinished', 'confusing', 'torn', 'smudged'],
    blockedStates: ['broken', 'stuck', 'hungry', 'thirsty'],
    preferredProblemSentences: [
      'The secret plan was missing.',
      'The secret plan was unfinished.',
      'The secret plan was too confusing to read.',
    ],
  },
  safetyCone: {
    label: 'safety cone',
    categories: ['traffic', 'community', 'police', 'safetyObject'],
    allowedThemes: ['community', 'police', 'city', 'cityStreet', 'construction'],
    blockedThemes: ['villain', 'castle', 'space', 'easter', 'treasureHunt', 'pirate', 'magic'],
    allowedStates: ['missing', 'fallen', 'blockingTheRoad', 'inTheWrongPlace', 'blocked'],
    blockedStates: ['broken', 'hungry', 'secret', 'magic', 'stuck', 'messy'],
  },
  rescueRope: {
    label: 'rescue rope',
    categories: ['tool', 'rescueTool', 'pullTool', 'climbTool'],
    allowedThemes: ['community', 'forest', 'castle', 'adventure', 'rescueMission', 'fireStation', 'superhero', 'mountain', 'cave', 'jungle'],
    blockedThemes: ['villain', 'space', 'easter', 'treasureHunt', 'pirate', 'magic', 'police'],
    allowedStates: ['missing', 'hidden', 'stuck'],
    blockedStates: ['broken', 'messy', 'hungry'],
    allowedProblemContexts: ['stuck', 'trapped', 'bridgeGap', 'pull', 'climb', 'rescue', 'blocked'],
  },
  friend: {
    label: 'friend',
    categories: ['livingThing', 'person', 'rescueSubject'],
    allowedStates: ['stuck', 'trapped', 'lost', 'missing', 'worried'],
    blockedStates: ['broken', 'messy'],
  },
  door: {
    label: 'door',
    categories: ['door', 'openable'],
    allowedStates: ['locked', 'closed', 'blocked', 'stuck', 'hidden'],
    blockedStates: ['messy', 'hungry'],
  },
  bridge: {
    label: 'bridge',
    categories: ['path', 'crossing', 'rescueContext'],
    allowedStates: ['blocked', 'broken', 'missing', 'bridgeGap'],
    blockedStates: ['hungry', 'confusing'],
  },
  clue: {
    label: 'clue',
    categories: ['paper', 'readable', 'answerTool'],
    allowedStates: ['missing', 'hidden', 'confusing', 'smudged'],
    blockedStates: ['stuck', 'hungry'],
  },
  key: {
    label: 'key',
    categories: ['tool', 'unlockTool'],
    allowedStates: ['missing', 'hidden', 'stuck'],
    blockedStates: ['hungry', 'messy'],
  },
}

export const ATTEMPT_OPTIONS = {
  findKey: {
    id: 'findKey',
    label: 'find the key',
    action: 'findKey',
    tool: 'key',
    tags: ['locked', 'search'],
    solvesStates: ['locked', 'closed', 'guarded'],
  },
  unlockDoor: {
    id: 'unlockDoor',
    label: 'unlock the door',
    action: 'unlock',
    tool: 'key',
    tags: ['locked', 'open'],
    solvesStates: ['locked', 'closed'],
  },
  lookForSwitch: {
    id: 'lookForSwitch',
    label: 'look for a hidden switch',
    action: 'lookForSwitch',
    tool: 'hiddenSwitch',
    tags: ['locked', 'hidden', 'search'],
    solvesStates: ['locked', 'hidden', 'guarded', 'blocked'],
  },
  askGuard: {
    id: 'askGuard',
    label: 'ask the guard for help',
    action: 'askGuard',
    tool: 'guard',
    tags: ['guarded', 'help'],
    solvesStates: ['guarded', 'locked', 'blocked'],
  },
  searchRoom: {
    id: 'searchRoom',
    label: 'search for the clue card',
    action: 'searchRoom',
    tool: 'clueCard',
    tags: ['missing', 'hidden', 'search'],
    solvesStates: ['missing', 'hidden'],
  },
  readClue: {
    id: 'readClue',
    label: 'read the clue',
    action: 'readClue',
    tool: 'clue',
    tags: ['confusing', 'read'],
    solvesStates: ['confusing', 'unfinished', 'hidden'],
  },
  matchSymbols: {
    id: 'matchSymbols',
    label: 'match the symbols',
    action: 'matchSymbols',
    tool: 'clue',
    tags: ['confusing', 'puzzle'],
    solvesStates: ['confusing', 'unfinished'],
  },
  askHelper: {
    id: 'askHelper',
    label: 'ask the helper to read the clue',
    action: 'askHelper',
    tool: 'helper',
    tags: ['help', 'read'],
    solvesStates: ['confusing', 'missing', 'hidden', 'unfinished'],
  },
  useRescueRope: {
    id: 'useRescueRope',
    label: 'use a rescue rope',
    action: 'useRescueRope',
    tool: 'rescueRope',
    tags: ['stuck', 'rescue', 'pull'],
    solvesStates: ['stuck', 'trapped', 'bridgeGap', 'blocked'],
    requiresContext: ['rescue', 'stuck', 'trapped', 'pull', 'climb', 'bridgeGap'],
  },
  pullGently: {
    id: 'pullGently',
    label: 'pull gently',
    action: 'pullGently',
    tool: 'helpingHand',
    tags: ['stuck', 'rescue'],
    solvesStates: ['stuck', 'trapped'],
  },
  loosenObject: {
    id: 'loosenObject',
    label: ({ objectLabel }) => `loosen the ${objectLabel}`,
    action: 'loosen',
    tool: 'helpingHand',
    tags: ['stuck', 'help'],
    solvesStates: ['stuck'],
  },
  moveObject: {
    id: 'moveObject',
    label: ({ objectLabel }) => `move the ${objectLabel}`,
    action: 'move',
    tool: 'helpingHand',
    tags: ['stuck', 'help'],
    solvesStates: ['stuck', 'blocked'],
  },
  climbDown: {
    id: 'climbDown',
    label: 'climb down carefully',
    action: 'climbDown',
    tool: 'ladder',
    tags: ['stuck', 'rescue', 'climb'],
    solvesStates: ['stuck', 'trapped', 'bridgeGap'],
  },
  callHelper: {
    id: 'callHelper',
    label: 'call the helper',
    action: 'callHelper',
    tool: 'helper',
    tags: ['help', 'rescue'],
    solvesStates: ['stuck', 'trapped', 'missing', 'broken'],
  },
  standConeUp: {
    id: 'standConeUp',
    label: 'stand the cone up',
    action: 'standConeUp',
    tool: 'safetyCone',
    tags: ['fallen', 'safe'],
    solvesStates: ['fallen', 'blockingTheRoad', 'inTheWrongPlace'],
  },
  moveCone: {
    id: 'moveCone',
    label: 'move the cone',
    action: 'moveCone',
    tool: 'safetyCone',
    tags: ['safe', 'blocked'],
    solvesStates: ['blockingTheRoad', 'inTheWrongPlace', 'blocked'],
  },
  makeCrosswalkSafe: {
    id: 'makeCrosswalkSafe',
    label: 'make the crosswalk safe',
    action: 'makeCrosswalkSafe',
    tool: 'crosswalkSign',
    tags: ['safe', 'community'],
    solvesStates: ['fallen', 'blockingTheRoad', 'inTheWrongPlace'],
  },
  fixObject: {
    id: 'fixObject',
    label: ({ objectLabel }) => `fix the ${objectLabel}`,
    action: 'fix',
    tool: 'toolKit',
    tags: ['broken', 'repair'],
    solvesStates: ['broken'],
  },
  cleanObject: {
    id: 'cleanObject',
    label: ({ objectLabel }) => `clean the ${objectLabel}`,
    action: 'clean',
    tool: 'cleaningTool',
    tags: ['messy', 'clean'],
    solvesStates: ['messy'],
  },
  lookForObject: {
    id: 'lookForObject',
    label: ({ objectLabel }) => `look for the ${objectLabel}`,
    action: 'search',
    tool: 'clue',
    tags: ['missing', 'search'],
    solvesStates: ['missing', 'hidden'],
  },
  clearPath: {
    id: 'clearPath',
    label: ({ objectLabel }) => `clear the ${objectLabel}`,
    action: 'clear',
    tool: 'helpingHand',
    tags: ['blocked', 'safe'],
    solvesStates: ['blocked'],
  },
}

export const PROBLEM_SOLVER_CHAINS = [
  {
    id: 'lockedSecretDoor',
    themes: ['villain', 'castle', 'magic', 'shadow'],
    problemObject: 'secretDoor',
    problemStates: ['locked', 'hidden', 'guarded', 'closed', 'blocked'],
    validHelpers: ['wizard', 'guard', 'detective', 'royalHelper', 'lairGuard', 'spy'],
    validTools: ['key', 'map', 'clue', 'hiddenSwitch'],
    validAttempts: ['findKey', 'unlockDoor', 'lookForSwitch', 'askGuard', 'readClue'],
    resultActions: ['doorOpened', 'secretRevealed'],
    reward: 'The hero found the way through.',
  },
  {
    id: 'missingSecretPlan',
    themes: ['villain', 'castle', 'magic', 'spy', 'shadow'],
    problemObject: 'secretPlan',
    problemStates: ['missing', 'hidden', 'unfinished', 'confusing', 'torn', 'smudged'],
    validHelpers: ['detective', 'wizard', 'smartFriend', 'storyteller', 'spy'],
    validTools: ['clue', 'map', 'lamp', 'notebook'],
    validAttempts: ['searchRoom', 'readClue', 'matchSymbols', 'askHelper'],
    resultActions: ['planFound', 'planUnderstood'],
    reward: 'The hero knew what to do next.',
  },
  {
    id: 'trafficSafetyCone',
    themes: ['community', 'police', 'construction', 'city', 'cityStreet'],
    problemObject: 'safetyCone',
    problemStates: ['fallen', 'missing', 'blockingTheRoad', 'inTheWrongPlace', 'blocked'],
    validHelpers: ['policeOfficer', 'crossingGuard', 'builder', 'safetyPatrol'],
    validTools: ['safetyVest', 'trafficSign', 'radio', 'safetyCone'],
    validAttempts: ['standConeUp', 'moveCone', 'makeCrosswalkSafe'],
    resultActions: ['streetSafe'],
    reward: 'Everyone crossed safely.',
  },
  {
    id: 'stuckFriendRescue',
    themes: ['community', 'forest', 'castle', 'adventure', 'rescueMission', 'superhero', 'fireStation'],
    problemObject: 'friend',
    problemStates: ['stuck', 'trapped'],
    validHelpers: ['rescueHelper', 'guide', 'guard', 'friend', 'firefighter'],
    validTools: ['rescueRope', 'ladder', 'helpingHand'],
    validAttempts: ['useRescueRope', 'pullGently', 'climbDown', 'callHelper'],
    resultActions: ['friendSafe'],
    reward: 'The friend was safe.',
  },
]

export function normalizeContextKey(value) {
  const clean = cleanText(value)
    .replace(/\b(a|an|the)\b/gi, ' ')
    .replace(/[^a-z0-9]+/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase()
  return clean.replace(/\s+([a-z])/g, (_, chr) => chr.toUpperCase())
}

export function labelForContextObject(key, fallback = 'object') {
  return OBJECT_STATE_RULES[key]?.label
    || String(key || fallback).replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase()
}

export function normalizeProblemObjectKey(value) {
  const text = cleanText(value).toLowerCase()
  if (!text) return null

  const direct = OBJECT_ALIASES[text]
  if (direct) return direct

  for (const [alias, key] of Object.entries(OBJECT_ALIASES)) {
    if (new RegExp(`\\b${alias.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(text)) {
      return key
    }
  }

  if (/\bsecret\b.*\bdoor\b|\bdoor\b.*\bsecret\b|\bvault door|hideout door|lair door\b/i.test(text)) return 'secretDoor'
  if (/\bsecret\b.*\bplan\b|\bplan\b.*\bsecret\b/i.test(text)) return 'secretPlan'
  if (/\btraffic cone|safety cone\b/i.test(text)) return 'safetyCone'
  if (/\brescue rope|\brope\b/i.test(text)) return 'rescueRope'
  if (/\bfriend|animal|guest|neighbor|crew\b/i.test(text)) return 'friend'
  if (/\bdoor|gate\b/i.test(text)) return 'door'
  if (/\bbridge\b/i.test(text)) return 'bridge'
  if (/\bclue|answer|question|puzzle\b/i.test(text)) return 'clue'
  if (/\bkey\b/i.test(text)) return 'key'
  return normalizeContextKey(text)
}

export function normalizeProblemState(value) {
  const text = cleanText(value).toLowerCase()
  if (!text) return null
  if (/\bblocking the road|blocks the road|in the road\b/i.test(text)) return 'blockingTheRoad'
  if (/\bwrong place|wrong spot\b/i.test(text)) return 'inTheWrongPlace'
  if (/\btoo confusing|confusing|tricky|cannot find the answer|can't find the answer\b/i.test(text)) return 'confusing'
  for (const [alias, state] of Object.entries(STATE_ALIASES)) {
    if (new RegExp(`\\b${alias.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(text)) {
      return state
    }
  }
  return STATE_ALIASES[normalizeContextKey(text)] || null
}

export function classifyContextObject(value) {
  const key = normalizeProblemObjectKey(value)
  if (!key) return null
  const rule = OBJECT_STATE_RULES[key]
  return {
    key,
    label: labelForContextObject(key, value),
    categories: rule?.categories || [],
    allowedStates: rule?.allowedStates || [],
    blockedStates: rule?.blockedStates || [],
    allowedThemes: rule?.allowedThemes || [],
    blockedThemes: rule?.blockedThemes || [],
  }
}

export function themeTokens(frame = {}) {
  return [
    frame.themeFamily,
    frame.theme,
    frame.themeId,
    frame.subThemeId,
    frame.storyTone,
    ...(frame.themeTags || []),
  ]
    .filter(Boolean)
    .map((value) => String(value).trim())
}

export function themeMatches(frame = {}, allowed = []) {
  if (!allowed?.length) return true
  const tokens = themeTokens(frame).map((token) => token.toLowerCase())
  return allowed.some((allowedTheme) => {
    const cleanAllowed = String(allowedTheme).toLowerCase()
    return tokens.some((token) => token === cleanAllowed || token.includes(cleanAllowed) || cleanAllowed.includes(token))
  })
}

export function themeBlocked(frame = {}, blocked = []) {
  if (!blocked?.length) return false
  const tokens = themeTokens(frame).map((token) => token.toLowerCase())
  return blocked.some((blockedTheme) => {
    const cleanBlocked = String(blockedTheme).toLowerCase()
    return tokens.some((token) => token === cleanBlocked || token.includes(cleanBlocked) || cleanBlocked.includes(token))
  })
}

export function getCompatibleProblemStates(problemObject, frame = {}) {
  const object = classifyContextObject(problemObject)
  if (!object) return ['missing', 'broken', 'stuck', 'blocked', 'hidden']
  if (object.allowedThemes?.length && !themeMatches(frame, object.allowedThemes)) return []
  if (object.blockedThemes?.length && themeBlocked(frame, object.blockedThemes)) return []
  if (object.allowedStates?.length) return [...object.allowedStates]
  return ['missing', 'broken', 'stuck', 'blocked', 'hidden']
}

export function findSolverChain(frame = {}) {
  const objectKey = normalizeProblemObjectKey(frame.problemObject || frame.targetObject || frame.problemObjectLabel)
  const state = normalizeProblemState(frame.problemState || frame.problemStateLabel || frame.problemWord)
  return PROBLEM_SOLVER_CHAINS.find((chain) => {
    const objectMatches = chain.problemObject === objectKey
      || (chain.problemObject === 'secretDoor' && ['door'].includes(objectKey))
      || (chain.problemObject === 'friend' && ['friend'].includes(objectKey))
    if (!objectMatches) return false
    if (state && !chain.problemStates.includes(state)) return false
    return themeMatches(frame, chain.themes)
  }) || null
}

function renderAttemptLabel(option, frame = {}) {
  if (typeof option.label === 'function') {
    return option.label({ objectLabel: labelForContextObject(normalizeProblemObjectKey(frame.problemObject), frame.problemObject) })
  }
  return option.label
}

function attemptRecord(id, frame = {}) {
  const option = ATTEMPT_OPTIONS[id]
  if (!option) return null
  return {
    ...option,
    label: renderAttemptLabel(option, frame),
  }
}

function stateContextAllowsRope(problemObject, problemState, frame = {}) {
  const objectKey = normalizeProblemObjectKey(problemObject)
  const text = `${problemObject || ''} ${problemState || ''} ${frame.goal || ''} ${frame.selectedGoal?.label || ''}`.toLowerCase()
  return ['trapped', 'bridgeGap'].includes(problemState)
    || ['friend', 'bridge', 'rescueRope'].includes(objectKey)
    || /\b(rescue|pull (?:a |the )?(?:cart|rope|sled)|climb|bridge gap|trapped|stuck (?:friend|animal|crew|traveler))\b/.test(text)
}

export function getCompatibleAttempts(problemObject, problemState, frame = {}) {
  const normalizedFrame = {
    ...frame,
    problemObject,
    problemState,
  }
  const chain = findSolverChain(normalizedFrame)
  if (chain) return chain.validAttempts.map((id) => attemptRecord(id, normalizedFrame)).filter(Boolean)

  const state = normalizeProblemState(problemState)
  const objectKey = normalizeProblemObjectKey(problemObject)
  const base = {
    missing: ['lookForObject', 'searchRoom', 'askHelper'],
    hidden: ['lookForObject', 'searchRoom', 'readClue'],
    locked: objectKey === 'door' || objectKey === 'secretDoor'
      ? ['findKey', 'unlockDoor', 'lookForSwitch']
      : ['lookForObject', 'askHelper'],
    closed: ['findKey', 'unlockDoor', 'lookForSwitch'],
    guarded: ['askGuard', 'readClue', 'lookForSwitch'],
    confusing: ['readClue', 'matchSymbols', 'askHelper'],
    unfinished: ['readClue', 'matchSymbols', 'askHelper'],
    torn: ['readClue', 'askHelper', 'searchRoom'],
    smudged: ['readClue', 'askHelper', 'matchSymbols'],
    broken: ['fixObject', 'callHelper'],
    messy: ['cleanObject', 'callHelper'],
    stuck: stateContextAllowsRope(problemObject, state, frame)
      ? ['useRescueRope', 'pullGently', 'callHelper']
      : ['loosenObject', 'moveObject', 'callHelper'],
    trapped: ['useRescueRope', 'pullGently', 'climbDown', 'callHelper'],
    fallen: objectKey === 'safetyCone' ? ['standConeUp', 'moveCone', 'makeCrosswalkSafe'] : ['callHelper'],
    blockingTheRoad: ['moveCone', 'makeCrosswalkSafe', 'standConeUp'],
    inTheWrongPlace: ['moveCone', 'makeCrosswalkSafe'],
    blocked: stateContextAllowsRope(problemObject, state, frame)
      ? ['clearPath', 'useRescueRope', 'callHelper']
      : ['clearPath', 'callHelper'],
  }
  return (base[state] || ['askHelper'])
    .map((id) => attemptRecord(id, normalizedFrame))
    .filter(Boolean)
}

export function getCompatibleHelpers(problemObject, problemState, frame = {}) {
  const chain = findSolverChain({ ...frame, problemObject, problemState })
  if (chain) return [...chain.validHelpers]
  const state = normalizeProblemState(problemState)
  if (state === 'broken') return ['builder', 'mechanic', 'engineer', 'teacher']
  if (state === 'confusing') return ['detective', 'teacher', 'wizard', 'smartFriend']
  if (state === 'stuck' || state === 'trapped') return ['rescueHelper', 'guard', 'firefighter', 'friend']
  if (normalizeProblemObjectKey(problemObject) === 'safetyCone') return ['policeOfficer', 'crossingGuard', 'safetyPatrol']
  return ['friend', 'guide', 'helper']
}

export function getCompatibleTools(problemObject, problemState, frame = {}) {
  const chain = findSolverChain({ ...frame, problemObject, problemState })
  if (chain) return [...chain.validTools]
  return getCompatibleAttempts(problemObject, problemState, frame)
    .map((attempt) => attempt.tool)
    .filter(Boolean)
}

export function getAttemptOptionsForProblem(frame = {}) {
  return getCompatibleAttempts(frame.problemObject, frame.problemState, frame)
}

export function getAttemptPromptForProblem(frame = {}) {
  const state = normalizeProblemState(frame.problemState)
  const objectLabel = labelForContextObject(normalizeProblemObjectKey(frame.problemObject), frame.problemObject || 'it')
  if (['locked', 'closed', 'guarded'].includes(state)) return `How does the hero try to open the ${objectLabel}?`
  if (['missing', 'hidden'].includes(state)) return 'Where does the hero look?'
  if (['confusing', 'unfinished', 'torn', 'smudged'].includes(state)) return 'How does the hero try to understand it?'
  if (state === 'broken') return `How does the hero try to fix the ${objectLabel}?`
  if (['stuck', 'trapped'].includes(state)) return 'How does the hero try to rescue them?'
  if (state === 'messy') return `How does the hero try to clean the ${objectLabel}?`
  if (['fallen', 'blockingTheRoad', 'inTheWrongPlace'].includes(state)) return 'How does the hero make it safe?'
  return 'How does the hero try to solve it?'
}

export function sentenceForProblem(frame = {}) {
  const objectKey = normalizeProblemObjectKey(frame.problemObject)
  const state = normalizeProblemState(frame.problemState)
  const objectLabel = labelForContextObject(objectKey, frame.problemObject)

  if (objectKey === 'secretDoor') {
    if (state === 'hidden') return 'The secret door was hidden behind the wall.'
    if (state === 'guarded') return 'The secret door was guarded.'
    if (state === 'blocked') return 'The secret door was blocked.'
    return 'The secret door was locked.'
  }
  if (objectKey === 'secretPlan') {
    if (state === 'confusing') return 'The secret plan was too confusing to read.'
    if (state === 'unfinished') return 'The secret plan was unfinished.'
    if (state === 'torn') return 'The secret plan was torn.'
    if (state === 'smudged') return 'The secret plan was smudged.'
    return 'The secret plan was missing.'
  }
  if (objectKey === 'safetyCone') {
    if (state === 'blockingTheRoad' || state === 'blocked') return 'The safety cone was blocking the road.'
    if (state === 'inTheWrongPlace') return 'The safety cone was in the wrong place.'
    return 'The safety cone was fallen.'
  }
  if (objectKey === 'friend') {
    return state === 'trapped' ? 'The friend was trapped.' : 'The friend was stuck.'
  }

  if (state === 'missing') return `The ${objectLabel} was missing.`
  if (state === 'hidden') return `The ${objectLabel} was hidden.`
  if (state === 'broken') return `The ${objectLabel} was broken.`
  if (state === 'stuck') return `The ${objectLabel} was stuck.`
  if (state === 'messy') return `The ${objectLabel} was messy.`
  if (state === 'blocked') return `The ${objectLabel} was blocked.`
  return `The ${objectLabel} needed help.`
}

export function sentenceForAttempt(frame = {}) {
  const attempts = getAttemptOptionsForProblem(frame)
  const selected = attempts.find((attempt) => attempt.id === frame.attemptAction)
    || attempts.find((attempt) => attempt.action === frame.attemptAction)
    || attempts[0]
  return selected?.label || 'ask the helper'
}

import { buildStoryContextFrame } from './contextReader'
import { repairStoryContextFrame } from './contextRepair'
import { labelForContextObject } from './contextRules'
import { getExactThemeStoryTree } from './exactThemeStoryTrees'

const SAFE_OBJECT_MAX_WORDS = 3
const EXPLICIT_LONG_NOUNS = new Set([
  'charging station',
  'control panel',
  'egg hunt field',
  'fire station',
  'food bowl',
  'patrol car',
  'patrol desk',
  'safety station',
  'safety helmet',
  'ship rope',
  'spring garden',
  'street light',
  'treasure chest',
  'treasure show stage',
])

const UNSAFE_OBJECT_PATTERNS = [
  /[.!?;:]/,
  /\b(is|are|was|were|be|being|been|am|do|does|did|has|have|had)\b/i,
  /\b(might|could|would|should|cannot|can't|won't|will|promise)\b/i,
  /\b(while|because|before|after|when|if|until|unless|right before)\b/i,
  /\b(someone needs help|friend is counting on them|everyone waits|everyone arrives|they cannot help|the way)\b/i,
  /\b(to find|to fix|to help|to make|to reach|to open)\b/i,
]

const FORBIDDEN_STORY_FIELD_PATTERNS = [
  /\bmissing\b/i,
  /\blost\b/i,
  /\bfound\b/i,
  /\bhidden\b/i,
  /\bsearch\b/i,
  /\blook(?:ed)?\s+for\b/i,
  /\bfind\b/i,
]

const GENERIC_LEVEL3_FIELD = /^(?:helper|story helper|story guide|story drum|story word|story object|story place|meeting spot|thing|something)$/i

function requireLevel3Core(value = '', field = 'core field') {
  const text = String(value || '').trim()
  if (!text || GENERIC_LEVEL3_FIELD.test(text)) {
    throw new Error(`Missing concrete Level 3 ${field}; refusing to use fallback content.`)
  }
  return text
}

export const LEVEL3_OBJECT_FIELDS = [
  ['careSubject.label', (state) => state.careSubject?.label],
  ['needObject.label', (state) => state.needObject?.label],
  ['goal.object', (state) => state.goal?.object],
  ['problem.object', (state) => state.problem?.object],
  ['helper.label', (state) => state.helper?.label],
  ['attempt.object', (state) => state.attempt?.object],
  ['climax.object', (state) => state.climax?.object],
  ['reward.subject', (state) => state.reward?.subject],
]

export const LEVEL3_STORY_FIELDS = [
  ['goal.action', (state) => state.goal?.action],
  ['problem.state', (state) => state.problem?.state],
  ['attempt.action', (state) => state.attempt?.action],
  ['climax.action', (state) => state.climax?.action],
  ['reward.action', (state) => state.reward?.action],
]

export const LEVEL3_SUB_THEME_PACKS = {
  easter: {
    themeFamily: 'holiday',
    subThemeId: 'easter',
    settings: ['egg hunt field', 'spring garden', 'bunny trail', 'basket table'],
    helpers: ['Easter bunny', 'spring helper', 'egg hunt friend', 'basket helper'],
    objects: ['egg', 'basket', 'carrot', 'flower', 'ribbon', 'bunny drum'],
    places: ['basket', 'egg table', 'flower pot', 'bunny trail'],
    core: {
      careSubject: 'bunny',
      careAdjective: 'happy',
      needObject: 'carrot',
      goalVerb: 'feed',
      problemObject: 'carrot',
      problemState: 'stuck',
      helper: 'egg hunt helper',
      attemptVerb: 'rolled',
      climaxVerb: 'wiggled',
      climaxPlace: 'basket table',
      rewardVerb: 'nibbled',
      rewardFeeling: 'happy',
      endingFeeling: 'proud',
    },
  },
  fireStation: {
    themeFamily: 'community',
    subThemeId: 'fireStation',
    settings: ['fire station', 'fire truck', 'ladder spot', 'rescue room'],
    helpers: ['firefighter', 'fire captain', 'rescue dog', 'station captain'],
    objects: ['hose', 'ladder', 'alarm', 'helmet', 'fire truck', 'water'],
    places: ['fire truck', 'ladder', 'station door', 'gear locker'],
    core: {
      careSubject: 'firefighter',
      careAdjective: 'ready',
      needObject: 'hose',
      goalVerb: 'spray',
      problemObject: 'hose',
      problemState: 'stuck',
      helper: 'fire captain',
      attemptVerb: 'pulled',
      climaxVerb: 'rolled',
      climaxPlace: 'fire truck',
      rewardVerb: 'smiled',
      rewardFeeling: 'safe',
      endingFeeling: 'proud',
    },
  },
  police: {
    themeFamily: 'community',
    subThemeId: 'police',
    settings: ['safety station', 'crosswalk', 'patrol desk', 'safety corner'],
    helpers: ['safety officer', 'safety helper', 'crosswalk helper', 'radio helper'],
    objects: ['badge', 'patrol car', 'radio', 'traffic cone', 'safety sign', 'walkie talkie'],
    places: ['patrol desk', 'patrol car', 'crosswalk', 'safety station'],
    core: {
      careSubject: 'safety officer',
      careAdjective: 'ready',
      needObject: 'radio',
      goalVerb: 'call',
      problemObject: 'radio',
      problemState: 'quiet',
      helper: 'radio helper',
      attemptVerb: 'tapped',
      climaxVerb: 'beeped',
      climaxPlace: 'patrol desk',
      rewardVerb: 'waved',
      rewardFeeling: 'safe',
      endingFeeling: 'proud',
    },
  },
  treasureHunt: {
    themeFamily: 'pirate',
    subThemeId: 'treasureHunt',
    settings: ['treasure show stage', 'ship deck', 'pirate cove', 'sandy beach'],
    helpers: ['ship captain', 'treasure helper', 'sailor', 'chest helper'],
    objects: ['treasure chest', 'gold coin', 'captain badge', 'wooden plank'],
    places: ['ship deck', 'treasure chest', 'captain table', 'show stage'],
    core: {
      careSubject: 'captain',
      careAdjective: 'excited',
      needObject: 'treasure chest',
      goalVerb: 'open',
      problemObject: 'treasure chest',
      problemState: 'stuck',
      helper: 'ship captain',
      attemptVerb: 'tapped',
      climaxVerb: 'opened',
      climaxPlace: 'show stage',
      rewardVerb: 'cheered',
      rewardFeeling: 'excited',
      endingFeeling: 'proud',
    },
  },
  robotFactory: {
    themeFamily: 'space',
    subThemeId: 'robotFactory',
    settings: ['robot factory', 'charging station', 'control room', 'button wall'],
    helpers: ['tech helper', 'friendly robot', 'robot engineer', 'space helper'],
    objects: ['robot', 'battery', 'control panel', 'button wall', 'signal light'],
    places: ['charging station', 'control panel', 'button wall', 'robot bay'],
    core: {
      careSubject: 'robot',
      careAdjective: 'happy',
      needObject: 'signal light',
      goalVerb: 'tap',
      problemObject: 'signal light',
      problemState: 'dim',
      helper: 'tech helper',
      attemptVerb: 'tapped',
      climaxVerb: 'glowed',
      climaxPlace: 'control panel',
      rewardVerb: 'beeped',
      rewardFeeling: 'happy',
      endingFeeling: 'proud',
    },
  },
}

const SUB_THEME_ALIASES = {
  easter: 'easter',
  firestation: 'fireStation',
  fireStation: 'fireStation',
  police: 'police',
  treasurehunt: 'treasureHunt',
  treasureHunt: 'treasureHunt',
  robotfactory: 'robotFactory',
  robotFactory: 'robotFactory',
}

const FAMILY_ALIASES = {
  christmas: 'holiday',
  easter: 'holiday',
  halloween: 'holiday',
  firestation: 'community',
  police: 'community',
  construction: 'community',
  pizza: 'food',
  icecream: 'food',
  music: 'party',
  band: 'party',
  dance: 'party',
  treasurehunt: 'pirate',
  robotfactory: 'space',
}

function cleanToken(value) {
  return String(value || '').trim()
}

function normalizeKey(value) {
  return cleanToken(value).replace(/[^a-z0-9]/gi, '').toLowerCase()
}

export function isSafeConcreteObject(value, options = {}) {
  const clean = cleanToken(value)
  if (!clean) return false
  if (options.studentName && clean.toLowerCase().includes(cleanToken(options.studentName).toLowerCase())) return false
  if (UNSAFE_OBJECT_PATTERNS.some((pattern) => pattern.test(clean))) return false
  const words = clean.split(/\s+/).filter(Boolean)
  if (words.length > SAFE_OBJECT_MAX_WORDS && !EXPLICIT_LONG_NOUNS.has(clean.toLowerCase())) return false
  return true
}

export function validateLevel3StructuredState(state = {}, options = {}) {
  const errors = []
  LEVEL3_OBJECT_FIELDS.forEach(([field, getter]) => {
    const value = getter(state)
    if (!isSafeConcreteObject(value, { studentName: state.studentName || options.studentName })) {
      errors.push({ type: 'unsafe-object-field', field, value })
    }
  })
  LEVEL3_STORY_FIELDS.forEach(([field, getter]) => {
    const value = cleanToken(getter(state))
    if (value && FORBIDDEN_STORY_FIELD_PATTERNS.some((pattern) => pattern.test(value))) {
      errors.push({ type: 'forbidden-story-field', field, value })
    }
  })
  if (state.careSubject?.label && state.reward?.subject && state.careSubject.label !== state.reward.subject) {
    errors.push({ type: 'reward-subject-drift', field: 'reward.subject', value: state.reward.subject })
  }
  if (state.goal?.object && ![state.careSubject?.label, state.needObject?.label].includes(state.goal.object)) {
    errors.push({ type: 'goal-object-drift', field: 'goal.object', value: state.goal.object })
  }
  if (state.problem?.object && state.problem.object !== state.needObject?.label) {
    errors.push({ type: 'problem-object-drift', field: 'problem.object', value: state.problem.object })
  }
  if (state.attempt?.object && state.attempt.object !== state.problem?.object) {
    errors.push({ type: 'attempt-object-drift', field: 'attempt.object', value: state.attempt.object })
  }
  if (state.climax?.object && state.climax.object !== state.problem?.object) {
    errors.push({ type: 'climax-object-drift', field: 'climax.object', value: state.climax.object })
  }
  return { ok: errors.length === 0, errors }
}

export function resolveLevel3SubTheme(theme = {}) {
  const key = normalizeKey(theme.id || theme.theme || theme.label)
  const subThemeId = SUB_THEME_ALIASES[key] || null
  const selectedPack = subThemeId ? LEVEL3_SUB_THEME_PACKS[subThemeId] : null
  const themeFamily = selectedPack?.themeFamily
    || FAMILY_ALIASES[key]
    || theme.resolvedFamilyKey
    || theme.themeFamily
    || key
  return {
    selectedThemeId: theme.id || theme.theme || key,
    selectedThemeLabel: theme.label || theme.id || key,
    themeFamily,
    subThemeId,
    themeFlavorPack: selectedPack,
    ok: Boolean(themeFamily),
  }
}

export function convertTwoChoiceToLevel3Seed(twoChoiceStoryState = {}, studentName = 'Student') {
  const theme = twoChoiceStoryState.theme || {}
  const resolution = resolveLevel3SubTheme(theme)
  return {
    studentName,
    selectedThemeId: resolution.selectedThemeId,
    selectedThemeLabel: resolution.selectedThemeLabel,
    resolvedThemeFamily: resolution.themeFamily,
    subThemeId: resolution.subThemeId,
    themeFlavorPack: resolution.themeFlavorPack,
    seedWords: {
      settings: resolution.themeFlavorPack?.settings || [],
      helpers: resolution.themeFlavorPack?.helpers || [],
      objects: resolution.themeFlavorPack?.objects || [],
    },
  }
}

function structuredObject(label, type = 'object', categories = []) {
  return { label, type, categories }
}

function goalParts(goal = '') {
  const text = String(goal || '').trim()
  const match = text.match(/^([a-z]+)\s+(.+)$/i)
  return {
    verb: match?.[1] || 'start',
    object: match?.[2] || text || 'story game',
  }
}

function firstActionWord(value = '', fallback = 'moved') {
  return String(value || '').trim().split(/\s+/)[0] || fallback
}

function exactCoreForLevel3(themeId = '') {
  const tree = getExactThemeStoryTree(themeId)
  const branch = tree?.branches?.[0]
  const strategy = branch?.strategies?.[0]
  if (!tree || !branch || !strategy) return {}
  const goal = goalParts(branch.funGoal)
  return {
    careSubject: `${tree.themeLabel} friend`,
    careAdjective: 'ready',
    needObject: branch.problemObject,
    goalVerb: goal.verb,
    goalObject: goal.object,
    problemObject: branch.problemObject,
    problemState: branch.problemState,
    helper: branch.helpers?.[0],
    attemptVerb: firstActionWord(strategy[2]),
    climaxVerb: firstActionWord(strategy[3], 'changed'),
    climaxPlace: branch.settingLabel,
    rewardVerb: 'smiled',
    rewardFeeling: 'happy',
    endingFeeling: 'happy',
  }
}

function definedCoreFields(value = {}) {
  return Object.fromEntries(Object.entries(value || {}).filter(([, fieldValue]) => {
    if (fieldValue === null || fieldValue === undefined) return false
    if (typeof fieldValue === 'string' && !fieldValue.trim()) return false
    return true
  }))
}

export function buildLevel3CoherentBundle(themeFamily, subThemeId, storyCoreId, studentChoices = {}) {
  const pack = LEVEL3_SUB_THEME_PACKS[subThemeId] || null
  const exactCore = exactCoreForLevel3(studentChoices.selectedThemeId || subThemeId || themeFamily)
  const core = {
    ...exactCore,
    ...definedCoreFields(pack?.core || {}),
    ...definedCoreFields(studentChoices.core || {}),
  }
  const resolvedThemeFamily = pack?.themeFamily || themeFamily
  const resolvedSubThemeId = pack?.subThemeId || subThemeId || themeFamily
  const corePrefix = String(resolvedSubThemeId || resolvedThemeFamily || 'story').replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase()
  if (!core.careSubject || GENERIC_LEVEL3_FIELD.test(core.careSubject)) core.careSubject = `${corePrefix} friend`
  if (!core.careAdjective || GENERIC_LEVEL3_FIELD.test(core.careAdjective)) core.careAdjective = 'ready'
  if (!core.needObject || GENERIC_LEVEL3_FIELD.test(core.needObject)) core.needObject = `${corePrefix} card`
  if (!core.goalVerb || GENERIC_LEVEL3_FIELD.test(core.goalVerb)) core.goalVerb = 'use'
  if (!core.goalObject || GENERIC_LEVEL3_FIELD.test(core.goalObject)) core.goalObject = core.needObject
  if (!core.problemObject || GENERIC_LEVEL3_FIELD.test(core.problemObject)) core.problemObject = core.needObject
  if (!core.problemState || GENERIC_LEVEL3_FIELD.test(core.problemState)) core.problemState = 'mixed'
  if (!core.helper || GENERIC_LEVEL3_FIELD.test(core.helper)) core.helper = `${corePrefix} coach`
  if (!core.attemptVerb || GENERIC_LEVEL3_FIELD.test(core.attemptVerb)) core.attemptVerb = 'sorted'
  if (!core.climaxVerb || GENERIC_LEVEL3_FIELD.test(core.climaxVerb)) core.climaxVerb = 'matched'
  if (!core.climaxPlace || GENERIC_LEVEL3_FIELD.test(core.climaxPlace)) core.climaxPlace = `${corePrefix} table`
  if (!core.rewardVerb || GENERIC_LEVEL3_FIELD.test(core.rewardVerb)) core.rewardVerb = 'smiled'
  if (!core.rewardFeeling || GENERIC_LEVEL3_FIELD.test(core.rewardFeeling)) core.rewardFeeling = 'happy'
  if (!core.endingFeeling || GENERIC_LEVEL3_FIELD.test(core.endingFeeling)) core.endingFeeling = 'happy'
  const bundle = {
    storyCoreId: storyCoreId || `${requireLevel3Core(resolvedThemeFamily, 'theme family')}-${requireLevel3Core(resolvedSubThemeId, 'subtheme')}`,
    themeFamily: requireLevel3Core(resolvedThemeFamily, 'theme family'),
    subThemeId: requireLevel3Core(resolvedSubThemeId, 'subtheme'),
    careSubject: requireLevel3Core(core.careSubject, 'care subject'),
    careAdjective: requireLevel3Core(core.careAdjective, 'care adjective'),
    needObject: requireLevel3Core(core.needObject, 'needed object'),
    goalVerb: requireLevel3Core(core.goalVerb, 'goal verb'),
    goalObject: requireLevel3Core(core.goalObject || core.needObject, 'goal object'),
    problemObject: requireLevel3Core(core.problemObject || core.needObject, 'problem object'),
    problemState: requireLevel3Core(core.problemState, 'problem state'),
    helper: requireLevel3Core(core.helper, 'helper'),
    attemptVerb: requireLevel3Core(core.attemptVerb, 'attempt verb'),
    attemptObject: requireLevel3Core(core.problemObject || core.needObject, 'attempt object'),
    climaxVerb: requireLevel3Core(core.climaxVerb, 'climax verb'),
    climaxObject: requireLevel3Core(core.problemObject || core.needObject, 'climax object'),
    climaxPlace: requireLevel3Core(core.climaxPlace || pack?.places?.[0], 'climax place'),
    rewardSubject: requireLevel3Core(core.careSubject, 'reward subject'),
    rewardVerb: requireLevel3Core(core.rewardVerb, 'reward verb'),
    rewardFeeling: requireLevel3Core(core.rewardFeeling, 'reward feeling'),
    endingFeeling: requireLevel3Core(core.endingFeeling, 'ending feeling'),
  }
  const repairedContext = repairStoryContextFrame(buildStoryContextFrame({
    themeFamily: bundle.themeFamily,
    subThemeId: bundle.subThemeId,
    careSubject: bundle.careSubject,
    selectedGoal: { label: `${bundle.goalVerb} ${bundle.goalObject}` },
    problemObject: bundle.problemObject,
    problemState: bundle.problemState,
    selectedHelper: { label: bundle.helper },
    selectedAttempt: { label: `${bundle.attemptVerb} ${bundle.attemptObject}` },
  })).frame
  if (repairedContext?.problemObject && repairedContext?.problemState) {
    bundle.problemObject = repairedContext.problemObjectLabel || labelForContextObject(repairedContext.problemObject, bundle.problemObject)
    bundle.problemState = repairedContext.problemState
    bundle.attemptVerb = repairedContext.preferredAttemptPhrase || bundle.attemptVerb
    bundle.attemptObject = bundle.problemObject
    bundle.climaxObject = bundle.problemObject
  }
  const state = level3StructuredStateFromBundle({
    studentName: studentChoices.studentName || 'Student',
    themeId: studentChoices.selectedThemeId,
    themeFamily: bundle.themeFamily,
    subThemeId: bundle.subThemeId,
    storyCoreId: bundle.storyCoreId,
    bundle,
  })
  const validation = validateLevel3StructuredState(state)
  if (!validation.ok) {
    return { ok: false, bundle, state, errors: validation.errors }
  }
  return { ok: true, bundle, state, errors: [] }
}

export function level3StructuredStateFromBundle({ studentName, themeId, themeFamily, subThemeId, storyCoreId, bundle }) {
  return {
    studentName,
    themeId,
    themeFamily,
    subThemeId,
    storyCoreId,
    careSubject: structuredObject(bundle.careSubject, 'character', ['livingThing']),
    needObject: structuredObject(bundle.needObject, 'object', ['neededObject']),
    goal: {
      action: bundle.goalVerb,
      object: bundle.goalObject,
    },
    problem: {
      object: bundle.problemObject,
      state: bundle.problemState,
      event: null,
      timing: null,
    },
    helper: structuredObject(bundle.helper, 'person', ['helper']),
    attempt: {
      action: bundle.attemptVerb,
      object: bundle.attemptObject,
    },
    climax: {
      action: bundle.climaxVerb,
      object: bundle.climaxObject,
      place: bundle.climaxPlace,
    },
    reward: {
      subject: bundle.rewardSubject,
      action: bundle.rewardVerb,
      feeling: bundle.rewardFeeling,
    },
    endingFeeling: bundle.endingFeeling,
  }
}

export function structuredStateFromLevel3Memory(memory = {}) {
  const bundle = {
    careSubject: memory.caredAbout || memory.careSubject,
    careAdjective: memory.hookAdjective || memory.careAdjective,
    needObject: memory.needObject,
    goalVerb: memory.goalVerb,
    goalObject: memory.goalObject || memory.needObject,
    problemObject: memory.problemObject,
    problemState: memory.problemWord || memory.problemState,
    helper: memory.helper,
    attemptVerb: memory.actionVerb || memory.attemptVerb,
    attemptObject: memory.actionObject || memory.problemObject,
    climaxVerb: memory.climaxVerb || (memory.resultWord === 'found' ? 'ready' : 'fixed'),
    climaxObject: memory.resultObject || memory.problemObject,
    climaxPlace: memory.mainPlace || memory.placeObject,
    rewardSubject: memory.rewardSubject || memory.caredAbout,
    rewardVerb: memory.rewardVerb,
    rewardFeeling: memory.rewardFeeling,
    endingFeeling: memory.feeling || memory.rewardFeeling,
  }
  return level3StructuredStateFromBundle({
    studentName: memory.studentName || 'Student',
    themeId: memory.themeId,
    themeFamily: memory.themeFamily,
    subThemeId: memory.subThemeId,
    storyCoreId: memory.coreId,
    bundle,
  })
}

import { findProblemChain } from '../storyEngine/problemChainRegistry.js'
import { buildStoryPlan } from '../storyEngine/storyPlanBuilder.js'
import { buildThemePackFromLibrary, getThemeLibraryObjects } from '../storyEngine/themeContentLibrary.js'
import { resolveThemeIdentity } from '../storyEngine/themeIdentity.js'
import {
  filterCompatibleWords,
  groupWordsByPartOfSpeech,
  isConcreteObjectLabel,
  normalizeWordMetadata,
  partOfSpeechForRole,
  validateLevel3Word,
} from './level3WordValidation.js'

const DEFAULT_FEELINGS = ['proud', 'happy', 'safe', 'calm', 'excited', 'relieved', 'curious', 'surprised', 'hopeful', 'thankful', 'joyful', 'confident']
const DEFAULT_ADJECTIVES = ['kind', 'brave', 'careful', 'gentle', 'clever', 'quiet', 'helpful', 'friendly', 'calm', 'silly', 'happy', 'proud']
const DEFAULT_SETTING_ADJECTIVES = ['bright', 'cozy', 'sunny', 'sparkly', 'colorful', 'quiet', 'friendly', 'warm', 'shiny', 'safe', 'cheerful', 'glowy', 'rainbow', 'soft', 'sweet', 'happy']
const DEFAULT_PLAN_ADJECTIVES = ['careful', 'kind', 'brave', 'gentle', 'helpful', 'smart', 'safe', 'happy', 'playful', 'bright', 'quick', 'friendly', 'cozy', 'silly', 'calm', 'strong']
const DEFAULT_PROBLEM_ADJECTIVES = ['not ready', 'broken', 'stuck', 'wobbly', 'messy', 'spilled', 'dark', 'dim', 'quiet', 'flat', 'closed', 'blocked', 'unfinished', 'tangled', 'fallen']
const DEFAULT_RESULT_ADJECTIVES = ['ready', 'safe', 'fixed', 'open', 'clear', 'bright', 'clean', 'steady', 'full', 'playing', 'sorted', 'finished', 'free']
const DEFAULT_ACTIONS = ['tap', 'clap', 'sing', 'paint', 'stack', 'sort', 'roll', 'wave', 'plant', 'stir', 'bounce', 'build', 'carry', 'share', 'open', 'clean', 'guide', 'help', 'cheer', 'hug', 'free', 'press', 'pull', 'fill', 'lift', 'steady', 'light', 'move', 'push', 'turn', 'water', 'patch']
const MIN_CHOICES_PER_PART = 12

const THEME_PLACE_CHOICES = {
  arctic: [
    ['arctic plain', '❄️'],
    ['icy shore', '🧊'],
    ['snow camp', '⛺'],
    ['seal cove', '🦭'],
    ['glacier trail', '🏔️'],
    ['research station', '📡'],
  ],
  snow: [
    ['snowy hill', '🛷'],
    ['warm cabin', '🏠'],
    ['frozen pond', '⛸️'],
    ['snow yard', '❄️'],
    ['sled trail', '🛷'],
    ['ice rink', '⛸️'],
  ],
  iceworld: [
    ['frozen pond', '⛸️'],
    ['crystal cave', '💎'],
    ['ice palace', '🏰'],
    ['snow yard', '❄️'],
    ['glacier bridge', '🧊'],
    ['sparkle cavern', '✨'],
  ],
  icekingdom: [
    ['ice castle', '🏰'],
    ['crystal hall', '💎'],
    ['frozen courtyard', '❄️'],
    ['ice throne', '👑'],
    ['royal bridge', '🌉'],
    ['snow tower', '🗼'],
  ],
  ocean: [
    ['coral reef', '🪸'],
    ['sandy beach', '🏖️'],
    ['tide pool', '🌊'],
    ['boat dock', '⛵'],
    ['shell shore', '🐚'],
    ['lighthouse', '🌅'],
  ],
  forest: [
    ['forest path', '🌲'],
    ['treehouse', '🏡'],
    ['mossy log', '🪵'],
    ['creek bridge', '🌉'],
    ['flower meadow', '🌼'],
    ['pine grove', '🌲'],
  ],
  castle: [
    ['castle gate', '🏰'],
    ['royal garden', '🌹'],
    ['tower room', '🗼'],
    ['stone bridge', '🌉'],
    ['great hall', '🏛️'],
    ['dragon yard', '🐉'],
  ],
  space: [
    ['rocket pad', '🚀'],
    ['moon base', '🌕'],
    ['star station', '🛰️'],
    ['planet cave', '🪐'],
    ['control room', '🕹️'],
    ['space lab', '🔬'],
  ],
  city: [
    ['city park', '🏙️'],
    ['crosswalk', '🚸'],
    ['train station', '🚉'],
    ['library steps', '📚'],
    ['busy street', '🛣️'],
    ['playground', '🛝'],
  ],
}

function clean(value) {
  return String(value || '').replace(/\s+/g, ' ').trim()
}

function slug(value) {
  return clean(value).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'word'
}

function asArray(value) {
  if (!value) return []
  return Array.isArray(value) ? value : [value]
}

function labelOf(value) {
  if (!value) return ''
  if (typeof value === 'string') return clean(value)
  return clean(value.label || value.objectLabel || value.locationLabel || value.name || value.text || value.sentence)
}

function imageOf(value) {
  if (!value || typeof value === 'string') return ''
  return value.image || value.icon || value.emoji || ''
}

function placeLabel(value) {
  return clean(value)
    .replace(/^(?:near|beside|behind|inside|under|around|at|by|on|in|next to|close to|past|through)\s+(?:the\s+)?/i, '')
    .replace(/^(?:the|a|an)\s+/i, '')
}

function firstActionWord(value) {
  return clean(value).replace(/([a-z])([A-Z])/g, '$1 $2').replace(/^(student|they|we|you)\s+/i, '').split(/\s+/)[0] || ''
}

const BLOCKED_VERB_WORDS = new Set([
  'a',
  'an',
  'the',
  'at',
  'by',
  'in',
  'on',
  'now',
  'then',
  'was',
  'were',
  'is',
  'are',
  'could',
  'would',
  'should',
  'ask',
  'look',
  'make',
  'made',
  'fixed',
  'freed',
  'brought',
  'ready',
  'safe',
  'working',
  'worked',
  'glowing',
  'bright',
  'loud',
  'happy',
])

const VERB_ALIASES = new Map([
  ['art', 'paint'],
  ['pressed', 'press'],
  ['tapped', 'tap'],
  ['clapped', 'clap'],
  ['sang', 'sing'],
  ['painted', 'paint'],
  ['patched', 'patch'],
  ['stacked', 'stack'],
  ['sorted', 'sort'],
  ['rolled', 'roll'],
  ['waved', 'wave'],
  ['planted', 'plant'],
  ['stirred', 'stir'],
  ['bounced', 'bounce'],
  ['built', 'build'],
  ['carried', 'carry'],
  ['shared', 'share'],
  ['opened', 'open'],
  ['cleaned', 'clean'],
  ['cleared', 'clear'],
  ['moved', 'move'],
  ['stood', 'stand'],
  ['steadied', 'steady'],
  ['lifted', 'lift'],
  ['pulled', 'pull'],
  ['pushed', 'push'],
  ['turned', 'turn'],
  ['perform', 'sing'],
  ['performed', 'sing'],
  ['repair', 'fix'],
  ['repaired', 'fix'],
  ['restore', 'fix'],
  ['restored', 'fix'],
  ['rescue', 'guide'],
  ['rescued', 'guide'],
  ['slide', 'move'],
  ['slid', 'move'],
  ['solve', 'sort'],
  ['solved', 'sort'],
  ['sound', 'tap'],
])

function verbLabel(value = '') {
  const raw = clean(value).replace(/([a-z])([A-Z])/g, '$1 $2').replace(/^(student|they|we|you|now|then)\s+/i, '')
  if (!raw) return ''
  const first = raw.split(/\s+/)[0].toLowerCase()
  if (BLOCKED_VERB_WORDS.has(first)) return ''
  return VERB_ALIASES.get(first) || first
}

function readableStateWord(value = '', replacements = {}) {
  const text = clean(value)
  const normalized = text.toLowerCase().replace(/[^a-z0-9]+/g, '')
  return replacements[normalized]
    || text.replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase()
}

function problemStateWord(value = '') {
  return readableStateWord(value, {
    needswater: 'dry',
    needssoil: 'unplanted',
    notplanted: 'unplanted',
    glowingfaintly: 'dim',
    farfrombase: 'far',
    needinghelp: 'stuck',
    notready: 'not ready',
  })
}

function resultStateWord(value = '') {
  return readableStateWord(value, {
    needswater: 'ready',
    needssoil: 'ready',
    notplanted: 'planted',
    glowingfaintly: 'glowing',
    farfrombase: 'safe',
    needinghelp: 'safe',
  })
}

function actionWordsFromLabels(labels = []) {
  return [...new Set(asArray(labels).map((label) => verbLabel(firstActionWord(label))).filter(Boolean))]
}

function allowedActionsForPlan(storyPlan = {}) {
  return actionWordsFromLabels([
    storyPlan.attempt?.actionLabel,
    storyPlan.attempt?.label,
    storyPlan.climax?.actionKey,
    storyPlan.scene?.actionType,
  ])
}

function allowedActionsForChain(chain = {}) {
  return actionWordsFromLabels([
    ...(chain.attempts || []),
    chain.scene?.actionType,
  ])
}

function addWord(words, label, partOfSpeech, semanticRole, context, extra = {}) {
  let cleanLabel = partOfSpeech === 'place' ? placeLabel(label) : clean(label)
  if (partOfSpeech === 'verb') cleanLabel = verbLabel(cleanLabel)
  if (!cleanLabel) return
  if (partOfSpeech === 'noun' && !isConcreteObjectLabel(cleanLabel)) return
  const word = normalizeWordMetadata({
    id: extra.id || `level3-${context.themeIdentity.contentPackKey || context.themeIdentity.themeFamily || 'story'}-${semanticRole}-${slug(cleanLabel)}`,
    label: cleanLabel,
    partOfSpeech,
    semanticRole,
    allowedRole: semanticRole,
    blankType: semanticRole,
    source: extra.source || context.source || 'storyPlan',
    themeIdentity: context.themeIdentity,
    themeFamily: context.themeIdentity.themeFamily,
    subThemeId: context.themeIdentity.subThemeId,
    themeId: context.themeIdentity.themeId,
    ...extra,
  })
  if (validateLevel3Word(word, { expectedThemeFamily: context.themeIdentity.themeFamily }).ok) words.push(word)
}

function addOptions(words, options, partOfSpeech, semanticRole, context, extra = {}) {
  asArray(options).forEach((option) => {
    addWord(words, labelOf(option), partOfSpeech, semanticRole, context, {
      image: imageOf(option),
      ...extra,
    })
  })
}

function addThemePackWords(words, themePack, context) {
  const beats = themePack?.beats || {}
  addOptions(words, beats.setting, 'place', 'place', context, { source: 'themeContent' })
  addOptions(words, beats.hero, 'noun', 'helper', context, { source: 'themeContent', objectType: 'person' })
  addOptions(words, beats.helper, 'noun', 'helper', context, { source: 'themeContent', objectType: 'person' })
  addOptions(words, beats.endingFeeling, 'feeling', 'feeling', context, { source: 'themeContent' })
  ;['goal', 'attempt'].forEach((beat) => {
    asArray(beats[beat]).forEach((option) => {
      addWord(words, option.objectLabel || option.targetObjectLabel, 'noun', beat === 'goal' ? 'goalObject' : 'problemObject', context, { source: 'themeContent', objectType: option.entityType || 'object' })
      addWord(words, firstActionWord(option.actionLabel || option.label), 'verb', beat === 'goal' ? 'goalVerb' : 'actionVerb', context, { source: 'themeContent', actionType: beat })
    })
  })
}

function addRawThemeObjects(words, themeObjects, context) {
  asArray(themeObjects).forEach((item) => {
    const label = labelOf(item)
    if (!label) return
    addWord(words, label, 'noun', 'themeWord', context, {
      source: 'themeObject',
      objectType: item.type || item.capability || 'object',
      semanticCategories: [item.type, item.capability, ...(item.tags || [])].filter(Boolean),
    })
  })
}

function addProblemChainWords(words, chain, context) {
  if (!chain) return
  const objectCategories = [chain.problemEntityType, chain.problemState, chain.problemObject, chain.scene?.actionType].filter(Boolean)
  const allowedActions = allowedActionsForChain(chain)
  addWord(words, chain.problemObjectLabel || chain.problemObject, 'noun', 'problemObject', context, {
    source: 'problemChain',
    objectType: chain.problemEntityType || 'object',
    objectKey: chain.problemObject,
    semanticCategories: objectCategories,
    allowedActions,
  })
  addWord(words, chain.problemLocation, 'place', 'placeObject', context, { source: 'problemChain', objectType: 'place' })
  addWord(words, chain.goalAction, 'verb', 'goalVerb', context, { source: 'problemChain', actionType: 'goal' })
  addOptions(words, chain.helpers, 'noun', 'helper', context, { source: 'problemChain', objectType: 'person' })
  addOptions(words, chain.attempts?.map(firstActionWord), 'verb', 'actionVerb', context, { source: 'problemChain', actionType: 'attempt' })
  addWord(words, chain.scene?.actionType, 'verb', 'actionVerb', context, { source: 'problemChain', actionType: 'climax' })
}

function addStoryPlanWords(words, storyPlan, context) {
  addWord(words, storyPlan.hero?.label, 'noun', 'helper', context, { source: 'storyPlan', objectType: 'person' })
  addWord(words, storyPlan.helper?.label, 'noun', 'helper', context, { source: 'storyPlan', objectType: 'person' })
  addWord(words, storyPlan.setting?.label, 'place', 'place', context, { source: 'storyPlan', objectType: 'place' })
  addWord(words, storyPlan.problem?.locationLabel || storyPlan.problem?.location, 'place', 'placeObject', context, { source: 'storyPlan', objectType: 'place' })
  addWord(words, storyPlan.goal?.objectLabel, 'noun', 'goalObject', context, { source: 'storyPlan', objectType: 'goalObject' })
  const objectCategories = [storyPlan.problem?.entityType, storyPlan.problem?.state, storyPlan.problem?.objectKey, storyPlan.scene?.actionType].filter(Boolean)
  const allowedActions = allowedActionsForPlan(storyPlan)
  addWord(words, storyPlan.problem?.objectLabel, 'noun', 'problemObject', context, { source: 'storyPlan', objectType: storyPlan.problem?.entityType || 'problemObject', objectKey: storyPlan.problem?.objectKey, semanticCategories: objectCategories, allowedActions })
  addWord(words, storyPlan.attempt?.targetObjectLabel, 'noun', 'actionObject', context, { source: 'storyPlan', objectType: storyPlan.problem?.entityType || 'problemObject', objectKey: storyPlan.problem?.objectKey, semanticCategories: objectCategories, allowedActions })
  addWord(words, storyPlan.climax?.targetObjectLabel, 'noun', 'resultObject', context, { source: 'storyPlan', objectType: storyPlan.problem?.entityType || 'problemObject', objectKey: storyPlan.problem?.objectKey, semanticCategories: objectCategories, allowedActions })
  addWord(words, firstActionWord(storyPlan.goal?.actionLabel || storyPlan.goal?.action), 'verb', 'goalVerb', context, { source: 'storyPlan', actionType: 'goal' })
  addWord(words, firstActionWord(storyPlan.attempt?.actionLabel || storyPlan.attempt?.label), 'verb', 'actionVerb', context, { source: 'storyPlan', actionType: 'attempt' })
  addWord(words, storyPlan.climax?.actionKey, 'verb', 'actionVerb', context, { source: 'storyPlan', actionType: 'climax' })
  addWord(words, problemStateWord(storyPlan.problem?.state), 'adjective', 'problemWord', context, { source: 'storyPlan', adjectiveType: 'object' })
  addWord(words, resultStateWord(storyPlan.scene?.stateEnd), 'adjective', 'resultWord', context, { source: 'storyPlan', adjectiveType: 'result' })
  addWord(words, storyPlan.ending?.feeling, 'feeling', 'feeling', context, { source: 'storyPlan' })
}

function addGeneratedPlaceWords(words, { storyPlan, chain, themePack, context }) {
  const basePlaces = [
    storyPlan.setting?.label,
    storyPlan.problem?.locationLabel || storyPlan.problem?.location,
    chain?.problemLocation,
    ...(themePack?.beats?.setting || []).map(labelOf),
  ].map(placeLabel).filter(Boolean)

  const uniqueBases = [...new Set(basePlaces.map((place) => place.toLowerCase()))]
    .map((lower) => basePlaces.find((place) => place.toLowerCase() === lower))

  uniqueBases.forEach((place) => {
    addWord(words, place, 'place', 'place', context, { source: 'themePlace', objectType: 'place', image: imageForPlace(place) })
    addWord(words, place, 'place', 'placeObject', context, { source: 'themePlace', objectType: 'place', image: imageForPlace(place) })
  })

  themePlaceChoices(context.themeIdentity).forEach(([place, image]) => {
    addWord(words, place, 'place', 'place', context, { source: 'themePlaceChoice', objectType: 'place', image })
    addWord(words, place, 'place', 'placeObject', context, { source: 'themePlaceChoice', objectType: 'place', image })
  })
}

function themePlaceChoices(themeIdentity = {}) {
  const keys = [
    themeIdentity.contentPackKey,
    themeIdentity.subThemeId,
    themeIdentity.themeId,
    themeIdentity.themeFamily,
  ].filter(Boolean).map((key) => clean(key).replace(/[^a-z0-9]+/gi, '').toLowerCase())

  for (const key of keys) {
    if (THEME_PLACE_CHOICES[key]) return THEME_PLACE_CHOICES[key]
  }
  return []
}

function imageForPlace(label = '') {
  const text = clean(label).toLowerCase()
  const rules = [
    [/seal/, '🦭'],
    [/shore|ice|icy|frozen|glacier/, '🧊'],
    [/camp|tent/, '⛺'],
    [/station|signal|radio/, '📡'],
    [/plain|snow|arctic/, '❄️'],
    [/cabin|house|home/, '🏠'],
    [/pond|rink|skate/, '⛸️'],
    [/hill|sled/, '🛷'],
    [/castle|palace|gate/, '🏰'],
    [/reef|coral/, '🪸'],
    [/beach|sand/, '🏖️'],
    [/pool|wave|ocean|sea/, '🌊'],
    [/dock|boat|ship/, '⛵'],
    [/forest|pine|grove|tree/, '🌲'],
    [/meadow|flower|garden/, '🌼'],
    [/bridge/, '🌉'],
    [/rocket/, '🚀'],
    [/moon/, '🌕'],
    [/station|satellite/, '🛰️'],
    [/planet|space/, '🪐'],
    [/city/, '🏙️'],
    [/crosswalk/, '🚸'],
    [/library|book/, '📚'],
    [/playground/, '🛝'],
  ]
  return rules.find(([pattern]) => pattern.test(text))?.[1] || '📍'
}

function uniqueWords(words) {
  const seen = new Set()
  return words.filter((word) => {
    const key = `${word.partOfSpeech}:${word.semanticRole}:${word.label.toLowerCase()}`
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}

function ensureMinimums(words, context) {
  DEFAULT_ACTIONS.forEach((action) => addWord(words, action, 'verb', 'actionVerb', context, { source: 'partOfSpeechSupport', actionType: action, supportOnly: true }))
  DEFAULT_ADJECTIVES.forEach((adjective) => addWord(words, adjective, 'adjective', 'characterAdjective', context, { source: 'partOfSpeechSupport' }))
  DEFAULT_SETTING_ADJECTIVES.forEach((adjective) => addWord(words, adjective, 'adjective', 'settingAdjective', context, { source: 'partOfSpeechSupport' }))
  DEFAULT_PLAN_ADJECTIVES.forEach((adjective) => addWord(words, adjective, 'adjective', 'planAdjective', context, { source: 'partOfSpeechSupport' }))
  DEFAULT_PROBLEM_ADJECTIVES.forEach((adjective) => addWord(words, adjective, 'adjective', 'problemWord', context, { source: 'partOfSpeechSupport', supportOnly: true }))
  DEFAULT_RESULT_ADJECTIVES.forEach((adjective) => addWord(words, adjective, 'adjective', 'resultWord', context, { source: 'partOfSpeechSupport', supportOnly: true }))
  DEFAULT_FEELINGS.forEach((feeling) => addWord(words, feeling, 'feeling', 'feeling', context, { source: 'partOfSpeechSupport' }))
}

export function resolveLevel3StoryPlan(storyPlanOrState = {}, options = {}) {
  if (storyPlanOrState.themeIdentity && storyPlanOrState.problem && storyPlanOrState.goal) return storyPlanOrState
  return buildStoryPlan(storyPlanOrState, options)
}

export function buildLevel3WordBank(storyPlanOrState = {}, options = {}) {
  const storyPlan = resolveLevel3StoryPlan(storyPlanOrState, options)
  const themeIdentity = storyPlan.themeIdentity || resolveThemeIdentity(options.theme || storyPlan.theme || {})
  const context = { themeIdentity, source: options.source }
  const words = []
  const themePack = buildThemePackFromLibrary({ id: themeIdentity.contentPackKey || themeIdentity.themeId, label: options.theme?.label || themeIdentity.themeId })
  const themeObjects = getThemeLibraryObjects(themeIdentity.contentPackKey || themeIdentity.themeId)
  const chain = storyPlan.meta?.chain || findProblemChain({ themeIdentity, goal: storyPlan.goal, problem: storyPlan.problem })

  addStoryPlanWords(words, storyPlan, context)
  addProblemChainWords(words, chain, context)
  addThemePackWords(words, themePack, context)
  addGeneratedPlaceWords(words, { storyPlan, chain, themePack, context })
  addRawThemeObjects(words, themeObjects, context)
  ensureMinimums(words, context)

  const all = uniqueWords(words)
  const grouped = groupWordsByPartOfSpeech(all)
  return {
    themeIdentity,
    storyPlan,
    chain,
    all,
    grouped,
    nouns: grouped.nouns,
    verbs: grouped.verbs,
    adjectives: grouped.adjectives,
    feelings: grouped.feelings,
    places: grouped.places,
    forBlank(blank, validationContext = {}) {
      const expectedPartOfSpeech = partOfSpeechForRole(blank.semanticRole || blank.allowedRole || blank.blankType)
      const source = expectedPartOfSpeech === 'place' ? grouped.places : grouped[`${expectedPartOfSpeech}s`] || all
      return filterCompatibleWords(source, blank, { ...validationContext, expectedThemeFamily: themeIdentity.themeFamily })
    },
  }
}

export function wordBankForBlank(wordBank, blank, validationContext = {}) {
  if (wordBank?.forBlank) return wordBank.forBlank(blank, validationContext)
  return filterCompatibleWords(wordBank?.all || wordBank || [], blank, validationContext)
}

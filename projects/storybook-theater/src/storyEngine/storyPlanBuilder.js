import { resolveThemeIdentity } from './themeIdentity.js'
import { findProblemChain } from './problemChainRegistry.js'
import { normalizeStoryObjectEntity, objectKeyFromLabel } from './objectNormalizer.js'
import { normalizeGoalPhrase } from './storyEntityNormalizer.js'
import { repairLocation } from './locationRules.js'
import { entityTypeFor, isLivingEntity } from './entityTypeRules.js'
import { resolveHeroEntity } from './heroEntityRules.js'
import { buildChainFromProblemOption, buildProblemChoiceFromChain, validateProblemChoice } from './problemChoiceBuilder.js'
import { repairStoryPlanForRenderability } from './renderabilityGate.js'
import { buildSpriteRigPack } from './spriteRigPack.js'
import { repairStudentVisibleText } from './storyContextReplacementRules.js'
import { buildBlueprintStoryFromPlan } from './storyBlueprintRenderer.js'
import { buildStoryPodPlan, hasStoryPodSelection } from './storyPodEngine.js'

function clean(value = '') {
  return String(value || '').replace(/\s+/g, ' ').trim()
}

const STORY_VARIANT_FEELINGS = [
  'happy', 'bright', 'silly', 'cozy', 'brave', 'kind', 'sunny', 'twinkly',
  'bouncy', 'gentle', 'sparkly', 'cheerful', 'giggly', 'proud', 'friendly',
  'snuggly', 'wiggly', 'glowy', 'zippy', 'sweet', 'playful', 'shiny',
  'merry', 'warm',
]
const STORY_VARIANT_COLORS = [
  'red', 'blue', 'yellow', 'green', 'pink', 'gold', 'silver', 'rainbow',
  'moon', 'sunny', 'snowy', 'ocean', 'purple', 'orange', 'teal', 'lime',
  'peach', 'coral', 'sky', 'mint', 'rose', 'berry', 'lemon', 'violet',
]
const STORY_VARIANT_TOKENS = [
  'star', 'bubble', 'drum', 'ribbon', 'rocket', 'button', 'lantern', 'leaf',
  'cookie', 'shell', 'flag', 'bell', 'cloud', 'flower', 'paint', 'parade',
  'rainbow', 'crown', 'balloon', 'moon', 'sun', 'cupcake', 'wagon', 'boat',
  'train', 'nest', 'seed', 'puddle', 'snowball', 'kite', 'wand', 'door',
  'bridge', 'hat', 'boot', 'whistle', 'pocket', 'block', 'slide', 'garden',
  'pillow', 'gem', 'sticker', 'sparkle', 'feather', 'ladder', 'basket',
  'drumstick',
]
const STORY_VARIANT_STARTS = [
  'tiny tap', 'soft clap', 'big wave', 'little hop', 'gentle hum',
  'wiggle dance', 'painty dot', 'bubble pop', 'star blink', 'happy spin',
  'cozy hug', 'rainbow swish', 'moon bounce', 'leaf slide', 'drum beat',
  'flag wave', 'bell ring', 'rocket zoom', 'flower bloom', 'button push',
  'lantern glow', 'cookie nibble', 'shell song', 'cloud puff', 'snowy stomp',
  'sunshine smile', 'puddle splash', 'kite tug', 'wagon roll', 'boat bob',
  'train toot', 'nest pat', 'seed pat', 'wand twirl', 'bridge step',
  'hat tip', 'boot stomp', 'whistle tweet', 'block stack', 'slide whoosh',
  'garden clap', 'gem shine', 'sticker pat', 'feather float',
  'ladder climb', 'basket swing', 'drumstick tap', 'paint brush',
]
const STORY_VARIANT_CAPACITY = (
  STORY_VARIANT_FEELINGS.length
  * STORY_VARIANT_COLORS.length
  * STORY_VARIANT_TOKENS.length
  * STORY_VARIANT_STARTS.length
)
let storyVariantCursor = Math.floor(Math.random() * STORY_VARIANT_CAPACITY)

function pickStoryVariant() {
  const index = storyVariantCursor % STORY_VARIANT_CAPACITY
  storyVariantCursor += 1
  const startIndex = index % STORY_VARIANT_STARTS.length
  const tokenIndex = Math.floor(index / STORY_VARIANT_STARTS.length) % STORY_VARIANT_TOKENS.length
  const colorIndex = Math.floor(index / (STORY_VARIANT_STARTS.length * STORY_VARIANT_TOKENS.length)) % STORY_VARIANT_COLORS.length
  const feelingIndex = Math.floor(index / (STORY_VARIANT_STARTS.length * STORY_VARIANT_TOKENS.length * STORY_VARIANT_COLORS.length)) % STORY_VARIANT_FEELINGS.length
  return {
    feeling: STORY_VARIANT_FEELINGS[feelingIndex],
    color: STORY_VARIANT_COLORS[colorIndex],
    token: STORY_VARIANT_TOKENS[tokenIndex],
    start: STORY_VARIANT_STARTS[startIndex],
  }
}

function escapeRegExp(value = '') {
  return String(value || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function preschoolFeeling(value = 'proud') {
  const raw = clean(value || 'proud').toLowerCase()
  const feelingMap = {
    leafy: 'happy',
    starry: 'happy',
    royal: 'proud',
    splashy: 'happy',
    teamy: 'proud',
    musical: 'happy',
    yummy: 'happy',
    hoppy: 'happy',
    springy: 'happy',
    colorful: 'happy',
    adventurous: 'brave',
    magical: 'proud',
    bright: 'happy',
    glowy: 'happy',
    warm: 'happy',
    cozy: 'calm',
    playful: 'happy',
    silly: 'happy',
    helpful: 'kind',
    careful: 'proud',
  }
  const feeling = feelingMap[raw] || clean(value || 'proud')
  if (!feeling || /^ready$/i.test(feeling)) return 'proud'
  return feeling
}

function stripArticle(value = '') {
  return clean(value).replace(/^(?:the|a|an)\s+/i, '')
}

function textMentions(value = '', phrase = '') {
  const haystack = clean(value).toLowerCase().replace(/[^a-z0-9]+/g, ' ')
  const needle = clean(phrase).toLowerCase().replace(/[^a-z0-9]+/g, ' ')
  return Boolean(needle && haystack.includes(needle))
}

function withArticle(value = '') {
  const text = stripArticle(value)
  if (!text) return ''
  return /^[aeiou]/i.test(text) ? `an ${text}` : `a ${text}`
}

function helperSubject(value = '') {
  const text = stripArticle(value)
  if (!text) return 'A story helper'
  if (/^[A-Z]/.test(text) && /\s/.test(text)) return text
  return withArticle(text).replace(/^./, (char) => char.toUpperCase())
}

function preschoolHeroLabel(value = '') {
  const label = stripArticle(value || 'story helper')
  const replacements = [
    [/\bmarine biologist\b/i, 'ocean explorer'],
    [/\bpaleontologist\b/i, 'fossil digger'],
    [/\bvolcanologist\b/i, 'lava explorer'],
    [/\bmeteorologist\b/i, 'weather watcher'],
    [/\bocean helper\b/i, 'ocean explorer'],
    [/\blava helper\b/i, 'lava explorer'],
    [/\bweather helper\b/i, 'weather watcher'],
    [/\bscientist\b/i, 'lab explorer'],
    [/\bhelper mission\b/i, 'rescue mission'],
    [/\b([a-z][a-z -]*?) friend\b/i, '$1 explorer'],
    [/\b([a-z][a-z -]*?) guide\b/i, '$1 explorer'],
    [/\b([a-z][a-z -]*?) helper\b/i, '$1 explorer'],
  ]
  const match = replacements.find(([pattern]) => pattern.test(label))
  return match ? label.replace(match[0], match[1]) : label
}

function helperActionSubject(value = '') {
  const original = clean(value)
  const text = stripArticle(original)
  if (!text) return 'the helper'
  if (/^[A-Z][a-z]+\s+the\s+/i.test(original)) return original
  return `the ${text}`
}

function backgroundForTheme(identity = {}, settingLabel = '') {
  const text = `${settingLabel} ${identity.themeId} ${identity.subThemeId}`.toLowerCase()
  if (/\brescue trail\b/.test(text)) return 'rescueTrail'
  if (/\bambulance bay|ambulance shelf\b/.test(text)) return 'ambulanceBay'
  if (/\brescue base|radio desk|first aid station\b/.test(text)) return 'rescueBase'
  if (/\bchristmas market\b/.test(text)) return 'christmasMarket'
  if (/\bholiday market\b/.test(text)) return 'holidayMarket'
  if (/\bgift table\b/.test(text)) return 'giftTableRoom'
  if (/\barmory\b/.test(text)) return 'castleArmory'
  if (/\bcastle gate\b/.test(text)) return 'castleGate'
  if (/\btreehouse garden\b/.test(text)) return 'treehouseGarden'
  if (/\btreehouse\b/.test(text)) return 'treehouse'
  if (/\bmagic forest|grove|old leaves\b/.test(text)) return 'magicForestGrove'
  if (/\bforest path\b/.test(text)) return 'forestPath'
  if (/\bsnowy hill|sled|snow yard|winter\b/.test(text)) return 'snowHill'
  if (/\bcloudy sky|weather station|rainy sidewalk|rainbow corner\b/.test(text)) return identity.themeFamily === 'snow' ? 'snowHill' : 'cityStreet'
  if (identity.themeFamily === 'castle') return 'castleGate'
  if (identity.subThemeId === 'basketball') return 'basketballCourt'
  if (identity.themeId === 'snow' || identity.themeFamily === 'snow') return 'snowHill'
  if (identity.themeId === 'weather' || identity.themeFamily === 'weather') return 'cityStreet'
  if (identity.themeId === 'christmas') return 'christmasMarket'
  if (identity.themeId === 'holiday' || identity.subThemeId === 'holidayGeneric') return 'holidayMarket'
  if (identity.themeId === 'easter') return 'easterGarden'
  if (identity.themeId === 'rescueMission' || identity.subThemeId === 'rescueMission') return 'rescueBase'
  if (identity.themeFamily === 'villain') return 'villainControlRoom'
  if (identity.themeFamily === 'music') return identity.subThemeId === 'dance' ? 'danceFloor' : 'musicStage'
  if (identity.themeFamily === 'toy') return identity.subThemeId === 'toyStore' ? 'toyStoreAisle' : 'toyShelf'
  if (identity.themeFamily === 'community') return 'cityStreet'
  if (identity.themeId === 'magicForest' || identity.subThemeId === 'magicForest') return 'magicForestGrove'
  if (identity.themeFamily === 'forest' || identity.themeId === 'forest') return 'forestPath'
  return 'cityStreet'
}

function defaultSettingForTheme(identity = {}) {
  const key = identity.themeId || identity.subThemeId || identity.themeFamily || ''
  const settings = {
    rescueMission: 'rescue base',
    holiday: 'holiday market',
    holidayGeneric: 'holiday market',
    christmas: 'Christmas market',
    easter: 'spring garden',
    cityStreet: 'crosswalk',
    police: 'police station',
    fireStation: 'fire station',
    castle: 'castle gate',
    knight: 'castle gate',
    basketball: 'basketball court',
    soccer: 'sports field',
    sports: 'sports field',
    villain: 'control room',
    toy: 'playroom',
    toyStore: 'toy store aisle',
    music: 'music stage',
    dance: 'dance floor',
    community: 'community center',
  }
  return settings[key] || settings[identity.subThemeId] || settings[identity.themeFamily] || 'community center'
}

function costumeForHero(heroLabel = '', identity = {}) {
  const text = `${heroLabel} ${identity.themeFamily}`.toLowerCase()
  if (/\bknight|castle|guard|royal\b/.test(text)) return 'castleCrown'
  if (/\bcoach|referee|team|basketball|sports\b/.test(text)) return 'sportsJersey'
  if (/\bspy|mastermind|villain|lair\b/.test(text)) return 'spyCoat'
  if (/\bmusic|singer|dance|stage\b/.test(text)) return 'musicJacket'
  if (/\btoy|shop|maker\b/.test(text)) return 'partyHat'
  return 'explorerHat'
}

function costumeForHelper(helperLabel = '', identity = {}) {
  const text = `${helperLabel} ${identity.subThemeId} ${identity.themeFamily}`.toLowerCase()
  if (/\bastronaut|space|pilot|mission\b/.test(text)) return 'spaceSuit'
  if (/\bcrossing guard|police|officer|dispatcher|safety\b/.test(text)) return 'policeBadge'
  if (/\bfirefighter|fire captain|fire station\b/.test(text)) return 'fireHelmet'
  if (/\bknight|guard|wizard|royal\b/.test(text)) return 'castleCrown'
  if (/\bcoach|referee|basketball|sports\b/.test(text)) return 'sportsJersey'
  if (/\bdoctor|nurse|paramedic|medical|hospital|first aid\b/.test(text)) return 'doctor'
  if (/\bscientist|lab|engineer|robot|tech|mechanic|builder|inventor\b/.test(text)) return 'scientist'
  if (/\bfarmer|gardener|zookeeper|animal|pet|bird|bug\b/.test(text)) return 'farmer'
  if (/\bpirate|ship|sailor\b/.test(text)) return 'pirate'
  if (/\bcaptain|conductor\b/.test(text)) return 'captain'
  if (/\branger|guide|explorer|mapper|scout|watch|keeper\b/.test(text)) return 'explorer'
  return 'schoolBackpack'
}

const THEME_HELPER_FALLBACKS = {
  airplane: 'pilot',
  airport: 'pilot',
  alienPlanet: 'astronaut helper',
  arcade: 'game coach',
  arctic: 'polar guide',
  basketball: 'coach',
  birthday: 'birthday host',
  boat: 'boat captain',
  bugWorld: 'bug guide',
  candy: 'candy maker',
  car: 'mechanic',
  castle: 'castle guard',
  castleGarden: 'royal gardener',
  cave: 'cave guide',
  christmas: 'gift wrapper',
  circus: 'ringmaster',
  city: 'crossing guard',
  cityStreet: 'crossing guard',
  cloudCity: 'cloud scout',
  construction: 'builder',
  cyberWorld: 'tech guide',
  dance: 'dance instructor',
  desert: 'desert guide',
  dinosaur: 'dino ranger',
  dragon: 'dragon guide',
  dream: 'dream guide',
  easter: 'egg hunt guide',
  fairy: 'garden fairy',
  farm: 'farmer',
  fireStation: 'firefighter',
  forest: 'park ranger',
  future: 'robot engineer',
  futureCity: 'robot engineer',
  garden: 'gardener',
  halloween: 'costume helper',
  hiddenVillage: 'village guide',
  holiday: 'gift helper',
  holidayGeneric: 'gift helper',
  hospital: 'paramedic',
  iceKingdom: 'snow guide',
  iceWorld: 'snow guide',
  icecream: 'ice cream maker',
  island: 'island guide',
  jungle: 'jungle scout',
  knight: 'brave knight',
  lab: 'scientist',
  lavaLand: 'safety ranger',
  library: 'librarian',
  magic: 'wise wizard',
  magicForest: 'park ranger',
  magicSchool: 'magic teacher',
  mountain: 'mountain scout',
  museum: 'museum guide',
  music: 'band director',
  night: 'night watch',
  ocean: 'sea explorer',
  park: 'park ranger',
  party: 'party planner',
  petWorld: 'animal caretaker',
  pirate: 'ship captain',
  pizza: 'pizza chef',
  police: 'police officer',
  rainbow: 'color guide',
  rescueMission: 'rescue worker',
  robot: 'robot engineer',
  robotFactory: 'robot engineer',
  school: 'classroom teacher',
  shadow: 'lantern keeper',
  sky: 'sky guide',
  snow: 'snow guide',
  soccer: 'coach',
  space: 'astronaut helper',
  spaceBattle: 'mission captain',
  spaceSchool: 'space teacher',
  sports: 'coach',
  sun: 'park guide',
  superhero: 'safety captain',
  timeTravel: 'time guide',
  toy: 'toy maker',
  toyStore: 'shop clerk',
  train: 'conductor',
  trainStation: 'conductor',
  treasureHunt: 'treasure mapper',
  underSeaCastle: 'sea knight',
  underwaterCity: 'sea explorer',
  videoGame: 'game coach',
  villain: 'spy',
  volcano: 'safety ranger',
  weather: 'weather watcher',
  wizardTower: 'wise wizard',
  zoo: 'zookeeper',
}

const FAMILY_HELPER_FALLBACKS = {
  adventure: 'adventure guide',
  castle: 'castle guard',
  community: 'crossing guard',
  food: 'chef',
  forest: 'park ranger',
  future: 'robot engineer',
  music: 'band director',
  ocean: 'sea explorer',
  party: 'party planner',
  pirate: 'ship captain',
  science: 'scientist',
  snow: 'snow guide',
  space: 'astronaut helper',
  sports: 'coach',
  toy: 'toy maker',
  villain: 'spy',
  volcano: 'safety ranger',
}

function preferredHelperForTheme(identity = {}) {
  return THEME_HELPER_FALLBACKS[identity.subThemeId]
    || THEME_HELPER_FALLBACKS[identity.themeId]
    || FAMILY_HELPER_FALLBACKS[identity.themeFamily]
    || 'classroom teacher'
}

const THEME_HERO_FALLBACKS = {
  cave: 'cave explorer',
  knight: 'brave knight',
  magic: 'spell maker',
  magicSchool: 'spell learner',
  ocean: 'reef explorer',
  school: 'classroom teacher',
  space: 'rocket pilot',
  toy: 'toy builder',
  toyStore: 'toy builder',
  treasureHunt: 'treasure hunter',
}

const FAMILY_HERO_FALLBACKS = {
  adventure: 'little explorer',
  castle: 'brave knight',
  community: 'town worker',
  food: 'little chef',
  forest: 'forest explorer',
  future: 'inventor',
  music: 'song leader',
  ocean: 'reef explorer',
  party: 'party planner',
  pirate: 'ship captain',
  science: 'lab explorer',
  snow: 'snow explorer',
  space: 'rocket pilot',
  sports: 'team captain',
  toy: 'toy builder',
  villain: 'spy',
  volcano: 'lava explorer',
}

const DISTINCT_HELPER_FALLBACKS = {
  cave: 'cave guide',
  knight: 'castle guard',
  magic: 'sparkle coach',
  magicSchool: 'wand coach',
  ocean: 'sea guide',
  school: 'classroom teacher',
  space: 'mission guide',
  toy: 'toy shop helper',
  toyStore: 'shop clerk',
  treasureHunt: 'treasure mapper',
}

function choiceLabel(value = '') {
  return stripArticle(typeof value === 'object' ? value?.label : value)
}

function defaultHeroForTheme(identity = {}) {
  return THEME_HERO_FALLBACKS[identity.subThemeId]
    || THEME_HERO_FALLBACKS[identity.themeId]
    || FAMILY_HERO_FALLBACKS[identity.themeFamily]
    || 'story explorer'
}

function normalizeRoleForCompare(value = '') {
  return stripArticle(value)
    .toLowerCase()
    .replace(/\b(?:brave|wise|little|kind|story|helper|guide|coach|captain)\b/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

function helperMatchesHero(helper = '', hero = '') {
  const helperText = normalizeRoleForCompare(helper)
  const heroText = normalizeRoleForCompare(hero)
  if (!helperText || !heroText) return false
  return helperText === heroText
}

function distinctHelperForTheme(context = {}) {
  const identity = context.themeIdentity || {}
  const heroLabel = context.heroLabel || ''
  const candidates = [
    ...(context.allowedHelpers || []),
    context.fallbackHelper,
    contextualHelperForTheme(context),
    DISTINCT_HELPER_FALLBACKS[identity.subThemeId],
    DISTINCT_HELPER_FALLBACKS[identity.themeId],
    DISTINCT_HELPER_FALLBACKS[identity.themeFamily],
    preferredHelperForTheme(identity),
    'classroom teacher',
  ].map(stripArticle).filter(Boolean)
  return candidates.find((candidate) => !helperMatchesHero(candidate, heroLabel)) || 'classroom teacher'
}

function isEducationTheme(identity = {}) {
  return /^(?:school|library|spaceSchool|magicSchool)$/i.test(identity.themeId || '')
    || /^(?:school|library|spaceSchool|magicSchool)$/i.test(identity.subThemeId || '')
    || identity.themeFamily === 'school'
}

function isTeacherLikeHelper(label = '') {
  return /\bteacher\b/i.test(stripArticle(label))
}

function helperLooksOffTheme(label = '', identity = {}) {
  const text = stripArticle(label).toLowerCase()
  const themeText = `${identity.themeId || ''} ${identity.subThemeId || ''} ${identity.themeFamily || ''}`.toLowerCase()
  if (!text) return false
  if (isEducationTheme(identity)) {
    return /\b(?:castle guard|crossing guard|rescue dog|firefighter|coach|gift wrapper|park ranger)\b/.test(text)
  }
  if (!/\b(?:castle|knight|dragon|magic|wizard)\b/.test(themeText) && /\b(?:castle guard|royal scout|wise wizard)\b/.test(text)) return true
  if (!/\b(?:forest|magicforest|park|garden)\b/.test(themeText) && /\bpark ranger\b/.test(text)) return true
  if (!/\b(?:city|street|police|community)\b/.test(themeText) && /\bcrossing guard\b/.test(text)) return true
  if (!/\b(?:fire|rescue|hospital|medical)\b/.test(themeText) && /\b(?:firefighter|rescue dog|paramedic)\b/.test(text)) return true
  return false
}

function contextualHelperForTheme(context = {}) {
  const identity = context.themeIdentity || {}
  const text = `${context.goalObjectKey || ''} ${context.problemObjectKey || ''} ${context.problemObjectLabel || ''} ${identity.themeId || ''} ${identity.subThemeId || ''} ${identity.themeFamily || ''}`.toLowerCase()
  if (/\bcrosswalk|traffic|citystreet|police\b/.test(text)) return identity.subThemeId === 'police' ? 'police officer' : 'crossing guard'
  if (/\bfirestation|fire station|firefighter|fire\b/.test(text)) return 'firefighter'
  if (/\brescue\b/.test(text)) return 'rescue dog'
  if (/\bcastle|knight|shield|gate\b/.test(text)) return 'castle guard'
  if (/\bbasketball|sports|soccer|team|ball\b/.test(text)) return 'coach'
  if (/\bforest|magicforest|river|tree|seed|path\b/.test(text)) return 'park ranger'
  if (/\bchristmas|gift|holiday|market\b/.test(text)) return 'gift wrapper'
  if (/\beaster|egg|basket\b/.test(text)) return 'basket maker'
  if (/\bdance\b/.test(text)) return 'dance instructor'
  if (/\bmusic|band|stage|speaker\b/.test(text)) return 'band director'
  if (/\btoy|playroom|store\b/.test(text)) return 'toy shop helper'
  if (/\bvillain|lair|secret|control\b/.test(text)) return 'spy'
  if (/\bschool|library|book\b/.test(text)) return isEducationTheme(identity) ? preferredHelperForTheme(identity) : 'librarian'
  if (/\bhospital|medical|ambulance|first aid\b/.test(text)) return 'paramedic'
  if (/\bconstruction|bridge|build\b/.test(text)) return 'builder'
  return preferredHelperForTheme(identity)
}

function isGenericHelperLabel(label = '') {
  const text = stripArticle(label)
  return /^(?:friend|helper|city helper|community helper|story helper|story guide|friendly helper|idea helper|careful guide|camp helper)$/i.test(text)
    || /\b(?:world|town|land|factory|lab|school|game|city|field|court|corner)\s+(?:builder|coach|maker|guide|helper|artist|captain)$/i.test(text)
    || /^[a-z]+\s+the\s+(?:careful|clever|kind|brave|helpful|friendly|patient)$/i.test(text)
}

export function repairHelperLabel(helper = '', context = {}) {
  const label = stripArticle(typeof helper === 'object' ? helper.label : helper)
  const text = `${label} ${context.goalObjectKey || ''} ${context.problemObjectKey || ''} ${context.themeIdentity?.subThemeId || ''} ${context.themeIdentity?.themeFamily || ''}`.toLowerCase()
  const meaningfulAllowedHelpers = (context.allowedHelpers || []).filter((allowed) => {
    const allowedLabel = stripArticle(allowed)
    return allowedLabel
      && !isGenericHelperLabel(allowedLabel)
      && !/^(?:story guide|friendly helper|idea helper|careful guide)$/i.test(allowedLabel)
  })
  if (helperMatchesHero(label, context.heroLabel || '') && isGenericHelperLabel(label)) {
    return distinctHelperForTheme(context)
  }
  if (isTeacherLikeHelper(label) && !isEducationTheme(context.themeIdentity || {})) {
    return contextualHelperForTheme(context)
  }
  if (isGenericHelperLabel(label)) {
    const themedHelper = contextualHelperForTheme(context)
    if (themedHelper && !isGenericHelperLabel(themedHelper)) return themedHelper
    const anchor = stripArticle(context.problemObjectLabel || '').toLowerCase()
    if (anchor && !/^clue card$/i.test(anchor)) return `${anchor} helper`
    const theme = stripArticle(context.themeIdentity?.subThemeId || context.themeIdentity?.themeFamily || '').toLowerCase()
    if (theme) return preferredHelperForTheme(context.themeIdentity || {})
    return contextualHelperForTheme(context)
  }
  if (meaningfulAllowedHelpers.length && !helperAllowedForChain(label, meaningfulAllowedHelpers)) {
    if (
      label
      && !helperLooksOffTheme(label, context.themeIdentity || {})
      && !(isTeacherLikeHelper(label) && !isEducationTheme(context.themeIdentity || {}))
    ) {
      return label
    }
    const fallbackChoice = helperAllowedForChain(context.fallbackHelper || '', meaningfulAllowedHelpers)
      ? context.fallbackHelper
      : meaningfulAllowedHelpers[0]
    const fallback = stripArticle(fallbackChoice || meaningfulAllowedHelpers[0])
    if (helperMatchesHero(fallback, context.heroLabel || '')) return distinctHelperForTheme(context)
    return isGenericHelperLabel(fallback)
      || helperLooksOffTheme(fallback, context.themeIdentity || {})
      || (isTeacherLikeHelper(fallback) && !isEducationTheme(context.themeIdentity || {}))
      ? contextualHelperForTheme(context)
      : fallback
  }
  if (/\bcity helper|community helper|helper\b/.test(text) && /\bcrosswalk|citystreet|police\b/.test(text)) {
    return context.themeIdentity?.subThemeId === 'police' ? 'police officer' : 'crossing guard'
  }
  if (/^helper$/i.test(label) && context.themeIdentity?.subThemeId === 'fireStation') return 'firefighter'
  if (/^helper$/i.test(label) && context.themeIdentity?.themeFamily === 'castle') return 'castle guard'
  if (/^helper$/i.test(label) && context.themeIdentity?.subThemeId === 'basketball') return 'coach'
  const fallback = stripArticle(context.fallbackHelper || '')
  const fallbackNeedsRepair = isGenericHelperLabel(fallback) || (isTeacherLikeHelper(fallback) && !isEducationTheme(context.themeIdentity || {}))
  const repaired = label || (fallbackNeedsRepair ? contextualHelperForTheme(context) : fallback) || contextualHelperForTheme(context)
  return helperMatchesHero(repaired, context.heroLabel || '') ? distinctHelperForTheme(context) : repaired
}

function sentenceWithStudent(template = '', studentName = 'Student') {
  return clean(template.replace(/\bStudent\b/g, studentName))
}

function climaxSentenceFromSelection(label = '', fallback = '', studentName = 'Student') {
  const text = sentenceWithStudent(label || fallback, studentName).replace(/\.$/, '')
  if (!text) return ''
  return /^at last\b/i.test(text) ? `${text}.` : `At last, ${text}.`
}

function solutionSentenceFromSelection(label = '', fallback = '', studentName = 'Student') {
  const text = sentenceWithStudent(label || fallback, studentName).replace(/\.$/, '')
  if (!text) return ''
  return /^(now|the|everyone|they|student|because)\b/i.test(text) ? `${text}.` : `Now ${text}.`
}

function stateEndFromSelectedResult(label = '') {
  const text = clean(label).toLowerCase()
  if (!text) return ''
  if (/\b(?:glows?|shines?|bright|lit|light|lights|sparkly|on)\b/.test(text)) return 'bright'
  if (/\b(?:opens?|open|clear|clears|wide|unlocked)\b/.test(text)) return 'open'
  if (/\b(?:free|frees|loose|moving|moves|moved|slides?|out)\b/.test(text)) return 'free'
  if (/\bsafe\b/.test(text)) return 'safe'
  if (/\b(?:steady|steadies|stands?|standing|balanced|strong|still|firm)\b/.test(text)) return 'steady'
  if (/\b(?:clean|cleans|tidy|neat|washed|wiped|fresh|dry)\b/.test(text)) return 'clean'
  if (/\b(?:sounds?|sings?|singing|loud|music|humming|ringing|playing)\b/.test(text)) return 'ready'
  if (/\b(?:full|filled|bouncy|pumped|round|plump)\b/.test(text)) return 'full'
  if (/\b(?:sorted|matched|simple|lined|counted)\b/.test(text)) return 'sorted'
  if (/\b(?:finished|complete|done|built|painted|drawn)\b/.test(text)) return 'finished'
  if (/\b(?:fixed|works?|working|whole|patched|smooth|tight)\b/.test(text)) return 'fixed'
  return ''
}

function normalizeActionCasing(value = '') {
  return clean(value)
    .replace(/\b(could|to|before|after)\s+([A-Z][A-Za-z]+(?:\s+[A-Z][A-Za-z]+)+)/g, (_, lead, phrase) => `${lead} ${phrase.toLowerCase()}`)
    .replace(/^([A-Z][A-Za-z]+(?:\s+[A-Z][A-Za-z]+)+)$/g, (phrase) => phrase.toLowerCase())
}

function storyActionPhrase(value = '', studentName = 'Student', fallback = 'finish the fun') {
  const repaired = repairStudentVisibleText(value || fallback)
  return normalizeActionCasing(repaired)
    .replace(new RegExp(`^${studentName}\\s+wants\\s+to\\s+`, 'i'), '')
    .replace(/^student\s+wants\s+to\s+/i, '')
    .replace(/^wants\s+to\s+/i, '')
    .replace(/\.$/, '')
    || fallback
}

function friendlyThemeGoal(identity = {}, objectLabel = '') {
  const themeText = `${identity.themeId || ''} ${identity.subThemeId || ''} ${identity.themeFamily || ''}`.toLowerCase()
  const objectText = `${objectLabel || ''}`.toLowerCase()
  const match = (pattern) => pattern.test(themeText)
  if (match(/\bspace|rocket|planet|alien\b/)) return 'start the rocket fun'
  if (match(/\bcastle|knight|dragon|royal\b/)) return 'start the castle parade'
  if (match(/\bocean|reef|sea|underwater|boat\b/)) return 'start the ocean song'
  if (match(/\bmagic|fairy|wizard|dream\b/)) return 'start the magic fun'
  if (match(/\bshadow|lantern|night\b/)) return 'start the shadow show'
  if (match(/\bcircus|big\s*top\b/)) return 'start the circus show'
  if (match(/\bdinosaur|fossil\b/)) return 'start the fossil dig'
  if (match(/\bpark\b/)) return 'start the park game'
  if (match(/\bforest|jungle|tree|garden|farm|zoo|pet|dinosaur|bug|park\b|birdworld|bugworld|petworld/)) return 'start the animal game'
  if (match(/\bdesert|canyon|sand\b/)) return 'start the desert trip'
  if (match(/\barctic|iceworld|ice\s*world|ice|snow|winter|sled\b/)) return 'start the sled ride'
  if (match(/\bvolcano|lava|lavaland\b/)) return 'start the rock parade'
  if (match(/\bmountain|cave|island|explorer|trail\b/)) return 'start the trail trip'
  if (match(/\bfuture|robot|lab|science|video\s*game|arcade\b/)) return 'start the robot game'
  if (match(/\btrain\b/)) return 'start the train ride'
  if (match(/\bairplane|airport|sky|cloud\b/)) return 'start the sky ride'
  if (match(/\brescue|rescuemission|hospital|medical\b/)) return 'help the rescue friends'
  if (match(/\bcar|city|street|police|fire|construction|community\b/)) return 'start the town job'
  if (match(/\bsports|soccer|basketball|baseball|ball|race\b/)) return 'start the game'
  if (match(/\bmusic|band|dance|stage\b/)) return 'start the show'
  if (match(/\bparty|birthday|holiday|christmas|easter|halloween\b/)) return 'start the party'
  if (match(/\bfood|pizza|ice\s*cream|icecream|candy|cake|kitchen\b/)) return 'share the treats'
  if (match(/\bpirate|treasure|island\b/)) return 'start the treasure trip'
  if (match(/\bschool|classroom|library|book|museum\b/)) return 'share a story'
  if (match(/\bsuperhero|hero\b/)) return 'save the city'
  if (match(/\bvillain|lair|spy\b/)) return 'start the spy game'
  if (match(/\bweather|rain|sun|rainbow|cloud|storm|day\b/)) return 'start the weather show'
  if (match(/\btoy|toystore|playroom|block\b/)) return 'start the toy game'
  if (match(/\btimetravel|time\s*travel|history\b/)) return 'start the time trip'
  if (match(/\bhiddenvillage|village\b/)) return 'start the village parade'
  if (/\bmoon|star|rocket|planet|ship\b/.test(objectText)) return 'start the rocket fun'
  if (/\brobot|gadget|battery|machine|button|switch|panel\b/.test(objectText)) return 'start the robot game'
  return 'start the fun'
}

function preschoolGoalAction(goalAction = '', context = {}) {
  const action = normalizeActionCasing(storyActionPhrase(goalAction, context.studentName || 'Student'))
  const identity = context.themeIdentity || context.storyPlan?.themeIdentity || {}
  const objectLabel = stripArticle(context.problemObjectLabel || context.storyPlan?.problem?.objectLabel || context.storyPlan?.goal?.objectLabel || '')
  if (
    /^help(?:\s+the)?\s+[a-z0-9 -]+?\s+team$/i.test(action)
    || /^help(?:\s+the)?\s+(?:world|village|group|friends|class)$/i.test(action)
    || /^help$/i.test(action)
    || /\b(?:find|open|tap|clear)\s+(?:(?:the|a)\s+)?(?:path|way|trail)\b/i.test(action)
    || /\b(?:tap|paint|fix|decorate|guide|test|turn|tighten)\s+(?:the\s+)?[a-z0-9 -]*(?:sign|tool|light|gate|stage|show|parade)\b/i.test(action)
  ) {
    return friendlyThemeGoal(identity, objectLabel)
  }
  return action
}

function planGoalLabel(storyState = {}, identity = {}, studentName = 'Student') {
  const rawGoal = storyState.goal?.storyLabel
    || storyState.goal?.fullLabel
    || storyState.goal?.actionLabel
    || storyState.goal?.label
    || storyState.goal
    || ''
  return preschoolGoalAction(storyActionPhrase(rawGoal, studentName), {
    themeIdentity: identity,
    studentName,
  })
}

function waitLineForGoal(goalAction = '', identity = {}) {
  const text = `${goalAction} ${identity.themeId || ''} ${identity.subThemeId || ''} ${identity.themeFamily || ''}`.toLowerCase()
  if (/\b(song|music|dance|band|stage|show)\b/.test(text)) return 'the show had to wait'
  if (/\b(castle|protect|safe|rescue|help|care|cross)\b/.test(text)) return 'the helper plan had to wait'
  if (/\b(game|score|team|race|practice|sports)\b/.test(text)) return 'the game had to wait'
  if (/\b(snack|treat|pizza|cake|food|share|serve)\b/.test(text)) return 'the sharing had to wait'
  if (/\b(moon|space|planet|rocket|trip|train|ride|sail|travel)\b/.test(text)) return 'the trip had to wait'
  if (/\b(treasure|hunt)\b/.test(text)) return 'the treasure fun had to wait'
  if (/\b(spell|magic|wand)\b/.test(text)) return 'the magic fun had to wait'
  if (/\b(toy|play)\b/.test(text)) return 'the toy fun had to wait'
  if (/\b(book|story|read|school|classroom)\b/.test(text)) return 'story time had to wait'
  return 'the fun had to wait'
}

function ensureProblemStakeSentence(sentence = '', context = {}) {
  const studentName = context.studentName || 'Student'
  const goalAction = preschoolGoalAction(context.goalAction || context.storyPlan?.goal?.actionLabel || context.storyPlan?.goal?.action, {
    ...context,
    studentName,
  })
  const problemObject = stripArticle(context.storyPlan?.problem?.objectLabel || context.problemObjectLabel || '')
  let text = clean(repairStudentVisibleText(sentence || context.fallback || 'Something got wobbly.')).replace(/\.$/, '')
  if (!text) text = 'Something got wobbly'
  const escapedStudentName = studentName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  text = text
    .replace(/\bso the adventure had to wait\b/i, '')
    .replace(/\bso\s+(?:the show|the helper plan|the game|the sharing|the trip|the treasure fun|the magic fun|the toy fun|story time|the fun)\s+had to wait\b/i, '')
    .replace(/\s*,?\s*(?:so|and)\s+Student needed help before Student could .+$/i, '')
    .replace(/\s*[.,]?\s*Student needed the .+? to .+$/i, '')
    .replace(/\s*[.,]?\s*They needed .+$/i, '')
    .replace(/\s*[.,]?\s*The (?:team|rescue crew|group) needed .+$/i, '')
    .replace(new RegExp(`\\s*[.,]?\\s*${escapedStudentName} needed the .+? to .+$`, 'i'), '')
    .replace(new RegExp(`\\s*[.,]?\\s*${escapedStudentName} could not .+? yet$`, 'i'), '')
    .replace(/\bgot tipped over\b/i, 'was tipped over')
    .replace(/\bgot\s+(wobbly|stuck|messy|dim|quiet|flat|loose|broken|torn|smudged|confusing|unfinished|blocked|dark|fallen)\b/i, 'was $1')
    .replace(/\b(the\s+[a-z0-9 -]+?)\s+fell down\b/gi, '$1 tipped into a wobbly tower')
    .replace(/\b(the\s+[a-z0-9 -]+?)\s+spilled(?!\s+into\b)\b/gi, '$1 spilled into a rainbow puddle')
    .replace(/\b(the\s+[a-z0-9 -]+?)\s+would not work\b/gi, '$1 blinked in silly wiggle loops')
    .replace(/\b(the\s+[a-z0-9 -]+?)\s+needed help\b/gi, '$1 blinked in silly wiggle loops')
    .replace(/\b(the\s+[a-z0-9 -]+?)\s+(?:was|were)\s+locked\b/gi, '$1 made silly click-click sounds')
    .replace(/\b(the\s+[a-z0-9 -]+?)\s+(?:was|were)\s+closed\b/gi, '$1 made silly click-click sounds')
    .replace(/\b(the\s+[a-z0-9 -]+?)\s+was too confusing to read\b/gi, '$1 showed silly puzzle marks')
    .replace(/\b(the\s+[a-z0-9 -]+?)\s+(?:was|were)\s+confusing\b/gi, '$1 showed silly puzzle marks')
    .replace(/\b(the\s+[a-z0-9 -]+?)\s+was\s+stuck\b/gi, '$1 wobbled in place')
    .replace(/\b(the\s+[a-z0-9 -]+?)\s+(?:was|were)\s+broken\b/gi, '$1 blinked in silly wiggle loops')
    .replace(/\b(the\s+[a-z0-9 -]+?)\s+(?:was|were)\s+blocked\b/gi, 'sleepy rainbow blocks covered $1')
    .replace(/\b(the\s+[a-z0-9 -]+?)\s+(?:was|were)\s+flat\b/gi, '$1 sagged like a sleepy balloon')
    .replace(/\b(the\s+[a-z0-9 -]+?)\s+(?:was|were)\s+quiet\b/gi, '$1 made only tiny bubble sounds')
    .replace(/\b(the\s+[a-z0-9 -]+?)\s+(?:was|were)\s+fallen\b/gi, '$1 tipped into a wobbly tower')
    .replace(/\s+,/g, ',')
    .replace(/,\s*$/, '')
  text = clean(text)
  if (!text) {
    const identityText = `${context.themeIdentity?.themeId || context.storyPlan?.themeIdentity?.themeId || ''} ${context.themeIdentity?.subThemeId || context.storyPlan?.themeIdentity?.subThemeId || ''} ${context.themeIdentity?.themeFamily || context.storyPlan?.themeIdentity?.themeFamily || ''} ${goalAction}`.toLowerCase()
    if (/\b(group|friend|friends|people|team|children|kids)\b/i.test(problemObject) && /\b(rescue|safe|neighbor|help)\b/.test(identityText)) {
      text = `The ${problemObject || 'rescue friends'} waited behind a tumble of soft foam blocks`
    } else {
      text = clean(context.fallback || 'Something got wobbly')
    }
  }
  const variantToken = clean(context.storyPlan?.meta?.storyTextVariant?.token || '').toLowerCase()
  const themeText = `${context.storyPlan?.themeIdentity?.themeId || ''} ${context.storyPlan?.themeIdentity?.subThemeId || ''} ${context.storyPlan?.themeIdentity?.themeFamily || ''}`.toLowerCase()
  if (variantToken && /\btoy\b/.test(themeText) && /\bstory drum\b/i.test(text)) {
    text = text.replace(/\bstory drum\b/i, `story drum with a ${variantToken} sticker`)
  }
  if (variantToken && /\bsports?\b/.test(themeText) && /\bbasketball\b/i.test(text)) {
    text = text.replace(/\bbasketball\b/i, `basketball with a ${variantToken} sticker`)
  }
  if (!/^then\b/i.test(text)) {
    text = /^the\b/i.test(text)
      ? text.replace(/^the\b/i, 'Then the')
      : `Then ${text.charAt(0).toLowerCase()}${text.slice(1)}`
  }
  const isLivingOrGroup = /\b(group|team|friend|friends|people|class|child|children|animal|pet|patient|guest)\b/i.test(problemObject)
  let explicitStake = clean(context.stake || '')
    .replace(/\bStudent\b/g, studentName)
    .replace(/\.$/, '')
  if (/\b(?:path|way|trail)\b/i.test(problemObject) && /\bneeded the (?:path|way|trail)\b/i.test(explicitStake)) {
    explicitStake = ''
  }
  const hasSpecificStake = /\bcould not\b/i.test(text) || /\bneeded\b(?!\s+help\b)/i.test(text)
  if (hasSpecificStake) return `${text}.`
  const stake = explicitStake
    ? `${explicitStake}.`
    : problemObject && !isLivingOrGroup && !/\b(?:path|way|trail)\b/i.test(problemObject) && !textMentions(goalAction, problemObject)
    ? `${studentName} needed the ${problemObject} to ${goalAction}.`
    : `${studentName} could not ${goalAction} yet.`
  return `${text}. ${stake}`
}

function childLedAttemptSentence({ attemptLabel = '', studentName = 'Student', helperLabel = 'helper', storyPlan = null } = {}) {
  const action = addArticleToAttempt(repairAttemptForProblem(
    pastAttemptPhrase(attemptLabel || 'tap the story drum'),
    { storyPlan, problemObjectLabel: storyPlan?.problem?.objectLabel, problemState: storyPlan?.problem?.state },
  ))
  return `${studentName} ${action}.`
}

function helperIdeaSentence(storyPlan = {}, helperLabel = 'helper', studentName = 'Student') {
  const helper = helperSubject(helperLabel)
  const objectLabel = stripArticle(storyPlan.problem?.objectLabel || storyPlan.scene?.propLabel || 'story part')
  const state = clean(storyPlan.problem?.state || storyPlan.scene?.stateStart || '').toLowerCase()
  const idea = state.includes('stuck') || state.includes('blocked')
    ? `showed ${studentName} wiggle room beside the ${objectLabel}`
    : state.includes('waiting')
      ? `showed ${studentName} a bright flag trail for the ${objectLabel}`
    : state.includes('spill') || state.includes('messy') || state.includes('smudged')
      ? `gave ${studentName} a rainbow wipe idea for the ${objectLabel}`
      : state.includes('dim') || state.includes('dark')
        ? `showed ${studentName} the glow spot on the ${objectLabel}`
        : state.includes('quiet')
          ? `listened for the tiny sound in the ${objectLabel}`
          : state.includes('locked') || state.includes('closed') || state.includes('guarded')
              ? `showed ${studentName} the click-click button on the ${objectLabel}`
            : state.includes('onshelf') || state.includes('shelf')
              ? `showed ${studentName} the little step spot below the ${objectLabel}`
              : state.includes('confusing')
                ? `showed ${studentName} two matching pictures on the ${objectLabel}`
              : state.includes('fallen') || state.includes('wobbly') || state.includes('loose')
                ? `showed ${studentName} a two-hand steady spot for the ${objectLabel}`
                : `showed ${studentName} the first tiny step with the ${objectLabel}`
  return `${helper} ${idea}.`
}

function repairMadeStateSentence(text = '', studentName = 'Student') {
  const escapedName = studentName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const subject = `(?:Student|${escapedName})`
  return clean(text)
    .replace(new RegExp(`^At last, ${subject} made the (.+?) fixed(?: at the ([^.]+))?\\.$`, 'i'), (_, object, place) => `At last, the ${object} was fixed${place ? ` at the ${place}` : ''}.`)
    .replace(new RegExp(`^At last, ${subject} made the (.+?) working(?: at the ([^.]+))?\\.$`, 'i'), (_, object, place) => `At last, the ${object} worked again${place ? ` at the ${place}` : ''}.`)
    .replace(new RegExp(`^At last, ${subject} made the (.+?) clean(?: at the ([^.]+))?\\.$`, 'i'), (_, object, place) => `At last, the ${object} was clean${place ? ` at the ${place}` : ''}.`)
    .replace(new RegExp(`^At last, ${subject} made the (.+?) bright(?: at the ([^.]+))?\\.$`, 'i'), (_, object, place) => `At last, the ${object} glowed bright${place ? ` at the ${place}` : ''}.`)
    .replace(new RegExp(`^At last, ${subject} made the (.+?) free(?: at the ([^.]+))?\\.$`, 'i'), (_, object, place) => `At last, the ${object} was free${place ? ` at the ${place}` : ''}.`)
    .replace(new RegExp(`^At last, ${subject} made the (.+?) open(?: at the ([^.]+))?\\.$`, 'i'), (_, object, place) => `At last, the ${object} was open${place ? ` at the ${place}` : ''}.`)
    .replace(new RegExp(`^At last, ${subject} made the (.+?) clear(?: at the ([^.]+))?\\.$`, 'i'), (_, object, place) => (
      /\b(?:path|trail|way)\b/i.test(object)
        ? `At last, the ${object} was clear${place ? ` at the ${place}` : ''}.`
        : `At last, the way by the ${object} was clear${place ? ` at the ${place}` : ''}.`
    ))
    .replace(new RegExp(`^At last, ${subject} made the (.+?) loud(?: at the ([^.]+))?\\.$`, 'i'), (_, object, place) => `At last, the ${object} made a clear sound${place ? ` at the ${place}` : ''}.`)
    .replace(new RegExp(`^At last, ${subject} made the (.+?) (?:steady|safe)(?: at the ([^.]+))?\\.$`, 'i'), (_, object, place) => `At last, the ${object} stood steady${place ? ` at the ${place}` : ''}.`)
    .replace(new RegExp(`^At last, ${subject} made the (.+?) full(?: at the ([^.]+))?\\.$`, 'i'), (_, object, place) => `At last, the ${object} was full${place ? ` at the ${place}` : ''}.`)
    .replace(new RegExp(`^At last, ${subject} made the (.+?) sorted(?: at the ([^.]+))?\\.$`, 'i'), (_, object, place) => `At last, the ${object} was sorted${place ? ` at the ${place}` : ''}.`)
    .replace(new RegExp(`^At last, ${subject} made the (.+?) finished(?: at the ([^.]+))?\\.$`, 'i'), (_, object, place) => `At last, the ${object} was finished${place ? ` at the ${place}` : ''}.`)
}

function childCausedClimaxSentence(sentence = '', studentName = 'Student', storyPlan = {}) {
  let text = clean(repairStudentVisibleText(sentence || 'At last, the story drum was ready.'))
  const problemState = clean(storyPlan?.problem?.state || storyPlan?.scene?.stateStart || '').toLowerCase()
  if (/\bonshelf\b|\bon shelf\b/.test(problemState)) {
    text = text.replace(/^At last, the path by the (.+?) was open\.$/i, `At last, ${studentName} brought the $1 down to the play mat.`)
  }
  text = text.replace(/^At last, the path by the (.+?) was open\.$/i, (_, object) => (
    /\b(?:door|gate|vault)\b/i.test(object)
      ? `At last, the ${object} swung open with sparkle lights.`
      : `At last, the way by the ${object} opened wide.`
  ))
  text = text.replace(/^At last, the (.+?) was steady\.$/i, (_, object) => (
    /\b(group|team|friends|people|children|kids)\b/i.test(object)
      ? `At last, the ${object} reached the safe spot.`
      : /\bcones?\b/i.test(object)
      ? `At last, the ${object} stood tall in a bright line.`
      : `At last, the ${object} stood tall.`
  ))
  if (/^At last, the .+?\b(?:was|were|rang|glowed|opened|stood|bounced)\b.+\.$/i.test(text)) return text
  text = text
    .replace(new RegExp(`^At last, ${studentName} ${studentName}\\b`, 'i'), `At last, ${studentName}`)
    .replace(new RegExp(`^At last, ${studentName} they\\b`, 'i'), `At last, ${studentName}`)
    .replace(/^At last, the child and friends\b/i, `At last, ${studentName}`)
    .replace(new RegExp(`^At last, [^,.]+? and ${studentName}\\s+`, 'i'), `At last, ${studentName} `)
    .replace(new RegExp(`^At last, ${studentName} and [^,.]+?\\s+`, 'i'), `At last, ${studentName} `)
    .replace(new RegExp(`^At last, the [a-z][a-z -]*? team used the `, 'i'), `At last, ${studentName} used the `)
    .replace(new RegExp(`^At last, the [a-z][a-z -]*? path worked because of the ([^.]+)\\.$`, 'i'), `At last, ${studentName} made the $1 ready.`)
    .replace(new RegExp(`^At last, the ([a-z][a-z -]*?) solved the [a-z][a-z -]*? trouble at the [^.]+\\.$`, 'i'), `At last, ${studentName} made the $1 ready.`)
    .replace(new RegExp(`^At last, ${studentName} the (.+?) was ready\\.$`, 'i'), `At last, ${studentName} made the $1 ready.`)
    .replace(new RegExp(`^At last, ${studentName} the (.+?) stood\\b`, 'i'), `At last, ${studentName} stood the $1`)
    .replace(/^At last, they\b/i, `At last, ${studentName}`)
    .replace(/^At last, the (.+?) was ready\.$/i, `At last, ${studentName} made the $1 ready.`)
    .replace(/^At last, the (.+?) worked again(?: at the ([^.]+))?\.$/i, (_, object, place) => `At last, the ${object} worked again${place ? ` at the ${place}` : ''}.`)
    .replace(/^At last, the (.+?) moved freely(?: at the ([^.]+))?\.$/i, (_, object, place) => `At last, the ${object} moved freely${place ? ` at the ${place}` : ''}.`)
    .replace(/^At last, the (.+?) glowed(?: at the ([^.]+))?\.$/i, (_, object, place) => `At last, the ${object} glowed${place ? ` at the ${place}` : ''}.`)
    .replace(/^At last, the (.+?) sang(?: clearly| loud and bright)?(?: at the ([^.]+))?\.$/i, (_, object, place) => `At last, the ${object} made a clear sound${place ? ` at the ${place}` : ''}.`)
    .replace(/^At last, the (.+?) made sound(?: at the ([^.]+))?\.$/i, (_, object, place) => `At last, the ${object} made a clear sound${place ? ` at the ${place}` : ''}.`)
    .replace(/^At last, the (.+?) was clean around the (.+?)\.$/i, (_, place, object) => `At last, the ${object} was clean at the ${place}.`)
    .replace(/^At last, Student smiled when the (.+?) was (fixed|working|clean|bright|free|open|clear|steady|safe|full|sorted|finished)\.$/i, (_, object, state) => `At last, the ${object} was ${state}.`)
    .replace(/^At last, Student matched the (.+?) to the .+? plan\.$/i, (_, object) => `At last, the ${object} was ready.`)
    .replace(/^At last, Student used the (.+?) (?:so Student could|to) help .+? team\.$/i, (_, object) => `At last, the ${object} was ready.`)
    .replace(/^At last, Student showed everyone the (.+?) was (?:working|free|clear)\.$/i, (_, object) => `At last, the ${object} was ready.`)
    .replace(/^At last, Student made the (.+?) fixed\.$/i, (_, object) => `At last, the ${object} was fixed.`)
    .replace(new RegExp(`^At last, ${studentName} made the (.+?) fixed at the ([^.]+)\\.$`, 'i'), (_, object, place) => `At last, the ${object} was fixed at the ${place}.`)
    .replace(/^At last, Student made the (.+?) working\.$/i, (_, object) => `At last, the ${object} worked again.`)
    .replace(/^At last, Student made the (.+?) working at the ([^.]+)\.$/i, (_, object, place) => `At last, the ${object} worked again at the ${place}.`)
    .replace(new RegExp(`^At last, ${studentName} made the (.+?) working at the ([^.]+)\\.$`, 'i'), (_, object, place) => `At last, the ${object} worked again at the ${place}.`)
    .replace(/^At last, Student made the (.+?) clean\.$/i, (_, object) => `At last, the ${object} was clean.`)
    .replace(/^At last, Student made the (.+?) neat around the (.+?)\.$/i, (_, place, object) => `At last, the ${object} was clean at the ${place}.`)
    .replace(new RegExp(`^At last, ${studentName} made the (.+?) neat around the (.+?)\\.$`, 'i'), (_, place, object) => `At last, the ${object} was clean at the ${place}.`)
    .replace(new RegExp(`^At last, ${studentName} made the (.+?) clean at the ([^.]+)\\.$`, 'i'), (_, object, place) => `At last, the ${object} was clean at the ${place}.`)
    .replace(/^At last, Student made the (.+?) bright\.$/i, (_, object) => `At last, the ${object} glowed bright.`)
    .replace(new RegExp(`^At last, ${studentName} made the (.+?) bright at the ([^.]+)\\.$`, 'i'), (_, object, place) => `At last, the ${object} glowed bright at the ${place}.`)
    .replace(/^At last, Student made the (.+?) free\.$/i, (_, object) => `At last, the ${object} was free.`)
    .replace(new RegExp(`^At last, ${studentName} made the (.+?) free at the ([^.]+)\\.$`, 'i'), (_, object, place) => `At last, the ${object} was free at the ${place}.`)
    .replace(/^At last, Student made the (.+?) open\.$/i, (_, object) => `At last, the ${object} was open.`)
    .replace(new RegExp(`^At last, ${studentName} made the (.+?) open at the ([^.]+)\\.$`, 'i'), (_, object, place) => `At last, the ${object} was open at the ${place}.`)
    .replace(/^At last, Student made the (group|friends|people|team) safe\.$/i, (_, object) => `At last, the ${object} reached the safe spot.`)
    .replace(/^At last, Student made the (.+?) loud\.$/i, (_, object) => `At last, the ${object} made a clear sound.`)
    .replace(/^At last, Student made the (.+?) loud at the ([^.]+)\.$/i, (_, object, place) => `At last, the ${object} made a clear sound at the ${place}.`)
    .replace(new RegExp(`^At last, ${studentName} made the (.+?) loud at the ([^.]+)\\.$`, 'i'), (_, object, place) => `At last, the ${object} made a clear sound at the ${place}.`)
    .replace(/^At last, Student showed everyone the (.+?) was loud\.$/i, (_, object) => `At last, the ${object} made a clear sound.`)
    .replace(/\bto ([A-Z][A-Za-z]+(?:\s+[A-Z][A-Za-z]+)+)\.$/, (_, phrase) => `to ${phrase.toLowerCase()}.`)
  text = repairMadeStateSentence(text, studentName)
  text = text.replace(
    new RegExp(`^At last, ${studentName} made the (.+?) ready(?: at the ([^.]+))?\\.$`, 'i'),
    (_, object, place) => stateEndClimaxSentence(
      studentName,
      object,
      [
        storyPlan.problem?.state,
        storyPlan.scene?.stateEnd,
        storyPlan.climax?.stateEnd,
      ].filter(Boolean).join(' ') || 'ready',
      place || storyPlan.problem?.locationLabel || storyPlan.problem?.location || '',
    ),
  )
  text = text.replace(
    new RegExp(`^At last, ${studentName} made the (.+?) ready near the ([^.]+)\\.$`, 'i'),
    (_, object, place) => stateEndClimaxSentence(
      studentName,
      object,
      [
        storyPlan.problem?.state,
        storyPlan.scene?.stateEnd,
        storyPlan.climax?.stateEnd,
      ].filter(Boolean).join(' ') || 'ready',
      place || storyPlan.problem?.locationLabel || storyPlan.problem?.location || '',
    ),
  )
  if (new RegExp(`^at last,\\s+${studentName}\\b`, 'i').test(text)) return text
  if (/^at last,\s+(?!the\b|they\b|everyone\b|it\b|there\b)/i.test(text)) {
    return text
      .replace(/^at last,\s+/i, `At last, ${studentName} `)
      .replace(new RegExp(`^At last, ${studentName} ${studentName}\\b`, 'i'), `At last, ${studentName}`)
  }
  return text
}

function stateEndClimaxSentence(studentName = 'Student', objectLabel = 'story part', stateEnd = 'ready', place = '') {
  const object = stripArticle(objectLabel || 'story part')
  const placeText = place ? ` at the ${stripArticle(place)}` : ''
  const state = clean(stateEnd).toLowerCase()
  const singularSEnding = /\b(?:compass|bus|glass|dress|class|grass|cross|access|cactus|pass)\b$/i.test(object)
  const verb = /\b(?:children|people|friends|animals|supplies|stars|lights|blocks|bears|ducks)\b$/i.test(object) || (/s$/i.test(object) && !singularSEnding) ? 'were' : 'was'
  if (/\b(?:broken|bent|torn|ripped|fixed|working|worked)\b/.test(state)) return `At last, the ${object} ${verb} fixed${placeText}.`
  if (/\b(?:messy|spilled|smudged|clean|tidy|neat)\b/.test(state)) return `At last, the ${object} ${verb} clean${placeText}.`
  if (/\b(?:dim|dark|sleepy|bright|lit|glow|glowed)\b/.test(state)) return `At last, the ${object} ${verb} bright${placeText}.`
  if (/\b(?:stuck|blocked|blocking|floating|flying|free|loose|moved)\b/.test(state)) return `At last, the ${object} ${verb} free${placeText}.`
  if (/\b(?:open|clear)\b/.test(state) && /\b(?:rug|mat|spot|corner|stage)\b/i.test(object)) return `At last, the ${object} ${verb} clear${placeText}.`
  if (/\b(?:open|clear|closed|locked|guarded)\b/.test(state) && /\b(?:door|gate|vault)\b/i.test(object)) return `At last, the ${object} swung open with sparkle lights${placeText}.`
  if (/\b(?:fallen|wobbly|loose|steady|stood|standing|safe)\b/.test(state)) {
    if (/\b(group|team|friends|people|children|kids)\b/i.test(object)) return `At last, the ${object} followed the bright flag to the safe spot${placeText}.`
    return /\bcones?\b/i.test(object)
      ? `At last, the ${object} stood tall in a bright line${placeText}.`
      : `At last, the ${object} stood tall${placeText}.`
  }
  if (/\b(?:quiet|loud|sing|singing|sound|music)\b/.test(state)) return `At last, the ${object} made a clear sound${placeText}.`
  if (/\b(?:flat|full|filled|bouncy)\b/.test(state)) return `At last, the ${object} ${verb} full${placeText}.`
  if (/\bsecret plan\b/i.test(object) && /\b(?:confusing|sorted|understood)\b/.test(state)) return `At last, the ${object} pictures sorted into a tiny map${placeText}.`
  if (/\b(?:confusing|sorted)\b/.test(state)) return `At last, the ${object} ${verb} sorted${placeText}.`
  if (/\b(?:unfinished|finished)\b/.test(state)) return `At last, the ${object} ${verb} finished${placeText}.`
  if (/\b(?:open|clear)\b/.test(state)) {
    return /\b(?:path|trail|way)\b/i.test(object)
      ? `At last, the ${object} ${verb} open${placeText}.`
      : `At last, the way by the ${object} was open${placeText}.`
  }
  return `At last, the ${object} ${verb} ready${placeText}.`
}

function preschoolSolutionSentence(sentence = '', context = {}) {
  const studentName = context.studentName || 'Student'
  const goalAction = preschoolGoalAction(context.goalAction || context.storyPlan?.goal?.actionLabel || context.storyPlan?.goal?.action, {
    ...context,
    studentName,
  })
  const repaired = normalizeActionCasing(repairStudentVisibleText(sentence || '')).replace(/\.$/, '')
  const objectStateWord = () => {
    const explicitEndState = clean(`${context.storyPlan?.scene?.stateEnd || ''} ${context.storyPlan?.climax?.stateEnd || ''}`).toLowerCase()
    if (/\b(?:fixed|working|worked)\b/.test(explicitEndState)) return 'fixed'
    if (/\b(?:clean|tidy|neat)\b/.test(explicitEndState)) return 'clean'
    if (/\b(?:bright|lit|glow|glowed)\b/.test(explicitEndState)) return 'bright'
    if (/\b(?:free|loose|moved)\b/.test(explicitEndState)) return 'free'
    if (/\b(?:open|clear)\b/.test(explicitEndState)) return 'open'
    if (/\b(?:loud|sing|singing|sound|music)\b/.test(explicitEndState)) return 'ready'
    if (/\bsafe\b/.test(explicitEndState)) return 'safe'
    if (/\b(?:steady|stood|standing)\b/.test(explicitEndState)) return 'steady'
    if (/\b(?:full|filled|bouncy)\b/.test(explicitEndState)) return 'full'
    if (/\bsorted\b/.test(explicitEndState)) return 'sorted'
    if (/\bfinished\b/.test(explicitEndState)) return 'finished'
    const stateText = clean(`${context.storyPlan?.problem?.state || ''} ${context.storyPlan?.scene?.stateEnd || ''}`).toLowerCase()
    if (/\b(?:stuck|blocked|blocking|floating|fly|flying)\b/.test(stateText)) return 'free'
    if (/\bsafe\b/.test(stateText)) return 'safe'
    if (/\bwaiting\b/.test(stateText)) return 'safe'
    if (/\b(?:wobbly|loose|fallen)\b/.test(stateText)) return 'steady'
    if (/\b(?:dim|dark|sleepy)\b/.test(stateText)) return 'bright'
    if (/\bquiet\b/.test(stateText)) return 'ready'
    if (/\bflat\b/.test(stateText)) return 'full'
    if (/\b(?:messy|spilled|smudged)\b/.test(stateText)) return 'clean'
    if (/\b(?:broken|torn|ripped|bent)\b/.test(stateText)) return 'fixed'
    if (/\bunfinished\b/.test(stateText)) return 'finished'
    if (/\bconfusing\b/.test(stateText)) return 'sorted'
    if (/\b(?:locked|closed|guarded)\b/.test(stateText)) return 'open'
    return 'ready'
  }
  const withProblemObject = (text = '') => {
    const objectLabel = stripArticle(context.storyPlan?.problem?.objectLabel || context.problemObjectLabel || '')
    if (!objectLabel) return text
    const singularSEnding = /\b(?:compass|bus|glass|dress|class|grass|cross|access|cactus|pass)\b$/i.test(objectLabel)
    const plural = /\b(?:children|people|friends|animals|supplies|stars|lights)\b$/i.test(objectLabel) || (/s$/i.test(objectLabel) && !singularSEnding)
    const solvedLine = `The ${objectLabel} ${plural ? 'were' : 'was'} ${objectStateWord()}.`
    return solvedLine
  }
  const solutionMentionsGoal = goalAction && textMentions(repaired, goalAction)
  if (
    !repaired
    || !solutionMentionsGoal
    || /^everyone saw\b/i.test(repaired)
    || /^now everyone\b/i.test(repaired)
    || /^everyone at\b/i.test(repaired)
    || /^student brought\b/i.test(repaired)
    || /^student made the\b.+\bmoment happy\b/i.test(repaired)
    || /^the\b.+\b(?:stayed|made it possible)\b/i.test(repaired)
    || /^now the\b.+\b(?:was|were|worked|moved|glowed|made sound|stood)\b/i.test(repaired)
    || /^the\b.+\b(?:was|were|worked|moved|glowed|made sound|stood)\b/i.test(repaired)
    || /\b(?:could help|found|looked|searched|search|find|help .+? team)\b/i.test(repaired)
  ) {
    return withProblemObject(`Now ${studentName} could ${goalAction}.`)
  }
  return withProblemObject(`${sentenceWithStudent(repaired, studentName)}.`)
}

function endingResultStateWord(storyPlan = {}) {
  const explicitEndState = clean(`${storyPlan.scene?.stateEnd || ''} ${storyPlan.climax?.stateEnd || ''}`).toLowerCase()
  if (/\b(?:fixed|working|worked)\b/.test(explicitEndState)) return 'fixed'
  if (/\b(?:clean|tidy|neat)\b/.test(explicitEndState)) return 'clean'
  if (/\b(?:bright|lit|glow|glowed)\b/.test(explicitEndState)) return 'bright'
  if (/\b(?:free|loose|moved)\b/.test(explicitEndState)) return 'free'
  if (/\b(?:open|clear)\b/.test(explicitEndState)) return 'open'
  if (/\b(?:loud|sing|singing|sound|music)\b/.test(explicitEndState)) return 'ready'
  if (/\bsafe\b/.test(explicitEndState)) return 'safe'
  if (/\b(?:steady|stood|standing)\b/.test(explicitEndState)) return 'steady'
  if (/\b(?:full|filled|bouncy)\b/.test(explicitEndState)) return 'full'
  if (/\bsorted\b/.test(explicitEndState)) return 'sorted'
  if (/\bfinished\b/.test(explicitEndState)) return 'finished'
  const stateText = clean([
    storyPlan.problem?.state,
    storyPlan.scene?.stateEnd,
    storyPlan.climax?.stateEnd,
  ].filter(Boolean).join(' ')).toLowerCase()
  if (/\b(?:fixed|working|worked|broken|bent|torn|ripped)\b/.test(stateText)) return 'fixed'
  if (/\b(?:clean|tidy|neat|messy|spilled|smudged)\b/.test(stateText)) return 'clean'
  if (/\b(?:bright|lit|glow|glowed|dark|dim)\b/.test(stateText)) return 'bright'
  if (/\b(?:free|loose|moved|stuck|blocked|floating)\b/.test(stateText)) return 'free'
  if (/\b(?:open|clear|closed|locked|guarded)\b/.test(stateText)) return 'open'
  if (/\b(?:loud|sing|singing|sound|music|quiet)\b/.test(stateText)) return 'ready'
  if (/\bsafe\b/.test(stateText)) return 'safe'
  if (/\bwaiting\b/.test(stateText)) return 'safe'
  if (/\b(?:steady|stood|standing|fallen|wobbly)\b/.test(stateText)) return 'steady'
  if (/\b(?:full|filled|bouncy|flat)\b/.test(stateText)) return 'full'
  if (/\b(?:sorted|confusing|understood)\b/.test(stateText)) return 'sorted'
  if (/\b(?:finished|unfinished)\b/.test(stateText)) return 'finished'
  return 'ready'
}

function endingTonePhrase(storyPlan = {}, studentName = 'Student') {
  const variant = storyPlan.meta?.storyTextVariant || {}
  const feeling = preschoolFeeling(storyPlan.ending?.feeling || storyPlan.ending?.label || variant.feeling || 'happy').toLowerCase()
  if (!/^[a-z]+$/.test(feeling)) return ''
  return `, and ${studentName} felt ${feeling}`
}

function heroVariantDetail(storyPlan = {}) {
  const variant = storyPlan.meta?.storyTextVariant || {}
  const color = clean(variant.color || '').toLowerCase()
  const token = clean(variant.token || '').toLowerCase()
  const start = clean(variant.start || '').toLowerCase()
  if (![color, token, start].every((part) => /^[a-z ]+$/.test(part))) return ''
  return ` with a story badge showing ${color} ${token} and a ${start} move`
}

function endingStateVerbForLabel(label = '') {
  const cleanLabel = clean(label).toLowerCase()
  if (/\b(?:children|friends|people|animals|blocks|bubbles|cones|crayons|ducks|lights|stars|supplies)\b/.test(cleanLabel)) return 'were'
  if (/\b(?:bus|class|dress|glass|grass|mess|pass)\b/.test(cleanLabel)) return 'was'
  if (/\S+s\b/.test(cleanLabel)) return 'were'
  return 'was'
}

function endingPayoffSentence(storyPlan = {}, studentName = 'Student', goalAction = 'finish the fun') {
  const objectLabel = stripArticle(storyPlan.problem?.objectLabel || '')
  const goal = preschoolGoalAction(goalAction || storyPlan.goal?.actionLabel || storyPlan.goal?.action || 'finish the fun', {
    storyPlan,
    studentName,
  })
  const resultState = endingResultStateWord(storyPlan)
  const tone = endingTonePhrase(storyPlan, studentName)
  if (objectLabel && goal) {
    return repairStudentVisibleText(`Now ${studentName} could ${goal} because the ${objectLabel} ${endingStateVerbForLabel(objectLabel)} ${resultState}${tone}.`)
  }
  if (goal) return repairStudentVisibleText(`Now ${studentName} could ${goal}.`)
  return repairStudentVisibleText(`Now ${studentName}'s adventure was ready.`)
}

function repairedSolutionSentence(sentence = '', chain = {}, goalAction = '', studentName = 'Student') {
  const text = normalizeActionCasing(repairStudentVisibleText(sentenceWithStudent(sentence, studentName)))
  const objectLabel = clean(chain.problemObjectLabel || chain.problemObject || 'problem')
  const goalObjectLabel = clean(chain.goalObjectLabel || readableObjectLabelFromKey(chain.goalObject))
  if (labelMentionsChain(text, chain, [goalObjectLabel]) && !/\b(?:could help|found|looked|searched|search|find)\b/i.test(text)) return text
  const endState = clean(chain.scene?.stateEnd || 'ready')
  const action = clean(goalAction || chain.goals?.[0] || 'keep going')
  return `The ${objectLabel} was ${endState}, so ${studentName} could ${action}.`
}

function unsafeGoalObjectLabel(label = '') {
  const words = clean(label).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim().split(' ').filter(Boolean)
  if (!words.length) return true
  return ['bring', 'make', 'find', 'fix', 'help', 'save', 'protect', 'clean', 'build', 'open', 'follow', 'keep', 'share', 'give', 'cross', 'finish', 'light', 'decorate', 'roll', 'launch', 'test', 'start', 'pass', 'play', 'score', 'ride', 'feed', 'read', 'plant', 'serve', 'cook', 'bake', 'guide', 'call'].includes(words[0])
    || words.length > 5
}

function readableObjectLabelFromKey(key = '') {
  return clean(key).replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase()
}

function safeGoalObjectLabel(normalizedGoal = {}, chain = {}) {
  const label = clean(normalizedGoal.objectLabel)
  if (/^clue card$/i.test(label) && clean(chain.problemObjectLabel || chain.problemObject)) {
    return clean(chain.goalObjectLabel)
      || readableObjectLabelFromKey(chain.goalObject)
      || clean(chain.problemObjectLabel)
      || readableObjectLabelFromKey(chain.problemObject)
  }
  if (label && !unsafeGoalObjectLabel(label)) return label
  return clean(chain.goalObjectLabel)
    || readableObjectLabelFromKey(chain.goalObject)
    || clean(chain.problemObjectLabel)
    || readableObjectLabelFromKey(chain.problemObject)
    || 'story goal'
}

function normalizedForContainment(value = '') {
  return clean(value).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
}

function textMentionsLabel(text = '', label = '') {
  const haystack = normalizedForContainment(text)
  const needle = normalizedForContainment(label)
  if (!haystack || !needle) return false
  if (haystack.includes(needle)) return true
  const head = needle.split(' ').filter(Boolean).at(-1)
  return Boolean(head && head.length > 2 && haystack.includes(head))
}

function goalSentenceFor(studentName = 'Student', goalAction = '', goalObjectLabel = '') {
  const action = clean(repairStudentVisibleText(goalAction || 'help'))
  const objectLabel = clean(goalObjectLabel)
  if (
    objectLabel
    && !/^clue card$/i.test(objectLabel)
    && !textMentionsLabel(action, objectLabel)
    && /\b(?:safe|together|everyone|neighbors|job)\b/i.test(action)
  ) {
    return `${studentName} wants to ${action} with the ${objectLabel}.`
  }
  return `${studentName} wants to ${action}.`
}

function pastAttemptPhrase(label = '') {
  const text = normalizeActionCasing(clean(repairStudentVisibleText(label)))
    .replace(/^(?:Student|the child|they|we|you)\s+/i, '')
  if (/^make the (.+?) bright\b/i.test(text)) return text.replace(/^make the (.+?) bright\b/i, 'lit the $1')
  if (/^make the (.+?) loud enough\b/i.test(text)) return text.replace(/^make the (.+?) loud enough\b/i, 'turned up the $1')
  if (/^make the (.+?) ready\b/i.test(text)) return text.replace(/^make the (.+?) ready\b/i, 'got the $1 ready')
  const replacements = [
    [/^look\b/i, 'tapped'],
    [/^search\b/i, 'tapped'],
    [/^check\b/i, 'checked'],
    [/^ask\b/i, 'asked'],
    [/^clear\b/i, 'cleared'],
    [/^move\b/i, 'moved'],
    [/^find\b/i, 'tapped'],
    [/^pump\b/i, 'pumped'],
    [/^match\b/i, 'matched'],
    [/^read\b/i, 'read'],
    [/^listen\b/i, 'listened'],
    [/^follow\b/i, 'followed'],
    [/^stand\b/i, 'stood'],
    [/^untangle\b/i, 'untangled'],
    [/^call\b/i, 'called'],
    [/^turn\b/i, 'turned'],
    [/^loosen\b/i, 'loosened'],
    [/^free\b/i, 'freed'],
    [/^fix\b/i, 'fixed'],
    [/^clean\b/i, 'cleaned'],
    [/^light\b/i, 'lit'],
    [/^open\b/i, 'opened'],
    [/^help\b/i, 'helped'],
    [/^bring\b/i, 'brought'],
    [/^save\b/i, 'saved'],
    [/^rescue\b/i, 'rescued'],
    [/^grow\b/i, 'grew'],
    [/^ride\b/i, 'rode'],
    [/^fly\b/i, 'flew'],
    [/^win\b/i, 'won'],
    [/^play\b/i, 'played'],
    [/^plant\b/i, 'planted'],
    [/^water\b/i, 'watered'],
    [/^add\b/i, 'added'],
    [/^pump\b/i, 'pumped'],
    [/^wipe\b/i, 'wiped'],
    [/^sweep\b/i, 'swept'],
    [/^pick\b/i, 'picked'],
    [/^set\b/i, 'set'],
    [/^finish\b/i, 'finished'],
    [/^wash\b/i, 'washed'],
    [/^tidy\b/i, 'tidied'],
    [/^start\b/i, 'started'],
    [/^try\b/i, 'tried'],
    [/^use\b/i, 'used'],
    [/^push\b/i, 'pushed'],
    [/^pull\b/i, 'pulled'],
    [/^wiggle\b/i, 'wiggled'],
    [/^guide\b/i, 'guided'],
    [/^lift\b/i, 'lifted'],
    [/^mark\b/i, 'marked'],
    [/^shine\b/i, 'shined'],
    [/^test\b/i, 'tested'],
    [/^point\b/i, 'pointed'],
    [/^place\b/i, 'placed'],
    [/^slide\b/i, 'slid'],
    [/^straighten\b/i, 'straightened'],
    [/^tie\b/i, 'tied'],
    [/^shake\b/i, 'shook'],
    [/^scoop\b/i, 'scooped'],
    [/^line\b/i, 'lined'],
    [/^lay\b/i, 'laid'],
    [/^pat\b/i, 'patted'],
    [/^hold\b/i, 'held'],
    [/^steady\b/i, 'steadied'],
    [/^press\b/i, 'pressed'],
    [/^tighten\b/i, 'tightened'],
    [/^patch\b/i, 'patched'],
    [/^brighten\b/i, 'brightened'],
    [/^glow\b/i, 'lit'],
    [/^shine\b/i, 'shined'],
    [/^make\b/i, 'made'],
    [/^repair\b/i, 'repaired'],
    [/^build\b/i, 'built'],
    [/^decorate\b/i, 'decorated'],
    [/^carry\b/i, 'carried'],
    [/^deliver\b/i, 'delivered'],
    [/^share\b/i, 'shared'],
    [/^feed\b/i, 'fed'],
    [/^fill\b/i, 'filled'],
    [/^wake\b/i, 'woke'],
    [/^match\b/i, 'matched'],
    [/^guide\b/i, 'guided'],
    [/^protect\b/i, 'protected'],
    [/^sort\b/i, 'sorted'],
    [/^practice\b/i, 'practiced'],
    [/^start\b/i, 'started'],
    [/^tap\b/i, 'tapped'],
    [/^clap\b/i, 'clapped'],
    [/^sing\b/i, 'sang'],
    [/^paint\b/i, 'painted'],
    [/^roll\b/i, 'rolled'],
    [/^wave\b/i, 'waved'],
    [/^pour\b/i, 'poured'],
    [/^sprinkle\b/i, 'sprinkled'],
    [/^smooth\b/i, 'smoothed'],
    [/^bounce\b/i, 'bounced'],
    [/^stir\b/i, 'stirred'],
  ]
  const found = replacements.find(([pattern]) => pattern.test(text))
  return found ? text.replace(found[0], found[1]) : text
}

function stateActionPastPhrase(state = '', objectLabel = '') {
  const object = stripArticle(objectLabel || 'story part')
  const normalizedState = clean(state).toLowerCase()
  if (/\b(?:stuck|blocked|blocking|trapped)\b/.test(normalizedState)) return `freed the ${object}`
  if (/\b(?:waiting|needinghelp|farfrombase)\b/.test(normalizedState)) return `guided the ${object}`
  if (/\b(?:locked|closed|guarded)\b/.test(normalizedState)) return `pressed the ${object} button`
  if (/\bonshelf\b|\bon shelf\b/.test(normalizedState)) return `moved a step stool by the ${object}`
  if (/\b(?:wobbly|loose|fallen)\b/.test(normalizedState)) return `steadied the ${object}`
  if (/\b(?:dim|dark)\b/.test(normalizedState)) return `lit the ${object}`
  if (/\bquiet\b/.test(normalizedState)) return `helped the ${object} make a clear sound`
  if (/\bflat\b/.test(normalizedState)) return `pumped up the ${object}`
  if (/\b(?:messy|spilled|smudged)\b/.test(normalizedState)) return `cleaned the ${object}`
  if (/\b(?:broken|torn|ripped)\b/.test(normalizedState)) return `fixed the ${object}`
  if (/\bunfinished\b/.test(normalizedState)) return `finished the ${object}`
  if (/\bconfusing\b/.test(normalizedState)) return `sorted the ${object}`
  return `worked on the ${object}`
}

function textMentionsSolvedState(text = '', state = '', stateEnd = '') {
  const haystack = normalizedText(text)
  const expected = normalizedText(stateEnd)
  if (expected && haystack.includes(expected)) return true
  const stateText = normalizedText(state)
  const solvedWords = [
    [/\b(?:dim|dark|sleepy)\b/, ['bright', 'lit', 'glow', 'glowed']],
    [/\bquiet\b/, ['ready', 'sound', 'music']],
    [/\b(?:messy|spilled|smudged)\b/, ['clean', 'tidy', 'neat']],
    [/\b(?:stuck|blocked|blocking|floating|flying)\b/, ['free', 'open', 'clear', 'moved', 'ready']],
    [/\b(?:wobbly|loose|fallen)\b/, ['steady', 'safe', 'stood', 'standing']],
    [/\bflat\b/, ['full', 'filled', 'bouncy', 'pumped']],
    [/\b(?:broken|torn|ripped|bent)\b/, ['fixed', 'ready', 'whole', 'patched']],
    [/\bunfinished\b/, ['finished', 'ready']],
    [/\bconfusing\b/, ['sorted', 'clear', 'ready']],
    [/\b(?:closed|locked|guarded)\b/, ['open', 'clear', 'ready']],
  ]
  const match = solvedWords.find(([pattern]) => pattern.test(stateText))
  return Boolean(match && match[1].some((word) => haystack.includes(word)))
}

function repairAttemptForProblem(action = '', context = {}) {
  const objectLabel = stripArticle(context.problemObjectLabel || context.storyPlan?.problem?.objectLabel || context.storyPlan?.scene?.propLabel || '')
  const state = context.problemState || context.storyPlan?.problem?.state || context.storyPlan?.scene?.stateStart || ''
  if (!objectLabel) return action
  if (/\bonshelf\b|\bon shelf\b/i.test(state)) return `moved a step stool by the ${objectLabel}`
  if (/\b(?:locked|closed|guarded)\b/i.test(state) && /\b(?:built|marked|painted|moved|worked on|helped)\b/i.test(action)) {
    return `pressed the ${objectLabel} button`
  }
  if (/\b(?:fallen|wobbly|loose)\b/i.test(state) && /\b(?:tapped|pressed|marked|painted|built|worked on)\b/i.test(action)) {
    return stateActionPastPhrase(state, objectLabel)
  }
  if (isLivingEntity(context.storyPlan?.problem?.objectKey, objectLabel)) {
    if (/\b(group|team|class|people|friends|children|kids)\b/i.test(objectLabel)) return `guided the ${objectLabel}`
    return `helped the ${objectLabel}`
  }
  if (/\b(?:path|trail|way)\b/i.test(objectLabel)) {
    return action
      .replace(/\bmarked a safe path near the (?:path|trail|way)\b/i, 'marked the safe path')
      .replace(/\bopened the path by the (?:path|trail|way)\b/i, 'opened the path')
  }
  const objectPattern = new RegExp(`\\b(?:the\\s+)?${objectLabel.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i')
  if (
    /\b(?:shared|guided|asked|checked|used|cleared|helped)\b/i.test(action)
    && objectPattern.test(action)
    && state
  ) {
    return stateActionPastPhrase(state, objectLabel)
  }
  return action
}

function addArticleToAttempt(action = '') {
  return clean(action).replace(
    /^(added|placed|steadied|fixed|cleared|moved|opened|pulled|pushed|lifted|held|tapped|pressed|turned|patched|built|painted|rolled|waved|sorted|stacked|carried|cleaned|shined|brightened|smoothed|filled|pumped|finished|matched|tightened|tested|freed|marked|wiggled|loosened|lit)\s+(?!the\b|a\b|an\b|everyone\b|on\b|off\b|near\b|by\b|to\b|with\b|around\b|for\b|at\b|into\b|onto\b)(.+)$/i,
    '$1 the $2',
  )
}

function openingSettingPhrase(settingLabel = '') {
  const setting = stripArticle(settingLabel || '')
  if (!setting) return ''
  if (/\b(?:sky|clouds?|sun|rain|snow)\b/i.test(setting)) return ` under the ${setting}`
  if (/^(?:home|school|camp|practice)$/i.test(setting)) return ` at ${setting}`
  return ` at the ${setting}`
}

function themeAdventurePhrase(identity = {}) {
  const raw = clean(identity.subThemeId || identity.themeId || identity.themeFamily || '')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/\b(?:generic|undefined|null)\b/gi, '')
    .trim()
    .toLowerCase()
  if (!raw || raw === 'story') return ''
  return raw
}

function settingSentence(studentName = 'Student', settingLabel = '', identity = {}) {
  const setting = stripArticle(settingLabel || 'story place')
  const theme = themeAdventurePhrase(identity)
  const adventure = theme ? ` for the ${theme} adventure` : ''
  if (/\b(?:sky|clouds?|sun|rain|snow)\b/i.test(setting)) return `${studentName} is under the ${setting}${adventure}.`
  if (/^(?:home|school|camp|practice)$/i.test(setting)) return `${studentName} is at ${setting}${adventure}.`
  return `${studentName} is at ${withArticle(setting)}${adventure}.`
}

function introSentence(studentName = 'Student', storyPlan = {}) {
  const goalAction = preschoolGoalAction(storyPlan.goal?.actionLabel || storyPlan.goal?.action, {
    storyPlan,
    studentName,
  })
  const setting = storyPlan.setting?.label || defaultSettingForTheme(storyPlan.themeIdentity)
  const action = clean(goalAction || 'start the story')
  const place = openingSettingPhrase(setting)
  return repairStudentVisibleText(`${studentName} was ready to ${action}${place}.`)
}

function chainIdFromChoice(choice = {}) {
  return choice.storyPlanPatch?.problem?.chainId
    || choice.authorityContext?.chain?.chainId
    || choice.authorityContext?.chainId
    || choice.chainId
    || choice.sourceChainId
    || ''
}

function hasStructuredProblemChoice(choice = {}) {
  return Boolean(choice && (
    choice.chainId
    || choice.contextChainId
    || choice.sourceChainId
    || choice.authorityContext?.chain
    || choice.authorityContext?.chainId
    || choice.storyPlanPatch?.problem?.chainId
    || choice.storyPlanPatch?.problem?.objectKey
    || choice.storyPlanPatch?.problem?.objectLabel
  ))
}

function normalizedText(value = '') {
  return clean(value).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
}

function labelListIncludes(labels = [], label = '') {
  const key = normalizedText(label)
  return Boolean(key && labels.some((item) => normalizedText(item) === key))
}

function choiceLabelCandidates(choice = {}) {
  if (!choice) return []
  return [
    choice.storyLabel,
    choice.fullLabel,
    choice.originalLabel,
    choice.actionLabel,
    choice.label,
  ].map(clean).filter(Boolean)
}

function helperAllowedForChain(label = '', allowedHelpers = []) {
  const key = normalizedText(label)
  if (!key || !allowedHelpers?.length) return true
  return allowedHelpers.some((helper) => {
    const helperKey = normalizedText(helper)
    return helperKey && (key === helperKey || key.includes(helperKey) || helperKey.includes(key))
  })
}

function selectedHelperMatchesChain(choice = {}, chain = {}) {
  const actualChainId = chainIdFromChoice(choice)
  const expectedChainId = chain.chainId || ''
  if (actualChainId && expectedChainId && actualChainId === expectedChainId) return true
  return choiceLabelCandidates(choice).some((label) => labelMentionsChain(label, chain))
}

function labelMentionsChain(label = '', chain = {}, extras = []) {
  const text = normalizedText(label)
  if (!text) return false
  const phrases = [
    chain.problemObjectLabel,
    chain.problemObject,
    chain.goalObject,
    ...extras,
  ].filter(Boolean)
  return phrases.some((phrase) => {
    const cleanPhrase = normalizedText(phrase)
    return cleanPhrase && text.includes(cleanPhrase)
  })
}

function attemptMentionsTarget(label = '', chain = {}, location = '') {
  return labelMentionsChain(label, chain, [location, chain.problemLocation])
}

function repairedAttemptLabel(label = '', chain = {}, location = '') {
  const text = clean(label)
  const objectLabel = clean(chain.problemObjectLabel || chain.problemObject || 'story drum')
  if (attemptMentionsTarget(text, chain, location)) {
    return labelMentionsChain(text, { problemObjectLabel: objectLabel, problemObject: chain.problemObject })
      ? text
      : `${text} for the ${objectLabel}`
  }
  const place = clean(location || chain.problemLocation || 'meeting spot')
  const state = clean(chain.problemState)
  if (/broken|dim|quiet/.test(state)) return `check the ${objectLabel}`
  if (/dry|needswater/.test(state)) return `water the ${objectLabel}`
  if (/flat/.test(state)) return `pump the ${objectLabel}`
  if (/confusing/.test(state)) return `sort the ${objectLabel}`
  if (/locked|closed|guarded/.test(state)) return `open the ${objectLabel}`
  if (/blocked|blocking/.test(state)) return `clear the ${objectLabel}`
  if (/stuck/.test(state)) return `free the ${objectLabel}`
  if (/waiting|needinghelp|farfrombase/.test(state)) return `guide the ${objectLabel}`
  if (/spilled|messy/.test(state)) return `clean the ${objectLabel}`
  if (/fallen/.test(state)) return `stand the ${objectLabel} up`
  if (/missing|hidden|lost/.test(state)) return `tap the ${objectLabel}`
  return `tap the ${objectLabel} at the ${place}`
}

function choiceFitsChain(choice = {}, chain = {}, beat = '') {
  const labels = choiceLabelCandidates(choice)
  if (!labels.length) return false
  const expectedChainId = chain.chainId || ''
  const actualChainId = chainIdFromChoice(choice)
  if (expectedChainId && actualChainId && actualChainId !== expectedChainId) return false
  if (expectedChainId && actualChainId === expectedChainId && ['attempt', 'climaxAction', 'solution'].includes(beat)) {
    if (labels.some((label) => labelMentionsChain(label, chain))) return true
    if (beat === 'solution' && labels.some((label) => labelMentionsChain(label, chain, chain.goals || []))) return true
    return false
  }
  if (expectedChainId && actualChainId === expectedChainId) return true
  const chainLabels = {
    attempt: chain.attempts || [],
    climaxAction: chain.climaxSentences || [],
    solution: [...(chain.solutionChoices || []), ...(chain.solutionSentences || [])],
  }[beat] || []
  if (labels.some((label) => labelListIncludes(chainLabels, label))) return true
  if (beat === 'solution') return labels.some((label) => labelMentionsChain(label, chain, chain.goals || []))
  return labels.some((label) => labelMentionsChain(label, chain))
}

function labelForBeatSelection(storyState = {}, chain = {}, beat = '', fallback = '') {
  const choice = storyState[beat]
  if (!choiceFitsChain(choice, chain, beat)) return fallback
  if (beat === 'climaxAction' || beat === 'solution') {
    const visibleLabel = clean(choice?.label || '')
    if (
      visibleLabel
      && stateEndFromSelectedResult(visibleLabel)
      && labelMentionsChain(visibleLabel, chain)
    ) {
      return visibleLabel
    }
  }
  if (beat === 'attempt') return clean(choice.storyLabel || choice.fullLabel || choice.actionLabel || choice.label)
  return clean(choice.storyLabel || choice.fullLabel || choice.label)
}

function chainSupportsStoryGoal(chain = null, storyState = {}, identity = {}) {
  if (!chain) return false
  const choice = buildProblemChoiceFromChain(chain, { ...storyState, themeIdentity: identity })
  return validateProblemChoice(choice, { ...storyState, themeIdentity: identity }).ok
}

function fallbackProblemForTheme(identity = {}, goal = {}) {
  const themeId = identity.themeId || identity.subThemeId || identity.themeFamily || 'unknown-theme'
  const goalLabel = clean(goal?.label || goal?.storyLabel || goal?.actionLabel || goal || '')
  throw new Error(`Missing coherent problem chain for theme "${themeId}" and goal "${goalLabel}". Generic story-plan fallbacks are disabled; add a theme-specific branch or Story Pod.`)
}

export function buildStoryPlan(storyState = {}, options = {}) {
  const studentName = options.studentName || storyState.studentName || storyState.name || 'Student'
  const identity = storyState.themeIdentity?.themeId
    ? storyState.themeIdentity
    : resolveThemeIdentity(storyState.theme || {})
  if (hasStoryPodSelection(storyState)) {
    const podPlan = buildStoryPodPlan(storyState, { ...options, studentName })
    if (podPlan) {
      return repairStoryPlanForRenderability(podPlan, {
        mode: options.renderabilityMode || 'warn-and-repair',
      })
    }
  }
  const repairedGoalLabel = planGoalLabel(storyState, identity, studentName)
  const goalAwareStoryState = {
    ...storyState,
    goal: typeof storyState.goal === 'object'
      ? {
        ...storyState.goal,
        label: repairedGoalLabel,
        storyLabel: repairedGoalLabel,
        fullLabel: repairedGoalLabel,
        actionLabel: repairedGoalLabel,
      }
      : repairedGoalLabel,
  }
  const normalizedGoal = normalizeGoalPhrase(repairedGoalLabel || storyState.goal?.label || storyState.goal, {
    studentName,
    fallbackObjectLabel: 'story drum',
  })
  const selectedChoiceChain = hasStructuredProblemChoice(storyState.problem)
    ? buildChainFromProblemOption(storyState.problem, {
      ...goalAwareStoryState,
      selectedProblem: storyState.problem,
      themeIdentity: identity,
    }, 0)
    : null
  const selectedGoalChain = chainSupportsStoryGoal(selectedChoiceChain, goalAwareStoryState, identity)
    ? selectedChoiceChain
    : null
  const discoveredChain = findProblemChain({ themeIdentity: identity, goal: goalAwareStoryState.goal, problem: storyState.problem })
  const rebuiltProblemChain = storyState.problem
    ? buildChainFromProblemOption(storyState.problem, { ...goalAwareStoryState, themeIdentity: identity }, 0)
    : null
  const candidateChain = [selectedGoalChain, discoveredChain, rebuiltProblemChain]
    .find((candidate) => chainSupportsStoryGoal(candidate, goalAwareStoryState, identity))
  const chain = candidateChain || fallbackProblemForTheme(identity, goalAwareStoryState.goal)
  const rawHero = typeof storyState.hero === 'object' ? storyState.hero : { label: storyState.hero }
  const heroLabel = choiceLabel(storyState.hero)
    || choiceLabel(storyState.selectedHero)
    || defaultHeroForTheme(identity)
  const heroEntity = resolveHeroEntity({ ...rawHero, label: heroLabel, costumeKey: costumeForHero(heroLabel, identity) })
  const selectedSettingLabel = stripArticle(storyState.setting?.label || storyState.selectedSetting?.label || '')
  const chainWasGenerated = (chain.generatedFromOption || chain.generatedFromAdventurePack || /-adventure-/.test(chain.chainId || ''))
    && !chain.sourceStructuredChain
  const settingLabel = selectedSettingLabel || stripArticle(chain.problemLocation || defaultSettingForTheme(identity))
  const safeGoalLabel = safeGoalObjectLabel(normalizedGoal, chain)
  const safeGoalObjectKey = objectKeyFromLabel(safeGoalLabel || chain.problemObjectLabel || chain.problemObject)
  const goalObject = normalizeStoryObjectEntity(storyState.goal?.objectLabel || safeGoalLabel || chain.problemObjectLabel || storyState.goal?.label, {
    objectKey: safeGoalObjectKey,
    objectLabel: safeGoalLabel || chain.problemObjectLabel,
  })
  const selectedHelperLabel = choiceLabel(storyState.helper)
  const helperLabel = selectedHelperLabel
    && !isGenericHelperLabel(selectedHelperLabel)
    && (helperAllowedForChain(selectedHelperLabel, chain.helpers) || selectedHelperMatchesChain(storyState.helper, chain) || isTeacherLikeHelper(selectedHelperLabel))
    ? selectedHelperLabel
    : repairHelperLabel(storyState.helper || chain.helpers?.[0], {
    themeIdentity: identity,
    goalObjectKey: normalizedGoal.objectKey || goalObject.objectKey,
    problemObjectKey: chain.problemObject,
    problemObjectLabel: chain.problemObjectLabel,
    fallbackHelper: chain.helpers?.[0],
    allowedHelpers: chain.helpers,
    heroLabel,
  })
  const selectedClimaxLabel = labelForBeatSelection(storyState, chain, 'climaxAction', '')
  const selectedSolutionLabel = labelForBeatSelection(storyState, chain, 'solution', '')
  const selectedStateEnd = stateEndFromSelectedResult(selectedClimaxLabel) || stateEndFromSelectedResult(selectedSolutionLabel)
  const climaxSentence = climaxSentenceFromSelection(
    selectedClimaxLabel,
    chain.climaxSentences?.[0] || `At last, the ${chain.problemObjectLabel || 'story drum'} was ready.`,
    studentName,
  )
  const problemObjectLabel = chain.problemObjectLabel || chain.problemObject || 'story drum'
  const climaxStateEnd = clean(selectedStateEnd || chain.scene?.stateEnd || 'ready')
  const resolvedClimaxSentence = selectedStateEnd
    ? stateEndClimaxSentence(studentName, problemObjectLabel, climaxStateEnd)
    : textMentions(climaxSentence, problemObjectLabel) && textMentionsSolvedState(climaxSentence, chain.problemState, climaxStateEnd)
    ? climaxSentence
    : stateEndClimaxSentence(studentName, problemObjectLabel, climaxStateEnd)
  const solutionSentence = solutionSentenceFromSelection(
    selectedSolutionLabel,
    chain.solutionSentences?.[0] || 'Now Student could help safely.',
    studentName,
  )
  const goalAction = preschoolGoalAction(storyActionPhrase(
    storyState.goal?.storyLabel || storyState.goal?.fullLabel || storyState.goal?.label || chain.goals?.[0] || normalizedGoal.actionLabel,
    studentName,
    `start fun with the ${goalObject.objectLabel}`,
  ), {
    themeIdentity: identity,
    problemObjectLabel: chain.problemObjectLabel,
    studentName,
  })
  const goalSentence = goalSentenceFor(studentName, goalAction, goalObject.objectLabel)
  const rawProblemLocation = chainWasGenerated && selectedSettingLabel ? selectedSettingLabel : chain.problemLocation
  const problemLocation = repairLocation(rawProblemLocation, {
    themeIdentity: identity,
    problemObjectKey: chain.problemObject,
    problemState: chain.problemState,
    goalObjectKey: normalizedGoal.objectKey || goalObject.objectKey,
    entityType: chain.problemEntityType || entityTypeFor(chain.problemObject, chain.problemObjectLabel),
  })
  const problemSentenceSource = chain.problemSentence && chain.problemLocation && chain.problemLocation !== problemLocation
    ? chain.problemSentence.replace(new RegExp(`\\b${escapeRegExp(chain.problemLocation)}\\b`, 'gi'), problemLocation)
    : chain.problemSentence
  const attemptLabel = repairedAttemptLabel(
    labelForBeatSelection(storyState, chain, 'attempt', chain.attempts?.[0] || ''),
    chain,
    problemLocation,
  )
  const resolvedProblemSentence = ensureProblemStakeSentence(problemSentenceSource, {
    studentName,
    goalAction,
    themeIdentity: identity,
    problemObjectLabel,
    stake: chain.stake,
    fallback: `The ${chain.problemObjectLabel || 'story drum'} was ${chain.problemState || 'wobbly'} near the ${problemLocation}.`,
  })
  const resolvedSolutionSentence = preschoolSolutionSentence(
    repairedSolutionSentence(solutionSentence, chain, goalAction, studentName),
    {
      studentName,
      goalAction,
    problemObjectLabel,
    },
  )
  const spriteRigPack = buildSpriteRigPack(identity, {
    studentName,
    heroActorKey: heroEntity.actorKey,
    helperLabel,
    propKey: chain.problemObject,
    propLabel: chain.problemObjectLabel || chain.problemObject,
  })

  const plan = {
    themeIdentity: identity,
    hero: {
      label: heroLabel,
      role: heroLabel,
      costumeKey: heroEntity.costumeKey || costumeForHero(heroLabel, identity),
      entityType: heroEntity.entityType,
      actorKey: heroEntity.actorKey,
      renderMode: heroEntity.renderMode,
    },
    setting: {
      label: settingLabel,
      backgroundKey: backgroundForTheme(identity, settingLabel),
    },
    goal: {
      actionKey: chain.goalAction || normalizedGoal.actionKey || objectKeyFromLabel(goalAction),
      actionLabel: goalAction,
      action: goalAction,
      objectKey: goalObject.objectKey || normalizedGoal.objectKey,
      objectLabel: goalObject.objectLabel || safeGoalLabel || normalizedGoal.objectLabel,
      sentence: goalSentence,
    },
    problem: {
      chainId: chain.chainId,
      objectKey: chain.problemObject,
      objectLabel: problemObjectLabel,
      entityType: chain.problemEntityType || entityTypeFor(chain.problemObject, chain.problemObjectLabel),
      state: chain.problemState,
      location: problemLocation,
      locationKey: objectKeyFromLabel(problemLocation),
      locationLabel: problemLocation,
      sentence: resolvedProblemSentence,
      stake: chain.stake || '',
      scene: chain.scene,
    },
    helper: {
      label: helperLabel,
      role: helperLabel,
      costumeKey: costumeForHelper(helperLabel, identity),
      compatibleWithProblem: helperAllowedForChain(helperLabel, chain.helpers),
    },
    attempt: {
      actionKey: objectKeyFromLabel(attemptLabel),
      actionLabel: attemptLabel,
      label: attemptLabel,
      sentence: childLedAttemptSentence({
        attemptLabel,
        studentName,
        helperLabel,
        storyPlan: { problem: { objectLabel: problemObjectLabel, state: chain.problemState } },
      }),
      targetObjectKey: chain.problemObject,
      targetObjectLabel: problemObjectLabel,
      locationKey: objectKeyFromLabel(problemLocation),
      locationLabel: problemLocation,
      location: problemLocation,
    },
    climax: {
      actionKey: chain.scene?.actionType || 'help',
      sentence: childCausedClimaxSentence(sentenceWithStudent(resolvedClimaxSentence, studentName), studentName),
      targetObjectKey: chain.problemObject,
      targetObjectLabel: problemObjectLabel,
      stateStart: chain.scene?.stateStart || chain.problemState,
      stateEnd: climaxStateEnd,
      locationKey: objectKeyFromLabel(problemLocation),
      locationLabel: problemLocation,
      location: problemLocation,
    },
    solution: {
      actionKey: chain.goalAction || normalizedGoal.actionKey || 'complete',
      sentence: sentenceWithStudent(resolvedSolutionSentence, studentName),
      goalCompleted: true,
    },
    ending: {
      feeling: preschoolFeeling(storyState.endingFeeling?.label || 'proud'),
      sentence: `${studentName} feels ${preschoolFeeling(storyState.endingFeeling?.label || 'proud')}.`,
    },
    meta: {
      studentName,
      chain,
      characterConsistencyKey: spriteRigPack.characterConsistencyKey,
      storyTextVariant: options.storyTextVariant || storyState.storyTextVariant || pickStoryVariant(),
    },
    spriteRigPack,
    playbackManifest: {
      version: 1,
      modeSupport: ['touch', 'eyeGaze', 'level3'],
      vocals: { provider: 'browserSpeechSynthesis', syncedByScene: true },
      sceneNavigation: true,
      spriteRigId: spriteRigPack.id,
    },
    seasonalObjectKey: chain.seasonalObjectKey,
    decoratedTreeAllowed: chain.decoratedTreeAllowed === true,
    scene: {
      backgroundKey: chain.scene?.backgroundKey || backgroundForTheme(identity, problemLocation),
      propKey: chain.scene?.propKey || chain.problemObject,
      propLabel: problemObjectLabel,
      actionType: chain.scene?.actionType || 'help',
      stateStart: chain.scene?.stateStart || chain.problemState || 'ready',
      stateEnd: climaxStateEnd,
    },
  }

  return repairStoryPlanForRenderability(plan, {
    mode: options.renderabilityMode || 'warn-and-repair',
  })
}

export function buildStoryFromPlan(name = 'Student', storyPlan = {}) {
  return buildBlueprintStoryFromPlan(name, storyPlan)
  const studentName = name || storyPlan.meta?.studentName || 'Student'
  const helperLabel = stripArticle(storyPlan.helper?.label || 'story helper')
  const fallbackLocation = repairLocation('', {
    themeIdentity: storyPlan.themeIdentity,
    problemObjectKey: storyPlan.problem?.objectKey || 'brightButton',
    problemState: storyPlan.problem?.state || 'stuck',
    goalObjectKey: storyPlan.goal?.objectKey,
  })
  const lineMeta = {
    storyPlanId: storyPlan.problem?.chainId || 'story-plan',
    sourceChainId: storyPlan.problem?.chainId || '',
    heroEntityType: storyPlan.hero?.entityType || 'humanRole',
    heroActorKey: storyPlan.hero?.actorKey || 'student',
    studentRenderMode: storyPlan.hero?.renderMode || 'humanCostume',
    problemObjectKey: storyPlan.problem?.objectKey || '',
    problemObjectLabel: storyPlan.problem?.objectLabel || '',
    problemState: storyPlan.problem?.state || '',
    actionKey: storyPlan.scene?.actionType || storyPlan.goal?.actionKey || '',
    propKey: storyPlan.scene?.propKey || storyPlan.problem?.objectKey || '',
    backgroundKey: storyPlan.scene?.backgroundKey || storyPlan.setting?.backgroundKey || '',
    scene: storyPlan.scene || storyPlan.problem?.scene || {},
  }
  const goalAction = preschoolGoalAction(storyPlan.goal?.actionLabel || storyPlan.goal?.action, { storyPlan, studentName })
  const goalLine = repairStudentVisibleText(`${studentName} wants to ${goalAction}.`)
  const problemLine = ensureProblemStakeSentence(storyPlan.problem?.sentence, {
    storyPlan,
    studentName,
    goalAction,
    fallback: `Something needed help near the ${fallbackLocation}.`,
  })
  const attemptLine = childLedAttemptSentence({
    attemptLabel: storyPlan.attempt?.label || storyPlan.attempt?.actionLabel || 'tap the story drum',
    studentName,
    helperLabel,
    storyPlan,
  })
  const climaxLine = childCausedClimaxSentence(storyPlan.climax?.sentence || 'At last, the story drum was ready.', studentName, storyPlan)
  const solutionLine = preschoolSolutionSentence(storyPlan.solution?.sentence, {
    storyPlan,
    studentName,
    goalAction,
  })
  const endingLine = endingPayoffSentence(storyPlan, studentName, goalAction)
  return [
    { text: introSentence(studentName, storyPlan), image: null, beat: 'intro' },
    { text: `${studentName} is ${withArticle(preschoolHeroLabel(storyPlan.hero?.label || 'story helper'))}${heroVariantDetail(storyPlan)}.`, image: null, beat: 'hero' },
    { text: settingSentence(studentName, storyPlan.setting?.label || storyPlan.problem?.locationLabel || storyPlan.problem?.location || defaultSettingForTheme(storyPlan.themeIdentity), storyPlan.themeIdentity), image: null, beat: 'setting' },
    { text: goalLine || `${studentName} wants to help.`, image: null, beat: 'goal' },
    { text: problemLine, image: null, beat: 'problem' },
    { text: helperIdeaSentence(storyPlan, helperLabel, studentName), image: null, beat: 'helper' },
    { text: attemptLine, image: null, beat: 'attempt' },
    { text: climaxLine, image: null, beat: 'climaxAction' },
    { text: solutionLine, image: null, beat: 'solution' },
    { text: endingLine, image: null, beat: 'endingFeeling' },
  ].map((line) => ({
    ...line,
    polishedText: line.text,
    storyPlan,
    ...lineMeta,
  }))
}

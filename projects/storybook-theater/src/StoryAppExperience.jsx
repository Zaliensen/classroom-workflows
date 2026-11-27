import { Suspense, lazy, useEffect, useMemo, useRef, useState } from "react"
import NameScreen from "./components/NameScreen"
import ChoiceScreen from "./components/ChoiceScreen"
import ModeSelectScreen from "./components/ModeSelectScreen"
import TouchChoiceCountScreen from "./components/TouchChoiceCountScreen"
import AuthorLoadingTheater from "./components/AuthorLoadingTheater"
import { EngagementProvider } from "./engagement/EngagementProvider"
import KeyboardSafetyLayer from "./engagement/KeyboardSafetyLayer"
import { DEFAULT_ENGAGEMENT_SETTINGS } from "./engagement/engagementSettings"
import useBackgroundMusic from "./utils/useBackgroundMusic"
import { autoFixLevel3Story } from "./storyEngine/level3Quality"
import {
  convertTwoChoiceToLevel3Seed,
  validateLevel3StructuredState,
} from "./storyEngine/level3StructuredData"
import { validateTwoChoicePair } from "./storyEngine/twoChoiceValidation"
import { buildThemePackFromLibrary, hasThemeContent, getThemeLibraryObjects } from "./storyEngine/themeContentLibrary"
import { buildStoryContextFrame, getAttemptOptionsForProblem, getAttemptPromptForProblem } from "./storyEngine/contextReader"
import { repairStoryContextFrame } from "./storyEngine/contextRepair"
import {
  getCompatibleProblemStates,
  labelForContextObject,
  normalizeProblemObjectKey,
  normalizeProblemState,
} from "./storyEngine/contextRules"
import {
  buildAuthoritativeStoryContext,
  buildContextThemePack,
  filterContextSafeOptions,
  getAttemptPromptForAuthoritativeContext,
  getContextChoicesForBeat,
  mergeContextValidatedBeats,
  repairAuthoritativeStoryContext,
  resolveThemeIdentity as resolveContextThemeIdentity,
} from "./storyEngine/storyContextAuthority"
import { repairStudentVisibleText } from "./storyEngine/storyContextReplacementRules"
import {
  buildStoryFromPlan,
  buildStoryPlan,
  repairStoryPlan,
  validateStoryPlan,
} from "./storyEngine/storyBuildApi"
import { repairHelperLabel } from "./storyEngine/storyPlanBuilder"
import { buildProblemChoicesForStoryContext, buildProblemChoicesFromLegacyOptions } from "./storyEngine/problemChoiceBuilder"
import { getAdventureChoicesForBeat } from "./storyEngine/adventureWorldPacks"
import { createStoryPodRound } from "./storyEngine/storyPodEngine"
import { getExactThemeStoryTree } from "./storyEngine/exactThemeStoryTrees"
import { themeChoices } from "./storyEngine/themeChoices"
import { storyBeats } from "./storyEngine/storyBeats"
import {
  getPreschoolPromptForBeat,
  repairPreschoolChoice,
  repairPreschoolChoicesForBeat,
  repairThemeChoiceLabel,
} from "./storyEngine/preschoolChoiceRules"
import {
  contextualAliases,
  contextualTagMap,
  contextualThemePacks,
  legacyThemePacks,
  themeAnimationRules,
  themeFamilyTagMap,
} from "./storyEngine/legacyThemePacks"
import { filterValidChoicesForBeat, getChainChoicesForBeat } from "./storyEngine/choiceAuthority"
import { generateAuthoredStoryBook } from "./storyEngine/storyAuthorClient"
import { CAMERA_ENABLED, PUBLICATION_READER } from "./publicationConfig.js"
import { storyBookToStoryLines } from "./storyEngine/storyBookComposer"

export { themeChoices, storyBeats }

const MIN_THEME_BEAT_OPTIONS = 12
const MIN_EXACT_THEME_BEAT_OPTIONS = 6
const StoryScreen = lazy(() => import("./components/StoryScreen"))

function slugify(value) {
  return String(value).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}






const iconKeywordRules = [
  ['crystal ball', '🔮'],
  ['treasure|gem|crystal', '💎'],
  ['map|star map|treasure map', '🗺️'],
  ['compass', '🧭'],
  ['trail|path|walk|follow|hike|climb', '🥾'],
  ['forest|woods|pine', '🌲'],
  ['tree|leaf|garden|grove', '🌳'],
  ['river|creek|stream|bank|waterfall', '🏞️'],
  ['fire|flame|burn', '🔥'],
  ['water|drink|flow|splash', '💧'],
  ['snow|snowy|snowman|blizzard', '❄️'],
  ['ice|icy|frozen', '🧊'],
  ['sun|sunny|hot|heat|shade', '☀️'],
  ['sand|desert|cactus|oasis|dune', '🏜️'],
  ['storm|thunder|rain|rainy', '⛈️'],
  ['wind|windy', '💨'],
  ['cloud|cloudy|sky', '☁️'],
  ['star|sparkle', '⭐'],
  ['rocket|starship|spaceship', '🚀'],
  ['robot|bot|machine', '🤖'],
  ['chef|cook|kitchen', '👨‍🍳'],
  ['food|snack|treat|meal|ingredient', '🍽️'],
  ['pizza', '🍕'],
  ['soccer|\\bball\\b', '⚽'],
  ['basketball', '🏀'],
  ['baseball', '⚾'],
  ['team|together|share', '🤝'],
  ['coach|cheer', '📣'],
  ['book|read|library', '📘'],
  ['school|class|classroom', '🏫'],
  ['helper|help|rescue|support', '🙋'],
  ['friend|kind|happy', '🙂'],
  ['animal|paw|tracks', '🐾'],
  ['bird', '🐦'],
  ['dog|puppy', '🐶'],
  ['cat|kitten', '🐱'],
  ['wizard|sorcerer|mage', '🧙'],
  ['dragon', '🐉'],
  ['castle|tower|royal', '🏰'],
  ['pirate', '🏴‍☠️'],
  ['boat|ship|sail|harbor', '⛵'],
  ['music|song|band|note', '🎵'],
  ['paint|art|draw', '🎨'],
  ['tool|fix|repair|broken|build|builder', '🔧'],
  ['doctor|hospital|medical|care', '🩺'],
  ['construction|hard hat|worker', '👷'],
  ['puzzle|riddle|clue|solve', '🧩'],
  ['key|unlock|door', '🗝️'],
  ['bridge', '🌉'],
  ['home|house', '🏡'],
  ['light|lantern|glow', '🏮'],
  ['engine|power|code|computer', '💻'],
  ['bowl|spill|spilled', '🥣'],
  ['clean|mess|wash', '🧽'],
  ['safe|shield|protect', '🛡️'],
  ['moon', '🌕'],
  ['planet', '🪐'],
  ['alien', '👽'],
  ['astronaut', '👩‍🚀'],
  ['astronaut|pilot|captain|ranger|guide|scout|chef|teacher|scientist|player|climber|builder|keeper|reader|watcher|caretaker|collector|referee|waiter|baker|librarian|doctor|nurse', '🧑'],
  ['bench|field|court|room|kitchen|station|base|ship|bridge|trail|path|corner|table|counter|cove|harbor|cave|camp|hill|pond|beach|reef|street|playground|garden|tower', '📍'],
  ['want|goal|reach|learn|make|share|score|protect|find|help|solve|fix|cross|build|follow|save|bring|study', '🎯'],
  ['missing|lost|broken|stuck|blocked|tricky|storm|wind|rain|dark|hungry|tired|worried|danger|spill|mess|alarm|question', '⚠️'],
  ['look|search|check|try|practice|clean|repair|read|free|move|wait|follow|light|water|share|restart|unlock', '🛠️'],
  ['found|fixed|solved|helped|scored|opened|saved|cleared|made|guided|finished|protected|reached', '🌟'],
  ['proud|happy|safe|calm|kind|excited|thankful|brave|hopeful|relaxed', '😊'],
  ['snow|ice|arctic|cold|winter', '❄️'],
  ['desert|sand|cactus|oasis', '🏜️'],
  ['forest|tree|leaf|creek|seed|garden|jungle', '🌲'],
  ['ocean|sea|reef|wave|boat|harbor|shell', '🌊'],
  ['pirate|treasure|ship|anchor', '🏴‍☠️'],
  ['space|star|moon|planet|rocket|signal', '🚀'],
  ['school|class|book|library|teacher|pencil', '📚'],
  ['science|lab|robot|code|gadget|machine', '🔬'],
  ['sport|team|ball|score|coach|field|court|game', '⚽'],
  ['pizza|food|chef|kitchen|recipe|snack|treat|ingredient', '🍕'],
  ['volcano|lava|fire|ash|steam', '🌋'],
  ['castle|knight|dragon|royal|wizard', '🏰'],
  ['weather|cloud|wind|rain|storm|sun|sky', '🌦️'],
  ['animal|pet|zoo|bird|bug|farm|dinosaur', '🐾'],
  ['train|airport|airplane|car|road|station', '🚆'],
  ['music|band|song|stage|dance', '🎵'],
  ['holiday|party|gift|celebration|birthday', '🎉'],
]

const beatIconMap = {
  hero: '🧑',
  setting: '📍',
  goal: '🎯',
  problem: '⚠️',
  helper: '🤝',
  attempt: '🛠️',
  climaxAction: '🌟',
  solution: '✅',
  endingFeeling: '😊',
}

const familyIconMap = {
  adventure: '🧭',
  animals: '🐾',
  castle: '🏰',
  community: '🏘️',
  desert: '🏜️',
  food: '🍕',
  future: '🤖',
  holiday: '🎉',
  music: '🎵',
  ocean: '🌊',
  pirate: '🏴‍☠️',
  school: '📚',
  science: '🔬',
  sky: '☁️',
  snow: '❄️',
  space: '🚀',
  sports: '⚽',
  toy: '🧸',
  volcano: '🌋',
  weather: '🌦️',
}

const beatAlternativeIcons = {
  hero: ['🧑', '🙋', '🧭', '👷', '👨‍🍳', '🤖', '👩‍🚀', '🧑‍🏫', '🧑‍🔬', '🏃'],
  setting: ['📍', '🏫', '🌲', '🏞️', '🏰', '🚀', '🏜️', '🌊', '🏡', '🌉'],
  goal: ['🎯', '⭐', '🗺️', '🤝', '🏁', '🛡️', '💎', '📘', '🍽️', '🔧'],
  problem: ['⚠️', '❓', '🧩', '💨', '🔥', '🔧', '🗝️', '🌧️', '🧽', '🚧'],
  helper: ['🤝', '🙋', '🙂', '📣', '🧑‍🏫', '👷', '🩺', '🧭', '🤖', '🦸'],
  attempt: ['🛠️', '🔎', '🥾', '🧽', '🔧', '🧩', '💧', '🤝', '📘', '🏗️'],
  climaxAction: ['🌟', '✅', '🏁', '💡', '🧩', '🔎', '🛡️', '🎉', '🗝️', '⭐'],
  solution: ['✅', '🏁', '🛡️', '🏡', '⭐', '🤝', '🔧', '🎉', '📘', '🍽️'],
  endingFeeling: ['😊', '🏅', '😌', '🛡️', '🙏', '🤩', '🌟', '🙂'],
}

const UNIVERSAL_STORY_TONE_OPTIONS = [
  { id: 'happy', label: 'Happy', feeling: 'happy', image: '😊', tone: 'warm and happy' },
  { id: 'excited', label: 'Excited', feeling: 'excited', image: '🤩', tone: 'bright and excited' },
  { id: 'surprised', label: 'Surprised', feeling: 'surprised', image: '😮', tone: 'playfully surprised' },
  { id: 'silly', label: 'Silly', feeling: 'silly', image: '😄', tone: 'silly and playful' },
  { id: 'brave', label: 'Brave', feeling: 'brave', image: '🌟', tone: 'brave and kind' },
  { id: 'cozy', label: 'Cozy', feeling: 'cozy', image: '🧸', tone: 'cozy and gentle' },
  { id: 'calm', label: 'Calm', feeling: 'calm', image: '😌', tone: 'calm and soft' },
  { id: 'proud', label: 'Proud', feeling: 'proud', image: '🏅', tone: 'proud and cheerful' },
  { id: 'kind', label: 'Kind', feeling: 'kind', image: '🤝', tone: 'kind and caring' },
  { id: 'curious', label: 'Curious', feeling: 'curious', image: '🔎', tone: 'curious and bright' },
]

const beatAnimationMap = {
  hero: 'character',
  setting: 'place',
  goal: 'goal',
  problem: 'problem',
  helper: 'helping',
  attempt: 'action',
  climaxAction: 'celebration',
  solution: 'resolved',
  endingFeeling: 'celebration',
}

const choiceAnimationRules = [
  ['find|look|search|missing|lost|clue|map', 'searching'],
  ['walk|follow|trail|path|cross|reach|climb|travel', 'walking'],
  ['help|share|support|friend|team|rescue|care', 'helping'],
  ['clean|spill|mess|wash', 'cleaning'],
  ['build|make|construct|create', 'building'],
  ['fix|repair|broken|tool|engine|machine', 'repairing'],
  ['score|ball|soccer|basketball|baseball|game', 'ball-bounce'],
  ['cook|chef|kitchen|food|pizza|snack|recipe|treat', 'cooking'],
  ['fly|rocket|space|airplane|starship', 'flying'],
  ['swim|ocean|sea|water|reef|boat', 'swimming'],
  ['read|book|school|class|library|study', 'reading'],
  ['paint|art|draw', 'painting'],
  ['music|song|band|dance', 'music-notes'],
  ['storm|rain|wind|cloud|weather', 'storm'],
  ['fire|lava|volcano', 'fire-safety'],
  ['snow|ice|winter|cold', 'snow'],
  ['happy|proud|excited|thankful|brave|safe|calm', 'celebration'],
]

const costumeKeywordRules = [
  ['chef|food|pizza|kitchen|cook|snack|recipe', { key: 'food', icon: '🍕', hat: '👨‍🍳', accessory: '🍽️', prop: '🥄', source: 'choice' }],
  ['pirate|treasure|ship|anchor', { key: 'pirate', icon: '🏴‍☠️', hat: '🏴‍☠️', accessory: '🗺️', prop: '💎', source: 'choice' }],
  ['space|rocket|astronaut|planet|moon|star|alien', { key: 'space', icon: '🚀', hat: '👩‍🚀', accessory: '🪐', prop: '⭐', source: 'choice' }],
  ['sport|team|ball|coach|score|field|court|game', { key: 'sports', icon: '⚽', hat: '🏅', accessory: '🎽', prop: '⚽', source: 'choice' }],
  ['school|book|read|class|teacher|library|pencil', { key: 'school', icon: '📚', hat: '🎓', accessory: '🎒', prop: '📘', source: 'choice' }],
  ['doctor|hospital|medical|care', { key: 'medical', icon: '🩺', hat: '⛑️', accessory: '🩺', prop: '🤝', source: 'choice' }],
  ['builder|build|fix|repair|tool|construction|broken', { key: 'community', icon: '🔧', hat: '👷', accessory: '🦺', prop: '🔧', source: 'choice' }],
  ['forest|nature|trail|explorer|ranger|jungle|tree|garden', { key: 'forest', icon: '🌲', hat: '🧢', accessory: '🎒', prop: '🥾', source: 'choice' }],
  ['snow|ice|winter|cold|arctic', { key: 'snow', icon: '❄️', hat: '🧣', accessory: '🧥', prop: '🧊', source: 'choice' }],
  ['music|song|band|dance', { key: 'music', icon: '🎵', hat: '🎧', accessory: '🎤', prop: '🎵', source: 'choice' }],
  ['art|paint|draw', { key: 'magic', icon: '🎨', hat: '🧢', accessory: '🎨', prop: '🖌️', source: 'choice' }],
  ['robot|future|gadget|drone|code', { key: 'robot', icon: '🤖', hat: '🤖', accessory: '⚙️', prop: '💻', source: 'choice' }],
  ['superhero|hero|power', { key: 'sports', icon: '🦸', hat: '🦸', accessory: '🦸', prop: '⭐', source: 'choice' }],
  ['ocean|sea|boat|water|reef|swim|harbor', { key: 'ocean', icon: '🌊', hat: '⛵', accessory: '🥽', prop: '💧', source: 'choice' }],
  ['castle|knight|shield|royal', { key: 'castle', icon: '🏰', hat: '🪖', accessory: '🛡️', prop: '🗝️', source: 'choice' }],
  ['dragon|magic|fairy|wizard|spell', { key: 'magic', icon: '✨', hat: '🧙', accessory: '✨', prop: '🪄', source: 'choice' }],
]

const genericLabelPatterns = [
  /\bstory trail\b/i,
  /\bstarting spot\b/i,
  /\bmeeting spot\b/i,
  /\bmap reader\b/i,
  /\bteam(?:mate| leader)?\b/i,
  /\b(?:key|box|book|gift|map|clue|trail marker|crystal)\s+(?:finder|opener|helper|friend)\b/i,
  /\b(?:cheese|serving|snack|slice|topping|recipe)\s+(?:leader|friend|helper|buddy)\b/i,
  /\b(?:friend|buddy|helper|assistant|ally|companion|pal|leader|finder|opener)\b$/i,
  /^(?:helper|friend)$/i,
]

const helperLikeHeroPattern = /\b(?:helper|friend|buddy|assistant|ally|companion|pal)\b/i

const safeHeroReplacementPools = {
  adventure: ['camp ranger', 'bridge builder', 'park ranger', 'trail builder', 'rope climber', 'nature scout'],
  animals: ['animal caretaker', 'habitat keeper', 'zookeeper', 'animal rescuer'],
  castle: ['brave knight', 'wise wizard', 'royal scout', 'spell learner'],
  community: ['crossing guard', 'park ranger', 'town worker', 'safety captain', 'park planner', 'garden keeper'],
  food: ['chef', 'waiter', 'baker', 'cook'],
  future: ['robot explorer', 'city coder', 'gadget builder', 'tech inventor'],
  game: ['game coach', 'puzzle designer', 'arcade guide', 'team captain'],
  holiday: ['party planner', 'gift wrapper', 'decorator', 'event host'],
  music: ['singer', 'band director', 'beat maker', 'stage performer'],
  ocean: ['lifeguard', 'boat captain', 'reef keeper', 'sea explorer'],
  pirate: ['ship captain', 'treasure mapper', 'navigator', 'sailor'],
  school: ['classroom teacher', 'librarian', 'lesson learner', 'teacher assistant'],
  science: ['young scientist', 'lab explorer', 'idea maker', 'robot designer'],
  sky: ['cloud scout', 'weather watcher', 'pilot', 'sky guide'],
  space: ['space pilot', 'astronaut', 'robot engineer', 'rocket captain'],
  sports: ['coach', 'team captain', 'referee', 'goalie'],
  toy: ['toy maker', 'block builder', 'shop clerk', 'game designer'],
  villain: ['mastermind', 'henchman', 'lair guard', 'spy', 'trap builder', 'lookout'],
  weather: ['weather watcher', 'umbrella guide', 'storm spotter', 'cloud scout'],
}

const heroPhraseReplacements = [
  [/cheese\s+(?:leader|friend|buddy|helper|assistant|ally|companion|finder|opener|captain|guide|scout)/i, 'pizza chef'],
  [/serving\s+(?:leader|friend|buddy|helper|assistant|ally|companion|finder|opener|captain|guide|scout)/i, 'waiter'],
  [/slice\s+(?:leader|friend|buddy|helper|assistant|ally|companion|finder|opener|captain|guide|scout)/i, 'waiter'],
  [/topping\s+(?:leader|friend|buddy|helper|assistant|ally|companion|finder|opener|captain|guide|scout)/i, 'pizza chef'],
  [/snack\s+(?:leader|friend|buddy|helper|assistant|ally|companion|finder|opener|captain|guide|scout)/i, 'chef'],
  [/recipe\s+(?:leader|friend|buddy|helper|assistant|ally|companion|finder|opener|captain|guide|scout)/i, 'baker'],
  [/whistle\s+(?:leader|friend|buddy|helper|assistant|ally|companion|finder|opener|captain|guide|scout)/i, 'referee'],
  [/goal\s+(?:leader|friend|buddy|helper|assistant|ally|companion|finder|opener|captain|guide|scout)/i, 'coach'],
  [/ball\s+(?:leader|friend|buddy|helper|assistant|ally|companion|finder|opener|captain|guide|scout)/i, 'coach'],
  [/score\s+(?:leader|friend|buddy|helper|assistant|ally|companion|finder|opener|captain|guide|scout)/i, 'referee'],
  [/birthday\s+(?:friend|buddy|helper|assistant|ally|companion|leader|finder|opener)/i, 'birthday planner'],
  [/dance\s+(?:friend|buddy|helper|assistant|ally|companion|explorer|leader|finder|opener)/i, 'dance instructor'],
  [/party\s+(?:friend|buddy|helper|assistant|ally|companion|explorer|leader|finder|opener)/i, 'party planner'],
  [/music\s+(?:friend|buddy|helper|assistant|ally|companion|explorer|leader|finder|opener)/i, 'music teacher'],
  [/stage\s+(?:friend|buddy|helper|assistant|ally|companion|explorer)/i, 'dancer'],
  [/robot\s+(?:helper|buddy|friend|assistant|ally|companion)/i, 'robot explorer'],
  [/sky\s+(?:helper|friend|buddy|assistant|ally|companion)/i, 'sky explorer'],
  [/cloud\s+(?:helper|friend|buddy|assistant|ally|companion)/i, 'cloud scout'],
  [/kitchen\s+(?:helper|friend|buddy|assistant|ally|companion|leader|finder|opener)/i, 'chef'],
  [/lab\s+(?:helper|friend|buddy|assistant|ally|companion)/i, 'lab explorer'],
  [/class\s+(?:helper|friend|buddy|assistant|ally|companion|leader)/i, 'teacher assistant'],
  [/school\s+(?:helper|friend|buddy|assistant|ally|companion|leader)/i, 'teacher assistant'],
  [/animal\s+(?:helper|friend|buddy|assistant|ally|companion)/i, 'animal caretaker'],
  [/rescue\s+(?:helper|friend|buddy|assistant|ally|companion)/i, 'rescue captain'],
  [/castle\s+(?:helper|friend|buddy|assistant|ally|companion)/i, 'royal scout'],
  [/neighborhood\s+(?:helper|friend|buddy|assistant|ally|companion)/i, 'town worker'],
  [/party\s+(?:helper|friend|buddy|assistant|ally|companion)/i, 'party planner'],
  [/celebration\s+(?:helper|friend|buddy|assistant|ally|companion|leader)/i, 'event host'],
  [/song\s+(?:helper|friend|buddy|assistant|ally|companion|leader)/i, 'singer'],
  [/stage\s+(?:helper|friend|buddy|assistant|ally|companion)/i, 'stage performer'],
  [/wave\s+(?:helper|friend|buddy|assistant|ally|companion)/i, 'wave rider'],
  [/boat\s+(?:helper|friend|buddy|assistant|ally|companion)/i, 'boat captain'],
  [/treasure\s+(?:helper|friend|buddy|assistant|ally|companion)/i, 'treasure seeker'],
  [/level\s+(?:helper|friend|buddy|assistant|ally|companion)/i, 'level explorer'],
  [/toy\s+(?:helper|friend|buddy|assistant|ally|companion)/i, 'toy maker'],
  [/weather\s+(?:helper|friend|buddy|assistant|ally|companion)/i, 'weather watcher'],
  [/umbrella\s+(?:helper|friend|buddy|assistant|ally|companion)/i, 'umbrella guide'],
  [/goal\s+(?:helper|friend|buddy|assistant|ally|companion)/i, 'goal scorer'],
  [/star\s+(?:helper|friend|buddy|assistant|ally|companion)/i, 'star explorer'],
  [/future\s+(?:helper|friend|buddy|assistant|ally|companion)/i, 'tech inventor'],
  [/river\s+(?:helper|friend|buddy|assistant|ally|companion)/i, 'river explorer'],
  [/creek\s+(?:helper|friend|buddy|assistant|ally|companion)/i, 'creek explorer'],
  [/island\s+(?:helper|friend|buddy|assistant|ally|companion)/i, 'island explorer'],
  [/winter\s+(?:helper|friend|buddy|assistant|ally|companion)/i, 'snow explorer'],
  [/polar\s+(?:helper|friend|buddy|assistant|ally|companion)/i, 'polar explorer'],
  [/fire\s+(?:helper|friend|buddy|assistant|ally|companion)/i, 'fire captain'],
  [/camp\s+(?:helper|friend|buddy|assistant|ally|companion|leader)/i, 'camp ranger'],
  [/rope\s+(?:helper|friend|buddy|assistant|ally|companion)/i, 'rope climber'],
  [/\bhelper\b/i, 'guide'],
  [/\bfriend\b/i, 'guide'],
  [/\bbuddy\b/i, 'guide'],
  [/\bassistant\b/i, 'aide'],
  [/\bally\b/i, 'guide'],
  [/\bcompanion\b/i, 'guide'],
  [/\bpal\b/i, 'guide'],
]

export function isHelperLikeHeroLabel(label) {
  return helperLikeHeroPattern.test(cleanAwkwardGeneratedPhrase(label))
}

function getSafeHeroReplacement(themeMeta, index, fallbackLabel) {
  const cleanLabel = cleanAwkwardGeneratedPhrase(fallbackLabel)
  const phraseReplacement = heroPhraseReplacements.find(([pattern]) => pattern.test(cleanLabel))
  if (phraseReplacement) {
    return cleanAwkwardGeneratedPhrase(cleanLabel.replace(phraseReplacement[0], phraseReplacement[1]))
  }
  const family = getStrictFamilyKey(themeMeta)
  const pool = safeHeroReplacementPools[themeMeta?.id] || safeHeroReplacementPools[family] || safeHeroReplacementPools.adventure
  return pool[index % pool.length] || cleanLabel || 'adventure guide'
}

const occupationReplacementPools = {
  adventure: ['camp ranger', 'park ranger', 'bridge builder', 'trail builder', 'rope climber', 'nature scout'],
  animals: ['zookeeper', 'animal caretaker', 'habitat keeper', 'animal rescuer'],
  castle: ['castle guard', 'brave knight', 'wise wizard', 'royal aide'],
  community: ['crossing guard', 'park ranger', 'town worker', 'safety officer'],
  food: ['chef', 'waiter', 'baker', 'cook'],
  future: ['robot engineer', 'technician', 'city coder', 'tech inventor'],
  game: ['game coach', 'arcade guide', 'puzzle designer', 'team captain'],
  holiday: ['party planner', 'event host', 'decorator', 'gift wrapper'],
  music: ['band director', 'singer', 'music teacher', 'stage performer'],
  ocean: ['boat captain', 'lifeguard', 'reef keeper', 'sea explorer'],
  pirate: ['ship captain', 'sailor', 'navigator', 'treasure mapper'],
  school: ['classroom teacher', 'librarian', 'teacher assistant', 'reading tutor'],
  science: ['scientist', 'lab assistant', 'inventor', 'robot designer'],
  sky: ['pilot', 'weather watcher', 'cloud scout', 'sky guide'],
  space: ['astronaut', 'rocket captain', 'space pilot', 'robot engineer'],
  sports: ['coach', 'team captain', 'referee', 'goalie'],
  toy: ['toy maker', 'game designer', 'shop clerk', 'block builder'],
  villain: ['mastermind', 'henchman', 'lair guard', 'spy', 'trap builder', 'lookout'],
  weather: ['weather watcher', 'storm spotter', 'umbrella guide', 'cloud scout'],
}

const themeOccupationOverrides = [
  [/\b(villain|lair|hench|evil|shadow|trap|vault|spy|mastermind)\b/i, ['mastermind', 'henchman', 'lair guard', 'spy', 'trap builder', 'lookout']],
  [/\b(pizza|cheese|slice|topping|serving|kitchen|snack|recipe|food|candy|ice\s*cream)\b/i, ['chef', 'waiter', 'baker', 'cook']],
  [/\b(whistle|score|goal|ball|soccer|basketball|baseball|sports?|team|field|court|game|jersey)\b/i, ['coach', 'referee', 'team captain', 'goalie']],
  [/\b(fire|firestation|fire station|rescue)\b/i, ['firefighter', 'fire captain', 'paramedic', 'rescue worker']],
  [/\b(police|crosswalk|traffic|badge)\b/i, ['police officer', 'crossing guard', 'safety officer', 'dispatcher']],
  [/\b(hospital|doctor|medical|clinic|ambulance)\b/i, ['doctor', 'nurse', 'paramedic', 'medical assistant']],
  [/\b(treasure|pirate|ship|sailor|map)\b/i, ['ship captain', 'sailor', 'navigator', 'treasure mapper']],
  [/\b(easter|egg|bunny|spring)\b/i, ['egg hunt guide', 'basket maker', 'spring gardener', 'event host']],
]

const occupationAllowList = new Set([
  'ai technician',
  'animal caretaker',
  'animal rescuer',
  'animal trainer',
  'arcade guide',
  'astronaut',
  'baker',
  'band director',
  'basket maker',
  'beat maker',
  'bird caretaker',
  'birthday host',
  'birthday planner',
  'block builder',
  'boat captain',
  'brave knight',
  'bridge builder',
  'camp ranger',
  'castle guard',
  'chef',
  'henchman',
  'city coder',
  'cloud scout',
  'coach',
  'cook',
  'crossing guard',
  'dance instructor',
  'decorator',
  'desert guide',
  'doctor',
  'egg hunt guide',
  'event host',
  'farm caretaker',
  'fire captain',
  'firefighter',
  'game coach',
  'game designer',
  'goalie',
  'guide',
  'habitat keeper',
  'inventor',
  'lab assistant',
  'lair guard',
  'librarian',
  'lifeguard',
  'lookout',
  'medical assistant',
  'mastermind',
  'music dj',
  'music teacher',
  'navigator',
  'nurse',
  'paramedic',
  'park ranger',
  'path scout',
  'pilot',
  'pizza chef',
  'police officer',
  'referee',
  'rescue captain',
  'rescue worker',
  'river guide',
  'robot designer',
  'robot engineer',
  'rocket captain',
  'royal aide',
  'royal scout',
  'safety officer',
  'sailor',
  'scientist',
  'sea explorer',
  'ship captain',
  'shop clerk',
  'singer',
  'sky guide',
  'space pilot',
  'spring gardener',
  'stage manager',
  'stage performer',
  'storm spotter',
  'teacher',
  'teacher assistant',
  'team captain',
  'tech inventor',
  'technician',
  'toy maker',
  'trap builder',
  'adventure guide',
  'treasure mapper',
  'umbrella guide',
  'waiter',
  'weather watcher',
  'wise wizard',
  'zookeeper',
])

const pseudoRoleTailPattern = /\b(?:friend|buddy|helper|assistant|ally|companion|pal|leader|finder|opener)\b$/i
const objectRolePattern = /\b(?:key|box|book|gift|map|clue|trail marker|crystal|cheese|serving|snack|slice|topping|recipe|whistle|ball|score|goal|jersey|toy|block|cloud|star|moon|shell|rope|bell|ticket|banner|cake|cookie|ingredient|bowl|spoon|pencil)\s+(?:leader|friend|helper|buddy|assistant|ally|companion|finder|opener|captain|guide|scout|keeper|maker|reader|watcher|seeker)\b/i

function isAllowedOccupation(label = '') {
  const clean = stripArticle(cleanAwkwardGeneratedPhrase(label)).toLowerCase()
  return occupationAllowList.has(clean)
}

function getOccupationPool(themeMeta, labelHint = '') {
  const themeText = [themeMeta?.id, themeMeta?.label, themeMeta?.theme, labelHint, ...(themeMeta?.tags || [])].filter(Boolean).join(' ')
  const override = themeOccupationOverrides.find(([pattern]) => pattern.test(themeText))
  if (override) return override[1]
  const family = getStrictFamilyKey(themeMeta)
  return occupationReplacementPools[themeMeta?.id] || occupationReplacementPools[family] || occupationReplacementPools.adventure
}

function normalizeOccupationLabel(label, themeMeta, beat, index = 0) {
  let cleanLabel = cleanAwkwardGeneratedPhrase(label)
  if (beat !== 'hero' && beat !== 'helper') return cleanLabel

  const phraseReplacement = heroPhraseReplacements.find(([pattern]) => pattern.test(cleanLabel))
  if (phraseReplacement) {
    cleanLabel = cleanAwkwardGeneratedPhrase(cleanLabel.replace(phraseReplacement[0], phraseReplacement[1]))
  }

  const invalidRole = pseudoRoleTailPattern.test(cleanLabel)
    || objectRolePattern.test(cleanLabel)
    || (!isAllowedOccupation(cleanLabel) && /\b(?:leader|finder|opener)\b/i.test(cleanLabel))

  if (!invalidRole) return cleanLabel
  const pool = getOccupationPool(themeMeta, cleanLabel)
  return pool[index % pool.length] || cleanLabel
}

const strictThemeReplacements = {
  adventure: {
    hero: ['camp ranger', 'bridge builder', 'park ranger', 'trail builder', 'rope climber', 'nature scout'],
    setting: ['jungle path', 'hidden bridge', 'rocky cave', 'sunny trail'],
    helper: ['camp ranger', 'bridge builder', 'rope climber', 'park ranger', 'trail builder', 'nature scout'],
    goal: ['start the camp parade', 'build a pebble bridge', 'paint the trail flags', 'share the picnic pack'],
    problem: ['sleepy rocks rolled onto the rug', 'the flag floated into a tree', 'the picnic cups tumbled over', 'the bridge blocks wobbled'],
  },
  community: {
    hero: ['park ranger', 'town worker', 'crossing guard', 'safety captain', 'park planner', 'garden keeper'],
    helper: ['town worker', 'crossing guard', 'park ranger', 'safety captain', 'park planner', 'garden keeper'],
    goal: ['start the helper parade', 'stand the safety cones', 'share the park picnic', 'bring neighbors together'],
  },
  sky: {
    goal: ['find the safe path', 'help the sky crew', 'read the weather', 'reach the landing spot'],
    climaxAction: ['found the cloud path', 'fixed the sky bridge', 'guided the sky crew safely', 'waited until clouds passed'],
    solution: ['found the safe path', 'helped the sky crew', 'reached the landing spot', 'finished the sky adventure'],
  },
  villain: {
    hero: ['mastermind', 'henchman', 'lair guard', 'spy', 'trap builder', 'lookout'],
    helper: ['henchman', 'lair guard', 'spy', 'lookout', 'trap builder', 'gadget keeper'],
    setting: ['secret lair', 'control room', 'trap hallway', 'shadow tower'],
    goal: ['guard the lair', 'hide the gadget', 'set a trap', 'protect the secret plan'],
    problem: ['a loud alarm', 'a missing gadget', 'a jammed vault door', 'a broken trap switch'],
  },
}

export function getAnimationForTheme(themeId) {
  const meta = themeChoices.find((choice) => choice.id === themeId) || { id: themeId, label: themeId, tags: [] }
  const text = [meta.id, meta.label, meta.theme, ...(meta.tags || [])].filter(Boolean).join(' ').toLowerCase()
  return themeAnimationRules.find((rule) => rule.words.some((word) => {
    const pattern = word.includes('kingdom') || word.includes('world') ? word : `\\b${word}\\b`
    return new RegExp(pattern, 'i').test(text)
  }))?.key || 'story'
}

export function getAnimationForStoryPage(page, themeId, beat = '') {
  const themeAnimation = getAnimationForTheme(themeId)
  if (beat === 'problem') return `${themeAnimation}-problem`
  if (beat === 'solution' || page >= 8) return `${themeAnimation}-resolved`
  return themeAnimation
}

const themeWorldIcons = {
  animal: ['🐾', '🐶', '🐦', '🌿'],
  castle: ['🏰', '👑', '🛡️', '✨'],
  community: ['🏘️', '🚦', '🤝', '🌳'],
  desert: ['🌵', '☀️', '🐪', '💧'],
  fire: ['🚒', '🧯', '⛑️', '💧'],
  food: ['🍕', '🥣', '🥄', '🍎'],
  forest: ['🌲', '🍃', '🌻', '🧭'],
  holiday: ['🐰', '🥚', '🎁', '🌸'],
  christmas: ['🎄', '🎁', '⭐', '☃️'],
  medical: ['🏥', '🩺', '💙', '🚑'],
  ocean: ['🌊', '⛵', '🐚', '💎'],
  pirate: ['🏴‍☠️', '🗺️', '💰', '⛵'],
  school: ['📚', '✏️', '🎨', '🏫'],
  snow: ['❄️', '🧤', '🛷', '☃️'],
  space: ['⭐', '🪐', '🚀', '🌙'],
  sports: ['⚽', '🏅', '📣', '🥅'],
  shadow: ['🌑', '🕯️', '🦇', '✨'],
  villain: ['🦹', '🕴️', '🪤', '🚨'],
  story: ['✨', '📖', '⭐', '🌈'],
}

function getThemeWorldKey(theme) {
  if (!theme?.id) return null
  const animation = getAnimationForTheme(theme.id)
  const text = [theme.id, theme.label, theme.theme, ...(theme.tags || [])].filter(Boolean).join(' ').toLowerCase()
  if (/\b(shadow|dark world|night world)\b/.test(text)) return 'shadow'
  if (/\b(christmas|winter holiday|santa|tree lighting)\b/.test(text)) return 'christmas'
  if (/\b(easter|halloween|holiday|birthday|party)\b/.test(text)) return 'holiday'
  if (/\b(fire|volcano|lava)\b/.test(text)) return 'fire'
  if (/\b(hospital|doctor|medical|clinic|ambulance)\b/.test(text)) return 'medical'
  if (/\b(pirate|treasure|ship|island|boat|ocean|underwater|sea)\b/.test(text)) return 'pirate'
  if (/\b(zoo|animal|pet|puppy|bird|bug|dinosaur|farm)\b/.test(text)) return 'animal'
  if (animation === 'future') return 'space'
  if (animation === 'volcano') return 'fire'
  if (animation === 'adventure') return /\btreasure|pirate|ship|island\b/.test(text) ? 'pirate' : 'forest'
  return themeWorldIcons[animation] ? animation : 'story'
}

function ThemeWorldBackdrop({ theme }) {
  const worldKey = getThemeWorldKey(theme)
  if (!worldKey) return null
  const icons = themeWorldIcons[worldKey] || themeWorldIcons.story
  return (
    <div className={`theme-world-backdrop theme-world-backdrop--${worldKey}`} aria-hidden="true">
      <div className="theme-world-backdrop__sky" />
      <div className="theme-world-backdrop__horizon" />
      <div className="theme-world-backdrop__ground" />
      <div className="theme-world-backdrop__portal">
        <span>{icons[0]}</span>
      </div>
      <div className="theme-world-backdrop__icons">
        {icons.map((icon, index) => (
          <span key={`${worldKey}-${icon}-${index}`}>{icon}</span>
        ))}
      </div>
    </div>
  )
}

function getChoiceText(choiceOrId, beat = '') {
  const option = typeof choiceOrId === 'object' && choiceOrId ? choiceOrId : null
  if (!option) return String(choiceOrId || '').toLowerCase()
  return [
    option?.label,
    option?.role,
    option?.beat || beat,
    ...(option?.tags || []),
  ].filter(Boolean).join(' ').toLowerCase()
}

function getThemeMetaFromInput(themeOrId) {
  const themeId = typeof themeOrId === 'object' && themeOrId ? themeOrId.id : themeOrId
  const theme = (typeof themeOrId === 'object' && themeOrId) || themeChoices.find((choice) => choice.id === themeId) || { id: themeId, label: themeId, tags: [] }
  return {
    ...theme,
    label: repairThemeChoiceLabel(theme) || theme.label,
  }
}

function getIconFallbackFromPool(beat, excludedIcons = []) {
  const excluded = new Set(excludedIcons.filter(Boolean))
  return (beatAlternativeIcons[beat] || ['✨']).find((icon) => !excluded.has(icon)) || '✨'
}

export function getIconForChoiceDetails(choiceOrId, beat = '', themeOrId = null, excludedIcons = []) {
  const choice = typeof choiceOrId === 'object' && choiceOrId ? choiceOrId : null
  const themeMeta = getThemeMetaFromInput(themeOrId)
  const choiceBeat = choice?.beat || beat
  const excluded = new Set(excludedIcons.filter(Boolean))
  const explicitIcon = choice?.image
  const choiceText = getChoiceText(choiceOrId, choiceBeat)
  const optionMatch = iconKeywordRules.find(([pattern]) => new RegExp(`\\b(?:${pattern})\\b`, 'i').test(choiceText))

  if (optionMatch && !excluded.has(optionMatch[1]) && (choice?.generated || choice?.themeSource === 'family')) {
    return { icon: optionMatch[1], source: 'keyword', matchedKeyword: optionMatch[0] }
  }

  if (explicitIcon && !excluded.has(explicitIcon)) {
    return { icon: explicitIcon, source: choice?.generated ? 'generated-option' : 'option', matchedKeyword: null }
  }

  if (optionMatch && !excluded.has(optionMatch[1])) {
    return { icon: optionMatch[1], source: 'keyword', matchedKeyword: optionMatch[0] }
  }

  const beatIcon = beatIconMap[choiceBeat]
  if (beatIcon && !excluded.has(beatIcon)) {
    return { icon: beatIcon, source: 'beat', matchedKeyword: choiceBeat }
  }

  const family = getStrictFamilyKey(themeMeta)
  const familyIcon = familyIconMap[themeMeta?.id] || familyIconMap[family]
  if (familyIcon && !excluded.has(familyIcon)) {
    return { icon: familyIcon, source: 'family', matchedKeyword: family }
  }

  return { icon: getIconFallbackFromPool(choiceBeat, excludedIcons), source: 'safe-fallback', matchedKeyword: null }
}

export function getIconForChoice(choiceOrId, beat = '', themeOrId = null) {
  return getIconForChoiceDetails(choiceOrId, beat, themeOrId).icon
}

export function getIconForOption(optionOrId, themeOrId, label = '', beat = '') {
  const option = typeof optionOrId === 'object' && optionOrId ? optionOrId : null
  const themeId = typeof themeOrId === 'object' && themeOrId ? themeOrId.id : themeOrId
  const optionId = option?.id || optionOrId
  const optionLabel = option?.label || label
  return getIconForChoice(option || { id: optionId, label: optionLabel, beat }, beat, themeId)
}

export function getUniqueIconsForChoicePair(leftChoice, rightChoice, beat = '', themeOrId = null) {
  if (!leftChoice || !rightChoice) {
    return [leftChoice, rightChoice]
  }

  const leftDetails = getIconForChoiceDetails(leftChoice, beat, themeOrId)
  let rightDetails = getIconForChoiceDetails(rightChoice, beat, themeOrId, [leftDetails.icon])
  const sameLabel = cleanAwkwardGeneratedPhrase(leftChoice.label).toLowerCase() === cleanAwkwardGeneratedPhrase(rightChoice.label).toLowerCase()

  if (!sameLabel && leftDetails.icon === rightDetails.icon) {
    rightDetails = getIconForChoiceDetails(
      { ...rightChoice, image: null },
      beat,
      themeOrId,
      [leftDetails.icon],
    )
  }
  if (!sameLabel && leftDetails.icon === rightDetails.icon) {
    rightDetails = { icon: getIconFallbackFromPool(beat, [leftDetails.icon]), source: 'pair-fallback', matchedKeyword: null }
  }

  const leftAnimation = getAnimationForChoice(leftChoice, beat, themeOrId)
  const rightAnimation = getAnimationForChoice(rightChoice, beat, themeOrId)

  return [
    {
      ...leftChoice,
      image: leftDetails.icon,
      visualIconSource: leftDetails.source,
      choiceAnimation: leftAnimation,
      emojiManCostume: getEmojiManCostume(leftChoice, beat, themeOrId),
    },
    {
      ...rightChoice,
      image: rightDetails.icon,
      visualIconSource: rightDetails.source,
      choiceAnimation: rightAnimation,
      emojiManCostume: getEmojiManCostume(rightChoice, beat, themeOrId),
    },
  ]
}

export function getAnimationForChoice(choiceOrId, beat = '', themeOrId = null) {
  const text = getChoiceText(choiceOrId, beat)
  const match = choiceAnimationRules.find(([pattern]) => new RegExp(`\\b(?:${pattern})\\b`, 'i').test(text))
  if (match) return match[1]
  return beatAnimationMap[beat] || getAnimationForTheme(getThemeMetaFromInput(themeOrId).id)
}

export function getEmojiManCostume(choiceOrId, beat = '', themeOrId = null) {
  const choiceText = getChoiceText(choiceOrId, beat)
  const choiceMatch = costumeKeywordRules.find(([pattern]) => new RegExp(`\\b(?:${pattern})\\b`, 'i').test(choiceText))
  if (choiceMatch) return choiceMatch[1]

  const beatCostumes = {
    hero: { key: 'story', icon: '🙋', hat: '⭐', accessory: '🎒', prop: '🙋', source: 'beat' },
    setting: { key: 'city', icon: '📍', hat: '🧢', accessory: '📍', prop: '🗺️', source: 'beat' },
    goal: { key: 'holiday', icon: '🎯', hat: '🏅', accessory: '⭐', prop: '🎯', source: 'beat' },
    problem: { key: 'weather', icon: '⚠️', hat: '☂️', accessory: '🛡️', prop: '⚠️', source: 'beat' },
    helper: { key: 'community', icon: '🙋', hat: '⛑️', accessory: '🤝', prop: '🙋', source: 'beat' },
    attempt: { key: 'community', icon: '🛠️', hat: '👷', accessory: '🦺', prop: '🛠️', source: 'beat' },
    climaxAction: { key: 'holiday', icon: '🌟', hat: '🎉', accessory: '⭐', prop: '🌟', source: 'beat' },
    solution: { key: 'forest', icon: '✅', hat: '🧢', accessory: '🛡️', prop: '✅', source: 'beat' },
    endingFeeling: { key: 'holiday', icon: '😊', hat: '🎉', accessory: '🎈', prop: '😊', source: 'beat' },
  }
  if (beatCostumes[beat]) return beatCostumes[beat]

  const themeMeta = getThemeMetaFromInput(themeOrId)
  const themeText = [themeMeta?.id, themeMeta?.label, ...(themeMeta?.tags || [])].filter(Boolean).join(' ').toLowerCase()
  const themeMatch = costumeKeywordRules.find(([pattern]) => new RegExp(`\\b(?:${pattern})\\b`, 'i').test(themeText))
  return themeMatch?.[1] || {
    key: 'story',
    icon: getIconForChoice(choiceOrId, beat, themeOrId),
    hat: '⭐',
    accessory: '📖',
    prop: '✨',
    source: 'fallback',
  }
}

function getStrictFamilyKey(themeMeta) {
  if (!themeMeta) return 'adventure'
  if (generatedThemeBlueprints[themeMeta.id]) return themeMeta.id
  for (const tag of themeMeta.tags || []) {
    if (generatedThemeBlueprints[tag]) return tag
  }
  return getThemeFamily(themeMeta.tags || [])
}

function getStrictReplacement(themeMeta, beat, index, fallbackLabel) {
  const family = getStrictFamilyKey(themeMeta)
  const replacements = strictThemeReplacements[themeMeta?.id]?.[beat]
    || strictThemeReplacements[family]?.[beat]
    || generatedThemeBlueprints[family]?.[`${beat}s`]
    || generatedThemeBlueprints[family]?.[beat]
    || generatedThemeBlueprints.adventure?.[`${beat}s`]
    || []
  return replacements[index % replacements.length] || fallbackLabel
}

function getThemeSpecificAlternateLabel(themeMeta, beat, avoidLabels = []) {
  const avoid = new Set(avoidLabels.filter(Boolean).map((label) => cleanAwkwardGeneratedPhrase(label).toLowerCase()))
  const contextKey = getContextKey(themeMeta)
  const contextListName = beat === 'helper' ? 'helpers' : `${beat}s`
  const contextOptions = contextKey ? contextualThemePacks[contextKey]?.[contextListName] || [] : []
  const directOptions = legacyThemePacks[themeMeta?.id]?.beats?.[beat] || []
  const family = getStrictFamilyKey(themeMeta)
  const generatedOptions = generatedThemeBlueprints[themeMeta?.id]?.[contextListName]
    || generatedThemeBlueprints[family]?.[contextListName]
    || []
  const labels = [
    ...contextOptions.map((entry) => entry[0]),
    ...directOptions.map((option) => option.label),
    ...generatedOptions,
  ]
  return labels.find((label) => label && !avoid.has(cleanAwkwardGeneratedPhrase(label).toLowerCase())) || ''
}

function escapeThemeRegExp(value = '') {
  return String(value || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function themeDisplayPhrase(themeMeta = {}) {
  return cleanAwkwardGeneratedPhrase(themeMeta?.label || themeMeta?.id || '')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/\s+/g, ' ')
    .trim()
}

function removeFullThemeStamp(label = '', themeMeta = {}, beat = '') {
  if (beat === 'theme') return label
  let text = cleanAwkwardGeneratedPhrase(label)
  const phrase = themeDisplayPhrase(themeMeta)
  if (!phrase || !text) return text
  const pattern = escapeThemeRegExp(phrase)
  text = text
    .replace(new RegExp(`^${pattern}\\s+`, 'i'), '')
    .replace(new RegExp(`\\s+${pattern}$`, 'i'), '')
    .replace(new RegExp(`\\bthe\\s+${pattern}\\b`, 'i'), 'the')
    .replace(new RegExp(`\\b${pattern}\\b`, 'i'), '')
    .replace(/\s+/g, ' ')
    .trim()
  return text || label
}

function hasFullThemeStamp(label = '', themeMeta = {}, beat = '') {
  if (beat === 'theme') return false
  const phrase = themeDisplayPhrase(themeMeta)
  if (!phrase) return false
  return new RegExp(`\\b${escapeThemeRegExp(phrase)}\\b`, 'i').test(String(label || ''))
}

function removeLooseThemeShellWords(label = '', beat = '') {
  if (beat === 'theme') return label
  return cleanAwkwardGeneratedPhrase(label)
    .replace(/\b(?:world|land|theme|adventure)\s+(?=adventure|explorer|maker|rider|artist|helper|friend|gate|banner|sign|choice|card|story|show|fun|trail|path)\b/gi, '')
    .replace(/\b(?:world|land|theme)\b(?=\s*$)/gi, '')
    .replace(/\b(?:open|tap|paint|fix|start)\s+(?:the\s+)?(?:world|land|theme)\s+(?=gate|banner|sign|choice|story)\b/gi, (match) => match.replace(/\b(?:world|land|theme)\s+/i, ''))
    .replace(/\s+/g, ' ')
    .trim()
}

function normalizeThemeVisibleChoiceLabel(label = '', themeMeta = {}, beat = '', index = 0) {
  const firstPass = removeLooseThemeShellWords(removeFullThemeStamp(label, themeMeta, beat), beat)
  const needsReplacement = !firstPass
    || hasFullThemeStamp(firstPass, themeMeta, beat)
    || isGenericLabel(firstPass, themeMeta, beat)
  const candidate = needsReplacement ? getStrictReplacement(themeMeta, beat, index, firstPass || label) : firstPass
  const cleanedCandidate = removeLooseThemeShellWords(removeFullThemeStamp(candidate, themeMeta, beat), beat)
  return cleanAwkwardGeneratedPhrase(normalizeOccupationLabel(cleanedCandidate || firstPass || label, themeMeta, beat, index))
}

function scrubVisibleChoiceOptions(options = [], beat, themeMeta, source = 'choice') {
  const seen = new Set()
  return (options || []).map((option, index) => {
    const rawLabel = option?.label || option?.text || option?.name
    if (!rawLabel) return null
    const label = normalizeThemeVisibleChoiceLabel(rawLabel, themeMeta, beat, index)
    const repeatKey = getChoiceRepeatKey({ label })
    if (!label || seen.has(repeatKey)) return null
    seen.add(repeatKey)
    return {
      ...option,
      id: option.id || `${themeMeta?.id || 'story'}-${beat}-${slugify(label)}-${index}`,
      label,
      text: option.text && option.text !== rawLabel
        ? removeLooseThemeShellWords(removeFullThemeStamp(option.text, themeMeta, beat), beat) || label
        : label,
      theme: option.theme || themeMeta?.id,
      beat: option.beat || beat,
      role: option.role || beat,
      themeSource: option.theme === themeMeta?.id ? option.themeSource || 'theme' : option.themeSource || source,
    }
  }).filter(Boolean)
}

function isGenericLabel(label, themeMeta, beat) {
  const text = String(label || '').toLowerCase()
  if (!text) return false
  if (beat === 'setting' && /\bsnack\s+(?:cart|tray|table|bench|room|spot|shelf|porch|cloud|blanket)\b/i.test(text)) {
    return true
  }
  if (beat === 'goal' && /\b(?:open|tap|fix|paint|start)\s+(?:the\s+)?[a-z0-9 -]*\bgate\b/i.test(text)) {
    return true
  }
  if (beat === 'hero' && isHelperLikeHeroLabel(text)) {
    return true
  }
  if (text === 'map reader') {
    return !/\b(pirate|treasure|map|quest|explorer)\b/i.test(`${themeMeta?.id || ''} ${themeMeta?.label || ''} ${(themeMeta?.tags || []).join(' ')}`)
  }
  if (/\bteam\b/i.test(text)) {
    return !(themeMeta?.tags || []).includes('sports') && themeMeta?.id !== 'sports'
  }
  if (/^(helper|friend)$/i.test(text)) {
    return beat === 'hero' || beat === 'helper'
  }
  return genericLabelPatterns.some((pattern) => pattern.test(text))
}

function exactThemePreChoiceBeats(themeMeta = {}) {
  const tree = getExactThemeStoryTree(themeMeta?.id)
  if (!tree?.branches?.length) return {}
  const themePhrase = themeDisplayPhrase(themeMeta)
  const themeShellPattern = themePhrase ? new RegExp(`\\b${escapeThemeRegExp(themePhrase)}\\b`, 'ig') : null
  const conciseGoalCardLabel = (label = '') => {
    let normalized = cleanAwkwardGeneratedPhrase(label).replace(/[-_]+/g, ' ').replace(/\s+/g, ' ').trim()
    if (!normalized) return ''
    normalized = normalized
      .replace(/\bfarm friends\b/gi, 'animals')
      .replace(/\banimal friends\b/gi, 'animals')
      .replace(/\bteam friends\b/gi, 'team')
      .replace(/\bclass friends\b/gi, 'class')
    const softened = normalized
      .replace(/\b(?:safe|clear|gentle|tiny|little|friendly|cool)\b/gi, '')
      .replace(themeShellPattern || /$a/, '')
      .replace(/\b(?:a|an|the)\b/gi, '')
      .replace(/\s+/g, ' ')
      .trim()
    const words = softened.split(/\s+/).filter(Boolean)
    if (words.length <= 3) return titleCaseName(softened)
    const crossMatch = softened.match(/^step\s+across\s+(.+)$/i)
    if (crossMatch) return titleCaseName(`cross ${crossMatch[1]}`)
    const verbObjectMatch = softened.match(/^(start|make|play|tap|share|lead|build|paint|sort|show|watch|collect|feed|guide|open|plant|fill|set|finish|run|count|shoot|kick|hit|drive|ride|wear|wave|care|use)\s+(.+)$/i)
    if (verbObjectMatch) {
      const verb = verbObjectMatch[1]
      const objectWords = verbObjectMatch[2].split(/\s+/).filter(Boolean)
      return titleCaseName([verb, ...objectWords.slice(-2)].join(' '))
    }
    const object = softened
      .replace(/^(?:start|make|play|tap|share|lead|build|paint|sort|show|watch|collect|feed|guide|open)\s+/i, '')
      .replace(/\s+/g, ' ')
      .trim()
    const objectWords = object.split(/\s+/).filter(Boolean)
    if (objectWords.length > 0 && objectWords.length <= 3) return titleCaseName(object)
    return titleCaseName(words.slice(-3).join(' '))
  }
  const option = (beat, label, index) => ({
    id: `${themeMeta.id}-${beat}-${slugify(label)}-exact-${index}`,
    label: beat === 'goal' ? conciseGoalCardLabel(label) : titleCaseName(cleanAwkwardGeneratedPhrase(label)),
    fullStoryLabel: cleanAwkwardGeneratedPhrase(label),
    storyMeaning: cleanAwkwardGeneratedPhrase(label),
    image: getIconForOption(`${themeMeta.id}-${beat}-${slugify(label)}-exact-${index}`, themeMeta.id, label, beat),
    theme: themeMeta.id,
    beat,
    role: beat,
    tags: inferStoryTags(label),
    source: 'exact-theme-tree',
    themeSource: 'exact-theme-tree',
  })
  const unique = (labels = []) => {
    const seen = new Set()
    return labels.filter((label) => {
      const key = cleanAwkwardGeneratedPhrase(label).toLowerCase()
      if (!key || seen.has(key)) return false
      seen.add(key)
      return true
    })
  }
  return {
    setting: unique(tree.branches.map((branch) => branch.settingLabel)).map((label, index) => option('setting', label, index)),
    goal: unique(tree.branches.map((branch) => branch.funGoal)).map((label, index) => option('goal', label, index)),
  }
}

function applyThemeOptionPolicy(pack, themeMeta, source) {
  const animation = getAnimationForTheme(themeMeta.id)
  const exactBeats = exactThemePreChoiceBeats(themeMeta)
  const baseBeats = {
    ...(pack.beats || {}),
    ...(exactBeats.setting?.length ? { setting: exactBeats.setting } : {}),
    ...(exactBeats.goal?.length ? { goal: exactBeats.goal } : {}),
  }
  const expandedBeats = ensureMinimumBeatOptions(baseBeats, themeMeta)
  const uniqueFallbackLabel = (beat, index) => {
    const themeName = cleanAwkwardGeneratedPhrase(themeMeta?.label || themeMeta?.id || 'story').toLowerCase()
    const occupationPool = getOccupationPool(themeMeta)
    const byBeat = {
      hero: [
        ...occupationPool,
        `${themeName} explorer`,
        `${themeName} scout`,
        `${themeName} captain`,
        `${themeName} caretaker`,
        `${themeName} specialist`,
        `${themeName} maker`,
        `${themeName} teacher`,
        `${themeName} helper`,
      ],
      goal: [`start ${themeName} play`, `make ${themeName} colors`, `build ${themeName} shapes`, `paint ${themeName} stars`],
      solution: [`started ${themeName} play`, `made ${themeName} colors`, `built ${themeName} shapes`, `painted ${themeName} stars`],
      helper: [`${themeName} helper`, `${themeName} guide`, `${themeName} captain`, `${themeName} coach`],
      attempt: [`painted ${themeName} dots`, `sorted ${themeName} shapes`, `tapped ${themeName} beats`, `built ${themeName} steps`],
      climaxAction: [`${themeName} colors lined up`, `${themeName} shapes made room`, `${themeName} beats slowed down`, `${themeName} steps opened up`],
    }
    const choices = byBeat[beat] || [`${themeName} choice ${index + 1}`]
    return choices[index % choices.length]
  }
  const themedBeats = Object.fromEntries(Object.entries(expandedBeats).map(([beat, options]) => {
    const usedLabels = new Set()
    const usedOptions = []
    const themedOptions = (options || []).map((option, index) => {
      const optionForLabel = (candidateLabel) => ({ ...option, label: candidateLabel, beat, role: option.role || beat })
      const isUsableLabel = (candidateLabel) => {
        const key = candidateLabel.toLowerCase()
        return !usedLabels.has(key) && usedOptions.every((usedOption) =>
          validateTwoChoicePair(usedOption, optionForLabel(candidateLabel)).ok)
      }
      const replacement = beat === 'hero' && isHelperLikeHeroLabel(option.label)
        ? getSafeHeroReplacement(themeMeta, index, option.label)
        : isGenericLabel(option.label, themeMeta, beat)
          ? getStrictReplacement(themeMeta, beat, index, option.label)
          : option.label
      const normalizedReplacement = normalizeThemeVisibleChoiceLabel(replacement, themeMeta, beat, index)
      let label = normalizedReplacement
      if (!isUsableLabel(label)) {
        const avoidLabels = [...usedLabels, label]
        const alternate = beat === 'hero'
          ? getSafeHeroReplacement(themeMeta, index + 1, label)
          : getThemeSpecificAlternateLabel(themeMeta, beat, avoidLabels)
            || getStrictReplacement(themeMeta, beat, index + 1, label)
        label = normalizeThemeVisibleChoiceLabel(alternate, themeMeta, beat, index + 1)
      }
      for (let offset = 2; !isUsableLabel(label) && offset < 10; offset += 1) {
        const alternate = beat === 'hero'
          ? getSafeHeroReplacement(themeMeta, index + offset, label)
          : getStrictReplacement(themeMeta, beat, index + offset, label)
        label = normalizeThemeVisibleChoiceLabel(alternate, themeMeta, beat, index + offset)
      }
      if (!isUsableLabel(label)) {
        label = normalizeThemeVisibleChoiceLabel(uniqueFallbackLabel(beat, index), themeMeta, beat, index)
      }
      for (let offset = 1; !isUsableLabel(label) && offset < 6; offset += 1) {
        label = normalizeThemeVisibleChoiceLabel(uniqueFallbackLabel(beat, index + offset), themeMeta, beat, index + offset)
      }
      usedLabels.add(label.toLowerCase())
      const nextOption = {
        ...option,
        label,
        image: option.image || getIconForOption(option.id, themeMeta.id, label, beat),
        animation,
        themeSource: option.theme === themeMeta.id ? 'theme' : source,
      }
      usedOptions.push(nextOption)
      return nextOption
    })
    return [beat, themedOptions]
  }))
  const beats = attachProblemCompatibilityToBeats(themedBeats)

  return {
    ...pack,
    animation,
    beats,
  }
}

function makeContextOption(themeId, beat, role, entry) {
  const [label, image, tags = []] = entry
  return {
    id: `${themeId}-${beat}-${slugify(label)}`,
    label,
    image: image || getIconForOption(`${themeId}-${beat}-${slugify(label)}`, themeId, label, beat),
    theme: themeId,
    beat,
    role,
    tags,
  }
}

function makeContextPack(themeId, context) {
  const withCompatibility = (option) => ({
    ...option,
    compatibleWith: { problem: option.tags },
  })

  return {
    display: context.display,
    beats: {
      hero: context.heroes.map((entry) => makeContextOption(themeId, 'hero', 'hero', entry)),
      setting: context.settings.map((entry) => makeContextOption(themeId, 'setting', 'setting', entry)),
      goal: context.goals.map((entry) => makeContextOption(themeId, 'goal', 'goal', entry)),
      problem: context.problems.map((entry) => makeContextOption(themeId, 'problem', 'problem', entry)),
      helper: context.helpers.map((entry) => withCompatibility(makeContextOption(themeId, 'helper', 'helper', entry))),
      attempt: context.attempts.map((entry) => withCompatibility(makeContextOption(themeId, 'attempt', 'attempt', entry))),
      climaxAction: context.climax.map((entry) => makeContextOption(themeId, 'climaxAction', 'climaxAction', entry)),
      solution: context.solutions.map((entry) => withCompatibility(makeContextOption(themeId, 'solution', 'solution', entry))),
      endingFeeling: [
        { id: `${themeId}-ending-proud`, label: 'proud', image: '🏅', theme: themeId, beat: 'endingFeeling', role: 'endingFeeling', tags: ['proud'] },
        { id: `${themeId}-ending-happy`, label: 'happy', image: '😊', theme: themeId, beat: 'endingFeeling', role: 'endingFeeling', tags: ['happy'] },
        { id: `${themeId}-ending-safe`, label: 'safe', image: '🛡️', theme: themeId, beat: 'endingFeeling', role: 'endingFeeling', tags: ['safe'] },
        { id: `${themeId}-ending-calm`, label: 'calm', image: '😌', theme: themeId, beat: 'endingFeeling', role: 'endingFeeling', tags: ['calm'] },
        { id: `${themeId}-ending-brave`, label: 'brave', image: '🌟', theme: themeId, beat: 'endingFeeling', role: 'endingFeeling', tags: ['brave'] },
        { id: `${themeId}-ending-thankful`, label: 'thankful', image: '🙏', theme: themeId, beat: 'endingFeeling', role: 'endingFeeling', tags: ['thankful'] },
      ],
    },
  }
}

function listNameForBeat(beat) {
  if (beat === 'climaxAction') return 'climax'
  if (beat === 'endingFeeling') return 'endingFeelings'
  return beat === 'helper' ? 'helpers' : `${beat}s`
}

function labelsFromContextEntries(entries = []) {
  return entries.map((entry) => Array.isArray(entry) ? entry[0] : entry?.label || entry).filter(Boolean)
}

function getSeedLabelsForBeat(themeMeta, beat, currentOptions = []) {
  const family = getStrictFamilyKey(themeMeta)
  const contextKey = getContextKey(themeMeta)
  const listName = listNameForBeat(beat)
  const contextLabels = contextKey
    ? labelsFromContextEntries(contextualThemePacks[contextKey]?.[listName] || [])
    : []
  const directLabels = (legacyThemePacks[themeMeta?.id]?.beats?.[beat] || []).map((option) => option.label)
  const familyLabels = generatedThemeBlueprints[themeMeta?.id]?.[listName]
    || generatedThemeBlueprints[family]?.[listName]
    || generatedThemeBlueprints.adventure?.[listName]
    || []
  const currentLabels = (currentOptions || []).map((option) => option.label)
  const endingLabels = beat === 'endingFeeling'
    ? ['proud', 'happy', 'safe', 'calm', 'kind', 'excited', 'thankful', 'brave', 'hopeful', 'relieved', 'curious', 'cheerful']
    : []
  return [...currentLabels, ...contextLabels, ...directLabels, ...familyLabels, ...endingLabels].filter(Boolean)
}

function buildLabelVariants(themeMeta, beat, seedLabels = []) {
  const family = getStrictFamilyKey(themeMeta)
  const blueprint = generatedThemeBlueprints[themeMeta?.id] || generatedThemeBlueprints[family] || generatedThemeBlueprints.adventure
  const place = stripArticle(cleanAwkwardGeneratedPhrase(blueprint?.place || themeMeta?.label || 'meeting spot')).toLowerCase()
  const themeName = stripArticle(cleanAwkwardGeneratedPhrase(themeMeta?.label || themeMeta?.id || 'story')).toLowerCase()
  const baseLabels = seedLabels.map((label) => cleanAwkwardGeneratedPhrase(label)).filter(Boolean)
  const firstSeeds = baseLabels.slice(0, 8)
  const variantPrefixes = ['brave', 'kind', 'careful', 'clever', 'helpful', 'bright', 'steady', 'friendly']
  const variantSuffixes = ['drum', 'banner', 'show', 'stage', 'light', 'basket', 'paint', 'tiles']

  const byBeat = {
    hero: [
      ...getOccupationPool(themeMeta),
      ...variantPrefixes.map((prefix, index) => `${prefix} ${getOccupationPool(themeMeta)[index % getOccupationPool(themeMeta).length]}`),
    ],
    setting: [
      ...baseLabels,
      ...variantPrefixes.map((prefix) => `${prefix} ${place}`),
      `${themeName} corner`,
      `${themeName} station`,
      `${themeName} path`,
      `${themeName} room`,
    ],
    goal: [
      ...baseLabels,
      `tap the ${themeName} drum`,
      `paint the ${themeName} banner`,
      `start the ${themeName} show`,
      `decorate the ${themeName} stage`,
      `brighten the ${themeName} light`,
      `sort the ${themeName} colors`,
      `share the ${themeName} basket`,
      `build the ${themeName} steps`,
      `make ${themeName} sparkle`,
      `finish the ${themeName} art`,
      `share the ${themeName} surprise`,
    ],
    problem: [
      ...baseLabels,
      `a wobbly ${themeName} drum`,
      `a sleepy ${themeName} light`,
      `a crowded ${themeName} mat`,
      `a quiet ${themeName} drum`,
      `a fallen ${themeName} flag`,
      `mixed ${themeName} colors`,
      `a messy ${themeName} table`,
      `a worried ${themeName} friend`,
    ],
    helper: [
      ...getOccupationPool(themeMeta),
      ...variantPrefixes.map((prefix, index) => `${prefix} ${getOccupationPool(themeMeta)[index % getOccupationPool(themeMeta).length]}`),
    ],
    attempt: [
      ...baseLabels,
      `tap the ${themeName} drum`,
      `brighten the ${themeName} light`,
      `sort ${themeName} colors`,
      `roll the ${themeName} ball`,
      `stack ${themeName} blocks`,
      `paint the ${themeName} banner`,
      `clean the ${themeName} table`,
      `tap a slow rhythm`,
    ],
    climaxAction: [
      ...baseLabels,
      `tapped the ${themeName} drum`,
      `brightened the ${themeName} light`,
      `sorted ${themeName} colors`,
      `painted the ${themeName} banner`,
      `guided the ${themeName} friend`,
      `cleared the ${themeName} spot`,
      `stacked ${themeName} blocks`,
      `slowed the ${themeName} rhythm`,
    ],
    solution: [
      ...baseLabels,
      `made a clear spot`,
      `lined up the colors`,
      `started the play`,
      `made ${themeName} sparkle`,
      `finished the ${themeName} picture`,
      `shared a happy ending`,
      `opened the play space`,
      `made a cozy ending`,
    ],
    endingFeeling: [
      ...baseLabels,
      'proud',
      'happy',
      'safe',
      'calm',
      'kind',
      'excited',
      'thankful',
      'brave',
      'hopeful',
      'relieved',
      'curious',
      'cheerful',
    ],
  }

  return [...(byBeat[beat] || baseLabels), ...firstSeeds.flatMap((label, index) => [
    `${variantPrefixes[index % variantPrefixes.length]} ${stripArticle(label)}`,
    `${stripArticle(label)} ${variantSuffixes[index % variantSuffixes.length]}`,
  ])]
}

function makeSupplementalOption(themeMeta, beat, label, index, source = 'minimum') {
  const themeId = themeMeta?.id || 'story'
  const cleanLabel = normalizeOccupationLabel(label, themeMeta, beat, index)
  const tags = inferStoryTags(cleanLabel)
  const compatibleTags = tags.filter((tag) => compatibilityTags.includes(tag))
  const broadProblemTags = ['lost', 'broken', 'blocked', 'stuck', 'puzzle', 'help', 'weather', 'safe', 'mess', 'danger']
  const needsProblemCompatibility = ['helper', 'attempt', 'climaxAction', 'solution'].includes(beat)
  return {
    id: `${themeId}-${beat}-${slugify(cleanLabel)}-${source}`,
    label: cleanLabel,
    image: getIconForOption(`${themeId}-${beat}-${slugify(cleanLabel)}`, themeId, cleanLabel, beat),
    theme: themeId,
    beat,
    role: beat,
    tags,
    generated: true,
    minimumGenerated: true,
    ...(needsProblemCompatibility ? { compatibleWith: { problem: compatibleTags.length ? compatibleTags : broadProblemTags } } : {}),
  }
}

function ensureMinimumBeatOptions(beats = {}, themeMeta = {}, minimum = MIN_THEME_BEAT_OPTIONS) {
  const nextBeats = { ...beats }
  const exactBeats = exactThemePreChoiceBeats(themeMeta)
  const exactLockedBeats = new Set(['setting', 'goal'].filter((key) => exactBeats[key]?.length))
  storyBeats
    .filter((beat) => beat.key !== 'theme')
    .forEach(({ key }) => {
      const currentOptions = nextBeats[key] || []
      if (exactLockedBeats.has(key)) {
        if (currentOptions.length < exactBeats[key].length) {
          throw new Error(`Theme "${themeMeta?.id || 'story'}" is missing exact ${key} choices. Runtime filler is banned.`)
        }
        nextBeats[key] = currentOptions.slice(0, exactBeats[key].length)
        return
      }
      const seedLabels = getSeedLabelsForBeat(themeMeta, key, currentOptions)
      const candidateLabels = buildLabelVariants(themeMeta, key, seedLabels)
      const seen = new Set(currentOptions.map(getChoiceRepeatKey).filter(Boolean))
      const additions = []
      const canAddOption = (option) => [...currentOptions, ...additions].every((existingOption) =>
        validateTwoChoicePair(existingOption, option).ok)

      candidateLabels.forEach((label, index) => {
        if (currentOptions.length + additions.length >= minimum) return
        const option = makeSupplementalOption(themeMeta, key, label, index)
        const repeatKey = getChoiceRepeatKey(option)
        if (!repeatKey || seen.has(repeatKey)) return
        if (!canAddOption(option)) return
        seen.add(repeatKey)
        additions.push(option)
      })

      nextBeats[key] = [...currentOptions, ...additions]
    })
  return nextBeats
}

function getContextKey(themeMeta) {
  if (contextualThemePacks[themeMeta.id]) {
    return themeMeta.id
  }
  if (contextualAliases[themeMeta.id] && contextualThemePacks[contextualAliases[themeMeta.id]]) {
    return contextualAliases[themeMeta.id]
  }
  for (const tag of themeMeta.tags || []) {
    if (contextualTagMap[tag] && contextualThemePacks[contextualTagMap[tag]]) {
      return contextualTagMap[tag]
    }
  }
  return null
}

const generatedThemeBlueprints = {
  villain: {
    icon: '🦹',
    place: 'secret lair',
    heroes: ['mastermind', 'henchman', 'lair guard', 'spy', 'trap builder', 'lookout'],
    settings: ['secret lair', 'control room', 'trap hallway', 'shadow tower'],
    goals: ['guard the lair', 'hide the gadget', 'set a pretend trap', 'protect the secret plan'],
    problems: ['a loud alarm', 'a wiggly gadget', 'a sticky vault door', 'a tangled trap ribbon'],
    helpers: ['henchman', 'lair guard', 'spy', 'lookout', 'trap builder', 'gadget keeper'],
    attempts: ['tap the alarm', 'sort the gadget lights', 'slide the vault handle', 'untangle the ribbon'],
    climax: ['the alarm beeped softly', 'the gadget lights lined up', 'the vault door slid open', 'the trap ribbon curled neatly'],
    solutions: ['guarded the lair', 'hid the gadget safely', 'set the pretend trap safely', 'protected the secret plan'],
    animations: ['sparkle'],
  },
  adventure: {
    icon: '🧭',
    place: 'trail',
    heroes: ['camp ranger', 'bridge builder', 'park ranger', 'trail builder', 'rope climber', 'nature scout'],
    settings: ['jungle path', 'hidden bridge', 'rocky cave', 'sunny trail'],
    goals: ['cross the pebble bridge', 'build a camp tower', 'paint trail flags', 'share the picnic pack'],
    problems: ['sleepy rocks on the rug', 'tippy camp blocks', 'drippy flag paint', 'rolling picnic cups'],
    helpers: ['camp ranger', 'bridge builder', 'park ranger', 'trail builder', 'rope climber', 'nature scout'],
    attempts: ['line the pebbles', 'stack the blocks', 'dab the flag paint', 'catch the cups'],
    climax: ['the pebble bridge opened', 'the camp tower stood tall', 'the flags dried bright', 'the cups settled in a row'],
    solutions: ['crossed the pebble bridge', 'built the camp tower', 'waved the trail flags', 'shared the picnic pack'],
    animations: ['floating', 'path'],
  },
  animals: {
    icon: '🐾',
    place: 'animal home',
    heroes: ['animal caretaker', 'zookeeper', 'habitat keeper', 'animal rescuer'],
    settings: ['animal home', 'quiet habitat', 'feeding spot', 'safe nest'],
    goals: ['help an animal friend', 'find a safe home', 'share food', 'protect the habitat'],
    problems: ['a hungry animal', 'a lost animal', 'a messy habitat', 'a broken nest'],
    helpers: ['zookeeper', 'animal caretaker', 'animal rescuer', 'habitat keeper'],
    attempts: ['find food', 'look for tracks', 'clean the habitat', 'fix the nest'],
    climax: ['fed the animal', 'found the tracks', 'cleaned the habitat', 'fixed the safe nest'],
    solutions: ['helped the animal feel safe', 'found the animal home', 'made the habitat better', 'protected the animal friends'],
    animations: ['leaves'],
  },
  castle: {
    icon: '🏰',
    place: 'castle hall',
    heroes: ['royal scout', 'brave knight', 'spell learner', 'wise wizard'],
    settings: ['castle hall', 'garden gate', 'tower room', 'royal courtyard'],
    goals: ['protect the castle', 'find the key', 'help a royal friend', 'learn a spell'],
    problems: ['a missing key', 'a stuck gate', 'a worried royal friend', 'a tricky spell'],
    helpers: ['wise wizard', 'brave knight', 'royal aide', 'castle guard'],
    attempts: ['search for the key', 'open the gate', 'comfort the friend', 'practice the spell'],
    climax: ['found the key', 'opened the gate', 'helped the royal friend', 'used the spell safely'],
    solutions: ['protected the castle', 'found the hidden key', 'helped everyone feel safe', 'solved the castle problem'],
    animations: ['sparkle'],
  },
  community: {
    icon: '🏘️',
    place: 'neighborhood',
    heroes: ['park ranger', 'safety officer', 'crossing guard', 'town worker'],
    settings: ['busy street', 'help center', 'playground', 'neighborhood corner'],
    goals: ['start the helper parade', 'stand the safety cones', 'share the park picnic', 'bring neighbors together'],
    problems: ['a wobbly cone line', 'a tumbling package cart', 'a worried neighbor', 'a messy playground'],
    helpers: ['safety officer', 'town worker', 'crossing guard', 'park ranger'],
    attempts: ['stand the cones', 'roll the package cart', 'help the neighbor', 'clean the playground'],
    climax: ['the cones stood in a bright line', 'the package cart rolled smoothly', 'helped the neighbor smile', 'cleaned the playground'],
    solutions: ['started the helper parade', 'made the park corner ready', 'kept everyone safe', 'brought friends together'],
    animations: ['sparkle'],
  },
  food: {
    icon: '🍽️',
    place: 'kitchen',
    heroes: ['chef', 'waiter', 'baker', 'recipe reader'],
    settings: ['busy kitchen', 'snack table', 'recipe corner', 'serving counter'],
    goals: ['make a tasty treat', 'share a snack', 'find the recipe', 'help cook dinner'],
    problems: ['a missing ingredient', 'a spilled bowl', 'a mixed-up recipe', 'a hungry friend'],
    helpers: ['chef', 'waiter', 'baker', 'recipe reader'],
    attempts: ['find the ingredient', 'clean the spill', 'read the recipe', 'share the snack'],
    climax: ['found the ingredient', 'fixed the recipe', 'made the snack', 'helped the hungry friend'],
    solutions: ['shared the tasty treat', 'finished the recipe', 'cleaned the kitchen', 'made everyone smile'],
    animations: ['sparkle'],
  },
  future: {
    icon: '🤖',
    place: 'future lab',
    heroes: ['robot engineer', 'city coder', 'gadget builder', 'tech inventor'],
    settings: ['robot factory', 'bright city', 'control room', 'gadget lab'],
    goals: ['fix the robot', 'help the city', 'build a gadget', 'solve a tech puzzle'],
    problems: ['a blinking alarm', 'a stuck robot', 'a missing code', 'a broken gadget'],
    helpers: ['robot engineer', 'city coder', 'gadget builder', 'technician'],
    attempts: ['check the code', 'restart the robot', 'build a tool', 'solve the puzzle'],
    climax: ['fixed the code', 'helped the robot move', 'built the tool', 'solved the tech puzzle'],
    solutions: ['saved the future city', 'fixed the robot', 'made the gadget work', 'helped the crew succeed'],
    animations: ['floating'],
  },
  game: {
    icon: '🎮',
    place: 'game level',
    heroes: ['game coach', 'arcade guide', 'puzzle designer', 'team captain'],
    settings: ['first level', 'bonus room', 'puzzle zone', 'arcade stage'],
    goals: ['beat the level', 'find the bonus star', 'help the players win', 'solve the puzzle'],
    problems: ['a locked level', 'a missing star', 'a tricky puzzle', 'a frozen controller'],
    helpers: ['game coach', 'puzzle designer', 'team captain', 'arcade guide'],
    attempts: ['try the pattern', 'find the star', 'unlock the level', 'restart the controller'],
    climax: ['beat the level', 'found the star', 'solved the puzzle', 'unlocked the next stage'],
    solutions: ['won the game round', 'opened the next level', 'helped the players win', 'finished the challenge'],
    animations: ['sparkle'],
  },
  holiday: {
    icon: '🎉',
    place: 'celebration',
    heroes: ['party planner', 'gift wrapper', 'decorator', 'event host'],
    settings: ['party room', 'gift table', 'decorated hall', 'celebration garden'],
    goals: ['share joy', 'find a gift', 'decorate the room', 'help a friend celebrate'],
    problems: ['a missing gift', 'fallen decorations', 'a late guest', 'a rainy celebration'],
    helpers: ['gift wrapper', 'decorator', 'party planner', 'event host'],
    attempts: ['look for the gift', 'fix decorations', 'welcome the guest', 'move the party inside'],
    climax: ['found the gift', 'fixed the decorations', 'welcomed the guest', 'saved the celebration'],
    solutions: ['shared a happy celebration', 'helped the party begin', 'made the room bright', 'ended with joyful friends'],
    animations: ['sparkle'],
  },
  party: {
    icon: '🎉',
    place: 'party room',
    heroes: ['party planner', 'birthday planner', 'balloon artist', 'gift wrapper'],
    settings: ['party room', 'gift table', 'cake table', 'balloon corner'],
    goals: ['find the gift', 'share the cake', 'help a friend dance', 'fix the music'],
    problems: ['a missing gift', 'spilled juice', 'a quiet speaker', 'fallen balloons'],
    helpers: ['party planner', 'birthday host', 'music DJ', 'cake baker'],
    attempts: ['look under balloons', 'clean the juice', 'fix the speaker', 'hang balloons again'],
    climax: ['found the gift', 'made the table clean', 'turned the music on', 'lifted the bright balloons'],
    solutions: ['shared a happy surprise', 'helped the party begin', 'played happy music', 'made everyone clap'],
    animations: ['sparkle'],
  },
  music: {
    icon: '🎵',
    place: 'music stage',
    heroes: ['singer', 'band director', 'beat maker', 'stage performer'],
    settings: ['music stage', 'practice room', 'dance floor', 'quiet studio'],
    goals: ['play a song', 'help the band', 'find the beat', 'share music'],
    problems: ['a missing instrument', 'a mixed-up song', 'a quiet speaker', 'a nervous performer'],
    helpers: ['band director', 'beat maker', 'music teacher', 'stage manager'],
    attempts: ['find the instrument', 'practice the song', 'fix the speaker', 'cheer for the performer'],
    climax: ['found the beat', 'played the song', 'fixed the speaker', 'helped the performer shine'],
    solutions: ['shared the music', 'helped the band play', 'finished the song', 'made the stage happy'],
    animations: ['sparkle'],
  },
  ocean: {
    icon: '🌊',
    place: 'water world',
    heroes: ['lifeguard', 'sea explorer', 'boat captain', 'reef keeper'],
    settings: ['sandy beach', 'coral reef', 'small boat', 'deep blue bay'],
    goals: ['help sea friends', 'find a shell clue', 'cross the water safely', 'protect the reef'],
    problems: ['stormy waves', 'a lost shell', 'a stuck boat', 'a dark reef'],
    helpers: ['sea explorer', 'boat captain', 'reef keeper', 'lifeguard'],
    attempts: ['follow the waves', 'find the shell', 'free the boat', 'light the reef'],
    climax: ['calmed the waves', 'found the shell clue', 'freed the boat', 'protected the reef'],
    solutions: ['helped the sea friends', 'reached the shore safely', 'saved the reef', 'finished the water adventure'],
    animations: ['waves'],
  },
  pirate: {
    icon: '🏴‍☠️',
    place: 'pirate cove',
    heroes: ['ship captain', 'treasure mapper', 'navigator', 'sailor'],
    settings: ['pirate cove', 'wooden ship', 'treasure beach', 'quiet harbor'],
    goals: ['find the treasure map', 'help the ship crew', 'reach the harbor', 'share the treasure'],
    problems: ['a missing map', 'stormy waves', 'a stuck anchor', 'a tricky treasure clue'],
    helpers: ['treasure mapper', 'ship captain', 'navigator', 'sailor'],
    attempts: ['look for the map', 'steady the ship', 'free the anchor', 'solve the treasure clue'],
    climax: ['found the map', 'sailed through the waves', 'freed the anchor', 'solved the treasure clue'],
    solutions: ['found the treasure map', 'helped the ship crew', 'reached the harbor', 'shared the treasure'],
    animations: ['waves'],
  },
  sky: {
    icon: '☁️',
    place: 'cloud city',
    heroes: ['cloud scout', 'sky guide', 'weather watcher', 'pilot'],
    settings: ['cloud city', 'sky bridge', 'windy tower', 'sunny landing spot'],
    goals: ['find the safe path', 'help the sky crew', 'read the weather', 'reach the landing spot'],
    problems: ['strong wind', 'a missing cloud path', 'a broken sky bridge', 'dark clouds'],
    helpers: ['cloud scout', 'weather watcher', 'pilot', 'sky guide'],
    attempts: ['check the wind', 'follow the cloud path', 'fix the sky bridge', 'wait for clear sky'],
    climax: ['found the cloud path', 'fixed the sky bridge', 'guided the sky crew safely', 'waited until clouds passed'],
    solutions: ['found the safe path', 'helped the sky crew', 'reached the landing spot', 'finished the sky adventure'],
    animations: ['floating'],
  },
  school: {
    icon: '📚',
    place: 'school room',
    heroes: ['classroom teacher', 'librarian', 'reading tutor', 'teacher assistant'],
    settings: ['classroom', 'library corner', 'science table', 'reading rug'],
    goals: ['learn something new', 'find a book', 'help the class', 'solve a school puzzle'],
    problems: ['a missing book', 'a messy table', 'a hard question', 'a broken pencil box'],
    helpers: ['teacher assistant', 'librarian', 'kind teacher', 'reading tutor'],
    attempts: ['look for the book', 'clean the table', 'answer the question', 'fix the pencil box'],
    climax: ['found the book', 'answered the question', 'cleaned the table', 'helped the class'],
    solutions: ['learned something new', 'helped the classroom', 'finished the school job', 'shared a good idea'],
    animations: ['sparkle'],
  },
  science: {
    icon: '🔬',
    place: 'science lab',
    heroes: ['scientist', 'lab assistant', 'inventor', 'robot designer'],
    settings: ['science lab', 'experiment table', 'robot corner', 'discovery room'],
    goals: ['make a discovery', 'fix the machine', 'test an idea', 'help the lab crew'],
    problems: ['a broken tool', 'lost notes', 'a messy experiment', 'a dark lab'],
    helpers: ['lab assistant', 'inventor', 'robot designer', 'scientist'],
    attempts: ['fix the tool', 'find the notes', 'clean the experiment', 'turn on the light'],
    climax: ['fixed the tool', 'found the notes', 'tested the idea', 'saved the experiment'],
    solutions: ['made a discovery', 'helped the lab crew', 'finished the experiment', 'solved the science puzzle'],
    animations: ['sparkle'],
  },
  space: {
    icon: '🚀',
    place: 'space station',
    heroes: ['astronaut', 'space pilot', 'rocket captain', 'robot engineer'],
    settings: ['moon base', 'starship', 'space station', 'new planet'],
    goals: ['find a new planet', 'help the crew', 'fix the starship', 'solve a space mystery'],
    problems: ['a meteor storm', 'a lost signal', 'a broken engine', 'a dark space cloud'],
    helpers: ['robot engineer', 'space pilot', 'astronaut', 'rocket captain'],
    attempts: ['fix the engine', 'follow the signal', 'map a new path', 'light the way'],
    climax: ['fixed the starship', 'found the signal', 'guided the crew', 'solved the space mystery'],
    solutions: ['saved the starship', 'found the new planet', 'helped the crew', 'finished the space adventure'],
    animations: ['floating'],
  },
  sports: {
    icon: '⚽',
    place: 'playing field',
    heroes: ['team captain', 'coach', 'referee', 'goalie'],
    settings: ['playing field', 'team bench', 'practice court', 'scoreboard spot'],
    goals: ['help the team win', 'learn a new move', 'score a point', 'share good teamwork'],
    problems: ['a missing ball', 'a tricky play', 'a tired teammate', 'a broken scoreboard'],
    helpers: ['team captain', 'coach', 'goalie', 'referee'],
    attempts: ['find the ball', 'practice the play', 'help the teammate', 'fix the scoreboard'],
    climax: ['found the ball', 'made the play', 'helped the teammate', 'scored the point'],
    solutions: ['helped the team win', 'shared good teamwork', 'finished the game', 'made the team proud'],
    animations: ['bounce'],
  },
  toy: {
    icon: '🧸',
    place: 'toy room',
    heroes: ['toy maker', 'block builder', 'shop clerk', 'game designer'],
    settings: ['toy shelf', 'block corner', 'play mat', 'toy store aisle'],
    goals: ['build something new', 'find a toy friend', 'fix a toy', 'share playtime'],
    problems: ['a missing block', 'a broken wheel', 'a mixed-up shelf', 'a lonely toy'],
    helpers: ['toy maker', 'block builder', 'shop clerk', 'game designer'],
    attempts: ['find the block', 'fix the wheel', 'sort the shelf', 'invite the toy'],
    climax: ['found the block', 'fixed the wheel', 'sorted the shelf', 'helped the toy smile'],
    solutions: ['built something new', 'fixed the toy', 'shared playtime', 'made the toy room happy'],
    animations: ['sparkle'],
  },
  weather: {
    icon: '🌦️',
    place: 'weather day',
    heroes: ['weather watcher', 'umbrella guide', 'storm spotter', 'cloud scout'],
    settings: ['cloudy sky', 'rainy sidewalk', 'sunny yard', 'weather station'],
    goals: ['stay safe outside', 'help a friend', 'read the sky', 'find the best path'],
    problems: ['strong wind', 'heavy rain', 'hot sun', 'dark clouds'],
    helpers: ['weather watcher', 'umbrella guide', 'storm spotter', 'cloud scout'],
    attempts: ['check the sky', 'share an umbrella', 'find shade', 'wait safely'],
    climax: ['read the weather signs', 'helped the friend stay dry', 'found safe shade', 'waited until clouds passed'],
    solutions: ['stayed safe outside', 'helped everyone stay comfortable', 'found the best path', 'finished the weather day'],
    animations: ['weather'],
  },
}

const branchProblemTemplates = {
  adventure: [
    { label: ({ goalObject }) => `the map to the ${goalObject} blows away`, image: '🗺️', tags: ['lost', 'puzzle'] },
    { label: ({ goalObject }) => `a traveler needs the ${goalObject} before sunset`, image: '🙂', tags: ['help', 'lost'] },
    { label: ({ setting }) => `a secret door closes near ${setting}`, image: '🚪', tags: ['blocked', 'mystery'] },
    { label: ({ goalObject }) => `the ${goalObject} is locked inside a surprise box`, image: '🔐', tags: ['stuck', 'puzzle'] },
  ],
  animals: [
    { label: ({ setting }) => `a little animal gets lost near ${setting}`, image: '🐾', tags: ['lost', 'help', 'animal'] },
    { label: ({ goalObject }) => `the ${goalObject} disappears before feeding time`, image: '🥣', tags: ['lost', 'hungry', 'animal'] },
    { label: ({ setting }) => `a scared animal needs help at ${setting}`, image: '💛', tags: ['help', 'animal'] },
    { label: ({ goalObject }) => `the ${goalObject} is tangled in a branch`, image: '🧶', tags: ['stuck', 'help'] },
  ],
  castle: [
    { label: ({ setting }) => `the royal invitation gets lost at ${setting}`, image: '✉️', tags: ['lost', 'help'] },
    { label: ({ goalObject }) => `the ${goalObject} is hidden by castle fog`, image: '🌫️', tags: ['lost', 'mystery'] },
    { label: ({ setting }) => `a worried guest waits at ${setting}`, image: '💛', tags: ['help'] },
    { label: ({ goalObject }) => `the ${goalObject} breaks before the royal visit`, image: '🏰', tags: ['broken', 'safe'] },
  ],
  community: [
    { label: ({ setting }) => `neighbors cannot cross safely at ${setting}`, image: '🚦', tags: ['blocked', 'safe'] },
    { label: ({ goalObject }) => `the ${goalObject} is missing before the town worker arrives`, image: '🔎', tags: ['lost', 'help'] },
    { label: ({ setting }) => `a lost note sends everyone to ${setting}`, image: '📝', tags: ['lost', 'puzzle'] },
    { label: ({ goalObject }) => `the ${goalObject} blocks the crosswalk`, image: '📦', tags: ['stuck', 'help'] },
  ],
  desert: [
    { label: ({ setting }) => `a thirsty camel waits near ${setting}`, image: '💧', tags: ['hungry', 'help', 'safe'] },
    { label: ({ goalObject }) => `the ${goalObject} is buried in soft sand`, image: '🏜️', tags: ['lost', 'stuck'] },
    { label: ({ setting }) => `the trail marker disappears at ${setting}`, image: '🧭', tags: ['lost', 'safe'] },
    { label: ({ goalObject }) => `the ${goalObject} is empty before the desert guide can use it`, image: '💧', tags: ['help'] },
  ],
  food: [
    { label: ({ goalObject }) => `the ${goalObject} spills before anyone can share`, image: '🍲', tags: ['mess', 'help'] },
    { label: ({ setting }) => `the recipe card disappears at ${setting}`, image: '🧁', tags: ['lost', 'puzzle'] },
    { label: ({ goalObject }) => `the last piece of the ${goalObject} goes missing`, image: '🥣', tags: ['lost', 'help'] },
    { label: ({ setting }) => `a hungry guest waits at ${setting}`, image: '🍎', tags: ['hungry', 'help'] },
  ],
  future: [
    { label: ({ setting }) => `a blinking alarm calls for help at ${setting}`, image: '🚨', tags: ['puzzle', 'safe'] },
    { label: ({ goalObject }) => `the code for the ${goalObject} disappears`, image: '💻', tags: ['puzzle', 'lost'] },
    { label: ({ setting }) => `a robot loses its way in ${setting}`, image: '🤖', tags: ['lost', 'help'] },
    { label: ({ goalObject }) => `the ${goalObject} breaks before the launch`, image: '🛠️', tags: ['stuck', 'broken'] },
  ],
  music: [
    { label: ({ setting }) => `the song card disappears at ${setting}`, image: '🎵', tags: ['lost', 'help'] },
    { label: ({ goalObject }) => `the ${goalObject} loses its ending`, image: '🎵', tags: ['puzzle', 'help'] },
    { label: ({ setting }) => `the speaker at ${setting} breaks before the show`, image: '🔊', tags: ['broken', 'help'] },
    { label: ({ goalObject }) => `a nervous performer needs practice with the ${goalObject}`, image: '🥁', tags: ['help'] },
  ],
  nature: [
    { label: ({ setting }) => `a trail gets blocked near ${setting}`, image: '🥾', tags: ['blocked', 'safe'] },
    { label: ({ goalObject }) => `the ${goalObject} is covered by leaves`, image: '🍃', tags: ['lost', 'help'] },
    { label: ({ setting }) => `a small animal gets lost at ${setting}`, image: '✨', tags: ['lost', 'help'] },
    { label: ({ goalObject }) => `the ${goalObject} breaks before anyone can cross`, image: '🌉', tags: ['broken', 'safe'] },
  ],
  ocean: [
    { label: ({ setting }) => `a secret message gets trapped at ${setting}`, image: '🫧', tags: ['blocked', 'puzzle'] },
    { label: ({ goalObject }) => `the ${goalObject} drifts away from the dock`, image: '🌊', tags: ['lost', 'help'] },
    { label: ({ setting }) => `a sea turtle loses the way at ${setting}`, image: '🐠', tags: ['lost', 'safe'] },
    { label: ({ goalObject }) => `the ${goalObject} is tangled in seaweed`, image: '🌿', tags: ['stuck', 'help'] },
  ],
  party: [
    { label: ({ setting }) => `the surprise invitation disappears at ${setting}`, image: '🎈', tags: ['lost', 'help'] },
    { label: ({ goalObject }) => `the ${goalObject} falls before the party starts`, image: '🎂', tags: ['broken', 'safe'] },
    { label: ({ setting }) => `a party guest worries the party will be canceled at ${setting}`, image: '🎵', tags: ['help'] },
    { label: ({ goalObject }) => `the ${goalObject} is stuck where nobody can reach it`, image: '🎁', tags: ['stuck', 'help'] },
  ],
  science: [
    { label: ({ setting }) => `the important notes disappear at ${setting}`, image: '🔬', tags: ['lost', 'help'] },
    { label: ({ goalObject }) => `the ${goalObject} has a clue nobody understands`, image: '🧩', tags: ['puzzle', 'help'] },
    { label: ({ setting }) => `the class loses the key clue in ${setting}`, image: '💡', tags: ['lost', 'puzzle'] },
    { label: ({ goalObject }) => `the ${goalObject} spills before the answer is found`, image: '🧪', tags: ['mess', 'puzzle'] },
  ],
  sky: [
    { label: ({ setting }) => `a strong wind carries the clue away from ${setting}`, image: '💨', tags: ['weather', 'lost'] },
    { label: ({ goalObject }) => `the ${goalObject} floats away from the sky bridge`, image: '☁️', tags: ['stuck', 'help'] },
    { label: ({ setting }) => `dark clouds cover ${setting}`, image: '🌥️', tags: ['dark', 'weather'] },
    { label: ({ goalObject }) => `the ${goalObject} is hidden in mist`, image: '🌫️', tags: ['lost', 'mystery'] },
  ],
  snow: [
    { label: ({ setting }) => `a skater slips and needs help at ${setting}`, image: '🧊', tags: ['danger', 'safe'] },
    { label: ({ goalObject }) => `the ${goalObject} is buried in snow`, image: '❄️', tags: ['lost', 'stuck'] },
    { label: ({ setting }) => `a cold penguin waits at ${setting}`, image: '🧣', tags: ['weather', 'safe', 'help'] },
    { label: ({ goalObject }) => `the ${goalObject} falls apart before the game`, image: '☃️', tags: ['broken', 'help'] },
  ],
  sports: [
    { label: ({ setting }) => `a teammate needs help at ${setting}`, image: '🏀', tags: ['help', 'safe'] },
    { label: ({ goalObject }) => `the ${goalObject} breaks before the game`, image: '🥅', tags: ['broken', 'safe'] },
    { label: ({ setting }) => `the team flag disappears at ${setting}`, image: '📣', tags: ['lost', 'help'] },
    { label: ({ goalObject }) => `the ${goalObject} is blocked by cones`, image: '🚧', tags: ['blocked', 'help'] },
  ],
  weather: [
    { label: ({ setting }) => `a strong wind carries the plan away from ${setting}`, image: '💨', tags: ['weather', 'lost'] },
    { label: ({ goalObject }) => `the ${goalObject} gets soaked`, image: '🌧️', tags: ['weather', 'help'] },
    { label: ({ setting }) => `a hiker needs shade at ${setting}`, image: '☀️', tags: ['heat', 'safe', 'help'] },
    { label: ({ goalObject }) => `dark clouds cover the ${goalObject}`, image: '☁️', tags: ['dark', 'weather'] },
  ],
}

const compatibilityTags = ['lost', 'missing', 'hidden', 'locked', 'closed', 'guarded', 'fallen', 'torn', 'readable', 'broken', 'weather', 'storm', 'help', 'stuck', 'puzzle', 'mystery', 'blocked', 'safe', 'dark', 'mess', 'heat', 'danger', 'hungry', 'tired', 'quiet', 'animal', 'dragon']

function inferStoryTags(label, fallbackTags = []) {
  const text = String(label || '').toLowerCase()
  const tags = new Set(fallbackTags)

  if (/\b(lost|missing|find|found|look for|search|clue|map)\b/.test(text)) tags.add('lost')
  if (/\b(broken|fix|fixed|repair|repaired|cracked|jammed)\b/.test(text)) tags.add('broken')
  if (/\btorn\b/.test(text)) {
    tags.add(/\b(plan|paper|map|card|note|cloth|fabric|wrapping)\b/.test(text) ? 'puzzle' : 'broken')
  }
  if (/\b(storm|rain|wind|cloud|weather|waves|fog|snow|shade|sun|clear sky|too hot|hot sun)\b/.test(text)) tags.add('weather')
  if (/\b(too hot|hot sun|heat|lava)\b/.test(text)) tags.add('heat')
  if (/\b(help|helped|share|shared|friend|team|teammate|kind|hungry|tired|worried|sleepy|too quiet|hard to hear)\b/.test(text)) tags.add('help')
  if (/\b(stuck|free|freed|anchor|tangled|buried|too high|too heavy|too wobbly|too slow)\b/.test(text)) tags.add('stuck')
  if (/\b(puzzle|riddle|tricky|solve|solved|code|mixed[- ]up|hard to see|too dark|dim)\b/.test(text)) tags.add('puzzle')
  if (/\b(blocked|block|blocks|closed|clear|cleared|crowded|too twisty|too slippery|too windy|not safe)\b/.test(text)) tags.add('blocked')
  if (/\b(safe|safely|protect|protected|shelter|steady|calm|not safe)\b/.test(text)) tags.add('safe')
  if (/\b(messy|mess|spill|spilled|dirty|sticky|crumbly|scattered|muddy|plain|clean|cleaned)\b/.test(text)) tags.add('mess')
  if (/\b(danger|dangerous|wobbly|not safe)\b/.test(text)) tags.add('danger')

  return [...tags]
}

function branchSafeNoun(label, fallback = 'story plan') {
  const clean = stripArticle(cleanAwkwardGeneratedPhrase(label || fallback))
    .replace(/\b(to|the|a|an)\s+$/i, '')
    .trim()
  return clean || fallback
}

function semanticPlaceKey(value = '') {
  return stripArticle(cleanAwkwardGeneratedPhrase(value))
    .toLowerCase()
    .replace(/\b(place|spot|area|corner|station|room|table|counter|aisle)\b/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

function distinctSearchPlace(themeMeta, problemObject, selectedSetting) {
  const objectKey = semanticPlaceKey(problemObject)
  const settingKey = semanticPlaceKey(selectedSetting)
  if (objectKey && settingKey && objectKey !== settingKey) return selectedSetting

  const themeText = [themeMeta?.id, themeMeta?.label, themeMeta?.theme, problemObject, ...(themeMeta?.tags || [])].filter(Boolean).join(' ').toLowerCase()
  const candidates = []
  const contextKey = getContextKey(themeMeta)
  if (contextKey) {
    candidates.push(...((contextualThemePacks[contextKey]?.settings || []).map((entry) => entry[0])))
  }
  candidates.push(...(getFamilyBlueprint(themeMeta).settings || []))
  if (/\b(cash register|checkout|toy|store|shop)\b/.test(themeText)) {
    candidates.push('checkout counter', 'toy aisle', 'front counter', 'store shelf')
  }
  candidates.push('nearby shelf', 'front counter', 'story corner')

  return candidates.find((candidate) => semanticPlaceKey(candidate) !== objectKey) || 'nearby shelf'
}

function branchGoalObject(goal, themeMeta = null) {
  const action = cleanActionPhrase(goal?.label, '')
  return branchSafeNoun(goalNeedObjectForGoal(goal, themeMeta) || goalObjectFromAction(action) || action || 'goal')
}

function goalIntentFor(goal = {}) {
  const safeGoal = goal || {}
  const text = `${safeGoal.label || ''} ${(safeGoal.tags || []).join(' ')}`.toLowerCase()
  if (/\b(find|discover|search|treasure|clue|look for)\b/.test(text)) return 'find'
  if (/\b(help|rescue|save|protect|care|feed|comfort)\b/.test(text)) return 'help'
  if (/\b(fix|repair|build|make|paint|decorate|clean|cook|bake|create|finish)\b/.test(text)) return 'make'
  if (/\b(share|give|bring|return|deliver)\b/.test(text)) return 'share'
  if (/\b(play|score|shoot|pass|win|start|race|dance|sing|perform|cheer|hit|catch|run the bases|beat the drum|lead the band)\b/.test(text)) return 'play'
  if (/\b(reach|cross|travel|go|follow|ride|fly|sail|stay safe|safe path)\b/.test(text)) return 'reach'
  if (/\b(solve|learn|answer|read|code|mystery|puzzle)\b/.test(text)) return 'solve'
  return 'help'
}

function getGoalLinkedProblemTemplates(goal = {}) {
  const intent = goalIntentFor(goal)
  const goalPathLabel = ({ goalObject }) => `${goalObject} path`
  const goalMapLabel = ({ goalObject }) => `${goalObject} map`
  const goalClueLabel = ({ goalObject }) => `${goalObject} clue`
  const goalToolLabel = ({ goalObject }) => `${goalObject} tool`
  const spillProblemFor = ({ goalObject }) => (
    isSpillableProblemObject(goalObject)
      ? `a spilled ${goalObject}`
      : `${surfaceMessPatternForObject(goalObject).adj} ${goalObject}`
  )
  const blockedProblemFor = ({ goalObject }) => {
    const pattern = blockedReplacementPatternForObject(goalObject)
    return `${pattern.adj} ${goalObject}`
  }
  const blockedProblemTagsFor = ({ goalObject }) => {
    const pattern = blockedReplacementPatternForObject(goalObject)
    return [pattern.tag, 'help']
  }
  const common = [
    { label: ({ goalObject }) => `a missing ${goalObject}`, image: '🔎', tags: ['lost', 'help'] },
    { label: ({ goalObject }) => `a broken ${goalObject}`, image: '🛠️', tags: ['broken', 'help'] },
    { label: ({ goalObject }) => `a hidden ${goalObject}`, image: '🎁', tags: ['lost', 'help'] },
    { label: ({ goalObject }) => `a stuck ${goalObject}`, image: '🪢', tags: ['stuck', 'help'] },
  ]
  const byIntent = {
    find: [
      { label: ({ goalObject }) => `a missing ${goalObject}`, image: '🔎', tags: ['lost', 'puzzle'] },
      { label: ({ goalObject }) => `a hidden ${goalObject}`, image: '🎁', tags: ['lost', 'puzzle'] },
      { label: ({ goalObject }) => `a lost ${goalObject}`, image: '🧭', tags: ['lost', 'help'] },
      { label: ({ goalObject }) => `a missing ${goalMapLabel({ goalObject })}`, image: '🗺️', tags: ['lost', 'puzzle'] },
      { label: ({ goalObject }) => `a hidden ${goalClueLabel({ goalObject })}`, image: '🧩', tags: ['lost', 'puzzle'] },
      { label: ({ goalObject }) => `a blocked ${goalPathLabel({ goalObject })}`, image: '🚧', tags: ['blocked', 'help'] },
      { label: ({ goalObject }) => `a tricky ${goalClueLabel({ goalObject })}`, image: '❓', tags: ['puzzle'] },
      { label: ({ goalObject }) => `a stuck ${goalObject}`, image: '🪢', tags: ['stuck', 'help'] },
      { label: ({ goalObject }) => `a dark ${goalPathLabel({ goalObject })}`, image: '💡', tags: ['blocked', 'dark'] },
      { label: ({ goalObject }) => `a missing ${goalToolLabel({ goalObject })}`, image: '🛠️', tags: ['lost', 'help'] },
      { label: ({ goalObject }) => `a closed ${goalPathLabel({ goalObject })}`, image: '🚪', tags: ['blocked', 'help'] },
      { label: ({ goalObject }) => `a mixed-up ${goalMapLabel({ goalObject })}`, image: '🧩', tags: ['puzzle'] },
    ],
    help: [
      { label: ({ goalObject }) => `a missing ${goalObject}`, image: '🔎', tags: ['lost', 'help'] },
      { label: ({ goalObject }) => `a broken ${goalObject}`, image: '🛠️', tags: ['broken', 'help'] },
      { label: ({ goalObject }) => `a stuck ${goalObject}`, image: '🪢', tags: ['stuck', 'help'] },
      { label: spillProblemFor, image: '🧽', tags: ['mess', 'help'] },
      { label: ({ goalObject }) => `a worried ${goalObject}`, image: '💛', tags: ['help'] },
      { label: ({ goalObject }) => `a lost ${goalObject}`, image: '🧭', tags: ['lost', 'help'] },
      { label: ({ goalObject }) => `a blocked ${goalPathLabel({ goalObject })}`, image: '🚧', tags: ['blocked', 'help'] },
      { label: ({ goalObject }) => `a hidden ${goalToolLabel({ goalObject })}`, image: '🛠️', tags: ['lost', 'help'] },
    ],
    make: [
      { label: ({ goalObject }) => `a missing ${goalObject}`, image: '🧩', tags: ['lost', 'puzzle'] },
      { label: ({ goalObject }) => `a broken ${goalObject}`, image: '🛠️', tags: ['broken', 'help'] },
      { label: spillProblemFor, image: '🧽', tags: ['mess', 'help'] },
      { label: ({ goalObject }) => `a stuck ${goalObject}`, image: '🪢', tags: ['stuck', 'help'] },
      { label: ({ goalObject }) => `a missing ${goalToolLabel({ goalObject })}`, image: '🛠️', tags: ['lost', 'help'] },
      { label: ({ goalObject }) => `a mixed-up ${goalObject}`, image: '🧩', tags: ['puzzle'] },
      { label: ({ goalObject }) => `a blocked ${goalPathLabel({ goalObject })}`, image: '🚧', tags: ['blocked', 'help'] },
      { label: ({ goalObject }) => `a hidden ${goalObject}`, image: '🎁', tags: ['lost', 'help'] },
    ],
    share: [
      { label: ({ goalObject }) => `a missing ${goalObject}`, image: '🔎', tags: ['lost', 'help'] },
      { label: ({ goalObject }) => `a broken ${goalObject}`, image: '💔', tags: ['broken', 'help'] },
      { label: spillProblemFor, image: '🧽', tags: ['mess', 'help'] },
      { label: ({ goalObject }) => `a stuck ${goalObject}`, image: '🪢', tags: ['stuck', 'help'] },
      { label: ({ goalObject }) => `a hidden ${goalObject}`, image: '🎁', tags: ['lost', 'help'] },
      { label: ({ goalObject }) => `a missing ${goalPathLabel({ goalObject })}`, image: '🧭', tags: ['lost', 'help'] },
      { label: ({ goalObject }) => `a blocked ${goalPathLabel({ goalObject })}`, image: '🚧', tags: ['blocked', 'help'] },
      { label: ({ goalObject }) => `a messy ${goalObject} spot`, image: '🧽', tags: ['mess', 'help'] },
    ],
    play: [
      { label: ({ goalObject }) => `a missing ${goalObject}`, image: '🔎', tags: ['lost', 'help'] },
      { label: ({ goalObject }) => `a broken ${goalObject}`, image: '🛠️', tags: ['broken', 'help'] },
      { label: ({ goalObject }) => `a stuck ${goalObject}`, image: '🪢', tags: ['stuck', 'help'] },
      { label: blockedProblemFor, image: '🚧', tags: blockedProblemTagsFor },
      { label: ({ goalObject }) => `a missing ${goalToolLabel({ goalObject })}`, image: '🛠️', tags: ['lost', 'help'] },
      { label: ({ goalObject }) => `a blocked ${goalPathLabel({ goalObject })}`, image: '🚧', tags: ['blocked', 'help'] },
      { label: ({ goalObject }) => `a messy ${goalObject}`, image: '🧽', tags: ['mess', 'help'] },
      { label: ({ goalObject }) => `a hidden ${goalObject}`, image: '🎁', tags: ['lost', 'help'] },
    ],
    reach: [
      { label: blockedProblemFor, image: '🚧', tags: blockedProblemTagsFor },
      { label: ({ goalObject }) => `a missing ${goalObject}`, image: '🧭', tags: ['lost', 'blocked'] },
      { label: ({ goalObject }) => `a stuck ${goalObject}`, image: '🪢', tags: ['stuck', 'help'] },
      { label: ({ goalObject }) => `a broken ${goalObject}`, image: '🛠️', tags: ['broken', 'help'] },
      { label: ({ goalObject }) => `a blocked ${goalPathLabel({ goalObject })}`, image: '🚧', tags: ['blocked', 'safe'] },
      { label: ({ goalObject }) => `a hidden ${goalMapLabel({ goalObject })}`, image: '🗺️', tags: ['lost', 'puzzle'] },
      { label: ({ goalObject }) => `a dark ${goalPathLabel({ goalObject })}`, image: '💡', tags: ['blocked', 'dark'] },
      { label: ({ goalObject }) => `a tricky ${goalClueLabel({ goalObject })}`, image: '❓', tags: ['puzzle'] },
    ],
    solve: [
      { label: ({ goalObject }) => `a missing ${goalObject}`, image: '🧩', tags: ['lost', 'puzzle'] },
      { label: ({ goalObject }) => `a tricky ${goalObject}`, image: '❓', tags: ['puzzle'] },
      { label: ({ goalObject }) => `a hidden ${goalObject}`, image: '🔎', tags: ['lost', 'puzzle'] },
      { label: ({ goalObject }) => `a stuck ${goalObject}`, image: '🪢', tags: ['stuck', 'help'] },
      { label: ({ goalObject }) => `a mixed-up ${goalObject}`, image: '🧩', tags: ['puzzle'] },
      { label: ({ goalObject }) => `a missing ${goalClueLabel({ goalObject })}`, image: '🔎', tags: ['lost', 'puzzle'] },
      { label: ({ goalObject }) => `a hidden ${goalClueLabel({ goalObject })}`, image: '🧩', tags: ['lost', 'puzzle'] },
      { label: ({ goalObject }) => `a dark ${goalObject}`, image: '💡', tags: ['puzzle', 'dark'] },
    ],
  }
  return [...(byIntent[intent] || byIntent.help), ...common]
}

function getProblemLinkedAttemptTemplates(problem = {}) {
  const tag = inferPrimaryProblemTag(problem)
  const byTag = {
    lost: [
      { label: ({ problemObject }) => `look for the ${problemObject}`, image: '🔎', tags: ['lost', 'help'] },
      { label: ({ problemObject }) => `follow clues to the ${problemObject}`, image: '🧩', tags: ['lost', 'puzzle'] },
      { label: ({ problemObject, setting }) => `search near ${setting} for the ${problemObject}`, image: '🗺️', tags: ['lost'] },
      { label: ({ problemObject }) => `ask the guide to find the ${problemObject}`, image: '🤝', tags: ['lost', 'help'] },
    ],
    broken: [
      { label: ({ problemObject }) => `fix the ${problemObject}`, image: '🛠️', tags: ['broken', 'help'] },
      { label: ({ problemObject }) => `put the ${problemObject} back together`, image: '🧰', tags: ['broken'] },
      { label: ({ problemObject }) => `bring tools for the ${problemObject}`, image: '🔧', tags: ['broken', 'help'] },
      { label: ({ problemObject }) => `make the ${problemObject} safe again`, image: '🛡️', tags: ['broken', 'safe'] },
    ],
    stuck: [
      { label: ({ problemObject }) => `free the ${problemObject}`, image: '🤝', tags: ['stuck', 'help'] },
      { label: ({ problemObject }) => `pull the ${problemObject} loose`, image: '🪢', tags: ['stuck'] },
      { label: ({ problemObject }) => `move the ${problemObject} with the guide`, image: '💪', tags: ['stuck', 'help'] },
      { label: ({ problemObject }) => `find a way to loosen the ${problemObject}`, image: '🧩', tags: ['stuck', 'puzzle'] },
    ],
    blocked: [
      { label: ({ problemObject }) => `clear the ${problemObject}`, image: '🧹', tags: ['blocked', 'help'] },
      { label: ({ problemObject }) => `move the ${problemObject} out of the way`, image: '💪', tags: ['blocked'] },
      { label: ({ problemObject }) => `make a safe path around the ${problemObject}`, image: '🛡️', tags: ['blocked', 'safe'] },
      { label: ({ problemObject }) => `ask the guide to clear the ${problemObject}`, image: '🤝', tags: ['blocked', 'help'] },
    ],
    mess: [
      { label: ({ problemObject }) => `clean up the ${problemObject}`, image: '🧽', tags: ['mess', 'help'] },
      { label: ({ problemObject }) => `pick up the spilled ${problemObject}`, image: '🧹', tags: ['mess'] },
      { label: ({ problemObject }) => `make the ${problemObject} neat again`, image: '✨', tags: ['mess'] },
      { label: ({ problemObject }) => `help clean the ${problemObject}`, image: '🤝', tags: ['mess', 'help'] },
    ],
    puzzle: [
      { label: ({ problemObject }) => `solve the clue about the ${problemObject}`, image: '🧩', tags: ['puzzle', 'help'] },
      { label: ({ problemObject }) => `read the clue for the ${problemObject}`, image: '📖', tags: ['puzzle'] },
      { label: ({ problemObject }) => `match the clues to the ${problemObject}`, image: '🔎', tags: ['puzzle', 'lost'] },
      { label: ({ problemObject }) => `ask the guide about the ${problemObject}`, image: '🤝', tags: ['puzzle', 'help'] },
    ],
    help: [
      { label: () => 'comfort the worried guest', image: '💛', tags: ['help'] },
      { label: ({ goalAction }) => `help the guest ${goalAction}`, image: '🤝', tags: ['help'] },
      { label: () => 'make a kind plan together', image: '🧡', tags: ['help'] },
      { label: () => 'ask what the guest needs', image: '🙂', tags: ['help'] },
    ],
    weather: [
      { label: () => 'find a safe place together', image: '🛡️', tags: ['weather', 'safe'] },
      { label: () => 'wait until the weather calms', image: '🌦️', tags: ['weather', 'safe'] },
      { label: () => 'protect the group from the weather', image: '☂️', tags: ['weather', 'help'] },
      { label: ({ setting }) => `look for shelter near ${setting}`, image: '🏠', tags: ['weather', 'safe'] },
    ],
    heat: [
      { label: () => 'find shade for the group', image: '☀️', tags: ['heat', 'safe', 'help'] },
      { label: () => 'bring cool water', image: '💧', tags: ['heat', 'help'] },
      { label: () => 'rest in a safe shady spot', image: '🛡️', tags: ['heat', 'safe'] },
      { label: () => 'help everyone cool down', image: '🤝', tags: ['heat', 'help'] },
    ],
    danger: [
      { label: () => 'move carefully to safety', image: '🛡️', tags: ['danger', 'safe'] },
      { label: () => 'hold hands and go slowly', image: '🤝', tags: ['danger', 'safe'] },
      { label: () => 'find a safer way around', image: '🧭', tags: ['danger', 'safe'] },
      { label: () => 'ask the guide for a safe plan', image: '💛', tags: ['danger', 'safe', 'help'] },
    ],
    fire: [
      { label: () => 'get a firefighter', image: '🤝', tags: ['fire', 'safe', 'help'] },
      { label: () => 'move everyone to safety', image: '🛡️', tags: ['fire', 'safe'] },
      { label: () => 'call for help right away', image: '📣', tags: ['fire', 'help'] },
      { label: () => 'stay back and make a safe plan', image: '💛', tags: ['fire', 'safe'] },
    ],
  }
  return byTag[tag] || byTag.help
}

function makeBranchAttemptOptions(themeResolution, state = {}) {
  const themeMeta = themeResolution?.selectedThemeMeta || state.theme || { id: 'adventure', label: 'Adventure', tags: ['adventure'] }
  const selectedSetting = branchSafeNoun(state.setting?.label, getFamilyBlueprint(themeMeta).place || 'meeting spot')
  const selectedProblem = state.problem || {}
  const problemTag = inferPrimaryProblemTag(selectedProblem)
  const selectedProblemObject = branchSafeNoun(normalizeProblemObject(selectedProblem, problemTag), 'problem')
  const contextFrame = repairStoryContextFrame(buildStoryContextFrame({
    theme: themeMeta,
    selectedProblem,
    selectedGoal: state.goal,
    selectedHelper: state.helper,
  })).frame
  const contextAttempts = contextFrame.problemState && contextFrame.problemObject
    ? getAttemptOptionsForProblem(contextFrame)
    : []
  if (contextAttempts.length > 0 && contextFrame.problemObject !== 'problem') {
    return contextAttempts.map((attempt, index) => ({
      id: `${themeMeta.id}-branch-attempt-context-${index}-${slugify(attempt.label)}`,
      label: cleanAwkwardGeneratedPhrase(attempt.label),
      storyLabel: cleanAwkwardGeneratedPhrase(attempt.action || attempt.label),
      fullLabel: cleanAwkwardGeneratedPhrase(attempt.action || attempt.label),
      image: attempt.tool === 'key' ? '🗝️'
        : attempt.tool === 'rescueRope' ? '🪢'
          : attempt.tool === 'safetyCone' ? '🚧'
            : attempt.tool === 'clue' ? '🔎'
              : getIconForOption(`${themeMeta.id}-branch-attempt-${slugify(attempt.label)}`, themeMeta.id, attempt.label, 'attempt'),
      theme: themeMeta.id,
      beat: 'attempt',
      role: 'attempt',
      tags: [...new Set([problemTag, normalizeProblemState(contextFrame.problemState), ...(attempt.tags || [])].filter(Boolean))],
      attemptAction: attempt.action,
      attemptTool: attempt.tool,
      problemObjectLabel: contextFrame.problemObject,
      problemState: contextFrame.problemState,
      generated: true,
      branchGenerated: true,
      contextGenerated: true,
      compatibleWith: { problem: problemCompatibilityTokens(selectedProblem) },
      branchContext: {
        problemObject: contextFrame.problemObject,
        problemState: contextFrame.problemState,
        setting: selectedSetting,
      },
    }))
  }
  const searchPlace = distinctSearchPlace(themeMeta, selectedProblemObject, selectedSetting)
  const problemTags = selectedProblem.tags?.length ? selectedProblem.tags : [problemTag]
  const branchValues = {
    setting: searchPlace,
    problemObject: selectedProblemObject,
    goalAction: cleanActionPhrase(state.goal?.label, 'help'),
  }
  const seen = new Set()
  return getProblemLinkedAttemptTemplates(selectedProblem).map((template, index) => {
    const rawLabel = typeof template.label === 'function' ? template.label(branchValues) : template.label
    const label = cleanAwkwardGeneratedPhrase(rawLabel)
    const key = getChoiceRepeatKey({ label })
    if (!label || seen.has(key)) return null
    seen.add(key)
    const tags = inferStoryTags(label, template.tags || [])
    return {
      id: `${themeMeta.id}-branch-attempt-${index}-${slugify(label)}`,
      label,
      storyLabel: label,
      fullLabel: label,
      image: template.image || getIconForOption(`${themeMeta.id}-branch-attempt-${slugify(label)}`, themeMeta.id, label, 'attempt'),
      theme: themeMeta.id,
      beat: 'attempt',
      role: 'attempt',
      problemObjectLabel: selectedProblemObject,
      problemState: selectedProblem.problemState || selectedProblem.state || problemTag,
      tags,
      generated: true,
      branchGenerated: true,
      compatibleWith: { problem: problemTags },
      branchContext: {
        problemObject: selectedProblemObject,
        problemTag,
        setting: searchPlace,
      },
    }
  }).filter(Boolean)
}

function getProblemLinkedClimaxTemplates(problem = {}) {
  const tag = inferPrimaryProblemTag(problem)
  const byTag = {
    lost: [
      { label: ({ problemObject }) => `found the ${problemObject}`, image: '🔎', tags: ['lost'] },
      { label: ({ problemObject }) => `spotted the ${problemObject}`, image: '👀', tags: ['lost'] },
      { label: ({ problemObject }) => `brought back the ${problemObject}`, image: '🤝', tags: ['lost', 'help'] },
      { label: ({ problemObject }) => `held up the ${problemObject}`, image: '🏅', tags: ['lost'] },
    ],
    broken: [
      { label: ({ problemObject }) => `fixed the ${problemObject}`, image: '🛠️', tags: ['broken'] },
      { label: ({ problemObject }) => `made the ${problemObject} work again`, image: '✅', tags: ['broken'] },
      { label: ({ problemObject }) => `repaired the ${problemObject}`, image: '🔧', tags: ['broken'] },
      { label: ({ problemObject }) => `put the ${problemObject} back together`, image: '🧰', tags: ['broken'] },
    ],
    stuck: [
      { label: ({ problemObject }) => `freed the ${problemObject}`, image: '🪢', tags: ['stuck'] },
      { label: ({ problemObject }) => `pulled the ${problemObject} loose`, image: '💪', tags: ['stuck'] },
      { label: ({ problemObject }) => `moved the ${problemObject}`, image: '➡️', tags: ['stuck'] },
      { label: ({ problemObject }) => `loosened the ${problemObject}`, image: '✅', tags: ['stuck'] },
    ],
    blocked: [
      { label: ({ problemObject }) => `cleared the ${problemObject}`, image: '🧹', tags: ['blocked'] },
      { label: ({ problemObject }) => `moved the ${problemObject} away`, image: '💪', tags: ['blocked'] },
      { label: () => 'opened a safe path', image: '🛡️', tags: ['blocked', 'safe'] },
      { label: ({ problemObject }) => `made a path around the ${problemObject}`, image: '🧭', tags: ['blocked'] },
    ],
    mess: [
      { label: () => 'cleaned the mess', image: '🧽', tags: ['mess'] },
      { label: ({ problemObject }) => `picked up the ${problemObject}`, image: '🧹', tags: ['mess'] },
      { label: () => 'made the place neat again', image: '✨', tags: ['mess'] },
      { label: () => 'finished cleaning together', image: '🤝', tags: ['mess', 'help'] },
    ],
    puzzle: [
      { label: () => 'solved the puzzle', image: '🧩', tags: ['puzzle'] },
      { label: () => 'found the answer', image: '💡', tags: ['puzzle'] },
      { label: () => 'matched the clues', image: '🔎', tags: ['puzzle'] },
      { label: () => 'read the final clue', image: '📖', tags: ['puzzle'] },
    ],
    weather: [
      { label: () => 'found safe shelter', image: '🏠', tags: ['weather', 'safe'] },
      { label: () => 'waited until the weather calmed', image: '🌦️', tags: ['weather'] },
      { label: () => 'kept everyone safe', image: '🛡️', tags: ['weather', 'safe'] },
      { label: () => 'moved inside safely', image: '🚪', tags: ['weather'] },
    ],
    heat: [
      { label: () => 'found cool shade', image: '🌳', tags: ['heat'] },
      { label: () => 'brought cool water', image: '💧', tags: ['heat'] },
      { label: () => 'helped everyone cool down', image: '❄️', tags: ['heat', 'help'] },
      { label: () => 'rested safely in the shade', image: '🛡️', tags: ['heat', 'safe'] },
    ],
    danger: [
      { label: () => 'found a safe way', image: '🛡️', tags: ['danger', 'safe'] },
      { label: () => 'moved carefully to safety', image: '👣', tags: ['danger'] },
      { label: () => 'made a safe plan', image: '💛', tags: ['danger', 'safe'] },
      { label: () => 'went around the danger', image: '🧭', tags: ['danger'] },
    ],
    fire: [
      { label: () => 'got help from firefighters', image: '🚒', tags: ['fire', 'safe'] },
      { label: () => 'moved everyone to safety', image: '🛡️', tags: ['fire', 'safe'] },
      { label: () => 'called for help right away', image: '📣', tags: ['fire'] },
      { label: () => 'stayed back safely', image: '💛', tags: ['fire', 'safe'] },
    ],
    help: [
      { label: () => 'brought the needed item', image: '💛', tags: ['help'] },
      { label: () => 'walked with the friend to safety', image: '🤝', tags: ['help', 'safe'] },
      { label: () => 'checked the clue card', image: '🙂', tags: ['help', 'puzzle'] },
      { label: () => 'finished the clear next step', image: '😊', tags: ['help'] },
    ],
  }
  return byTag[tag] || byTag.help
}

function makeBranchClimaxOptions(themeResolution, state = {}) {
  const themeMeta = themeResolution?.selectedThemeMeta || state.theme || { id: 'adventure', label: 'Adventure', tags: ['adventure'] }
  const selectedProblem = state.problem || {}
  const problemTag = inferPrimaryProblemTag(selectedProblem)
  const selectedProblemObject = branchSafeNoun(normalizeProblemObject(selectedProblem, problemTag), 'problem')
  const problemTags = selectedProblem.tags?.length ? selectedProblem.tags : [problemTag]
  const branchValues = { problemObject: selectedProblemObject }
  const seen = new Set()
  return getProblemLinkedClimaxTemplates(selectedProblem).map((template, index) => {
    const rawLabel = typeof template.label === 'function' ? template.label(branchValues) : template.label
    const label = cleanAwkwardGeneratedPhrase(rawLabel)
    const key = getChoiceRepeatKey({ label })
    if (!label || seen.has(key)) return null
    seen.add(key)
    const tags = inferStoryTags(label, template.tags || [])
    return {
      id: `${themeMeta.id}-branch-climax-${index}-${slugify(label)}`,
      label,
      image: template.image || getIconForOption(`${themeMeta.id}-branch-climax-${slugify(label)}`, themeMeta.id, label, 'climaxAction'),
      theme: themeMeta.id,
      beat: 'climaxAction',
      role: 'climaxAction',
      tags,
      generated: true,
      branchGenerated: true,
      compatibleWith: { problem: problemTags },
      branchContext: {
        problemObject: selectedProblemObject,
        problemTag,
      },
    }
  }).filter(Boolean)
}

function getBranchProblemFamily(themeResolution, themeMeta) {
  const candidates = [
    themeResolution?.resolvedFamilyKey,
    themeResolution?.resolvedThemePackKey,
    themeMeta?.id,
    ...(themeMeta?.tags || []),
    getThemeFamily(themeMeta?.tags || []),
  ].filter(Boolean)

  return candidates.find((candidate) => branchProblemTemplates[candidate])
    || candidates.map((candidate) => themeFamilyTagMap[candidate]).find((candidate) => branchProblemTemplates[candidate])
    || 'adventure'
}

const BRANCH_PROBLEM_PATTERNS = [
  { adj: 'a missing', tag: 'lost', image: '🔎' },
  { adj: 'a broken', tag: 'broken', image: '🛠️' },
  { adj: 'a stuck', tag: 'stuck', image: '🪢' },
  { adj: 'a spilled', tag: 'mess', image: '🧽' },
  { adj: 'a blocked', tag: 'blocked', image: '🚧' },
  { adj: 'a hidden', tag: 'lost', image: '🎁' },
]

function isSpillableProblemObject(value = '') {
  const clean = String(value || '').toLowerCase()
  return /\b(water|juice|milk|paint|soup|batter|sand|rice|beans|blocks|crayons|beads|glitter|snack|snacks|treats|food|cereal|puzzle pieces|pieces)\b/.test(clean)
}

function isWearableProblemObject(value = '', objectClass = '') {
  const clean = String(value || '').toLowerCase()
  return ['CLOTH', 'WEARABLE', 'COSTUME'].includes(objectClass)
    || /\b(apron|hat|helmet|coat|scarf|gloves?|boots?|shoes?|badge|cape|crown|vest|jersey|smock|ribbon|bow|streamer|towel|blanket|band|tie|collar|sail)\b/.test(clean)
}

function isBlockableProblemObject(value = '', objectClass = '') {
  const clean = String(value || '').toLowerCase()
  return ['STRUCTURE', 'PASSAGE'].includes(objectClass)
    || /\b(path|road|street|bridge|gate|door|hall|hallway|trail|track|route|crosswalk|stairs?|tunnel|cave|entrance|exit|window|aisle|lane)\b/.test(clean)
}

function surfaceMessPatternForObject(objectLabel, objectClass = '') {
  if (isWearableProblemObject(objectLabel, objectClass)) {
    return { adj: 'a dirty', tag: 'mess', image: '🧽' }
  }
  return { adj: 'a messy', tag: 'mess', image: '🧽' }
}

function blockedReplacementPatternForObject(objectLabel, objectClass = '') {
  if (isBlockableProblemObject(objectLabel, objectClass)) {
    return { adj: 'a blocked', tag: 'blocked', image: '🚧' }
  }
  if (isWearableProblemObject(objectLabel, objectClass)) {
    return { adj: 'a missing', tag: 'lost', image: '🔎' }
  }
  return { adj: 'a stuck', tag: 'stuck', image: '🪢' }
}

function problemPatternForObject(objectInput, index = 0) {
  const objectLabel = typeof objectInput === 'string' ? objectInput : objectInput?.n
  const objectClass = typeof objectInput === 'string' ? '' : objectInput?.cls
  const pattern = BRANCH_PROBLEM_PATTERNS[index % BRANCH_PROBLEM_PATTERNS.length]
  if (pattern.tag === 'blocked') return blockedReplacementPatternForObject(objectLabel, objectClass)
  if (pattern.tag !== 'mess' || isSpillableProblemObject(objectLabel)) return pattern
  if (/\b(car|truck|train|doll|bear|toy|wheel|robot|book|pencil|box|key|map|sign|bench|gate|door|rope|sled|boat|rocket|ball|whistle)\b/i.test(objectLabel)) {
    return { adj: 'a broken', tag: 'broken', image: '🛠️' }
  }
  return surfaceMessPatternForObject(objectLabel, objectClass)
}

function makeBranchProblemOptionsFromLibrary(themeMeta, libraryObjects, branchContext) {
  const seen = new Set()
  const options = []
  libraryObjects.forEach((object, index) => {
    if (options.length >= 12) return
    const pattern = problemPatternForObject(object, index)
    const label = `${pattern.adj} ${object.n}`
    const problemObject = normalizeProblemObjectKey(object.n)
    const problemState = normalizeProblemState(label) || normalizeProblemState(pattern.tag)
    const allowedStates = getCompatibleProblemStates(problemObject, {
      themeFamily: themeMeta.id,
      themeId: themeMeta.id,
      subThemeId: themeMeta.id,
      themeTags: themeMeta.tags || [],
      problemObject,
      problemState,
    })
    if (!allowedStates.length || !allowedStates.includes(problemState)) return
    const key = label.toLowerCase()
    if (seen.has(key)) return
    seen.add(key)
    options.push({
      id: `${themeMeta.id}-branch-problem-${index}-${slugify(label)}`,
      label,
      image: object.i || pattern.image,
      theme: themeMeta.id,
      beat: 'problem',
      role: 'problem',
      tags: [pattern.tag],
      problemState,
      objectKey: problemObject,
      generated: true,
      branchGenerated: true,
      branchContext: { ...branchContext, libraryObject: object.n, problemObject, problemState },
    })
  })
  return options
}

function makeBranchProblemOptions(themeResolution, state = {}) {
  const themeMeta = themeResolution?.selectedThemeMeta || state.theme || { id: 'adventure', label: 'Adventure', tags: ['adventure'] }
  const family = getBranchProblemFamily(themeResolution, themeMeta)
  const selectedSetting = branchSafeNoun(state.setting?.label, getFamilyBlueprint(themeMeta).place || 'meeting spot')
  const selectedGoalObject = branchGoalObject(state.goal, themeMeta)
  const hero = branchSafeNoun(state.hero?.label, 'friend')
  const themeLabel = branchSafeNoun(themeMeta.label || themeMeta.id, 'story world')
  const branchValues = {
    setting: selectedSetting,
    goalObject: selectedGoalObject,
    hero,
    themeLabel,
    goalAction: cleanActionPhrase(state.goal?.label, 'help'),
  }
  const templates = getGoalLinkedProblemTemplates(state.goal)
  const seen = new Set()
  const goalLinkedOptions = templates.map((template, index) => {
    const rawLabel = typeof template.label === 'function' ? template.label(branchValues) : template.label
    const label = cleanAwkwardGeneratedPhrase(rawLabel)
    const key = getChoiceRepeatKey({ label })
    if (!label || seen.has(key)) return null
    seen.add(key)
    const templateTags = typeof template.tags === 'function' ? template.tags(branchValues) : template.tags
    const tags = inferStoryTags(label, templateTags || [])
    return {
      id: `${themeMeta.id}-branch-problem-${index}-${slugify(label)}`,
      label,
      image: template.image || getIconForOption(`${themeMeta.id}-branch-problem-${slugify(label)}`, themeMeta.id, label, 'problem'),
      theme: themeMeta.id,
      beat: 'problem',
      role: 'problem',
      tags,
      generated: true,
      branchGenerated: true,
      branchContext: {
        family,
        setting: selectedSetting,
        goalObject: selectedGoalObject,
        hero,
      },
    }
  }).filter(Boolean)

  if (goalLinkedOptions.length >= 12) return goalLinkedOptions.slice(0, 12)

  const libraryObjects = getThemeLibraryObjects(themeMeta.id)
  const libraryOptions = libraryObjects?.length
    ? makeBranchProblemOptionsFromLibrary(themeMeta, libraryObjects, {
      family,
      setting: selectedSetting,
      goalObject: selectedGoalObject,
      hero,
    })
    : []
  return repairRepeatedChoices(goalLinkedOptions, libraryOptions, 12)
}

function getFamilyBlueprint(themeMeta) {
  if (generatedThemeBlueprints[themeMeta.id]) {
    return generatedThemeBlueprints[themeMeta.id]
  }
  for (const tag of themeMeta.tags || []) {
    if (generatedThemeBlueprints[tag]) {
      return generatedThemeBlueprints[tag]
    }
  }
  const familyKey = getThemeFamily(themeMeta.tags || [])
  return generatedThemeBlueprints[familyKey] || generatedThemeBlueprints.adventure
}

function makeGeneratedEntries(themeId, beat, role, labels, image, baseTags = [], themeMeta = null) {
  return labels.map((entry, index) => {
    const rawLabel = typeof entry === 'string' ? entry : entry.label
    const label = normalizeOccupationLabel(rawLabel, themeMeta || { id: themeId, label: themeId, tags: [] }, beat, index)
    const tags = inferStoryTags(label, [...baseTags, ...((typeof entry === 'string' ? [] : entry.tags) || [])])
    return {
    id: `${themeId}-${beat}-${slugify(label)}`,
    label,
    image: getIconForOption(`${themeId}-${beat}-${slugify(label)}`, themeId, label, beat) || image,
    theme: themeId,
    beat,
    role,
    tags,
    generated: true,
    }
  })
}

function makeGeneratedThemePack(themeMeta) {
  const blueprint = getFamilyBlueprint(themeMeta)
  const themeId = themeMeta.id
  const icon = themeMeta.image || blueprint.icon || '✨'

  const addProblemCompatibility = (options) =>
    options.map((option) => ({
      ...option,
      compatibleWith: { problem: option.tags.filter((tag) => compatibilityTags.includes(tag)) },
    }))

  return {
    display: themeMeta.label,
    generated: true,
    beats: {
      hero: makeGeneratedEntries(themeId, 'hero', 'hero', blueprint.heroes, icon, [], themeMeta),
      setting: makeGeneratedEntries(themeId, 'setting', 'setting', blueprint.settings, icon, [], themeMeta),
      goal: makeGeneratedEntries(themeId, 'goal', 'goal', blueprint.goals, icon, [], themeMeta),
      problem: makeGeneratedEntries(themeId, 'problem', 'problem', blueprint.problems, icon, [], themeMeta),
      helper: addProblemCompatibility(makeGeneratedEntries(themeId, 'helper', 'helper', blueprint.helpers, icon, [], themeMeta)),
      attempt: addProblemCompatibility(makeGeneratedEntries(themeId, 'attempt', 'attempt', blueprint.attempts, icon, [], themeMeta)),
      climaxAction: addProblemCompatibility(makeGeneratedEntries(themeId, 'climaxAction', 'climaxAction', blueprint.climax, icon, [], themeMeta)),
      solution: addProblemCompatibility(makeGeneratedEntries(themeId, 'solution', 'solution', blueprint.solutions, icon, [], themeMeta)),
      endingFeeling: [
        { id: `${themeId}-ending-proud`, label: 'proud', image: '🏅', theme: themeId, beat: 'endingFeeling', role: 'endingFeeling', tags: ['proud'], generated: true },
        { id: `${themeId}-ending-happy`, label: 'happy', image: '😊', theme: themeId, beat: 'endingFeeling', role: 'endingFeeling', tags: ['happy'], generated: true },
        { id: `${themeId}-ending-safe`, label: 'safe', image: '🛡️', theme: themeId, beat: 'endingFeeling', role: 'endingFeeling', tags: ['safe'], generated: true },
        { id: `${themeId}-ending-calm`, label: 'calm', image: '😌', theme: themeId, beat: 'endingFeeling', role: 'endingFeeling', tags: ['calm'], generated: true },
        { id: `${themeId}-ending-kind`, label: 'kind', image: '🤝', theme: themeId, beat: 'endingFeeling', role: 'endingFeeling', tags: ['kind'], generated: true },
        { id: `${themeId}-ending-excited`, label: 'excited', image: '🌟', theme: themeId, beat: 'endingFeeling', role: 'endingFeeling', tags: ['excited'], generated: true },
      ],
    },
  }
}

function getThemeMeta(themeId) {
  return themeChoices.find((choice) => choice.id === themeId)
}

function getThemeFamily(tags) {
  for (const tag of tags) {
    const family = themeFamilyTagMap[tag]
    if (family) {
      return family
    }
  }
  return 'adventure'
}

function mergeDirectAndLibrary(directPack, libraryPack, themeMeta = {}) {
  // Curated chains stay first. Library content may extend them only after the
  // context authority accepts the object, state, and visible label.
  return {
    ...directPack,
    fromLibrary: true,
    beats: {
      ...directPack.beats,
      problem: mergeContextValidatedBeats(directPack.beats.problem || [], libraryPack.beats.problem || [], 'problem', themeMeta),
      climaxAction: mergeContextValidatedBeats(directPack.beats.climaxAction || [], libraryPack.beats.climaxAction || [], 'climaxAction', themeMeta),
      attempt: mergeContextValidatedBeats(directPack.beats.attempt || [], libraryPack.beats.attempt || [], 'attempt', themeMeta),
      solution: mergeContextValidatedBeats(directPack.beats.solution || [], libraryPack.beats.solution || [], 'solution', themeMeta),
    },
  }
}

const themePackResolutionCache = new Map()

export function resolveThemePack(themeId) {
  const cacheKey = themeId || 'space'
  if (themePackResolutionCache.has(cacheKey)) {
    return themePackResolutionCache.get(cacheKey)
  }
  const selectedThemeMeta = getThemeMeta(themeId) || { id: themeId, label: themeId, tags: [] }
  const identity = resolveContextThemeIdentity(selectedThemeMeta)
  const authoritativePack = buildContextThemePack(selectedThemeMeta)
  const directPack = legacyThemePacks[themeId]
  const libraryPack = hasThemeContent(themeId) ? buildThemePackFromLibrary(selectedThemeMeta) : null

  if (authoritativePack) {
    const mergedAuthorityPack = {
      ...authoritativePack,
      beats: {
        ...authoritativePack.beats,
        hero: authoritativePack.beats.hero?.length ? authoritativePack.beats.hero : directPack?.beats?.hero || [],
        setting: authoritativePack.beats.setting?.length ? authoritativePack.beats.setting : directPack?.beats?.setting || [],
        goal: authoritativePack.beats.goal?.length ? authoritativePack.beats.goal : directPack?.beats?.goal || [],
        helper: authoritativePack.beats.helper?.length ? authoritativePack.beats.helper : directPack?.beats?.helper || [],
        endingFeeling: authoritativePack.beats.endingFeeling?.length ? authoritativePack.beats.endingFeeling : directPack?.beats?.endingFeeling || [],
      },
    }
    const resolvedPack = applyThemeOptionPolicy(mergedAuthorityPack, selectedThemeMeta, 'authority')
    const result = {
      selectedThemeId: themeId,
      selectedThemeMeta,
      resolvedThemePackKey: identity.contentPackKey,
      resolvedThemePack: resolvedPack,
      resolvedFamilyKey: identity.themeFamily,
      resolvedFamilyDisplay: resolvedPack.display,
      source: identity.source,
      themeIdentity: identity,
    }
    themePackResolutionCache.set(cacheKey, result)
    return result
  }

  if (directPack && libraryPack) {
    const merged = mergeDirectAndLibrary(directPack, libraryPack, selectedThemeMeta)
    const resolvedPack = applyThemeOptionPolicy(merged, selectedThemeMeta, 'theme')
    const result = {
      selectedThemeId: themeId,
      selectedThemeMeta,
      resolvedThemePackKey: `${themeId}-merged`,
      resolvedThemePack: resolvedPack,
      resolvedFamilyKey: themeId,
      resolvedFamilyDisplay: resolvedPack.display,
      source: 'merged',
      themeIdentity: identity,
    }
    themePackResolutionCache.set(cacheKey, result)
    return result
  }

  if (directPack) {
    const resolvedPack = applyThemeOptionPolicy(directPack, selectedThemeMeta, 'theme')
    const result = {
      selectedThemeId: themeId,
      selectedThemeMeta,
      resolvedThemePackKey: themeId,
      resolvedThemePack: resolvedPack,
      resolvedFamilyKey: themeId,
      resolvedFamilyDisplay: resolvedPack.display,
      source: 'direct',
      themeIdentity: identity,
    }
    themePackResolutionCache.set(cacheKey, result)
    return result
  }

  if (libraryPack) {
    const resolvedPack = applyThemeOptionPolicy(libraryPack, selectedThemeMeta, 'theme')
    const result = {
      selectedThemeId: themeId,
      selectedThemeMeta,
      resolvedThemePackKey: `${themeId}-library`,
      resolvedThemePack: resolvedPack,
      resolvedFamilyKey: themeId,
      resolvedFamilyDisplay: resolvedPack.display,
      source: 'library',
      themeIdentity: identity,
    }
    themePackResolutionCache.set(cacheKey, result)
    return result
  }

  const contextKey = getContextKey(selectedThemeMeta)
  if (contextKey) {
    const contextPack = applyThemeOptionPolicy(makeContextPack(themeId, contextualThemePacks[contextKey]), selectedThemeMeta, 'family')
    const result = {
      selectedThemeId: themeId,
      selectedThemeMeta,
      resolvedThemePackKey: contextKey,
      resolvedThemePack: contextPack,
      resolvedFamilyKey: contextKey,
      resolvedFamilyDisplay: contextPack.display,
      source: 'contextual',
      themeIdentity: identity,
    }
    themePackResolutionCache.set(cacheKey, result)
    return result
  }

  const generatedPack = applyThemeOptionPolicy(makeGeneratedThemePack(selectedThemeMeta), selectedThemeMeta, 'family')
  const result = {
    selectedThemeId: themeId,
    selectedThemeMeta,
    resolvedThemePackKey: `${themeId}-generated`,
    resolvedThemePack: generatedPack,
    resolvedFamilyKey: getThemeFamily(selectedThemeMeta.tags),
    resolvedFamilyDisplay: generatedPack.display,
    source: 'generated',
    themeIdentity: identity,
  }
  themePackResolutionCache.set(cacheKey, result)
  return result
}

function validateThemeResolution() {
  const warnings = []

  themeChoices.forEach((choice) => {
    const resolution = resolveThemePack(choice.id)
    if (!resolution.resolvedThemePack) {
      warnings.push(`No resolved theme pack for theme "${choice.id}" (` + choice.label + `).`)
    } else if (!resolution.resolvedThemePack.beats) {
      warnings.push(`Resolved pack for theme "${choice.id}" (` + choice.label + `) has no beats.`)
    } else {
      storyBeats
        .filter((beat) => beat.key !== 'theme')
        .forEach((beat) => {
          const options = resolution.resolvedThemePack.beats[beat.key] || []
          const exactThemeOwned = ['setting', 'goal'].includes(beat.key)
            && options.length > 0
            && options.every((option) => option.source === 'exact-theme-tree' || option.themeSource === 'exact-theme-tree')
          const expectedMinimum = exactThemeOwned ? MIN_EXACT_THEME_BEAT_OPTIONS : MIN_THEME_BEAT_OPTIONS
          if (options.length < expectedMinimum) {
            warnings.push(
              `Theme "${choice.id}" (` + choice.label + `) has only ${options.length} option(s) for beat "${beat.key}".`,
            )
          }
          options.forEach((option) => {
            if (!option.id || !option.label || !option.image || !option.beat || !option.role) {
              warnings.push(
                `Theme "${choice.id}" (` + choice.label + `) has an incomplete option in beat "${beat.key}".`,
              )
            }
          })
        })
    }
  })

  return warnings
}

const initialStoryState = {
  theme: null,
  hero: null,
  setting: null,
  goal: null,
  problem: null,
  helper: null,
  attempt: null,
  climaxAction: null,
  solution: null,
  endingFeeling: null,
}

const initialLevel3StoryState = {
  seed: null,
  selectedHero: null,
  selectedSetting: null,
  selectedGoal: null,
  selectedProblem: null,
  selectedHelper: null,
  selectedAttempt: null,
  selectedClimax: null,
  selectedSolution: null,
  selectedEndingFeeling: null,
  structuredStates: [],
}

function shuffle(array) {
  const copy = [...array]
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

function getChoiceRepeatKey(option) {
  return cleanAwkwardGeneratedPhrase(option?.label || option?.id || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

function choiceActionFamily(option = {}) {
  const labelText = `${option.label || option.cardLabel || ''}`.toLowerCase()
  if (option.preschoolRulePass || option.cardLabel) {
    const first = labelText.split(/\s+/).filter(Boolean)[0] || ''
    if (/^(?:sing|song|hum|clap|ring|beat|music|sound|listen|play|wake|bell|whistle)$/.test(first)) return 'sound'
    if (/^(?:move|guide|lead|roll|pull|push|slide|lift|wave|catch|bounce|ride|dance|shake)$/.test(first)) return 'movement'
    if (/^(?:build|stack|make|place|set|stand)$/.test(first)) return 'build'
    if (/^(?:paint|draw|color|mark|trace)$/.test(first)) return 'art'
    if (/^(?:hug|help|care|comfort|share|feed|water|plant)$/.test(first)) return 'care'
    if (/^(?:shine|light|bright|glow)$/.test(first)) return 'light'
    if (/^(?:sort|match|count|line|read|code)$/.test(first)) return 'sorting'
    if (/^(?:clean|wipe|wash|sweep|tidy|smooth|patch|tape)$/.test(first)) return 'clean'
    if (/^(?:fix|repair|works|test|try|tap|press|turn|hold|use)$/.test(first)) return 'touch-repair'
    if (/^(?:open|clear|free)$/.test(first)) return 'open'
    if (/^(?:fill|pour|scoop|pump)$/.test(first)) return 'fill'
    if (/\b(?:sing|song|hum|clap|ring|beat|music|sound|listen|drum|bell|whistle)\b/.test(labelText)) return 'sound'
    if (/\b(?:move|guide|lead|roll|pull|push|slide|lift|wave|catch|bounce|ride|cart|wagon|dance)\b/.test(labelText)) return 'movement'
    if (/\b(?:build|stack|make|place|set|stand|bridge|tower)\b/.test(labelText)) return 'build'
    if (/\b(?:paint|draw|color|mark|trace|picture|sign)\b/.test(labelText)) return 'art'
    if (/\b(?:hug|help|care|comfort|share|feed|water|plant|treat|team|friends)\b/.test(labelText)) return 'care'
    if (/\b(?:shine|light|bright|glow|lamp|lantern|click|cloud|rainbow)\b/.test(labelText)) return 'light'
    if (/\b(?:sort|match|count|line|read|code)\b/.test(labelText)) return 'sorting'
    if (/\b(?:clean|wipe|wash|sweep|tidy|smooth|patch|tape)\b/.test(labelText)) return 'clean'
    if (/\b(?:fix|repair|works|gadget|robot|screen|machine|tap|press|turn|hold)\b/.test(labelText)) return 'touch-repair'
    if (/\b(?:open|clear|free|way|path|gate|door)\b/.test(labelText)) return 'open'
    if (/\b(?:fill|pour|scoop|pump)\b/.test(labelText)) return 'fill'
  }
  const explicit = option.actionFamily || option.choiceFamily || option.problemState || option.patternKey || option.role
  if (explicit) return String(explicit).toLowerCase()
  const text = `${option.label || ''} ${(option.tags || []).join(' ')}`.toLowerCase()
  if (/\b(repair|fix|patch|tighten|test|tool)\b/.test(text)) return 'repair'
  if (/\b(build|make|add|create|construct)\b/.test(text)) return 'build'
  if (/\b(clean|wipe|tidy|wash|spill|mess)\b/.test(text)) return 'clean'
  if (/\b(open|clear|move|path|gate|door|blocked)\b/.test(text)) return 'open'
  if (/\b(rescue|free|help|save|gentle|care)\b/.test(text)) return 'rescue'
  if (/\b(decorate|color|paint|banner|sparkle)\b/.test(text)) return 'decorate'
  if (/\b(share|give|serve|bring|carry|deliver)\b/.test(text)) return 'share'
  if (/\b(light|shine|bright|glow|dim)\b/.test(text)) return 'light'
  if (/\b(song|music|dance|perform|rhythm|sound|quiet)\b/.test(text)) return 'perform'
  if (/\b(guide|lead|route|travel|ride|sail|board)\b/.test(text)) return 'guide'
  if (/\b(search|look|find|missing|hidden|lost)\b/.test(text)) return 'search'
  return getChoiceRepeatKey(option).split(' ')[0] || 'choice'
}

function choiceObjectKey(option = {}) {
  return String(
    option.problemObjectKey
      || option.objectKey
      || option.targetObjectKey
      || option.storyPlanPatch?.problem?.objectKey
      || '',
  ).toLowerCase()
}

function choicesAreMeaningfullyDifferent(left = {}, right = {}) {
  if (!left || !right) return false
  if (!validateTwoChoicePair(left, right).ok) return false
  const leftFamily = choiceActionFamily(left)
  const rightFamily = choiceActionFamily(right)
  const leftObject = choiceObjectKey(left)
  const rightObject = choiceObjectKey(right)
  if (leftFamily && rightFamily && leftFamily !== rightFamily) return true
  if (leftObject && rightObject && leftObject !== rightObject) return true
  return false
}

function orderByMeaningfulVariety(options = [], count = options.length) {
  const unique = uniqueChoicesByLabel(options || [])
  const selected = []
  const usedFamilies = new Set()
  const add = (option, requireNewFamily = false) => {
    if (!option || selected.some((choice) => getChoiceRepeatKey(choice) === getChoiceRepeatKey(option))) return
    const family = choiceActionFamily(option)
    if (requireNewFamily && usedFamilies.has(family)) return
    selected.push(option)
    if (family) usedFamilies.add(family)
  }
  unique.forEach((option) => {
    if (selected.length < count) add(option, true)
  })
  unique.forEach((option) => {
    if (selected.length < count) add(option, false)
  })
  return selected
}

function orderProblemChoicesForQuality(options = [], pinnedOptions = []) {
  const familyForProblemChoice = (option = {}) => {
    const state = String(
      option.problemState
        || option.state
        || option.storyPlanPatch?.problem?.state
        || option.authorityContext?.chain?.problemState
        || option.label
        || '',
    ).toLowerCase()
    if (/\b(?:broken|bent)\b/.test(state)) return 'broken'
    if (/\b(?:torn|ripped)\b/.test(state)) return 'ripped'
    if (/\b(?:blocked|blocking)\b/.test(state)) return 'blocked'
    if (/\b(?:wobbly|loose)\b/.test(state)) return 'wobbly'
    if (/\b(?:messy|spilled|dirty|wet)\b/.test(state)) return 'messy'
    if (/\b(?:dim|dark|sleepy|out)\b/.test(state)) return 'dim'
    if (/\b(?:closed|locked|guarded)\b/.test(state)) return 'closed'
    if (/\b(?:floating|flying|wrong spot|hidden|missing|lost)\b/.test(state)) return 'wiggly'
    return state.replace(/[^a-z0-9]+/g, ' ').trim().split(/\s+/)[0] || ''
  }
  const signatureForProblemChoice = (option = {}) => {
    const object = String(
      option.problemObjectLabel
        || option.objectLabel
        || option.targetObjectLabel
        || option.storyPlanPatch?.problem?.objectLabel
        || option.problemObjectKey
        || option.objectKey
        || '',
    ).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
    const head = object.split(/\s+/).filter(Boolean).pop() || object
    return [familyForProblemChoice(option), head].filter(Boolean).join(':')
  }
  const score = (option = {}) => {
    const label = cleanAwkwardGeneratedPhrase(option.label || '')
    const ownProblemText = `${label} ${option.problemSentence || ''}`.toLowerCase()
    const text = `${ownProblemText} ${option.authorityContext?.chain?.problemSentence || ''}`.toLowerCase()
    const chain = option.authorityContext?.chain || {}
    let value = 0
    if (chain.problemLabel || option.problemLabel) value += 20
    if (!chain.generatedFromOption && !chain.generatedFromAdventurePack && !option.fromAdventureWorldPack) value += 12
    if (/\b(teddy|duck|rainbow|blanket|pillow|puzzle|bubble|drum|moon|flag|wagon|parade|tower|blocks?)\b/.test(ownProblemText)) value += 18
    else if (/\b(?:was|were)\s+(?:blocked|broken|stuck|messy|fallen)\b/.test(ownProblemText)) value -= 18
    if (/\b(?:path|way)\b/.test(text)) value -= 14
    if (/^(?:blocked|broken|stuck|messy|wobbly|quiet|dim|fallen)\s+[a-z ]+$/i.test(label)) value -= 6
    if (/\b(?:object|thing|item|clue|missing|lost|hidden)\b/.test(text)) value -= 18
    return value
  }
  const pinnedKeys = new Set((pinnedOptions || []).map(getChoiceRepeatKey).filter(Boolean))
  const ranked = [...uniqueChoicesByLabel(options)]
    .filter((option) => !pinnedKeys.has(getChoiceRepeatKey(option)))
    .sort((left, right) => score(right) - score(left))
  const selected = []
  const usedFamilies = new Set()
  const usedSignatures = new Set()
  const add = (option, requireNewFamily = false, requireNewSignature = false) => {
    if (!option || selected.some((choice) => getChoiceRepeatKey(choice) === getChoiceRepeatKey(option))) return false
    const family = familyForProblemChoice(option)
    const signature = signatureForProblemChoice(option)
    if (requireNewFamily && family && usedFamilies.has(family)) return false
    if (requireNewSignature && signature && usedSignatures.has(signature)) return false
    selected.push(option)
    if (family) usedFamilies.add(family)
    if (signature) usedSignatures.add(signature)
    return true
  }
  ;(pinnedOptions || []).forEach((option) => add(option, false, false))
  ranked.forEach((option) => {
    if (selected.length < 4) add(option, true, true)
  })
  ranked.forEach((option) => {
    if (selected.length < 4) add(option, false, true)
  })
  ranked.forEach((option) => {
    if (selected.length < 4) add(option, true, false)
  })
  ranked.forEach((option) => add(option, false, false))
  return selected
}

function uniqueChoicesByLabel(options = []) {
  const seen = new Set()
  return options.filter((option) => {
    const key = getChoiceRepeatKey(option)
    if (!key || seen.has(key)) return false
    seen.add(key)
    return true
  })
}

function repairRepeatedChoices(primaryOptions = [], fallbackOptions = [], count = 6) {
  const repaired = []
  const seen = new Set()
  const addOption = (option) => {
    const key = getChoiceRepeatKey(option)
    if (!option || !key || seen.has(key)) return
    seen.add(key)
    repaired.push(option)
  }

  primaryOptions.forEach(addOption)
  if (repaired.length < count) {
    shuffle(fallbackOptions).forEach((option) => {
      if (repaired.length < count) addOption(option)
    })
  }

  return repaired.slice(0, count)
}

function optionProblemDetails(option = {}) {
  const problemPatch = option.storyPlanPatch?.problem || {}
  return {
    chainId: option.chainId || option.sourceChainId || option.authorityContext?.chainId || problemPatch.chainId || option.id,
    objectKey: option.problemObjectKey || problemPatch.objectKey || option.objectKey,
    objectLabel: option.problemObjectLabel || problemPatch.objectLabel || option.objectLabel,
    state: option.problemState || problemPatch.state || option.state,
    location: option.problemLocation || problemPatch.locationLabel || problemPatch.location || option.location,
    sentence: option.problemSentence || problemPatch.sentence || option.label,
    scene: problemPatch.scene || option.scene,
  }
}

function problemSentenceForLocation(objectLabel, state, location) {
  const cleanObject = stripArticle(cleanAwkwardGeneratedPhrase(objectLabel || 'clue')).toLowerCase()
  const cleanState = cleanAwkwardGeneratedPhrase(state || 'missing').toLowerCase()
  const cleanLocation = stripArticle(cleanAwkwardGeneratedPhrase(location || 'path')).toLowerCase()
  const atLocation = /^(?:at|in|on|under|near|by|beside|around)\b/i.test(cleanLocation)
    ? cleanLocation
    : `at the ${cleanLocation}`
  const nearLocation = /^(?:at|in|on|under|near|by|beside|around)\b/i.test(cleanLocation)
    ? cleanLocation
    : `near the ${cleanLocation}`
  if (cleanState === 'missing') return `The ${cleanObject} was not ready ${atLocation}.`
  if (cleanState === 'stuck') return `The ${cleanObject} was stuck ${nearLocation}.`
  return `The ${cleanObject} was ${cleanState} ${nearLocation}.`
}

function supplementalProblemLocations(state = {}) {
  const themeText = `${state.theme?.id || ''} ${state.theme?.label || ''} ${(state.theme?.tags || []).join(' ')}`.toLowerCase()
  if (/\bcastle|knight|royal|wizard\b/.test(themeText)) return ['armory', 'tower room', 'royal hall', 'banner room', 'castle bridge']
  if (/\bspace|rocket|moon\b/.test(themeText)) return ['moon garden', 'rocket room', 'star stage', 'space kitchen']
  if (/\bocean|sea|reef\b/.test(themeText)) return ['reef stage', 'bubble cave', 'shell garden', 'tide room']
  return ['play stage', 'helper corner', 'rainbow rug', 'music spot']
}

function expandProblemChoiceDiversity(options = [], state = {}, settingOptions = [], count = 12) {
  const repaired = repairRepeatedChoices(options, options, count)
  if (uniqueChoicesByLabel(repaired).length >= count) return repaired
  const locations = uniqueChoicesByLabel([
    state.setting,
    ...(settingOptions || []),
    ...options.map((option) => ({ label: optionProblemDetails(option).location })),
    ...supplementalProblemLocations(state).map((label) => ({ label })),
  ])
    .map((option) => stripArticle(cleanAwkwardGeneratedPhrase(option?.label || option?.text || '')).toLowerCase())
    .filter(Boolean)
  const seen = new Set(repaired.map(getChoiceRepeatKey))
  const expanded = [...repaired]
  for (const base of repaired) {
    const details = optionProblemDetails(base)
    if (!details.objectLabel || !details.state) continue
    for (const location of locations) {
      if (expanded.length >= count) return expanded
      const sentence = problemSentenceForLocation(details.objectLabel, details.state, location)
      const label = sentence.replace(/\.$/, '')
      const key = getChoiceRepeatKey({ label })
      if (!key || seen.has(key)) continue
      seen.add(key)
      const chainId = `${details.chainId || base.id}-${slugify(location)}`
      expanded.push({
        ...base,
        id: `${base.id || chainId}-${slugify(location)}`,
        label,
        text: label,
        chainId,
        sourceChainId: chainId,
        problemLocation: location,
        problemSentence: sentence,
        authorityContext: {
          ...(base.authorityContext || {}),
          chainId,
          problemLocation: location,
        },
        storyPlanPatch: {
          ...(base.storyPlanPatch || {}),
          problem: {
            ...(base.storyPlanPatch?.problem || {}),
            chainId,
            objectKey: details.objectKey,
            objectLabel: details.objectLabel,
            state: details.state,
            location,
            locationLabel: location,
            sentence,
            scene: {
              ...(details.scene || {}),
              backgroundKey: details.scene?.backgroundKey || state.setting?.backgroundKey,
            },
          },
        },
      })
    }
  }
  return expanded
}

function getTwoChoicesForEyeGaze(choicePool, shuffleIndex = 0) {
  const uniquePool = orderByMeaningfulVariety(choicePool || [], choicePool?.length || 0)
  if (uniquePool.length === 0) return [null, null]
  if (uniquePool.length === 1) return [uniquePool[0], null]

  const offset = (Math.abs(shuffleIndex) * 2) % uniquePool.length
  const rotated = [...uniquePool.slice(offset), ...uniquePool.slice(0, offset)]
  const left = rotated[0]
  const right = rotated.find((choice, index) => index > 0 && choicesAreMeaningfullyDifferent(left, choice))
    || rotated.find((choice, index) => index > 0 && validateTwoChoicePair(left, choice).ok)
    || null
  return [left, right]
}

function getNextEyeGazePair(choicePool, alreadySelected = [], shuffleIndex = 0) {
  const selectedLabels = new Set((alreadySelected || []).map(getChoiceRepeatKey).filter(Boolean))
  const remainingPool = uniqueChoicesByLabel(choicePool || []).filter((choice) => !selectedLabels.has(getChoiceRepeatKey(choice)))
  return getTwoChoicesForEyeGaze(remainingPool, shuffleIndex)
}

function createSeededRandom(seed) {
  let value = (seed || 1) >>> 0
  return () => {
    value = (value * 1664525 + 1013904223) % 4294967296
    return value / 4294967296
  }
}

function uniqueFirstNamesFrom(namesText) {
  const seen = new Set()
  return String(namesText || '')
    .trim()
    .split(/\s+/)
    .filter((name) => {
      const cleanName = name.trim()
      const key = cleanName.toLowerCase()
      if (!cleanName || seen.has(key)) return false
      seen.add(key)
      return true
    })
}

const POPULAR_HELPER_FIRST_NAMES = uniqueFirstNamesFrom(`
Liam Noah Oliver Elijah James Mateo Theodore Henry Lucas William Benjamin Levi Sebastian Jack Ezra Michael Daniel Leo Owen Samuel Hudson Alexander Asher Luca Ethan John David Jackson Joseph Mason Luke Matthew Julian Dylan Elias Jacob Maverick Gabriel Logan Aiden Thomas Isaac Miles Grayson Santiago Anthony Wyatt Carter Jayden Ezekiel Caleb Cooper Josiah Charles Christopher Isaiah Nolan Cameron Nathan Joshua Kai Waylon Angel Lincoln Andrew Roman Adrian Wesley Thiago Axel Brooks Bennett Weston Rowan Christian Theo Beau Silas Jonathan Ryan Leonardo Walker Jaxon Micah Everett Robert Enzo Parker Jeremiah Jose Colton Luka Easton Landon Jordan Amir Gael Austin Adam Jameson August Xavier Myles Dominic Damian Nicholas Carson Atlas Adriel Kayden Hunter River Greyson Emmett Harrison Vincent Milo Jasper Zion Connor Sawyer Arthur Ryder Archer Lorenzo Declan Emiliano Luis Diego George Evan Jace Cole Abel Carlos Graham Juan Chase Judah Jason Ashton Ace Max Elliott Tyler Dean Matteo Nathaniel Rhett Calvin Jude Ayden Braxton Kaiden Finn Camden Zayden Maddox Leon Ryker Antonio Miguel Emilio Kingston Beckett Jesus Emmanuel Felix Alejandro Jesse Tucker Dawson Messiah Alan Victor Joel Grant Eric Patrick Peter Richard Edward Andres Nikolai Knox Hayden Holden Preston Kyrie Oscar Zane Marcus Leonel Omar Brian Kenneth Mark Jeremy Barrett Israel Phoenix Karter Nash Kyler Simon Steven Rafael Tobias Cash Crew Colt Malcolm Clayton Dante Reid Louis Cohen Odin Damien Dallas Cade Remington Kaden Paxton Walter Beckham Brady Callum Ronan Hendrix Warren Jensen Muhammad Raymond Anderson Bodhi Manuel Cesar Ellis Khalil Garrett Lane Tanner Atticus Titus Donovan Sullivan Cruz Finnegan Jayce Cayden Andre Fernando Gideon Mario Julius Chance Rory Eduardo Spencer Ari Erick Desmond Killian Stephen Prince Orion Archie Ali Bowen Wilder Apollo Romeo Santino Malik Marco Nehemiah Winston Major Daxton Zander Hector Alexis Kairo Trevor Kashton Roberto Harvey Alvin Marshall Edgar Johnny Tyson Shane Lionel Sergio Clark Fabian Pierce Noel Sean Ibrahim Troy Erik Grady Quinn Dakota Saul Jamison Corey Kasen Hugo Lawson Devin Collin Kendrick Dexter Francis Jaylen Moses Solomon Wells Ismael Jamari Kason Bruno Callen Keith Rodrigo Ryland Aaron Bruce Casey Clark Dario Darren Dennis Edwin Enrique Franklin Gregory Hank Jaime Jared Jeffrey Jonas Kelvin Lawrence Martin Marvin Nelson Philip Porter Raul Reed Ricardo Ruben Russell Scott Shawn Sterling Terrance Travis Trenton Warren Wilson Zachary
Olivia Emma Charlotte Amelia Sophia Mia Isabella Ava Evelyn Luna Harper Sofia Camila Eleanor Elizabeth Violet Scarlett Emily Hazel Lily Gianna Aurora Penelope Aria Nora Chloe Ellie Mila Avery Layla Abigail Ella Isla Eliana Nova Madison Zoe Ivy Grace Lucy Willow Emilia Riley Naomi Victoria Stella Elena Hannah Valentina Maya Leah Lillian Addison Paisley Natalie Everly Delilah Leilani Madelyn Kinsley Ruby Sophie Alice Genesis Claire Audrey Sadie Aaliyah Josephine Autumn Brooklyn Kennedy Cora Savannah Caroline Athena Natalia Hailey Aubrey Emery Anna Iris Bella Eloise Skylar Jade Gabriella Ariana Maria Adeline Lydia Sarah Nevaeh Serenity Liliana Ayla Everleigh Raelynn Melody Clara Hadley Julia Rose Isabelle Brielle Adalynn Arya Rylee Eden Remi Mackenzie Maeve Margaret Alaia Melanie Charlie Elliana Vivian Mary Amara Daisy Alina Amira Reese Georgia Juniper Summer Sloane Ashley Andrea Isabel Lucia Khloe Callie Blakely Valerie Emerson Cecilia Freya Amaya Lilith Magnolia Arabella Catalina Sienna Kehlani Bailey Amora Julianna Finley Amina Marley Saylor Keira Morgan Nyla Harmony Hope Alana Selena Vanessa Ariella Ada Ruth Rosalie Kendall Alani Rebecca Tessa Malia Vera Journey London Noelle Zara Mya Blake Brooke Diana Anastasia Payton Wren Angela Alexandria Myla Teagan Kaia Thea Gemma Juliette Ana Elsie Brynlee Esther Gracie Adelyn Annabelle Kayla Laila Taylor Fiona Rachel Gracelynn Cataleya Kali Lena Lola Stevie Mckenna Paige Palmer Miriam Evangeline Harlow Charlee Alayna Nina Gia Heaven Makayla Ophelia Samara Alivia Maisie Arianna Blair Carmen Gwendolyn Laura Lainey Esme Francesca Michelle Joy Rylie Fatima Jennifer Joanna Jolene Stephanie Alondra Lucille Serena Danielle Willa Maddison Dream Sarai Giselle Rosemary Raven Esmeralda Heidi Brianna Erin Mabel Daleyza Miracle Maisy Kora Shelby Sylvia Alejandra April Matilda Zendaya Itzel Ariya Lorelei Poppy Kira Lana Adelina Clementine Jimena Oakley Megan Jessica Cassidy Regina Skye Alessandra Liana Indigo Marina Priscilla Elaine Kendra Kelsey Monica Nola Waverly Lyric Royalty Sariah Aisha Zainab Noor Imani Nia Samira Mariam Hana Anika Priya Riya Anaya Mira Anjali Neha Saanvi Diya Kavya Mei Lin Jun Wei Chen Ming Yuna Sakura Aiko Haru Sora Kenji Hiro Ren Yuki Min Jiho Jisoo Seo Nari Aarav Ayaan Vihaan Arjun Ishaan Dev Rohan Kiran Kabir Ravi Nikhil Hassan Yusuf Zain Kareem Tariq Idris Jamal Nasir
`)

const NAMED_HELPER_PATTERN = /^[A-Z][A-Za-z'-]+\s+the\b/

function isNamedHelperPhrase(label) {
  return NAMED_HELPER_PATTERN.test(String(label || '').trim())
}

function hashString(value = '') {
  return Array.from(String(value)).reduce((hash, character) => (
    ((hash << 5) - hash + character.charCodeAt(0)) | 0
  ), 0)
}

function popularHelperNameForSeed(seed = '') {
  const index = Math.abs(hashString(seed)) % POPULAR_HELPER_FIRST_NAMES.length
  return POPULAR_HELPER_FIRST_NAMES[index] || 'Chris'
}

function roleLabelForNamedHelper(label) {
  return stripArticle(cleanAwkwardGeneratedPhrase(label))
    .replace(/^the\s+/i, '')
    .trim()
}

function withNamedHelperOption(option, themeId = 'story') {
  const roleLabel = normalizeOccupationLabel(
    roleLabelForNamedHelper(option?.helperRoleLabel || option?.label),
    { id: themeId, label: themeId },
    'helper',
  )
  if (!option || !roleLabel || isNamedHelperPhrase(option.label)) return option
  const firstName = option.helperFirstName || popularHelperNameForSeed(`${themeId}|${option.id}|${roleLabel}`)
  return {
    ...option,
    helperFirstName: firstName,
    helperRoleLabel: roleLabel,
    label: `${firstName} the ${roleLabel}`,
  }
}

function articleFor(label) {
  return /^[aeiou]/i.test(label) ? 'an' : 'a'
}

function startsWithArticle(label) {
  return /^(a|an|the)\s/i.test(label)
}

function withArticle(label) {
  const cleanLabel = cleanAwkwardGeneratedPhrase(label)
  if (!cleanLabel || startsWithArticle(cleanLabel) || isNamedHelperPhrase(cleanLabel)) {
    return cleanLabel
  }
  return `${articleFor(cleanLabel)} ${cleanLabel}`
}

function placePhrase(label) {
  const cleanLabel = cleanAwkwardGeneratedPhrase(label)
    .replace(/\bhero base\b/gi, 'super base')
  if (!cleanLabel) {
    return 'a special place'
  }
  if (startsWithArticle(cleanLabel)) {
    return cleanLabel
  }
  if (cleanLabel.endsWith('s')) {
    return `the ${cleanLabel}`
  }
  return `the ${cleanLabel}`
}

function capitalizeFirst(value) {
  const text = String(value || '').trim()
  return text ? text.charAt(0).toUpperCase() + text.slice(1) : ''
}

function titleCaseName(value) {
  return String(value || '')
    .trim()
    .split(/\s+/)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join(' ')
}

function stripArticle(text) {
  return String(text || '').replace(/^(a|an|the)\s+/i, '')
}

function cleanAwkwardGeneratedPhrase(text) {
  return String(text || '')
    .replace(/\b(?:sports|sport)\s+(?:friend|explorer|helper|teammate|problem|meeting spot|story path|starting spot)\b/gi, (match) => {
      const lastWords = match.toLowerCase().split(/\s+/).slice(1).join(' ')
      if (lastWords === 'meeting spot' || lastWords === 'story path' || lastWords === 'starting spot') return 'playing field'
      if (lastWords === 'problem') return 'problem'
      if (lastWords === 'teammate') return 'teammate'
      return 'team captain'
    })
    .replace(/\bpizza\s+(?:friend|helper|teammate)\b/gi, 'waiter')
    .replace(/\bpizza\s+(little chef|busy kitchen|recipe reader|taste tester|snack table|recipe corner|serving counter)\b/gi, '$1')
    .replace(/\bpizza\s+problem\b/gi, 'problem')
    .replace(/\bpirate sea\s+(?:place|starting spot|story path|meeting spot)\b/gi, 'pirate cove')
    .replace(/\bpirate sea\s+(friend|helper|teammate)\b/gi, 'ship captain')
    .replace(/\bcloud\s+problem\b/gi, 'problem')
    .replace(/\bcloud\s+(friend|helper|teammate)\b/gi, 'cloud scout')
    .replace(/\bkey finder\b/gi, 'adventure guide')
    .replace(/\bbox opener\b/gi, 'builder')
    .replace(/\bbook finder\b/gi, 'librarian')
    .replace(/\bgift finder\b/gi, 'gift wrapper')
    .replace(/\bcheese leader\b/gi, 'pizza chef')
    .replace(/\bserving friend\b/gi, 'waiter')
    .replace(/\bcheese friend\b/gi, 'pizza chef')
    .replace(/\bclue finder\b/gi, 'navigator')
    .replace(/\bcompass keeper\b/gi, 'adventure guide')
    .replace(/\blookout stop\b/gi, 'lookout')
    .replace(/\s+/g, ' ')
    .trim()
}

function cleanActionPhrase(label, fallback) {
  return cleanAwkwardGeneratedPhrase(label || fallback)
    .replace(/^to\s+/i, '')
    .replace(/\.$/, '')
    .trim()
}

function cleanEmotion(label) {
  return String(label || 'happy')
    .replace(/^feels\s+/i, '')
    .replace(/\.$/, '')
    .trim()
}

function subjectName(name) {
  return titleCaseName(name) || 'The student'
}

function shortHelperName(label) {
  const cleanLabel = cleanAwkwardGeneratedPhrase(label)
  if (!cleanLabel) return 'the friend'
  if (isNamedHelperPhrase(cleanLabel)) return cleanLabel.split(/\s+/)[0]
  return `the ${stripArticle(cleanLabel)}`
}

function getDisplayHelperLabel(storyState) {
  const helperLabel = normalizeOccupationLabel(storyState.helper?.label, storyState.theme, 'helper')
  const heroLabel = normalizeOccupationLabel(storyState.hero?.label, storyState.theme, 'hero')
  if (!helperLabel) return ''
  if (helperLabel.toLowerCase() !== heroLabel.toLowerCase()) return helperLabel
  const replacement = normalizeOccupationLabel(
    getThemeSpecificAlternateLabel(storyState.theme, 'helper', [helperLabel, heroLabel])
      || getStrictReplacement(storyState.theme, 'helper', 1, helperLabel),
    storyState.theme,
    'helper',
    1,
  )
  return replacement.toLowerCase() === helperLabel.toLowerCase()
    ? normalizeOccupationLabel(getStrictReplacement(storyState.theme, 'helper', 2, helperLabel), storyState.theme, 'helper', 2)
    : replacement
}

function inferPrimaryProblemTag(problem) {
  const label = cleanAwkwardGeneratedPhrase(problem?.label).toLowerCase()
  const tags = new Set(problem?.tags || [])

  if (tags.has('fire') || /\b(fire|flames|lava)\b/.test(label)) return 'fire'
  if (tags.has('heat') || /\b(hot sun|very hot|too hot|heat)\b/.test(label)) return 'heat'
  if (tags.has('danger') || /\b(thin ice|cracking ice|steep|slippery|not safe|danger)\b/.test(label)) return 'danger'
  if (tags.has('mess') || /\b(mess|messy|spilled|spill|spills)\b/.test(label)) return 'mess'
  if (tags.has('blocked') || tags.has('block') || tags.has('dark') || /\b(blocked|blocks|block|closed|dark\s+\w+\s+path)\b/.test(label)) return 'blocked'
  if (tags.has('puzzle') || tags.has('mystery') || /\b(puzzle|riddle|code|question|tricky|mixed[- ]up)\b/.test(label)) return 'puzzle'
  if (tags.has('lost') || tags.has('missing') || /\b(lost|missing|clue|map|path)\b/.test(label)) return 'lost'
  if (tags.has('broken') || /\b(broken|breaks)\b/.test(label)) return 'broken'
  if (tags.has('weather') || tags.has('storm') || /\b(weather|storm|rain|wind|cloud|fog|snow|ash|sun|waves)\b/.test(label)) return 'weather'
  if (tags.has('stuck') || /\b(stuck|jammed)\b/.test(label)) return 'stuck'
  if (tags.has('help') || /\b(help|hungry|cold|tired|worried|nervous|lonely)\b/.test(label)) return 'help'
  return 'help'
}

function phraseCore(label) {
  return stripArticle(cleanAwkwardGeneratedPhrase(label))
    .replace(/\.$/, '')
    .replace(/\b(the|a|an)\s+$/i, '')
    .trim()
}

const ABSTRACT_OBJECT_BLOCKLIST = new Set([
  'promise', 'courage', 'hope', 'help', 'joy', 'feeling', 'feelings', 'idea', 'plan',
  'goal', 'thing', 'something', 'stuff', 'object', 'way', 'problem', 'surprise',
])

function isConcreteProblemObject(value) {
  const text = String(value || '').trim()
  if (!text) return false
  if (/[.!?;:]/.test(text)) return false
  if (/\b(is|are|was|were|be|being|been|am|do|does|did|has|have|had|might|could|would|should|cannot|can't|won't|will)\b/i.test(text)) return false
  if (/\b(while|because|before|after|when|if|until|unless|right before|to|for)\b/i.test(text)) return false
  const words = text.split(/\s+/).filter(Boolean)
  if (words.length > 3) return false
  if (ABSTRACT_OBJECT_BLOCKLIST.has(text.toLowerCase())) return false
  return true
}

function fallbackProblemObjectForTag(tag) {
  if (tag === 'fire') return 'fire'
  if (tag === 'heat') return 'sun'
  if (tag === 'mess') return 'mess'
  if (tag === 'weather') return 'weather'
  if (tag === 'puzzle') return 'puzzle'
  return 'problem'
}

function normalizeProblemObject(problem, tag = inferPrimaryProblemTag(problem)) {
  const label = problem?.label
  const core = phraseCore(label).toLowerCase()
  const cleanup = (value, fallback = 'problem') => phraseCore(value)
    .replace(/\b(on the floor|in the way|at the gate|in fog|before sunset)\b/gi, '')
    .replace(/\s+/g, ' ')
    .trim() || fallback

  const guarded = (value, fallback) => {
    const cleaned = cleanup(value, fallback)
    return isConcreteProblemObject(cleaned) ? cleaned : fallback
  }

  if (!core) return tag === 'weather' ? 'weather' : 'problem'
  if (core === 'getting lost') return 'way'
  if (/^lost in\b/i.test(core)) return 'way'
  if (tag === 'fire') return 'fire'
  if (tag === 'heat') return 'sun'
  if (tag === 'mess') return 'mess'
  if (core === 'bad weather' || core === 'rainy day') return 'weather'
  if (core === 'the lights go out') return 'lights'
  if (/\bspilled?\s+bowl\b/.test(core) || /\bbowl\s+spills?\b/.test(core)) return 'bowl'

  const patterns = [
    [/^(?:hidden|lost|missing)\s+([\w\s'-]{1,30})$/i, '$1'],
    [/^(?:lost|missing)\s+([\w\s'-]{1,30})$/i, '$1'],
    [/^([\w\s'-]{1,30})\s+(?:is\s+)?(?:lost|missing)$/i, '$1'],
    [/^(?:a\s+)?(?:hidden|broken|stuck|blocked|tricky|hard|dark|messy|dirty|closed|mixed[- ]up)\s+([\w\s'-]{1,30})$/i, '$1'],
    [/^([\w\s'-]{1,30})\s+(?:is\s+)?(?:hidden|broken|stuck|blocked|dirty|closed|mixed[- ]up)$/i, '$1'],
    [/^([\w\s'-]{1,30})\s+breaks$/i, '$1'],
    [/^([\w\s'-]{1,30})\s+blocks\s+(?:the\s+)?path$/i, '$1'],
    [/^([\w\s'-]{1,30})\s+needs\s+help$/i, '$1'],
  ]
  const fallback = fallbackProblemObjectForTag(tag)
  for (const [pattern, replacement] of patterns) {
    if (pattern.test(core)) {
      return guarded(core.replace(pattern, replacement), fallback)
    }
  }
  if (tag === 'weather') return guarded(core, 'weather')
  if (tag === 'puzzle') return guarded(core, 'puzzle')
  return guarded(core, fallback)
}

function normalizeCompatibilityToken(value) {
  return String(value || '').toLowerCase().replace(/\s+/g, ' ').trim()
}

function problemCompatibilityTokens(problem, index = null) {
  if (!problem) return []
  const tag = inferPrimaryProblemTag(problem)
  const object = normalizeProblemObject(problem, tag)
  const tokens = [
    ...(problem.problemCompatibilityTokens || []),
    ...(problem.tags || []),
    tag,
    problem.id ? `problem:${problem.id}` : '',
    index === null || index === undefined ? '' : `slot:${index}`,
    object ? `object:${object}` : '',
  ]
  return [...new Set(tokens.map(normalizeCompatibilityToken).filter(Boolean))]
}

function optionWithProblemTokens(option, problem, index) {
  const existing = option.compatibleWith?.problem || []
  const exactProblemTokens = problemCompatibilityTokens(problem, index)
  return {
    ...option,
    problemCompatibilityTokens: option.beat === 'problem'
      ? exactProblemTokens
      : option.problemCompatibilityTokens,
    compatibleWith: {
      ...(option.compatibleWith || {}),
      problem: [...new Set([...existing, ...exactProblemTokens])],
    },
  }
}

function attachProblemCompatibilityToBeats(beats = {}) {
  const problems = beats.problem || []
  if (!problems.length) return beats
  const keyedProblems = problems.map((problem, index) => ({
    ...problem,
    problemCompatibilityTokens: problemCompatibilityTokens(problem, index),
  }))
  const attachExactByIndex = (options = [], beat = '') => options.map((option, index) => {
    if (beat === 'attempt' && option.compatibleWith?.problem?.length) return option
    const matchingProblem = keyedProblems[index] || keyedProblems[index % keyedProblems.length]
    return matchingProblem ? optionWithProblemTokens(option, matchingProblem, index) : option
  })

  return {
    ...beats,
    problem: keyedProblems,
    attempt: attachExactByIndex(beats.attempt || [], 'attempt'),
    climaxAction: attachExactByIndex(beats.climaxAction || [], 'climaxAction'),
  }
}

function goalAsAction(goal) {
  return cleanActionPhrase(goal?.label, 'help safely')
}

function goalObjectFromAction(goalAction) {
  const match = goalAction.match(/\b(?:reach|find|fix|make|save|protect|help|share|solve|learn|score|cross|build|paint|decorate|play|start|read|follow|bring|give|return|feed|open|finish|ride|fly|sail|clean|cook|bake|turn on|light|raise|stay)\s+(?:the\s+|a\s+|an\s+)?(.+)$/i)
  if (!match) return ''
  return phraseCore(match[1])
    .replace(/\b(with|for|together|today|safely|outside)\b.*$/i, '')
    .replace(/\bwin$/i, '')
    .trim()
}

const EXACT_GOAL_NEED_OBJECTS = {
  'add a topping': 'topping',
  'add the cheese': 'cheese',
  'bake cookies': 'cookie tray',
  'beat a level': 'game controller',
  'beat the boss': 'game controller',
  'beat the drum': 'drum',
  'blow out candles': 'candle',
  'bring a bandage': 'bandage',
  'build a birdhouse': 'tool kit',
  'build a bridge': 'wood plank',
  'build a campfire': 'firewood',
  'build a cloud bridge': 'cloud block',
  'build a display': 'display shelf',
  'build a drone': 'drone part',
  'build a flower bouquet': 'flower',
  'build a gadget': 'tool kit',
  'build a nest': 'twigs',
  'build a robot': 'robot parts',
  'build a rocket': 'rocket parts',
  'build a sandcastle': 'sand bucket',
  'build a snowman': 'snowball',
  'build a wall': 'brick',
  'build the camp': 'tent',
  'build the reef': 'coral piece',
  'build with blocks': 'blocks',
  'bring back the forest magic': 'magic seed',
  'carve a pumpkin': 'pumpkin',
  'catch a butterfly': 'butterfly net',
  'catch a flight': 'ticket',
  'catch a pop fly': 'baseball glove',
  'catch the train': 'train ticket',
  'charge the robot': 'battery',
  'chase a butterfly': 'butterfly net',
  'cheer the act': 'megaphone',
  'cheer the team': 'team flag',
  'clean a habitat': 'broom',
  'clean the beaker': 'beaker brush',
  'clean the coop': 'broom',
  'clean the kitchen': 'sponge',
  'clean the spoon': 'spoon',
  'clean the table': 'sponge',
  'clear the path': 'path sign',
  'climb to the top': 'climbing rope',
  'collect candy': 'candy bag',
  'count the coins': 'coin',
  'count the stars': 'telescope',
  'cross the bridge': 'bridge',
  'cross the canyon': 'map',
  'cross the cave': 'lantern',
  'cross the cloud bridge': 'cloud bridge',
  'cross the dune': 'water canteen',
  'cross the grove': 'trail map',
  'cross the ice': 'ice skates',
  'cross the jungle': 'trail map',
  'cross the lava bridge': 'bridge',
  'cross the ocean': 'boat',
  'cross the portal': 'portal key',
  'cross the rainbow': 'rainbow bridge',
  'cross the reef': 'reef map',
  'cross the street': 'crosswalk sign',
  'cross the trail': 'trail map',
  'cross the valley': 'trail map',
  'cross the water': 'boat',
  'decorate the hall': 'ribbon',
  'decorate the tree': 'ornament',
  'comfort a friend': 'comfort card',
  'explore the land': 'map',
  'explore the cove': 'map',
  'explore the sunken ship': 'dive map',
  'feed a pet': 'food bowl',
  'feed an animal': 'food bowl',
  'feed the animals': 'food bowl',
  'feed the birds': 'bird seed',
  'fill the basket': 'basket',
  'fill the bowl': 'bowl',
  'find a clue': 'clue card',
  'find a crystal': 'crystal',
  'find a flower': 'flower',
  'find a fossil': 'fossil',
  'find a hidden path': 'trail map',
  'find a lost note': 'note',
  'find a home': 'home map',
  'find a new planet': 'star map',
  'find a path': 'map',
  'find a planet': 'star map',
  'find a rainbow': 'rainbow map',
  'find a rest stop': 'map',
  'find a safe path': 'safety map',
  'find a treasure': 'treasure map',
  'find gifts': 'gift list',
  'find hidden treasure': 'treasure map',
  'find shelter': 'shelter sign',
  'find the book': 'book',
  'find the colors': 'paint set',
  'find the coral key': 'coral key',
  'find the crystal': 'crystal',
  'find the gate': 'gate map',
  'find the key': 'key',
  'find the lost seed': 'seed',
  'find the missing code': 'code card',
  'find the lost item': 'lost item',
  'find the oasis': 'oasis map',
  'find the path': 'trail map',
  'find the pearl': 'pearl',
  'find the platform': 'platform ticket',
  'find the rainbow': 'rainbow map',
  'find the seashell': 'seashell',
  'find the shade': 'shade map',
  'find the treasure': 'treasure map',
  'find the way': 'map',
  'find the right medicine': 'medicine',
  'find treasure': 'treasure map',
  'finish the puzzle': 'puzzle piece',
  'fix a problem': 'tool kit',
  'fix the city': 'tool kit',
  'fix the clock': 'clock gear',
  'fix the hose': 'hose',
  'fix the rocket': 'rocket',
  'fix the sign': 'sign',
  'fix the machine': 'machine part',
  'fix the signal': 'signal light',
  'fix the walkie': 'walkie talkie',
  'fly a kite': 'kite',
  'groom a friend': 'brush',
  'grow a flower': 'flower seed',
  'grow a moonflower': 'moonflower seed',
  'grow a rose': 'rose seed',
  'guard the lair': 'lair key',
  'hang the banner': 'banner',
  'hang the lantern': 'lantern',
  'help a caterpillar': 'leaf',
  'help a chick': 'nest',
  'help a friend': 'help kit',
  'help a neighbor': 'tool kit',
  'help a passenger': 'ticket',
  'help a reader': 'book',
  'help a royal friend': 'crown',
  'help a seal': 'fish bucket',
  'help an animal': 'food bowl',
  'help animal friends': 'food bowl',
  'help ocean friends': 'reef map',
  'help others': 'help kit',
  'help sea friends': 'reef map',
  'help the bat': 'lantern',
  'help the camel': 'water canteen',
  'help the class': 'pencil',
  'help the crew': 'tool kit',
  'help the dino': 'leaf snack',
  'help the eagle': 'nest',
  'help the engineer': 'tool kit',
  'help the guide': 'map',
  'help the hatchling': 'egg',
  'help the mermaid': 'pearl',
  'help the neighbor': 'tool kit',
  'help the owl': 'nest',
  'help the parrot': 'perch',
  'help the partner': 'beaker',
  'help the pilot': 'flight map',
  'help the robot': 'battery',
  'help the team win': 'team ball',
  'help the vet': 'care kit',
  'help someone feel better': 'medicine',
  'hide the eggs': 'egg',
  'hide the gadget': 'gadget',
  'hit a ball': 'baseball',
  'jump a puddle': 'rain boots',
  'keep everyone safe': 'safety sign',
  'keep the bell ready': 'alarm bell',
  'keep the city safe': 'shield',
  'lead the band': 'microphone',
  'lead the dance': 'dance shoe',
  'lead the parade': 'parade drum',
  'learn a new move': 'practice ball',
  'learn more': 'book',
  'learn a spell': 'spell book',
  'learn about a fossil': 'fossil',
  'learn about stars': 'telescope',
  'lift the balloons': 'balloon string',
  'lift the curse': 'magic charm',
  'lift the spirit': 'comfort card',
  'light the lanterns': 'lantern',
  'light the way': 'lantern',
  'make a lollipop': 'lollipop stick',
  'make a discovery': 'clue card',
  'make friends': 'friendship card',
  'make a snack': 'snack bowl',
  'measure a board': 'measuring tape',
  'meet the alien': 'signal light',
  'mix a potion': 'potion bottle',
  'mix a sample': 'beaker',
  'move the snail': 'leaf',
  'open a gift': 'gift',
  'open the chest': 'key',
  'paint a picture': 'paint brush',
  'paint a rainbow': 'paint set',
  'paint the eggs': 'paint brush',
  'pass the ball': 'basketball',
  'pick a coconut': 'basket',
  'pick a new toy': 'toy',
  'pick a tomato': 'basket',
  'pick the apples': 'basket',
  'plant a flower': 'flower seed',
  'plant a seed': 'seed',
  'plant the seeds': 'seed',
  'plan a surprise': 'gift',
  'play a song': 'speaker',
  'protect the castle': 'shield',
  'protect the coral': 'reef shield',
  'protect the egg': 'egg',
  'protect the forest': 'shield',
  'protect the nest': 'nest',
  'protect the reef': 'reef shield',
  'protect the secret plan': 'secret plan',
  'protect the ship': 'shield',
  'reach a safe planet': 'rocket',
  'reach the harbor': 'boat',
  'reach the moon': 'rocket',
  'reach the new city': 'ticket',
  'reach the next town': 'map',
  'reach the station': 'train ticket',
  'read a star': 'telescope',
  'read the map': 'map',
  'read the recipe': 'recipe',
  'read the sky': 'weather chart',
  'record a drum song': 'drum',
  'rescue a bird': 'nest',
  'rescue a creature': 'rescue rope',
  'rescue a friend': 'rescue kit',
  'rescue friends': 'rescue rope',
  'rescue the crew': 'rescue rope',
  'return a book': 'book',
  'ride the sled': 'sled',
  'roll the dough': 'rolling pin',
  'run the bases': 'baseball',
  'sail the boat': 'sail rope',
  'sail the ship': 'ship rope',
  'save an animal': 'rescue kit',
  'save the day': 'tool kit',
  'save the engine': 'engine part',
  'save the forest': 'water can',
  'save the river': 'water bucket',
  'save the starship': 'rocket part',
  'save a goal': 'soccer ball',
  'scoop a cone': 'ice cream scoop',
  'score a goal': 'soccer ball',
  'score a point': 'team ball',
  'set a trap': 'trap switch',
  'share a balloon': 'balloon',
  'share a basket': 'basket',
  'share a cape': 'cape',
  'share a coin': 'coin',
  'share a dream': 'dream card',
  'share a feather': 'feather',
  'share a gift': 'gift',
  'share a leaf': 'leaf',
  'share a lemonade': 'lemonade cup',
  'share a painting': 'painting',
  'share a pearl': 'pearl',
  'share a smile': 'comfort card',
  'share a snack': 'snack tray',
  'share a story': 'story book',
  'share a sundae': 'sundae bowl',
  'share a toy': 'toy',
  'share an umbrella': 'umbrella',
  'share honey': 'honey jar',
  'share teamwork': 'team flag',
  'share the cake': 'cake',
  'share the candy': 'candy bag',
  'share the canteen': 'canteen',
  'share the popcorn': 'popcorn bucket',
  'share the slice': 'pizza slice',
  'share the snack': 'snack tray',
  'share the snacks': 'snack tray',
  'share the stage': 'microphone',
  'share the supplies': 'supply box',
  'share the tools': 'toolbox',
  'share joy': 'gift',
  'shoot a hoop': 'basketball',
  'sing a carol': 'song sheet',
  'sing on stage': 'microphone',
  'skate the pond': 'ice skates',
  'solve a mystery': 'clue card',
  'solve a space mystery': 'space clue',
  'solve a puzzle': 'puzzle piece',
  'solve the clue': 'clue card',
  'sort the parts': 'parts bin',
  'start a level': 'game controller',
  'start a new game': 'game controller',
  'start a play': 'script',
  'start the line': 'control switch',
  'start the music': 'speaker',
  'start the play': 'team ball',
  'start the robot': 'battery',
  'start the show': 'microphone',
  'start the song': 'microphone',
  'start the takeoff': 'boarding pass',
  'start the train': 'train whistle',
  'stay safe in the sun': 'sun hat',
  'stay safe outside': 'safety sign',
  'stop the city storm': 'storm shield',
  'study a planet': 'telescope',
  'study a plant': 'plant sample',
  'study the rocks': 'rock sample',
  'test a hover board': 'hover board',
  'test an idea': 'beaker',
  'throw a frisbee': 'frisbee',
  'take care of animals': 'care kit',
  'train for the joust': 'shield',
  'try a new move': 'dance shoe',
  'warm up at camp': 'blanket',
  'warm up indoors': 'blanket',
  'water the flower': 'water can',
  'water the garden': 'water can',
  'wear a costume': 'costume',
  'weave a crown': 'ribbon',
  'win a prize': 'prize ticket',
  'wrap the gifts': 'wrapping paper',
  'write a card': 'card',
  'write a charm': 'magic pen',
}

function goalNeedObjectForGoal(goal = {}, themeMeta = null) {
  const goalText = cleanActionPhrase(goal?.label, '').toLowerCase()
  const themeText = [
    themeMeta?.id,
    themeMeta?.label,
    themeMeta?.theme,
    ...(themeMeta?.tags || []),
    goal?.theme,
  ].filter(Boolean).join(' ').toLowerCase()
  const combined = `${goalText} ${themeText}`
  if (EXACT_GOAL_NEED_OBJECTS[goalText]) return EXACT_GOAL_NEED_OBJECTS[goalText]
  const rules = [
    { pattern: /\b(basketball|hoop|court)\b.*\b(shoot|pass|start|play|score|point)\b|\b(shoot|pass|start|play|score|point)\b.*\b(basketball|hoop|court)\b/, object: 'basketball' },
    { pattern: /\b(soccer|goalie|goal)\b.*\b(score|save|start|play|kick)\b|\b(score|save|start|play|kick)\b.*\b(soccer|goalie|goal)\b/, object: 'soccer ball' },
    { pattern: /\b(baseball|home plate|dugout)\b.*\b(hit|catch|run|start|play)\b|\b(hit|catch|run|start|play)\b.*\b(baseball|home plate|dugout|pop fly|bases)\b/, object: 'baseball' },
    { pattern: /\b(score a point|help the team win|learn a new move|start the play)\b.*\b(sports|stadium|field|court)\b/, object: 'soccer ball' },
    { pattern: /\b(blow out candles|birthday)\b/, object: 'candle' },
    { pattern: /\b(share the cake)\b/, object: 'cake' },
    { pattern: /\b(open a gift|wrap the gifts|share a gift)\b/, object: 'gift' },
    { pattern: /\b(lift the balloons?|balloon)\b/, object: 'balloon' },
    { pattern: /\b(start the music|play a song|start the song|sing on stage)\b/, object: 'speaker' },
    { pattern: /\b(beat the drum)\b/, object: 'drum' },
    { pattern: /\b(lead the band)\b/, object: 'microphone' },
    { pattern: /\b(lead the dance|try a new move)\b/, object: 'dance shoe' },
    { pattern: /\b(roll the dough)\b/, object: 'rolling pin' },
    { pattern: /\b(add the cheese)\b/, object: 'cheese' },
    { pattern: /\b(share the slice)\b/, object: 'slice' },
    { pattern: /\b(scoop a cone)\b/, object: 'ice cream scoop' },
    { pattern: /\b(add a topping)\b/, object: 'topping' },
    { pattern: /\b(read the recipe)\b/, object: 'recipe' },
    { pattern: /\b(clean the kitchen|clean the table|clean the spoon)\b/, object: 'sponge' },
    { pattern: /\b(find the treasure)\b/, object: 'treasure map' },
    { pattern: /\b(read the map)\b/, object: 'map' },
    { pattern: /\b(open the chest)\b/, object: 'key' },
    { pattern: /\b(sail the ship|sail the boat)\b/, object: 'ship rope' },
    { pattern: /\b(cross the water|cross the ocean)\b/, object: 'boat' },
    { pattern: /\b(reach the moon|reach a safe planet|find a planet|study a planet)\b/, object: 'rocket' },
    { pattern: /\b(fix the rocket|build a rocket)\b/, object: 'rocket' },
    { pattern: /\b(charge the robot|start the robot)\b/, object: 'battery' },
    { pattern: /\b(fix the signal)\b/, object: 'signal light' },
    { pattern: /\b(build a robot)\b/, object: 'robot parts' },
    { pattern: /\b(find the crystal)\b/, object: 'crystal' },
    { pattern: /\b(learn a spell|write a charm)\b/, object: 'spell book' },
    { pattern: /\b(mix a potion)\b/, object: 'potion bottle' },
    { pattern: /\b(read a star|learn about stars)\b/, object: 'telescope' },
    { pattern: /\b(protect the castle|guard the lair|protect the secret plan|protect the ship|protect the forest|protect the reef|protect the coral)\b/, object: 'shield' },
    { pattern: /\b(find the key|coral key)\b/, object: 'key' },
    { pattern: /\b(help a royal friend|help a friend|help the crew|rescue the crew|rescue a friend|help the robot|help the engineer|help an animal|help the parrot|help sea friends|help the owl|help the bat|help the mermaid|help a neighbor|help the hatchling)\b/, object: 'help kit' },
    { pattern: /\b(water the garden|water the flower)\b/, object: 'water can' },
    { pattern: /\b(plant a seed|plant the seeds)\b/, object: 'seed' },
    { pattern: /\b(build a birdhouse|build a bridge|build a campfire|build the camp|build a sandcastle|build the reef)\b/, object: 'tool kit' },
    { pattern: /\b(cross the bridge|cross the jungle|cross the cave|cross the grove|cross the trail|cross the reef|climb to the top)\b/, object: 'map' },
    { pattern: /\b(feed the animals)\b/, object: 'food bowl' },
    { pattern: /\b(pick the apples)\b/, object: 'basket' },
    { pattern: /\b(clean the coop)\b/, object: 'broom' },
    { pattern: /\b(fly a kite)\b/, object: 'kite' },
    { pattern: /\b(throw a frisbee)\b/, object: 'frisbee' },
    { pattern: /\b(share a snack|share the snacks)\b/, object: 'snack tray' },
    { pattern: /\b(hide the eggs|paint the eggs)\b/, object: 'egg' },
    { pattern: /\b(fill the basket)\b/, object: 'basket' },
    { pattern: /\b(plant a flower|grow a flower|grow a rose|grow a moonflower)\b/, object: 'flower' },
    { pattern: /\b(collect candy|share the candy)\b/, object: 'candy bag' },
    { pattern: /\b(carve a pumpkin)\b/, object: 'pumpkin' },
    { pattern: /\b(wear a costume)\b/, object: 'costume' },
    { pattern: /\b(light the lanterns?|hang the lantern)\b/, object: 'lantern' },
    { pattern: /\b(decorate the tree)\b/, object: 'ornament' },
    { pattern: /\b(bake cookies)\b/, object: 'cookie tray' },
    { pattern: /\b(sing a carol)\b/, object: 'song sheet' },
    { pattern: /\b(start the show|lead the parade|cheer the act)\b/, object: 'microphone' },
    { pattern: /\b(share the popcorn)\b/, object: 'popcorn bucket' },
    { pattern: /\b(beat a level|start a level|start a new game|beat the boss)\b/, object: 'game controller' },
    { pattern: /\b(win a prize)\b/, object: 'prize ticket' },
    { pattern: /\b(solve a puzzle|solve the clue)\b/, object: 'clue card' },
    { pattern: /\b(share a coin)\b/, object: 'coin' },
  ]
  return rules.find((rule) => rule.pattern.test(combined))?.object || ''
}

function goalCompletionPhrase(goal = {}, goalObject = '') {
  const action = goalAsAction(goal)
  const object = stripArticle(goalObject || goalObjectFromAction(action)).toLowerCase()
  const intent = goalIntentFor(goal)
  if (!object) return action || 'finish the goal'
  if (intent === 'find') return `find the ${object}`
  if (intent === 'share') return `share the ${object}`
  if (intent === 'make') return `finish the ${object}`
  if (intent === 'play') return /\b(dance|song|music|play)\b/.test(object) ? `start the ${object}` : `play the ${object}`
  if (intent === 'reach') return `reach the ${object}`
  if (intent === 'solve') return `solve the ${object}`
  if (intent === 'help') return `help the ${object}`
  return action || `finish the ${object}`
}

function goalBridgeAction(problemObject = '', goalObject = '', settingObject = '', goal = {}) {
  const safeGoal = goal || {}
  const object = stripArticle(problemObject).toLowerCase()
  const goalTarget = stripArticle(goalObject).toLowerCase()
  const setting = stripArticle(settingObject).toLowerCase()
  if (!object || !goalTarget || object === goalTarget) return ''
  if (goalIntentFor(safeGoal) !== 'find' && !/\bfind|reach|cross|follow|travel|go\b/i.test(safeGoal.label || '')) return ''
  if (/\b(ice skate|skate|snowshoe|sled)\b/.test(object) && /\b(frozen pond|ice|icy|snow|winter|frozen)\b/.test(setting)) {
    return `cross the ${setting || 'ice'}`
  }
  if (/\b(map|compass|clue|trail marker|sign)\b/.test(object)) return `find the way to the ${goalTarget}`
  if (/\b(key|code|ticket|pass)\b/.test(object)) return `open the way to the ${goalTarget}`
  if (/\b(light|lantern|torch|flashlight|star)\b/.test(object)) return `see the way to the ${goalTarget}`
  if (/\b(boat|ship|raft|bridge|rope|ladder|path|gate|door)\b/.test(object)) return `reach the ${goalTarget}`
  return `reach the ${goalTarget}`
}

function resolveProblemGoalConnection({ problemObject = '', goalObject = '', settingObject = '', goal = {} } = {}) {
  const object = stripArticle(problemObject).toLowerCase()
  const target = stripArticle(goalObject || goalObjectFromAction(goalAsAction(goal))).toLowerCase()
  const setting = stripArticle(settingObject).toLowerCase()
  const intent = goalIntentFor(goal)
  const finishGoal = goalCompletionPhrase(goal, target)

  if (!object || !target) return null
  if (object === target || object.endsWith(` ${target}`) || target.endsWith(` ${object}`)) return null

  const connection = (bridgeAction, reason, relation = 'tool') => ({
    relation,
    bridgeAction,
    stake: `and they need it to ${reason}`,
    solutionAction: `${bridgeAction} and ${finishGoal}`,
  })
  const readyConnection = (bridgeAction, relation = 'tool') => ({
    relation,
    bridgeAction,
    stake: `and they need it to ${bridgeAction} so they can ${finishGoal}`,
    solutionAction: bridgeAction,
  })

  if (intent === 'find') {
    const bridgeAction = goalBridgeAction(object, target, setting, goal) || `reach the ${target}`
    return connection(bridgeAction, `${bridgeAction} and ${finishGoal}`, 'path')
  }

  if (intent === 'share') {
    if (/\b(ribbon|bow|streamer|banner|flower|sticker|sparkle|star|paint|color|light)\b/.test(object)) {
      return connection(`decorate the ${target}`, `decorate the ${target} so it is ready to share`, 'decoration')
    }
    if (/\b(plate|tray|cup|bowl|table|spoon|fork|napkin|counter)\b/.test(object)) {
      return connection(`serve the ${target}`, `serve the ${target} so it is ready to share`, 'serving')
    }
    if (/\b(basket|box|bag|cart|wagon|jar|container|lunch box)\b/.test(object)) {
      return connection(`carry the ${target}`, `carry the ${target} so it is ready to share`, 'container')
    }
    if (/\b(speaker|music|drum|microphone|song|bell)\b/.test(object)) {
      return connection(`start the celebration`, `start the celebration and ${finishGoal}`, 'celebration')
    }
    return connection(`get the ${target} ready`, `get the ${target} ready to share`, 'preparation')
  }

  if (intent === 'make') {
    if (/\b(tool|brush|spoon|pan|recipe|paint|crayon|pencil|hammer|needle|glue|tape|scissors|rolling pin|oven|mold)\b/.test(object)) {
      return readyConnection(`use the ${object} to finish the ${target}`, 'making-tool')
    }
    if (/\b(part|piece|block|brick|wood|stone|battery|wheel|string|ribbon|fabric|clay|snow|ice)\b/.test(object)) {
      return readyConnection(`add the ${object} to the ${target}`, 'material')
    }
    return readyConnection(`finish the ${target}`, 'preparation')
  }

  if (intent === 'play') {
    if (/\b(ball|whistle|scorecard|flag|shoe|skate|sled|jersey|drum|speaker|microphone|instrument)\b/.test(object)) {
      return readyConnection(`use the ${object} to start the ${target}`, 'equipment')
    }
    return readyConnection(`get the ${target} ready`, 'preparation')
  }

  if (intent === 'reach') {
    const bridgeAction = goalBridgeAction(object, target, setting, goal) || `use the ${object} to reach the ${target}`
    return connection(bridgeAction, `${bridgeAction}`, 'path')
  }

  if (intent === 'solve') {
    if (/\b(map|clue|book|note|code|key|card|sign|light)\b/.test(object)) {
      return readyConnection(`use the ${object} to solve the ${target}`, 'clue')
    }
    return readyConnection(`work on the ${target}`, 'solution-tool')
  }

  if (intent === 'help') {
    if (/\b(food|water|carrot|snack|medicine|blanket|scarf|mitten|battery|tool|rope|key|map|light)\b/.test(object)) {
      return connection(`bring the ${object} to the ${target}`, `bring the ${object} to the ${target}`, 'care-item')
    }
    return connection(`help the ${target}`, `help the ${target}`, 'help')
  }

  return null
}

export function addMeaningfulStake(problem, goal, helper, theme) {
  const problemTag = inferPrimaryProblemTag(problem)
  const problemObject = normalizeProblemObject(problem, problemTag)
  const object = stripArticle(problemObject).toLowerCase()
  const goalText = cleanActionPhrase(goal?.label, '').toLowerCase()
  const helperText = cleanAwkwardGeneratedPhrase(helper?.label).toLowerCase()
  const themeText = [
    theme?.id,
    theme?.label,
    theme?.theme,
    ...(theme?.tags || []),
  ].filter(Boolean).join(' ').toLowerCase()
  const combined = `${object} ${goalText} ${helperText} ${themeText} ${cleanAwkwardGeneratedPhrase(problem?.label).toLowerCase()}`
  const goalObject = stripArticle(goalObjectFromAction(goalText)).toLowerCase()

  if (/\b(key)\b/.test(object)) return 'and the door cannot open yet'
  if (problemTag === 'help') return 'and the plan has to pause'
  if (goalIntentFor(goal) === 'find' && goalObject) return `and they cannot find the ${goalObject}`
  if (/\b(help|rescue|save|protect|care|doctor|hospital|fire|hungry|tired|worried|friend)\b/.test(combined)) {
    return goalText.includes('help') ? 'and the plan has to pause' : 'and the job cannot finish yet'
  }
  if (/\b(ball|soccer|basketball|baseball|game|team|score|stadium|court|field)\b/.test(combined)) {
    return 'and the game cannot start'
  }
  if (/\b(party|birthday|music|dance|band|circus|holiday|gift|cake|balloon|speaker|banner|treat|juice|card)\b/.test(combined)) {
    if (/\b(speaker|music|dance|band)\b/.test(combined)) return 'and the dancing has to wait'
    if (/\b(gift|card|surprise)\b/.test(combined)) return 'and the surprise has to wait'
    if (/\b(cake|treat|juice)\b/.test(combined)) return 'and the treats cannot be shared yet'
    return 'and the celebration has to wait'
  }
  if (/\b(bowl|food|snack|pizza|recipe|kitchen|cook|chef|candy|bakery)\b/.test(combined)) {
    return problemTag === 'mess' || object === 'bowl' ? 'and the food cannot be shared yet' : 'and the snack cannot be served yet'
  }
  if (/\b(map|trail|path|way|lost|missing|clue|treasure|pirate|explorer)\b/.test(combined)) {
    return /\btreasure\b/.test(combined) ? 'and they cannot find the treasure' : 'and they cannot find the way'
  }
  if (problemTag === 'blocked') return 'and they cannot reach the goal yet'
  if (problemTag === 'stuck') return 'and they are stuck'
  if (problemTag === 'broken') {
    if (/\b(bridge|gate|street|sign|path|road)\b/.test(combined)) return 'and someone cannot cross safely'
    if (/\b(nest|home|house|habitat)\b/.test(combined)) return 'and the home is not safe yet'
    if (/\b(pencil|book|project|school|class|library)\b/.test(combined)) return 'and the class needs help'
    return 'and the job cannot finish yet'
  }
  if (problemTag === 'weather' || problemTag === 'heat' || problemTag === 'danger') return 'and they feel worried'
  if (problemTag === 'puzzle') return 'and they cannot find the answer'
  return 'and they cannot reach their goal'
}

function getSafeAttemptForProblem(thread) {
  const { problemTag: tag, problemObject: object } = thread
  const objectText = stripArticle(object)
  const attempts = {
    fire: 'get help',
    lost: `look for the ${objectText}`,
    broken: objectText === 'bowl' ? 'clean the spill' : `fix the ${objectText}`,
    weather: 'find a safe place',
    heat: 'rest in the shade',
    help: 'bring the needed item',
    stuck: `try to free the ${objectText}`,
    puzzle: 'look at the clue card',
    blocked: 'try to clear the path',
    danger: 'move carefully',
    mess: 'clean the mess',
  }
  return attempts[tag] || 'look for a clear clue'
}

function getSafeClimaxForProblem(thread) {
  const { problemTag: tag, problemObject: object } = thread
  const objectText = stripArticle(object)
  const climaxes = {
    fire: 'help arrives',
    lost: `they find the ${objectText}`,
    broken: objectText === 'bowl' ? 'the floor is clean' : `the ${objectText} works again`,
    weather: 'the weather gets better',
    heat: 'they cool down',
    help: 'the plan works again',
    stuck: `the ${objectText} moves`,
    puzzle: 'they solve the puzzle',
    blocked: 'they clear the path',
    danger: 'they find a safe way',
    mess: 'the place is clean',
  }
  return climaxes[tag] || 'the clear clue is found'
}

function getSafeSolutionForProblem(thread) {
  const { problemTag: tag, goalAction, heroName } = thread
  const safely = ['weather', 'heat', 'danger'].includes(tag) ? ' safely' : ''
  if (tag === 'fire') return 'everyone is safe'
  if (tag === 'help') return `${heroName} can ${goalAction}`
  return `${heroName} can ${goalAction}${safely}`
}

function problemTagFromContextState(problemState, fallback = 'help') {
  const state = normalizeProblemState(problemState)
  if (['missing', 'hidden'].includes(state)) return 'lost'
  if (['locked', 'closed', 'guarded', 'blocked', 'blockingTheRoad', 'inTheWrongPlace', 'fallen'].includes(state)) return 'blocked'
  if (['confusing', 'unfinished', 'torn', 'smudged'].includes(state)) return 'puzzle'
  if (state === 'messy') return 'mess'
  if (state === 'broken') return 'broken'
  if (['stuck', 'trapped'].includes(state)) return 'stuck'
  return fallback
}

function contextClimaxForThread(frame, fallback) {
  const object = normalizeProblemObjectKey(frame?.problemObject)
  const state = normalizeProblemState(frame?.problemState)
  const label = labelForContextObject(object, frame?.problemObject)
  if (object === 'secretDoor') return 'the secret door opens'
  if (object === 'secretPlan') {
    if (['confusing', 'unfinished', 'torn', 'smudged'].includes(state)) return 'they understand the secret plan'
    return 'they find the secret plan'
  }
  if (object === 'safetyCone') return 'the crosswalk is safe'
  if (object === 'friend') return 'the friend is safe'
  if (state === 'locked') return `the ${label} opens`
  if (state === 'confusing') return `they understand the ${label}`
  if (state === 'fallen') return `the ${label} stands up`
  return fallback
}

function buildRepairedAuthoritativeFrame(storyState = {}, extras = {}) {
  return repairAuthoritativeStoryContext(buildAuthoritativeStoryContext({
    theme: storyState.theme,
    selectedGoal: storyState.goal,
    selectedProblem: storyState.problem,
    selectedHelper: storyState.helper,
    selectedAttempt: storyState.attempt,
    selectedClimax: storyState.climaxAction,
    selectedSolution: storyState.solution,
    goalObject: extras.goalObject,
    setting: extras.setting || storyState.setting,
  })).frame
}

export function deriveStoryThread(storyState, name = 'The student') {
  const problem = storyState.problem
  const goal = storyState.goal
  const setting = storyState.setting
  const goalAction = goalAsAction(goal)
  const goalObject = goalNeedObjectForGoal(goal, storyState.theme) || goalObjectFromAction(goalAction)
  const settingObject = phraseCore(setting?.label)
  const contextInput = buildStoryContextFrame({
    theme: storyState.theme,
    selectedGoal: goal,
    selectedProblem: problem,
    selectedHelper: storyState.helper,
    selectedAttempt: storyState.attempt,
    goalObject,
    setting,
  })
  const shouldRepairContext = Boolean(contextInput.problemState && contextInput.problemObject)
  const repairedContext = shouldRepairContext ? repairStoryContextFrame(contextInput).frame : contextInput
  const authoritativeContext = buildRepairedAuthoritativeFrame(storyState, { goalObject, setting })
  const hasAuthoritativeContext = Boolean(authoritativeContext.chain)
  const activeContext = hasAuthoritativeContext ? {
    ...authoritativeContext,
    problemObjectLabel: labelForContextObject(authoritativeContext.problemObject, normalizeProblemObject(problem, inferPrimaryProblemTag(problem))),
    preferredProblemSentence: authoritativeContext.problemSentence,
    preferredAttemptPhrase: storyState.attempt?.storyLabel
      || storyState.attempt?.fullLabel
      || storyState.attempt?.text
      || storyState.attempt?.actionLabel
      || storyState.attempt?.label
      || authoritativeContext.attemptOptions?.[0],
  } : repairedContext
  const inferredProblemTag = inferPrimaryProblemTag(problem)
  const problemTag = (shouldRepairContext || hasAuthoritativeContext)
    ? problemTagFromContextState(activeContext.problemState, inferredProblemTag)
    : inferredProblemTag
  const problemObject = (shouldRepairContext || hasAuthoritativeContext)
    ? (activeContext.problemObjectLabel || labelForContextObject(activeContext.problemObject, normalizeProblemObject(problem, problemTag)))
    : normalizeProblemObject(problem, problemTag)
  const bridgeAction = goalBridgeAction(problemObject, goalObject, settingObject, goal)
  const goalConnection = resolveProblemGoalConnection({ problemObject, goalObject, settingObject, goal })
  const thread = {
    problemTag,
    problemObject,
    problemState: activeContext.problemState || null,
    contextFrame: (shouldRepairContext || hasAuthoritativeContext) ? activeContext : null,
    goalAction,
    goalObject,
    settingObject,
    bridgeAction: goalConnection?.bridgeAction || bridgeAction,
    goalConnection,
    themeFamily: storyState.theme?.tags?.[0] || storyState.theme?.id,
    heroName: subjectName(name),
    helperName: shortHelperName(getDisplayHelperLabel(storyState)),
    meaningfulStake: addMeaningfulStake(problem, goal, storyState.helper, storyState.theme),
  }
  const personalizeAuthorityAction = (value) =>
    repairStudentVisibleText(value, authoritativeContext.identity).replace(/\bStudent\b/g, thread.heroName)
  const authorityAttempt = personalizeAuthorityAction(
    storyState.attempt?.storyLabel
      || storyState.attempt?.fullLabel
      || storyState.attempt?.text
      || storyState.attempt?.actionLabel
      || storyState.attempt?.label
      || activeContext.preferredAttemptPhrase
      || activeContext.attemptOptions?.[0]
      || '',
  )
  const authorityClimax = personalizeAuthorityAction(
    storyState.climaxAction?.storyLabel
      || storyState.climaxAction?.fullLabel
      || storyState.climaxAction?.text
      || storyState.climaxAction?.label
      || activeContext.climaxOptions?.[0]
      || '',
  )
  const authoritySolution = personalizeAuthorityAction(
    storyState.solution?.storyLabel
      || storyState.solution?.fullLabel
      || storyState.solution?.text
      || storyState.solution?.label
      || activeContext.solutionOptions?.[0]
      || '',
  )
  return {
    ...thread,
    attemptAction: hasAuthoritativeContext
      ? (authorityAttempt || getSafeAttemptForProblem(thread))
      : shouldRepairContext ? (repairedContext.preferredAttemptPhrase || getSafeAttemptForProblem(thread)) : getSafeAttemptForProblem(thread),
    climaxAction: hasAuthoritativeContext
      ? (authorityClimax || contextClimaxForThread(activeContext, getSafeClimaxForProblem(thread)))
      : contextClimaxForThread(repairedContext, getSafeClimaxForProblem(thread)),
    solutionAction: hasAuthoritativeContext
      ? (authoritySolution || getSafeSolutionForProblem(thread))
      : getSafeSolutionForProblem(thread),
  }
}

export function getProblemThread(problem, goal, setting, themeFamily) {
  return deriveStoryThread({ problem, goal, setting, theme: { id: themeFamily, tags: [themeFamily] } })
}

function makeConcreteProblemSentence(problemThread) {
  const object = stripArticle(problemThread.problemObject)
  const tag = problemThread.problemTag
  const withStake = (problemText) => {
    const cleanProblem = String(problemText || 'Then the plan has to pause').replace(/\.$/, '')
    const stake = problemThread.goalConnection?.stake || problemThread.meaningfulStake || 'and the job cannot finish yet'
    return /\band\b/i.test(cleanProblem)
      ? `${cleanProblem}.`
      : `${cleanProblem} ${stake}.`
  }

  if (problemThread.contextFrame?.preferredProblemSentence) {
    return withStake(problemThread.contextFrame.preferredProblemSentence)
  }
  if (tag === 'fire') return withStake('Then there is a fire')
  if (tag === 'heat') return withStake('Then the sun is too hot')
  if (tag === 'mess') return withStake('Then there is a mess')
  if (object === 'bowl') return withStake('Then the bowl spills on the floor')
  if (tag === 'lost') return withStake(`Then the ${object} is missing`)
  if (tag === 'broken') return withStake(`Then the ${object} is broken`)
  if (tag === 'weather') {
    if (/\bwind\b/i.test(object)) return withStake('Then strong wind pushes hard')
    if (/\bclouds?\b/i.test(object)) return withStake('Then dark clouds cover the way')
    if (/\bwaves?\b/i.test(object)) return withStake('Then stormy waves rise up')
    if (/\brain\b/i.test(object)) return withStake('Then rain starts to fall')
    return withStake('Then the weather makes it hard to keep going')
  }
  if (tag === 'help') return withStake('Then the plan has to pause')
  if (tag === 'stuck') return withStake(`Then the ${object} is stuck`)
  if (tag === 'puzzle') return withStake('Then there is a tricky puzzle')
  if (tag === 'blocked') return withStake(`Then the ${object} blocks the way`)
  if (tag === 'danger') return withStake(`Then the ${object} is not safe`)
  return withStake(`Then ${withArticle(object)} needs help`)
}

export function validateStoryCoherence(lines, storyState, problemThread) {
  const text = lines.map((line) => line.text).join(' ').toLowerCase()
  const vaguePatterns = [
    /what is needed/,
    /problem happens/,
    /something goes wrong/,
    /the door is locked/,
    /cannot proceed/,
    /cannot continue/,
    /cannot move forward/,
    /\b(?:sports|pizza|cloud|pirate sea)\s+(?:problem|friend|helper|place)\b/,
  ]
  const hasVagueText = vaguePatterns.some((pattern) => pattern.test(text))

  return {
    ok: !hasVagueText && lines.length === 10 && Boolean(problemThread.attemptAction) && Boolean(problemThread.climaxAction) && Boolean(problemThread.solutionAction),
    hasVagueText,
  }
}

export function validateThemeConsistency(lines, storyState) {
  const themeMeta = storyState.theme || { id: 'adventure', label: 'Adventure', tags: ['adventure'] }
  const isSports = themeMeta.id === 'sports' || (themeMeta.tags || []).includes('sports')
  const isMapTheme = /\b(pirate|treasure|map|quest|explorer)\b/i.test(`${themeMeta.id} ${themeMeta.label} ${(themeMeta.tags || []).join(' ')}`)
  const text = lines.map((line) => line.text || '').join(' ').toLowerCase()
  const errors = []

  if (/\bstory trail\b|\bstarting spot\b|\bmeeting spot\b/.test(text)) errors.push('Generic story-place label leaked into final story.')
  if (!isMapTheme && /\bmap reader\b/.test(text)) errors.push('Map reader used outside a map-based theme.')
  if (!isSports && /\bteam(?:mate)?\b/.test(text)) errors.push('Team vocabulary used outside a sports theme.')

  const heroLabel = cleanAwkwardGeneratedPhrase(storyState.hero?.label).toLowerCase()
  const helperLabel = getDisplayHelperLabel(storyState).toLowerCase()
  if (heroLabel && isHelperLikeHeroLabel(heroLabel)) {
    errors.push(`Hero label is helper-like: "${heroLabel}".`)
  }
  if (heroLabel && helperLabel && heroLabel === helperLabel) {
    errors.push('Hero and helper repeat the same role label.')
  }

  const animation = getAnimationForTheme(themeMeta.id)
  if (!animation) errors.push('No theme animation is mapped.')

  return {
    ok: errors.length === 0,
    errors,
    animation,
  }
}



const storyEmojiFallbacks = ['🙋', '📍', '🎯', '⚠️', '🤝', '🔎', '🌟', '✅', '🏅', '😊', '⭐', '✨']

function getBestStoryEmoji(line, index, storyState, usedEmojis) {
  const text = line?.text || ''
  const themeId = storyState.theme?.id
  const textDetails = getIconForChoiceDetails({ label: text, beat: `story-${index}` }, `story-${index}`, themeId)
  const textEmoji = textDetails.source === 'keyword' ? textDetails.icon : null
  const preferred = line?.image
  const storyBeatKey = storyBeats[index]?.key || ''
  const beatDetails = getIconForChoiceDetails({ label: text, beat: storyBeatKey }, storyBeatKey, themeId, [textEmoji])
  const beatEmoji = beatDetails.source === 'keyword' ? beatDetails.icon : null
  const candidates = [
    textEmoji,
    preferred,
    beatEmoji,
    ...storyEmojiFallbacks,
  ].filter(Boolean)

  const cleanText = text.toLowerCase()
  if (/\bwizard|sorcerer|mage\b/.test(cleanText) && !usedEmojis.has('🧙')) return '🧙'
  if (/\bknight|shield\b/.test(cleanText) && !usedEmojis.has('🛡️')) return '🛡️'
  if (/\bprincess|prince|royal\b/.test(cleanText) && !usedEmojis.has('👑')) return '👑'
  if (/\bdragon\b/.test(cleanText) && !usedEmojis.has('🐉')) return '🐉'
  if (/\bpirate\b/.test(cleanText) && !usedEmojis.has('🏴‍☠️')) return '🏴‍☠️'
  if (/\bastronaut\b/.test(cleanText) && !usedEmojis.has('👩‍🚀')) return '👩‍🚀'
  if (/\balien\b/.test(cleanText) && !usedEmojis.has('👽')) return '👽'
  if (/\brobot\b/.test(cleanText) && !usedEmojis.has('🤖')) return '🤖'
  if (/\bchef|kitchen|cook\b/.test(cleanText) && !usedEmojis.has('👨‍🍳')) return '👨‍🍳'
  if (/\bpizza\b/.test(cleanText) && !usedEmojis.has('🍕')) return '🍕'
  if (/\bball|soccer|game\b/.test(cleanText) && !usedEmojis.has('⚽')) return '⚽'
  if (/\bbook|read|library\b/.test(cleanText) && !usedEmojis.has('📘')) return '📘'
  if (/\bmap\b/.test(cleanText) && !usedEmojis.has('🗺️')) return '🗺️'
  if (/\btrail|path|walk|follow\b/.test(cleanText) && !usedEmojis.has('🥾')) return '🥾'
  if (/\bfire|flame\b/.test(cleanText) && !usedEmojis.has('🔥')) return '🔥'
  if (/\bstorm|rain|weather\b/.test(cleanText) && !usedEmojis.has('⛈️')) return '⛈️'
  if (/\bsnow\b/.test(cleanText) && !usedEmojis.has('❄️')) return '❄️'
  if (/\bice\b/.test(cleanText) && !usedEmojis.has('🧊')) return '🧊'
  if (/\bocean|sea|wave\b/.test(cleanText) && !usedEmojis.has('🌊')) return '🌊'
  if (/\bforest|tree|woods\b/.test(cleanText) && !usedEmojis.has('🌲')) return '🌲'
  if (/\bclean|mess|spill\b/.test(cleanText) && !usedEmojis.has('🧽')) return '🧽'

  return candidates.find((emoji) => !usedEmojis.has(emoji)) || candidates[0] || null
}

function polishStoryEmojis(storyLines, storyState) {
  const usedEmojis = new Set()
  return storyLines.map((line, index) => {
    if (!line?.text) return line
    const emoji = getBestStoryEmoji(line, index, storyState, usedEmojis)
    if (emoji) usedEmojis.add(emoji)
    return {
      ...line,
      image: emoji,
    }
  })
}

function getThemeSeed() {
  return Math.floor(Math.random() * 4294967295)
}

function pickThemeOptions(seed, count = 12) {
  const total = themeChoices.length
  const nextRandom = createSeededRandom(seed ?? getThemeSeed())
  const options = [...themeChoices]
  for (let index = options.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(nextRandom() * (index + 1))
    ;[options[index], options[swapIndex]] = [options[swapIndex], options[index]]
  }
  return options.slice(0, Math.min(count, total))
}

function themePairKey(left, right) {
  const ids = [left?.id || left?.label, right?.id || right?.label].filter(Boolean)
  if (ids.length < 2) return ''
  return ids.sort().join('__')
}

function createThemeRound(seed, shuffleStep = 0, usedPairKeys = new Set()) {
  const options = repairRepeatedChoices(
    pickThemeOptions(seed, themeChoices.length),
    themeChoices,
    themeChoices.length,
  ).map((theme) => ({
    ...theme,
    label: repairThemeChoiceLabel(theme) || theme.label,
    text: theme.text || theme.description || repairThemeChoiceLabel(theme) || theme.label,
  }))
  let [left, right] = getTwoChoicesForEyeGaze(options, shuffleStep || 0)
  if (usedPairKeys.has(themePairKey(left, right))) {
    const startIndex = Math.abs(shuffleStep || 0) % Math.max(options.length, 1)
    for (let leftOffset = 0; leftOffset < options.length; leftOffset += 1) {
      const candidateLeft = options[(startIndex + leftOffset) % options.length]
      for (let rightOffset = 1; rightOffset < options.length; rightOffset += 1) {
        const candidateRight = options[(startIndex + leftOffset + rightOffset) % options.length]
        const candidateKey = themePairKey(candidateLeft, candidateRight)
        if (candidateKey && !usedPairKeys.has(candidateKey) && validateTwoChoicePair(candidateLeft, candidateRight).ok) {
          left = candidateLeft
          right = candidateRight
          leftOffset = options.length
          break
        }
      }
    }
  }
  const previewTheme = left || options[0] || null
  return {
    beat: 'theme',
    prompt: getPreschoolPromptForBeat('theme', {}, storyBeats.find((beat) => beat.key === 'theme')?.prompt),
    theme: previewTheme?.id || null,
    selectedThemeLabel: previewTheme?.label || null,
    left,
    right,
    options,
  }
}

function orderedChoicePool(primaryOptions = [], fallbackOptions = [], count = 12) {
  return repairRepeatedChoices(primaryOptions, [...primaryOptions, ...fallbackOptions], count)
}

const tagCompatibilityAliases = {
  block: ['blocked'],
  blocked: ['block'],
  storm: ['weather'],
  weather: ['storm'],
  missing: ['lost'],
  lost: ['missing'],
  mystery: ['puzzle'],
  mysterious: ['puzzle'],
  puzzle: ['mystery', 'mysterious'],
  sick: ['help'],
  hurt: ['help'],
  afraid: ['help'],
}

function expandCompatibilityTags(tags = []) {
  return new Set(tags.flatMap((tag) => {
    const clean = normalizeCompatibilityToken(tag)
    return [clean, ...(tagCompatibilityAliases[clean] || [])]
  }))
}

function hasMatchingTag(optionTags = [], targetTags = []) {
  const expandedOptions = expandCompatibilityTags(optionTags)
  const expandedTargets = expandCompatibilityTags(targetTags)
  return [...expandedOptions].some((tag) => expandedTargets.has(tag))
}

function isExactProblemToken(token) {
  return /^(problem|slot|object):/.test(normalizeCompatibilityToken(token))
}

function optionMatchesSelectedProblem(allowedProblems = [], selectedProblem = null, problemTags = []) {
  if (allowedProblems.length === 0) return true
  const exactAllowed = allowedProblems
    .map(normalizeCompatibilityToken)
    .filter(isExactProblemToken)
  if (exactAllowed.length > 0) {
    const selectedTokens = new Set(problemCompatibilityTokens(selectedProblem))
    return exactAllowed.some((token) => selectedTokens.has(token))
  }
  return hasMatchingTag(allowedProblems, problemTags)
}

export function filterOptionsForBeat(options, beat, state) {
  if (!options || options.length === 0) {
    return []
  }

  const problemTags = state.problem?.tags || []
  const helperTags = state.helper?.tags || []

  return options.filter((option) => {
    if (!option.compatibleWith) {
      return true
    }

    if (beat === 'helper') {
      const allowedProblems = option.compatibleWith.problem || []
      // For generated helpers without explicit compatibility, include them even if problem has tags
      // Only filter if they explicitly declare incompatible problems
      return allowedProblems.length === 0 ? true : hasMatchingTag(allowedProblems, problemTags)
    }

    if (beat === 'attempt' || beat === 'climaxAction') {
      const allowedProblems = option.compatibleWith.problem || []
      return optionMatchesSelectedProblem(allowedProblems, state.problem, problemTags)
    }

    if (beat === 'solution') {
      const allowedProblems = option.compatibleWith.problem || []
      const allowedHelpers = option.compatibleWith.helper || []
      if (allowedProblems.length === 0 && option.generated && problemTags.length > 0) {
        return false
      }
      if (allowedProblems.length > 0 && !hasMatchingTag(allowedProblems, problemTags)) {
        return false
      }
      if (allowedHelpers.length > 0 && !hasMatchingTag(allowedHelpers, helperTags)) {
        return false
      }
      return true
    }

    return true
  })
}

function chainOptionsForBeat(beat, state = {}) {
  return getChainChoicesForBeat(state, beat)
}

const level3FastBeatOptionsCache = new Map()
const generatedListByBeat = {
  hero: 'heroes',
  setting: 'settings',
  goal: 'goals',
  helper: 'helpers',
  attempt: 'attempts',
  climaxAction: 'climax',
  solution: 'solutions',
  endingFeeling: 'endingFeelings',
}

function getGeneratedFastOptions(themeMeta, beat) {
  const family = getStrictFamilyKey(themeMeta)
  const listName = generatedListByBeat[beat] || listNameForBeat(beat)
  const labels = generatedThemeBlueprints[themeMeta?.id]?.[listName]
    || generatedThemeBlueprints[family]?.[listName]
    || generatedThemeBlueprints.adventure?.[listName]
    || []
  return labels.map((label, index) => makeSupplementalOption(themeMeta, beat, label, index, 'fast'))
}

function getLibraryFastOptions(themeMeta, beat) {
  if (!hasThemeContent(themeMeta?.id)) return []
  return buildThemePackFromLibrary(themeMeta)?.beats?.[beat] || []
}

function getContextFastOptions(themeMeta, beat) {
  const contextKey = getContextKey(themeMeta)
  if (!contextKey) return []
  return makeContextPack(themeMeta.id, contextualThemePacks[contextKey])?.beats?.[beat] || []
}

function normalizeFastLevel3Options(options = [], beat, themeMeta, source = 'fast') {
  const seen = new Set()
  return options.map((option, index) => {
    const rawLabel = option?.label || option?.text || option?.name
    if (!rawLabel) return null
    const replacement = beat === 'hero' && isHelperLikeHeroLabel(rawLabel)
      ? getSafeHeroReplacement(themeMeta, index, rawLabel)
      : isGenericLabel(rawLabel, themeMeta, beat)
        ? getStrictReplacement(themeMeta, beat, index, rawLabel)
        : rawLabel
    const label = normalizeThemeVisibleChoiceLabel(replacement, themeMeta, beat, index)
    const repeatKey = getChoiceRepeatKey({ label })
    if (!label || seen.has(repeatKey)) return null
    seen.add(repeatKey)
    return {
      ...option,
      id: option.id || `${themeMeta.id}-${beat}-${slugify(label)}-${index}`,
      label,
      text: option.text || option.description || label,
      image: option.image || getIconForOption(option.id || `${themeMeta.id}-${beat}-${index}`, themeMeta.id, label, beat),
      theme: option.theme || themeMeta.id,
      beat,
      role: option.role || beat,
      tags: option.tags || inferStoryTags(label),
      themeSource: option.theme === themeMeta.id ? 'theme' : source,
    }
  }).filter(Boolean)
}

function getFastLevel3BeatOptions(beat, state = {}) {
  const themeMeta = getThemeMetaFromInput(state.theme || 'space')
  const cacheKey = `${themeMeta.id || 'space'}::${beat}`
  if (level3FastBeatOptionsCache.has(cacheKey)) return level3FastBeatOptionsCache.get(cacheKey)

  const directOptions = legacyThemePacks[themeMeta.id]?.beats?.[beat] || []
  const libraryOptions = getLibraryFastOptions(themeMeta, beat)
  const contextOptions = getContextFastOptions(themeMeta, beat)
  const generatedOptions = getGeneratedFastOptions(themeMeta, beat)
  const rawOptions = [...directOptions, ...libraryOptions, ...contextOptions]
  const primaryOptions = rawOptions.length ? rawOptions : generatedOptions
  const minimumOptions = repairRepeatedChoices(primaryOptions, generatedOptions, 12)
  const normalized = normalizeFastLevel3Options(minimumOptions, beat, themeMeta, rawOptions.length ? 'fast-theme' : 'fast-generated')
  const result = normalized.length ? normalized : [fallbackLevel3Option(beat, { ...state, theme: themeMeta })]
  level3FastBeatOptionsCache.set(cacheKey, result)
  return result
}

function createStoryToneRound(state = {}, seed = 0) {
  const selectedThemeMeta = getThemeMetaFromInput(state.theme || 'space')
  const selectedThemeId = selectedThemeMeta.id || 'space'
  const offset = Math.abs(Number(seed) || 0) % UNIVERSAL_STORY_TONE_OPTIONS.length
  const options = [
    ...UNIVERSAL_STORY_TONE_OPTIONS.slice(offset),
    ...UNIVERSAL_STORY_TONE_OPTIONS.slice(0, offset),
  ].map((tone, index) => ({
    ...tone,
    id: `story-tone-${tone.id}`,
    text: tone.tone,
    storyLabel: tone.tone,
    fullLabel: tone.tone,
    beat: 'endingFeeling',
    role: 'endingFeeling',
    choiceRole: 'tone',
    tags: [tone.feeling, 'tone'],
    theme: selectedThemeId,
    themeSource: 'universal-tone',
    index,
    choiceAnimation: 'celebration',
    emojiManCostume: getEmojiManCostume({ label: tone.label, image: tone.image }, 'endingFeeling', selectedThemeId),
  }))
  const priorSelections = Object.values(state || {}).filter((choice) => choice?.label)
  const [left, right] = getNextEyeGazePair(options, priorSelections, seed || 0)
  const [visualLeft, visualRight] = getUniqueIconsForChoicePair(left, right, 'endingFeeling', selectedThemeId)
  const visualOptions = options.map((option) => ({
    ...option,
    image: option.image || getIconForChoice(option, 'endingFeeling', selectedThemeId),
    choiceAnimation: getAnimationForChoice(option, 'endingFeeling', selectedThemeId),
    emojiManCostume: getEmojiManCostume(option, 'endingFeeling', selectedThemeId),
  }))

  return {
    beat: 'endingFeeling',
    prompt: getPreschoolPromptForBeat('endingFeeling', { ...state, theme: selectedThemeMeta }, storyBeats.find((entry) => entry.key === 'endingFeeling')?.prompt),
    theme: selectedThemeId,
    selectedThemeLabel: selectedThemeMeta.label || 'Wonderful',
    resolvedFamilyKey: getStrictFamilyKey(selectedThemeMeta),
    resolvedThemePackKey: `${selectedThemeId}-universal-tone`,
    left: visualLeft,
    right: visualRight,
    options: visualOptions,
  }
}

function createFastStoryRound(beat, state = {}, seed = 0) {
  const selectedThemeMeta = getThemeMetaFromInput(state.theme || 'space')
  const selectedThemeId = selectedThemeMeta.id || 'space'
  const exactPreChoiceOptions = exactThemePreChoiceBeats(selectedThemeMeta)[beat] || []
  const fastBeatOptions = getFastLevel3BeatOptions(beat, { ...state, theme: selectedThemeMeta })
  const adventureOptions = ['hero', 'setting', 'goal', 'endingFeeling'].includes(beat)
    ? getAdventureChoicesForBeat(beat, { ...state, theme: selectedThemeMeta }, seed)
    : []
  const safeOptions = exactPreChoiceOptions.length
    ? exactPreChoiceOptions
    : repairRepeatedChoices(
      [...adventureOptions, ...fastBeatOptions],
      fastBeatOptions,
      12,
    )
  const displayOptions = exactPreChoiceOptions.length
    ? safeOptions
    : repairPreschoolChoicesForBeat(safeOptions, beat, {
      ...state,
      theme: selectedThemeMeta,
    })
  const priorSelections = Object.values(state || {}).filter((choice) => choice?.label)
  const cleanedFastOptions = scrubVisibleChoiceOptions(displayOptions.length ? displayOptions : safeOptions, beat, selectedThemeMeta, 'fast-visible')
  const activeOptions = cleanedFastOptions.length ? cleanedFastOptions : safeOptions
  const [left, right] = getNextEyeGazePair(activeOptions, priorSelections, seed || 0)
  const [visualLeft, visualRight] = getUniqueIconsForChoicePair(left, right, beat, selectedThemeId)
  const visualOptions = activeOptions.map((option) => ({
    ...option,
    image: option.image || getIconForChoice(option, beat, selectedThemeId),
    choiceAnimation: getAnimationForChoice(option, beat, selectedThemeId),
    emojiManCostume: getEmojiManCostume(option, beat, selectedThemeId),
  }))

  return {
    beat,
    prompt: getPreschoolPromptForBeat(beat, { ...state, theme: selectedThemeMeta }, storyBeats.find((entry) => entry.key === beat)?.prompt),
    theme: selectedThemeId,
    selectedThemeLabel: selectedThemeMeta.label || 'Wonderful',
    resolvedFamilyKey: getStrictFamilyKey(selectedThemeMeta),
    resolvedThemePackKey: `${selectedThemeId}-level3-fast`,
    left: visualLeft,
    right: visualRight,
    options: visualOptions.length > 0 ? visualOptions : [visualLeft, visualRight].filter(Boolean),
  }
}

export function createStoryRound(beat, state, seed) {
  if (beat === 'theme') {
    return createThemeRound(seed ?? getThemeSeed())
  }

  const selectedThemeId = state.theme?.id
  const selectedThemeLabel = state.theme?.label || 'Wonderful'
  if (beat === 'endingFeeling') {
    return createStoryToneRound(state, seed)
  }
  if (['hero', 'setting', 'goal'].includes(beat)) {
    return createFastStoryRound(beat, state, seed)
  }

  const themeResolution = resolveThemePack(selectedThemeId || 'space')
  const storyPodRound = createStoryPodRound(beat, {
    ...state,
    theme: state.theme || { id: selectedThemeId, label: selectedThemeLabel },
    name: state.name || state.studentName,
    studentName: state.studentName || state.name,
  }, seed || 0)

  if (storyPodRound?.options?.length) {
    const podContext = {
      ...state,
      theme: state.theme || { id: selectedThemeId, label: selectedThemeLabel },
      selectedProblem: state.problem,
      problem: state.problem,
      themeIdentity: themeResolution.themeIdentity,
    }
    const repairedPodOptions = repairPreschoolChoicesForBeat(storyPodRound.options, beat, podContext)
    const visiblePodOptions = scrubVisibleChoiceOptions(
      repairedPodOptions.length ? repairedPodOptions : storyPodRound.options,
      beat,
      state.theme || { id: selectedThemeId, label: selectedThemeLabel },
      'pod-visible',
    )
    const rawPodOptions = visiblePodOptions.length ? visiblePodOptions : storyPodRound.options
    const activeRoundOptions = beat === 'problem'
      ? orderProblemChoicesForQuality(rawPodOptions.slice(1), rawPodOptions[0] ? [rawPodOptions[0]] : [])
      : orderByMeaningfulVariety(rawPodOptions, 18)
    const priorSelections = Object.values(state || {}).filter((choice) => choice?.label)
    const [left, right] = getNextEyeGazePair(activeRoundOptions, priorSelections, seed || 0)
    const [visualLeft, visualRight] = getUniqueIconsForChoicePair(left, right, beat, selectedThemeId)
    const visualOptions = activeRoundOptions.map((option) => ({
      ...option,
      image: getIconForChoice(option, beat, selectedThemeId),
      choiceAnimation: getAnimationForChoice(option, beat, selectedThemeId),
      emojiManCostume: getEmojiManCostume(option, beat, selectedThemeId),
    }))
    return {
      ...storyPodRound,
      prompt: storyPodRound.prompt || getPreschoolPromptForBeat(beat, podContext, storyBeats.find((entry) => entry.key === beat)?.prompt),
      theme: selectedThemeId,
      selectedThemeLabel,
      resolvedFamilyKey: storyPodRound.resolvedFamilyKey || themeResolution.resolvedFamilyKey,
      resolvedThemePackKey: storyPodRound.resolvedThemePackKey || themeResolution.resolvedThemePackKey,
      left: visualLeft,
      right: visualRight,
      options: visualOptions.length > 0 ? visualOptions : [visualLeft, visualRight].filter(Boolean),
    }
  }

  const authoritativeFrame = buildRepairedAuthoritativeFrame(state)
  const contextControlledBeat = ['problem', 'helper', 'attempt', 'climaxAction', 'solution'].includes(beat)
  const adventureOptions = getAdventureChoicesForBeat(beat, {
    ...state,
    theme: state.theme || { id: selectedThemeId, label: selectedThemeLabel },
    themeIdentity: themeResolution.themeIdentity,
  }, seed || 0)
  const contextOptions = contextControlledBeat
    ? filterContextSafeOptions(getContextChoicesForBeat(beat, authoritativeFrame), beat, authoritativeFrame)
    : []
  const selectedChainOptions = ['helper', 'attempt', 'climaxAction', 'solution'].includes(beat)
    ? repairRepeatedChoices(chainOptionsForBeat(beat, state), adventureOptions, 18)
    : chainOptionsForBeat(beat, state)
  const rawBaseOptions = themeResolution.resolvedThemePack?.beats[beat] || []
  const baseOptions = beat === 'helper'
    ? rawBaseOptions.map((option) => withNamedHelperOption(option, selectedThemeId || selectedThemeLabel))
    : rawBaseOptions
  const branchOptions = beat === 'problem' ? makeBranchProblemOptions(themeResolution, state) : []
  const chainProblemOptions = beat === 'problem'
    ? [
        ...buildProblemChoicesForStoryContext({ ...state, themeIdentity: themeResolution.themeIdentity }),
        ...adventureOptions,
        ...buildProblemChoicesFromLegacyOptions([...contextOptions, ...branchOptions, ...baseOptions], { ...state, themeIdentity: themeResolution.themeIdentity }),
      ]
    : []
  const branchAttemptOptions = beat === 'attempt' ? makeBranchAttemptOptions(themeResolution, state) : []
  const branchClimaxOptions = beat === 'climaxAction' ? makeBranchClimaxOptions(themeResolution, state) : []
  const availableOptions = beat === 'problem'
    ? (chainProblemOptions.length ? chainProblemOptions : contextOptions.length ? contextOptions : repairRepeatedChoices([...branchOptions, ...baseOptions], [...baseOptions, ...branchOptions], 12))
    : beat === 'attempt'
      ? (selectedChainOptions.length ? selectedChainOptions : contextOptions.length ? contextOptions : branchAttemptOptions.length ? repairRepeatedChoices(branchAttemptOptions, [...branchAttemptOptions, ...baseOptions], 12) : baseOptions)
      : beat === 'climaxAction'
        ? (selectedChainOptions.length ? selectedChainOptions : contextOptions.length ? contextOptions : branchClimaxOptions.length ? repairRepeatedChoices(branchClimaxOptions, [...branchClimaxOptions, ...baseOptions], 12) : baseOptions)
        : selectedChainOptions.length ? selectedChainOptions : contextOptions.length ? contextOptions : adventureOptions.length ? adventureOptions : baseOptions
  const contextFilteredOptions = contextControlledBeat
    ? filterContextSafeOptions(availableOptions, beat, authoritativeFrame)
    : availableOptions
  const validationContext = { ...state, selectedProblem: state.problem, themeIdentity: themeResolution.themeIdentity }
  const validationSourceOptions = contextControlledBeat
    ? (contextFilteredOptions.length >= 12 ? contextFilteredOptions : repairRepeatedChoices(contextFilteredOptions, availableOptions, 12))
    : (contextFilteredOptions.length ? contextFilteredOptions : availableOptions)
  const preDisplayValidatedOptions = contextControlledBeat
    ? filterValidChoicesForBeat(validationSourceOptions, beat, validationContext)
    : validationSourceOptions
  const validatedFallbackOptions = contextControlledBeat
    ? filterValidChoicesForBeat(availableOptions, beat, validationContext)
    : availableOptions
  const coherentProblemFallbackOptions = beat === 'problem'
    ? filterValidChoicesForBeat(buildProblemChoicesFromLegacyOptions([], validationContext), beat, validationContext)
    : []
  const activeAvailableOptions = contextControlledBeat
    ? repairRepeatedChoices(preDisplayValidatedOptions, [...validatedFallbackOptions, ...coherentProblemFallbackOptions], 12)
    : (preDisplayValidatedOptions.length ? preDisplayValidatedOptions : validatedFallbackOptions)
  const filtered = filterOptionsForBeat(activeAvailableOptions, beat, state)
  const options = filtered.length > 0
    ? [
        ...filtered,
        ...activeAvailableOptions.filter((option) => !filtered.some((match) => match.id === option.id)),
      ]
    : activeAvailableOptions
  const fallbackOptions = activeAvailableOptions.filter((option) => !filtered.some((match) => match.id === option.id))
  const roundOptions = filtered.length > 0
    ? orderedChoicePool(filtered, fallbackOptions.length ? fallbackOptions : activeAvailableOptions, 12)
    : orderedChoicePool(options, activeAvailableOptions, 12)
  const problemValidatedRoundOptions = beat === 'problem'
    ? filterValidChoicesForBeat(roundOptions, beat, validationContext)
    : roundOptions
  const diverseRoundOptions = beat === 'problem'
    ? filterValidChoicesForBeat(
        expandProblemChoiceDiversity(problemValidatedRoundOptions, state, themeResolution.resolvedThemePack?.beats?.setting, 18),
        beat,
        validationContext,
      )
    : roundOptions
  const helperRepairedRoundOptions = beat === 'helper'
    ? diverseRoundOptions.map((option, index) => {
        const allowedHelpers = state.problem?.helperOptions
          || state.problem?.authorityContext?.chain?.helpers
          || authoritativeFrame.chain?.helpers
          || authoritativeFrame.helperOptions
          || []
        const repairedLabel = repairHelperLabel(option, {
          themeIdentity: themeResolution.themeIdentity,
          goalObjectKey: state.goal?.objectKey,
          problemObjectKey: authoritativeFrame.problemObject || state.problem?.problemObject,
          problemObjectLabel: state.problem?.problemObjectLabel || state.problem?.label,
          fallbackHelper: option?.helperRoleLabel || option?.label,
          allowedHelpers,
          heroLabel: state.hero?.label || state.selectedHero?.label,
        })
        if (!repairedLabel || repairedLabel === option?.label) return option
        return {
          ...option,
          id: `${option.id || `${selectedThemeId || 'story'}-helper`}-repaired-${index}`,
          label: repairedLabel,
          helperRoleLabel: repairedLabel,
        }
      })
    : diverseRoundOptions
  const safeRoundOptions = orderByMeaningfulVariety(helperRepairedRoundOptions.map((option) => ({
    ...option,
    label: repairStudentVisibleText(option.label, authoritativeFrame.identity),
  })), 18)
  const preschoolRoundOptions = repairPreschoolChoicesForBeat(
    safeRoundOptions.length ? safeRoundOptions : options,
    beat,
    {
      ...state,
      theme: state.theme || { id: selectedThemeId, label: selectedThemeLabel },
      selectedProblem: state.problem,
      problem: state.problem,
      themeIdentity: themeResolution.themeIdentity,
    },
  )
  const helperSupplementOptions = beat === 'helper' && preschoolRoundOptions.length < 12
    ? repairPreschoolChoicesForBeat(
        (state.problem?.helperOptions || state.problem?.authorityContext?.chain?.helpers || authoritativeFrame.chain?.helpers || authoritativeFrame.helperOptions || [])
          .map((label, index) => {
            const chainId = state.problem?.chainId || state.problem?.authorityContext?.chainId || state.problem?.authorityContext?.chain?.chainId || authoritativeFrame.chain?.chainId || ''
            const allowedHelpers = state.problem?.helperOptions || state.problem?.authorityContext?.chain?.helpers || authoritativeFrame.chain?.helpers || authoritativeFrame.helperOptions || []
            const repairedLabel = repairHelperLabel({ label }, {
              themeIdentity: themeResolution.themeIdentity,
              goalObjectKey: state.goal?.objectKey,
              problemObjectKey: authoritativeFrame.problemObject || state.problem?.problemObject,
              problemObjectLabel: state.problem?.problemObjectLabel || state.problem?.label,
              fallbackHelper: label,
              allowedHelpers,
              heroLabel: state.hero?.label || state.selectedHero?.label,
            })
            return {
              id: `${chainId || selectedThemeId || 'story'}-helper-extra-${slugify(repairedLabel || label)}-${index}`,
              label: titleCaseName(repairedLabel || label),
              helperRoleLabel: repairedLabel || label,
              beat: 'helper',
              role: 'helper',
              chainId,
              sourceChainId: chainId,
              problemObjectKey: state.problem?.problemObjectKey || state.problem?.authorityContext?.chain?.problemObject || authoritativeFrame.problemObject,
              problemObjectLabel: state.problem?.problemObjectLabel || state.problem?.authorityContext?.chain?.problemObjectLabel || authoritativeFrame.problemObjectLabel,
              problemState: state.problem?.problemState || state.problem?.authorityContext?.chain?.problemState || authoritativeFrame.problemState,
              scene: state.problem?.scene || state.problem?.authorityContext?.chain?.scene || authoritativeFrame.scene,
            }
          }),
        beat,
        {
          ...state,
          theme: state.theme || { id: selectedThemeId, label: selectedThemeLabel },
          selectedProblem: state.problem,
          problem: state.problem,
          themeIdentity: themeResolution.themeIdentity,
        },
      )
    : []
  const helperExpandedRoundOptions = beat === 'helper' && preschoolRoundOptions.length < 12
    ? repairRepeatedChoices(preschoolRoundOptions, helperSupplementOptions, 12)
    : preschoolRoundOptions
  const helperTopUpOptions = beat === 'helper' && helperExpandedRoundOptions.length < 12
    ? ['art helper', 'light helper', 'game host', 'safety captain', 'pattern helper', 'build buddy']
      .map((label, index) => {
        const chainId = state.problem?.chainId || state.problem?.authorityContext?.chainId || state.problem?.authorityContext?.chain?.chainId || authoritativeFrame.chain?.chainId || ''
        return {
          id: `${chainId || selectedThemeId || 'story'}-helper-top-up-${slugify(label)}-${index}`,
          label: titleCaseName(label),
          helperRoleLabel: label,
          beat: 'helper',
          role: 'helper',
          chainId,
          sourceChainId: chainId,
          problemObjectKey: state.problem?.problemObjectKey || state.problem?.authorityContext?.chain?.problemObject || authoritativeFrame.problemObject,
          problemObjectLabel: state.problem?.problemObjectLabel || state.problem?.authorityContext?.chain?.problemObjectLabel || authoritativeFrame.problemObjectLabel,
          problemState: state.problem?.problemState || state.problem?.authorityContext?.chain?.problemState || authoritativeFrame.problemState,
          scene: state.problem?.scene || state.problem?.authorityContext?.chain?.scene || authoritativeFrame.scene,
        }
      })
    : []
  const helperCompletedRoundOptions = beat === 'helper' && helperExpandedRoundOptions.length < 12
    ? repairRepeatedChoices(helperExpandedRoundOptions, helperTopUpOptions, 12)
    : helperExpandedRoundOptions
  const qualityOrderedRoundOptions = beat === 'problem'
    ? orderProblemChoicesForQuality(helperCompletedRoundOptions.length ? helperCompletedRoundOptions : safeRoundOptions.length ? safeRoundOptions : options)
    : helperCompletedRoundOptions
  const rawActiveRoundOptions = qualityOrderedRoundOptions.length ? qualityOrderedRoundOptions : safeRoundOptions.length ? safeRoundOptions : options
  const visibleActiveRoundOptions = scrubVisibleChoiceOptions(
    rawActiveRoundOptions,
    beat,
    state.theme || { id: selectedThemeId, label: selectedThemeLabel },
    'round-visible',
  )
  const activeRoundOptions = visibleActiveRoundOptions.length ? visibleActiveRoundOptions : rawActiveRoundOptions
  const priorSelections = Object.values(state || {}).filter((choice) => choice?.label)
  const [left, right] = getNextEyeGazePair(activeRoundOptions, priorSelections, seed || 0)
  const [visualLeft, visualRight] = getUniqueIconsForChoicePair(left, right, beat, selectedThemeId)
  const visualOptions = activeRoundOptions.map((option) => ({
    ...option,
    image: getIconForChoice(option, beat, selectedThemeId),
    choiceAnimation: getAnimationForChoice(option, beat, selectedThemeId),
    emojiManCostume: getEmojiManCostume(option, beat, selectedThemeId),
  }))

  const fallbackPrompt = beat === 'attempt'
    ? (authoritativeFrame.chain ? getAttemptPromptForAuthoritativeContext(authoritativeFrame) : getAttemptPromptForProblem(buildStoryContextFrame({
      theme: state.theme,
      selectedProblem: state.problem,
      selectedGoal: state.goal,
      selectedHelper: state.helper,
    })))
    : storyBeats.find((entry) => entry.key === beat)?.prompt

  return {
    beat,
    prompt: getPreschoolPromptForBeat(beat, {
      ...state,
      theme: state.theme || { id: selectedThemeId, label: selectedThemeLabel },
      selectedProblem: state.problem,
      problem: state.problem,
      themeIdentity: themeResolution.themeIdentity,
    }, fallbackPrompt),
    theme: selectedThemeId,
    selectedThemeLabel,
    resolvedFamilyKey: themeResolution.resolvedFamilyKey,
    resolvedThemePackKey: themeResolution.resolvedThemePackKey,
    left: visualLeft,
    right: visualRight,
    options: visualOptions.length > 0 ? visualOptions : [visualLeft, visualRight].filter(Boolean),
  }
}

function logStoryDebug(storyState, lines) {
  if (typeof window === 'undefined') return
  try {
    if (window.localStorage?.getItem('storyDebug') !== '1') return
  } catch {
    return
  }
  const resolution = resolveThemePack(storyState.theme?.id || 'space')
  console.debug('Story theme binding', {
    themeId: storyState.theme?.id,
    family: resolution.resolvedFamilyKey,
    animation: getAnimationForTheme(storyState.theme?.id),
    heroSource: storyState.hero?.themeSource || storyState.hero?.theme || 'fallback',
    helperSource: storyState.helper?.themeSource || storyState.helper?.theme || 'fallback',
    settingSource: storyState.setting?.themeSource || storyState.setting?.theme || 'fallback',
    hero: storyState.hero?.label,
    helper: getDisplayHelperLabel(storyState),
    setting: storyState.setting?.label,
    lines: lines.map((line) => line.text),
  })
}

function repairStoryStateForPreschool(storyState = {}) {
  const theme = getThemeMetaFromInput(storyState.theme || storyState.themeId || storyState.selectedTheme)
  const baseContext = {
    ...storyState,
    theme,
    selectedProblem: storyState.problem,
    problem: storyState.problem,
  }
  return {
    ...storyState,
    theme,
    hero: storyState.hero ? repairPreschoolChoice(storyState.hero, 'hero', baseContext) : storyState.hero,
    setting: storyState.setting ? repairPreschoolChoice(storyState.setting, 'setting', baseContext) : storyState.setting,
    goal: storyState.goal ? repairPreschoolChoice(storyState.goal, 'goal', baseContext) : storyState.goal,
    problem: storyState.problem ? repairPreschoolChoice(storyState.problem, 'problem', baseContext) : storyState.problem,
    helper: storyState.helper ? repairPreschoolChoice(storyState.helper, 'helper', baseContext) : storyState.helper,
    attempt: storyState.attempt ? repairPreschoolChoice(storyState.attempt, 'attempt', baseContext) : storyState.attempt,
    climaxAction: storyState.climaxAction ? repairPreschoolChoice(storyState.climaxAction, 'climaxAction', baseContext) : storyState.climaxAction,
    solution: storyState.solution ? repairPreschoolChoice(storyState.solution, 'solution', baseContext) : storyState.solution,
    endingFeeling: storyState.endingFeeling ? repairPreschoolChoice(storyState.endingFeeling, 'endingFeeling', baseContext) : storyState.endingFeeling,
  }
}

export function buildStory(name, storyState) {
  const preschoolStoryState = repairStoryStateForPreschool(storyState)
  const rawPlan = buildStoryPlan({
    ...preschoolStoryState,
    name,
    studentName: subjectName(name),
  }, { studentName: subjectName(name) })
  const repairedPlan = repairStoryPlan(rawPlan)
  const storyPlanValidation = validateStoryPlan(repairedPlan)
  if (!storyPlanValidation.ok) {
    const themeLabel = preschoolStoryState.theme?.label || preschoolStoryState.theme?.id || 'unknown theme'
    throw new Error(`Story plan failed for ${themeLabel}: ${storyPlanValidation.errors.join('; ')}`)
  }

  const finalPlan = repairedPlan
  const authoritativeLines = buildStoryFromPlan(subjectName(name), finalPlan)
  const finalPlanForLines = {
    ...finalPlan,
    storyBlueprint: authoritativeLines.storyBlueprint || finalPlan.storyBlueprint,
    storyBook: authoritativeLines.storyBook || finalPlan.storyBook,
  }
  const storyIdentity = resolveContextThemeIdentity(preschoolStoryState.theme || {})
  const safeLines = authoritativeLines.map((line) => ({
    ...line,
    text: repairStudentVisibleText(line.text, storyIdentity),
    polishedText: repairStudentVisibleText(line.polishedText || line.text, storyIdentity),
    storyPlan: finalPlanForLines,
  }))
  const polishedLines = polishStoryEmojis(safeLines, preschoolStoryState)
  logStoryDebug(preschoolStoryState, polishedLines)
  return polishedLines.map((line, index) => ({
    ...line,
    storyPlan: finalPlanForLines,
    beat: line.beat || ['intro', 'hero', 'setting', 'goal', 'problem', 'helper', 'attempt', 'climaxAction', 'solution', 'endingFeeling'][index],
  }))
}

const LEVEL3_AUTOFILL_BEATS = ['problem', 'helper', 'attempt', 'climaxAction', 'solution', 'endingFeeling']

function uniqueLevel3Options(options = []) {
  const seen = new Set()
  return options.filter((option) => {
    const label = String(option?.label || '').trim().toLowerCase()
    if (!label || seen.has(label)) return false
    seen.add(label)
    return true
  })
}

function normalizeLevel3ThemeChoice(choice = null) {
  const fallbackTheme = themeChoices[0] || { id: 'forest', label: 'Forest' }
  const selectedId = choice?.id || choice?.themeId || fallbackTheme.id
  const libraryTheme = themeChoices.find((theme) => theme.id === selectedId) || fallbackTheme
  const resolution = resolveThemePack(selectedId)
  const label = choice?.label || repairThemeChoiceLabel(libraryTheme) || libraryTheme.label || selectedId
  return {
    ...libraryTheme,
    ...choice,
    id: selectedId,
    label,
    text: choice?.text || choice?.description || libraryTheme.description || label,
    image: choice?.image || getIconForChoice(libraryTheme, 'theme', selectedId),
    resolvedFamilyKey: resolution.resolvedFamilyKey,
  }
}

function fallbackLevel3Option(beat, state = {}) {
  const themeLabel = state.theme?.label || 'Adventure'
  const fallbacks = {
    hero: `${themeLabel} explorer`,
    setting: `${themeLabel} play spot`,
    goal: `start the ${themeLabel.toLowerCase()} fun`,
    problem: `${themeLabel} flag wiggles away`,
    helper: `${themeLabel} helper`,
    attempt: 'wave the flag',
    climaxAction: 'flag waves back',
    solution: 'the parade starts',
    endingFeeling: 'proud',
  }
  const label = fallbacks[beat] || `${themeLabel} choice`
  return {
    id: `level3-${beat}-${slugify(label)}`,
    label,
    text: label,
    image: getIconForChoice({ label }, beat, state.theme?.id),
  }
}

function level3OptionsForBeat(beat, state = {}, seed = 0) {
  if (['hero', 'setting', 'goal'].includes(beat)) {
    return getFastLevel3BeatOptions(beat, state)
  }
  const round = createStoryRound(beat, state, seed)
  const options = uniqueLevel3Options(round.options || [round.left, round.right].filter(Boolean))
  const visualOptions = options.map((option) => ({
    ...option,
    id: option.id || `level3-${beat}-${slugify(option.label || option.text || option.name || 'choice')}`,
    text: option.text || option.description || option.prompt || option.label,
    image: option.image || getIconForChoice(option, beat, state.theme?.id),
  }))
  return visualOptions.length ? visualOptions : [fallbackLevel3Option(beat, state)]
}

function createLevel3ThemePlan({ name, storyState, seed = 0, selections = {} } = {}) {
  const studentName = subjectName(name || storyState?.studentName || 'Student')
  const selectedTheme = normalizeLevel3ThemeChoice(selections.world || selections.theme || storyState?.theme)
  const canReusePriorState = !selections.world || selections.world.id === storyState?.theme?.id
  const level3State = {
    ...initialStoryState,
    ...(canReusePriorState ? storyState : {}),
    name: studentName,
    studentName,
    theme: selectedTheme,
  }

  const heroes = level3OptionsForBeat('hero', level3State, seed + 1)
  level3State.hero = selections.hero || level3State.hero || heroes[0]

  const shouldBuildSettings = Boolean(selections.hero || selections.setting || selections.goal)
  const settings = shouldBuildSettings ? level3OptionsForBeat('setting', level3State, seed + 2) : []
  if (shouldBuildSettings) {
    level3State.setting = selections.setting || level3State.setting || settings[0]
  }

  const shouldBuildGoals = Boolean(selections.setting || selections.goal)
  const goals = shouldBuildGoals ? level3OptionsForBeat('goal', level3State, seed + 3) : []
  if (shouldBuildGoals) {
    level3State.goal = selections.goal || level3State.goal || goals[0]
  }

  let storyLines = []
  let storyPlan = null
  if (selections.goal) {
    LEVEL3_AUTOFILL_BEATS.forEach((beat, index) => {
      if (!level3State[beat]) {
        level3State[beat] = level3OptionsForBeat(beat, level3State, seed + 10 + index)[0]
      }
    })
    storyLines = buildStory(studentName, level3State)
    storyPlan = storyLines.find((line) => line?.storyPlan)?.storyPlan || null
  }
  const themeIdentity = storyPlan?.themeIdentity || {
    themeId: selectedTheme.id,
    subThemeId: selectedTheme.subThemeId || selectedTheme.id,
    themeFamily: selectedTheme.resolvedFamilyKey || selectedTheme.themeFamily || selectedTheme.id,
  }

  return {
    id: `level3-plan-${selectedTheme.id}`,
    studentName,
    themeName: selectedTheme.label,
    theme: selectedTheme,
    themeIdentity,
    storyPlan,
    storyState: level3State,
    worlds: themeChoices.map((theme) => normalizeLevel3ThemeChoice(theme)),
    heroes,
    settings,
    goals,
    frames: [],
    wordBank: {},
    lazyLevel3Data: true,
    storyLines,
    resolvePlan(nextSelections = {}) {
      return createLevel3ThemePlan({
        name: studentName,
        storyState,
        seed,
        selections: nextSelections,
      })
    },
  }
}

function createLevel3LaunchPlan({ name, storyState, seed = 0 } = {}) {
  const studentName = subjectName(name || storyState?.studentName || 'Student')
  const selectedTheme = normalizeLevel3ThemeChoice(storyState?.theme)

  return {
    id: `level3-launch-${selectedTheme.id}`,
    studentName,
    themeName: selectedTheme.label,
    theme: selectedTheme,
    themeIdentity: {
      themeId: selectedTheme.id,
      subThemeId: selectedTheme.subThemeId || selectedTheme.id,
      themeFamily: selectedTheme.resolvedFamilyKey || selectedTheme.themeFamily || selectedTheme.id,
    },
    storyPlan: null,
    storyState: {
      ...initialStoryState,
      ...storyState,
      name: studentName,
      studentName,
      theme: selectedTheme,
    },
    worlds: themeChoices.map((theme) => normalizeLevel3ThemeChoice(theme)),
    heroes: [],
    settings: [],
    goals: [],
    frames: [],
    wordBank: {},
    storyLines: [],
    lazyLevel3Data: false,
    resolvePlan(nextSelections = {}) {
      return createLevel3ThemePlan({
        name: studentName,
        storyState,
        seed,
        selections: nextSelections,
      })
    },
  }
}

function makeLevel3Opening(name, heroLabel) {
  const hero = stripArticle(cleanAwkwardGeneratedPhrase(heroLabel)).toLowerCase()
  if (/\bchef|cook|kitchen\b/.test(hero)) return `One day, ${name} put on a chef hat.`
  if (/\bpirate\b/.test(hero)) return `One day, ${name} put on a pirate hat.`
  if (/\bastronaut|space|moon|star\b/.test(hero)) return `One day, ${name} put on an astronaut helmet.`
  if (/\bsoccer|player|coach|captain|goal\b/.test(hero)) return `Today, ${name} ran onto the field.`
  if (/\bsnow|ice|winter|polar\b/.test(hero)) return `One day, ${name} zipped up a warm coat.`
  if (/\bforest|trail|ranger|explorer|scout\b/.test(hero)) return `One day, ${name} put on a tiny explorer hat.`
  if (hero) return `One day, ${name} became ${withArticle(hero)}.`
  return `One day, ${name} started a story.`
}

function makeLevel3ProblemLine(thread) {
  return makeConcreteProblemSentence(thread)
}

function escapeRegExp(value = '') {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function pastLevel3ActionPhrase(value = '', studentName = 'Student') {
  let text = repairStudentVisibleText(value || 'tap a safe spot')
    .replace(/\s+together$/i, '')
    .replace(new RegExp(`^${escapeRegExp(studentName)}\\s+`, 'i'), '')
    .replace(/^Student\s+/i, '')
    .trim()
  const replacements = [
    [/^tap\b/i, 'tapped'],
    [/^clap\b/i, 'clapped'],
    [/^sing\b/i, 'sang'],
    [/^fix\b/i, 'fixed'],
    [/^clean\b/i, 'cleaned'],
    [/^clear\b/i, 'cleared'],
    [/^paint\b/i, 'painted'],
    [/^roll\b/i, 'rolled'],
    [/^wave\b/i, 'waved'],
    [/^build\b/i, 'built'],
    [/^carry\b/i, 'carried'],
    [/^share\b/i, 'shared'],
    [/^guide\b/i, 'guided'],
    [/^free\b/i, 'freed'],
    [/^steady\b/i, 'steadied'],
    [/^pump\b/i, 'pumped'],
    [/^fill\b/i, 'filled'],
    [/^pull\b/i, 'pulled'],
    [/^push\b/i, 'pushed'],
    [/^lift\b/i, 'lifted'],
    [/^wash\b/i, 'washed'],
    [/^wipe\b/i, 'wiped'],
    [/^stir\b/i, 'stirred'],
    [/^plant\b/i, 'planted'],
    [/^water\b/i, 'watered'],
    [/^bounce\b/i, 'bounced'],
    [/^smooth\b/i, 'smoothed'],
    [/^stack\b/i, 'stacked'],
    [/^open\b/i, 'opened'],
    [/^place\b/i, 'placed'],
    [/^ring\b/i, 'rang'],
    [/^bring\b/i, 'brought'],
    [/^make\b/i, 'made'],
    [/^read\b/i, 'read'],
    [/^point\b/i, 'pointed'],
  ]
  const match = replacements.find(([pattern]) => pattern.test(text))
  if (match) text = text.replace(match[0], match[1])
  return text || 'tapped a safe spot'
}

function level3ClimaxWithChild(value = '', studentName = 'Student') {
  let text = repairStudentVisibleText(value || 'made the story part ready')
    .replace(new RegExp(`^${escapeRegExp(studentName)}\\s+`, 'i'), '')
    .replace(/^Student\s+/i, '')
    .replace(/[.!?]$/g, '')
    .trim()
  if (/^(?:made|fixed|opened|cleared|finished|filled|lit|moved|freed|rolled|painted|tapped|waved|built|stood|set|rang|sang|guided|helped)\b/i.test(text)) {
    return `${studentName} ${text}`
  }
  return text
}

function makeLevel3StoryPrompt(name, storyState, storyLines, thread, displayAttempt, displaySolution) {
  const themeLabel = storyState.theme?.label || storyState.theme?.id || 'Story'
  const helper = stripArticle(getDisplayHelperLabel(storyState) || 'helper')
  const summary = storyLines.map((line) => line.text).join(' ')

  return `Write a short children's story.

Main character: ${name}
Theme: ${themeLabel}

Story requirements:
Use simple language for early learners.
Include a clear beginning, middle, and end.
Make the story fun and easy to understand.

Story details:
Beginning: ${name} is at ${placePhrase(storyState.setting?.label)}.
Goal: ${name} wants to ${thread.goalAction}.
Problem: ${makeLevel3ProblemLine(thread).replace(/\.$/, '')}.
Helper: ${helper} shows where to start.
Action: ${helper} points, then ${name} ${displayAttempt}.
Climax: ${thread.climaxAction}.
Solution: ${displaySolution}.
Ending: ${name} feels ${cleanEmotion(storyState.endingFeeling?.label)}.

Use this story as your guide:
${summary}`
}

export function buildLevel3Story(name, storyState, level3Sentences = []) {
  const heroSubject = subjectName(name)
  if (storyState.storyPlan) {
    return buildStoryFromPlan(heroSubject, storyState.storyPlan).map((line, index) => ({
      ...line,
      id: line.id || `level3-blueprint-${index}`,
      level3BlueprintRendered: true,
    }))
  }
  const thread = deriveStoryThread(storyState, name)
  const level3Identity = resolveContextThemeIdentity(storyState.theme || {})
  const helper = stripArticle(getDisplayHelperLabel(storyState) || 'helper')
  const endingText = cleanEmotion(storyState.endingFeeling?.label)
  const displayAttempt = pastLevel3ActionPhrase(thread.attemptAction, heroSubject)
  const displayClimax = level3ClimaxWithChild(thread.climaxAction, heroSubject)
  const displaySolution = repairStudentVisibleText(thread.solutionAction.replace(/^everyone can\b/i, `${heroSubject} can`), level3Identity)
  const qualityContext = {
    ...storyState,
    name: heroSubject,
    studentName: heroSubject,
  }

  if (level3Sentences.length >= 6) {
    const studentLines = level3Sentences
      .filter((line, index) => (line.beat ? line.beat !== 'theme' : index !== 0))
      .map((line) => ({
        text: repairStudentVisibleText(line.text, level3Identity),
        image: line.image || null,
        beat: line.beat,
        originalBuiltSentence: repairStudentVisibleText(line.text, level3Identity),
        sentenceParts: line.sentenceParts,
        polishedText: repairStudentVisibleText(line.text, level3Identity),
      }))
    const rawStoryLines = studentLines.slice(0, 10)
    const qualityResult = autoFixLevel3Story(rawStoryLines, qualityContext)
    const storyLines = qualityResult.story.map((line) => ({
      ...line,
      text: repairStudentVisibleText(line.text, level3Identity),
      polishedText: repairStudentVisibleText(line.polishedText || line.text, level3Identity),
    }))
    const storyPrompt = makeLevel3StoryPrompt(heroSubject, storyState, storyLines, thread, displayAttempt, displaySolution)
    storyLines.storyPrompt = storyPrompt
    storyLines.rawStory = (qualityResult.rawStory || []).map((line) => ({
      ...line,
      text: repairStudentVisibleText(line.text, level3Identity),
      polishedText: repairStudentVisibleText(line.polishedText || line.text, level3Identity),
    }))
    storyLines.qualityScoreBefore = qualityResult.scoreBefore
    storyLines.qualityScoreAfter = qualityResult.scoreAfter
    storyLines.level3FixesApplied = qualityResult.fixesApplied
    storyLines.remainingQualityWarnings = qualityResult.remainingWarnings
    return storyLines
  }

  const themeLabel = (storyState.theme?.label || storyState.theme?.id || 'Story')
    .replace(/\bMission\b/g, 'Rescue')
  const lines = [
    { text: `${heroSubject}'s ${themeLabel} adventure started at ${placePhrase(storyState.setting?.label)}.`, image: storyState.hero?.image || null, beat: 'hero' },
    { text: `${capitalizeFirst(placePhrase(storyState.setting?.label))} was ready.`, image: storyState.setting?.image || null, beat: 'setting' },
    { text: `${heroSubject} wanted to ${thread.goalAction}.`, image: storyState.goal?.image || null, beat: 'goal' },
    { text: makeLevel3ProblemLine(thread), image: storyState.problem?.image || null, beat: 'problem' },
    { text: `${capitalizeFirst(withArticle(helper))} showed where to start.`, image: storyState.helper?.image || null, beat: 'helper' },
    { text: `${capitalizeFirst(withArticle(helper))} pointed, and ${heroSubject} ${displayAttempt}.`, image: storyState.attempt?.image || null, beat: 'attempt' },
    { text: `At last, ${displayClimax}.`, image: storyState.climaxAction?.image || null, beat: 'climaxAction' },
    { text: `Now ${displaySolution}.`, image: storyState.solution?.image || null, beat: 'solution' },
    { text: `${heroSubject} smiled and felt ${endingText}.`, image: storyState.endingFeeling?.image || null, beat: 'endingFeeling' },
  ]
  const safeLines = lines.map((line) => ({
    ...line,
    text: repairStudentVisibleText(line.text, level3Identity),
  }))
  const polishedLines = polishStoryEmojis(safeLines, storyState)
  const rawStory = polishedLines.map((line, index) => ({
    ...line,
    originalBuiltSentence: repairStudentVisibleText(level3Sentences[index]?.text || line.text, level3Identity),
    sentenceParts: level3Sentences[index]?.sentenceParts,
    polishedText: line.text,
  }))
  const qualityResult = autoFixLevel3Story(rawStory, qualityContext)
  const story = qualityResult.story.map((line) => ({
    ...line,
    text: repairStudentVisibleText(line.text, level3Identity),
    polishedText: repairStudentVisibleText(line.polishedText || line.text, level3Identity),
  }))
  const storyPrompt = makeLevel3StoryPrompt(heroSubject, storyState, story, thread, displayAttempt, displaySolution)
  story.storyPrompt = storyPrompt
  story.rawStory = (qualityResult.rawStory || []).map((line) => ({
    ...line,
    text: repairStudentVisibleText(line.text, level3Identity),
    polishedText: repairStudentVisibleText(line.polishedText || line.text, level3Identity),
  }))
  story.qualityScoreBefore = qualityResult.scoreBefore
  story.qualityScoreAfter = qualityResult.scoreAfter
  story.level3FixesApplied = qualityResult.fixesApplied
  story.remainingQualityWarnings = qualityResult.remainingWarnings
  return story
}

export default function StoryAppExperience({
  initialName = '',
  initialScreen = 'name',
  initialSoundEnabled = true,
} = {}) {
  const [screen, setScreen] = useState(initialScreen)
  const [name, setName] = useState(PUBLICATION_READER)
  const [twoChoiceStoryState, setTwoChoiceStoryState] = useState(initialStoryState)
  const storyState = twoChoiceStoryState
  const setStoryState = setTwoChoiceStoryState
  const [level3StoryState, setLevel3StoryState] = useState(initialLevel3StoryState)
  const [storyBeatIndex, setStoryBeatIndex] = useState(0)
  const [themeSeed, setThemeSeed] = useState(() => getThemeSeed())
  const [pageData, setPageData] = useState(() => [createThemeRound(themeSeed)])
  const [choiceShuffleStep, setChoiceShuffleStep] = useState(0)
  const themePairHistoryRef = useRef(new Set())
  const [mode, setMode] = useState('touch')
  const [storyMode, setStoryMode] = useState('touch')
  const [touchChoiceCount, setTouchChoiceCount] = useState(2)
  const [level3Sentences, setLevel3Sentences] = useState([])
  const [sessionKey, setSessionKey] = useState(0)
  const [storySeed, setStorySeed] = useState(() => getThemeSeed())
  const [validationWarnings, setValidationWarnings] = useState([])
  const [authorState, setAuthorState] = useState(() => ({
    status: 'idle',
    previewLines: [],
    storyLines: [],
    storyPlan: null,
    finalState: null,
    finalMode: 'touch',
    error: '',
    diagnostics: [],
  }))
  const authorAbortRef = useRef(null)
  const backgroundMusic = useBackgroundMusic({ initialSoundEnabled })
  const { setMusicContext } = backgroundMusic
  const activeRound = pageData[0]
  const level3ThemePlan = useMemo(
    () => {
      if (screen !== 'choices' || mode !== 'level3_drag') return null
      return createLevel3LaunchPlan({ name, storyState, seed: storySeed })
    },
    [mode, name, screen, storySeed, storyState],
  )

  const makeThemeRound = (seed, shuffleStep = 0, resetHistory = false) => {
    if (resetHistory) {
      themePairHistoryRef.current = new Set()
    }
    const round = createThemeRound(seed, shuffleStep, themePairHistoryRef.current)
    const pairKey = themePairKey(round.left, round.right)
    if (pairKey) themePairHistoryRef.current.add(pairKey)
    return round
  }

  const resetAuthorState = ({ abort = true } = {}) => {
    if (abort) {
      authorAbortRef.current?.abort()
      authorAbortRef.current = null
    }
    setAuthorState({
      status: 'idle',
      previewLines: [],
      storyLines: [],
      storyPlan: null,
      finalState: null,
      finalMode: 'touch',
      error: '',
      diagnostics: [],
    })
  }

  const restartStoryFlow = () => {
    const restartSeed = getThemeSeed()
    resetAuthorState()
    setScreen('mode')
    setStoryState(initialStoryState)
    setLevel3StoryState(initialLevel3StoryState)
    setStoryBeatIndex(0)
    setThemeSeed(restartSeed)
    setChoiceShuffleStep(0)
    setPageData([makeThemeRound(restartSeed, 0, true)])
    setMode('touch')
    setStoryMode('touch')
    setTouchChoiceCount(2)
    setLevel3Sentences([])
    setStorySeed(getThemeSeed())
    setSessionKey((key) => key + 1)
  }

  const storyPlanFromLines = (lines = []) => lines.find((line) => line?.storyPlan)?.storyPlan || lines?.[0]?.storyPlan || null

  const startAuthorGeneration = ({ finalState, finalMode, previewLines, storyPlan }) => {
    authorAbortRef.current?.abort()
    const controller = new AbortController()
    authorAbortRef.current = controller
    const lockedPlan = storyPlan || storyPlanFromLines(previewLines)
    const blueprint = lockedPlan?.storyBlueprint
    setStoryMode(finalMode)
    setAuthorState({
      status: 'writing',
      previewLines: previewLines || [],
      storyLines: [],
      storyPlan: lockedPlan,
      finalState,
      finalMode,
      error: '',
      diagnostics: [],
    })
    setScreen('authoring')

    if (!blueprint) {
      setAuthorState((current) => ({
        ...current,
        status: 'failed',
        error: 'This story is missing a locked blueprint, so the author refused to write generic prose.',
        diagnostics: [{ provider: 'story-blueprint', status: 'failed', code: 'missing_blueprint' }],
      }))
      return
    }

    generateAuthoredStoryBook({ blueprint, storyPlan: lockedPlan, signal: controller.signal })
      .then((result) => {
        if (controller.signal.aborted) return
        const authoredLines = storyBookToStoryLines(result.storyBook, lockedPlan, result.storyBook.storyBlueprint || blueprint)
        authoredLines.storyPrompt = result.storyBook.authorPrompt
        authoredLines.authorDiagnostics = result.diagnostics || []
        setAuthorState({
          status: 'done',
          previewLines: previewLines || [],
          storyLines: authoredLines,
          storyPlan: lockedPlan,
          finalState,
          finalMode,
          error: '',
          diagnostics: result.diagnostics || [],
        })
        setScreen('story')
      })
      .catch((error) => {
        if (controller.signal.aborted) return
        setAuthorState((current) => ({
          ...current,
          status: 'failed',
          error: error.message || 'The free story author is busy right now.',
          diagnostics: error.diagnostics || [{ provider: 'story-author', status: 'failed', error: error.message }],
        }))
      })
  }

  const retryAuthorGeneration = () => {
    if (!authorState.storyPlan) return
    startAuthorGeneration({
      finalState: authorState.finalState || storyState,
      finalMode: authorState.finalMode || storyMode,
      previewLines: authorState.previewLines || [],
      storyPlan: authorState.storyPlan,
    })
  }

  const handleStart = (newName) => {
    const newSeed = getThemeSeed()
    resetAuthorState()
    setName(PUBLICATION_READER)
    setStoryState(initialStoryState)
    setLevel3StoryState(initialLevel3StoryState)
    setStoryBeatIndex(0)
    setThemeSeed(newSeed)
    setChoiceShuffleStep(0)
    setPageData([makeThemeRound(newSeed, 0, true)])
    setMode('touch')
    setStoryMode('touch')
    setTouchChoiceCount(2)
    setLevel3Sentences([])
    setStorySeed(getThemeSeed())
    setSessionKey((key) => key + 1)
    setScreen('mode')
  }

  const handleModeSelect = (nextMode) => {
    if (nextMode === 'head' && !CAMERA_ENABLED) return
    if (nextMode === 'touch') {
      setMode('touch')
      setStoryMode('touch')
      setTouchChoiceCount(2)
      setScreen('touchChoices')
      return
    }
    setMode(nextMode)
    setStoryMode(nextMode === 'head' ? 'eyeGaze' : nextMode === 'level3_drag' ? 'level3_drag' : 'touch')
    setScreen('choices')
  }

  const handleTouchChoiceCount = (count) => {
    const safeCount = [2, 3, 4].includes(Number(count)) ? Number(count) : 2
    setTouchChoiceCount(safeCount)
    setMode('touch')
    setStoryMode('touch')
    setScreen('choices')
  }

  const handleChoice = (option) => {
    const currentBeat = storyBeats[storyBeatIndex]?.key
    // Enrich theme option with resolved family key for Level 3 story generation
    const enrichedOption = currentBeat === 'theme'
      ? { ...option, resolvedFamilyKey: resolveThemePack(option.id).resolvedFamilyKey }
      : option
    const updatedState = { ...storyState, [currentBeat]: enrichedOption }
    let nextLevel3StoryState = level3StoryState
    if (currentBeat === 'theme') {
      nextLevel3StoryState = {
        ...initialLevel3StoryState,
        seed: convertTwoChoiceToLevel3Seed(updatedState, name),
      }
      setLevel3StoryState(nextLevel3StoryState)
    }
    const nextLevel3Sentences =
      mode === 'level3_drag' && option.builtSentence
        ? [
            ...level3Sentences,
            {
              text: option.builtSentence,
              image: option.image || null,
              beat: option.beat || currentBeat,
              sentenceParts: option.sentenceParts,
            },
          ]
        : level3Sentences
    setStoryState(updatedState)
    if (mode === 'level3_drag' && option.builtSentence) {
      const structuredState = option.level3StoryMemory?.structuredState
        || option.madLib?.level3StoryMemory?.structuredState
        || option.sentenceParts?.level3StoryMemory?.structuredState
      if (structuredState) {
        const structuredValidation = validateLevel3StructuredState(structuredState, { studentName: name })
        if (!structuredValidation.ok) {
          console.error('[Level3Structured] Selected Level 3 state failed raw validation.', {
            beat: option.beat || currentBeat,
            errors: structuredValidation.errors,
            structuredState,
          })
        }
      }
      nextLevel3StoryState = {
        ...nextLevel3StoryState,
        [`selected${currentBeat.charAt(0).toUpperCase()}${currentBeat.slice(1)}`]: option,
        structuredStates: structuredState
          ? [...(nextLevel3StoryState.structuredStates || []), structuredState]
          : nextLevel3StoryState.structuredStates || [],
      }
      if (currentBeat === 'climaxAction') nextLevel3StoryState.selectedClimax = option
      if (currentBeat === 'endingFeeling') nextLevel3StoryState.selectedEndingFeeling = option
      setLevel3StoryState(nextLevel3StoryState)
      setStoryMode('level3_drag')
      setLevel3Sentences(nextLevel3Sentences)
    }

    const nextBeatIndex = storyBeatIndex + 1
    if (nextBeatIndex >= storyBeats.length) {
      const finalMode = mode === 'head' ? 'eyeGaze' : mode === 'level3_drag' ? 'level3_drag' : 'touch'
      const finalSeed = getThemeSeed()
      let previewLines = []
      let storyPlan = null
      setStorySeed(finalSeed)
      setStoryMode(finalMode)
      try {
        previewLines = buildStory(name, updatedState)
        storyPlan = storyPlanFromLines(previewLines)
      } catch (error) {
        console.error('[StoryFinal] Failed to build story after final choice.', error)
        setAuthorState({
          status: 'failed',
          previewLines: [],
          storyLines: [],
          storyPlan: null,
          finalState: updatedState,
          finalMode,
          error: error.message || 'The story could not be built from these choices yet.',
          diagnostics: [{ provider: 'story-plan', status: 'failed', error: error.message }],
        })
        setScreen('authoring')
        return
      }
      startAuthorGeneration({
        finalState: updatedState,
        finalMode,
        previewLines,
        storyPlan,
      })
      return
    }

    setStoryBeatIndex(nextBeatIndex)
    setChoiceShuffleStep(0)
    setPageData([createStoryRound(storyBeats[nextBeatIndex].key, updatedState, 0)])
  }

  const handleShuffleChoices = () => {
    const currentBeat = storyBeats[storyBeatIndex]?.key || 'theme'
    setChoiceShuffleStep((step) => {
      const nextStep = step + 1
      if (currentBeat === 'theme') {
        setPageData([makeThemeRound(themeSeed, nextStep)])
        return nextStep
      }
      setPageData([createStoryRound(currentBeat, storyState, nextStep)])
      return nextStep
    })
  }

  const handleLevel3BuilderComplete = ({ storyState: builderStoryState = {}, plan = {} } = {}) => {
    const storyPlan = plan.storyPlan || builderStoryState.storyPlan
    const sentences = (builderStoryState.sentences || plan.storyLines || []).map((line, index) => ({
      ...(typeof line === 'object' ? line : { text: line }),
      id: line.id || `level3-final-${index}`,
      beat: line.beat || ['hero', 'setting', 'goal', 'problem', 'helper', 'attempt', 'climaxAction', 'solution', 'endingFeeling'][index] || 'story',
      storyPlan,
    }))
    const blueprintSentences = storyPlan
      ? buildStoryFromPlan(subjectName(name), storyPlan).map((line, index) => ({
        ...line,
        id: line.id || `level3-blueprint-${index}`,
        image: line.image || sentences.find((sentence) => sentence.beat === line.beat)?.image || null,
        level3BlueprintRendered: true,
        rawLevel3Sentence: sentences.find((sentence) => sentence.beat === line.beat)?.text || '',
      }))
      : sentences
    setStoryState(plan.storyState || storyState)
    setLevel3StoryState((current) => ({
      ...current,
      storyPlan,
      level3Selections: builderStoryState.selections || {},
    }))
    setLevel3Sentences(blueprintSentences)
    setStoryMode('level3_drag')
    startAuthorGeneration({
      finalState: plan.storyState || storyState,
      finalMode: 'level3_drag',
      previewLines: blueprintSentences,
      storyPlan,
    })
  }

  const displayedStory = useMemo(() => {
    if (screen !== 'story') return []
    if (authorState.storyLines.length) return authorState.storyLines
    if (storyMode === 'level3_drag' && level3Sentences.length) return level3Sentences
    return buildStory(name, storyState, storySeed)
  }, [authorState.storyLines, level3Sentences, name, screen, storyMode, storySeed, storyState])
  const themeWorldKey = getThemeWorldKey(storyState.theme)

  useEffect(() => {
    if (!import.meta.env.DEV || screen !== 'choices') return undefined
    try {
      if (window.localStorage?.getItem('storyDiagnostics') !== '1') {
        setValidationWarnings([])
        return undefined
      }
    } catch {
      return undefined
    }

    let cancelled = false
    const runValidation = () => {
      if (!cancelled) setValidationWarnings(validateThemeResolution())
    }
    const requestIdle = window.requestIdleCallback || ((callback) => window.setTimeout(callback, 2000))
    const cancelIdle = window.cancelIdleCallback || window.clearTimeout
    const handle = requestIdle(runValidation)

    return () => {
      cancelled = true
      cancelIdle(handle)
    }
  }, [screen])

  useEffect(() => () => {
    authorAbortRef.current?.abort()
  }, [])

  useEffect(() => {
    if (screen === 'name') {
      setMusicContext({
        screen: 'name',
        mode: 'name',
        label: 'name screen',
      })
      return
    }

    if (screen === 'mode' || screen === 'touchChoices') {
      setMusicContext({
        screen,
        mode: screen === 'touchChoices' ? 'touch' : 'mode',
        label: screen === 'touchChoices' ? 'touch choice count' : 'mode selection',
      })
      return
    }

    if (screen === 'choices') {
      setMusicContext({
        screen: 'choices',
        mode,
        beat: activeRound?.beat || storyBeats[storyBeatIndex]?.key,
        prompt: activeRound?.prompt,
        themeId: storyState.theme?.id || activeRound?.theme,
        themeFamily: activeRound?.resolvedFamilyKey || storyState.theme?.resolvedFamilyKey || storyState.theme?.id,
        label: [
          activeRound?.left?.label,
          activeRound?.right?.label,
        ].filter(Boolean).join(' vs '),
        choiceLeft: activeRound?.left?.label,
        choiceRight: activeRound?.right?.label,
        tags: [
          ...(storyState.theme?.tags || []),
          ...(activeRound?.left?.tags || []),
          ...(activeRound?.right?.tags || []),
        ],
        shuffleStep: choiceShuffleStep,
        choiceSerial: `${storyBeatIndex}-${choiceShuffleStep}-${sessionKey}`,
      })
      return
    }

    if (screen === 'authoring') {
      const blueprint = authorState.storyPlan?.storyBlueprint || {}
      setMusicContext({
        screen: 'authoring',
        mode: authorState.finalMode || storyMode,
        themeId: storyState.theme?.id,
        themeFamily: storyState.theme?.resolvedFamilyKey || storyState.theme?.id,
        label: blueprint.theme || storyState.theme?.label || 'story author',
        sentence: blueprint.fun_goal || '',
        beat: 'authoring',
        pageIndex: 0,
      })
      return
    }

    if (screen === 'story') {
      setMusicContext({
        screen: 'story',
        mode: storyMode,
        themeId: storyState.theme?.id,
        themeFamily: storyState.theme?.resolvedFamilyKey || storyState.theme?.id,
        label: storyState.theme?.label,
        sentence: displayedStory?.[0]?.text,
        beat: displayedStory?.[0]?.beat || 'intro',
        pageIndex: 0,
      })
    }
  }, [
    activeRound?.beat,
    activeRound?.left?.id,
    activeRound?.right?.id,
    activeRound?.prompt,
    authorState.finalMode,
    authorState.storyPlan,
    choiceShuffleStep,
    displayedStory?.[0]?.beat,
    displayedStory?.[0]?.text,
    mode,
    screen,
    sessionKey,
    setMusicContext,
    storyBeatIndex,
    storyMode,
    storyState.theme,
  ])

  return (
    <EngagementProvider initialSettings={DEFAULT_ENGAGEMENT_SETTINGS}>
      <div
        className={`app${themeWorldKey ? ` app--world-active app--world-${themeWorldKey}` : ''}`}
        onPointerDown={backgroundMusic.startAfterGesture}
        onKeyDown={backgroundMusic.startAfterGesture}
      >
      <ThemeWorldBackdrop theme={storyState.theme} />
      <KeyboardSafetyLayer
        active={screen !== 'name'}
        enabled={screen !== 'name'}
        keyboardEffects={DEFAULT_ENGAGEMENT_SETTINGS.keyboardEffects}
        soundEnabled={backgroundMusic.soundEnabled}
      />
      {import.meta.env.DEV && validationWarnings.length > 0 && (
        <div
          style={{
            background: '#fff9db',
            border: '1px solid #f1c40f',
            borderRadius: 8,
            padding: '12px 16px',
            margin: 12,
            color: '#4d3e00',
            fontSize: '0.95rem',
            lineHeight: 1.4,
          }}
        >
          <strong>Theme diagnostics:</strong> {validationWarnings.length} issue(s) detected.
          <ul style={{ margin: '8px 0 0', paddingLeft: 20 }}>
            {validationWarnings.map((warning, index) => (
              <li key={index}>{warning}</li>
            ))}
          </ul>
        </div>
      )}

      {screen === 'name' && (
        <NameScreen
          onStart={handleStart}
          soundEnabled={backgroundMusic.soundEnabled}
          toggleSound={backgroundMusic.toggleSound}
        />
      )}
      {screen === 'mode' && (
        <ModeSelectScreen
          name={name || 'Student'}
          onSelectMode={handleModeSelect}
        />
      )}
      {screen === 'touchChoices' && (
        <TouchChoiceCountScreen
          selectedCount={touchChoiceCount}
          onSelectCount={handleTouchChoiceCount}
        />
      )}
      {screen !== 'name' && (
        <button
          type="button"
          className={`sound-toggle sound-toggle--floating${backgroundMusic.soundEnabled ? '' : ' sound-toggle--off'}`}
          aria-pressed={backgroundMusic.soundEnabled}
          aria-label={backgroundMusic.soundEnabled ? 'Turn sound off' : 'Turn sound on'}
          onPointerDown={(event) => event.stopPropagation()}
          onClick={backgroundMusic.toggleSound}
        >
          {backgroundMusic.soundEnabled ? 'Sound On' : 'Sound Off'}
        </button>
      )}
      {screen === 'choices' && (
        <ChoiceScreen
          key={sessionKey}
          name={name}
          prompt={pageData[0]?.prompt}
          data={pageData}
          index={0}
          storyProgress={{ current: storyBeatIndex + 1, total: storyBeats.length }}
          onSelect={handleChoice}
          onShuffle={handleShuffleChoices}
          mode={mode}
          setMode={handleModeSelect}
          touchChoiceCount={touchChoiceCount}
          themeChoice={storyState.theme}
          storyContext={{
            name,
            theme: storyState.theme,
            level3StoryState,
            level3ThemePlan,
            selectedHero: mode === 'level3_drag' ? level3StoryState.selectedHero : storyState.hero,
            selectedSetting: mode === 'level3_drag' ? level3StoryState.selectedSetting : storyState.setting,
            selectedGoal: mode === 'level3_drag' ? level3StoryState.selectedGoal : storyState.goal,
            selectedProblem: mode === 'level3_drag' ? level3StoryState.selectedProblem : storyState.problem,
            selectedHelper: mode === 'level3_drag' ? level3StoryState.selectedHelper : storyState.helper,
            selectedAttempt: mode === 'level3_drag' ? level3StoryState.selectedAttempt : storyState.attempt,
            selectedClimax: mode === 'level3_drag' ? level3StoryState.selectedClimax : storyState.climaxAction,
            selectedSolution: mode === 'level3_drag' ? level3StoryState.selectedSolution : storyState.solution,
            selectedEndingFeeling: mode === 'level3_drag' ? level3StoryState.selectedEndingFeeling : storyState.endingFeeling,
            endingFeeling: mode === 'level3_drag' ? level3StoryState.selectedEndingFeeling : storyState.endingFeeling,
          }}
          level3ThemePlan={level3ThemePlan}
          onLevel3Complete={handleLevel3BuilderComplete}
          soundEnabled={backgroundMusic.soundEnabled}
          engagementSettings={DEFAULT_ENGAGEMENT_SETTINGS}
        />
      )}
      {screen === 'authoring' && (
        <AuthorLoadingTheater
          status={authorState.status}
          storyPlan={authorState.storyPlan || {}}
          storyContext={{
            name,
            theme: storyState.theme,
          }}
          diagnostics={authorState.diagnostics}
          error={authorState.error}
          onRetry={retryAuthorGeneration}
          onRestart={restartStoryFlow}
        />
      )}
      {screen === 'story' && (
        <Suspense fallback={<div className="app-loading">Loading story playback...</div>}>
          <StoryScreen
            story={displayedStory}
            storyPrompt={displayedStory.storyPrompt}
            storyMode={storyMode}
            themeAnimation={getAnimationForTheme(storyState.theme?.id)}
            storyContext={{
              name,
              theme: storyState.theme,
              level3StoryState,
              twoChoiceStoryState: storyState,
              storyPlan: displayedStory?.find((line) => line?.storyPlan)?.storyPlan || level3StoryState.storyPlan,
              selectedHero: storyMode === 'level3_drag' ? level3StoryState.selectedHero : storyState.hero,
              selectedSetting: storyMode === 'level3_drag' ? level3StoryState.selectedSetting : storyState.setting,
              selectedGoal: storyMode === 'level3_drag' ? level3StoryState.selectedGoal : storyState.goal,
              selectedProblem: storyMode === 'level3_drag' ? level3StoryState.selectedProblem : storyState.problem,
              selectedHelper: storyMode === 'level3_drag' ? level3StoryState.selectedHelper : storyState.helper,
              selectedAttempt: storyMode === 'level3_drag' ? level3StoryState.selectedAttempt : storyState.attempt,
              selectedClimax: storyMode === 'level3_drag' ? level3StoryState.selectedClimax : storyState.climaxAction,
              selectedSolution: storyMode === 'level3_drag' ? level3StoryState.selectedSolution : storyState.solution,
              selectedEndingFeeling: storyMode === 'level3_drag' ? level3StoryState.selectedEndingFeeling : storyState.endingFeeling,
              endingFeeling: storyMode === 'level3_drag' ? level3StoryState.selectedEndingFeeling : storyState.endingFeeling,
              themeAnimation: getAnimationForTheme(storyState.theme?.id),
            }}
            soundEnabled={backgroundMusic.soundEnabled}
            onSceneMusicChange={setMusicContext}
            restart={restartStoryFlow}
          />
        </Suspense>
      )}
      </div>
    </EngagementProvider>
  )
}

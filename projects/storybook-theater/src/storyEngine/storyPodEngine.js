import { defaultSettingForTheme } from './defaultThemeFrames.js'
import { buildThemePackFromLibrary, getThemeLibraryObjects, hasThemeContent } from './themeContentLibrary.js'
import { objectKeyFromLabel } from './objectNormalizer.js'
import { repairLocation } from './locationRules.js'
import { resolveThemeIdentity } from './themeIdentity.js'
import { buildSpriteRigPack } from './spriteRigPack.js'
import { getExactThemeStoryTree } from './exactThemeStoryTrees.js'

export const STORY_POD_ENGINE_VERSION = 1
export const PROCEDURAL_STORY_SCAFFOLDING_ENABLED = false

export const STORY_POD_BEATS = new Set([
  'problem',
  'helper',
  'attempt',
  'climaxAction',
  'solution',
  'endingFeeling',
])

const FAMILY_ORDER = [
  'sleepy',
  'floating',
  'lights',
  'crowded',
  'sound',
  'mixed',
]

const ACTION_FAMILIES = [
  'clean',
  'movement',
  'build',
  'sound',
  'art',
  'care',
  'light',
  'sorting',
  'guiding',
  'calm',
]

const ENDING_TONES = [
  { id: 'cozy-cheer', label: 'Cozy Cheer', feeling: 'happy', resultWord: 'cozy' },
  { id: 'big-wave', label: 'Big Wave', feeling: 'excited', resultWord: 'bright' },
  { id: 'silly-dance', label: 'Silly Dance', feeling: 'silly', resultWord: 'bouncy' },
  { id: 'soft-clap', label: 'Soft Clap', feeling: 'proud', resultWord: 'gentle' },
  { id: 'hero-smile', label: 'Hero Smile', feeling: 'proud', resultWord: 'ready' },
  { id: 'happy-cheer', label: 'Happy Cheer', feeling: 'happy', resultWord: 'cheerful' },
]

const GENERIC_BAD_WORDS = /\b(?:missing|lost|clue|key|map|search everywhere|trail guide|path was blocked|needed the path|object|thing|bright sign|sparkle sign|helper sign|story sign|world sign|land sign|theme sign)\b/i
const BAD_GOAL_WORDS = /\b(?:need|get|find|fix|path|way)\b/i
const BAD_GENERIC_HELP_GOAL = /\bhelp\s+(?:a|the)?\s*(?:friend|neighbor|group|crew|people|everyone|engineer|partner|class|team)\b/i
const BAD_SIGN_GOAL = /\b(?:tap|paint|fix|build|pull|move|open|start|decorate|finish|turn|tighten)\s+(?:the\s+)?[a-z0-9 -]*\bsign\b/i

function clean(value = '') {
  return String(value || '').replace(/\s+/g, ' ').trim()
}

function lower(value = '') {
  return clean(value).toLowerCase()
}

function stripArticle(value = '') {
  return clean(value).replace(/^(?:a|an|the)\s+/i, '')
}

function sentenceEnd(value = '') {
  const text = clean(value).replace(/[.!?]+$/g, '')
  return text ? `${text}.` : ''
}

function slugify(value = '') {
  return lower(value).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'story'
}

function titleCase(value = '') {
  return clean(value).replace(/\b[a-z]/g, (letter) => letter.toUpperCase())
}

function choiceLabel(value) {
  if (!value) return ''
  if (typeof value === 'string') return clean(value)
  return clean(value.label || value.storyLabel || value.fullLabel || value.actionLabel || value.text || value.name || '')
}

function choiceMeaning(value) {
  if (!value) return ''
  if (typeof value === 'string') return clean(value)
  return clean(value.fullStoryLabel || value.storyMeaning || value.funGoal || value.settingLabel || value.fullLabel || value.storyLabel || value.label || value.text || value.name || '')
}

function themeIdFromState(state = {}) {
  return state.theme?.id || state.selectedTheme?.id || state.themeId || 'space'
}

function themeLabelFromState(state = {}, identity = {}) {
  return clean(state.theme?.label || state.selectedTheme?.label || identity.themeName || identity.themeId || 'Story')
}

function labelList(options = []) {
  return (Array.isArray(options) ? options : [])
    .map((option) => choiceLabel(option))
    .filter(Boolean)
}

function uniqueList(values = []) {
  const seen = new Set()
  const output = []
  values.forEach((value) => {
    const text = clean(value)
    const key = lower(text)
    if (!text || seen.has(key)) return
    seen.add(key)
    output.push(text)
  })
  return output
}

function themeBaseName(identity = {}, state = {}) {
  const label = themeLabelFromState(state, identity)
    .replace(/\b(?:world|land|town|city|adventure|trip)\b/gi, '')
    .trim()
  return lower(label || identity.themeId || 'story') || 'story'
}

function pluralize(value = '') {
  const text = stripArticle(value)
  if (!text) return 'story pieces'
  if (/\b(?:lights|rocks|blocks|buttons|stars|shells|snacks|cookies|pebbles|pieces|stickers|balls|crystals|colors|toppings|blankets|cones|cables|stands|cards|notes)\b/i.test(text)) return text
  if (/[aeiou]y$/i.test(text)) return `${text}s`
  if (/y$/i.test(text)) return text.replace(/y$/i, 'ies')
  if (/(?:s|x|z|ch|sh)$/i.test(text)) return `${text}es`
  if (/f$/i.test(text)) return text.replace(/f$/i, 'ves')
  if (/s$/i.test(text)) return text
  return `${text}s`
}

function blockedGeneratedObject(value = '') {
  return /\b(?:sign|key|map|clue|path|trail marker|lost-and-found|lost and found)\b/i.test(value)
}

function genericMobilityObject(value = '') {
  return /\b(?:wagon|wheel|cart|wheels)\b/i.test(value)
}

function supplementalSoundObjectForTheme(themeId = '', baseName = 'story', identity = {}, state = {}) {
  const text = `${themeId} ${identity.themeFamily || ''} ${identity.subThemeId || ''} ${identity.themeName || ''} ${themeLabelFromState(state, identity)} ${baseName}`.toLowerCase()
  const base = lower(baseName) || 'theme'
  if (/\b(ocean|sea|underwater|undersea|reef|boat|pirate|mermaid|island|beach|shell)\b/.test(text)) return `${base} shell bell`
  if (/\b(space|moon|star|rocket|planet|alien|astronaut)\b/.test(text)) return `${base} signal beeper`
  if (/\b(lava|volcano|magma)\b/.test(text)) return 'steam whistle'
  if (/\b(desert|sand|camel)\b/.test(text)) return 'camel bell'
  if (/\b(forest|jungle|tree|woods|garden|park|nature|bug|bird|farm|zoo|animal|pet)\b/.test(text)) return `${base} leaf bell`
  if (/\b(train|station|rail|car|road|airplane|airport|boat)\b/.test(text)) return `${base} travel whistle`
  if (/\b(castle|royal|knight|dragon)\b/.test(text)) return `${base} castle drum`
  if (/\b(magic|fairy|rainbow|wizard|dream)\b/.test(text)) return `${base} tiny bells`
  if (/\b(music|band|dance|stage|song|rock)\b/.test(text)) return `${base} beat drum`
  if (/\b(dinosaur|dino|fossil)\b/.test(text)) return `${base} dino drum`
  if (/\b(villain|superhero|lair|hero)\b/.test(text)) return `${base} lair buzzer`
  if (/\b(toy|play|store)\b/.test(text)) return `${base} toy bell`
  if (/\b(night|shadow|puppet)\b/.test(text)) return `${base} shadow chime`
  if (/\b(day|sun|sunshine)\b/.test(text)) return `${base} sunshine bell`
  if (/\b(mountain|climb|camp|hike|summit|explorer)\b/.test(text)) return `${base} echo bell`
  if (/\b(cave|crystal)\b/.test(text)) return `${base} crystal chime`
  if (/\b(time|clock)\b/.test(text)) return `${base} clock chime`
  if (/\b(treasure|gem|jewel)\b/.test(text)) return `${base} treasure bell`
  if (/\b(village|cozy)\b/.test(text)) return `${base} village bell`
  if (/\b(arcade|video game|videogame)\b/.test(text)) return `${base} beep pad`
  if (/\b(sport|soccer|basketball|baseball|game)\b/.test(text)) return `${base} coach whistle`
  if (/\b(food|pizza|candy|ice cream|icecream|snack|birthday|party|holiday|christmas|easter|halloween)\b/.test(text)) return `${base} party bell`
  if (/\b(robot|future|cyber|factory|city|construction|lab|science|police|fire|hospital|rescue)\b/.test(text)) return `${base} signal bell`
  if (/\b(school|classroom|library|museum)\b/.test(text)) return `${base} rhyme bell`
  if (/\b(weather|rain|snow|sun|cloud|sky)\b/.test(text)) return `${base} weather bell`
  throw new Error(`Theme "${themeId}" needs a concrete sound object; add one instead of using a generic sound fallback.`)
}

function pickThemeObject(objects = [], classes = [], role = 'story object', used = new Set(), supplemental = '') {
  const usableObjects = objects.filter((object) => !blockedGeneratedObject(object.n || ''))
  const avoidMobility = /\b(?:bouncy|crowded|mixed-up)\b/i.test(role)
  const preferredObjects = avoidMobility
    ? usableObjects.filter((object) => !genericMobilityObject(object.n || ''))
    : usableObjects
  const exactNameMatch = (role === 'sound')
    ? usableObjects.find((object) => /\b(?:bell|whistle|drum|speaker|microphone|horn|radio|song|music|tambourine|keyboard|guitar|piano|shaker|chime|siren|signal|button)\b/i.test(object.n || '') && !used.has(lower(object.n || '')))
    : null
  const preferredClassMatch = classes
    .map((cls) => preferredObjects.find((object) => object.cls === cls && !used.has(lower(object.n || ''))))
    .find(Boolean)
  const classMatch = preferredClassMatch || classes
    .map((cls) => usableObjects.find((object) => object.cls === cls && !used.has(lower(object.n || ''))))
    .find(Boolean)
  const match = role === 'sound' ? exactNameMatch : (exactNameMatch || classMatch)
  if (!match && supplemental) {
    const value = clean(supplemental)
    if (!value || blockedGeneratedObject(value)) throw new Error(`Invalid supplemental ${role} for this theme: ${value}`)
    used.add(lower(value))
    return value
  }
  const anyMatch = preferredObjects.find((object) => !used.has(lower(object.n || '')))
    || usableObjects.find((object) => !used.has(lower(object.n || '')))
  if (!match && !anyMatch) throw new Error(`Missing exact theme object for ${role}. Add theme-specific content instead of using a generated fallback.`)
  const resolved = match || anyMatch
  const value = clean(resolved.n)
  used.add(lower(value))
  return value
}

function generatedThemeObjects(themeId = '', baseName = 'story', identity = {}, state = {}) {
  const objects = getThemeLibraryObjects(themeId) || []
  if (!objects.length) throw new Error(`Missing object pool for theme "${themeId}".`)
  const used = new Set()
  const sleepy = pickThemeObject(objects, ['ANIMAL', 'TOY', 'SOFT', 'FOOD', 'PLANT', 'WEARABLE', 'HARD', 'CONTAINER'], 'sleepy problem object', used)
  const soft = pickThemeObject(objects, ['BANNER', 'PAPER', 'CLOTH', 'WEARABLE', 'SOFT', 'TOY', 'PLANT'], 'floating problem object', used)
  const light = pickThemeObject(objects, ['LIGHT', 'ELECTRIC', 'FRAGILE', 'TOOL'], 'light problem object', used)
  const crowded = pickThemeObject(objects, ['CONTAINER', 'TOY', 'HARD', 'STRUCTURE', 'SOFT', 'FOOD', 'GAME'], 'crowded problem object', used)
  const music = pickThemeObject(objects, ['MUSIC', 'ELECTRIC', 'TOOL', 'GAME'], 'sound', used, supplementalSoundObjectForTheme(themeId, baseName, identity, state))
  const mixed = pickThemeObject(objects, ['FOOD', 'TREASURE', 'PLANT', 'GAME', 'PROP', 'HARD', 'CONTAINER', 'PAPER', 'TOOL'], 'mixed-up problem object', used)
  return {
    sleepy: pluralize(sleepy),
    floating: soft,
    lights: light,
    crowded: pluralize(crowded),
    sound: music,
    mixed: pluralize(mixed),
  }
}

function settingFromThemeObject(object = {}) {
  const label = stripArticle(object.n || '')
  if (!label) return ''
  if (object.cls === 'MUSIC') return `${label} rug`
  if (['LIGHT', 'ELECTRIC'].includes(object.cls)) return `${label} station`
  if (['FOOD', 'SOFTFOOD', 'DRYFOOD', 'CONTAINER'].includes(object.cls)) return `${label} table`
  if (['PLANT', 'ANIMAL'].includes(object.cls)) return `${label} garden`
  if (['GAME', 'TOY'].includes(object.cls)) return `${label} mat`
  if (['VEHICLE', 'BAGGAGE'].includes(object.cls)) return `${label} stop`
  if (['PAPER', 'TICKET'].includes(object.cls)) return `${label} board`
  if (['BANNER', 'CLOTH', 'WEARABLE', 'COSTUME'].includes(object.cls)) return `${label} rack`
  if (['TOOL', 'HARD', 'TREASURE', 'FRAGILE'].includes(object.cls)) return `${label} tray`
  return `${label} spot`
}

function generatedThemeSettings(settings = [], themeId = '') {
  const objects = getThemeLibraryObjects(themeId) || []
  const derived = objects
    .filter((object) => !blockedGeneratedObject(object.n || ''))
    .map(settingFromThemeObject)
  const output = uniqueList([
    ...settings,
    ...derived,
  ]).filter((setting) => !/\bstory\s+(?:place|room|table|spot)\b/i.test(setting)).slice(0, 6)
  if (output.length < 6) throw new Error(`Theme "${themeId}" needs six exact settings; found ${output.length}.`)
  return output
}

function goalFromThemeObject(object = {}) {
  const label = stripArticle(object.n || '')
  if (!label) return ''
  if (object.cls === 'MUSIC') return /\b(?:drum|bell|whistle|tambourine|keyboard|guitar|piano)\b/i.test(label) ? `play the ${label}` : `start the ${label} sound`
  if (['LIGHT', 'ELECTRIC'].includes(object.cls)) return `make the ${label} glow`
  if (['FOOD', 'SOFTFOOD', 'DRYFOOD'].includes(object.cls)) return `share the ${label}`
  if (object.cls === 'LIQUID') return `fill the ${label}`
  if (['CONTAINER', 'BAGGAGE'].includes(object.cls)) return `pack the ${label}`
  if (['PLANT'].includes(object.cls)) return `care for the ${label}`
  if (['ANIMAL'].includes(object.cls)) return `feed the ${label}`
  if (['GAME', 'TOY'].includes(object.cls)) return `play with the ${label}`
  if (['BANNER', 'CLOTH'].includes(object.cls)) return `wave the ${label}`
  if (['WEARABLE', 'COSTUME'].includes(object.cls)) return `wear the ${label}`
  if (['PAPER', 'TICKET'].includes(object.cls)) return `sort the ${label}`
  if (['TREASURE', 'FRAGILE'].includes(object.cls)) return `show the ${label}`
  if (['TOOL'].includes(object.cls)) return `use the ${label}`
  if (['PASSAGE'].includes(object.cls)) return `open the ${label}`
  if (['STRUCTURE'].includes(object.cls)) return `build by the ${label}`
  if (['HARD'].includes(object.cls)) return /\b(?:crown|helmet|hat|cape|boots?|goggles|mask)\b/i.test(label) ? `wear the ${label}` : `show the ${label}`
  return `use the ${label}`
}

function generatedThemeGoals(goals = [], themeId = '') {
  const objects = getThemeLibraryObjects(themeId) || []
  const derived = objects
    .filter((object) => !blockedGeneratedObject(object.n || ''))
    .map(goalFromThemeObject)
  const output = uniqueList([
    ...goals,
    ...derived,
  ].filter((goal) => goal && !GENERIC_BAD_WORDS.test(goal) && !BAD_GOAL_WORDS.test(goal) && !BAD_GENERIC_HELP_GOAL.test(goal) && !BAD_SIGN_GOAL.test(goal) && !/\bstory\b/i.test(goal))).slice(0, 6)
  if (output.length < 6) throw new Error(`Theme "${themeId}" needs six exact goals; found ${output.length}.`)
  return output
}

const EXACT_HELPER_FILLERS = {
  city: ['Crosswalk Captain', 'Park Planner', 'Streetlight Keeper', 'Subway Greeter', 'Garden Cart Driver', 'Snack Cart Cook'],
  cityStreet: ['Crosswalk Captain', 'Traffic Light Keeper', 'Cone Captain', 'Sidewalk Sweeper', 'Streetlight Keeper', 'Park Planner'],
  spaceBattle: ['Shield Mechanic', 'Signal Captain', 'Starship Navigator', 'Rescue Pilot', 'Beacon Builder', 'Planet Scout'],
  music: ['Beat Keeper', 'Sound Mixer', 'Stage Manager', 'Song Leader', 'Drum Coach', 'Dance Captain'],
  band: ['Band Leader', 'Drum Coach', 'Guitar Tuner', 'Stage Manager', 'Song Leader', 'Beat Keeper'],
  dance: ['Dance Coach', 'Beat Keeper', 'Stage Manager', 'Ribbon Dancer', 'Warmup Leader', 'Spotlight Keeper'],
  volcano: ['Geologist', 'Rock Collector', 'Lava Lookout', 'Steam Coach', 'Glow Keeper', 'Safety Builder'],
  lavaLand: ['Geologist', 'Rock Collector', 'Lava Lookout', 'Steam Coach', 'Glow Keeper', 'Safety Builder'],
}

const BROAD_HELPER_FILLERS = {
  space: ['Astronaut', 'Moon Mechanic', 'Star Painter', 'Rocket Pilot', 'Planet Scout', 'Glow Keeper'],
  ocean: ['Dolphin Drummer', 'Shell Builder', 'Bubble Painter', 'Reef Ranger', 'Sea Turtle', 'Coral Keeper'],
  train: ['Train Mechanic', 'Signal Captain', 'Station Builder', 'Ticket Taker', 'Caboose Cook', 'Rail Painter'],
  nature: ['Garden Keeper', 'Leaf Builder', 'Bird Watcher', 'Flower Painter', 'Bug Buddy', 'Seed Sorter'],
  castle: ['Crown Builder', 'Banner Painter', 'Dragon Friend', 'Tower Cook', 'Royal Gardener', 'Gate Keeper'],
  magic: ['Fairy Gardener', 'Sparkle Painter', 'Potion Stirrer', 'Mushroom Builder', 'Rainbow Keeper', 'Wand Maker'],
  music: ['Beat Keeper', 'Sound Mixer', 'Stage Manager', 'Song Leader', 'Drum Coach', 'Dance Captain'],
  sports: ['Coach', 'Referee', 'Team Captain', 'Score Keeper', 'Practice Partner', 'Cheer Leader'],
  party: ['Party Planner', 'Balloon Maker', 'Cake Baker', 'Game Host', 'Snack Maker', 'Ribbon Painter'],
  future: ['Robot Engineer', 'Hover Mechanic', 'Button Tester', 'Gadget Builder', 'City Inventor', 'Light Fixer'],
  school: ['Block Builder', 'Book Reader', 'Art Teacher', 'Puzzle Maker', 'Page Painter', 'Rhyme Leader'],
  travel: ['Wheel Mechanic', 'Weather Watcher', 'Runway Painter', 'Boat Captain', 'Travel Cook', 'Ticket Taker'],
  rescue: ['Safety Captain', 'Bandage Builder', 'Fire Truck Driver', 'Kindness Coach', 'Blanket Roller', 'Radio Caller'],
  volcano: ['Geologist', 'Rock Collector', 'Lava Lookout', 'Steam Coach', 'Glow Keeper', 'Safety Builder'],
  adventure: ['Page Painter', 'Block Builder', 'Paint Maker', 'Snack Cook', 'Light Keeper', 'Game Leader'],
}

function helperFillersForTheme(baseName = 'story', identity = {}, state = {}) {
  const themeId = identity.themeId || themeIdFromState(state)
  const subThemeId = identity.subThemeId || ''
  const exact = EXACT_HELPER_FILLERS[themeId] || EXACT_HELPER_FILLERS[subThemeId] || EXACT_HELPER_FILLERS[baseName]
  if (exact?.length) return exact
  const broad = BROAD_HELPER_FILLERS[broadThemeKey(identity, state)]
  if (broad?.length) return broad
  const title = titleCase(baseName)
  return [`${title} Painter`, `${title} Maker`, `${title} Keeper`, `${title} Cook`, `${title} Coach`, `${title} Sorter`]
}

function generatedThemeHelpers(helpers = [], baseName = 'story', identity = {}, state = {}) {
  const title = titleCase(baseName)
  const fillerHelpers = helperFillersForTheme(baseName, identity, state)
  return uniqueList([
    ...helpers,
    ...fillerHelpers,
    `${title} Maker`,
    `${title} Keeper`,
    `${title} Coach`,
  ].filter((helper) => helper && !/\b(?:helper|buddy|friend|trail guide|story guide)\b/i.test(helper))).slice(0, 6)
}

function exactThemeProfileFor(state = {}, identity = {}) {
  const themeId = themeIdFromState(state)
  if (!themeId || !hasThemeContent(themeId)) return null
  const pack = buildThemePackFromLibrary({ id: themeId, label: themeLabelFromState(state, identity) })
  if (!pack) return null
  const baseName = themeBaseName(identity, state)
  const objects = generatedThemeObjects(themeId, baseName, identity, state)
  return {
    key: themeId,
    exactThemeId: themeId,
    source: 'theme-content-library',
    flavor: uniqueList([baseName, ...(THEME_PROFILES[broadThemeKey(identity, state)]?.flavor || [])]).slice(0, 4),
    settings: generatedThemeSettings(labelList(pack.beats?.setting), themeId),
    goals: generatedThemeGoals(labelList(pack.beats?.goal), themeId),
    helpers: generatedThemeHelpers(labelList(pack.beats?.helper), baseName, identity, state),
    objects,
  }
}

function broadThemeKey(identity = {}, state = {}) {
  const id = lower(identity.themeId || themeIdFromState(state))
  const family = lower(identity.themeFamily || identity.family || '')
  const label = lower(themeLabelFromState(state, identity))
  const text = `${id} ${family} ${label}`
  if (/\b(space|alien|moon|star|rocket|planet)\b/.test(text)) return 'space'
  if (/\b(ocean|sea|underwater|reef|boat|pirate)\b/.test(text)) return 'ocean'
  if (/\b(train|station|rail)\b/.test(text)) return 'train'
  if (/\b(farm|garden|park|forest|jungle|nature|bug|bird|pet|zoo|animal|island|mountain)\b/.test(text)) return 'nature'
  if (/\b(castle|knight|dragon|kingdom)\b/.test(text)) return 'castle'
  if (/\b(magic|fairy|wizard|dream|rainbow)\b/.test(text)) return 'magic'
  if (/\b(music|band|dance)\b/.test(text)) return 'music'
  if (/\b(sport|soccer|basketball|baseball|game|arcade|video)\b/.test(text)) return 'sports'
  if (/\b(food|pizza|candy|ice cream|icecream|snack|birthday|party|holiday|christmas|easter|halloween)\b/.test(text)) return 'party'
  if (/\b(robot|future|cyber|factory|city|construction|lab|science)\b/.test(text)) return 'future'
  if (/\b(school|classroom|library|museum)\b/.test(text)) return 'school'
  if (/\b(weather|rain|snow|sun|cloud|sky|airplane|airport|car|road)\b/.test(text)) return 'travel'
  if (/\b(rescue|hospital|fire|police|safety)\b/.test(text)) return 'rescue'
  if (/\b(lava|volcano|magma)\b/.test(text)) return 'volcano'
  return 'adventure'
}

const THEME_PROFILES = {
  space: {
    flavor: ['floaty', 'glowing', 'bouncy', 'starry'],
    settings: ['moon road', 'star garden', 'rocket ramp', 'alien picnic spot', 'glow crater', 'planet playground'],
    goals: ['lead the moon parade', 'drive the rover to the picnic', 'plant a star garden', 'paint the rocket stage', 'share moon snacks', 'start the space show'],
    helpers: ['Rover Mechanic', 'Moon Builder', 'Star Scout', 'Bubble Helper', 'Planet Friend', 'Space Teacher'],
    objects: {
      bouncy: 'moon balls',
      floating: 'moon flag',
      lights: 'star lights',
      crowded: 'sleepy moon rocks',
      sound: 'space drums',
      mixed: 'star stickers',
    },
  },
  ocean: {
    flavor: ['bubbly', 'colorful', 'swirly', 'friendly'],
    settings: ['reef stage', 'shell path', 'bubble cave', 'sea castle room', 'tide pool', 'coral playground'],
    goals: ['start the reef concert', 'lead the shell parade', 'open the sea art show', 'share a bubble picnic', 'build a coral tower', 'help the fish dance'],
    helpers: ['Dolphin Drummer', 'Shell Builder', 'Bubble Painter', 'Reef Teacher', 'Sea Turtle Helper', 'Coral Friend'],
    objects: {
      bouncy: 'bubble balls',
      floating: 'bubble flag',
      lights: 'jelly lights',
      crowded: 'rolling shells',
      sound: 'reef drums',
      mixed: 'rainbow shells',
    },
  },
  train: {
    flavor: ['tooty', 'rolling', 'bright', 'cheerful'],
    settings: ['train station', 'ticket platform', 'roundhouse', 'tiny tunnel', 'rail yard', 'snack car'],
    goals: ['start the train parade', 'bring snacks to the caboose', 'decorate the station flags', 'load the party train', 'ring the welcome bell', 'drive to the story stop'],
    helpers: ['Train Mechanic', 'Signal Helper', 'Station Builder', 'Ticket Friend', 'Caboose Cook', 'Rail Painter'],
    objects: {
      bouncy: 'snack boxes',
      floating: 'station flag',
      lights: 'signal lights',
      crowded: 'toy suitcases',
      sound: 'welcome bell',
      mixed: 'ticket stickers',
    },
  },
  nature: {
    flavor: ['leafy', 'sunny', 'gentle', 'wiggly'],
    settings: ['garden path', 'forest clearing', 'sunny barn', 'bug meadow', 'leafy hill', 'flower table'],
    goals: ['plant a flower parade', 'build a cozy nest', 'paint leaf flags', 'share garden snacks', 'start the meadow music', 'make a tiny nature show'],
    helpers: ['Garden Helper', 'Leaf Builder', 'Bird Friend', 'Flower Painter', 'Bug Buddy', 'Farm Teacher'],
    objects: {
      bouncy: 'seed balls',
      floating: 'leaf flag',
      lights: 'firefly lights',
      crowded: 'sleepy seed sacks',
      sound: 'meadow drum',
      mixed: 'flower petals',
    },
  },
  castle: {
    flavor: ['royal', 'cozy', 'silly', 'brave'],
    settings: ['castle yard', 'crown room', 'royal kitchen', 'dragon garden', 'tower stage', 'gate courtyard'],
    goals: ['lead the crown parade', 'decorate the royal table', 'paint the dragon banner', 'build a pillow castle', 'start the tower music', 'share castle cupcakes'],
    helpers: ['Crown Builder', 'Banner Painter', 'Dragon Friend', 'Tower Cook', 'Royal Helper', 'Gate Keeper'],
    objects: {
      bouncy: 'pillow crowns',
      floating: 'royal banner',
      lights: 'crown lights',
      crowded: 'pillow towers',
      sound: 'castle drum',
      mixed: 'crown jewels',
    },
  },
  magic: {
    flavor: ['sparkly', 'tiny', 'soft', 'twinkly'],
    settings: ['magic garden', 'fairy stage', 'wizard table', 'sparkle bridge', 'rainbow room', 'dream meadow'],
    goals: ['start the sparkle show', 'paint rainbow stars', 'lead the fairy parade', 'share tiny cupcakes', 'grow a glow flower', 'build a cloud nest'],
    helpers: ['Fairy Painter', 'Sparkle Builder', 'Wizard Helper', 'Rainbow Friend', 'Tiny Cook', 'Glow Teacher'],
    objects: {
      bouncy: 'cloud puffs',
      floating: 'rainbow flag',
      lights: 'fairy lights',
      crowded: 'cloud pillows',
      sound: 'tiny bells',
      mixed: 'magic dots',
    },
  },
  music: {
    flavor: ['rhythmic', 'bright', 'bouncy', 'cheerful'],
    settings: ['music stage', 'dance floor', 'band room', 'drum rug', 'song circle', 'spotlight spot'],
    goals: ['start the music show', 'lead the dance parade', 'play the welcome beat', 'set the stage lights', 'share the band bows', 'make a gentle rhythm'],
    helpers: ['Drum Teacher', 'Stage Helper', 'Dance Friend', 'Bell Player', 'Beat Builder', 'Song Leader'],
    objects: {
      bouncy: 'music balls',
      floating: 'music flag',
      lights: 'stage lights',
      crowded: 'tippy music stands',
      sound: 'quiet drum',
      mixed: 'music notes',
    },
  },
  sports: {
    flavor: ['bouncy', 'teamy', 'bright', 'active'],
    settings: ['sports field', 'basketball court', 'goal mat', 'team bench', 'game rug', 'cheer line'],
    goals: ['start the team game', 'roll the ball parade', 'build the score tower', 'paint the team flag', 'share the snack break', 'lead the warmup dance'],
    helpers: ['Team Coach', 'Ball Helper', 'Score Builder', 'Flag Painter', 'Snack Friend', 'Cheer Leader'],
    objects: {
      bouncy: 'team balls',
      floating: 'team flag',
      lights: 'score lights',
      crowded: 'rolling balls',
      sound: 'cheer drum',
      mixed: 'team stickers',
    },
  },
  party: {
    flavor: ['sweet', 'colorful', 'cozy', 'cheerful'],
    settings: ['party table', 'birthday stage', 'snack room', 'candy road', 'holiday market', 'cupcake corner'],
    goals: ['start the birthday parade', 'share the cupcake picnic', 'open the snack show', 'hang the party ribbons', 'lead the balloon dance', 'make the candy train'],
    helpers: ['Cake Helper', 'Balloon Builder', 'Snack Friend', 'Party Painter', 'Candle Helper', 'Table Teacher'],
    objects: {
      bouncy: 'cupcake balls',
      floating: 'party balloon',
      lights: 'candle lights',
      crowded: 'busy cupcakes',
      sound: 'party drum',
      mixed: 'candy colors',
    },
  },
  future: {
    flavor: ['blinky', 'inventive', 'friendly', 'bright'],
    settings: ['robot lab', 'future city', 'glow garage', 'snack printer cafe', 'button room', 'friendly factory'],
    goals: ['start the robot parade', 'open the snack printer cafe', 'light the glow path', 'build a friendly gadget', 'lead the button dance', 'share robot cookies'],
    helpers: ['Robot Mechanic', 'Glow Builder', 'Button Friend', 'Snack Printer', 'Glow Street Friend', 'Gadget Teacher'],
    objects: {
      bouncy: 'helper bots',
      floating: 'glow flag',
      lights: 'button lights',
      crowded: 'tiny helper bots',
      sound: 'beep drum',
      mixed: 'glow buttons',
    },
  },
  school: {
    flavor: ['cozy', 'curious', 'colorful', 'kind'],
    settings: ['class rug', 'book corner', 'art table', 'library room', 'puzzle shelf', 'story circle'],
    goals: ['build a tall block tower', 'start the story show', 'paint the class banner', 'share the book parade', 'make a puzzle garden', 'lead the rhyme game'],
    helpers: ['Block Builder', 'Book Helper', 'Art Teacher', 'Puzzle Friend', 'Class Buddy', 'Page Painter'],
    objects: {
      bouncy: 'teddy bears',
      floating: 'class banner',
      lights: 'story lights',
      crowded: 'sleepy teddy bears',
      sound: 'rhyme drum',
      mixed: 'puzzle pieces',
    },
  },
  travel: {
    flavor: ['rolling', 'breezy', 'bright', 'friendly'],
    settings: ['sky station', 'cloud road', 'sunny runway', 'car wash corner', 'boat dock', 'weather porch'],
    goals: ['start the cloud parade', 'drive to the sunny picnic', 'pack the picnic basket', 'share weather snacks', 'lead the breezy dance', 'roll the little suitcase train'],
    helpers: ['Cloud Helper', 'Wheel Builder', 'Weather Friend', 'Runway Painter', 'Boat Buddy', 'Travel Teacher'],
    objects: {
      bouncy: 'cloud puffs',
      floating: 'cloud flag',
      lights: 'runway lights',
      crowded: 'puffy clouds',
      sound: 'weather bell',
      mixed: 'rainbow tickets',
    },
  },
  rescue: {
    flavor: ['helpful', 'safe', 'bright', 'kind'],
    settings: ['rescue base', 'safety station', 'first aid room', 'fire truck bay', 'helper garage', 'kindness corner'],
    goals: ['start the helper parade', 'bring bandages to the table', 'roll the helper cart', 'share cozy blankets', 'lead the kindness game', 'build the helper tower'],
    helpers: ['Safety Helper', 'Bandage Builder', 'Fire Truck Friend', 'Kindness Teacher', 'Blanket Buddy', 'Sign Painter'],
    objects: {
      bouncy: 'blanket rolls',
      floating: 'safety flag',
      lights: 'helper lights',
      crowded: 'soft blankets',
      sound: 'gentle bell',
      mixed: 'bandage colors',
    },
  },
  adventure: {
    flavor: ['bright', 'playful', 'kind', 'silly'],
    settings: ['story room', 'play rug', 'happy stage', 'color corner', 'snack table', 'building spot'],
    goals: ['start the story parade', 'build a tall toy tower', 'paint the story banner', 'share a tiny picnic', 'lead the dance game', 'make the room glow'],
    helpers: ['Page Painter', 'Build Buddy', 'Paint Friend', 'Snack Maker', 'Light Teacher', 'Game Friend'],
    objects: {
      bouncy: 'toy balls',
      floating: 'happy flag',
      lights: 'glow lights',
      crowded: 'sleepy teddy bears',
      sound: 'play drum',
      mixed: 'color blocks',
    },
  },
  volcano: {
    flavor: ['warm', 'rocky', 'glowing', 'bouncy'],
    settings: ['lava land', 'volcano edge', 'rocky base', 'glow-stone field', 'steam bridge', 'crystal cave'],
    goals: ['start the rock parade', 'build a stone tower', 'roll the rock cart', 'share warm picnic snacks', 'lead the steam dance', 'start the glow-rock show'],
    helpers: ['Lava Builder', 'Rock Helper', 'Glow Keeper', 'Safety Buddy', 'Stone Friend', 'Steam Teacher'],
    objects: {
      bouncy: 'lava pebbles',
      floating: 'steam flag',
      lights: 'glow rocks',
      crowded: 'sleepy stones',
      sound: 'stone drum',
      mixed: 'lava pebbles',
    },
  },
}

function profileFor(state = {}, identity = resolveThemeIdentity(state.theme || {})) {
  const exact = exactThemeProfileFor(state, identity)
  if (exact) return exact
  const themeId = identity.themeId || themeIdFromState(state)
  throw new Error(`Missing exact story pod content for theme "${themeId}". Add theme-specific objects, goals, settings, and helpers instead of using a fallback profile.`)
}

function safeGoalFromState(state = {}, profile, index = 0) {
  const raw = choiceLabel(state.goal || state.selectedGoal)
  const fallback = profile.goals[index % profile.goals.length]
  const cleaned = raw
    .replace(/^(?:to\s+)?/i, '')
    .replace(/^(?:wants?|wanted|needs?|needed)\s+to\s+/i, '')
    .replace(/^[^a-z0-9]+/i, '')
  if (!cleaned || GENERIC_BAD_WORDS.test(cleaned) || BAD_GOAL_WORDS.test(cleaned) || BAD_GENERIC_HELP_GOAL.test(cleaned) || BAD_SIGN_GOAL.test(cleaned)) return fallback
  return cleaned.charAt(0).toLowerCase() + cleaned.slice(1)
}

function safeSettingFromState(state = {}, profile, identity = {}, index = 0) {
  const raw = stripArticle(choiceLabel(state.setting || state.selectedSetting))
  if (raw && !GENERIC_BAD_WORDS.test(raw) && raw.length < 42) return raw
  return repairLocation(profile.settings[index % profile.settings.length] || defaultSettingForTheme(identity), { themeIdentity: identity })
}

function objectForFamily(profile, family) {
  const map = {
    sleepy: 'sleepy',
    bouncy: 'bouncy',
    floating: 'floating',
    lights: 'lights',
    crowded: 'crowded',
    sound: 'sound',
    mixed: 'mixed',
  }
  return profile.objects[map[family]] || profile.objects.mixed || 'story pieces'
}

function problemLabelFor(family, object) {
  if (family === 'sleepy') return `Sleepy ${titleCase(object).split(' ').slice(-1)[0]}`
  if (family === 'bouncy') return `Bouncy ${titleCase(object).split(' ').slice(-1)[0]}`
  if (family === 'floating') return /balloon/i.test(object) ? 'Floating Balloon' : /flag|banner/i.test(object) ? 'Floating Flag' : `Floaty ${titleCase(object).split(' ').slice(-1)[0]}`
  if (family === 'lights') return 'Blinking Lights'
  if (family === 'crowded') return /cupcake/i.test(object) ? 'Busy Cupcakes' : /teddy/i.test(object) ? 'Sleepy Bears' : `Busy ${titleCase(object).split(' ').slice(-1)[0]}`
  if (family === 'sound') return 'Tiny Sound'
  return 'Mixed Colors'
}

function problemIconForFamily(family) {
  if (family === 'sleepy') return '😴'
  if (family === 'bouncy') return '🫧'
  if (family === 'floating') return '🎈'
  if (family === 'lights') return '💡'
  if (family === 'crowded') return '🧺'
  if (family === 'sound') return '🔔'
  return '🌈'
}

function problemStateFor(family) {
  if (family === 'sleepy') return 'too sleepy'
  if (family === 'bouncy') return 'too bouncy'
  if (family === 'floating') return 'floating'
  if (family === 'lights') return 'blinking too fast'
  if (family === 'crowded') return 'crowded'
  if (family === 'sound') return 'too quiet'
  return 'mixed up'
}

function solvedStateFor(family) {
  if (family === 'sleepy') return 'awake'
  if (family === 'bouncy') return 'calm'
  if (family === 'floating') return 'low'
  if (family === 'lights') return 'gentle'
  if (family === 'crowded') return 'open'
  if (family === 'sound') return 'clear'
  return 'sorted'
}

function playfulProblemFor(family, object, goal, setting) {
  const payoff = goalPayoffPhrase(goal)
  if (family === 'sleepy') return `the ${object} got sleepy and curled into a cozy pile on the ${setting} before ${payoff} could begin`
  if (family === 'bouncy') return `the ${object} bounced every which way across the ${setting} before the ${goal} could begin`
  if (family === 'floating') return `the ${object} floated up, up, up before the ${goal} could begin`
  if (family === 'lights') return `the ${object} blinked too fast and made the ${setting} sparkle in mixed-up flashes`
  if (family === 'crowded') return `the ${object} rolled across the ${setting} and covered the best spot`
  if (family === 'sound') return `the ${object} made only a tiny peep, too quiet for ${payoff}`
  return `the ${object} tumbled into a rainbow mix before ${payoff}`
}

function whyMattersFor(family, object, goal) {
  if (family === 'sleepy') return `The child needed the ${object} awake and out of the middle before it was time to ${goal}`
  if (family === 'bouncy') return `The child needed the ${object} to settle before it was time to ${goal}`
  if (family === 'floating') return `The child needed the ${object} close before the ${goal} could start`
  if (family === 'lights') return `The child could not ${goal} until the ${object} glowed gently`
  if (family === 'crowded') return `The child needed an open spot to ${goal}`
  if (family === 'sound') return `The child needed a clear sound to ${goal}`
  return `The child needed the ${object} sorted before it was time to ${goal}`
}

function familyStrategies(family, object, goal) {
  const item = stripArticle(object)
  const goalResult = goalPayoffPhrase(goal)
  const pluralItem = /\S+s\b/i.test(item) && !/\b(?:glass|grass|mess|class)\b/i.test(item)
  const verb = (singular, plural) => (pluralItem ? plural : singular)
  const tables = {
    sleepy: [
      ['Wake Song', 'sound', `sings a wake-up song to the ${item}`, `the ${item} ${verb('stretches', 'stretch')} awake and ${verb('scoots', 'scoot')} to the side`, `${goalResult} starts with the ${item} awake and listening`],
      ['Glow Dots', 'light', `taps glow dots beside the ${item}`, `the ${item} ${verb('blinks', 'blink')} awake and ${verb('moves', 'move')} toward the glow`, `${goalResult} begins beside the glow dots`],
      ['Big Stretch', 'movement', `does a big stretch beside the ${item}`, `the ${item} ${verb('copies', 'copy')} the stretch and ${verb('opens', 'open')} the middle`, `${goalResult} has room after the big stretch`],
      ['Soft Brush', 'care', `brushes sleepy dust away from the ${item}`, `the ${item} ${verb('wakes', 'wake')} up and ${verb('rests', 'rest')} around the edge`, `${goalResult} starts with the sleepy dust gone`],
      ['Color Trail', 'art', `paints a bright color trail for the ${item}`, `the ${item} ${verb('follows', 'follow')} the trail to a cozy side spot`, `${goalResult} follows the bright trail`],
      ['Cozy Line', 'sorting', `sorts the ${item} into a cozy line`, `the ${item} ${verb('line', 'line')} up and ${verb('leave', 'leave')} the middle open`, `${goalResult} begins beside the cozy line`],
    ],
    bouncy: [
      ['Soft Basket', 'care', `sets a soft basket beside the ${item}`, `the ${item} ${verb('bounces', 'bounce')} into the basket and ${verb('settles', 'settle')} down`, `${goalResult} starts with the ${item} cozy in the basket`],
      ['Pillow Ring', 'build', `builds a pillow ring around the ${item}`, `the ${item} ${verb('bumps', 'bump')} the pillows and ${verb('slows', 'slow')} down`, `${goalResult} begins inside the soft pillow ring`],
      ['Slow Song', 'sound', `sings a slow song to the ${item}`, `the ${item} ${verb('bounces', 'bounce')} lower with each soft note`, `${goalResult} starts with the slow song`],
      ['Sticker Spots', 'art', `paints bright spots for the ${item}`, `the ${item} ${verb('lands', 'land')} on the spots one by one`, `${goalResult} follows the bright spots`],
      ['Gentle Catch', 'movement', `catches the ${item} with gentle hands`, `the ${item} ${verb('stops', 'stop')} bouncing and ${verb('rests', 'rest')} close by`, `${goalResult} begins with the ${item} close`],
      ['Tiptoe Tap', 'calm', `taps a tiptoe beat beside the ${item}`, `the ${item} ${verb('copies', 'copy')} the tiny beat and ${verb('calms', 'calm')} down`, `${goalResult} feels soft and ready`],
    ],
    floating: [
      ['Bubble Wind', 'movement', `blows gentle bubble wind toward the ${item}`, `the ${item} floats lower in soft little dips`, `${goalResult} begins with the ${item} close by`],
      ['Soft Net', 'care', `holds up a soft net for the ${item}`, `the ${item} lands softly without a bump`, `${goalResult} starts with the ${item} safe and close`],
      ['Flag Wave', 'guiding', `waves both hands to guide the ${item}`, `the ${item} turns around and drifts back`, `${goalResult} follows the returning ${item}`],
      ['Landing Pillow', 'build', `builds a tiny pillow landing for the ${item}`, `the ${item} settles onto the pillow`, `${goalResult} begins beside the cozy landing`],
      ['Ribbon Pull', 'movement', `pulls the ribbon on the ${item} with a tiny tug`, `the ${item} bobs down to child height`, `${goalResult} starts with the ${item} ready`],
      ['Comeback Song', 'sound', `sings a soft comeback song to the ${item}`, `the ${item} sways down with the song`, `${goalResult} begins to the soft song`],
    ],
    lights: [
      ['Slow Clap', 'sound', `claps a slow beat for the ${item}`, `the ${item} blink gently with the beat`, `${goalResult} glows in a slow happy rhythm`],
      ['Glow Pattern', 'sorting', `points to a simple glow pattern for the ${item}`, `the ${item} follow the pattern one by one`, `${goalResult} shines in neat rows`],
      ['Tiny Lantern', 'light', `holds a tiny lantern beside the ${item}`, `the ${item} copy the lantern and glow softly`, `${goalResult} glows warm and clear`],
      ['Color Line', 'art', `paints a color line under the ${item}`, `the ${item} slow down along the color line`, `${goalResult} follows the gentle colors`],
      ['Soft Switch', 'care', `presses the soft switch on the ${item}`, `the ${item} stop flashing and glow steady`, `${goalResult} happens in steady light`],
      ['Shade Hands', 'calm', `makes shade hands around the ${item}`, `the ${item} calm into a soft glow`, `${goalResult} feels cozy under the soft glow`],
    ],
    crowded: [
      ['Side Slide', 'movement', `slides the ${item} gently to the side`, `the ${item} slide aside and the spot opens wide`, `${goalResult} has room to happen`],
      ['Block Bridge', 'build', `builds a little bridge beside the ${item}`, `the ${item} move across the bridge and clear the spot`, `${goalResult} starts beside the bridge`],
      ['Soft Sweep', 'clean', `sweeps gently around the ${item}`, `the ${item} slide into a neat cozy row`, `${goalResult} begins on the open spot`],
      ['Cozy Spots', 'care', `sets cozy spots for the ${item}`, `the ${item} settle around the edge and leave the middle open`, `${goalResult} happens while the ${item} watch`],
      ['Puzzle Line', 'sorting', `sorts the ${item} into a puzzle line`, `the ${item} make a neat edge around the spot`, `${goalResult} has a bright open middle`],
      ['Tiptoe Dance', 'movement', `does a tiptoe dance around the ${item}`, `the ${item} wiggle aside to copy the dance`, `${goalResult} begins after the silly dance`],
    ],
    sound: [
      ['Tap Beat', 'sound', `taps a clear beat beside the ${item}`, `a clear sound answers beside the ${item}`, `${goalResult} follows the clear beat`],
      ['Soft Hum', 'calm', `hums softly near the ${item}`, `the sound beside the ${item} grows warm and clear`, `${goalResult} starts with the soft hum`],
      ['Bell Ring', 'light', `rings a tiny bell beside the ${item}`, `a bright ring answers beside the ${item}`, `${goalResult} hears the bright sound`],
      ['Hand Signs', 'guiding', `shows hand signs to the ${item}`, `the sound follows the signs beside the ${item}`, `${goalResult} follows the hand signs`],
      ['Drum Pattern', 'sorting', `makes a simple drum pattern for the ${item}`, `the beat keeps the pattern beside the ${item}`, `${goalResult} marches to the pattern`],
      ['Quiet Clap', 'care', `claps once, then waits for the ${item}`, `a clear answer comes from beside the ${item}`, `${goalResult} begins at the right sound`],
    ],
    mixed: [
      ['Sort Stars', 'sorting', `sorts the ${item} into bright little groups`, `the ${item} settle into neat colors`, `${goalResult} begins with the colors sorted`],
      ['Paint Dots', 'art', `paints dot marks beside the ${item}`, `the ${item} match the painted dots`, `${goalResult} follows the painted dots`],
      ['Basket Scoop', 'movement', `scoops the ${item} into little baskets`, `the ${item} stop tumbling and sit in groups`, `${goalResult} starts with the baskets ready`],
      ['Rainbow Line', 'build', `builds a rainbow line for the ${item}`, `the ${item} line up in rainbow order`, `${goalResult} follows the rainbow line`],
      ['Tiny Stack', 'care', `stacks the ${item} gently by color`, `the ${item} stand in calm little stacks`, `${goalResult} begins beside the stacks`],
      ['Sticker Match', 'light', `matches shiny stickers to the ${item}`, `the ${item} sparkle in matching pairs`, `${goalResult} sparkles with the matching pairs`],
    ],
  }
  return (tables[family] || tables.mixed).map(([cardLabel, actionFamily, childAction, visibleChange, endingResult], index) => ({
    id: `${family}-${slugify(cardLabel)}`,
    cardLabel,
    label: cardLabel,
    actionFamily,
    childAction,
    visibleChange,
    endingResult,
    solutionIngredient: solutionIngredientFor(cardLabel, actionFamily),
    worksWithProblemFamilies: [family],
    bannedProblemFamilies: FAMILY_ORDER.filter((entry) => entry !== family),
    animationCue: ACTION_FAMILIES.includes(actionFamily) ? actionFamily : 'help',
    index,
  }))
}

function solutionIngredientFor(cardLabel = '', actionFamily = '') {
  const label = stripArticle(cardLabel).toLowerCase()
  if (!label) throw new Error('Story strategy is missing a card label; refusing to create a generic helper idea.')
  if (/\b(?:song|clap|hum|beat|dance|wave|roll|push|tug|pull|pattern|signs?)\b/i.test(label)) return `${label} idea`
  if (/\b(?:brush|net|lantern|switch|wagon|bridge|pillow|ribbon|stones|seats|basket|stack|stickers|bell)\b/i.test(label)) return label
  if (['sound', 'movement', 'guiding', 'calm', 'sorting'].includes(actionFamily)) return `${label} idea`
  return label
}

function helperIdeaFor(helper = {}, strategy = {}, pod = {}, studentName = 'Student') {
  const helperLabel = stripArticle(helper.label || '').toLowerCase()
  const ingredient = stripArticle(strategy.solutionIngredient || strategy.cardLabel || '').toLowerCase()
  if (!helperLabel || !ingredient) throw new Error('Story helper and strategy must be concrete before rendering.')
  const idea = /\bidea$/i.test(ingredient) ? ingredient : `${ingredient} idea`
  return `${helperLabel} gives ${studentName} the ${idea} for the ${pod.problemObject}`
}

function goalPayoffPhrase(goal = '') {
  const text = lower(goal)
  if (/\bparade\b/.test(text)) return 'the parade'
  if (/^reach\s+(?:the\s+)?moon\b/.test(text)) return 'the moon trip'
  if (/^reach\s+(?:the\s+)?/.test(text)) return 'the adventure trip'
  if (/^sort\b/.test(text)) return 'the sorting game'
  if (/^hang\s+(?:the\s+)?lantern\b/.test(text)) return 'the lantern show'
  if (/\bpicnic|snack|cupcake|cookie|food|cafe\b/.test(text)) return 'the picnic'
  if (/\b(?:paint|art|banner|flag)\b/.test(text)) return 'the art'
  if (/\bshow|stage|concert|music|beat|rhythm|song|drum\b/.test(text)) return 'the show'
  if (/\bgarden|flower|plant\b/.test(text)) return 'the garden'
  if (/\btower|castle|bridge|nest\b/.test(text)) return 'the building'
  if (/\bgame|dance|warmup|rhyme\b/.test(text)) return 'the game'
  const cleaned = stripArticle(goal)
    .replace(/^(?:start|lead|drive|plant|paint|share|build|open|make|bring|ring|play|roll|help|decorate|load|show|use|pack|wave|wear|feed|fill|care\s+for|build\s+by|cross|hang|beat|read|sort)\s+/i, '')
    .replace(/^(?:a|an|the)\s+/i, '')
  return cleaned ? `the ${cleaned}` : 'the adventure'
}

function helperChoicesFor(profile, pod) {
  return profile.helpers.slice(0, 6).map((label, index) => ({
    id: `${pod.id}-helper-${slugify(label)}-${index}`,
    label,
    helperRoleLabel: label,
    helperReason: `${stripArticle(label).toLowerCase()} knows how to help the ${pod.problemObject} become ${pod.solvedState}`,
    beat: 'helper',
    role: 'helper',
    choiceRole: 'helper',
    chainId: pod.id,
    sourceChainId: pod.id,
    storyPodId: pod.id,
    problemFamily: pod.problemFamily,
  }))
}

function endingToneChoicesFor(pod) {
  return ENDING_TONES.map((tone, index) => ({
    ...tone,
    id: `${pod.id}-ending-${tone.id}`,
    beat: 'endingFeeling',
    role: 'endingFeeling',
    choiceRole: 'endingTone',
    chainId: pod.id,
    sourceChainId: pod.id,
    storyPodId: pod.id,
    index,
  }))
}

function strategyFromExactEntry(entry = [], branchId = '') {
  const [cardLabel, actionFamily, childAction, visibleChange, endingResult] = entry
  const label = clean(cardLabel)
  if (!label || !actionFamily || !childAction || !visibleChange || !endingResult) {
    throw new Error(`Exact story branch "${branchId}" has an incomplete strategy.`)
  }
  return {
    id: `${branchId}-${slugify(label)}`,
    cardLabel: label,
    label,
    actionFamily,
    childAction,
    visibleChange,
    endingResult,
    solutionIngredient: solutionIngredientFor(label, actionFamily),
    worksWithProblemFamilies: [branchId],
    bannedProblemFamilies: [],
    animationCue: ACTION_FAMILIES.includes(actionFamily) ? actionFamily : 'help',
  }
}

function buildStoryPodFromExactBranch(tree, branch, state = {}, index = 0) {
  const identity = resolveThemeIdentity(state.theme || {})
  const themeId = identity.themeId || themeIdFromState(state)
  const branchId = `${themeId}-tree-${branch.id || index}`
  const pod = {
    version: STORY_POD_ENGINE_VERSION,
    id: branchId,
    themeId,
    themeLabel: tree.themeLabel || themeLabelFromState(state, identity),
    themeIdentity: identity,
    themeFamily: themeId,
    profileSource: 'exact-theme-story-tree',
    exactThemeId: themeId,
    settingLabel: clean(branch.settingLabel),
    funGoal: clean(branch.funGoal),
    problemFamily: branchId,
    problemLabel: clean(branch.problemLabel),
    problemObject: clean(branch.problemObject),
    problemState: clean(branch.problemState),
    solvedState: clean(branch.solvedState),
    playfulProblem: clean(branch.playfulProblem),
    whyProblemMatters: clean(branch.whyProblemMatters),
    strategies: (branch.strategies || []).map((entry) => strategyFromExactEntry(entry, branchId)),
    themeFlavor: tree.themeFlavor || [],
    guardrailCodes: [
      'exact-theme-tree',
      'no-procedural-family',
      'no-missing-item-story',
      'no-clue-card-story',
      'no-search-errand',
      'child-action-causes-change',
      'no-random-object-solution',
    ],
    helperReason: branch.helperReason,
  }
  pod.helpers = (branch.helpers || []).slice(0, 6).map((label, helperIndex) => ({
    id: `${pod.id}-helper-${slugify(label)}-${helperIndex}`,
    label,
    helperRoleLabel: label,
    helperReason: `${stripArticle(label).toLowerCase()} ${branch.helperReason || `knows how to help the ${pod.problemObject} become ${pod.solvedState}`}`,
    beat: 'helper',
    role: 'helper',
    choiceRole: 'helper',
    chainId: pod.id,
    sourceChainId: pod.id,
    storyPodId: pod.id,
    problemFamily: pod.problemFamily,
  }))
  pod.endingTones = endingToneChoicesFor(pod)
  return pod
}

function buildStoryPodForFamily(family, state = {}, index = 0) {
  const identity = resolveThemeIdentity(state.theme || {})
  const profile = profileFor(state, identity)
  const settingLabel = safeSettingFromState(state, profile, identity, index)
  const funGoal = safeGoalFromState(state, profile, index)
  const problemObject = objectForFamily(profile, family)
  const problemState = problemStateFor(family)
  const solvedState = solvedStateFor(family)
  const playfulProblem = playfulProblemFor(family, problemObject, funGoal, settingLabel)
  const whyProblemMatters = whyMattersFor(family, problemObject, funGoal)
  const id = `${identity.themeId || themeIdFromState(state)}-pod-${family}-${index}`
  const pod = {
    version: STORY_POD_ENGINE_VERSION,
    id,
    themeId: identity.themeId || themeIdFromState(state),
    themeLabel: themeLabelFromState(state, identity),
    themeIdentity: identity,
    themeFamily: profile.key,
    profileSource: profile.source || 'unknown',
    exactThemeId: profile.exactThemeId || '',
    settingLabel,
    funGoal,
    problemFamily: family,
    problemLabel: problemLabelFor(family, problemObject),
    problemObject,
    problemState,
    solvedState,
    playfulProblem,
    whyProblemMatters,
    strategies: familyStrategies(family, problemObject, funGoal),
    themeFlavor: profile.flavor,
    guardrailCodes: [
      'no-missing-item-story',
      'no-clue-card-story',
      'no-search-errand',
      'no-generic-guide-role',
      'child-action-causes-change',
      'no-random-object-solution',
    ],
  }
  pod.helpers = helperChoicesFor(profile, pod)
  pod.endingTones = endingToneChoicesFor(pod)
  return pod
}

export function buildStoryPodsForTheme(state = {}, seed = 0) {
  const identity = resolveThemeIdentity(state.theme || {})
  const themeId = identity.themeId || themeIdFromState(state)
  const exactTree = getExactThemeStoryTree(themeId)
  if (exactTree) {
    const branches = exactTree.branches || []
    const rotation = Math.abs(Number(seed) || 0) % branches.length
    return branches.map((_, index) => branches[(index + rotation) % branches.length])
      .map((branch, index) => buildStoryPodFromExactBranch(exactTree, branch, state, index))
  }
  if (!PROCEDURAL_STORY_SCAFFOLDING_ENABLED || state.allowProceduralStoryScaffold) {
    throw new Error(`Theme "${themeId}" is missing a handcrafted exact story tree. Refusing to generate procedural story branches.`)
  }
  const rotation = Math.abs(Number(seed) || 0) % FAMILY_ORDER.length
  return FAMILY_ORDER.map((_, index) => FAMILY_ORDER[(index + rotation) % FAMILY_ORDER.length])
    .map((family, index) => buildStoryPodForFamily(family, state, index))
}

function selectedPodFromState(state = {}, seed = 0) {
  const direct = state.problem?.storyPod || state.selectedProblem?.storyPod || state.storyPod
  if (direct?.id) return direct
  const podId = state.problem?.storyPodId || state.selectedProblem?.storyPodId || state.storyPodId
  const pods = buildStoryPodsForTheme(state, seed)
  return pods.find((pod) => pod.id === podId || pod.problemFamily === state.problem?.problemFamily) || orderPodsForSelectedBranch(pods, state)[0] || pods[0]
}

function sameChoiceMeaning(a = '', b = '') {
  const left = lower(a)
  const right = lower(b)
  if (!left || !right) return false
  return left === right
}

function selectedBranchScore(pod = {}, state = {}) {
  let score = 0
  const selectedGoal = choiceMeaning(state.goal || state.selectedGoal)
  const selectedSetting = choiceMeaning(state.setting || state.selectedSetting)
  if (sameChoiceMeaning(pod.funGoal, selectedGoal)) score += 4
  if (sameChoiceMeaning(pod.settingLabel, selectedSetting)) score += 2
  return score
}

function orderPodsForSelectedBranch(pods = [], state = {}) {
  return [...pods].sort((a, b) => selectedBranchScore(b, state) - selectedBranchScore(a, state))
}

function selectedStrategyFromState(state = {}, pod) {
  const direct = state.attempt?.storyStrategy || state.selectedAttempt?.storyStrategy
  if (direct?.id) return direct
  const id = state.attempt?.storyStrategyId || state.selectedAttempt?.storyStrategyId
  const label = choiceLabel(state.attempt || state.selectedAttempt)
  return pod.strategies.find((strategy) => strategy.id === id || lower(strategy.cardLabel) === lower(label)) || pod.strategies[0]
}

function selectedHelperFromState(state = {}, pod) {
  const label = choiceLabel(state.helper || state.selectedHelper)
  return pod.helpers.find((helper) => lower(helper.label) === lower(label)) || pod.helpers[0]
}

function selectedEndingToneFromState(state = {}, pod) {
  const label = choiceLabel(state.endingFeeling || state.selectedEndingFeeling || state.solution || state.selectedSolution)
  const matched = pod.endingTones.find((tone) => lower(tone.label) === lower(label) || lower(tone.feeling) === lower(label))
  if (matched) return matched
  const feeling = lower(state.endingFeeling?.feeling || state.selectedEndingFeeling?.feeling || label || 'happy')
  return {
    id: `tone-${feeling.replace(/[^a-z0-9]+/g, '-') || 'happy'}`,
    label: clean(label || feeling || 'Happy'),
    feeling: feeling || 'happy',
    resultWord: feeling || 'happy',
  }
}

function problemOptionFromPod(pod) {
  return {
    id: `${pod.id}-problem`,
    label: pod.problemLabel,
    image: problemIconForFamily(pod.problemFamily),
    text: pod.playfulProblem,
    storyLabel: pod.playfulProblem,
    fullLabel: pod.playfulProblem,
    problemLabel: pod.problemLabel,
    beat: 'problem',
    role: 'problem',
    choiceRole: 'problem',
    generatedBy: 'story-pod-engine',
    source: 'storyPodEngine',
    chainId: pod.id,
    sourceChainId: pod.id,
    storyPodId: pod.id,
    storyPod: pod,
    problemFamily: pod.problemFamily,
    problemObject: objectKeyFromLabel(pod.problemObject),
    problemObjectKey: objectKeyFromLabel(pod.problemObject),
    problemObjectLabel: pod.problemObject,
    problemState: pod.problemState,
    stateEnd: pod.solvedState,
    scene: {
      backgroundKey: objectKeyFromLabel(pod.settingLabel),
      propKey: objectKeyFromLabel(pod.problemObject),
      propLabel: pod.problemObject,
      stateStart: pod.problemState,
      stateEnd: pod.solvedState,
      actionType: pod.problemFamily,
    },
    helperOptions: pod.helpers.map((helper) => helper.label),
    attemptOptions: pod.strategies.map((strategy) => strategy.cardLabel),
    tags: [pod.problemFamily, pod.themeFamily, 'story-pod'],
  }
}

function strategyOptionFromPod(pod, strategy) {
  return {
    ...strategy,
    id: `${pod.id}-attempt-${slugify(strategy.cardLabel)}`,
    label: strategy.cardLabel,
    text: strategy.childAction,
    storyLabel: strategy.childAction,
    fullLabel: strategy.childAction,
    actionLabel: strategy.childAction,
    beat: 'attempt',
    role: 'attempt',
    choiceRole: 'strategy',
    generatedBy: 'story-pod-engine',
    source: 'storyPodEngine',
    chainId: pod.id,
    sourceChainId: pod.id,
    storyPodId: pod.id,
    storyPod: pod,
    storyStrategyId: strategy.id,
    storyStrategy: strategy,
    problemFamily: pod.problemFamily,
    problemObjectKey: objectKeyFromLabel(pod.problemObject),
    problemObjectLabel: pod.problemObject,
    targetObjectKey: objectKeyFromLabel(pod.problemObject),
    targetObjectLabel: pod.problemObject,
    tags: [strategy.actionFamily, pod.problemFamily, 'story-pod'],
  }
}

function climaxOptionFromStrategy(pod, strategy, index = 0) {
  const labels = [
    `${titleCase(pod.solvedState)} ${titleCase(stripArticle(pod.problemObject)).split(' ').slice(-1)[0]}`,
    'Big Change',
    'Happy Turn',
    'Ready Moment',
    'Gentle Glow',
    'Clear Spot',
  ]
  return {
    id: `${pod.id}-climax-${strategy.id}-${index}`,
    label: labels[index] || 'Ready Moment',
    text: strategy.visibleChange,
    storyLabel: strategy.visibleChange,
    fullLabel: strategy.visibleChange,
    beat: 'climaxAction',
    role: 'climaxAction',
    choiceRole: 'visibleChange',
    generatedBy: 'story-pod-engine',
    source: 'storyPodEngine',
    chainId: pod.id,
    sourceChainId: pod.id,
    storyPodId: pod.id,
    storyPod: pod,
    storyStrategyId: strategy.id,
    storyStrategy: strategy,
    problemFamily: pod.problemFamily,
    problemObjectKey: objectKeyFromLabel(pod.problemObject),
    problemObjectLabel: pod.problemObject,
    tags: [strategy.actionFamily, pod.problemFamily, 'story-pod'],
  }
}

function solutionOptionFromStrategy(pod, strategy, tone, index = 0) {
  return {
    id: `${pod.id}-solution-${strategy.id}-${tone.id}-${index}`,
    label: tone.label,
    text: strategy.endingResult,
    storyLabel: strategy.endingResult,
    fullLabel: strategy.endingResult,
    beat: 'solution',
    role: 'solution',
    choiceRole: 'endingResult',
    generatedBy: 'story-pod-engine',
    source: 'storyPodEngine',
    chainId: pod.id,
    sourceChainId: pod.id,
    storyPodId: pod.id,
    storyPod: pod,
    storyStrategyId: strategy.id,
    storyStrategy: strategy,
    endingTone: tone,
    problemFamily: pod.problemFamily,
    problemObjectKey: objectKeyFromLabel(pod.problemObject),
    problemObjectLabel: pod.problemObject,
    tags: [tone.feeling, strategy.actionFamily, pod.problemFamily, 'story-pod'],
  }
}

export function storyPodQuestionForBeat(beat, state = {}) {
  if (beat === 'problem') return 'What gets in the way?'
  if (beat === 'helper') return 'Who has a helpful idea?'
  if (beat === 'attempt') return 'How does the child save the day?'
  if (beat === 'climaxAction') return 'What changes next?'
  if (beat === 'solution') return 'How does the adventure work now?'
  if (beat === 'endingFeeling') return 'Pick the story feeling'
  return ''
}

export function createStoryPodRound(beat, state = {}, seed = 0) {
  if (!STORY_POD_BEATS.has(beat)) return null
  const identity = resolveThemeIdentity(state.theme || {})
  const themeId = identity.themeId || themeIdFromState(state)
  const selectedThemeLabel = themeLabelFromState(state, identity)
  const pod = selectedPodFromState(state, seed)
  const strategy = selectedStrategyFromState(state, pod)
  const options = (() => {
    if (beat === 'problem') return orderPodsForSelectedBranch(buildStoryPodsForTheme(state, seed), state).map(problemOptionFromPod)
    if (beat === 'helper') return pod.helpers
    if (beat === 'attempt') return pod.strategies.map((item) => strategyOptionFromPod(pod, item))
    if (beat === 'climaxAction') return [0, 1, 2, 3, 4, 5].map((index) => climaxOptionFromStrategy(pod, strategy, index))
    if (beat === 'solution') return pod.endingTones.map((tone, index) => solutionOptionFromStrategy(pod, strategy, tone, index))
    if (beat === 'endingFeeling') return pod.endingTones
    return []
  })()
  return {
    beat,
    prompt: storyPodQuestionForBeat(beat, state, pod, strategy),
    theme: themeId,
    selectedThemeLabel,
    resolvedFamilyKey: pod.themeFamily,
    resolvedThemePackKey: `${themeId}-story-pod-engine`,
    storyPodEngine: true,
    storyPodId: pod.id,
    problemFamily: pod.problemFamily,
    options,
  }
}

export function hasStoryPodSelection(storyState = {}) {
  return Boolean(storyState.problem?.storyPod || storyState.problem?.storyPodId || storyState.attempt?.storyPod || storyState.attempt?.storyPodId)
}

export function validateStoryPod(pod = {}) {
  const issues = []
  if (!pod.id) issues.push('Story pod is missing an id.')
  if (!pod.themeId) issues.push('Story pod is missing a theme id.')
  if (!pod.settingLabel) issues.push('Story pod is missing a setting.')
  if (!pod.funGoal || BAD_GOAL_WORDS.test(pod.funGoal) || BAD_GENERIC_HELP_GOAL.test(pod.funGoal) || BAD_SIGN_GOAL.test(pod.funGoal)) issues.push(`Story pod has a weak goal: ${pod.funGoal}`)
  if (!pod.playfulProblem || GENERIC_BAD_WORDS.test(pod.playfulProblem)) issues.push(`Story pod has a generic problem: ${pod.playfulProblem}`)
  if (!pod.whyProblemMatters) issues.push('Story pod does not explain why the problem matters.')
  if (!Array.isArray(pod.helpers) || pod.helpers.length < 4) issues.push('Story pod needs at least four helpers.')
  if (!Array.isArray(pod.strategies) || pod.strategies.length !== 6) issues.push('Story pod needs exactly six strategies.')
  const strategyLabels = new Set()
  const actionFamilies = new Set()
  ;(pod.strategies || []).forEach((strategy) => {
    const label = clean(strategy.cardLabel || strategy.label)
    if (!label || label.split(/\s+/).length > 3) issues.push(`Strategy card is too long: ${label}`)
    if (strategyLabels.has(lower(label))) issues.push(`Repeated strategy card: ${label}`)
    strategyLabels.add(lower(label))
    actionFamilies.add(strategy.actionFamily)
    const proof = `Because the problem is ${pod.playfulProblem}, the child can choose ${label}, which makes ${strategy.visibleChange}.`
    if (!strategy.childAction || !strategy.visibleChange || !strategy.endingResult) issues.push(`Strategy is incomplete: ${proof}`)
    if (!lower(strategy.visibleChange).includes(lower(stripArticle(pod.problemObject)).split(' ').slice(-1)[0])) issues.push(`Strategy visible change does not name the problem object: ${proof}`)
  })
  if (actionFamilies.size < 5) issues.push(`Strategy choices are not varied enough for ${pod.id}.`)
  return { ok: issues.length === 0, issues }
}

export function buildStoryPodBlueprint(storyState = {}, options = {}) {
  const identity = resolveThemeIdentity(storyState.theme || {})
  const pod = selectedPodFromState(storyState, options.seed || 0)
  const strategy = selectedStrategyFromState(storyState, pod)
  const helper = selectedHelperFromState(storyState, pod)
  const endingTone = selectedEndingToneFromState(storyState, pod)
  const studentName = options.studentName || storyState.studentName || storyState.name || 'Student'
  const solutionIngredient = strategy.solutionIngredient || strategy.cardLabel
  const helperIdea = helper.helperIdea || helperIdeaFor(helper, strategy, pod, studentName)
  return {
    version: STORY_POD_ENGINE_VERSION,
    source: 'story-pod-engine',
    renderer: 'blueprint-original-story-renderer',
    story_pod_id: pod.id,
    story_strategy_id: strategy.id,
    student_name: studentName,
    theme: pod.themeLabel || themeLabelFromState(storyState, identity),
    theme_identity: identity,
    setting: pod.settingLabel,
    setting_phrase: `at the ${pod.settingLabel}`,
    hero_role: stripArticle(choiceLabel(storyState.hero || storyState.selectedHero) || `${pod.themeLabel} hero`),
    problem_object: pod.problemObject,
    problem_state: pod.problemState,
    solved_state: pod.solvedState,
    fun_goal: pod.funGoal,
    playful_problem: pod.playfulProblem.replace(/\bthe child\b/gi, studentName),
    why_problem_matters: pod.whyProblemMatters.replace(/\bthe child\b/gi, studentName),
    helper_role: `the ${stripArticle(helper.label).toLowerCase()} who knows how to help the ${pod.problemObject}`,
    helper_reason: helper.helperReason,
    helper_name: helper.label,
    helper_idea: helperIdea,
    helper_gift: helper.helperGift || solutionIngredient,
    solution_ingredient: solutionIngredient,
    child_strategy: strategy.cardLabel,
    child_strategy_action: strategy.childAction,
    visible_change: strategy.visibleChange,
    ending_promise: strategy.endingResult,
    ending_tone: endingTone.label,
    ending_feeling: endingTone.feeling,
    theme_flavor: pod.themeFlavor.join(', '),
    story_variant: {},
    card_labels: {
      setting: pod.settingLabel,
      goal: pod.funGoal,
      problem: pod.problemLabel,
      helper: helper.label,
      strategy: strategy.cardLabel,
      ending: endingTone.label,
    },
    quality_guardrails: pod.guardrailCodes,
    tone: 'warm, playful, safe, preschool clear, and charming',
  }
}

export function buildStoryPodPlan(storyState = {}, options = {}) {
  if (!hasStoryPodSelection(storyState)) return null
  const identity = resolveThemeIdentity(storyState.theme || {})
  const pod = selectedPodFromState(storyState, options.seed || 0)
  const strategy = selectedStrategyFromState(storyState, pod)
  const helper = selectedHelperFromState(storyState, pod)
  const endingTone = selectedEndingToneFromState(storyState, pod)
  const studentName = options.studentName || storyState.studentName || storyState.name || 'Student'
  const heroLabel = choiceLabel(storyState.hero || storyState.selectedHero) || `${pod.themeLabel} hero`
  const problemObjectKey = objectKeyFromLabel(pod.problemObject)
  const goalObjectKey = objectKeyFromLabel(pod.funGoal)
  const helperLabel = helper.label
  const spriteRigPack = buildSpriteRigPack(identity, {
    studentName,
    heroActorKey: objectKeyFromLabel(heroLabel),
    helperLabel,
    propKey: problemObjectKey,
    propLabel: pod.problemObject,
  })
  const blueprint = buildStoryPodBlueprint(storyState, { ...options, studentName })
  return {
    themeIdentity: identity,
    hero: {
      label: heroLabel,
      role: heroLabel,
      costumeKey: objectKeyFromLabel(heroLabel),
      entityType: 'humanRole',
      actorKey: objectKeyFromLabel(heroLabel),
      renderMode: 'humanCostume',
    },
    setting: {
      label: pod.settingLabel,
      backgroundKey: objectKeyFromLabel(pod.settingLabel),
    },
    goal: {
      actionKey: goalObjectKey,
      actionLabel: pod.funGoal,
      action: pod.funGoal,
      objectKey: goalObjectKey,
      objectLabel: pod.funGoal.replace(/^(?:start|lead|share|paint|build|make|open|drive|bring)\s+/i, ''),
      sentence: sentenceEnd(`${studentName} was ready to ${pod.funGoal} at the ${pod.settingLabel}`),
    },
    problem: {
      chainId: pod.id,
      objectKey: problemObjectKey,
      objectLabel: pod.problemObject,
      entityType: 'storyProp',
      state: pod.problemState,
      location: pod.settingLabel,
      locationKey: objectKeyFromLabel(pod.settingLabel),
      locationLabel: pod.settingLabel,
      sentence: sentenceEnd(`But ${pod.playfulProblem}`),
      stake: pod.whyProblemMatters,
      scene: {
        backgroundKey: objectKeyFromLabel(pod.settingLabel),
        propKey: problemObjectKey,
        propLabel: pod.problemObject,
        actionType: pod.problemFamily,
        stateStart: pod.problemState,
        stateEnd: pod.solvedState,
      },
    },
    helper: {
      label: helperLabel,
      role: helperLabel,
      costumeKey: objectKeyFromLabel(helperLabel),
      compatibleWithProblem: true,
      helperReason: helper.helperReason,
    },
    attempt: {
      actionKey: strategy.animationCue || strategy.actionFamily,
      actionLabel: strategy.childAction,
      label: strategy.cardLabel,
      sentence: sentenceEnd(`${studentName} ${strategy.childAction}`),
      targetObjectKey: problemObjectKey,
      targetObjectLabel: pod.problemObject,
      locationKey: objectKeyFromLabel(pod.settingLabel),
      locationLabel: pod.settingLabel,
      location: pod.settingLabel,
      storyStrategy: strategy,
      storyPodId: pod.id,
    },
    climax: {
      actionKey: strategy.animationCue || strategy.actionFamily,
      sentence: sentenceEnd(`At last, ${strategy.visibleChange}`),
      targetObjectKey: problemObjectKey,
      targetObjectLabel: pod.problemObject,
      stateStart: pod.problemState,
      stateEnd: pod.solvedState,
      locationKey: objectKeyFromLabel(pod.settingLabel),
      locationLabel: pod.settingLabel,
      location: pod.settingLabel,
    },
    solution: {
      actionKey: goalObjectKey,
      sentence: sentenceEnd(strategy.endingResult),
      goalCompleted: true,
      endingTone,
    },
    ending: {
      feeling: endingTone.feeling,
      sentence: sentenceEnd(`${studentName} felt ${endingTone.feeling} as ${strategy.endingResult}`),
    },
    meta: {
      studentName,
      storyPodEngine: true,
      storyPodId: pod.id,
      problemFamily: pod.problemFamily,
      storyStrategyId: strategy.id,
      characterConsistencyKey: spriteRigPack.characterConsistencyKey,
      storyTextVariant: options.storyTextVariant || storyState.storyTextVariant || {},
      controlledCombinationCount: 95 * 6 * 6 * 4 * 4 * 3 * 8,
    },
    storyBlueprint: blueprint,
    spriteRigPack,
    playbackManifest: {
      version: 1,
      modeSupport: ['touch', 'eyeGaze', 'level3'],
      vocals: { provider: 'browserSpeechSynthesis', syncedByScene: true },
      sceneNavigation: true,
      spriteRigId: spriteRigPack.id,
    },
    scene: {
      backgroundKey: objectKeyFromLabel(pod.settingLabel),
      propKey: problemObjectKey,
      propLabel: pod.problemObject,
      actionType: strategy.animationCue || strategy.actionFamily,
      stateStart: pod.problemState,
      stateEnd: pod.solvedState,
    },
  }
}

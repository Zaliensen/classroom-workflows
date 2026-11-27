import { themeChoices } from './themeChoices.js'
import { getThemeLibraryObjects, buildThemePackFromLibrary } from './themeContentLibrary.js'
import { resolveThemeIdentity } from './themeIdentity.js'
import { objectKeyFromLabel } from './objectNormalizer.js'
import { buildProblemChoiceFromChain, validateProblemChoice } from './problemChoiceBuilder.js'

const MIN_HEROES = 12
const MIN_SETTINGS = 12
const MIN_GOALS = 12
const MIN_PROBLEMS = 8
const MIN_HELPERS = 12
const MIN_ACTIONS = 12
const MIN_ENDINGS = 12
const PROBLEM_COUNT = 16
const CHAIN_HELPER_POOL = MIN_HELPERS + 6

export const ADVENTURE_WORLD_MINIMUM_COMBINATIONS = 1_000_000

export const ADVENTURE_FORBIDDEN_PHRASES = [
  'clue card',
  'story object',
  'story item',
  'story place',
  'clue spot',
  'search everywhere',
  'look everywhere',
  'missing key',
  'lost path',
]

const STATE_DETAILS = {
  broken: {
    problem: (object) => `the ${object} would not work`,
    stateEnd: 'working',
    actionType: 'repair',
    climax: (object, location) => `At last, the ${object} worked again at the ${location}.`,
    solution: (student, goal) => `Now ${student} could ${goal}.`,
  },
  stuck: {
    problem: (object) => `the ${object} was stuck`,
    stateEnd: 'free',
    actionType: 'rescue',
    climax: (object, location) => `At last, the ${object} moved freely at the ${location}.`,
    solution: (student, goal) => `Now ${student} could ${goal}.`,
  },
  spilled: {
    problem: (object) => `the ${object} spilled`,
    stateEnd: 'clean',
    actionType: 'clean',
    climax: (object, location) => `At last, the ${location} was clean around the ${object}.`,
    solution: (student, goal) => `Now ${student} could ${goal}.`,
  },
  blocked: {
    problem: (object) => `the ${object} blocked the way`,
    stateEnd: 'clear',
    actionType: 'open',
    climax: (object, location) => `At last, the way past the ${object} was clear at the ${location}.`,
    solution: (student, goal) => `Now ${student} could ${goal}.`,
  },
  hidden: {
    problem: (object) => `the ${object} would not wake up`,
    stateEnd: 'ready',
    actionType: 'tap',
    climax: (object, location) => `At last, the ${object} was ready at the ${location}.`,
    solution: (student, goal) => `Now ${student} could ${goal}.`,
  },
  dim: {
    problem: (object) => `the ${object} was too dim`,
    stateEnd: 'bright',
    actionType: 'restore',
    climax: (object, location) => `At last, the ${object} glowed bright at the ${location}.`,
    solution: (student, goal) => `Now ${student} could ${goal}.`,
  },
  quiet: {
    problem: (object) => `the ${object} was too quiet`,
    stateEnd: 'loud',
    actionType: 'perform',
    climax: (object, location) => `At last, the ${object} made a happy sound at the ${location}.`,
    solution: (student, goal) => `Now ${student} could ${goal}.`,
  },
  fallen: {
    problem: (object) => `the ${object} fell down`,
    stateEnd: 'safe',
    actionType: 'rescue',
    climax: (object, location) => `At last, the ${object} stood safely at the ${location}.`,
    solution: (student, goal) => `Now ${student} could ${goal}.`,
  },
  lost: {
    problem: (object) => `the ${object} wiggled in the wrong spot`,
    stateEnd: 'ready',
    actionType: 'guide',
    climax: (object, location) => `At last, the ${object} arrived at the ${location}.`,
    solution: (student, goal) => `Now ${student} could ${goal}.`,
  },
}

const FAMILY_PROFILES = {
  space: {
    places: ['rocket bay', 'moon garden', 'star lab', 'space station', 'planet ramp', 'mission room', 'comet dock', 'observatory'],
    helpers: ['astronaut helper', 'rocket engineer', 'star navigator', 'mission captain', 'space scout', 'robot mechanic', 'planet guide', 'control room captain'],
    goals: ['launch the rocket', 'visit the moon garden', 'send a star message', 'fix the robot rover', 'share moon snacks', 'light the planet path', 'guide the moon parade', 'open the comet dock'],
    endings: ['proud', 'starry', 'brave', 'excited', 'calm', 'helpful', 'curious', 'happy'],
  },
  castle: {
    places: ['castle gate', 'royal garden', 'tower room', 'banner hall', 'dragon bridge', 'moonlit courtyard', 'armory', 'castle kitchen'],
    helpers: ['castle guard', 'royal builder', 'wise wizard', 'garden knight', 'banner keeper', 'dragon watcher', 'royal cook', 'tower guide'],
    goals: ['open the castle gate', 'decorate the royal garden', 'help the dragon bridge', 'raise the banner', 'share a castle feast', 'protect the tower', 'light the courtyard', 'finish the royal parade'],
    endings: ['royal', 'brave', 'proud', 'kind', 'safe', 'sparkly', 'happy', 'calm'],
  },
  ocean: {
    places: ['coral reef', 'shell cove', 'tide pool', 'harbor dock', 'sea garden', 'bubble bridge', 'sandy shore', 'kelp tunnel'],
    helpers: ['sea explorer', 'reef ranger', 'boat captain', 'tide watcher', 'shell artist', 'harbor keeper', 'bubble guide', 'sea gardener'],
    goals: ['help the coral reef', 'sail to shell cove', 'share sea snacks', 'decorate the tide pool', 'guide the boat home', 'light the kelp tunnel', 'clean the sandy shore', 'open the bubble bridge'],
    endings: ['peaceful', 'splashy', 'proud', 'safe', 'happy', 'calm', 'kind', 'excited'],
  },
  forest: {
    places: ['forest path', 'treehouse garden', 'mossy bridge', 'creek bank', 'pine grove', 'leafy hill', 'ranger station', 'sunny clearing'],
    helpers: ['park ranger', 'trail scout', 'forest keeper', 'grove gardener', 'creek guide', 'treehouse builder', 'lantern watcher', 'leaf artist'],
    goals: ['grow a tiny garden', 'cross the mossy bridge', 'build the treehouse', 'share a forest picnic', 'light the forest lantern', 'guide the leafy trail', 'protect the creek bank', 'decorate the sunny clearing'],
    endings: ['peaceful', 'leafy', 'proud', 'safe', 'kind', 'calm', 'happy', 'brave'],
  },
  sports: {
    places: ['practice court', 'team bench', 'scoreboard corner', 'sunny field', 'goal line', 'equipment room', 'finish line', 'cheer stand'],
    helpers: ['coach', 'team captain', 'referee', 'equipment manager', 'practice partner', 'scoreboard keeper', 'cheer leader', 'field helper'],
    goals: ['start the game', 'score a team point', 'set up practice', 'help the team cheer', 'fix the scoreboard', 'share the equipment', 'open the goal line', 'finish the race'],
    endings: ['proud', 'teamy', 'excited', 'strong', 'happy', 'brave', 'kind', 'cheerful'],
  },
  music: {
    places: ['music stage', 'practice room', 'dance floor', 'sound booth', 'drum corner', 'sparkle stage', 'costume room', 'song circle'],
    helpers: ['band director', 'sound engineer', 'dance instructor', 'beat keeper', 'stage manager', 'song leader', 'costume helper', 'music friend'],
    goals: ['start the music', 'dance on stage', 'share a new song', 'fix the speaker', 'decorate the sparkle stage', 'help the band play', 'open the song circle', 'finish the show'],
    endings: ['musical', 'proud', 'joyful', 'brave', 'happy', 'excited', 'sparkly', 'calm'],
  },
  food: {
    places: ['friendly kitchen', 'snack table', 'pizza counter', 'bakery shelf', 'serving window', 'recipe board', 'treat cart', 'picnic rug'],
    helpers: ['chef', 'baker', 'snack helper', 'recipe reader', 'pizza cook', 'treat maker', 'table helper', 'kitchen guide'],
    goals: ['share a snack', 'make a pizza', 'serve a treat', 'finish the recipe', 'decorate the cake', 'open the snack table', 'set the snack plates', 'pack a picnic'],
    endings: ['yummy', 'proud', 'happy', 'kind', 'thankful', 'excited', 'calm', 'cheerful'],
  },
  easter: {
    places: ['egg hunt field', 'spring garden', 'bunny trail', 'basket table', 'flower patch', 'jelly bean path', 'paint cup table', 'chick corner'],
    helpers: ['Easter bunny', 'egg hunt guide', 'basket maker', 'spring gardener', 'paint helper', 'jelly bean sorter', 'chick helper', 'flower friend'],
    goals: ['hide the eggs', 'paint the eggs', 'fill the basket', 'plant a flower', 'share jelly beans', 'decorate the basket', 'open the bunny trail', 'start the egg parade'],
    endings: ['hoppy', 'proud', 'springy', 'happy', 'kind', 'colorful', 'gentle', 'cheerful'],
  },
  community: {
    places: ['community center', 'crosswalk corner', 'fire station', 'police station', 'hospital desk', 'city park', 'friendly street', 'safety stop'],
    helpers: ['crossing guard', 'firefighter', 'police officer', 'paramedic', 'city worker', 'safety captain', 'station guide', 'street builder', 'neighborhood planner', 'park planner', 'supply captain', 'traffic light fixer'],
    goals: ['make the street safe', 'call the rescue radio', 'open the community center', 'share supplies', 'guide friends across', 'fix the safety sign', 'deliver a care kit', 'decorate the city park'],
    endings: ['safe', 'kind', 'proud', 'helpful', 'calm', 'brave', 'happy', 'thankful'],
  },
  travel: {
    places: ['ticket booth', 'train platform', 'airport gate', 'boat dock', 'road stop', 'map wall', 'station clock', 'travel ramp'],
    helpers: ['conductor', 'pilot', 'boat captain', 'mechanic', 'station guide', 'ticket helper', 'travel captain', 'route planner'],
    goals: ['ride to the next stop', 'open the travel gate', 'pack the trip bag', 'fix the engine', 'share tickets', 'guide the route', 'board the train', 'sail from the dock'],
    endings: ['cheerful', 'excited', 'proud', 'brave', 'happy', 'safe', 'adventurous', 'calm'],
  },
  magic: {
    places: ['sparkle garden', 'wizard tower', 'fairy bridge', 'magic school', 'crystal room', 'moon pond', 'spell shelf', 'rainbow gate'],
    helpers: ['garden fairy', 'wise wizard', 'crystal keeper', 'spell coach', 'rainbow guide', 'moon gardener', 'wand maker', 'sparkle artist', 'flower builder', 'butterfly trainer', 'beekeeper', 'fairy gardener'],
    goals: ['open the rainbow gate', 'grow a sparkle flower', 'help the magic school', 'light the crystal room', 'share a kind spell', 'decorate the fairy bridge', 'fix the spell shelf', 'guide the moon pond'],
    endings: ['sparkly', 'proud', 'brave', 'kind', 'happy', 'calm', 'magical', 'safe'],
  },
  science: {
    places: ['science lab', 'robot bench', 'test table', 'invention corner', 'future station', 'gadget shelf', 'battery dock', 'discovery room'],
    helpers: ['scientist', 'robot engineer', 'lab helper', 'inventor', 'gadget maker', 'test captain', 'future guide', 'machine fixer'],
    goals: ['start the experiment', 'fix the robot', 'build a gadget', 'open the lab door', 'share a discovery', 'light the battery dock', 'test the invention', 'sort the lab buttons'],
    endings: ['curious', 'proud', 'bright', 'excited', 'happy', 'calm', 'brave', 'cheerful'],
  },
  sky: {
    places: ['weather station', 'rainbow corner', 'cloud bridge', 'sunny sidewalk', 'rain puddle path', 'windy kite field', 'star porch', 'moon room'],
    helpers: ['weather watcher', 'rainbow painter', 'cloud guide', 'kite helper', 'sunshine friend', 'moon lamp keeper', 'rain boot helper', 'star sticker maker'],
    goals: ['paint a rainbow', 'jump over puddles', 'open the cloud bridge', 'share an umbrella', 'fly a kite', 'light the moon room', 'sort the color ribbons', 'start the sunny parade'],
    endings: ['bright', 'proud', 'splashy', 'calm', 'happy', 'safe', 'colorful', 'cozy'],
  },
  toy: {
    places: ['toy shelf', 'block rug', 'pretend kitchen', 'train table', 'doll corner', 'game mat', 'puppet stage', 'prize counter'],
    helpers: ['toymaker', 'block builder', 'puppet friend', 'train table helper', 'game coach', 'prize counter helper', 'doll doctor', 'shelf sorter'],
    goals: ['build a block tower', 'start the puppet show', 'roll the toy train', 'sort the toy shelf', 'share the pretend snack', 'fix the game button', 'open the prize box', 'paint the toy banner'],
    endings: ['playful', 'proud', 'happy', 'kind', 'silly', 'cheerful', 'bright', 'excited'],
  },
  shadow: {
    places: ['shadow puppet stage', 'moon wall', 'flashlight rug', 'curtain corner', 'lantern arch', 'story tent', 'nightlight room', 'star blanket'],
    helpers: ['shadow puppet helper', 'flashlight friend', 'lantern keeper', 'curtain helper', 'moon wall painter', 'story tent guide', 'nightlight fixer', 'star blanket maker'],
    goals: ['start the shadow show', 'paint moon shapes', 'shine the flashlight', 'open the curtain', 'share the star blanket', 'fix the nightlight', 'wave the puppet', 'decorate the story tent'],
    endings: ['glowy', 'proud', 'cozy', 'happy', 'calm', 'sparkly', 'brave', 'silly'],
  },
  museum: {
    places: ['dino room', 'painting wall', 'fossil table', 'ticket desk', 'story display', 'map rug', 'music room', 'statue corner'],
    helpers: ['museum guide', 'fossil helper', 'painting keeper', 'ticket helper', 'map rug guide', 'dino room helper', 'statue cleaner', 'story display friend'],
    goals: ['paint the display picture', 'open the dino room', 'clean the fossil table', 'stamp the ticket', 'start the museum parade', 'share the story display', 'fix the map rug', 'shine the statue light'],
    endings: ['curious', 'proud', 'bright', 'happy', 'careful', 'kind', 'cheerful', 'excited'],
  },
  volcano: {
    places: ['warm rock bridge', 'steam garden', 'lava lookout', 'safety path', 'cool cave', 'ashy art table', 'ranger tent', 'glow hill'],
    helpers: ['volcano ranger', 'rock bridge builder', 'steam watcher', 'cool cave guide', 'safety path helper', 'glow hill painter', 'ranger tent helper', 'warm rock friend'],
    goals: ['start the rock parade', 'cool the rock bridge', 'sort the glow rocks', 'share the ranger snacks', 'build the warm bridge', 'clean the ashy table', 'start the steam dance', 'light the cool cave'],
    endings: ['brave', 'proud', 'warm', 'safe', 'happy', 'calm', 'bright', 'cheerful'],
  },
  desert: {
    places: ['sand dune', 'canyon trail', 'oasis pool', 'desert camp', 'cactus garden', 'camel shade', 'starry dune', 'sunny tent'],
    helpers: ['desert explorer', 'cactus gardener', 'camel buddy', 'oasis helper', 'sand painter', 'shade builder', 'map friend', 'star watcher'],
    goals: ['start the desert trip', 'fill the canteen', 'open the shade tent', 'guide the camel parade', 'paint cactus flowers', 'share oasis snacks', 'build a sand tower', 'light the camp lantern'],
    endings: ['brave', 'proud', 'sunny', 'safe', 'happy', 'calm', 'bright', 'cheerful'],
  },
  arctic: {
    places: ['snowy hill', 'mitten basket', 'ice bridge', 'penguin slide', 'warm tent', 'sled track', 'snowflake table', 'polar porch'],
    helpers: ['snow ranger', 'mitten helper', 'sled coach', 'penguin friend', 'warm tent guide', 'ice bridge builder', 'snowflake painter', 'polar porch helper'],
    goals: ['roll the sled', 'share warm cocoa', 'open the ice bridge', 'sort the mittens', 'paint snowflakes', 'start the penguin slide', 'build a snow tower', 'light the warm tent'],
    endings: ['cozy', 'proud', 'sparkly', 'safe', 'happy', 'brave', 'calm', 'cheerful'],
  },
  adventure: {
    places: ['adventure camp', 'trail marker', 'treasure table', 'hidden village', 'museum hall', 'mountain base', 'cave room', 'story bridge'],
    helpers: ['adventure guide', 'museum guide', 'treasure mapper', 'village friend', 'cave guide', 'mountain scout', 'camp helper', 'bridge builder'],
    goals: ['reach the adventure camp', 'open the story bridge', 'share the treasure', 'help the village', 'light the cave room', 'fix the trail marker', 'decorate the museum hall', 'finish the mountain trip'],
    endings: ['adventurous', 'proud', 'brave', 'safe', 'happy', 'curious', 'kind', 'excited'],
  },
}

const THEME_PROFILE_ALIASES = {
  train: 'travel',
  trainStation: 'travel',
  airplane: 'travel',
  airport: 'travel',
  car: 'travel',
  boat: 'travel',
  fairy: 'magic',
  magic: 'magic',
  magicForest: 'forest',
  wizardTower: 'magic',
  magicSchool: 'magic',
  birthday: 'food',
  party: 'food',
  holiday: 'food',
  christmas: 'food',
  easter: 'easter',
  farm: 'forest',
  zoo: 'forest',
  petWorld: 'forest',
  bugWorld: 'forest',
  dinosaur: 'forest',
  rescueMission: 'community',
  fireStation: 'community',
  police: 'community',
  hospital: 'community',
  construction: 'community',
  spaceSchool: 'space',
  alienPlanet: 'space',
  spaceBattle: 'space',
  robot: 'science',
  robotFactory: 'science',
  future: 'science',
  futureCity: 'science',
  cyberWorld: 'science',
  lab: 'science',
  basketball: 'sports',
  soccer: 'sports',
  baseball: 'sports',
  band: 'music',
  dance: 'music',
  pizza: 'food',
  icecream: 'food',
  candy: 'food',
  ocean: 'ocean',
  underwaterCity: 'ocean',
  underSeaCastle: 'ocean',
  pirate: 'ocean',
  island: 'ocean',
  forest: 'forest',
  jungle: 'forest',
  garden: 'forest',
  park: 'forest',
  castle: 'castle',
  knight: 'castle',
  castleGarden: 'castle',
  dragon: 'castle',
  school: 'science',
  library: 'science',
  arcade: 'science',
  videoGame: 'science',
  weather: 'sky',
  rain: 'sky',
  sun: 'sky',
  cloudCity: 'sky',
  rainbow: 'sky',
  sky: 'sky',
  day: 'sky',
  night: 'shadow',
  shadow: 'shadow',
  toy: 'toy',
  toyStore: 'toy',
  museum: 'museum',
  treasureHunt: 'museum',
  volcano: 'volcano',
  lavaLand: 'volcano',
  arctic: 'arctic',
  iceWorld: 'arctic',
  iceKingdom: 'arctic',
  snow: 'arctic',
  desert: 'desert',
}

const ACTION_TEMPLATES = [
  { family: 'repair', label: (object) => `tap the ${object}` },
  { family: 'build', label: (object) => `build the ${object}` },
  { family: 'decorate', label: (object) => `paint the ${object}` },
  { family: 'deliver', label: (object, place) => `carry the ${object} to the ${place}` },
  { family: 'rescue', label: (object) => `pull the ${object}` },
  { family: 'share', label: (object) => `share the ${object} with the team` },
  { family: 'guide', label: (object, place) => `guide the ${object} at the ${place}` },
  { family: 'light', label: (object) => `shine the ${object}` },
  { family: 'clean', label: (object) => `clean the ${object}` },
  { family: 'perform', label: (object) => `play the ${object}` },
  { family: 'open', label: (object) => `open the ${object}` },
  { family: 'test', label: (object) => `try the ${object}` },
  { family: 'protect', label: (object) => `hug the ${object}` },
  { family: 'sort', label: (object) => `sort the ${object}` },
  { family: 'practice', label: (object) => `roll the ${object}` },
  { family: 'celebrate', label: (object) => `clap for the ${object}` },
]

const DEFAULT_OBJECTS = [
  { n: 'rainbow flag', i: '', can: ['stuck', 'fallen', 'dim'] },
  { n: 'team cart', i: '', can: ['stuck', 'broken', 'blocked'] },
  { n: 'story drum', i: '', can: ['quiet', 'wobbly', 'sleepy'] },
  { n: 'helper basket', i: '', can: ['spilled', 'stuck', 'fallen'] },
  { n: 'story lantern', i: '', can: ['dim', 'broken', 'stuck'] },
  { n: 'celebration banner', i: '', can: ['stuck', 'broken', 'fallen'] },
  { n: 'friendly gate', i: '', can: ['blocked', 'stuck', 'dim'] },
  { n: 'sharing box', i: '', can: ['stuck', 'spilled', 'blocked'] },
]

function clean(value = '') {
  return String(value || '').replace(/\s+/g, ' ').trim()
}

function stripArticle(value = '') {
  return clean(value).replace(/^(?:the|a|an)\s+/i, '')
}

function slugify(value = '') {
  return clean(value).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}

function uniqueStrings(values = []) {
  const seen = new Set()
  return values.map(clean).filter((value) => {
    const key = value.toLowerCase()
    if (!key || seen.has(key)) return false
    seen.add(key)
    return true
  })
}

function themeMetaFromInput(themeInput = {}) {
  const themeId = themeInput?.id || themeInput?.themeId || themeInput?.theme || themeInput || 'space'
  const registryTheme = themeChoices.find((theme) => theme.id === themeId) || themeChoices[0]
  return {
    ...registryTheme,
    ...(typeof themeInput === 'object' ? themeInput : {}),
    id: themeId || registryTheme?.id || 'space',
    label: themeInput?.label || registryTheme?.label || themeId || 'Story',
  }
}

function profileKeyFor(themeMeta = {}, identity = {}) {
  return THEME_PROFILE_ALIASES[themeMeta.id]
    || THEME_PROFILE_ALIASES[identity.subThemeId]
    || THEME_PROFILE_ALIASES[identity.themeId]
    || THEME_PROFILE_ALIASES[identity.themeFamily]
    || (FAMILY_PROFILES[identity.themeFamily] ? identity.themeFamily : 'adventure')
}

function profileFor(themeMeta = {}, identity = {}) {
  const profile = FAMILY_PROFILES[profileKeyFor(themeMeta, identity)] || FAMILY_PROFILES.adventure
  const themeLabel = clean(themeMeta.label || identity.label || themeMeta.id || 'Story')
  return {
    ...profile,
    goals: uniqueStrings([
      ...themeSpecificGoals(themeMeta.id, themeLabel),
      ...(profile.goals || []),
    ]).slice(0, Math.max(MIN_GOALS, profile.goals?.length || 0)),
  }
}

function themeSpecificGoals(themeId = '', themeLabel = 'Story') {
  const lower = themeId.toLowerCase()
  if (lower.includes('birthday')) return ['light the birthday candles', 'decorate the party table', 'share birthday cupcakes', 'open the present parade', 'start the birthday song', 'fix the balloon arch', 'make the wish moment', 'deliver the party hats']
  if (lower.includes('train')) return ['board the train', 'stamp the rainbow ticket', 'open the platform gate', 'fix the train whistle', 'share travel snacks', 'guide the train route', 'start the station clock', 'ride to the next stop']
  if (lower.includes('farm')) return ['feed the animals', 'open the red barn', 'water the garden rows', 'fix the tractor light', 'share the harvest basket', 'guide the pony path', 'decorate the farm stand', 'clean the picnic table']
  if (lower.includes('museum')) return ['start the museum tour', 'paint the exhibit picture', 'open the dino room', 'share a painting', 'learn about a fossil', 'stamp the ticket', 'shine the statue light', 'fix the map rug']
  if (lower.includes('school')) return ['share a story', 'paint a picture', 'ring the school bell', 'sort the crayon box', 'open the reading rug', 'clean the art table', 'start the class parade', 'stack the book cart']
  if (lower.includes('library')) return ['share a story', 'stamp the library card', 'roll the book cart', 'open the story shelf', 'shine the reading lamp', 'sort the picture books', 'fix the shelf tag', 'start story time']
  if (lower.includes('bug')) return ['catch a butterfly', 'share a leaf', 'open the bug box', 'build the bug hotel', 'move the snail', 'water the flower', 'paint the bug wings', 'start the bug parade']
  if (lower.includes('zoo')) return ['feed the animals', 'open the habitat gate', 'brush the pony', 'share the leaf snack', 'wash the water bowl', 'build the animal bridge', 'start the zoo parade', 'paint the habitat banner']
  if (lower.includes('pet')) return ['feed the pet', 'brush the pet', 'open the pet gate', 'wash the water bowl', 'share the treat jar', 'build the pet bed', 'start the pet parade', 'sort the chew toys']
  const label = themeLabel.toLowerCase()
  return [
    `start the ${label} show`,
    `paint the ${label} banner`,
    `open the ${label} gate`,
    `decorate the ${label} stage`,
    `fix the ${label} light`,
    `guide the ${label} parade`,
    `finish the ${label} celebration`,
    `tap the ${label} drum`,
  ]
}

function optionLabels(options = []) {
  return options.map((option) => clean(option?.label || option?.text || option?.name)).filter(Boolean)
}

function ensureMinimum(values, fallbackValues, minimum) {
  const result = uniqueStrings(values)
  const fallbacks = uniqueStrings(fallbackValues)
  for (let index = 0; result.length < minimum && index < fallbacks.length * 3; index += 1) {
    const fallback = fallbacks[index % fallbacks.length]
    if (fallback && !result.map((value) => value.toLowerCase()).includes(fallback.toLowerCase())) result.push(fallback)
  }
  return result.slice(0, Math.max(minimum, result.length))
}

function preschoolEndingFeeling(value = '') {
  const text = clean(value).toLowerCase()
  const allowed = new Set(['proud', 'happy', 'safe', 'kind', 'excited', 'calm', 'brave', 'thankful', 'creative', 'cheerful', 'joyful', 'strong', 'curious', 'hopeful', 'relieved', 'gentle'])
  const mapped = {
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
  }[text]
  return allowed.has(text) ? text : mapped || 'happy'
}

function themedFillers(themeLabel = 'story') {
  const label = themeLabel.toLowerCase()
  return {
    heroes: [
      `${label} explorer`,
      `${label} maker`,
      `${label} rider`,
      `${label} artist`,
      `${label} builder`,
      `${label} player`,
      `${label} captain`,
      `${label} dancer`,
      `${label} painter`,
      `${label} starter`,
      `${label} spark`,
      `${label} champion`,
    ],
    places: [
      `${label} workshop`,
      `${label} garden`,
      `${label} stage`,
      `${label} station`,
      `${label} bridge`,
      `${label} corner`,
      `${label} table`,
      `${label} path`,
      `${label} room`,
      `${label} gate`,
      `${label} dock`,
      `${label} circle`,
    ],
    helpers: [
      `${label} coach`,
      `${label} builder`,
      `${label} guide`,
      `${label} captain`,
      `${label} artist`,
      `${label} maker`,
      `${label} ranger`,
      `${label} planner`,
      `${label} fixer`,
      `${label} keeper`,
      `${label} leader`,
      `${label} helper`,
    ],
    goals: [
      `start the ${label} show`,
      `tap the ${label} drum`,
      `share the ${label} treat`,
      `open the ${label} gate`,
      `decorate the ${label} stage`,
      `fix the ${label} light`,
      `guide the ${label} parade`,
      `light the ${label} path`,
      `deliver the ${label} gift`,
      `protect the ${label} place`,
      `finish the ${label} plan`,
      `celebrate the ${label} win`,
    ],
  }
}

function compatibleStatesForObject(object = {}, index = 0) {
  const objectStates = Array.isArray(object.can) ? object.can : []
  const preferred = ['broken', 'stuck', 'spilled', 'blocked', 'dim', 'quiet', 'fallen']
  const states = preferred.filter((state) => objectStates.includes(state) || (state === 'spilled' && objectStates.includes('messy')))
  if (states.length) return states
  return preferred.slice(index % 2, index % 2 + 3)
}

function sentenceCase(value = '') {
  const text = clean(value)
  return text ? text[0].toUpperCase() + text.slice(1) : ''
}

function preschoolAdventureObjectLabel(label = '') {
  const text = stripArticle(label).replace(/^tap\s+(?:the\s+)?/i, '')
  if (/\bkey\b/i.test(text)) return 'door button'
  if (/\baccess card\b|\blab access card\b/i.test(text)) return 'badge button'
  if (/\bclue card\b|\bclue\b/i.test(text)) return 'picture sign'
  return text
}

function storyWaitLine(goal = '', profile = {}) {
  if (/\b(song|music|dance|band|stage|show)\b/i.test(goal)) return 'the show had to wait'
  if (/\b(safe|rescue|help|care|cross|protect)\b/i.test(goal)) return 'the helper plan had to wait'
  if (/\b(game|score|team|race|practice)\b/i.test(goal)) return 'the game had to wait'
  if (/\b(snack|treat|pizza|cake|food|share|serve)\b/i.test(goal)) return 'the sharing had to wait'
  if (/\b(ride|train|gate|travel|sail|board|route)\b/i.test(goal)) return 'the trip had to wait'
  if (profile === FAMILY_PROFILES.ocean) return 'the sea adventure had to wait'
  return 'the adventure had to wait'
}

function objectCanRoll(objectLabel = '') {
  return /\b(ball|wheel|wagon|cart|car|truck|bus|train|scooter|bike|bicycle|sled|skate|rocket|boat|ship|submarine)\b/i.test(objectLabel)
}

function visibleProblemClause(objectLabel = 'tool', state = 'broken', detail = STATE_DETAILS.broken) {
  if (state === 'broken') return detail.problem(objectLabel)
  if (state === 'stuck') return objectCanRoll(objectLabel)
    ? `the ${objectLabel} would not roll`
    : `the ${objectLabel} got stuck`
  if (state === 'spilled') return `the ${objectLabel} spilled`
  if (state === 'blocked') return `the ${objectLabel} blocked the play spot`
  if (state === 'dim') return `the ${objectLabel} got sleepy and dim`
  if (state === 'quiet') return `the ${objectLabel} made no sound`
  if (state === 'lost') return `the ${objectLabel} wiggled in the wrong spot`
  if (state === 'hidden') return `the ${objectLabel} would not wake up`
  return detail.problem(objectLabel)
}

function stateClimaxLine(studentName = 'Student', objectLabel = 'story prop', stateEnd = 'ready', location = '') {
  const object = objectLabel || 'story prop'
  const place = location ? ` at the ${location}` : ''
  const state = clean(stateEnd).toLowerCase()
  if (/\b(?:fixed|working|worked)\b/.test(state)) return `At last, ${studentName} fixed the ${object}${place}.`
  if (/\b(?:clean|tidy|neat)\b/.test(state)) return `At last, ${studentName} cleaned the ${object}${place}.`
  if (/\b(?:bright|lit|glow|glowed)\b/.test(state)) return `At last, ${studentName} lit the ${object}${place}.`
  if (/\b(?:free|loose|moved)\b/.test(state)) return `At last, ${studentName} freed the ${object}${place}.`
  if (/\b(?:open|clear)\b/.test(state)) return `At last, ${studentName} opened the way by the ${object}${place}.`
  if (/\b(?:loud|sing|singing|sound|music)\b/.test(state)) return `At last, ${studentName} helped the ${object} make a clear sound${place}.`
  if (/\b(?:steady|stood|standing|safe)\b/.test(state)) return `At last, ${studentName} set the ${object} steady${place}.`
  if (/\b(?:full|filled|bouncy)\b/.test(state)) return `At last, ${studentName} filled the ${object}${place}.`
  return `At last, ${studentName} made the ${object} ready${place}.`
}

function attemptsFor(objectLabel = 'tool', location = 'story place', helper = 'classroom teacher', state = 'broken') {
  const switchTarget = /\bswitch\b/i.test(objectLabel) ? objectLabel : `${objectLabel} switch`
  const buttonTarget = /\bbutton\b/i.test(objectLabel) ? objectLabel : `${objectLabel} button`
  const byState = {
    broken: [
      { family: 'repair', label: `fix the ${objectLabel}` },
      { family: 'build', label: `build the ${objectLabel}` },
      { family: 'art', label: `paint a repair mark by the ${objectLabel}` },
      { family: 'guide', label: `wave gently near the ${objectLabel}` },
      { family: 'clean', label: `smooth the ${objectLabel}` },
      { family: 'patch', label: `patch the ${objectLabel}` },
    ],
    stuck: [
      { family: 'rescue', label: `pull the ${objectLabel}` },
      { family: 'build', label: `build a stand for the ${objectLabel}` },
      { family: 'art', label: `paint a wiggle mark by the ${objectLabel}` },
      { family: 'perform', label: `sing a wiggle song to the ${objectLabel}` },
      { family: 'open', label: `clear space by the ${objectLabel}` },
      { family: 'guide', label: `roll a cart to the ${objectLabel}` },
    ],
    spilled: [
      { family: 'clean', label: `wipe the ${objectLabel}` },
      { family: 'art', label: `paint a neat mark by the ${objectLabel}` },
      { family: 'sort', label: `sort the ${objectLabel}` },
      { family: 'guide', label: `move the ${objectLabel}` },
      { family: 'build', label: `set the ${objectLabel} upright` },
      { family: 'deliver', label: `carry a towel to the ${objectLabel}` },
    ],
    blocked: [
      { family: 'open', label: `clear the ${objectLabel}` },
      { family: 'open', label: `open a path by the ${objectLabel}` },
      { family: 'guide', label: `move around the ${objectLabel}` },
    ],
    dim: [
      { family: 'light', label: `shine the ${objectLabel}` },
      { family: 'repair', label: `tap the ${switchTarget}` },
      { family: 'clean', label: `wipe the ${objectLabel}` },
      { family: 'art', label: `paint a glow mark by the ${objectLabel}` },
      { family: 'perform', label: `sing a glow song to the ${objectLabel}` },
      { family: 'guide', label: `wave light near the ${objectLabel}` },
    ],
    quiet: [
      { family: 'repair', label: `tap the ${buttonTarget}` },
      { family: 'perform', label: `clap a beat by the ${objectLabel}` },
      { family: 'art', label: `paint beat dots by the ${objectLabel}` },
      { family: 'build', label: `build a stand for the ${objectLabel}` },
      { family: 'guide', label: `wave by the ${objectLabel}` },
      { family: 'rescue', label: `shake the ${objectLabel}` },
    ],
    fallen: [
      { family: 'rescue', label: `lift the ${objectLabel}` },
      { family: 'build', label: `build a stand for the ${objectLabel}` },
      { family: 'art', label: `paint a steady mark by the ${objectLabel}` },
      { family: 'guide', label: `wave gently near the ${objectLabel}` },
      { family: 'open', label: `clear space by the ${objectLabel}` },
      { family: 'steady', label: `steady the ${objectLabel}` },
    ],
  }
  return uniqueStrings([
    ...(byState[state] || byState.broken).map((entry) => entry.label),
    ...stateActionFillers(state).map((action) => `${action} the ${objectLabel}`),
  ]).slice(0, MIN_ACTIONS).map((label) => ({
    label,
    family: (byState[state] || []).find((entry) => entry.label === label)?.family
      || familyForActionLabel(label)
      || stateForActionFamily(state),
  }))
}

function stateActionFillers(state = 'broken') {
  const fillers = {
    broken: ['fix', 'build a stand for', 'paint a repair mark by', 'wave gently near', 'smooth', 'patch', 'tap', 'hold', 'turn', 'press', 'tighten', 'test'],
    stuck: ['pull', 'build a stand for', 'paint a wiggle mark by', 'sing a wiggle song to', 'clear space by', 'roll a cart to', 'wave to', 'lift', 'move', 'hold', 'tap', 'slide'],
    spilled: ['wipe', 'paint a neat mark by', 'sort', 'move', 'set', 'carry a towel to', 'clean', 'wash', 'tidy', 'sweep', 'hold', 'tap'],
    messy: ['wipe', 'paint a neat mark by', 'sort', 'move', 'set', 'carry a towel to', 'clean', 'wash', 'tidy', 'sweep', 'hold', 'tap'],
    blocked: ['clear', 'open', 'move', 'push', 'pull', 'lift', 'slide', 'tap', 'hold', 'build', 'sweep', 'roll'],
    dim: ['shine', 'tap', 'wipe', 'paint a glow mark by', 'sing a glow song to', 'wave light near', 'point to', 'hold', 'light', 'glow', 'brighten', 'turn'],
    quiet: ['tap', 'clap a beat by', 'paint beat dots by', 'build a stand for', 'wave by', 'shake', 'sing to', 'listen to', 'test', 'hold', 'play', 'ring'],
    fallen: ['lift', 'build a stand for', 'paint a steady mark by', 'wave gently near', 'clear space by', 'steady', 'hold', 'stand', 'set', 'move', 'tap', 'stack'],
    flat: ['pump', 'fill', 'add to', 'scoop into', 'pour into', 'set', 'place', 'share', 'hold', 'tap', 'bounce', 'press'],
    closed: ['open', 'tap', 'press', 'turn', 'move', 'hold', 'pull', 'push', 'slide', 'lift', 'knock on', 'touch'],
  }
  return fillers[state] || fillers.broken
}

function familyForActionLabel(label = '') {
  const first = clean(label).split(/\s+/)[0]?.toLowerCase() || ''
  if (/\bwipe\b/.test(first)) return 'wipe'
  if (/\bclean\b/.test(first)) return 'clean'
  if (/\bwash\b/.test(first)) return 'wash'
  if (/\btidy\b/.test(first)) return 'tidy'
  if (/\bsweep\b/.test(first)) return 'sweep'
  if (/\bpick\b/.test(first)) return 'pick-up'
  if (/\bdust\b/.test(first)) return 'dust'
  if (/\bshine\b/.test(first)) return 'shine'
  if (/\blight\b/.test(first)) return 'light'
  if (/\bglow\b/.test(first)) return 'glow'
  if (/\bbrighten\b/.test(first)) return 'brighten'
  if (/\bsing\b/.test(first)) return 'sing'
  if (/\bclap\b/.test(first)) return 'clap'
  if (/\bhum\b/.test(first)) return 'hum'
  if (/\bring\b/.test(first)) return 'ring'
  if (/\bshake\b/.test(first)) return 'shake'
  if (/\bplay\b/.test(first)) return 'play'
  if (/\blisten\b/.test(first)) return 'listen'
  if (/\bwake\b/.test(first)) return 'wake'
  if (/\bfree\b/.test(first)) return 'free'
  if (/\bpull\b/.test(first)) return 'pull'
  if (/\bpush\b/.test(first)) return 'push'
  if (/\bwiggle\b/.test(first)) return 'wiggle'
  if (/\bloosen\b/.test(first)) return 'loosen'
  if (/\bslide\b/.test(first)) return 'slide'
  if (/\broll\b/.test(first)) return 'roll'
  if (/\bcatch\b/.test(first)) return 'catch'
  if (/\b(?:clear|open|knock|touch)\b/.test(first)) return 'open'
  if (/\b(?:move|wave|point|guide)\b/.test(first)) return 'guide'
  if (/\b(?:steady|stand|hold|lift|balance)\b/.test(first)) return 'steady'
  if (/\b(?:set|place|stack|build|finish)\b/.test(first)) return 'build'
  if (/\b(?:pump|fill|add|scoop|pour)\b/.test(first)) return 'fill'
  if (/\b(?:sort|match|count|line|read)\b/.test(first)) return 'sort'
  if (/\b(?:paint|draw|mark|trace|color)\b/.test(first)) return 'art'
  if (/\bpatch\b/.test(first)) return 'patch'
  if (/\btape\b/.test(first)) return 'tape'
  if (/\bsmooth\b/.test(first)) return 'smooth'
  if (/\bfold\b/.test(first)) return 'fold'
  if (/\bfix\b/.test(first)) return 'repair'
  if (/\btighten\b/.test(first)) return 'tighten'
  if (/\b(?:test|try|check)\b/.test(first)) return 'test'
  if (/\b(?:tap|press|turn)\b/.test(first)) return 'touch'
  return 'story-action'
}

function stateForActionFamily(state = '') {
  const detail = STATE_DETAILS[state] || STATE_DETAILS.broken
  return detail.actionType
}

const GOAL_OBJECT_RULES = [
  [/\bhide (?:the )?eggs?\b/, /\b(egg|basket|carton|jelly bean|ribbon|flower|chick)\b/],
  [/\bpaint (?:the )?eggs?\b/, /\b(egg|paint|brush|cup|ribbon)\b/],
  [/\bfill (?:the )?basket\b/, /\b(basket|egg|jelly bean|carrot|chick)\b/],
  [/\bplant (?:a|the )?flower\b|\bgrow\b|\bwater\b/, /\b(flower|seed|soil|trowel|pail|water|garden|plant)\b/],
  [/\bscore (?:a )?goal\b|\bpass (?:the )?ball\b/, /\b(basketball|ball|goal|net|jersey|cone|field|court|cleat|team|teammate)\b/],
  [/\bshare teamwork\b|\bstart (?:the )?(?:game|race)\b|\bplay (?:the )?game\b/, /\b(team|team flag|flag|ball|basketball|score|scoreboard|whistle|goal|net|jersey|cone|field|court|baton|finish line|hoop|basket|drum|banner|game|move game|pull game|controller|game controller|console|joystick|screen|button)\b/],
  [/\bshoot (?:a|the)?\s*hoop\b/, /\b(basketball|ball|hoop|hoop net|net|basket|backboard|court|court spot)\b/],
  [/\bstart (?:the )?play\b/, /\b(basketball|ball|hoop|hoop net|net|basket|backboard|court|court spot|team flag|whistle|scoreboard)\b/],
  [/\bhit (?:a|the)?\s*ball\b|\bcatch (?:a|the)?\s*pop fly\b|\brun (?:the )?bases\b/, /\b(baseball|ball|bat|tee|glove|mitt|base|home plate|field|helmet|cap)\b/],
  [/\bscoop (?:a|the)?\s*cone\b|\b(?:add|sprinkle) (?:a|the)?\s*topping\b|\bshare (?:a|the)?\s*sundae\b/, /\b(ice cream|cone|scoop|spoon|sundae|topping|sprinkle|cherry|bowl|cup|freezer|serving counter|topping bar|cone rack)\b/],
  [/\bshare (?:an|the)?\s*umbrella\b|\bstay safe outside\b/, /\b(umbrella|rain coat|rain boot|rain hat|weather flag|rainbow flag|puddle map)\b/],
  [/\bshare\b|\bserve\b|\bpack\b/, /\b(snack|food|treat|cake|cupcake|pizza|egg|jelly bean|basket|plate|tray|gift|present|picnic|cocoa|cookie)\b/],
  [/\bfeed\b/, /\b(feed|food|bucket|bowl|treat|hay|carrot|seed|apple|leaf|animal|pet|bunny|bird)\b/],
  [/\bplant (?:a|the)?\s*(?:seed|flower)\b|\bgrow (?:a|the)?\s*(?:seed|flower|garden)\b|\bwater (?:a|the)?\s*(?:seed|flower|garden|plant)\b/, /\b(seed|flower|soil|water|pail|bucket|watering can|trowel|garden|plant|pot|sprout)\b/],
  [/\bpaint (?:a|the)?\s*rainbow\b/, /\b(rainbow|rainbow ribbon|paint|paint brush|paint cup|color|cloud|sun|paper|easel)\b/],
  [/\bfind (?:the )?colors\b/, /\b(rainbow|rainbow ribbon|paint|paint brush|paint cup|color|flower bouquet|streamer|balloon|cloud|sun)\b/],
  [/\bpaint\b|\bdecorate\b/, /\b(paint|brush|sign|banner|ribbon|flower|egg|cake|stage|display|sparkle|flag)\b/],
  [/\bhide (?:the )?gadget\b|\bprotect (?:the )?secret plan\b|\bguard (?:the )?lair\b|\bstart (?:the )?spy game\b/, /\b(secret plan|plan|gadget|spy map|map|code|vault|vault door|door|button|switch|control room|lair)\b/],
  [/\blight\b|\bshine\b/, /\b(light|lantern|lamp|candle|switch|button|battery|star|glow|moon)\b/],
  [/\bopen\b/, /\b(gate|door|bridge|box|chest|dock|button|switch|path|trail|circle|shelf|room)\b/],
  [/\bread (?:the )?sky\b/, /\b(sky|cloud|cloud chart|weather radar|telescope|weather flag|weather vane|field journal|thermometer)\b/],
  [/\bbuild (?:a|the)?\s*rocket\b|\bfix (?:a|the)?\s*rocket\b|\breach (?:the )?moon\b/, /\b(rocket|rocket parts|battery|button|switch|panel|engine|tool|toolbox|wrench|wheel|star map|moon|moon flag)\b/],
  [/\bbuild (?:a|the)?\s*wall\b|\bmeasure (?:a|the)?\s*board\b|\bshare (?:the )?tools\b/, /\b(brick|block|wall|board|hammer|tool|toolbox|measuring tape|blueprint|cement|ladder|safety cone|paint can)\b/],
  [/\bfix\b|\bbuild\b|\bmake\b|\btest\b/, /\b(tool|part|gadget|robot|machine|engine|wheel|button|switch|battery|rope|bridge|tower|birdhouse|block|shelf|sign)\b/],
  [/\bride\b|\bsail\b|\bboard\b|\bfly\b|\bdrive\b|\breach\b|\bcross\b|\bguide\b/, /\b(train|boat|car|rocket|sled|plane|airplane|ticket|gate|path|trail|bridge|map|route|engine|wheel|dock|harbor)\b/],
  [/\bstart\b.*(?:song|music|show|parade|game|race)\b|\bdance\b|\bsing\b|\bplay\b/, /\b(drum|song|music|speaker|stage|light|banner|flag|whistle|horn|costume|scoreboard|ball|game|instrument)\b/],
  [/\bclean\b|\bwash\b|\bsort\b|\bstamp\b|\bring\b|\broll\b|\bstack\b|\bbrush\b|\bcatch\b/, /\b(table|bowl|brush|water|card|ticket|bell|book|block|ball|net|basket|shelf|sign|toy|egg|mittens?)\b/],
]

function objectTextForGoal(object = {}) {
  return clean([object.n, object.label, object.kind, object.category].filter(Boolean).join(' ')).toLowerCase()
}

function targetWordsFromGoal(goal = '') {
  return clean(goal)
    .toLowerCase()
    .replace(/^(?:start|open|fix|build|make|paint|decorate|share|serve|pack|feed|hide|fill|plant|grow|water|light|shine|ride|sail|board|fly|drive|reach|cross|guide|clean|wash|sort|stamp|ring|roll|stack|brush|catch|help|protect|finish|test)\s+(?:the|a|an)?\s*/i, '')
    .split(/\s+/)
    .filter((word) => word.length > 2 && !/^(?:fun|show|game|parade|song|music|moment|adventure)$/.test(word))
}

function objectFitsAdventureGoal(goal = '', object = {}) {
  const goalText = clean(goal).toLowerCase()
  const objectText = objectTextForGoal(object)
  if (!goalText || !objectText) return true
  const matchingRule = GOAL_OBJECT_RULES.find(([pattern]) => pattern.test(goalText))
  if (matchingRule) return matchingRule[1].test(objectText)
  const targetWords = targetWordsFromGoal(goalText)
  if (targetWords.some((word) => objectText.includes(word))) return true
  return true
}

function buildAdventureChains(themeMeta = {}, profile = {}, objects = [], goals = []) {
  const themeId = themeMeta.id || 'story'
  const sourceObjects = (objects?.length ? objects : DEFAULT_OBJECTS)
    .filter((object) => !/\bclue card\b|\bstory object\b|\bstory item\b/i.test(object.n || object.label || ''))
  const usableObjects = sourceObjects.length ? sourceObjects : DEFAULT_OBJECTS
  const chains = []
  let cursor = 0
  while (chains.length < PROBLEM_COUNT && cursor < usableObjects.length * 4) {
    const goal = goals[chains.length % goals.length] || profile.goals[0] || 'finish the adventure'
    const goalObjects = usableObjects.filter((candidate) => objectFitsAdventureGoal(goal, candidate))
    const objectPool = goalObjects.length ? goalObjects : usableObjects
    const object = objectPool[cursor % objectPool.length] || DEFAULT_OBJECTS[0]
    const objectLabel = preschoolAdventureObjectLabel(object.n || object.label || 'story lantern')
    const objectKey = objectKeyFromLabel(objectLabel)
    const states = compatibleStatesForObject(object, cursor)
    const state = states[cursor % states.length] || 'broken'
    const detail = STATE_DETAILS[state] || STATE_DETAILS.broken
    const location = profile.places[chains.length % profile.places.length] || profile.places[0]
    const helperStart = profile.helpers[chains.length % profile.helpers.length] || profile.helpers[0] || 'classroom teacher'
    const actionList = attemptsFor(objectLabel, location, helperStart, state)
    const chosenAction = actionList[chains.length % actionList.length] || actionList[0]
    const problemClause = visibleProblemClause(objectLabel, state, detail)
    const problemSentence = `${sentenceCase(problemClause)} at the ${location}, so ${storyWaitLine(goal, profile)}.`
    const goalActionKey = objectKeyFromLabel(goal)
    const chainId = `${themeId}-adventure-${slugify(objectLabel)}-${state}-${chains.length}`
    chains.push({
      chainId,
      themes: [themeId],
      goals: [goal],
      goalAction: goalActionKey,
      goalObject: objectKeyFromLabel(goal),
      generatedFromAdventurePack: true,
      problemObject: objectKey,
      problemObjectLabel: objectLabel,
      problemState: state,
      problemLocation: location,
      problemSentence,
      helpers: profile.helpers,
      attempts: actionList.map((entry) => entry.label),
      actionFamilies: actionList.map((entry) => entry.family),
      climaxSentences: [
        detail.climax(objectLabel, location),
        stateClimaxLine('Student', objectLabel, detail.stateEnd, location),
        `At last, Student gave the ${objectLabel} a happy ${location} cheer.`,
      ],
      solutionChoices: [
        detail.solution('Student', goal),
        `The ${objectLabel} stayed ${detail.stateEnd}, so Student could ${goal}.`,
        `Everyone at the ${location} was ready to ${goal}.`,
      ],
      solutionSentences: [
        detail.solution('Student', goal),
        `The ${objectLabel} stayed ${detail.stateEnd}, so Student could ${goal}.`,
      ],
      scene: {
        backgroundKey: `${themeId}Scene`,
        propKey: objectKey,
        actionType: chosenAction.family || stateForActionFamily(state),
        stateStart: state,
        stateEnd: detail.stateEnd,
      },
    })
    cursor += 1
  }
  return chains
}

function buildGoalChoices(themeMeta = {}, profile = {}) {
  return profile.goals.slice(0, MIN_GOALS + 4).map((goal, index) => ({
    id: `${themeMeta.id}-adventure-goal-${slugify(goal)}-${index}`,
    label: goal,
    text: goal,
    image: themeMeta.image || '',
    theme: themeMeta.id,
    beat: 'goal',
    role: 'goal',
    actionFamily: 'goal',
    fromAdventureWorldPack: true,
  }))
}

function buildHeroChoices(themeMeta = {}, profile = {}) {
  return profile.heroes.slice(0, MIN_HEROES).map((hero, index) => ({
    id: `${themeMeta.id}-adventure-hero-${slugify(hero)}-${index}`,
    label: hero,
    text: hero,
    image: themeMeta.image || '',
    theme: themeMeta.id,
    beat: 'hero',
    role: 'hero',
    actionFamily: 'hero',
    fromAdventureWorldPack: true,
  }))
}

function buildSettingChoices(themeMeta = {}, profile = {}) {
  return profile.places.slice(0, MIN_SETTINGS).map((place, index) => ({
    id: `${themeMeta.id}-adventure-setting-${slugify(place)}-${index}`,
    label: place,
    text: place,
    image: themeMeta.image || '',
    theme: themeMeta.id,
    beat: 'setting',
    role: 'setting',
    backgroundKey: `${themeMeta.id}Scene`,
    actionFamily: 'setting',
    fromAdventureWorldPack: true,
  }))
}

function selectedGoalLabelFrom(storyState = {}) {
  return clean(storyState.goal?.label || storyState.selectedGoal?.label || storyState.goal?.actionLabel || '')
}

function selectedSettingLabelFrom(storyState = {}) {
  return clean(storyState.setting?.label || storyState.selectedSetting?.label || storyState.place?.label || '')
}

function reanchorChainToSelectedGoal(chain = {}, goalLabel = '', settingLabel = '') {
  const goal = clean(goalLabel)
  const setting = clean(settingLabel)
  if (!goal && !setting) return chain
  const rawProblemLead = clean(chain.problemSentence).replace(/\.$/, '').split(/\s*,\s*so\s+/i)[0]
  const problemLead = setting
    ? rawProblemLead.replace(/\s+at the\s+[^,]+$/i, '')
    : rawProblemLead
  const anchoredGoal = goal || chain.goals?.[0] || 'finish the fun'
  const anchoredLocation = setting || chain.problemLocation
  const reanchorPlace = (sentence = '') => {
    const text = clean(sentence)
    if (!anchoredLocation) return text
    return text
      .replace(/\s+at the\s+[^.]+(?=\.)/i, ` at the ${anchoredLocation}`)
      .replace(/\s+near the\s+[^.]+(?=\.)/i, ` near the ${anchoredLocation}`)
  }
  return {
    ...chain,
    goals: [anchoredGoal],
    goalAction: objectKeyFromLabel(anchoredGoal),
    goalObject: objectKeyFromLabel(anchoredGoal),
    problemLocation: anchoredLocation,
    problemSentence: `${problemLead}${anchoredLocation ? ` at the ${anchoredLocation}` : ''}, so ${storyWaitLine(anchoredGoal)}.`,
    climaxSentences: (chain.climaxSentences || []).map(reanchorPlace),
    solutionChoices: [
      `Now Student could ${anchoredGoal}.`,
      `The ${chain.problemObjectLabel || 'story prop'} stayed ${chain.scene?.stateEnd || 'ready'}, so Student could ${anchoredGoal}.`,
      `Everyone was ready to ${anchoredGoal}.`,
    ],
    solutionSentences: [
      `Now Student could ${anchoredGoal}.`,
      `The ${chain.problemObjectLabel || 'story prop'} stayed ${chain.scene?.stateEnd || 'ready'}, so Student could ${anchoredGoal}.`,
    ],
    scene: {
      ...(chain.scene || {}),
      backgroundKey: anchoredLocation ? objectKeyFromLabel(anchoredLocation) : (chain.scene?.backgroundKey || objectKeyFromLabel(anchoredLocation)),
    },
  }
}

function buildHelperChoices(themeMeta = {}, profile = {}, selectedProblem = {}) {
  return profile.helpers.slice(0, CHAIN_HELPER_POOL).map((helper, index) => ({
    id: `${selectedProblem.chainId || themeMeta.id}-adventure-helper-${slugify(helper)}-${index}`,
    label: helper,
    helperRoleLabel: helper,
    image: themeMeta.image || '',
    theme: themeMeta.id,
    beat: 'helper',
    role: 'helper',
    chainId: selectedProblem.chainId,
    sourceChainId: selectedProblem.chainId,
    problemObjectKey: selectedProblem.problemObjectKey,
    problemObjectLabel: selectedProblem.problemObjectLabel,
    problemState: selectedProblem.problemState,
    compatibleWith: selectedProblem.compatibleWith,
    tags: ['helper', profileKeyFor(themeMeta, resolveThemeIdentity(themeMeta))],
    actionFamily: 'helper',
    fromAdventureWorldPack: true,
  }))
}

function selectedProblemChain(state = {}) {
  return state.problem?.authorityContext?.chain || state.selectedProblem?.authorityContext?.chain || null
}

function optionFromSelectedProblem(label = '', beat = '', selectedProblem = {}, index = 0, family = '') {
  return {
    id: `${selectedProblem.chainId || 'adventure-chain'}-${beat}-${slugify(label)}-${index}`,
    label: clean(label).replace(/\.$/, ''),
    image: selectedProblem.image || '',
    beat,
    role: beat,
    chainId: selectedProblem.chainId || selectedProblem.authorityContext?.chainId,
    sourceChainId: selectedProblem.chainId || selectedProblem.authorityContext?.chainId,
    problemObjectKey: selectedProblem.problemObjectKey,
    problemObjectLabel: selectedProblem.problemObjectLabel,
    problemState: selectedProblem.problemState,
    compatibleWith: selectedProblem.compatibleWith,
    scene: selectedProblem.scene,
    tags: selectedProblem.tags || [],
    actionFamily: family || 'story-action',
    fromAdventureWorldPack: true,
  }
}

function isChildActionAttempt(label = '') {
  const text = clean(label)
  return Boolean(text && !/^(?:ask|call|check|use|bring|carry)\b|\bsearch\b|\blook\b|\bfind\b|\bfound\b|\bclue\b/i.test(text))
}

export function buildAdventureWorldPack(themeInput = {}) {
  const themeMeta = themeMetaFromInput(themeInput)
  const identity = resolveThemeIdentity(themeMeta)
  const profile = profileFor(themeMeta, identity)
  const libraryPack = buildThemePackFromLibrary(themeMeta)
  const objects = getThemeLibraryObjects(themeMeta.id) || DEFAULT_OBJECTS
  const fillers = themedFillers(themeMeta.label || themeMeta.id || 'story')
  const heroes = ensureMinimum(optionLabels(libraryPack?.beats?.hero), fillers.heroes, MIN_HEROES)
  const goals = ensureMinimum([...optionLabels(libraryPack?.beats?.goal), ...profile.goals], fillers.goals, MIN_GOALS)
  const helpers = ensureMinimum([...optionLabels(libraryPack?.beats?.helper), ...profile.helpers], fillers.helpers, CHAIN_HELPER_POOL)
  const places = ensureMinimum([...optionLabels(libraryPack?.beats?.setting), ...profile.places], fillers.places, MIN_SETTINGS)
  const activeProfile = {
    ...profile,
    heroes,
    goals,
    helpers,
    places,
    endings: ensureMinimum(profile.endings.map(preschoolEndingFeeling), ['proud', 'happy', 'safe', 'kind', 'excited', 'calm', 'brave', 'thankful', 'creative', 'cheerful', 'joyful', 'strong'], MIN_ENDINGS),
  }
  const chains = buildAdventureChains(themeMeta, activeProfile, objects, goals)
  const actions = uniqueStrings(chains.flatMap((chain) => chain.attempts || [])).slice(0, Math.max(MIN_ACTIONS, 12))
  return {
    id: themeMeta.id,
    label: themeMeta.label,
    themeIdentity: identity,
    heroes,
    goals,
    helpers,
    places,
    problems: chains,
    actions,
    endings: activeProfile.endings,
    bannedPhrases: ADVENTURE_FORBIDDEN_PHRASES,
    combinationCount: goals.length * chains.length * helpers.length * Math.max(actions.length, 1) * activeProfile.endings.length,
    spriteRig: {
      id: `${themeMeta.id}-sprite-rig`,
      themeId: themeMeta.id,
      heroPoses: ['idle', 'thinking', 'helping', 'moving', 'celebrating'],
      helperPoses: ['idle', 'pointing', 'helping', 'celebrating'],
      propStates: ['main', 'problem', 'active', 'resolved'],
    },
  }
}

export function getAdventureChoicesForBeat(beat = '', storyState = {}, seed = 0) {
  void seed
  const themeMeta = themeMetaFromInput(storyState.theme || storyState.selectedTheme || 'space')
  const pack = buildAdventureWorldPack(themeMeta)
  if (beat === 'hero') return buildHeroChoices(themeMeta, pack)
  if (beat === 'setting') return buildSettingChoices(themeMeta, pack)
  if (beat === 'goal') return buildGoalChoices(themeMeta, pack)
  if (beat === 'problem') {
    const selectedGoal = selectedGoalLabelFrom(storyState)
    const selectedSetting = selectedSettingLabelFrom(storyState)
    return pack.problems
      .map((chain) => reanchorChainToSelectedGoal(chain, selectedGoal, selectedSetting))
      .map((chain) => buildProblemChoiceFromChain(chain, { ...storyState, themeIdentity: pack.themeIdentity }))
      .filter((choice) => validateProblemChoice(choice, { ...storyState, themeIdentity: pack.themeIdentity }).ok)
      .map((choice, index) => ({
        ...choice,
        id: `${choice.id}-adventure-${index}`,
        actionFamily: pack.problems[index]?.scene?.actionType || 'story-action',
        fromAdventureWorldPack: true,
      }))
  }

  const selectedProblem = storyState.problem || storyState.selectedProblem || {}
  if (!selectedProblem?.chainId && !selectedProblem?.authorityContext?.chainId) return []
  if (beat === 'helper') return buildHelperChoices(themeMeta, pack, selectedProblem)

  const chain = selectedProblemChain(storyState) || selectedProblem.authorityContext?.chain || {}
  if (beat === 'attempt') {
    const attempts = (selectedProblem.attemptOptions || chain.attempts || []).filter(isChildActionAttempt)
    const families = chain.actionFamilies || []
    return attempts.map((label, index) => optionFromSelectedProblem(label, beat, selectedProblem, index, families[index] || ACTION_TEMPLATES[index % ACTION_TEMPLATES.length]?.family))
  }
  if (beat === 'climaxAction') {
    const climaxes = selectedProblem.climaxOptions || chain.climaxSentences || []
    return climaxes.map((label, index) => optionFromSelectedProblem(label, beat, selectedProblem, index, chain.scene?.actionType || 'climax'))
  }
  if (beat === 'solution') {
    const solutions = selectedProblem.solutionOptions || chain.solutionChoices || chain.solutionSentences || []
    return solutions.map((label, index) => optionFromSelectedProblem(label, beat, selectedProblem, index, 'solution'))
  }
  if (beat === 'endingFeeling') {
    return pack.endings.map((label, index) => ({
      id: `${themeMeta.id}-adventure-ending-${slugify(label)}-${index}`,
      label,
      image: themeMeta.image || '',
      theme: themeMeta.id,
      beat,
      role: beat,
      actionFamily: 'ending',
      fromAdventureWorldPack: true,
    }))
  }
  return []
}

export function adventureFallbackChainForTheme(identity = {}, storyState = {}) {
  void storyState
  const themeMeta = themeChoices.find((theme) => theme.id === identity.themeId || theme.id === identity.subThemeId)
    || { id: identity.themeId || identity.subThemeId || identity.themeFamily || 'adventure', label: identity.label || 'Adventure' }
  const pack = buildAdventureWorldPack(themeMeta)
  return pack.problems[0]
}

export function estimateAdventureStoryCombinations(themes = themeChoices) {
  return themes.reduce((total, theme) => total + buildAdventureWorldPack(theme).combinationCount, 0)
}

export function validateAdventureWorldPack(pack = {}) {
  const errors = []
  if ((pack.heroes || []).length < MIN_HEROES) errors.push(`${pack.id} has fewer than ${MIN_HEROES} heroes`)
  if ((pack.places || []).length < MIN_SETTINGS) errors.push(`${pack.id} has fewer than ${MIN_SETTINGS} settings`)
  if ((pack.goals || []).length < MIN_GOALS) errors.push(`${pack.id} has fewer than ${MIN_GOALS} goals`)
  if ((pack.problems || []).length < MIN_PROBLEMS) errors.push(`${pack.id} has fewer than ${MIN_PROBLEMS} problems`)
  if ((pack.helpers || []).length < MIN_HELPERS) errors.push(`${pack.id} has fewer than ${MIN_HELPERS} helpers`)
  if ((pack.actions || []).length < MIN_ACTIONS) errors.push(`${pack.id} has fewer than ${MIN_ACTIONS} actions`)
  if ((pack.endings || []).length < MIN_ENDINGS) errors.push(`${pack.id} has fewer than ${MIN_ENDINGS} endings`)
  const allText = [
    ...(pack.goals || []),
    ...(pack.helpers || []),
    ...(pack.places || []),
    ...(pack.actions || []),
    ...(pack.endings || []),
    ...(pack.problems || []).flatMap((chain) => [
      chain.problemSentence,
      ...(chain.attempts || []),
      ...(chain.climaxSentences || []),
      ...(chain.solutionChoices || []),
    ]),
  ].join(' ').toLowerCase()
  ADVENTURE_FORBIDDEN_PHRASES.forEach((phrase) => {
    if (allText.includes(phrase)) errors.push(`${pack.id} includes forbidden phrase "${phrase}"`)
  })
  const familyCount = new Set((pack.problems || []).flatMap((chain) => chain.actionFamilies || [])).size
  if (familyCount < 8) errors.push(`${pack.id} has only ${familyCount} action families`)
  return { ok: errors.length === 0, errors }
}

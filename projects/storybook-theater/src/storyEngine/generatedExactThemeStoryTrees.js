import { themeChoices } from './themeChoices.js'
import { AI_CHOICE_DOCTOR_OVERRIDES } from './aiChoiceDoctorOverrides.js'

const VERSION = 2
const THEME_BY_ID = Object.fromEntries(themeChoices.map((theme) => [theme.id, theme]))

const SNACK_ALLOWED_PROFILES = new Set(['food', 'candy', 'holiday', 'circus'])
const EPIC_PROBLEM_WORD = /\b(?:alien|meteor|storm|dragon|elf|wizard|witch|giant|monster|villain|trickster|pirate|wave|whirlpool|volcano|lava|eruption|robot|glitch|dinosaur|raptor|thunder|wind|cloud|shadow|ghost|creature|mischief|swarm|stampede|blast|quake|flood|avalanche|firework|cannon|comet|asteroid)\b/i
const WEAK_REVEAL_GOAL = /\b(?:finish(?: the)? .*picture reveal|picture reveal|mystery pattern|pattern mystery|solve .* pattern mystery)\b/i
const CHEAP_PREFIX_BLOCKLIST = /\b(?:space|moon|castle|crown|ocean|reef|forest|leaf|dino|dinosaur|lava|volcano|arcade|token|music|song|sports|score|library|shelf|school|class|party|confetti|cake|birthday|rainbow|color|robot|gear|city|street|farm|barn|shadow|puppet|toy|video|game|museum|gallery|garden|bloom|park)\b/i
const DISALLOWED_CARD_PREFIXES_BY_THEME = {
  space: ['moon', 'space'],
  spaceSchool: ['moon', 'space'],
  spaceBattle: ['moon', 'space'],
  arcade: ['arcade', 'token'],
  videoGame: ['video', 'game'],
  lavaLand: ['lava'],
  volcano: ['volcano', 'lava'],
  rainbow: ['rainbow', 'color'],
  shadow: ['shadow', 'puppet'],
  toy: ['toy'],
  toyStore: ['toy', 'toyshop'],
}

const EPIC_BLOCKERS_BY_PROFILE = {
  space: ['mischief alien', 'comet cloud', 'moon meteor', 'star storm', 'crater giant', 'rocket trickster'],
  castle: ['grumpy dragon', 'sneaky crown thief', 'tower storm', 'gate giant', 'sleepy spell', 'royal mix up'],
  ocean: ['whirlpool wave', 'bubble monster', 'sneaky seaweed swirl', 'grumpy crab', 'reef rumble', 'splash storm'],
  forest: ['stomping pine giant', 'leaf whirlwind', 'mushroom trickster', 'acorn avalanche', 'shadow owl', 'muddy creek rush'],
  future: ['glitch storm', 'runaway robot', 'laser fog', 'hover jam', 'spark cloud', 'gear gobbler'],
  jungle: ['vine monster', 'banana whirlwind', 'roaring rain cloud', 'mudslide splash', 'monkey mischief', 'leaf tiger shadow'],
  desert: ['sand twister', 'mummy breeze', 'cactus giant', 'mirage monster', 'dune tumble', 'oasis splash storm'],
  cold: ['snow swirl', 'ice giant', 'penguin rush', 'frost puff', 'snowball tumble', 'avalanche fluff'],
  dinosaur: ['baby dino stomp', 'mud volcano', 'fern muncher', 'raptor shadow', 'fossil dust storm', 'egg wobble rumble'],
  farm: ['goat stampede', 'hay tornado', 'mud puddle splash', 'tractor hiccup', 'chicken parade rush', 'barn wind'],
  city: ['traffic light storm', 'puddle geyser', 'bus rush', 'park squirrel scramble', 'mural splash', 'street drum boom'],
  school: ['crayon tornado', 'book tower tumble', 'paint splash wave', 'puzzle dragon', 'desk drum boom', 'paper airplane storm'],
  animals: ['playful paw stampede', 'feather storm', 'bowl splash', 'nest scramble', 'tail swish rush', 'zoo gate rumble'],
  circus: ['popcorn cyclone', 'tumbling clown swirl', 'balloon burst wave', 'trapeze wind', 'spotlight storm', 'juggling giant'],
  candy: ['gumdrop giant', 'sprinkle storm', 'lollipop dragon', 'taffy twist', 'sugar cloud', 'chocolate river rush'],
  superhero: ['silly villain', 'cape storm', 'tower tumble', 'robot troublemaker', 'shadow puff', 'badge blast'],
  pirate: ['sneaky pirate rival', 'cannon puff cloud', 'wave monster', 'treasure crab', 'sail storm', 'island rumble'],
  robot: ['runaway robot', 'gear gobbler', 'beep storm', 'spark cloud', 'bolt avalanche', 'metal hiccup'],
  magic: ['grumpy elf', 'wand storm', 'spell cloud', 'potion bubble monster', 'floating hat swarm', 'castle spell twist'],
  transport: ['runaway signal', 'ticket tornado', 'wheel rumble', 'bridge splash', 'whistle storm', 'baggage avalanche'],
  sports: ['scoreboard storm', 'ball stampede', 'cone cyclone', 'team flag gust', 'whistle blast', 'goal net dragon'],
  music: ['note storm', 'drum thunder', 'microphone echo monster', 'stage light swirl', 'rhythm mix up', 'song cloud'],
  food: ['pizza bubble', 'sprinkle storm', 'rolling dough wave', 'sauce splash', 'hungry oven hiccup', 'kitchen whirlwind'],
  weather: ['thunder cloud', 'rain rush', 'wind dragon', 'puddle geyser', 'sunbeam blast', 'rainbow storm'],
  holiday: ['gift wrap whirlwind', 'cookie sprinkle storm', 'bell blast', 'snow sparkle gust', 'reindeer rush', 'light tangle'],
  toy: ['toy tower tumble', 'block monster', 'pretend tea splash', 'doll blanket storm', 'puzzle dragon', 'train rug rumble'],
  dream: ['pillow cloud giant', 'moonbeam storm', 'blanket wave', 'sleepy star swarm', 'dream dragon', 'lullaby gust'],
  cave: ['echo monster', 'crystal rumble', 'pebble avalanche', 'lantern shadow', 'bat breeze', 'glow moss storm'],
  construction: ['cone cyclone', 'brick avalanche', 'crane swing storm', 'paint splash', 'toolbox tumble', 'cement bubble'],
  game: ['pixel villain', 'joystick storm', 'ticket blast', 'level blocker', 'sprite glitch', 'bonus round monster'],
  library: ['page tornado', 'bookmark dragon', 'whisper storm', 'puppet crowd rush', 'book cart rumble', 'rhyme gobbler'],
  museum: ['statue sneeze', 'fossil dust storm', 'frame tumble', 'echo monster', 'treasure case rumble', 'gallery shadow'],
  rainbow: ['color storm', 'prism dragon', 'paint wave', 'sparkle swarm', 'cloud whirl', 'sunbeam blast'],
  shadow: ['shadow monster', 'puppet string storm', 'lamp puff', 'moon curtain swirl', 'shape trickster', 'blanket shadow wave'],
}

const PROFILE_TEXT_REPLACEMENTS = {
  space: [
    [/\bspace snack tray\b/gi, 'comet sample tray'],
    [/\bshare moon snacks\b/gi, 'sort moon rocks'],
    [/\bpack the astronaut snack tray\b/gi, 'pack the rover sample tray'],
    [/\bsnack stars\b/gi, 'moon rocks'],
    [/\bsnack helmets\b/gi, 'astronaut helmets'],
    [/\bfloating snacks\b/gi, 'Floating Moon Rocks'],
    [/\bhelmet-pile\b/gi, 'helmet-pile'],
  ],
  dinosaur: [
    [/\bfern snack stump\b/gi, 'fern feeding stump'],
    [/\bshare leafy dino snacks\b/gi, 'feed the baby dino leaves'],
    [/\bfern snacks\b/gi, 'fern leaves'],
    [/\bSnack Scoop\b/g, 'Leaf Scoop'],
  ],
  ocean: [
    [/\bsandy snack cove\b/gi, 'sandy shell cove'],
    [/\bshare a sea snack picnic\b/gi, 'sort a shell picnic'],
    [/\bsnack shells\b/gi, 'picnic shells'],
  ],
  forest: [
    [/\bacorn snack stump\b/gi, 'acorn sorting stump'],
    [/\bshare acorn snacks\b/gi, 'sort acorn cups'],
  ],
  future: [
    [/\bfuture snack printer\b/gi, 'future shape printer'],
    [/\bprint tiny future snacks\b/gi, 'print tiny gear shapes'],
    [/\bsnack puffs\b/gi, 'gear puffs'],
    [/\bprinter tray\b/gi, 'shape tray'],
  ],
  jungle: [
    [/\bbanana snack stump\b/gi, 'banana peel stump'],
  ],
  cold: [
    [/\bmitten snack table\b/gi, 'mitten sorting table'],
    [/\bshare mitten snacks\b/gi, 'sort mitten cups'],
  ],
  farm: [
    [/\bbarn snack table\b/gi, 'barn hay table'],
    [/\bhay snacks\b/gi, 'hay bundles'],
    [/\bknows farm snacks\b/gi, 'knows farm hay'],
  ],
  city: [
    [/\bpark snack table\b/gi, 'park flower table'],
    [/\bshare park snacks\b/gi, 'plant park flowers'],
    [/\bsnack cups\b/gi, 'flower cups'],
  ],
  animals: [
    [/\bsnack bowl spot\b/gi, 'feeding bowl spot'],
    [/\bSnack Helper\b/g, 'Feeding Helper'],
    [/\bsnack bowls\b/gi, 'feeding bowls'],
    [/\bat the snack spot\b/gi, 'at the feeding spot'],
  ],
  superhero: [
    [/\bshare hero snacks\b/gi, 'sort hero supplies'],
    [/\bsnack capes\b/gi, 'hero capes'],
    [/\broof snacks\b/gi, 'roof supplies'],
  ],
  pirate: [
    [/\bshell snack table\b/gi, 'shell sorting table'],
    [/\bshare shell snacks\b/gi, 'sort shell treasures'],
  ],
  robot: [
    [/\bbolt snack bench\b/gi, 'bolt sorting bench'],
    [/\bshare bolt snacks\b/gi, 'sort shiny bolts'],
    [/\bsnack cups\b/gi, 'bolt cups'],
  ],
  transport: [
    [/\btravel snack bench\b/gi, 'signal bench'],
    [/\bshare travel snacks\b/gi, 'sort travel tickets'],
    [/\bsnack cups\b/gi, 'ticket cups'],
    [/\btravel bench\b/gi, 'signal bench'],
  ],
  sports: [
    [/\bshare halftime snacks\b/gi, 'fill water bottles'],
    [/\bSnack Bottles\b/g, 'Water Bottles'],
  ],
  weather: [
    [/\braindrop snack porch\b/gi, 'rain gauge porch'],
    [/\bshare raindrop snacks\b/gi, 'watch raindrop cups'],
    [/\bsnack cups\b/gi, 'rain cups'],
  ],
  toy: [
    [/\bpretend snack table\b/gi, 'pretend tea table'],
    [/\bshare pretend snacks\b/gi, 'set pretend cups'],
  ],
  dream: [
    [/\bmoon snack blanket\b/gi, 'moon pillow blanket'],
    [/\bshare moon snacks\b/gi, 'arrange moon pillows'],
    [/\bmoon snack cups\b/gi, 'moon cups'],
  ],
  cave: [
    [/\bpebble snack shelf\b/gi, 'pebble sorting shelf'],
    [/\bshare pebble snacks\b/gi, 'sort pebble shapes'],
    [/\bsnack cups\b/gi, 'pebble cups'],
  ],
  sky: [
    [/\bsky snack cloud\b/gi, 'kite cloud shelf'],
    [/\bshare sky snacks\b/gi, 'sort sky ribbons'],
    [/\bsnack stars\b/gi, 'sky ribbons'],
  ],
  construction: [
    [/\blunch bench\b/gi, 'toolbox bench'],
    [/\bshare lunch snacks\b/gi, 'sort toolbox bolts'],
    [/\blunch cups\b/gi, 'bolt cups'],
  ],
  game: [
    [/\bPrize Counter Cook\b/g, 'Prize Counter Keeper'],
  ],
  library: [
    [/\bpage flowers\b/gi, 'loose bookmarks'],
    [/\bPage Flowers\b/g, 'Bookmark Tumble'],
    [/\bpage-flowers\b/gi, 'bookmark-tumble'],
    [/\bdrooped on the shelf\b/gi, 'tumbled across the page shelf'],
    [/\bgrowing\b/gi, 'neat'],
  ],
}

function replaceProfileText(value, profileKey) {
  if (typeof value !== 'string') return value
  let text = value
  ;(PROFILE_TEXT_REPLACEMENTS[profileKey] || []).forEach(([pattern, replacement]) => {
    text = text.replace(pattern, replacement)
  })
  text = text
    .replace(/\bmixed beats\b/gi, 'jumbled taps')
    .replace(/\bMixed Beats\b/g, 'Jumbled Taps')
    .replace(/\bbouncy\b/gi, 'springy')
    .replace(/\bbouncing\b/gi, 'hopping')
    .replace(/\bbounce\b/gi, 'hop')
    .replace(/\bwobbly\b/gi, 'tilting')
    .replace(/\bwobbling\b/gi, 'tilting')
    .replace(/\bwobbled\b/gi, 'tilted')
    .replace(/\bwobble\b/gi, 'tilt')
    .replace(/\bwiggly\b/gi, 'squirmy')
    .replace(/\bwiggling\b/gi, 'squirming')
    .replace(/\bwiggled\b/gi, 'squirmed')
  if (!SNACK_ALLOWED_PROFILES.has(profileKey)) {
    text = text
      .replace(/\bsnack cart\b/gi, 'ticket cart')
      .replace(/\bsnack tray\b/gi, 'supply tray')
      .replace(/\bsnack table\b/gi, 'sorting table')
      .replace(/\bsnack bench\b/gi, 'sorting bench')
      .replace(/\bsnack shelf\b/gi, 'sorting shelf')
      .replace(/\bsnack porch\b/gi, 'rain porch')
      .replace(/\bsnack cloud\b/gi, 'kite cloud')
      .replace(/\bsnack blanket\b/gi, 'pillow blanket')
      .replace(/\bsnack room\b/gi, 'play room')
      .replace(/\bsnack spot\b/gi, 'sorting spot')
      .replace(/\bsnacks\b/gi, 'supplies')
      .replace(/\bsnack\b/gi, 'supply')
  }
  if (!['holiday', 'circus'].includes(profileKey)) {
    text = text.replace(/\bparade\b/gi, 'line')
  }
  return text
}

function replaceProfileValue(value, profileKey) {
  if (Array.isArray(value)) return value.map((item) => replaceProfileValue(item, profileKey))
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, replaceProfileValue(item, profileKey)]))
  }
  return replaceProfileText(value, profileKey)
}

const PROFILE_BY_ID = {
  space: 'space',
  spaceSchool: 'space',
  alienPlanet: 'space',
  spaceBattle: 'space',

  castle: 'castle',
  knight: 'castle',
  castleGarden: 'castle',
  underSeaCastle: 'castle',

  ocean: 'ocean',
  underwaterCity: 'ocean',
  boat: 'ocean',
  island: 'ocean',
  water: 'ocean',

  forest: 'forest',
  garden: 'forest',
  park: 'forest',
  magicForest: 'forest',
  explorer: 'forest',
  mountain: 'forest',
  nature: 'forest',
  day: 'forest',

  future: 'future',
  cyberWorld: 'future',
  timeTravel: 'future',
  time: 'future',

  jungle: 'jungle',
  desert: 'desert',

  arctic: 'cold',
  iceWorld: 'cold',
  snow: 'cold',
  iceKingdom: 'cold',
  cold: 'cold',

  volcano: 'lava',
  lavaLand: 'lava',
  fire: 'lava',

  dinosaur: 'dinosaur',
  farm: 'farm',

  city: 'city',
  police: 'city',
  fireStation: 'city',
  hiddenVillage: 'city',
  village: 'city',
  community: 'city',

  school: 'school',
  library: 'library',

  zoo: 'animals',
  petWorld: 'animals',
  birdWorld: 'animals',
  bugWorld: 'animals',
  animals: 'animals',

  circus: 'circus',
  candy: 'candy',
  sweet: 'candy',

  superhero: 'superhero',
  villain: 'superhero',
  rescueMission: 'superhero',
  hero: 'superhero',
  help: 'superhero',

  pirate: 'pirate',
  treasureHunt: 'pirate',
  adventure: 'pirate',

  robot: 'robot',
  robotFactory: 'robot',

  magic: 'magic',
  fairy: 'magic',
  dragon: 'magic',
  magicSchool: 'magic',
  wizardTower: 'magic',

  train: 'transport',
  airplane: 'transport',
  car: 'transport',
  trainStation: 'transport',
  airport: 'transport',
  travel: 'transport',

  sports: 'sports',
  soccer: 'sports',
  basketball: 'sports',
  baseball: 'sports',

  music: 'music',
  band: 'music',
  dance: 'music',

  food: 'food',
  pizza: 'food',
  icecream: 'food',

  weather: 'weather',
  rain: 'weather',
  sun: 'weather',
  sky: 'sky',
  cloudCity: 'sky',

  holiday: 'holiday',
  halloween: 'holiday',
  christmas: 'holiday',
  easter: 'holiday',
  party: 'holiday',
  birthday: 'holiday',
  fun: 'holiday',

  toy: 'toy',
  toyStore: 'toy',

  dream: 'dream',
  night: 'dream',
  dark: 'dream',

  cave: 'cave',
  lab: 'science',
  science: 'science',
  hospital: 'care',
  care: 'care',
  construction: 'construction',
  build: 'construction',
  arcade: 'game',
  videoGame: 'game',
  game: 'game',
  museum: 'museum',
  history: 'museum',
  rainbow: 'rainbow',
  color: 'rainbow',
  shadow: 'shadow',
}

const HELPERS_BY_PROFILE = {
  space: ['Moon Mechanic', 'Star Scout', 'Rover Driver', 'Planet Painter', 'Alien Cook', 'Glow Keeper'],
  castle: ['Crown Keeper', 'Garden Knight', 'Tower Builder', 'Dragon Keeper', 'Royal Painter', 'Trumpet Coach'],
  ocean: ['Dolphin Drummer', 'Coral Keeper', 'Shell Builder', 'Sea Turtle', 'Bubble Painter', 'Reef Ranger'],
  forest: ['Leaf Keeper', 'Acorn Builder', 'Moss Painter', 'Bird Drummer', 'Creek Ranger', 'Garden Keeper'],
  future: ['Robot Tuner', 'Hover Mechanic', 'Light Builder', 'Pattern Painter', 'Friendly Coder', 'Glow Engineer'],
  jungle: ['Vine Climber', 'Parrot Coach', 'Rainforest Keeper', 'Flower Keeper', 'Leaf Painter', 'Monkey Builder'],
  desert: ['Cactus Keeper', 'Camel Keeper', 'Oasis Builder', 'Sand Painter', 'Pebble Sorter', 'Sun Shade Coach'],
  cold: ['Snow Keeper', 'Penguin Coach', 'Ice Painter', 'Crystal Builder', 'Mitten Coach', 'Snowflake Keeper'],
  lava: ['Murray the Geologist', 'Rock Builder', 'Steam Watcher', 'Safety Builder', 'Volcano Scout', 'Pebble Sorter'],
  dinosaur: ['Paleontologist', 'Dino Keeper', 'Valley Ranger', 'Fossil Painter', 'Nest Keeper', 'Leaf Coach'],
  farm: ['Barn Keeper', 'Seed Planter', 'Hay Builder', 'Chicken Coach', 'Garden Farmer', 'Puddle Painter'],
  city: ['Street Worker', 'Park Keeper', 'Bus Driver', 'Light Keeper', 'Community Builder', 'Safety Coach'],
  school: ['Classroom Teacher', 'Book Builder', 'Crayon Coach', 'Shelf Keeper', 'Music Teacher', 'Class Painter'],
  animals: ['Animal Keeper', 'Feeding Keeper', 'Nest Builder', 'Feather Painter', 'Paw Coach', 'Gentle Keeper'],
  circus: ['Ringmaster', 'Popcorn Painter', 'Tent Builder', 'Juggle Coach', 'Drum Coach', 'Tumble Coach'],
  candy: ['Candy Cook', 'Sprinkle Baker', 'Lollipop Painter', 'Sugar Builder', 'Gumdrop Coach', 'Treat Keeper'],
  superhero: ['Cape Coach', 'Shield Builder', 'City Builder', 'Badge Painter', 'Team Captain', 'Kindness Keeper'],
  pirate: ['Sail Captain', 'Shell Captain', 'Deck Builder', 'Parrot Coach', 'Treasure Keeper', 'Flag Painter'],
  robot: ['Robot Tuner', 'Gear Painter', 'Friendly Coder', 'Glow Builder', 'Circuit Tuner', 'Pattern Coach'],
  magic: ['Spell Coach', 'Sparkle Painter', 'Wand Coach', 'Potion Stirrer', 'Cloud Builder', 'Garden Fairy'],
  transport: ['Conductor', 'Pilot Coach', 'Road Painter', 'Station Builder', 'Safety Coach', 'Travel Keeper'],
  sports: ['Coach', 'Team Captain', 'Referee', 'Scorekeeper', 'Gear Manager', 'Warmup Coach'],
  music: ['Beat Coach', 'Stage Manager', 'Note Painter', 'Drum Coach', 'Song Teacher', 'Rhythm Keeper'],
  food: ['Snack Cook', 'Bowl Cook', 'Sprinkle Painter', 'Tray Builder', 'Recipe Coach', 'Cafe Keeper'],
  weather: ['Cloud Watcher', 'Rainbow Painter', 'Wind Coach', 'Sun Keeper', 'Rain Builder', 'Sky Watcher'],
  holiday: ['Party Planner', 'Gift Painter', 'Cookie Baker', 'Light Keeper', 'Balloon Coach', 'Game Host'],
  toy: ['Toy Builder', 'Block Builder', 'Doll Coach', 'Puzzle Painter', 'Shelf Keeper', 'Play Coach'],
  dream: ['Cloud Keeper', 'Pillow Painter', 'Star Keeper', 'Sleepy Coach', 'Blanket Builder', 'Moon Keeper'],
  cave: ['Cave Painter', 'Crystal Keeper', 'Echo Coach', 'Rock Builder', 'Lantern Keeper', 'Pebble Sorter'],
  sky: ['Cloud Watcher', 'Kite Coach', 'Rainbow Painter', 'Bird Watcher', 'Sun Keeper', 'Wind Builder'],
  science: ['Lab Scientist', 'Beaker Coach', 'Bubble Painter', 'Magnet Builder', 'Robot Engineer', 'Safety Scientist'],
  care: ['Nurse', 'Bandage Coach', 'Comfort Builder', 'Teddy Nurse', 'Care Keeper', 'Soft Song Coach'],
  construction: ['Crane Operator', 'Cone Coach', 'Brick Builder', 'Paint Planner', 'Safety Builder', 'Tool Coach'],
  game: ['Game Coach', 'Pixel Painter', 'Joystick Guide', 'Token Sorter', 'Level Keeper', 'Prize Counter Keeper'],
  library: ['Librarian', 'Page Painter', 'Shelf Builder', 'Story Coach', 'Quiet Keeper', 'Library Keeper'],
  museum: ['Museum Curator', 'Frame Painter', 'Dino Keeper', 'Statue Coach', 'Gallery Builder', 'Artifact Keeper'],
  rainbow: ['Rainbow Painter', 'Color Keeper', 'Cloud Coach', 'Prism Builder', 'Sparkle Keeper', 'Sunbeam Painter'],
  shadow: ['Puppet Maker', 'Lamp Coach', 'Curtain Painter', 'Stage Builder', 'Shape Keeper', 'Shadow Keeper'],
}

function clean(value = '') {
  return String(value || '').replace(/\s+/g, ' ').trim()
}

function lower(value = '') {
  return clean(value).toLowerCase()
}

function themeRefForId(themeId = '') {
  return THEME_BY_ID[themeId] || { id: themeId }
}

function titleCase(value = '') {
  return clean(value).replace(/\b[a-z]/g, (letter) => letter.toUpperCase())
}

function slugify(value = '') {
  return lower(value).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'story'
}

function stableHash(value = '') {
  let hash = 2166136261
  const text = String(value || '')
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index)
    hash = Math.imul(hash, 16777619)
  }
  return hash >>> 0
}

function stripArticle(value = '') {
  return clean(value).replace(/^(?:a|an|the)\s+/i, '')
}

const THEME_CARD_OWNERS = {
  space: 'Comet',
  castle: 'Crown',
  ocean: 'Reef',
  forest: 'Leaf',
  future: 'Hover',
  jungle: 'Vine',
  desert: 'Cactus',
  arctic: 'Snowcap',
  iceWorld: 'Igloo',
  volcano: 'Crater',
  dinosaur: 'Fossil',
  farm: 'Barn',
  city: 'Street',
  school: 'Class',
  zoo: 'Safari',
  circus: 'Tent',
  candy: 'Gumdrop',
  superhero: 'Cape',
  villain: 'Sneaky',
  pirate: 'Anchor',
  robot: 'Bot',
  magic: 'Spell',
  fairy: 'Sparkle',
  dragon: 'Scale',
  knight: 'Shield',
  train: 'Rail',
  airplane: 'Runway',
  car: 'Road',
  boat: 'Harbor',
  sports: 'Team',
  soccer: 'Goal',
  basketball: 'Hoop',
  baseball: 'Dugout',
  music: 'Melody',
  band: 'Bandstand',
  dance: 'Dancefloor',
  food: 'Kitchen',
  pizza: 'Pizza',
  icecream: 'Sundae',
  weather: 'Stormy',
  rain: 'Puddle',
  snow: 'Snowflake',
  sun: 'Sunbeam',
  holiday: 'Gift',
  halloween: 'Pumpkin',
  christmas: 'Stocking',
  easter: 'Egg',
  spaceSchool: 'Astroclass',
  underwaterCity: 'Coralcity',
  toy: 'Playbox',
  dream: 'Dream',
  night: 'Bedtime',
  day: 'Morning',
  mountain: 'Ridge',
  island: 'Lagoon',
  cave: 'Crystal',
  sky: 'Cloud',
  alienPlanet: 'Alien',
  timeTravel: 'Clock',
  lab: 'Beaker',
  hospital: 'Clinic',
  fireStation: 'Engine',
  police: 'Officer',
  construction: 'Buildyard',
  magicSchool: 'Charmclass',
  wizardTower: 'Wand',
  petWorld: 'Paw',
  birdWorld: 'Feather',
  bugWorld: 'Beetle',
  spaceBattle: 'Galaxy',
  treasureHunt: 'Gem',
  rescueMission: 'Beacon',
  explorer: 'Compass',
  trainStation: 'Depot',
  airport: 'Terminal',
  castleGarden: 'Rose',
  magicForest: 'Enchanted',
  hiddenVillage: 'Lantern',
  robotFactory: 'Gearshop',
  cyberWorld: 'Neon',
  lavaLand: 'Ember',
  iceKingdom: 'Frost',
  underSeaCastle: 'Seacrown',
  cloudCity: 'Nimbus',
  toyStore: 'Wonderbox',
  arcade: 'Jackpot',
  videoGame: 'Pixel',
  library: 'Story',
  museum: 'Gallery',
  garden: 'Bloom',
  park: 'Playground',
  party: 'Confetti',
  birthday: 'Cake',
  rainbow: 'Prism',
  shadow: 'Silhouette',
}

function cheapPrefixWords(theme = {}) {
  const themeWords = lower(theme.label || theme.id || '')
    .replace(/\b(?:world|land|theme|adventure|station|city|school)\b/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
  return new Set([
    ...themeWords,
    lower(ownerWord(theme.id || '') || ''),
  ].filter(Boolean))
}

function disallowedCardPrefixes(theme = {}) {
  return new Set([
    ...cheapPrefixWords(theme),
    ...(DISALLOWED_CARD_PREFIXES_BY_THEME[theme.id] || []),
  ].map((word) => lower(word)).filter(Boolean))
}

function stripCheapThemePrefix(value = '', theme = {}) {
  const text = clean(value)
  const parts = text.split(/\s+/).filter(Boolean)
  if (parts.length <= 1) return text
  const first = lower(parts[0]).replace(/[^a-z0-9]/g, '')
  if (!first || !disallowedCardPrefixes(theme).has(first)) return text
  return parts.slice(1).join(' ') || text
}

function branchAwareCardLabel(value = '', theme = {}, objectNoun = '') {
  const text = clean(value)
  const words = text.split(/\s+/).filter(Boolean)
  if (words.length <= 1 || !objectNoun) return text
  const first = lower(words[0]).replace(/[^a-z0-9]/g, '')
  if (!disallowedCardPrefixes(theme).has(first)) return text
  return labelFromWords([objectNoun, ...words.slice(1)], text)
}

function polishCardLabel(value = '', theme = {}, fallback = 'Story') {
  const text = stripCheapThemePrefix(value, theme)
    .replace(WEAK_REVEAL_GOAL, fallback)
    .replace(/\b(?:Mystery Pattern|Pattern Mystery|Picture Reveal|Reveal Picture)\b/gi, fallback)
    .replace(/\bMoon Cups?\b/gi, 'Moon Supplies')
    .replace(/\bToken (Jam|Pile|Lanes|Scatter|Mix|Blocks)\b/gi, '$1')
    .replace(/\bColor Sort\b/gi, 'Color Quest')
    .replace(/\bFinish Picture\b/gi, 'Hero Mural')
  return clean(text) || fallback
}

function contextualShortLabel(value = '', theme = {}) {
  return stripArticle(polishCardLabel(value, theme, 'Trouble'))
}

function contextualSettingLabel(value = '', theme = {}) {
  return polishCardLabel(value, theme, 'Story Stage')
}

function contextualGoal(value = '', theme = {}) {
  return polishCardLabel(value, theme, 'start a big adventure')
}

function normalizeVisibleLabel(value = '') {
  return clean(value).toLowerCase()
}

function titleCaseWord(value = '') {
  const text = clean(value).toLowerCase()
  return text ? `${text.charAt(0).toUpperCase()}${text.slice(1)}` : ''
}

function labelFromWords(words = [], fallback = 'Story') {
  const seen = new Set()
  const useful = words
    .map((word) => titleCaseWord(word))
    .filter((word) => word && !seen.has(word.toLowerCase()) && seen.add(word.toLowerCase()))
    .slice(0, 3)
  return useful.length ? useful.join(' ') : fallback
}

function blockerNounForEntry(branch = {}, entry = {}) {
  const theme = themeRefForId(entry.themeId || branch.themeId || '')
  const profileKey = profileKeyFor(theme)
  const blocker = epicBlockerFor(theme, profileKey, branch.id || branch.problemObject || branch.problemLabel || entry.label)
  return significantWords(blocker).at(-1) || 'trouble'
}

function settingNoun(branch = {}) {
  return significantWords(branch.settingLabel || '').at(-1) || 'spot'
}

function actionVerb(words = []) {
  const verb = words.find((word) => /^(?:start|play|make|build|paint|plant|share|drive|ride|open|lead|light|pack|watch|feed|roll|stamp|turn|teach|cross|decorate|water|grow|comfort|fill|wrap|run|kick|shoot|hit|count|splash|fly|mix|read|show|collect|scoop|hang|launch|save|protect|unlock|wake|host|race|win|sort|tap|pull|guide|wave|clap|brush|carry|slide|line|match|tuck|stack|catch|calm|clear|guard|draw)$/.test(word))
  return verb || words[0] || 'start'
}

function helperRoleWord(words = [], fallback = 'helper') {
  return words.find((word) => /^(?:mechanic|scout|driver|painter|cook|keeper|coach|builder|drummer|ranger|tuner|coder|engineer|climber|sorter|planter|farmer|teacher|captain|baker|stirrer|conductor|pilot|worker|referee|scorekeeper|manager|planner|host|maker|scientist|nurse|operator|curator|librarian|guide|counter|watcher|guardian|pal|buddy|tinkerer|choreographer|lighter|stitcher|barista|loosener|doctor|tailor|quill|weaver|pacer|scribe|sergeant|sentinel|steward|scout|brakes|tamer)$/i.test(word))
    || words.find((word) => !/^(?:giant|storm|monster|dragon|alien|meteor|cloud|blast|wave|whirl|swarm|rumble|rush|tornado|blocker|trickster|muncher|volcano|stomp|puffs|rock|seed|bubble|light|helmet|ticket|toys|ball|pixel|note|block|stone|leaves|pads|bones|color|page|card|puppet|cart)$/i.test(word))
    || fallback
}

function significantWords(value = '') {
  return stripArticle(value)
    .replace(/[^a-z0-9\s-]/gi, ' ')
    .split(/\s+/)
    .map((word) => clean(word).toLowerCase())
    .filter((word) => word && !/^(?:a|an|the|to|at|in|on|by|with|and|of|for|from|into|around|little|tiny|soft|gentle|bright|happy|safe|pretend)$/.test(word))
}

function ownerWord(themeId = '') {
  return THEME_CARD_OWNERS[themeId] || titleCaseWord(themeId.replace(/([a-z])([A-Z])/g, '$1 $2').split(/\s+/)[0] || 'Story')
}

function ownedTitleLabel(label = '', themeId = '') {
  const words = significantWords(label)
  const tail = titleCaseWord(words.at(-1) || 'Choice')
  const lead = titleCaseWord(words[0] || '')
  return lead && lead.toLowerCase() !== tail.toLowerCase() ? `${tail} ${lead}` : `${tail} Choice`
}

function ownedSettingLabel(label = '', themeId = '') {
  const words = significantWords(label)
  const tail = words.at(-1) || 'spot'
  const lead = words[0] || 'story'
  return `${tail} ${lead}`
}

function ownedGoalLabel(label = '', themeId = '') {
  const words = significantWords(label)
  const verb = words[0] || 'start'
  const contentWords = words.slice(1)
  const tail = /^(?:drive|ride|fly|steer|roll|sail)$/.test(verb)
    ? contentWords[0] || words.at(-1) || 'adventure'
    : contentWords.at(-1) || words.at(-1) || 'adventure'
  const middle = contentWords.find((word) => word !== tail && !CHEAP_PREFIX_BLOCKLIST.test(word))
  if (/^(?:start|play|make|build|paint|plant|share|drive|ride|open|lead|light|pack|watch|feed|roll|stamp|turn|teach|cross|decorate|water|grow|comfort|fill|wrap|run|kick|shoot|hit|count|splash|fly|mix|read|show|collect|scoop|hang|launch|save|protect|unlock|wake|host|race)$/.test(verb)) {
    return `${verb} ${middle || 'big'} ${tail}`.trim()
  }
  return `${words.slice(-2).join(' ') || 'big adventure'}`.trim()
}

function ownedVisibleLabel(label = '', themeId = '', kind = '') {
  if (!clean(label)) return label
  if (kind === 'setting') return ownedSettingLabel(label, themeId)
  if (kind === 'goal') return ownedGoalLabel(label, themeId)
  return ownedTitleLabel(label, themeId)
}

function disambiguatedVisibleLabel(label = '', kind = '', branch = {}, entry = {}) {
  const theme = themeRefForId(entry.themeId || branch.themeId || '')
  const words = significantWords(label).filter((word) => !disallowedCardPrefixes(theme).has(word))
  const objectNoun = cardObjectNounForTheme(branch.problemObject || branch.problemLabel || 'story', theme)
  const problemNoun = cardObjectNounForTheme(branch.problemLabel || branch.problemObject || 'trouble', theme)
  const stateNoun = titleCaseWord(significantWords(branch.problemState || branch.solvedState || '').at(-1) || '')
  const blockerNoun = blockerNounForEntry(branch, entry)
  const accentNoun = lower(ownerWord(theme.id || '') || blockerNoun)
  const uniqueNoun = accentNoun && accentNoun !== lower(objectNoun) ? accentNoun : blockerNoun
  const placeNoun = settingNoun(branch)
  const lead = words[0] || problemNoun.toLowerCase()
  const tail = words.at(-1) || problemNoun.toLowerCase()
  const objectWord = objectNoun.toLowerCase()
  const problemWord = problemNoun.toLowerCase()
  if (kind === 'goal') {
    return labelFromWords([actionVerb(words), objectWord, uniqueNoun], 'Big Adventure')
  }
  if (kind === 'setting') {
    return labelFromWords([placeNoun, objectWord, uniqueNoun], 'Story Spot')
  }
  if (kind === 'problem') {
    return labelFromWords([blockerNoun, objectWord, uniqueNoun || placeNoun || problemWord], 'Big Trouble')
  }
  if (kind === 'helper') {
    return labelFromWords([objectWord, helperRoleWord(words), uniqueNoun], 'Story Helper')
  }
  if (kind === 'strategy') {
    const family = branch.strategies?.[entry.strategyIndex]?.[1]
    const familyWord = lower(family || '').split(/\s+/).find(Boolean)
    const actionWord = /^(?:rest|spot|map|line|row|sort|tap|pull|guide|wave|clap|brush|carry|slide|match|tuck|stack|catch|calm|paint|build|sing|hum|roll|scoop|pat|hug|count|dot|dots)$/i.test(tail)
      ? tail
      : lead
    return labelFromWords([actionWord || familyWord || 'try', objectWord, uniqueNoun], 'Hero Try')
  }
  return ownedVisibleLabel(label, branch.themeId || '', kind)
}

function collectVisibleEntries(trees = {}) {
  const entries = []
  Object.entries(trees).forEach(([themeId, tree]) => {
    ;(tree.branches || []).forEach((branch, branchIndex) => {
      entries.push({ themeId, branchIndex, kind: 'setting', label: branch.settingLabel })
      entries.push({ themeId, branchIndex, kind: 'goal', label: branch.funGoal })
      entries.push({ themeId, branchIndex, kind: 'problem', label: branch.problemLabel })
      ;(branch.helpers || []).forEach((helper, helperIndex) => {
        entries.push({ themeId, branchIndex, kind: 'helper', helperIndex, label: helper })
      })
      ;(branch.strategies || []).forEach((strategy, strategyIndex) => {
        entries.push({ themeId, branchIndex, kind: 'strategy', strategyIndex, label: strategy?.[0] })
      })
    })
  })
  return entries.filter((entry) => clean(entry.label))
}

function duplicateVisibleEntries(trees = {}) {
  const groups = new Map()
  collectVisibleEntries(trees).forEach((entry) => {
    const key = normalizeVisibleLabel(entry.label)
    const group = groups.get(key) || []
    group.push(entry)
    groups.set(key, group)
  })
  return [...groups.values()].filter((group) => new Set(group.map((entry) => entry.themeId)).size > 1).flat()
}

function setOwnedVisibleLabel(trees = {}, entry = {}) {
  const branch = trees[entry.themeId]?.branches?.[entry.branchIndex]
  if (!branch) return
  const label = disambiguatedVisibleLabel(entry.label, entry.kind, branch, entry)
  if (entry.kind === 'setting') branch.settingLabel = label
  else if (entry.kind === 'goal') branch.funGoal = label
  else if (entry.kind === 'problem') branch.problemLabel = label
  else if (entry.kind === 'helper') branch.helpers[entry.helperIndex] = label
  else if (entry.kind === 'strategy') branch.strategies[entry.strategyIndex][0] = label
}

const HELPER_ROLE_BY_INDEX = ['Guide', 'Maker', 'Planner', 'Friend', 'Engineer', 'Scout']
const STRATEGY_WORD_BY_FAMILY = {
  sorting: 'Sort',
  movement: 'Move',
  build: 'Build',
  sound: 'Sound',
  art: 'Paint',
  care: 'Care',
  guiding: 'Guide',
  light: 'Glow',
  calm: 'Calm',
  nature: 'Grow',
  food: 'Share',
  'pretend play': 'Pretend',
}

function uniquifyChoiceGroup(labels = [], makeReplacement = () => '') {
  const seen = new Map()
  return labels.map((label, index) => {
    const key = normalizeVisibleLabel(label)
    const duplicate = key && seen.has(key)
    seen.set(key, (seen.get(key) || 0) + 1)
    if (!duplicate) return label
    let next = makeReplacement(label, index)
    for (let pass = 0; pass < 3 && seen.has(normalizeVisibleLabel(next)); pass += 1) {
      next = makeReplacement(`${next} ${pass + 2}`, index)
    }
    seen.set(normalizeVisibleLabel(next), 1)
    return next
  })
}

function makeBranchChoiceLabelsUnique(trees = {}) {
  Object.entries(trees).forEach(([themeId, tree]) => {
    ;(tree.branches || []).forEach((branch) => {
      const blockerNoun = blockerNounForEntry(branch, { themeId })
      const accentNoun = lower(ownerWord(themeId) || blockerNoun)
      const uniqueNoun = accentNoun || blockerNoun
      const objectNoun = cardObjectNounForTheme(branch.problemObject || branch.problemLabel || 'story', themeRefForId(themeId))
      branch.helpers = uniquifyChoiceGroup(branch.helpers || [], (_label, helperIndex) => (
        labelFromWords([objectNoun, HELPER_ROLE_BY_INDEX[helperIndex] || 'Helper', uniqueNoun], 'Story Helper')
      ))
      branch.strategies = (branch.strategies || []).map((strategy) => Array.isArray(strategy) ? [...strategy] : strategy)
      const strategyLabels = uniquifyChoiceGroup(
        branch.strategies.map((strategy) => strategy?.[0] || ''),
        (_label, strategyIndex) => {
          const family = branch.strategies[strategyIndex]?.[1]
          return labelFromWords([STRATEGY_WORD_BY_FAMILY[family] || actionVerb(significantWords(_label)), objectNoun, uniqueNoun], 'Hero Try')
        },
      )
      branch.strategies.forEach((strategy, strategyIndex) => {
        if (Array.isArray(strategy)) strategy[0] = strategyLabels[strategyIndex]
      })
    })
  })
  return trees
}

function makeVisibleLabelsThemeOwned(trees = {}) {
  const ownedTrees = JSON.parse(JSON.stringify(trees))
  for (let pass = 0; pass < 8; pass += 1) {
    makeBranchChoiceLabelsUnique(ownedTrees)
    const duplicates = duplicateVisibleEntries(ownedTrees)
    if (!duplicates.length) break
    duplicates.forEach((entry) => setOwnedVisibleLabel(ownedTrees, entry))
  }
  return makeBranchChoiceLabelsUnique(ownedTrees)
}

function singular(value = '') {
  const text = stripArticle(value)
  if (/\b(?:tickets|pixels|notes|blocks|stones|prints|tracks|seeds|cups|shells|bubbles|lights|colors|balls|cards|books|pages|stars|rocks|beads|flags|spots|tiles|cones|tools|drums|chimes|puppets|shadows)\b/i.test(text)) {
    return text.replace(/s\b/i, '')
  }
  return text
}

function cardNoun(object = '') {
  const words = singular(object).split(/\s+/).filter(Boolean)
  return titleCase(words.slice(-1)[0] || 'Story')
}

function cardObjectNoun(object = '') {
  const words = significantWords(singular(object))
  const last = words.at(-1) || ''
  const tailFillers = new Set(['puff', 'puffs', 'color', 'colors', 'beat', 'beats', 'note', 'notes', 'card', 'cards', 'cup', 'cups', 'piece', 'pieces', 'spot', 'spots', 'dot', 'dots', 'turn', 'turns', 'ray', 'rays', 'mark', 'marks', 'line', 'lines'])
  if (words.length > 1 && tailFillers.has(last)) return titleCaseWord(words.at(-2))
  return titleCaseWord(last || 'Story')
}

function cardObjectNounForTheme(object = '', themeRef = {}) {
  const theme = typeof themeRef === 'string' ? { id: themeRef } : themeRef
  const cheap = cheapPrefixWords(theme)
  const preferred = cardObjectNoun(object)
  if (!cheap.has(lower(preferred))) return preferred
  const words = significantWords(singular(object)).filter((word) => !cheap.has(word))
  return titleCaseWord(words.at(-1) || preferred)
}

function stateVerb(object = '') {
  const item = lower(stripArticle(object))
  return /\S+s\b/.test(item) && !/\b(?:grass|glass|class)\b/.test(item) ? 'are' : 'is'
}

function P(id, label, object, state, solved, phrase, options = {}) {
  return { id, label, object, state, solved, phrase, ...options }
}

function D(settings, goals, problems, helperReason, flavor) {
  return { settings, goals, problems, helperReason, flavor }
}

function makeDefaultStrategies(problem, goal) {
  const object = problem.object
  const noun = cardNoun(object)
  const solved = problem.solved
  const objectVerb = stateVerb(object)
  const objectText = lower(object)
  const labels = problem.labels || (() => {
    if (/\b(?:colors?|paint|dots?|arcs?)\b/.test(objectText)) return ['Rainbow Rescue', 'Color River', 'Picture Gate', 'Echo Cheer', 'Sparkle Trail', 'Reveal Rest']
    if (/\b(?:seeds?|flowers?|sprouts?|leaves|plants?)\b/.test(objectText)) return ['Seed Quest', 'Rain Drop Help', 'Garden Ring', 'Grow Song', 'Leaf Map', 'Cozy Nest']
    if (/\b(?:notes?|beats?|drums?|chimes?|bells?|song|sound|rhymes?)\b/.test(objectText)) return ['Beat Quest', 'Quiet Echo', 'Sound Bridge', 'Crowd Cheer', 'Music Map', 'Resting Note']
    if (/\b(?:cups?|bowls?|baskets?|snacks?|treats?|cookies?|food|hay bundles|apples?)\b/.test(objectText)) return [`${noun} Feast`, 'Hero Carry', 'Picnic Gate', 'Cheer Beat', 'Color Map', 'Friend Seats']
    if (/\b(?:blocks?|stones?|rocks?|shells?|gems?|treasures?|crystals?|pebbles?|fossils?)\b/.test(objectText)) return [`${noun} Quest`, 'Treasure Carry', 'Bridge Secret', 'Count Spell', 'Map Trail', 'Lookout Seats']
    return [`${noun} Quest`, 'Hero Carry', 'Secret Spot', 'Echo Cheer', 'Map Trail', 'Cozy Rescue']
  })()
  return [
    [labels[0], 'sorting', `follows the first ${object} clue and lines the rest like a tiny map`, `the ${object} ${objectVerb} ${solved} like a little trail`, `${goal} as the ${object} trail points forward`],
    [labels[1], 'movement', `carries the runaway ${object} back with hero hands`, `the ${object} ${objectVerb} ${solved} where everyone can see`, `${goal} because the ${object} returns to the story spot`],
    [labels[2], 'build', `builds a small secret place for the ${object}`, `the ${object} ${objectVerb} ${solved} inside the secret place`, `${goal} beside the new secret place`],
    [labels[3], 'sound', `starts a call-and-answer cheer beside the ${object}`, `the ${object} ${objectVerb} ${solved} when the cheer lands`, `${goal} with the whole place listening`],
    [labels[4], 'art', `draws a bright map trail around the ${object}`, `the ${object} ${objectVerb} ${solved} inside the map trail`, `${goal} because the map trail shows the way`],
    [labels[5], 'care', `makes a tiny rescue nest for the ${object}`, `the ${object} ${objectVerb} ${solved} in the rescue nest`, `${goal} with the rescue nest nearby`],
  ]
}

const PROFILE_DESIGNS = {
  game: D(
    ['ticket counter', 'claw machine corner', 'skee-ball lane', 'pixel paint screen', 'rhythm game stage', 'joystick level screen'],
    ['win a silly prize', 'play the claw machine', 'roll a skee-ball score', 'paint a player sprite', 'start the bonus song', 'play the prize level'],
    [
      P('ticket-jam', 'Ticket Jam', 'prize tickets', 'jammed', 'sliding', 'jammed inside the ticket counter', { labels: ['Ticket Sort', 'Ticket Pull', 'Token Track', 'Start Beat', 'Pixel Arrows', 'Prize Cup'] }),
      P('plush-pile', 'Plush Pile', 'plush toys', 'piled', 'neat', 'piled under the claw arm', { labels: ['Plush Basket', 'Claw Guide', 'Toy Seats', 'Happy Beep', 'Plush Tags', 'Soft Rest'] }),
      P('ball-lanes', 'Ball Lanes', 'skee-balls', 'mixed', 'lined', 'rolled into the wrong lanes', { labels: ['Ball Sort', 'Ramp Roll', 'Lane Rails', 'Score Clap', 'Dot Lines', 'Soft Catch'] }),
      P('pixel-scatter', 'Pixel Scatter', 'paint pixels', 'scattered', 'bright', 'scattered away from the sprite outline', { labels: ['Pixel Cups', 'Joystick Guide', 'Frame Line', 'Beat Tap', 'Pixel Paint', 'Color Rest'] }),
      P('chime-mix', 'Chime Mix', 'chime notes', 'mixed', 'steady', 'played in a jumble', { labels: ['Note Row', 'Chime Tap', 'Stage Spots', 'Soft Clap', 'Color Notes', 'Quiet Rest'] }),
      P('block-crowd', 'Prize Blocks', 'prize blocks', 'crowded', 'open', 'filled the middle of the game screen', { labels: ['Block Sort', 'Joystick Slide', 'Token Bridge', 'Start Beat', 'Pixel Marks', 'Prize Seats'] }),
    ],
    'knows how arcade games move, beep, and light up',
    ['pixel bright', 'token bright', 'beepy', 'prize happy'],
  ),
  dinosaur: D(
    ['dinosaur valley', 'fossil dig table', 'big leaf grove', 'dino nest corner', 'fern snack stump', 'stomp dance stage'],
    ['make a dino footprint trail', 'make a fossil picture', 'make a baby dino nest', 'share leafy dino snacks', 'start the dino stomp dance', 'show the museum dino bones'],
    [
      P('muddy-prints', 'Muddy Prints', 'dino footprints', 'muddy', 'clear', 'blurred in soft mud', { labels: ['Print Dots', 'Pebble Steps', 'Leaf Marks', 'Stomp Clap', 'Mud Pat', 'Rope Curve'] }),
      P('dusty-fossils', 'Dusty Fossils', 'fossil stones', 'dusty', 'clear', 'hid under soft dig dust', { labels: ['Fossil Sort', 'Brush Path', 'Display Tray', 'Tap Count', 'Dust Dots', 'Soft Cloth'] }),
      P('leaf-nest', 'Leafy Nest', 'nest leaves', 'spread out', 'cozy', 'slid away from the nest', { labels: ['Leaf Sort', 'Nest Guide', 'Twig Ring', 'Quiet Clap', 'Leaf Marks', 'Cozy Pat'] }),
      P('fern-snacks', 'Fern Snacks', 'fern snacks', 'tumbled', 'neat', 'spilled beside the snack stump', { labels: ['Fern Bowls', 'Snack Scoop', 'Leaf Tray', 'Munch Beat', 'Fern Dots', 'Cozy Pile'] }),
      P('mixed-stomp-pads', 'Mixed Stomp Pads', 'stomp pads', 'mixed', 'lined', 'mixed up on the dance stage', { labels: ['Pad Colors', 'Pad Slide', 'Stage Spots', 'Stomp Clap', 'Foot Marks', 'Soft Seats'] }),
      P('bone-display', 'Bone Display', 'dino bones', 'turned around', 'matched', 'faced the wrong way on the museum mat', { labels: ['Bone Match', 'Bone Turn', 'Display Stand', 'Tap Count', 'Bone Dots', 'Soft Mat'] }),
    ],
    'knows gentle dinosaur games and fossil table rules',
    ['leafy', 'stompy', 'fossil bright', 'gentle dino'],
  ),
  lava: D(
    ['lava sample table', 'cool stone yard', 'steam puff ridge', 'glow rock cave', 'ash paint mat', 'volcano helper bench'],
    ['collect a safe lava sample', 'build a cool stone bridge', 'watch tiny steam puffs', 'sort glow rocks', 'paint an ash picture', 'show the volcano helper kit'],
    [
      P('warm-bucket', 'Warm Bucket', 'lava sample', 'too warm', 'safe', 'warmed the pretend bucket', { labels: ['Gold Bucket', 'Rock Scoop', 'Cool Pebbles', 'Slow Count', 'Glow Line', 'Safe Rest'] }),
      P('hot-stones', 'Hot Stones', 'cool stones', 'too warm', 'cool', 'needed a shady resting spot', { labels: ['Stone Sort', 'Shade Slide', 'Cool Ring', 'Slow Count', 'Blue Dots', 'Safe Rest'] }),
      P('steam-puffs', 'Steam Puffs', 'steam puffs', 'puffy', 'clear', 'covered the viewing spot', { labels: ['Puff Sort', 'Steam Fan', 'Rock Window', 'Slow Blow', 'Mist Marks', 'Quiet Rest'] }),
      P('glow-rock-mix', 'Glow Rock Mix', 'glow rocks', 'mixed', 'sorted', 'rolled into mixed piles', { labels: ['Rock Sort', 'Pebble Guide', 'Glow Bowls', 'Rock Tap', 'Color Rings', 'Soft Cloth'] }),
      P('ash-smudges', 'Ash Smudges', 'ash colors', 'smudged', 'bright', 'spread outside the picture shape', { labels: ['Color Sort', 'Ash Sweep', 'Shape Frame', 'Soft Tap', 'Bright Dots', 'Clean Rest'] }),
      P('helper-tools', 'Tool Tangle', 'volcano tools', 'tangled', 'ready', 'tangled on the helper bench', { labels: ['Tool Sort', 'Rope Guide', 'Tool Tray', 'Tap Count', 'Color Tags', 'Safe Spot'] }),
    ],
    'knows safe pretend lava science',
    ['warm', 'rocky', 'steamy', 'safe'],
  ),
  music: D(
    ['practice room rug', 'song stage', 'drum circle', 'xylophone table', 'microphone stand', 'quiet listening corner'],
    ['start the music show', 'play a clear drum beat', 'make a gentle song', 'tap the xylophone pattern', 'share the microphone turn', 'lead a quiet-listening game'],
    [
      P('quiet-notes', 'Quiet Notes', 'music notes', 'too quiet', 'clear', 'whispered too softly', { labels: ['Note Row', 'Volume Wave', 'Stage Spots', 'Slow Clap', 'Color Notes', 'Quiet Rest'] }),
      P('mixed-drums', 'Mixed Drums', 'drum beats', 'mixed', 'steady', 'bumped into each other', { labels: ['Beat Row', 'Drum Tap', 'Drum Spots', 'Slow Clap', 'Beat Dots', 'Soft Rest'] }),
      P('song-cards', 'Song Cards', 'song cards', 'mixed', 'ordered', 'slid out of order', { labels: ['Card Order', 'Song Slide', 'Card Stand', 'Hum Count', 'Music Marks', 'Quiet Spot'] }),
      P('xylophone-colors', 'Color Bars', 'xylophone bars', 'mixed', 'matched', 'sat in the wrong color spots', { labels: ['Bar Match', 'Bar Slide', 'Color Spots', 'Tap Tune', 'Rainbow Marks', 'Soft Rest'] }),
      P('microphone-turns', 'Mic Turns', 'microphone turns', 'crowded', 'open', 'crowded around the stand', { labels: ['Turn Cards', 'Mic Pass', 'Stage Line', 'Name Clap', 'Color Tags', 'Waiting Spot'] }),
      P('listening-bells', 'Soft Bells', 'listening bells', 'too loud', 'gentle', 'rang too loudly for listening time', { labels: ['Bell Row', 'Bell Cover', 'Quiet Spots', 'Soft Clap', 'Blue Marks', 'Listening Rest'] }),
    ],
    'knows how people play instruments gently',
    ['rhythmic', 'warm', 'stage bright', 'sing-along'],
  ),
  space: D(
    ['moon rover road', 'alien picnic spot', 'star garden', 'rocket paint dock', 'planet light stage', 'space snack tray'],
    ['drive the rover to a picnic', 'share moon snacks', 'plant a star garden', 'paint the rocket fins', 'start the space light show', 'pack the astronaut snack tray'],
    [
      P('moon-dust', 'Moon Dust', 'moon dust puffs', 'puffy', 'clear', 'puffed over the rover road'),
      P('floating-snacks', 'Floating Snacks', 'snack stars', 'floating', 'served', 'floated above the tray'),
      P('star-seeds', 'Floating Seeds', 'star seeds', 'floating', 'planted', 'floated above the soil'),
      P('paint-bubbles', 'Paint Bubbles', 'paint bubbles', 'floating', 'painted', 'floated away from the rocket fins'),
      P('zigzag-lights', 'Zigzag Lights', 'star lights', 'zigzagging', 'gentle', 'flashed too fast'),
      P('helmet-pile', 'Helmet Pile', 'snack helmets', 'piled', 'neat', 'covered the snack tray'),
    ],
    'knows how floaty space things move',
    ['floaty', 'moonlit', 'glowing', 'gentle'],
  ),
  ocean: D(
    ['reef stage', 'sandy snack cove', 'coral garden', 'submarine paint wall', 'shell music stage', 'fish dance circle'],
    ['start the reef concert', 'share a sea snack picnic', 'build a coral tower', 'paint the submarine wall', 'play a shell beat', 'start the fish dance'],
    [
      P('popping-bubbles', 'Popping Bubbles', 'music bubbles', 'popping', 'steady', 'popped before the first beat'),
      P('snack-shells', 'Snack Shells', 'snack shells', 'scattered', 'neat', 'scattered across the cove'),
      P('slippery-coral', 'Slippery Coral', 'coral blocks', 'slippery', 'stacked', 'slipped in the current'),
      P('swirly-paint', 'Swirly Paint', 'sea paint', 'swirly', 'bright', 'swirled away from the wall'),
      P('mixed-shells', 'Mixed Shells', 'shell beats', 'mixed', 'steady', 'tapped in the wrong order'),
      P('fast-splashes', 'Fast Splashes', 'dance splashes', 'too fast', 'gentle', 'swirled too quickly'),
    ],
    'knows how ocean bubbles and shells move',
    ['bubbly', 'swishy', 'colorful', 'gentle'],
  ),
  castle: D(
    ['royal courtyard', 'crown table', 'dragon garden', 'tower room', 'trumpet balcony', 'pillow castle spot'],
    ['open the royal picnic', 'decorate the crown table', 'water the dragon flowers', 'build a pillow castle', 'play the trumpet welcome', 'make a cozy tower room'],
    [
      P('cupcake-lean', 'Cupcake Lean', 'royal cupcakes', 'leaning', 'neat', 'leaned across the picnic cloth'),
      P('crown-sparkles', 'Crown Sparkles', 'crown gems', 'scattered', 'matched', 'scattered around the table'),
      P('dragon-flowers', 'Dragon Flowers', 'dragon flowers', 'sleepy', 'growing', 'drooped in the garden'),
      P('pillow-slide', 'Pillow Slide', 'castle pillows', 'sliding', 'stacked', 'slid away from the tower spot'),
      P('trumpet-echo', 'Trumpet Echo', 'trumpet echoes', 'mixed', 'clear', 'bounced in the wrong order'),
      P('blanket-river', 'Blanket River', 'tower blankets', 'spread out', 'cozy', 'covered the room floor'),
    ],
    'knows cozy royal games',
    ['royal', 'cozy', 'brave', 'gentle'],
  ),
  forest: D(
    ['acorn snack stump', 'mossy building log', 'leaf paint table', 'birdsong stump', 'creek play stones', 'flower planting patch'],
    ['share acorn snacks', 'build a moss house', 'paint leaf pictures', 'start a birdsong game', 'step across creek stones', 'plant tiny forest flowers'],
    [
      P('acorn-roll', 'Acorn Roll', 'acorns', 'rolling', 'still', 'rolled away from the stump'),
      P('moss-slide', 'Moss Slide', 'moss blocks', 'sliding', 'stacked', 'slid off the log'),
      P('leaf-colors', 'Leaf Colors', 'leaf colors', 'mixed', 'bright', 'mixed on the paint table'),
      P('birdsong-mix', 'Birdsong Mix', 'birdsong beats', 'mixed', 'clear', 'chirped out of order'),
      P('creek-splash', 'Creek Splash', 'creek stones', 'splashy', 'clear', 'splashed under the stepping spot'),
      P('flower-droop', 'Flower Droop', 'forest flowers', 'sleepy', 'growing', 'drooped in the planting patch'),
    ],
    'knows leafy forest play',
    ['leafy', 'handmade', 'calm', 'musical'],
  ),
  future: D(
    ['robot lab', 'hover bridge', 'glow garden tower', 'drone hangar', 'code street', 'future snack printer'],
    ['teach a robot wave', 'cross the hover bridge', 'light the glow garden', 'park the friendly drone', 'make a code picture', 'print tiny future snacks'],
    [
      P('robot-listen', 'Robot Listen', 'robot ears', 'too quiet', 'clear', 'missed the wave pattern'),
      P('hover-squares', 'Hover Squares', 'hover squares', 'mixed', 'lined', 'floated out of order'),
      P('glow-plants', 'Glow Plants', 'glow plants', 'dim', 'bright', 'blinked softly with no pattern'),
      P('drone-dots', 'Drone Dots', 'landing dots', 'scattered', 'matched', 'scattered around the hangar'),
      P('code-tiles', 'Code Tiles', 'code tiles', 'mixed', 'ordered', 'flipped into mixed rows'),
      P('snack-puffs', 'Snack Puffs', 'snack puffs', 'puffy', 'served', 'puffed above the printer tray'),
    ],
    'knows friendly future tools',
    ['bright', 'inventive', 'friendly', 'useful'],
  ),
  jungle: D(
    ['banana snack stump', 'vine bridge corner', 'parrot music tree', 'leaf paint hut', 'flower rain garden', 'monkey play branch'],
    ['share banana bites', 'make a vine bridge', 'play a parrot rhythm', 'paint jungle leaves', 'water flower cups', 'start a monkey balance game'],
    [
      P('banana-peels', 'Banana Peels', 'banana peels', 'slippery', 'tidy', 'slid across the stump'),
      P('vine-loops', 'Vine Loops', 'vine loops', 'twisted', 'straight', 'twisted around the corner'),
      P('parrot-beats', 'Parrot Beats', 'parrot beats', 'mixed', 'clear', 'squawked in a mixed rhythm'),
      P('leaf-paint', 'Leaf Paint', 'leaf paint', 'drippy', 'bright', 'dripped beside the leaf shapes'),
      P('flower-cups', 'Flower Cups', 'flower cups', 'dry', 'watered', 'drooped in the garden'),
      P('branch-blocks', 'Branch Blocks', 'branch blocks', 'crowded', 'open', 'covered the balance branch'),
    ],
    'knows jungle leaves, vines, and rhythm',
    ['green', 'rainy', 'bouncy', 'friendly'],
  ),
  desert: D(
    ['oasis shade', 'sand art mat', 'cactus flower spot', 'camel bell corner', 'pebble sorting rug', 'sun shade tent'],
    ['share oasis water cups', 'draw sand shapes', 'grow cactus flowers', 'play a camel bell beat', 'sort desert pebbles', 'make a shady rest spot'],
    [
      P('cup-tip', 'Cup Tip', 'water cups', 'tippy', 'steady', 'leaned in the oasis shade'),
      P('sand-swirl', 'Sand Swirl', 'sand shapes', 'swirly', 'clear', 'swirled across the art mat'),
      P('cactus-droop', 'Cactus Droop', 'cactus flowers', 'sleepy', 'growing', 'drooped in the sunny spot'),
      P('bell-mix', 'Bell Mix', 'camel bell beats', 'mixed', 'steady', 'rang in a jumbled rhythm'),
      P('pebble-piles', 'Pebble Piles', 'desert pebbles', 'mixed', 'sorted', 'rolled into mixed piles'),
      P('shade-cloth', 'Shade Cloth', 'shade cloths', 'sliding', 'still', 'slid off the tent poles'),
    ],
    'knows gentle desert shade games',
    ['sunny', 'sandy', 'warm', 'calm'],
  ),
  cold: D(
    ['snow yard', 'ice crystal cave', 'penguin music stage', 'mitten snack table', 'sled play hill', 'snow paint wall'],
    ['make a snow friend', 'light the ice crystals', 'play a penguin beat', 'share mitten snacks', 'slide the little sled', 'paint snow stars'],
    [
      P('snow-lumps', 'Snow Lumps', 'snow lumps', 'lumpy', 'smooth', 'covered the snow friend spot'),
      P('crystal-dim', 'Dim Crystals', 'ice crystals', 'dim', 'bright', 'glowed too softly'),
      P('penguin-beats', 'Penguin Beats', 'penguin beats', 'mixed', 'steady', 'tapped in a mixed rhythm'),
      P('mitten-cups', 'Mitten Cups', 'mitten cups', 'tippy', 'steady', 'leaned on the snack table'),
      P('sled-snow', 'Sled Snow', 'sled snow', 'piled', 'clear', 'piled at the bottom of the hill'),
      P('paint-snow', 'Snow Paint', 'snow paint', 'drippy', 'bright', 'dripped away from the star shapes'),
    ],
    'knows snowy play and cozy hands',
    ['snowy', 'cozy', 'sparkly', 'gentle'],
  ),
  farm: D(
    ['barn snack table', 'seed garden row', 'hay building corner', 'mud paint fence', 'chicken music yard', 'apple basket spot'],
    ['feed the farm friends', 'plant a farm seed row', 'build a farm hay house', 'paint a farm mud picture', 'play a farm chicken cluck beat', 'fill a farm apple basket'],
    [
      P('hay-snacks', 'Hay Snacks', 'hay snacks', 'scattered', 'neat', 'scattered across the table'),
      P('sleepy-seeds', 'Dozy Farm Seeds', 'farm seeds', 'sleepy', 'growing', 'stayed tucked in the soil'),
      P('hay-blocks', 'Hay Blocks', 'hay blocks', 'sliding', 'stacked', 'slid away from the corner'),
      P('mud-drops', 'Mud Drops', 'mud colors', 'drippy', 'bright', 'dripped below the fence picture'),
      P('cluck-mix', 'Cluck Mix', 'cluck beats', 'mixed', 'steady', 'clucked out of order'),
      P('apple-roll', 'Apple Roll', 'apples', 'rolling', 'still', 'rolled away from the basket'),
    ],
    'knows farm snacks, seeds, and animal sounds',
    ['barn warm', 'muddy', 'sunny', 'friendly'],
  ),
  city: D(
    ['park snack table', 'city flower box', 'mural wall', 'bus stop mat', 'street music corner', 'community play plaza'],
    ['share park snacks', 'water city flowers', 'paint a friendly mural', 'make the bus stop cozy', 'play a street beat', 'open the play plaza'],
    [
      P('snack-cups', 'Snack Cups', 'snack cups', 'tippy', 'steady', 'leaned on the park table'),
      P('flower-box', 'Flower Box', 'city flowers', 'droopy', 'growing', 'drooped in the box'),
      P('mural-colors', 'Mural Colors', 'mural colors', 'mixed', 'bright', 'mixed outside the picture shapes'),
      P('bus-cushions', 'Bus Cushions', 'bus cushions', 'scattered', 'neat', 'scattered on the stop mat'),
      P('street-beats', 'Street Beats', 'street beats', 'mixed', 'clear', 'tapped in a jumble'),
      P('play-tiles', 'Plaza Tiles', 'plaza tiles', 'crowded', 'open', 'covered the plaza middle'),
    ],
    'knows friendly city places',
    ['busy', 'bright', 'neighborly', 'safe'],
  ),
  school: D(
    ['story rug', 'crayon table', 'block shelf', 'music rug', 'bean cup garden', 'puzzle floor'],
    ['read a class story', 'draw a crayon picture', 'build a block tower', 'play a class rhythm', 'grow bean sprouts', 'finish a floor puzzle'],
    [
      P('book-pages', 'Book Pages', 'book pages', 'mixed', 'ordered', 'slid out of story order'),
      P('crayon-colors', 'Crayon Colors', 'crayons', 'mixed', 'matched', 'rolled into the wrong color cups'),
      P('block-spill', 'Block Spill', 'blocks', 'scattered', 'stacked', 'spread across the shelf rug'),
      P('rhythm-cards', 'Rhythm Cards', 'rhythm cards', 'mixed', 'steady', 'flipped into the wrong beat order'),
      P('bean-droop', 'Bean Droop', 'bean sprouts', 'sleepy', 'growing', 'drooped in the cups'),
      P('puzzle-pieces', 'Puzzle Pieces', 'puzzle pieces', 'crowded', 'open', 'covered the puzzle floor'),
    ],
    'knows classroom stories and gentle games',
    ['classroom', 'crayon bright', 'cozy', 'curious'],
  ),
  animals: D(
    ['snack bowl spot', 'nest corner', 'paw paint table', 'soft play pen', 'animal care rug', 'feather music branch'],
    ['fill the snack bowls', 'make a cozy nest', 'paint paw prints', 'open the soft play pen', 'brush the care rug', 'play a feather beat'],
    [
      P('bowl-spill', 'Bowl Spill', 'snack bowls', 'tippy', 'steady', 'leaned at the snack spot'),
      P('nest-straw', 'Nest Straw', 'nest straw', 'spread out', 'cozy', 'spread away from the nest corner'),
      P('paw-paint', 'Paw Paint', 'paw paint', 'smudged', 'bright', 'smudged beside the paw shapes'),
      P('play-toys', 'Play Toys', 'play toys', 'crowded', 'open', 'filled the soft play pen'),
      P('rug-fuzz', 'Rug Fuzz', 'care rug fuzz', 'messy', 'smooth', 'covered the care rug'),
      P('feather-beats', 'Feather Beats', 'feather beats', 'mixed', 'steady', 'fluttered in mixed taps'),
    ],
    'knows gentle animal care',
    ['soft', 'friendly', 'cozy', 'gentle'],
  ),
  circus: D(
    ['big top ring', 'popcorn snack tent', 'poster paint stand', 'drum roll stage', 'soft tumble mat', 'juggling ball basket'],
    ['start the big top show', 'share popcorn cups', 'paint a circus poster', 'play a drum roll', 'make a tumble mat game', 'sort juggling balls'],
    [
      P('ring-spots', 'Ring Spots', 'ring spots', 'mixed', 'lined', 'mixed around the big top ring'),
      P('popcorn-cups', 'Popcorn Cups', 'popcorn cups', 'tippy', 'steady', 'leaned inside the snack tent'),
      P('poster-colors', 'Poster Colors', 'poster colors', 'drippy', 'bright', 'dripped under the poster'),
      P('drum-rolls', 'Drum Rolls', 'drum rolls', 'mixed', 'steady', 'rumbled in the wrong order'),
      P('mat-pillows', 'Mat Pillows', 'mat pillows', 'scattered', 'soft', 'scattered across the tumble mat'),
      P('juggle-balls', 'Juggle Balls', 'juggling balls', 'rolling', 'still', 'rolled out of the basket'),
    ],
    'knows safe circus show play',
    ['showy', 'gentle', 'silly', 'bright'],
  ),
  candy: D(
    ['cupcake snack shop', 'lollipop garden', 'gumdrop sorting table', 'frosting art mat', 'candy music stage', 'marshmallow play yard'],
    ['share cupcake bites', 'grow lollipop flowers', 'sort gumdrops', 'paint frosting swirls', 'play a candy beat', 'make a marshmallow game'],
    [
      P('cupcake-tops', 'Cupcake Tops', 'cupcake tops', 'tippy', 'steady', 'leaned at the shop counter'),
      P('lollipop-droop', 'Lollipop Droop', 'lollipop flowers', 'sleepy', 'growing', 'drooped in the garden'),
      P('gumdrop-mix', 'Gumdrop Mix', 'gumdrops', 'mixed', 'sorted', 'rolled into mixed piles'),
      P('frosting-lines', 'Frosting Lines', 'frosting colors', 'drippy', 'bright', 'dripped away from the swirls'),
      P('candy-beats', 'Candy Beats', 'candy beats', 'mixed', 'steady', 'tapped in a sugar jumble'),
      P('mallow-blocks', 'Mallow Blocks', 'marshmallow blocks', 'crowded', 'open', 'filled the play yard'),
    ],
    'knows sweet pretend play',
    ['sweet', 'sprinkly', 'colorful', 'gentle'],
  ),
  superhero: D(
    ['hero roof', 'badge paint room', 'kindness practice yard', 'team cheer stage', 'city helper mat', 'cape garden'],
    ['share hero snacks', 'paint a helper badge', 'practice a kind rescue', 'start a team cheer', 'open the helper mat', 'decorate a soft cape'],
    [
      P('snack-capes', 'Snack Capes', 'snack capes', 'scattered', 'neat', 'scattered around the roof snacks'),
      P('badge-colors', 'Badge Colors', 'badge colors', 'mixed', 'bright', 'mixed on the badge shape'),
      P('rescue-cones', 'Rescue Cones', 'rescue cones', 'mixed', 'lined', 'stood in mixed places'),
      P('cheer-cards', 'Cheer Cards', 'cheer cards', 'mixed', 'ordered', 'flipped out of cheer order'),
      P('helper-mats', 'Helper Mats', 'helper mats', 'crowded', 'open', 'covered the middle of the mat'),
      P('cape-stars', 'Cape Stars', 'cape stars', 'scattered', 'matched', 'scattered away from the cape'),
    ],
    'knows kind hero practice',
    ['kind', 'brave', 'bright', 'safe'],
  ),
  pirate: D(
    ['ship deck', 'shell snack table', 'island palm spot', 'flag paint deck', 'sea song stage', 'treasure sorting mat'],
    ['sail the pretend ship', 'share shell snacks', 'plant palm flowers', 'paint a friendly flag', 'play a sea song', 'sort shiny treasure'],
    [
      P('sail-ropes', 'Sail Ropes', 'sail ropes', 'twisted', 'straight', 'twisted across the ship deck'),
      P('shell-cups', 'Shell Cups', 'shell cups', 'tippy', 'steady', 'leaned on the snack table'),
      P('palm-sprouts', 'Palm Sprouts', 'palm sprouts', 'sleepy', 'growing', 'drooped by the island palm'),
      P('flag-colors', 'Flag Colors', 'flag colors', 'drippy', 'bright', 'dripped beside the friendly flag'),
      P('sea-beats', 'Sea Beats', 'sea song beats', 'mixed', 'steady', 'tapped in the wrong order'),
      P('treasure-piles', 'Treasure Piles', 'treasure gems', 'mixed', 'sorted', 'rolled into mixed piles'),
    ],
    'knows pretend ship play',
    ['salty', 'friendly', 'shiny', 'gentle'],
  ),
  robot: D(
    ['robot lab floor', 'gear shelf', 'chrome paint table', 'beep beat stage', 'friendly code wall', 'bolt snack bench'],
    ['teach a robot dance', 'sort shiny gears', 'paint robot stripes', 'play a beep beat', 'make a friendly code picture', 'share bolt snacks'],
    [
      P('robot-steps', 'Robot Steps', 'robot steps', 'mixed', 'ordered', 'blinked in the wrong order'),
      P('gear-mix', 'Gear Mix', 'gears', 'mixed', 'sorted', 'rolled into mixed bins'),
      P('chrome-colors', 'Chrome Colors', 'chrome colors', 'smudged', 'bright', 'smudged beside the stripe lines'),
      P('beep-jumble', 'Beep Jumble', 'beep beats', 'mixed', 'steady', 'beeped in a jumble'),
      P('code-rows', 'Code Rows', 'code rows', 'mixed', 'ordered', 'flipped out of order'),
      P('bolt-cups', 'Bolt Cups', 'snack cups', 'tippy', 'steady', 'leaned on the bench'),
    ],
    'knows friendly robot patterns',
    ['beepy', 'shiny', 'kind', 'bright'],
  ),
  magic: D(
    ['potion nook', 'moon flower garden', 'wand paint table', 'cloud play yard', 'tiny bell stage', 'sparkle sorting rug'],
    ['stir a pretend potion', 'grow moon flowers', 'paint wand stars', 'make a cloud game', 'play tiny bells', 'sort soft sparkles'],
    [
      P('potion-bubbles', 'Potion Bubbles', 'potion bubbles', 'puffy', 'settled', 'puffed above the bowl'),
      P('moon-flowers', 'Moon Flowers', 'moon flowers', 'sleepy', 'growing', 'drooped in the garden'),
      P('wand-stars', 'Wand Stars', 'wand stars', 'scattered', 'matched', 'scattered away from the wand'),
      P('cloud-puffs', 'Cloud Puffs', 'cloud puffs', 'crowded', 'open', 'filled the play yard'),
      P('bell-notes', 'Bell Notes', 'bell notes', 'mixed', 'steady', 'rang in a mixed order'),
      P('sparkle-piles', 'Sparkle Piles', 'soft sparkles', 'mixed', 'sorted', 'rolled into mixed piles'),
    ],
    'knows gentle pretend magic',
    ['sparkly', 'soft', 'wonderful', 'safe'],
  ),
  transport: D(
    ['station platform', 'ticket counter', 'signal light post', 'baggage cart lane', 'whistle corner', 'boarding mat'],
    ['start the little ride', 'stamp travel tickets', 'turn on signal lights', 'roll the baggage cart', 'play a conductor whistle beat', 'practice safe boarding'],
    [
      P('platform-bags', 'Platform Bags', 'travel bags', 'crowded', 'open', 'covered the platform edge', {
        strategies: [
          ['Bag Cart', 'movement', 'rolls the travel bags onto a little bag cart', 'the travel bags leave the platform edge open', 'the little ride starts with the platform clear'],
          ['Seat Tags', 'art', 'adds seat tags to the travel bags', 'the travel bags show where they belong', 'the riders find their seats and the ride begins'],
          ['Bag Line', 'sorting', 'lines the travel bags beside the waiting line', 'the travel bags make a neat platform row', 'the little ride starts beside the neat bag line'],
          ['Whistle Wait', 'sound', 'taps a soft whistle beat beside the travel bags', 'the travel bags wait still after the beat', 'the little ride begins on the conductor beat'],
          ['Platform Stripe', 'build', 'makes a bright platform stripe for the travel bags', 'the travel bags sit behind the stripe', 'the riders walk safely to the ride'],
          ['Soft Stack', 'care', 'stacks the travel bags low and soft', 'the travel bags stop crowding the edge', 'the platform opens for the little ride'],
        ],
      }),
      P('ticket-strips', 'Ticket Strips', 'travel tickets', 'mixed', 'stamped', 'slid into a mixed ticket pile', {
        strategies: [
          ['Ticket Stamp', 'art', 'stamps each travel ticket with a bright mark', 'the travel tickets show who can board next', 'the boarding line starts with stamped tickets'],
          ['Ticket Tray', 'sorting', 'sets the travel tickets into a small tray', 'the travel tickets wait in order', 'the riders board one ticket at a time'],
          ['Number Row', 'guiding', 'points each travel ticket to its number row', 'the travel tickets match the boarding numbers', 'the little ride can start in order'],
          ['Click Count', 'sound', 'counts the travel tickets with soft clicks', 'the travel tickets flip into a steady count', 'the conductor starts the ride after the last click'],
          ['Pocket Tuck', 'care', 'tucks the travel tickets into ticket pockets', 'the travel tickets stop sliding around', 'the riders hold their tickets and board'],
          ['Ribbon Clip', 'build', 'clips the travel tickets onto a ribbon line', 'the travel tickets hang where everyone can see', 'the boarding mat fills with ready riders'],
        ],
      }),
      P('signal-lights', 'Signal Lights', 'signal lights', 'sleepy', 'glowing', 'blinked too softly by the track', {
        strategies: [
          ['Signal Tap', 'light', 'taps the signal light post once', 'the signal lights glow bright by the track', 'the little ride starts when the lights shine'],
          ['Flag Wave', 'guiding', 'waves a small flag toward the signal lights', 'the signal lights point the riders forward', 'the ride rolls in the right direction'],
          ['Glow Dots', 'art', 'adds glow dots under the signal lights', 'the signal lights shine above the bright dots', 'the riders can see the boarding spot'],
          ['Lantern Check', 'light', 'holds a tiny lantern by the signal lights', 'the signal lights wake up and glow together', 'the conductor sees the ready signal'],
          ['Slow Blink', 'calm', 'blinks slowly with the signal lights', 'the signal lights copy the slow blink', 'the ride begins with a calm green glow'],
          ['Light Shield', 'build', 'sets a little light shield behind the signal lights', 'the signal lights shine forward instead of sideways', 'the boarding mat lights up for the ride'],
        ],
      }),
      P('cart-lane', 'Cart Lane', 'baggage carts', 'rolling', 'parked', 'rolled into the boarding lane', {
        strategies: [
          ['Cart Push', 'movement', 'pushes the baggage carts to the cart lane', 'the baggage carts park beside the lane', 'the riders have room to board'],
          ['Wheel Path', 'build', 'sets soft wheel marks for the baggage carts', 'the baggage carts follow the wheel path', 'the boarding lane opens wide'],
          ['Handle Guide', 'guiding', 'guides each cart handle to the side', 'the baggage carts turn away from the boarding mat', 'the ride line moves forward'],
          ['Bell Stop', 'sound', 'rings a tiny stop bell for the baggage carts', 'the baggage carts stop rolling', 'the riders step onto the boarding mat'],
          ['Cone Lane', 'build', 'sets cones beside the baggage carts', 'the baggage carts park behind the cone lane', 'the ride starts with a clear lane'],
          ['Bag Hug', 'care', 'hugs the bags close on each cart shelf', 'the baggage carts stop wobbling around the bags', 'the carts wait quietly while the ride begins'],
        ],
      }),
      P('whistle-beats', 'Whistle Beats', 'whistle beats', 'mixed', 'steady', 'tooted in a mixed rhythm', {
        strategies: [
          ['Whistle Tap', 'sound', 'taps the whistle rhythm on the bench', 'the whistle beats toot in a steady pattern', 'the conductor song starts the ride'],
          ['Echo Clap', 'sound', 'claps back each whistle beat', 'the whistle beats answer in order', 'the riders hear when to board'],
          ['Beat Flags', 'guiding', 'waves flags for the whistle beats', 'the whistle beats follow the flags', 'the boarding line moves with the rhythm'],
          ['Quiet Count', 'calm', 'counts the whistle beats in a quiet voice', 'the whistle beats slow down and settle', 'the ride begins with a gentle toot'],
          ['Conductor Wave', 'pretend play', 'waves like a conductor at the whistle corner', 'the whistle beats line up with the wave', 'the little ride gets its happy start sound'],
          ['Rest Beat', 'care', 'gives the loud whistle beat a rest spot', 'the whistle beats become soft and steady', 'the boarding mat stays calm for the riders'],
        ],
      }),
      P('ride-cones', 'Ride Cones', 'ride cones', 'mixed', 'lined', 'stood in mixed places', {
        strategies: [
          ['Cone Lane', 'guiding', 'points the ride cones into a boarding lane', 'the ride cones make a clear line', 'the riders follow the cone lane to board'],
          ['Mat Corners', 'build', 'sets ride cones on the boarding mat corners', 'the ride cones show the safe boarding spot', 'the little ride starts from the mat'],
          ['Cone Count', 'sound', 'counts each ride cone with a soft tap', 'the ride cones stand in number order', 'the boarding line starts after the count'],
          ['Flag Cone', 'art', 'adds tiny flags to the ride cones', 'the ride cones wave bright boarding colors', 'the riders know where to wait'],
          ['Cone Carry', 'movement', 'carries extra ride cones to the side', 'the ride cones leave open space by the ride', 'the little ride can roll forward'],
          ['Soft Base', 'care', 'sets each ride cone on a soft base', 'the ride cones stand steady on the floor', 'the riders board without bumping cones'],
        ],
      }),
    ],
    'knows safe travel play',
    ['rolling', 'friendly', 'ready', 'safe'],
  ),
  sports: D(
    ['practice field', 'basketball court', 'soccer goal line', 'baseball dugout', 'relay lane', 'score table'],
    ['start the team game', 'shoot a basket', 'kick a goal', 'hit a tee ball', 'run the relay', 'count the team score'],
    [
      P('field-cones', 'Field Cones', 'practice cones', 'mixed', 'lined', 'stood in mixed places on the practice field', {
        strategies: [
          ['Cone Row', 'sorting', 'lines the practice cones along the field', 'the practice cones make a clear warm-up lane', 'the team game starts through the clear cone lane'],
          ['Cone Carry', 'movement', 'carries the practice cones to the sideline', 'the practice cones leave open grass for the players', 'the team game starts on the open field'],
          ['Field Line', 'build', 'lays a soft field line beside the practice cones', 'the practice cones stand beside the new field line', 'the team follows the line and starts the game'],
          ['Team Clap', 'sound', 'claps a slow team beat by the practice cones', 'the practice cones wait in a steady row', 'the team game begins with a steady clap'],
          ['Flag Wave', 'guiding', 'waves a small field flag toward the practice cones', 'the practice cones point toward the starting spot', 'the team follows the flag and starts the game'],
          ['Ready Spot', 'care', 'makes a ready spot beside the practice cones', 'the practice cones sit neatly by the ready spot', 'the team steps in and starts the game'],
        ],
      }),
      P('court-balls', 'Court Balls', 'basketballs', 'rolling', 'still', 'rolled all around the basketball court before the shot', {
        strategies: [
          ['Ball Basket', 'sorting', 'puts the basketballs into the ball basket', 'the basketballs stop rolling and wait together', 'the child shoots a basket with one ready ball'],
          ['Dribble Line', 'movement', 'dribbles one basketball along a slow line', 'the basketballs roll away from the hoop lane', 'the child shoots a basket from the clear lane'],
          ['Hoop Spot', 'build', 'makes a hoop spot with soft floor dots', 'the basketballs settle around the hoop spot', 'the child shoots a basket from the marked spot'],
          ['Bounce Count', 'sound', 'counts three gentle bounces with the basketballs', 'the basketballs slow down after the count', 'the child shoots a basket after the last bounce'],
          ['Team Wave', 'guiding', 'waves the team to the side of the basketballs', 'the basketballs have room to sit still', 'the child shoots a basket with the team watching'],
          ['Bench Stop', 'care', 'rolls the extra basketballs to the bench stop', 'the basketballs rest beside the bench', 'the child shoots a basket on the clear court'],
        ],
      }),
      P('goal-net', 'Goal Net', 'soccer net', 'tangled', 'open', 'twisted across the soccer goal line', {
        strategies: [
          ['Net Pull', 'movement', 'pulls the soccer net gently from the goal line', 'the soccer net opens wide between the posts', 'the child kicks a goal into the open net'],
          ['Post Pat', 'care', 'pats the soccer net onto the goal post', 'the soccer net rests softly on the post', 'the child kicks a goal past the soft net'],
          ['Cone Lane', 'build', 'sets cones into a tiny kick lane', 'the soccer net opens beside the cone lane', 'the child kicks a goal down the cone lane'],
          ['Kick Tap', 'sound', 'taps one soft kick beside the soccer net', 'the soccer net wiggles open after the tap', 'the child kicks a goal with a gentle tap'],
          ['Flag Wave', 'guiding', 'waves a field flag at the soccer net', 'the soccer net points back to the goal line', 'the child kicks a goal where the flag points'],
          ['Soft Tie', 'sorting', 'ties the soccer net loops in order', 'the soccer net hangs open and neat', 'the child kicks a goal into the neat net'],
        ],
      }),
      P('tee-balls', 'Tee Balls', 'tee balls', 'scattered', 'ready', 'scattered beside the baseball tee in the dugout', {
        strategies: [
          ['Ball Bucket', 'sorting', 'sorts the tee balls into the ball bucket', 'the tee balls wait beside the baseball tee', 'the child hits a tee ball from the ready tee'],
          ['Tee Tap', 'sound', 'taps the baseball tee two soft times', 'the tee balls stop rolling around the tee', 'the child hits a tee ball after the soft taps'],
          ['Base Line', 'build', 'draws a base line beside the tee balls', 'the tee balls sit along the base line', 'the child hits a tee ball toward the base line'],
          ['Bat Count', 'guiding', 'counts the bats and tee balls one by one', 'the tee balls match the bats by the dugout', 'the child hits a tee ball with the matched bat'],
          ['Glove Scoop', 'movement', 'scoops the tee balls with a big glove', 'the tee balls roll back to the baseball tee', 'the child hits a tee ball from the clear dugout'],
          ['Dugout Rest', 'care', 'makes a dugout rest spot for the tee balls', 'the tee balls rest beside the dugout', 'the child hits a tee ball from the open tee'],
        ],
      }),
      P('relay-batons', 'Relay Batons', 'relay batons', 'mixed', 'ready', 'sat in the wrong relay lanes', {
        strategies: [
          ['Baton Sort', 'sorting', 'sorts the relay batons by lane', 'the relay batons wait in the right relay lanes', 'the child runs the relay with the right baton'],
          ['Lane Walk', 'movement', 'walks each relay baton to its lane', 'the relay batons sit by the lane numbers', 'the child runs the relay down the clear lane'],
          ['Cone Row', 'build', 'sets cones beside the relay batons', 'the relay batons point toward the cone row', 'the child runs the relay beside the cone row'],
          ['Team Clap', 'sound', 'claps the relay rhythm by the batons', 'the relay batons wait for the rhythm', 'the child runs the relay on the team clap'],
          ['Color Bands', 'art', 'wraps color bands around the relay batons', 'the relay batons show their matching lanes', 'the child runs the relay with the matching baton'],
          ['Start Line', 'guiding', 'points the relay batons toward the start line', 'the relay batons line up at the start line', 'the child runs the relay from the start line'],
        ],
      }),
      P('score-cards', 'Score Cards', 'score cards', 'mixed', 'ordered', 'flipped out of order on the score table', {
        strategies: [
          ['Score Cards', 'sorting', 'sorts the score cards into number order', 'the score cards show the team score in order', 'the child counts the team score from the sorted cards'],
          ['Number Match', 'guiding', 'matches each score card to its number', 'the score cards match the number row', 'the child counts the team score across the number row'],
          ['Marker Line', 'build', 'draws a marker line under the score cards', 'the score cards sit straight above the marker line', 'the child counts the team score along the marker line'],
          ['Clap Count', 'sound', 'claps once for each score card', 'the score cards flip into count order', 'the child counts the team score with the claps'],
          ['Color Pegs', 'art', 'adds color pegs beside the score cards', 'the score cards show bright team colors', 'the child counts the team score by the color pegs'],
          ['Score Rest', 'care', 'sets the score cards on a soft rest mat', 'the score cards stop sliding on the score table', 'the child counts the team score on the steady table'],
        ],
      }),
    ],
    'knows safe team games, practice gear, and turns',
    ['active', 'cheery', 'team', 'safe'],
  ),
  food: D(
    ['recipe counter', 'serving table', 'sprout kitchen garden', 'frosting art mat', 'spoon music spot', 'picnic blanket'],
    ['make a pretend recipe', 'share snack plates', 'grow kitchen sprouts', 'paint frosting swirls', 'play a spoon beat', 'open a picnic'],
    [
      P('recipe-cards', 'Recipe Cards', 'recipe cards', 'mixed', 'ordered', 'slid out of order'),
      P('plate-lean', 'Plate Lean', 'snack plates', 'tippy', 'steady', 'leaned on the serving table'),
      P('sprout-cups', 'Sprout Cups', 'sprout cups', 'dry', 'growing', 'drooped in the kitchen garden'),
      P('frosting-drops', 'Frosting Drops', 'frosting colors', 'drippy', 'bright', 'dripped beside the swirls'),
      P('spoon-beats', 'Spoon Beats', 'spoon beats', 'mixed', 'steady', 'tapped in a mixed rhythm'),
      P('picnic-bowls', 'Picnic Bowls', 'picnic bowls', 'crowded', 'open', 'covered the blanket middle'),
    ],
    'knows kitchen play and sharing',
    ['tasty', 'warm', 'colorful', 'friendly'],
  ),
  weather: D(
    ['puddle play yard', 'rainbow paint mat', 'sunflower garden', 'wind chime corner', 'raindrop snack porch', 'cloud watching rug'],
    ['splash in puddle play', 'paint a rainbow shape', 'grow sunflowers', 'play a wind chime pattern', 'share raindrop snacks', 'watch soft clouds'],
    [
      P('puddle-splashes', 'Puddle Splashes', 'puddle splashes', 'splashy', 'gentle', 'splashed over the play yard'),
      P('rainbow-colors', 'Rainbow Colors', 'rainbow colors', 'mixed', 'bright', 'mixed on the paint mat'),
      P('sunflowers', 'Sunflowers', 'sunflowers', 'sleepy', 'growing', 'drooped in the garden'),
      P('wind-chimes', 'Wind Chimes', 'wind chime notes', 'mixed', 'steady', 'rang in a mixed order'),
      P('raindrop-cups', 'Raindrop Cups', 'snack cups', 'tippy', 'steady', 'leaned on the porch'),
      P('cloud-puffs', 'Cloud Puffs', 'cloud puffs', 'crowded', 'open', 'covered the watching rug'),
    ],
    'knows soft weather play',
    ['breezy', 'bright', 'rainy', 'sunny'],
  ),
  holiday: D(
    ['party game room', 'cookie snack table', 'gift wrap corner', 'light string wall', 'balloon play spot', 'card paint table'],
    ['start the party game', 'share cookie snacks', 'wrap a tiny gift', 'light the cozy string', 'play a balloon game', 'paint a greeting card'],
    [
      P('game-cards', 'Game Cards', 'game cards', 'mixed', 'ordered', 'flipped out of game order'),
      P('cookie-plates', 'Cookie Plates', 'cookie plates', 'tippy', 'steady', 'leaned on the snack table'),
      P('gift-paper', 'Gift Paper', 'gift paper', 'sliding', 'smooth', 'slid off the wrapping corner'),
      P('light-dots', 'Light Dots', 'light dots', 'dim', 'bright', 'blinked too softly on the wall'),
      P('balloon-bunch', 'Balloon Bunch', 'balloons', 'crowded', 'open', 'filled the play spot'),
      P('card-colors', 'Card Colors', 'card colors', 'smudged', 'bright', 'smudged around the card shape'),
    ],
    'knows party sharing and decorating',
    ['festive', 'cozy', 'bright', 'friendly'],
  ),
  toy: D(
    ['block play rug', 'pretend snack table', 'toy paint bench', 'music toy stage', 'puzzle shelf', 'doll care mat'],
    ['build a block tower', 'share pretend snacks', 'paint toy stars', 'play a toy rhythm', 'finish a puzzle picture', 'make a doll care game'],
    [
      P('block-spill', 'Block Spill', 'blocks', 'scattered', 'stacked', 'spread across the rug'),
      P('pretend-cups', 'Pretend Cups', 'pretend cups', 'tippy', 'steady', 'leaned on the table'),
      P('toy-paint', 'Toy Paint', 'toy paint', 'drippy', 'bright', 'dripped below the star shapes'),
      P('toy-beats', 'Toy Beats', 'toy beats', 'mixed', 'steady', 'tapped in a mixed rhythm'),
      P('puzzle-pile', 'Puzzle Pile', 'puzzle pieces', 'mixed', 'matched', 'covered the shelf picture'),
      P('doll-blankets', 'Doll Blankets', 'doll blankets', 'spread out', 'cozy', 'spread across the care mat'),
    ],
    'knows cozy toy play',
    ['playful', 'soft', 'colorful', 'cozy'],
  ),
  dream: D(
    ['pillow cloud', 'moon snack blanket', 'star flower garden', 'dream paint sky', 'lullaby stage', 'blanket play cloud'],
    ['make a pillow cloud', 'share moon snacks', 'grow star flowers', 'paint the dream sky', 'play a lullaby hum', 'make a blanket game'],
    [
      P('pillow-puffs', 'Pillow Puffs', 'pillow puffs', 'crowded', 'open', 'covered the cloud middle'),
      P('moon-cups', 'Moon Cups', 'moon snack cups', 'tippy', 'steady', 'leaned on the blanket'),
      P('star-flowers', 'Star Flowers', 'star flowers', 'sleepy', 'growing', 'drooped in the garden'),
      P('dream-colors', 'Dream Colors', 'dream colors', 'swirly', 'bright', 'swirled away from the sky shape'),
      P('lullaby-notes', 'Lullaby Notes', 'lullaby notes', 'mixed', 'gentle', 'floated in a mixed hum'),
      P('blanket-folds', 'Blanket Folds', 'blanket folds', 'spread out', 'cozy', 'spread across the play cloud'),
    ],
    'knows cozy dream play',
    ['soft', 'sleepy', 'moonlit', 'calm'],
  ),
  cave: D(
    ['crystal cave wall', 'pebble snack shelf', 'glow moss garden', 'rock paint wall', 'echo music room', 'stone play nook'],
    ['light crystal shapes', 'share pebble snacks', 'grow glow moss', 'paint rock shapes', 'play an echo beat', 'make a stone game'],
    [
      P('crystal-dim', 'Dim Crystals', 'crystals', 'dim', 'bright', 'glowed too softly on the cave wall'),
      P('pebble-cups', 'Pebble Cups', 'snack cups', 'tippy', 'steady', 'leaned on the shelf'),
      P('moss-droop', 'Moss Droop', 'glow moss', 'sleepy', 'growing', 'drooped in the cave garden'),
      P('rock-colors', 'Rock Colors', 'rock colors', 'smudged', 'bright', 'smudged around the shape lines'),
      P('echo-beats', 'Echo Beats', 'echo beats', 'mixed', 'steady', 'bounced in a mixed rhythm'),
      P('stone-piles', 'Stone Piles', 'play stones', 'crowded', 'open', 'covered the nook floor'),
    ],
    'knows cave echoes and crystals',
    ['glowy', 'echoey', 'rocky', 'gentle'],
  ),
  sky: D(
    ['cloud play lane', 'sky snack cloud', 'rainbow garden', 'cloud paint mat', 'wind song stage', 'kite play sky'],
    ['make a cloud game', 'share sky snacks', 'grow rainbow flowers', 'paint cloud shapes', 'play a wind song', 'fly a pretend kite'],
    [
      P('cloud-puffs', 'Cloud Puffs', 'cloud puffs', 'crowded', 'open', 'covered the play lane'),
      P('snack-stars', 'Snack Stars', 'snack stars', 'floating', 'served', 'floated above the cloud'),
      P('rainbow-flowers', 'Rainbow Flowers', 'rainbow flowers', 'sleepy', 'growing', 'drooped in the garden'),
      P('cloud-colors', 'Cloud Colors', 'cloud colors', 'swirly', 'bright', 'swirled off the mat'),
      P('wind-notes', 'Wind Notes', 'wind notes', 'mixed', 'gentle', 'whistled in mixed order'),
      P('kite-tails', 'Kite Tails', 'kite tails', 'tangled', 'straight', 'twisted in the sky'),
    ],
    'knows cloud and wind play',
    ['airy', 'soft', 'bright', 'floaty'],
  ),
  science: D(
    ['experiment table', 'bubble bench', 'magnet mat', 'color mixing tray', 'beaker rhythm spot', 'sprout lab cup'],
    ['make a safe experiment', 'watch bubble shapes', 'sort magnet tiles', 'mix bright colors', 'play a beaker beat', 'grow a lab sprout'],
    [
      P('experiment-cards', 'Experiment Cards', 'experiment cards', 'mixed', 'ordered', 'slid out of order on the table'),
      P('bubble-puffs', 'Bubble Puffs', 'bubbles', 'puffy', 'settled', 'puffed above the bench'),
      P('magnet-tiles', 'Magnet Tiles', 'magnet tiles', 'mixed', 'matched', 'clicked into mixed piles'),
      P('color-drops', 'Color Drops', 'color drops', 'drippy', 'bright', 'dripped outside the tray'),
      P('beaker-beats', 'Beaker Beats', 'beaker beats', 'mixed', 'steady', 'tapped in a mixed rhythm'),
      P('lab-sprout', 'Lab Sprout', 'lab sprout', 'sleepy', 'growing', 'drooped in the cup'),
    ],
    'knows safe preschool science',
    ['curious', 'bubbly', 'bright', 'safe'],
  ),
  care: D(
    ['care corner', 'helper desk', 'teddy comfort mat', 'bandage basket', 'soft song room', 'flower window cup'],
    ['comfort the teddy', 'sort helper cards', 'make a cozy mat', 'fill the bandage basket', 'play a soft song', 'grow a window flower'],
    [
      P('teddy-blanket', 'Teddy Blanket', 'teddy blanket', 'spread out', 'cozy', 'spread away from the teddy'),
      P('helper-cards', 'Helper Cards', 'helper cards', 'mixed', 'ordered', 'flipped out of order'),
      P('mat-pillows', 'Mat Pillows', 'mat pillows', 'scattered', 'soft', 'scattered on the comfort mat'),
      P('bandage-rolls', 'Bandage Rolls', 'bandage rolls', 'rolling', 'still', 'rolled out of the basket'),
      P('soft-notes', 'Soft Notes', 'soft song notes', 'too loud', 'gentle', 'rang too loudly in the room'),
      P('flower-cup', 'Flower Cup', 'window flower', 'sleepy', 'growing', 'drooped in the cup'),
    ],
    'knows gentle care play',
    ['kind', 'soft', 'helpful', 'calm'],
  ),
  construction: D(
    ['block build yard', 'blueprint table', 'safety cone corner', 'paint plank table', 'hammer rhythm spot', 'lunch bench'],
    ['build a block wall', 'read a picture blueprint', 'line up safety cones', 'paint a plank picture', 'play a hammer rhythm', 'share lunch snacks'],
    [
      P('block-pile', 'Block Pile', 'blocks', 'scattered', 'stacked', 'spread around the build yard'),
      P('blueprint-pages', 'Blueprint Pages', 'blueprint pages', 'mixed', 'ordered', 'slid out of order'),
      P('cone-mix', 'Cone Mix', 'safety cones', 'mixed', 'lined', 'stood in mixed places'),
      P('plank-colors', 'Plank Colors', 'plank colors', 'smudged', 'bright', 'smudged beside the picture lines'),
      P('hammer-beats', 'Hammer Beats', 'hammer beats', 'mixed', 'steady', 'tapped in a mixed rhythm'),
      P('lunch-cups', 'Lunch Cups', 'lunch cups', 'tippy', 'steady', 'leaned on the bench'),
    ],
    'knows safe pretend construction',
    ['busy', 'builderly', 'safe', 'friendly'],
  ),
  library: D(
    ['story rug', 'picture book shelf', 'bookmark paint desk', 'puppet story corner', 'whisper rhyme nook', 'book return cart'],
    ['start story time', 'share a picture book', 'make a bookmark surprise', 'put on a puppet story', 'play a whisper rhyme', 'roll the book cart'],
    [
      P('story-shuffle', 'Story Shuffle', 'picture pages', 'mixed', 'ordered', 'slid out of story order', {
        strategies: [
          ['Page Train', 'guiding', 'lines the picture pages into a story train', 'the picture pages show the story in order', 'story time starts with every picture in the right place'],
          ['Picture Match', 'sorting', 'matches each picture page to the next story moment', 'the picture pages click into a clear beginning, middle, and end', 'the picture book is ready to share on the story rug'],
          ['Story Mat', 'build', 'sets a soft story mat under the picture pages', 'the picture pages stop sliding and stay in order', 'the story begins on the cozy mat'],
          ['Whisper Count', 'sound', 'counts the picture pages in a whisper voice', 'the picture pages turn one by one in the right order', 'the quiet story can be read from start to finish'],
          ['Bookmark Trail', 'art', 'places bright bookmarks beside each picture page', 'the bookmarks show which page comes next', 'the story time trail leads to the happy last page'],
          ['Page Hug', 'care', 'tucks the picture pages gently into the book cover', 'the picture pages rest together inside the cover', 'the picture book opens neatly for story time'],
        ],
      }),
      P('bookmark-tumble', 'Bookmark Tumble', 'loose bookmarks', 'tumbled', 'neat', 'tumbled across the page shelf', {
        strategies: [
          ['Bookmark Basket', 'sorting', 'drops the loose bookmarks into a little basket', 'the loose bookmarks stop tumbling and wait together', 'each reader gets a bookmark before story time'],
          ['Ribbon Row', 'movement', 'slides the loose bookmarks into a bright ribbon row', 'the loose bookmarks line up beside the books', 'the picture shelf is ready for choosing books'],
          ['Book Pockets', 'build', 'makes tiny paper pockets for the loose bookmarks', 'the loose bookmarks slip into their pockets', 'the bookmarks are ready for every picture book'],
          ['Quiet Tap', 'sound', 'taps the shelf softly three times', 'the loose bookmarks settle flat on the shelf', 'the library nook becomes quiet enough for reading'],
          ['Color Tabs', 'art', 'adds color tabs to the loose bookmarks', 'the loose bookmarks show which books need a marker', 'readers can save their favorite pages'],
          ['Gentle Tuck', 'care', 'tucks the loose bookmarks into waiting books', 'the loose bookmarks peek out neatly from the pages', 'the books are ready to open again later'],
        ],
      }),
      P('bookmark-colors', 'Bookmark Smudges', 'bookmark colors', 'smudged', 'bright', 'smudged around the bookmark shapes', {
        strategies: [
          ['Color Dab', 'art', 'dabs fresh color onto the bookmark shapes', 'the bookmark colors shine bright again', 'the bookmark surprise is ready for the story friends'],
          ['Ribbon Wipe', 'care', 'wipes the smudges with a soft ribbon cloth', 'the bookmark colors look clear and clean', 'the bookmarks can point to favorite pages'],
          ['Pattern Dots', 'art', 'paints little pattern dots around each bookmark', 'the bookmark colors turn into bright patterns', 'the bookmark desk becomes a tiny art show'],
          ['Drying Line', 'build', 'clips the bookmarks onto a drying line', 'the bookmark colors dry without smearing', 'the bookmarks are ready to slide into books'],
          ['Gentle Blow', 'calm', 'blows a soft breath across the wet colors', 'the bookmark colors stop dripping', 'the bookmark surprise stays pretty for sharing'],
          ['Color Match', 'sorting', 'matches each bookmark to a bright color cup', 'the bookmark colors stay in their own spots', 'the bookmark desk is ready for painting'],
        ],
      }),
      P('quiet-rhymes', 'Rhyme Mix', 'rhyme cards', 'mixed', 'gentle', 'hummed in mixed order', {
        strategies: [
          ['Whisper Rhyme', 'sound', 'whispers the rhyme cards in a gentle voice', 'the rhyme cards sound soft and clear', 'the whisper rhyme game begins'],
          ['Clap Beat', 'sound', 'claps the rhyme cards in a slow library beat', 'the rhyme cards fall into a steady rhythm', 'the quiet rhyme bounces around the nook'],
          ['Picture Pair', 'sorting', 'pairs rhyme cards with matching pictures', 'the rhyme cards make little word friends', 'the rhyme game is easy to hear and see'],
          ['Puppet Echo', 'pretend play', 'lets a story puppet echo each rhyme card', 'the rhyme cards answer in a gentle pattern', 'the puppet story has a playful rhyme voice'],
          ['Rhyme Trail', 'guiding', 'places the rhyme cards along a small floor trail', 'the rhyme cards lead from first sound to last sound', 'the child follows the trail and says the rhyme'],
          ['Quiet Bell', 'calm', 'rings the quiet bell after each rhyme card', 'the rhyme cards wait for the next soft ring', 'the rhyme nook stays calm and musical'],
        ],
      }),
      P('puppet-crowd', 'Puppet Crowd', 'story puppets', 'crowded', 'seated', 'filled the story rug', {
        strategies: [
          ['Puppet Seats', 'care', 'sets the story puppets on tiny rug seats', 'the story puppets leave space in the middle', 'the puppet story can begin on the open rug'],
          ['Stage Line', 'build', 'makes a small stage line for the story puppets', 'the story puppets wait behind the stage line', 'the puppet show starts in the puppet corner'],
          ['Hand Wave', 'guiding', 'waves each story puppet to a cozy spot', 'the story puppets wiggle into their own places', 'the child has room to tell the story'],
          ['Soft March', 'movement', 'marches the story puppets around the rug edge', 'the story puppets circle away from the middle', 'the open rug becomes the story stage'],
          ['Hello Voice', 'pretend play', 'gives each story puppet a tiny hello voice', 'the story puppets take turns instead of crowding', 'the puppet story feels friendly and fun'],
          ['Curtain Fold', 'build', 'folds a little curtain beside the story puppets', 'the story puppets line up behind the curtain', 'the puppet show opens with a soft wave'],
        ],
      }),
      P('book-cart-tilt', 'Cart Tilt', 'book cart', 'tilted', 'steady', 'leaned beside the return table', {
        strategies: [
          ['Wheel Slow', 'movement', 'rolls the book cart very slowly', 'the book cart stands steady by the table', 'the returned books ride safely to the shelf'],
          ['Shelf Stop', 'build', 'sets a shelf stop beside the book cart', 'the book cart rests against the stop', 'the return cart is ready for the next book trip'],
          ['Book Hug', 'care', 'hugs the books close on the cart shelf', 'the book cart stops leaning from side to side', 'the books ride together in a neat row'],
          ['Quiet Count', 'sound', 'counts the cart wheels in a library whisper', 'the book cart rolls with a slow steady rhythm', 'the return table clears for story time'],
          ['Sticker Spots', 'art', 'places sticker spots on the cart shelves', 'the book cart shows where each book can sit', 'the books settle into bright little spots'],
          ['Handle Guide', 'guiding', 'guides the cart handle with two careful hands', 'the book cart turns gently toward the shelf', 'the returned books reach their shelf without wobbling'],
        ],
      }),
    ],
    'knows books, pages, and quiet rhymes',
    ['cozy', 'bookish', 'gentle', 'curious'],
  ),
  museum: D(
    ['gallery wall', 'fossil display case', 'statue sketch table', 'artifact sorting mat', 'echo hall', 'picture frame bench'],
    ['open a gallery picture', 'show the fossil display', 'sketch a statue', 'sort museum treasures', 'play a soft echo game', 'frame a tiny picture'],
    [
      P('gallery-frames', 'Gallery Frames', 'picture frames', 'tilted', 'straight', 'tilted on the gallery wall'),
      P('fossil-dust', 'Fossil Dust', 'fossil stones', 'dusty', 'clear', 'hid under soft dust'),
      P('statue-shapes', 'Statue Shapes', 'statue shapes', 'mixed', 'matched', 'sat in mixed spots'),
      P('artifact-piles', 'Artifact Piles', 'museum treasures', 'mixed', 'sorted', 'rolled into mixed piles'),
      P('echo-notes', 'Echo Notes', 'echo notes', 'mixed', 'gentle', 'bounced in mixed order'),
      P('frame-colors', 'Frame Colors', 'frame colors', 'smudged', 'bright', 'smudged around the picture frame'),
    ],
    'knows gentle museum looking',
    ['curious', 'quiet', 'bright', 'show-and-tell'],
  ),
  rainbow: D(
    ['color cloud', 'prism garden', 'rainbow paint mat', 'sparkle sorting rug', 'color song stage', 'sunbeam snack table'],
    ['make a rainbow cloud', 'grow prism flowers', 'paint a rainbow arc', 'sort soft sparkles', 'play a color song', 'share sunbeam snacks'],
    [
      P('cloud-colors', 'Cloud Colors', 'cloud colors', 'mixed', 'bright', 'mixed across the cloud'),
      P('prism-flowers', 'Prism Flowers', 'prism flowers', 'sleepy', 'growing', 'drooped in the garden'),
      P('paint-arcs', 'Paint Arcs', 'rainbow paint', 'drippy', 'bright', 'dripped away from the arc'),
      P('sparkle-piles', 'Sparkle Piles', 'soft sparkles', 'mixed', 'sorted', 'rolled into mixed piles'),
      P('color-notes', 'Color Notes', 'color notes', 'mixed', 'steady', 'floated in a mixed color pattern'),
      P('snack-rays', 'Snack Rays', 'snack rays', 'tippy', 'steady', 'leaned on the table'),
    ],
    'knows colors and soft sparkle play',
    ['colorful', 'bright', 'soft', 'happy'],
  ),
  shadow: D(
    ['puppet stage', 'lamp corner', 'curtain paint table', 'shape garden wall', 'moon snack table', 'shadow play mat'],
    ['make a puppet show', 'light the lamp corner', 'paint a curtain moon', 'match shadow shapes', 'share moon snacks', 'make a shadow game'],
    [
      P('puppet-strings', 'Puppet Strings', 'puppet strings', 'tangled', 'straight', 'twisted on the stage'),
      P('lamp-glow', 'Lamp Glow', 'lamp glow', 'dim', 'bright', 'glowed too softly in the corner'),
      P('curtain-colors', 'Curtain Colors', 'curtain colors', 'smudged', 'bright', 'smudged around the moon shape'),
      P('shadow-shapes', 'Shadow Shapes', 'shadow shapes', 'mixed', 'matched', 'slid into mixed places'),
      P('moon-cups', 'Moon Cups', 'moon snack cups', 'tippy', 'steady', 'leaned on the table'),
      P('shadow-blocks', 'Shadow Blocks', 'shadow blocks', 'crowded', 'open', 'covered the play mat'),
    ],
    'knows gentle shadow puppet play',
    ['soft dark', 'glowy', 'puppet-like', 'cozy'],
  ),
}

function profileKeyFor(theme) {
  const key = PROFILE_BY_ID[theme.id] || (theme.tags || []).map((tag) => PROFILE_BY_ID[tag]).find(Boolean)
  if (!key || !PROFILE_DESIGNS[key]) {
    throw new Error(`Theme "${theme.id}" needs an exact authored profile. No fallback story profile is allowed.`)
  }
  return key
}

function themeBranchId(theme, problem) {
  return `${theme.id}-${problem.id}`
}

function themeAdventureName(theme = {}) {
  return lower(theme.label || theme.id || 'story')
    .replace(/\b(?:world|station|land|theme)\b/g, '')
    .replace(/\s+/g, ' ')
    .trim() || 'story'
}

function epicBlockerFor(theme = {}, profileKey = '', hint = '') {
  const choices = EPIC_BLOCKERS_BY_PROFILE[profileKey] || EPIC_BLOCKERS_BY_PROFILE[theme.id] || ['silly storm', 'mischief maker', 'big swirl', 'surprise tumble', 'trouble cloud', 'playful monster']
  return choices[stableHash(`${theme.id || ''}:${profileKey}:${hint}`) % choices.length]
}

function epicProblemLabel(problem = {}, theme = {}, profileKey = '') {
  const blocker = epicBlockerFor(theme, profileKey, problem.id || problem.object || problem.label)
  const blockerWords = blocker.split(/\s+/).filter(Boolean)
  const blockerNoun = titleCaseWord(blockerWords.at(-1) || 'Trouble')
  const objectNoun = cardObjectNounForTheme(problem.object || problem.label || 'story', theme)
  return `${blockerNoun} ${objectNoun}`
}

function epicGoalFromProblem(rawGoal = '', theme = {}, problem = {}, profileKey = '') {
  const goal = lower(rawGoal)
  const object = lower(problem.object || '')
  if (/\b(?:pixel|sprite|screen)\b/.test(object)) return 'wake the hero sprite'
  if (/\b(?:ticket|token|prize)\b/.test(object)) return 'win the prize burst'
  if (/\b(?:paint|color|crayon|picture|poster|mural|frame)\b/.test(`${goal} ${object}`)) return 'create a hero mural'
  if (/\b(?:book|page|bookmark|rhyme|puppet)\b/.test(`${goal} ${object}`)) return 'start the story show'
  if (/\b(?:cards?|tiles?|pieces?|puzzle|pattern|score)\b/.test(`${goal} ${object}`)) return 'unlock the surprise scene'
  if (/\b(?:rocks?|gems?|fossils?|treasure|shells?)\b/.test(object)) return 'lead the discovery quest'
  if (/\b(?:song|music|drum|beat|dance|show|concert|stage|rhythm|xylophone|microphone|bell|whistle|notes?)\b/.test(`${goal} ${object}`)) return 'lead the big show'
  if (/\b(?:build|make|stack|blocks?|stones?|pillows?|bridge|tower|nest|house|tent|shelter)\b/.test(`${goal} ${object}`)) return 'build the hero hideout'
  if (/\b(?:drive|ride|roll|cross|sail|fly|park|travel|board|step|rover|rocket|ship|boat|train|cart|sled|drone|bridge|road|lane)\b/.test(`${goal} ${object}`)) return 'race to the celebration'
  if (/\b(?:plant|grow|water|seed|flower|sprout|plant|garden)\b/.test(`${goal} ${object}`)) return 'grow the wonder garden'
  if (/\b(?:share|serve|feed|fill|pack|snack|treat|food|bowl|basket|cup|apple|hay|picnic|feast)\b/.test(`${goal} ${object}`)) return 'host the friendship feast'
  const blocker = epicBlockerFor(theme, profileKey, `${rawGoal}:${object}`)
  if (/\b(?:villain|monster|dragon|alien|storm|giant|trickster|elf)\b/i.test(blocker)) return 'save the big adventure'
  return 'start the big adventure'
}

function goalEvent(goal = '') {
  return clean(goal)
    .replace(/^the\s+/i, '')
    .replace(/\bwelcome friends to adventure\b/i, 'big welcome adventure')
    .replace(/\bstart the big adventure\b/i, 'big adventure')
    .replace(/\bsave the big adventure\b/i, 'big adventure')
    .replace(/\blead the big show\b/i, 'big show')
    .replace(/\blead the discovery quest\b/i, 'discovery quest')
    .replace(/\bcreate a hero mural\b/i, 'hero mural')
    .replace(/\bbuild the hero hideout\b/i, 'hero hideout')
    .replace(/\bgrow the wonder garden\b/i, 'wonder garden')
    .replace(/\bhost the friendship feast\b/i, 'friendship feast')
    .replace(/\bwin the prize burst\b/i, 'prize burst')
    .replace(/\brace to the celebration\b/i, 'celebration race')
}

function problemStateLine(problem = {}) {
  const state = clean(problem.state || 'wild')
  const object = clean(problem.object || 'story pieces')
  return `the ${object} ${stateVerb(object)} ${state}`
}

function storybookGoal(rawGoal = '', theme = {}, problem = {}) {
  const goal = lower(rawGoal)
  const object = lower(problem.object || '')
  if (WEAK_REVEAL_GOAL.test(goal)) return epicGoalFromProblem(rawGoal, theme, problem)
  if (/\b(?:adventure|quest|mission|rescue|save|protect|guard|discover|treasure|mystery|magic|festival|celebration|show|concert|parade|performance|race|journey)\b/.test(goal)) {
    return polishCardLabel(rawGoal, theme, 'start the big adventure')
  }
  if (/\b(?:share|serve|feed|fill|pack).*(?:snack|treat|food|bowl|basket|cup|apple|hay|picnic|feast)\b/.test(goal) || /\b(?:snack|treat|food|bowl|basket|cup|apple|hay)\b/.test(object)) {
    return 'host the friendship feast'
  }
  if (/\b(?:plant|grow|water)\b/.test(goal) || /\b(?:seed|flower|sprout|plant|garden)\b/.test(object)) {
    return 'grow the wonder garden'
  }
  if (/\b(?:paint|draw|color|decorate|picture|poster|mural)\b/.test(goal) || /\b(?:paint|color|crayon|picture|poster|mural|pixel)\b/.test(object)) {
    return epicGoalFromProblem(rawGoal, theme, problem)
  }
  if (/\b(?:song|music|drum|beat|dance|show|concert|stage|rhythm|xylophone|microphone|bell|whistle)\b/.test(`${goal} ${object}`)) {
    return 'lead the big show'
  }
  if (/\b(?:sort|count|match|line|order|puzzle|pattern|score)\b/.test(goal) || /\b(?:cards?|tiles?|pieces?|puzzle|pattern|score|tickets?|pebbles?|gems?|rocks?|fossils?)\b/.test(object)) {
    return epicGoalFromProblem(rawGoal, theme, problem)
  }
  if (/\b(?:build|make|stack)\b/.test(goal) || /\b(?:blocks?|stones?|pillows?|bridge|tower|nest|house|tent|shelter)\b/.test(object)) {
    return 'build the hero hideout'
  }
  if (/\b(?:drive|ride|roll|cross|sail|fly|park|travel|board|step)\b/.test(goal) || /\b(?:rover|rocket|ship|boat|train|cart|sled|drone|bridge|road|lane)\b/.test(object)) {
    return 'race to the celebration'
  }
  if (/\b(?:open|start|practice|show)\b/.test(goal)) {
    return 'welcome friends to adventure'
  }
  return epicGoalFromProblem(rawGoal, theme, problem)
}

function problemText(problem, setting, goal, theme = {}, profileKey = '') {
  const blocker = epicBlockerFor(theme, profileKey, problem.id || problem.object || problem.label)
  return `a ${blocker} stirs up the ${setting}: ${problemStateLine(problem)}, stopping the ${goalEvent(goal)}`
}

function whyText(problem, goal, theme = {}, profileKey = '') {
  const blocker = epicBlockerFor(theme, profileKey, problem.id || problem.object || problem.label)
  return `The ${goalEvent(goal)} cannot happen until the child outsmarts the ${blocker} and makes the ${problem.object} ${problem.solved}.`
}

function makeProblemEpic(text = '', branch = {}, theme = {}, profileKey = '') {
  const current = clean(text)
  if (EPIC_PROBLEM_WORD.test(current)) return current
  const blocker = epicBlockerFor(theme, profileKey, branch.id || branch.problemObject || branch.problemLabel)
  return `a ${blocker} stirs up the ${branch.settingLabel}: the ${branch.problemObject} ${stateVerb(branch.problemObject)} ${branch.problemState || 'wild'}, stopping the ${goalEvent(branch.funGoal)}`
}

function sanitizeBranchCards(branch = {}, theme = {}) {
  const objectNoun = cardObjectNounForTheme(branch.problemObject || branch.problemLabel || 'story', theme)
  return {
    ...branch,
    settingLabel: branchAwareCardLabel(contextualSettingLabel(branch.settingLabel, theme), theme, objectNoun),
    funGoal: branchAwareCardLabel(contextualGoal(branch.funGoal, theme), theme, objectNoun),
    problemLabel: branchAwareCardLabel(contextualShortLabel(branch.problemLabel, theme), theme, objectNoun),
    helpers: (branch.helpers || []).map((helper) => branchAwareCardLabel(contextualShortLabel(helper, theme), theme, objectNoun)),
    strategies: (branch.strategies || []).map((strategy) => Array.isArray(strategy)
      ? [branchAwareCardLabel(contextualShortLabel(strategy[0], theme), theme, objectNoun), ...strategy.slice(1)]
      : strategy),
  }
}

function polishBranchForStoryPromise(branch = {}, theme = {}, profileKey = '') {
  const safeBranch = sanitizeBranchCards(branch, theme)
  const problem = {
    object: safeBranch.problemObject,
    solved: safeBranch.solvedState,
    id: safeBranch.id,
    label: safeBranch.problemLabel,
  }
  const funGoal = storybookGoal(safeBranch.funGoal, theme, problem)
  const problemLabel = epicProblemLabel(problem, theme, profileKey)
  const playfulProblem = makeProblemEpic(safeBranch.playfulProblem, { ...safeBranch, funGoal, problemLabel }, theme, profileKey)
  const whyProblemMatters = /the child needed the\b.*\bso the child could/i.test(safeBranch.whyProblemMatters || '') || !EPIC_PROBLEM_WORD.test(safeBranch.whyProblemMatters || '')
    ? whyText(problem, funGoal, theme, profileKey)
    : safeBranch.whyProblemMatters
  return {
    ...safeBranch,
    funGoal,
    problemLabel,
    playfulProblem,
    whyProblemMatters,
  }
}

function buildBranch(theme, profileKey, design, problem, index) {
  const sanitizedProblem = replaceProfileValue(problem, profileKey)
  const settingLabel = contextualSettingLabel(replaceProfileText(design.settings[index], profileKey), theme)
  const baseGoal = contextualGoal(replaceProfileText(design.goals[index], profileKey), theme)
  const funGoal = storybookGoal(baseGoal, theme, sanitizedProblem)
  const playfulProblem = replaceProfileText(sanitizedProblem.playfulProblem || problemText(sanitizedProblem, settingLabel, funGoal, theme, profileKey), profileKey)
  const whyProblemMatters = replaceProfileText(sanitizedProblem.why || whyText(sanitizedProblem, funGoal, theme, profileKey), profileKey)
  const branch = {
    id: themeBranchId(theme, sanitizedProblem),
    settingLabel,
    funGoal,
    problemLabel: contextualShortLabel(sanitizedProblem.label, theme),
    problemObject: replaceProfileText(sanitizedProblem.object, profileKey),
    problemState: sanitizedProblem.state,
    solvedState: sanitizedProblem.solved,
    playfulProblem,
    whyProblemMatters,
    helpers: replaceProfileValue(HELPERS_BY_PROFILE[profileKey], profileKey).map((helper) => contextualShortLabel(helper, theme)),
    helperReason: replaceProfileText(design.helperReason, profileKey),
    strategies: replaceProfileValue(sanitizedProblem.strategies || makeDefaultStrategies(sanitizedProblem, funGoal), profileKey)
      .map((strategy) => Array.isArray(strategy) ? [
        contextualShortLabel(strategy[0], theme),
        ...strategy.slice(1),
      ] : strategy),
  }
  return polishBranchForStoryPromise(applyChoiceDoctorOverride(branch, profileKey), theme, profileKey)
}

function applyChoiceDoctorOverride(branch, profileKey) {
  const rawOverride = AI_CHOICE_DOCTOR_OVERRIDES[branch.id]
  const override = replaceProfileValue(rawOverride, profileKey)
  if (!override) return branch
  return {
    ...branch,
    settingLabel: override.settingLabel || branch.settingLabel,
    funGoal: override.funGoal || branch.funGoal,
    problemLabel: override.problemLabel || branch.problemLabel,
    problemObject: override.problemObject || branch.problemObject,
    problemState: override.problemState || branch.problemState,
    solvedState: override.solvedState || branch.solvedState,
    playfulProblem: override.playfulProblem || branch.playfulProblem,
    whyProblemMatters: override.whyProblemMatters || branch.whyProblemMatters,
    helpers: Array.isArray(override.helpers) && override.helpers.length === 6 ? override.helpers : branch.helpers,
    helperReason: override.helperReason || branch.helperReason,
    strategies: Array.isArray(override.strategies) && override.strategies.length === 6 ? override.strategies : branch.strategies,
    choiceDoctorOverride: true,
  }
}

function buildTree(theme) {
  const profileKey = profileKeyFor(theme)
  const design = PROFILE_DESIGNS[profileKey]
  const branches = design.problems.map((problem, index) => buildBranch(theme, profileKey, design, problem, index))
  return {
    version: VERSION,
    themeId: theme.id,
    themeLabel: theme.label,
    source: 'authored-exact-profile-catalog',
    profileKey,
    themeFlavor: design.flavor,
    branches,
  }
}

function validateTree(tree) {
  const text = JSON.stringify(tree)
  const generic = /\b(?:High Ribbon|Tippy Treats|Sleepy Seeds|Runaway Colors|Mixed Beats|Crowded Play Spot|token parade|arcade ribbon|dino bell|bright sign|trail guide|wagon wheel|path was blocked|needed the path|clue card|missing key|lost path)\b/i
  if (generic.test(text)) throw new Error(`Exact tree for "${tree.themeId}" contains banned generic story text.`)
  const profileKey = profileKeyFor({ id: tree.themeId })
  if (!SNACK_ALLOWED_PROFILES.has(profileKey) && /\bsnack\b/i.test(text)) {
    throw new Error(`Exact tree for "${tree.themeId}" contains snack filler outside a food/party/circus theme.`)
  }
  if (/\bopen the [a-z0-9 -]*\bgate\b/i.test(text) && !/\b(?:castle|airport|boarding|garden|zoo|habitat|royal)\s+gate\b/i.test(text)) {
    throw new Error(`Exact tree for "${tree.themeId}" contains a vague gate-opening goal.`)
  }
  if (tree.branches.length !== 6) throw new Error(`Exact tree for "${tree.themeId}" needs six branches.`)
  tree.branches.forEach((branch) => {
    if ((branch.helpers || []).length !== 6) throw new Error(`${branch.id} needs six helpers.`)
    if ((branch.strategies || []).length !== 6) throw new Error(`${branch.id} needs six strategies.`)
    const families = new Set(branch.strategies.map((strategy) => strategy[1]))
    if (families.size < 5) throw new Error(`${branch.id} needs varied strategy families.`)
  })
}

const RAW_EXACT_THEME_STORY_TREES = Object.fromEntries(themeChoices.map((theme) => {
  const tree = buildTree(theme)
  validateTree(tree)
  return [theme.id, tree]
}))

export const GENERATED_EXACT_THEME_STORY_TREES = makeVisibleLabelsThemeOwned(RAW_EXACT_THEME_STORY_TREES)

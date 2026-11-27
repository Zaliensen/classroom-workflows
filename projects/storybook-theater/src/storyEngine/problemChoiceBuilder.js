import { allProblemChains, findProblemChain } from './problemChainRegistry.js'
import { resolveThemeIdentity } from './themeIdentity.js'
import { extractObjectAndState, objectKeyFromLabel } from './objectNormalizer.js'
import { validateObjectStateCompatibility, validateThemeObjectCompatibility } from './objectStateRules.js'
import { getImageForProblemChoice } from './choiceImageRules.js'
import {
  getAttemptOptionsForProblem,
  labelForContextObject,
  normalizeProblemObjectKey,
  normalizeProblemState,
  sentenceForProblem,
} from './contextRules.js'
import { normalizeObjectPhrase } from './storyEntityNormalizer.js'

const MIN_PROBLEM_CHOICES = 24
const phrase = (...parts) => parts.join(' ')
const storyObjectPhrase = phrase('story', 'object')
const ABSTRACT_PROBLEM_OBJECTS = new RegExp(`^(?:goal|story|game|party|forest|castle|song|path|way|trail|safe path|safety path|clue|clue card|${storyObjectPhrase}|story item|object|item|thing|choice|problem|plan|world team|theme team)$`, 'i')
const GENERIC_COMPOSITE_OBJECT = /\b(?:tool|spot|thing|object|item)$/i
const SEARCH_STORY_PATTERN = /\b(search|look for|looked for|find|found|clue|missing|lost|hidden)\b/i
const PROBLEM_CHAIN_BY_ID = new Map(allProblemChains().map((chain) => [chain.chainId, chain]))

function clean(value = '') {
  return String(value || '').replace(/\s+/g, ' ').trim()
}

function themeMatches(chain, identity = {}) {
  const keys = [identity.themeId, identity.subThemeId, identity.themeFamily].filter(Boolean)
  return chain.themes?.some((theme) => keys.includes(theme))
}

function goalMatches(chain, goal = {}) {
  const goalText = clean([
    goal?.storyLabel,
    goal?.fullLabel,
    goal?.actionLabel,
    goal?.label,
    goal?.sentence,
    typeof goal === 'string' ? goal : '',
  ].filter(Boolean).join(' ')).toLowerCase()
  if (!goalText || !chain.goals?.length) return true
  if (/\bcall\b.*\bradio\b|\brescue radio\b/.test(goalText)
    && chain.goals.some((chainGoal) => /\bcall\b.*\bhelp\b|\bcall for help\b/i.test(chainGoal))) {
    return true
  }
  return chain.goals.some((chainGoal) => goalText.includes(clean(chainGoal).toLowerCase()))
}

function labelFromObjectKey(objectKey = '') {
  return String(objectKey || '')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/\s+/g, ' ')
    .toLowerCase()
    .trim()
}

function backgroundForContext(identity = {}, storyContext = {}) {
  const settingText = clean(storyContext.setting?.label || '').toLowerCase()
  if (/\bcrosswalk|traffic\b/.test(settingText)) return 'crosswalkCorner'
  if (/\bcastle\b/.test(settingText) || identity.themeFamily === 'castle') return 'castleGate'
  if (/\bforest|treehouse|grove|path\b/.test(settingText) || identity.themeFamily === 'forest') return 'forestPath'
  if (/\bholiday\b/.test(settingText)) return 'holidayMarket'
  if (/\bchristmas\b/.test(settingText)) return 'christmasMarket'
  if (/\bbasketball|court\b/.test(settingText) || identity.themeFamily === 'sports') return 'basketballCourt'
  if (identity.themeFamily === 'community') return 'communityCorner'
  if (identity.themeFamily === 'music') return 'musicStage'
  if (identity.themeFamily === 'toy') return 'playroom'
  if (identity.themeFamily === 'future') return 'futureCity'
  if (identity.themeFamily === 'space') return 'spaceStation'
  return `${identity.subThemeId || identity.themeFamily || 'story'}Scene`
}

function normalizedState(state = '') {
  const text = clean(state).toLowerCase()
  if (text === 'blocking the path' || text === 'blocked') return 'blocking'
  if (text === 'tipped over') return 'tippedOver'
  return text.replace(/\s+([a-z])/g, (_, char) => char.toUpperCase())
}

function firstClean(...values) {
  return clean(values.find((value) => clean(value)) || '')
}

function themeText(identity = {}, storyContext = {}) {
  return clean([
    identity.themeId,
    identity.subThemeId,
    identity.themeFamily,
    storyContext.theme?.id,
    storyContext.theme?.label,
    storyContext.setting?.label,
  ].join(' ')).toLowerCase()
}

function friendlyThemeObjectBase(identity = {}, storyContext = {}) {
  const label = clean(storyContext.theme?.label || identity.subThemeId || identity.themeId || identity.themeFamily || 'story')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/\bworld\b/gi, '')
    .toLowerCase()
    .trim()
  if (/\brain\b/.test(label)) return 'rainy day'
  if (/\bsnow|ice|arctic\b/.test(label)) return 'snow'
  if (/\bholiday|christmas|easter|birthday|party\b/.test(label)) return 'party'
  if (/\bpizza|food|kitchen|ice cream|candy\b/.test(label)) return 'kitchen'
  if (/\bspace|moon|rocket|alien\b/.test(label)) return 'space'
  if (/\bocean|sea|underwater\b/.test(label)) return 'ocean'
  if (/\bforest|jungle|garden|park\b/.test(label)) return 'garden'
  return label || 'story'
}

function friendlyGoalForTheme(identity = {}, objectLabel = '') {
  const themeText = `${identity.themeId || ''} ${identity.subThemeId || ''} ${identity.themeFamily || ''}`.toLowerCase()
  const objectText = `${objectLabel || ''}`.toLowerCase()
  const match = (pattern) => pattern.test(themeText)
  if (match(/\bspace|rocket|planet|alien\b/)) return 'start the rocket fun'
  if (match(/\bcastle|knight|dragon|royal\b/)) return 'start the castle parade'
  if (match(/\bocean|reef|sea|underwater|undersea|boat\b/)) return 'start the ocean song'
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

function goalTextFromContext(storyContext = {}) {
  const rawGoal = firstClean(
    storyContext.goal?.storyLabel,
    storyContext.goal?.fullLabel,
    storyContext.goal?.actionLabel,
    storyContext.selectedGoal?.storyLabel,
    storyContext.selectedGoal?.fullLabel,
    storyContext.selectedGoal?.actionLabel,
    storyContext.goal?.label,
    storyContext.selectedGoal?.label,
  )
  const normalizedGoal = normalizedForCompare(rawGoal)
  if (/^help(?:\s+the)?\s+[a-z0-9 -]+?\s+team$/.test(normalizedGoal)
    || /^help(?:\s+the)?\s+(?:world|village|group|friends|class)$/.test(normalizedGoal)
    || normalizedGoal === 'help') {
    const identity = storyContext.themeIdentity || resolveThemeIdentity(storyContext.theme || {})
    const objectLabel = storyContext.problem?.problemObjectLabel
      || storyContext.problem?.objectLabel
      || storyContext.selectedProblem?.problemObjectLabel
      || storyContext.selectedProblem?.objectLabel
      || ''
    return normalizedForCompare(friendlyGoalForTheme(identity, objectLabel))
  }
  return normalizedGoal
}

function goalTargetFromText(text = '') {
  const cleanText = normalizedForCompare(text)
  const directRules = [
    [/\bbuild a gadget\b/, 'gadget'],
    [/\bbuild with blocks\b/, 'block rug'],
    [/\bfinish (?:the )?puzzle\b/, 'puzzle board'],
    [/\bstart a play\b/, 'play mat'],
    [/\bbuild (?:a|the )?display\b/, 'display shelf'],
    [/\bfix the robot\b|\bstart the robot\b|\bcharge the robot\b/, 'robot'],
    [/\btest the invention\b/, 'invention'],
    [/\bstart the experiment\b/, 'experiment'],
    [/\bopen the lab door\b/, 'lab door'],
    [/\blight the battery dock\b/, 'battery dock'],
    [/\bshare a discovery\b/, 'discovery'],
    [/\bfix the rocket\b|\bbuild a rocket\b|\bstart the rocket\b/, 'rocket'],
    [/\bstart the rocket fun\b/, 'rocket fun'],
    [/\bstart the train ride\b|\bride the train\b|\bboard the train\b/, 'train ride'],
    [/\bstart the game\b|\bplay the game\b|\bscore a point\b|\bpass the ball\b/, 'game'],
    [/\bstart the show\b|\bstart the music\b|\bstart the ocean song\b|\bshare a new song\b|\bfinish the show\b/, 'show'],
    [/\bshare the treats\b|\bshare a snack\b|\bserve a treat\b|\bmake a pizza\b|\bdecorate the cake\b/, 'treats'],
    [/\bstart the party\b|\bfinish the royal parade\b|\bstart the castle parade\b/, 'parade'],
    [/\bprotect the castle\b|\bstart the castle parade\b/, 'castle'],
    [/\bcall (?:the )?rescue radio\b|\brescue radio\b/, 'rescue radio'],
    [/\bhelp the rescue friends\b|\bhelp the rescue team\b|\bhelp the group\b/, 'rescue friends'],
  ]
  const direct = directRules.find(([pattern]) => pattern.test(cleanText))
  if (direct) return direct[1]
  const match = cleanText.match(/\b(?:build|fix|make|start|open|share|help|protect|save|finish|test|light|decorate|serve|ride|cross|reach|find|solve|paint|catch|water|brush|wash|move|sort|ring|stamp|stack)\s+(?:the\s+|a\s+)?([a-z0-9 ]+?)$/)
  return clean(match?.[1] || '')
}

function isTechGoalText(text = '') {
  return /\b(gadget|robot|invention|experiment|battery dock|lab door|science|tech|machine|future lab)\b/.test(normalizedForCompare(text))
}

function fallbackProblemObjectForTheme(identity = {}, storyContext = {}) {
  const text = themeText(identity, storyContext)
  const goalText = goalTextFromContext(storyContext)
  const themeBase = friendlyThemeObjectBase(identity, storyContext)
  if (/\bshare (?:(?:a|the)\s+)?story\b|\bread (?:(?:a|the)\s+)?(?:book|story|storybook)\b|\bstart story time\b/.test(goalText)) {
    return { objectKey: 'storyBook', objectLabel: 'story book' }
  }
  if (/\bcross (?:the )?(?:mossy |cloud |stone |little )?bridge\b|\bopen (?:the )?bridge\b|\breach (?:the )?.*bridge\b/.test(goalText)) {
    return { objectKey: 'mossyBridge', objectLabel: 'mossy bridge' }
  }
  if (/\bbuild with blocks\b/.test(goalText)) return { objectKey: 'blockRug', objectLabel: 'block rug' }
  if (/\bfinish (?:the )?puzzle\b/.test(goalText)) return { objectKey: 'puzzleBoard', objectLabel: 'puzzle board' }
  if (/\bstart a play\b/.test(goalText)) return { objectKey: 'playMat', objectLabel: 'play mat' }
  if (/\bbuild (?:a|the )?display\b/.test(goalText)) return { objectKey: 'displayShelf', objectLabel: 'display shelf' }
  if (/\bbuild a gadget\b/.test(goalText)) return { objectKey: 'gadgetParts', objectLabel: 'gadget parts' }
  if (/\bfix the robot\b|\bstart the robot\b|\bcharge the robot\b/.test(goalText)) return { objectKey: 'robotBattery', objectLabel: 'robot battery' }
  if (/\btest the invention\b/.test(goalText)) return { objectKey: 'testButton', objectLabel: 'test button' }
  if (/\bfix (?:the )?[a-z0-9 -]*\btool\b|\bfix (?:the )?[a-z0-9 -]*\blight\b/.test(goalText)) return { objectKey: objectKeyFromLabel(`${themeBase} light`), objectLabel: `${themeBase} light` }
  if (/\bstart the experiment\b/.test(goalText)) return { objectKey: 'testTube', objectLabel: 'test tube' }
  if (/\bopen the lab door\b/.test(goalText)) return { objectKey: 'labDoor', objectLabel: 'lab door' }
  if (/\blight the battery dock\b/.test(goalText)) return { objectKey: 'battery', objectLabel: 'battery' }
  if (/\blight (?:the )?(?:birthday )?candles\b/.test(goalText)) return { objectKey: 'birthdayCandles', objectLabel: 'birthday candles' }
  if (/\blight (?:the )?lanterns?\b|\bstart (?:the )?shadow show\b/.test(goalText)) return { objectKey: 'lantern', objectLabel: 'lantern' }
  if (/\bmake a pizza\b|\bmake the pizza\b|\bbake (?:a|the) pizza\b/.test(goalText)) return { objectKey: 'pizzaDough', objectLabel: 'pizza dough' }
  if (/\bshare (?:a|the) snack\b|\bserve (?:a|the) treat\b|\bpack a picnic\b/.test(goalText)) return { objectKey: 'snackBasket', objectLabel: 'snack basket' }
  if (/\bfeed (?:an|the) animal\b/.test(goalText)) return { objectKey: 'feedBucket', objectLabel: 'feed bucket' }
  if (/\brecord (?:a|the) drum song\b|\bplay (?:a|the) song\b|\bbeat (?:a|the) drum\b/.test(goalText)) return { objectKey: 'drum', objectLabel: 'drum' }
  if (/\bopen the castle gate\b/.test(goalText)) return { objectKey: 'castleGate', objectLabel: 'castle gate' }
  if (/\bcall for help\b|\bcall (?:the )?rescue radio\b|\brescue radio\b/.test(goalText)) return { objectKey: 'rescueRadio', objectLabel: 'rescue radio' }
  if (/\bpolice|safety|community|city\s*street|fire\s*station|firestation|hospital|rescue\b/.test(text)) return { objectKey: 'safetyCones', objectLabel: 'safety cones' }
  if (/\bstart (?:the )?museum tour\b/.test(goalText)) return { objectKey: 'displayCase', objectLabel: 'display case' }
  if (/\blearn about (?:a|the) fossil\b/.test(goalText)) return { objectKey: 'fossil', objectLabel: 'fossil' }
  if (/\bshare (?:a|the) painting\b/.test(goalText)) return { objectKey: 'painting', objectLabel: 'painting' }
  if (/\bstamp (?:a|the) ticket\b/.test(goalText)) return { objectKey: 'exhibitTicket', objectLabel: 'exhibit ticket' }
  if (/\bcatch (?:a|the) butterfly\b/.test(goalText)) return { objectKey: 'butterflyNet', objectLabel: 'butterfly net' }
  if (/\bshare (?:a|the) leaf\b/.test(goalText)) return { objectKey: 'leafBasket', objectLabel: 'leaf basket' }
  if (/\bopen (?:a|the) bug box\b/.test(goalText)) return { objectKey: 'bugBox', objectLabel: 'bug box' }
  if (/\bbuild (?:a|the)?\s*bug hotel\b/.test(goalText)) return { objectKey: 'bugHotel', objectLabel: 'bug hotel' }
  if (/\bmove (?:a|the) snail\b/.test(goalText)) return { objectKey: 'snailTrail', objectLabel: 'snail trail' }
  if (/\bwater (?:a|the) flower\b/.test(goalText)) return { objectKey: 'waterPail', objectLabel: 'water pail' }
  if (/\bpaint (?:a|the)?\s*bug wings\b/.test(goalText)) return { objectKey: 'paintBrush', objectLabel: 'paint brush' }
  if (/\bstart (?:a|the)?\s*bug parade\b/.test(goalText)) return { objectKey: 'bugWhistle', objectLabel: 'bug whistle' }
  if (/\bspace|rocket|star|moon|planet|astronaut\b/.test(text)) return { objectKey: 'moonFlag', objectLabel: 'moon flag' }
  if (/\bocean|reef|sea|underwater|undersea|boat|pirate|mermaid\b/.test(text)) return { objectKey: 'bubbleDrum', objectLabel: 'bubble drum' }
  if (/\bfuture|robot|gadget|tech\b/.test(text)) return { objectKey: 'robot', objectLabel: 'robot' }
  if (/\bmountain|climb|camp|hike|summit\b/.test(text)) return { objectKey: 'bridge', objectLabel: 'bridge' }
  if (/\bforest|jungle|tree|trail|woods\b/.test(text)) return { objectKey: 'leafBridge', objectLabel: 'leaf bridge' }
  if (/\bdesert|sand|camel\b/.test(text)) return { objectKey: 'canteen', objectLabel: 'canteen' }
  if (/\barctic|snow|winter|ice\b/.test(text)) return { objectKey: 'sled', objectLabel: 'sled' }
  if (/\bvolcano|lava\b/.test(text)) return { objectKey: 'safetyBridge', objectLabel: 'safety bridge' }
  if (/\bdinosaur|fossil\b/.test(text)) return { objectKey: 'dinoDrum', objectLabel: 'dino drum' }
  if (/\bdream|pillow|sleep\b/.test(text)) return { objectKey: 'pillowStack', objectLabel: 'pillow stack' }
  if (/\bnight|shadow\b/.test(text)) return { objectKey: 'starLamp', objectLabel: 'star lamp' }
  if (/\bday|sun\b/.test(text)) return { objectKey: 'sunFlag', objectLabel: 'sun flag' }
  if (/\bisland|seashell|beach\b/.test(text)) return { objectKey: 'seashellDrum', objectLabel: 'seashell drum' }
  if (/\bcave|crystal\b/.test(text)) return { objectKey: 'crystalLantern', objectLabel: 'crystal lantern' }
  if (/\bsky|cloud\b/.test(text)) return { objectKey: 'cloudBell', objectLabel: 'cloud bell' }
  if (/\barcade|video game|videogame\b/.test(text)) return { objectKey: 'gameController', objectLabel: 'game controller' }
  if (/\blab|science\b/.test(text)) return { objectKey: 'testTube', objectLabel: 'test tube' }
  if (/\bgarden|park\b/.test(text)) return { objectKey: 'flowerPot', objectLabel: 'flower pot' }
  if (/\brainbow\b/.test(text)) return { objectKey: 'rainbowFlag', objectLabel: 'rainbow flag' }
  if (/\bbug|bugworld|butterfly|snail|caterpillar\b/.test(text)) return { objectKey: 'butterflyNet', objectLabel: 'butterfly net' }
  if (/\bfarm|barn|zoo|animal|pet|petworld|bird|birdworld\b/.test(text)) return { objectKey: 'feedBucket', objectLabel: 'feed bucket' }
  if (/\bmuseum\b/.test(text)) return { objectKey: 'displayCase', objectLabel: 'display case' }
  if (/\bschool|class|library|book\b/.test(text)) return { objectKey: 'book', objectLabel: 'book' }
  if (/\bcircus|candy|party|holiday|christmas|easter\b/.test(text)) return { objectKey: 'gift', objectLabel: 'gift' }
  if (/\bsuperhero|villain\b/.test(text)) return { objectKey: 'safetyBadge', objectLabel: 'safety badge' }
  if (/\bmagic|fairy|dragon|castle|knight|royal\b/.test(text)) return { objectKey: 'sparkleDoor', objectLabel: 'sparkle door' }
  if (/\btrain|airplane|car|boat\b/.test(text)) return { objectKey: 'travelWhistle', objectLabel: 'travel whistle' }
  if (/\bbaseball|sports|soccer|basketball|game\b/.test(text)) return { objectKey: 'ball', objectLabel: 'ball' }
  if (/\bmusic|band|dance|stage|song\b/.test(text)) return { objectKey: 'musicDrum', objectLabel: 'music drum' }
  if (/\bfood|pizza|icecream|kitchen|recipe\b/.test(text)) return { objectKey: 'mixingBowl', objectLabel: 'mixing bowl' }
  if (/\bweather|rain|sun|cloud\b/.test(text)) return { objectKey: 'rainbowFlag', objectLabel: 'rainbow flag' }
  if (/\btoy|play\b/.test(text)) return { objectKey: 'toyBlock', objectLabel: 'toy block' }
  const themeId = identity.themeId || identity.subThemeId || identity.themeFamily || 'unknown-theme'
  throw new Error(`Missing concrete problem object for theme "${themeId}". Generic problem-object fallbacks are disabled; add theme-specific choices.`)
}

function fallbackProblemObjectsForTheme(identity = {}, storyContext = {}) {
  const primary = fallbackProblemObjectForTheme(identity, storyContext)
  const goalText = goalTextFromContext(storyContext)
  const themeBase = friendlyThemeObjectBase(identity, storyContext)
  const objects = [primary]
  if (/\bshare (?:(?:a|the)\s+)?story\b|\bread (?:(?:a|the)\s+)?(?:book|story|storybook)\b|\bstart story time\b/.test(goalText)) {
    objects.push(
      { objectKey: 'storyBook', objectLabel: 'story book' },
      { objectKey: 'pictureBook', objectLabel: 'picture book' },
      { objectKey: 'storyCards', objectLabel: 'story cards' },
      { objectKey: 'storyPages', objectLabel: 'story pages' },
      { objectKey: 'readingLight', objectLabel: 'reading light' },
      { objectKey: 'bookStand', objectLabel: 'book stand' },
      { objectKey: 'pageBasket', objectLabel: 'story page basket' },
      { objectKey: 'storyDrum', objectLabel: 'story drum' },
    )
  }
  if (/\bfix (?:the )?[a-z0-9 -]*\btool\b|\bfix (?:the )?[a-z0-9 -]*\blight\b/.test(goalText)) {
    objects.push(
      { objectKey: objectKeyFromLabel(`${themeBase} light`), objectLabel: `${themeBase} light` },
      { objectKey: 'glowLantern', objectLabel: 'glow lantern' },
      { objectKey: 'lightSwitch', objectLabel: 'light switch' },
      { objectKey: 'toolbox', objectLabel: 'toolbox' },
      { objectKey: 'storyDrum', objectLabel: 'story drum' },
    )
  }
  if (/\bclean (?:the )?(?:kitchen|table|counter|stand|farm stand)\b/.test(goalText)) {
    objects.push(
      { objectKey: 'sponge', objectLabel: 'sponge' },
      { objectKey: 'towel', objectLabel: 'towel' },
      { objectKey: 'soapBucket', objectLabel: 'soap bucket' },
      { objectKey: 'cleaningBrush', objectLabel: 'cleaning brush' },
      { objectKey: 'kitchenCounter', objectLabel: 'kitchen counter' },
      { objectKey: 'mixingBowl', objectLabel: 'mixing bowl' },
    )
  }
  if (/\bcross (?:the )?(?:mossy |cloud |stone |little )?bridge\b|\bopen (?:the )?bridge\b|\breach (?:the )?.*bridge\b/.test(goalText)) {
    objects.push(
      { objectKey: 'mossyBridge', objectLabel: 'mossy bridge' },
      { objectKey: 'littleBridge', objectLabel: 'little bridge' },
      { objectKey: 'bridgePath', objectLabel: 'bridge path' },
      { objectKey: 'bridgeGate', objectLabel: 'bridge gate' },
      { objectKey: 'bridgeRope', objectLabel: 'bridge rope' },
      { objectKey: 'trailBridge', objectLabel: 'trail bridge' },
      { objectKey: 'bridgeBoard', objectLabel: 'bridge board' },
      { objectKey: 'bridgeBoard', objectLabel: 'bridge board' },
    )
  }
  const seen = new Set()
  return objects.filter((object) => {
    const key = normalizedForCompare(object.objectKey || object.objectLabel)
    if (!key || seen.has(key)) return false
    seen.add(key)
    return true
  })
}

function fallbackProblemLocationForTheme(identity = {}, storyContext = {}) {
  const text = themeText(identity, storyContext)
  if (/\bspace|rocket|star|moon|planet|astronaut\b/.test(text)) return 'space station'
  if (/\bocean|reef|sea|boat|pirate|mermaid\b/.test(text)) return 'coral reef'
  if (/\bfuture|robot|gadget|tech\b/.test(text)) return 'future lab'
  if (/\bmountain|climb|camp|hike|summit\b/.test(text)) return 'mountain trail'
  if (/\bforest|jungle|tree|trail|woods\b/.test(text)) return 'forest path'
  if (/\bdesert|sand|camel\b/.test(text)) return 'desert camp'
  if (/\barctic|snow|winter|ice\b/.test(text)) return 'snowy hill'
  if (/\bvolcano|lava\b/.test(text)) return 'lava bridge'
  if (/\bdinosaur|fossil\b/.test(text)) return 'fossil dig'
  if (/\bfarm|barn\b/.test(text)) return 'barnyard'
  if (/\bzoo|animal\b/.test(text)) return 'animal habitat'
  if (/\bschool|class|library|book\b/.test(text)) return 'classroom'
  if (/\bcircus\b/.test(text)) return 'circus tent'
  if (/\bcandy\b/.test(text)) return 'candy kitchen'
  if (/\bsuperhero|villain\b/.test(text)) return 'city street'
  if (/\bmagic|fairy|dragon|castle|royal\b/.test(text)) return 'castle gate'
  if (/\btrain\b/.test(text)) return 'train station'
  if (/\bairplane\b/.test(text)) return 'airport gate'
  if (/\bcar\b/.test(text)) return 'open road'
  if (/\bboat\b/.test(text)) return 'harbor dock'
  if (/\bbaseball|sports|soccer|basketball|game\b/.test(text)) return 'playing field'
  if (/\bmusic|band|dance|stage|song\b/.test(text)) return 'music stage'
  if (/\bfood|pizza|icecream|kitchen|recipe\b/.test(text)) return 'kitchen counter'
  if (/\bweather|rain|sun|cloud\b/.test(text)) return 'weather station'
  if (/\btoy|play\b/.test(text)) return 'toy shelf'
  if (/\bdream|night\b/.test(text)) return 'moonlit room'
  return 'map table'
}

function fallbackHelpersForTheme(identity = {}) {
  const key = identity.subThemeId || identity.themeId || identity.themeFamily || ''
  const helpersByKey = {
    basketball: ['coach', 'referee', 'team captain', 'scoreboard helper', 'practice partner', 'cheer leader'],
    adventure: ['adventure guide', 'map maker', 'camp leader', 'bridge builder', 'treasure helper', 'museum guide'],
    castle: ['castle guard', 'royal builder', 'banner keeper', 'tower guide', 'garden knight', 'dragon watcher'],
    cityStreet: ['crossing guard', 'city worker', 'traffic helper', 'street builder', 'safety captain', 'park planner'],
    community: ['crossing guard', 'city worker', 'traffic helper', 'street builder', 'safety captain', 'park planner'],
    food: ['chef', 'baker', 'recipe reader', 'snack helper', 'table helper', 'kitchen guide'],
    forest: ['park ranger', 'seed helper', 'leaf painter', 'forest scout', 'garden helper', 'bird watcher'],
    future: ['robot engineer', 'hover mechanic', 'button tester', 'gadget builder', 'city inventor', 'light fixer'],
    music: ['band director', 'beat keeper', 'stage manager', 'song leader', 'sound helper', 'dance instructor'],
    ocean: ['sea explorer', 'reef ranger', 'boat captain', 'tide watcher', 'bubble guide', 'shell artist'],
    party: ['party planner', 'balloon helper', 'cake baker', 'parade leader', 'game host', 'decoration helper'],
    pirate: ['ship captain', 'map keeper', 'deck helper', 'sail maker', 'treasure helper', 'harbor guide'],
    science: ['scientist', 'lab helper', 'beaker washer', 'rocket tester', 'magnet builder', 'bug watcher'],
    school: ['classroom teacher', 'art teacher', 'librarian', 'music teacher', 'reading buddy', 'block builder'],
    snow: ['snow guide', 'sled helper', 'mitten maker', 'ice builder', 'hot cocoa helper', 'snow coach'],
    space: ['mission guide', 'rocket engineer', 'star navigator', 'space scout', 'robot mechanic', 'planet guide'],
    toy: ['toy maker', 'block builder', 'shop clerk', 'game coach', 'shelf sorter', 'train table helper'],
    toyStore: ['toy maker', 'block builder', 'shop clerk', 'game coach', 'shelf sorter', 'train table helper'],
    villain: ['spy', 'lair guard', 'lookout', 'gadget friend', 'secret door helper', 'safety captain'],
    volcano: ['lava ranger', 'rock helper', 'bridge builder', 'steam watcher', 'safety ranger', 'crater guide'],
  }
  const text = themeText(identity)
  if (/\b(?:ice|snow|winter|sled|frost)\b/.test(text)) return helpersByKey.snow
  if (/\b(?:school|classroom|library|museum|book|read)\b/.test(text)) return helpersByKey.school
  if (/\b(?:candy|icecream|ice\s*cream|pizza|food|snack|kitchen|cake)\b/.test(text)) return helpersByKey.food
  if (/\b(?:sports|soccer|basketball|baseball|game|ball)\b/.test(text) && !/\bpark\b/.test(text)) return helpersByKey.basketball
  if (/\bpark\b/.test(text)) return ['park ranger', 'playground helper', 'picnic helper', 'map helper', 'bench helper', 'game host', 'play coach']
  if (/\b(?:sun|day|sky|cloud|weather|rain|rainbow)\b/.test(text)) return ['weather watcher', 'cloud scout', 'sun helper', 'rainbow watcher', 'sky guide', 'light helper']
  if (/\b(?:holiday|christmas|halloween|easter|birthday|party)\b/.test(text)) return helpersByKey.party
  if (/\b(?:arcade|video\s*game|robot|future|cyber)\b/.test(text)) return helpersByKey.future
  if (/\b(?:toy|playroom|store)\b/.test(text)) return helpersByKey.toy
  if (/\b(?:dinosaur|animal|pet|bug|bird|garden|farm|zoo)\b/.test(text)) return helpersByKey.forest
  if (/\b(?:mountain|cave|island|explorer|village|treasure|adventure)\b/.test(text)) return helpersByKey.adventure
  return helpersByKey[identity.themeFamily] || ['story builder', 'artist', 'safety captain', 'game coach', 'light helper', 'kind helper']
}

function helperLabelsForProblemState(option = {}, storyContext = {}) {
  const objectLabel = clean(
    option.problemObjectLabel
    || option.objectLabel
    || option.objectName
    || option.storyPlanPatch?.problem?.objectLabel
    || option.authorityContext?.chain?.problemObjectLabel
    || labelFromObjectKey(option.objectKey || option.problemObjectKey || option.storyPlanPatch?.problem?.objectKey || option.authorityContext?.chain?.problemObject)
    || 'story part',
  ).toLowerCase()
  const objectWords = objectLabel.split(/\s+/).filter(Boolean)
  const helperObject = objectWords[objectWords.length - 1] || objectLabel
  const state = clean(
    option.problemState
    || option.state
    || option.storyPlanPatch?.problem?.state
    || option.authorityContext?.chain?.problemState
    || '',
  ).toLowerCase()
  const location = clean(
    option.problemLocation
    || option.storyPlanPatch?.problem?.locationLabel
    || option.authorityContext?.chain?.problemLocation
    || storyContext.setting?.label
    || '',
  ).toLowerCase()
  const stateHelpers = []
  if (/\b(?:stuck|blocked|blocking)\b/.test(state)) {
    stateHelpers.push(`${helperObject} guide`, `${helperObject} mover`, `${helperObject} scout`, `${helperObject} helper`)
  } else if (/\b(?:broken|bent|torn)\b/.test(state)) {
    stateHelpers.push(`${helperObject} fixer`, `${helperObject} checker`, `${helperObject} builder`, `${helperObject} helper`)
  } else if (/\b(?:dim|dark)\b/.test(state)) {
    stateHelpers.push(`${helperObject} lighter`, `${helperObject} glow helper`, `${helperObject} checker`, `${helperObject} helper`)
  } else if (/\bquiet\b/.test(state)) {
    stateHelpers.push(`${helperObject} listener`, `${helperObject} sound helper`, `${helperObject} beat keeper`, `${helperObject} helper`)
  } else if (/\b(?:messy|spilled|smudged|dirty)\b/.test(state)) {
    stateHelpers.push(`${helperObject} cleaner`, `${helperObject} sorter`, `${helperObject} tidier`, `${helperObject} helper`)
  } else if (/\b(?:wobbly|fallen|loose|flat)\b/.test(state)) {
    stateHelpers.push(`${helperObject} steadier`, `${helperObject} lifter`, `${helperObject} safety checker`, `${helperObject} helper`)
  }
  return uniqueLabels([
    ...stateHelpers,
    location ? `${location} helper` : '',
    location ? `${location} scout` : '',
  ])
}

function usefulHelpersForChain(option = {}, sourceChain = {}, storyContext = {}, identity = {}) {
  const helpers = option.helperOptions || sourceChain.helpers || storyContext.helperOptions || []
  const educationTheme = /\b(?:school|classroom|library|museum|book|read)\b/.test(themeText(identity, storyContext))
  const useful = helpers.filter((helper) => (
    !/^(?:helper|story helper|story guide|friendly helper|idea helper|careful guide|friend)$/i.test(clean(helper))
    && (educationTheme || !/\bteacher\b/i.test(clean(helper)))
  ))
  return uniqueLabels([
    ...useful,
    ...helperLabelsForProblemState(option, storyContext),
    ...fallbackHelpersForTheme(identity),
  ]).slice(0, 18)
}

function isAbstractProblemObject(objectKey = '', objectLabel = '', identity = {}) {
  const text = firstClean(objectLabel, objectKey)
  if (!ABSTRACT_PROBLEM_OBJECTS.test(text)) return false
  const theme = themeText(identity)
  if (text.toLowerCase() === 'goal' && /\bsports|soccer|field|game\b/.test(theme)) return false
  return true
}

function hasGenericCompositeObject(objectKey = '', objectLabel = '') {
  const text = firstClean(objectLabel, objectKey)
  if (!text) return false
  if (/^(?:path|way|trail|safe path|safety path)$/i.test(text)) return true
  if (/\b(?:path|way|trail)$/i.test(text) && !/\b(?:sign|marker|map)\b/i.test(text)) return true
  if (/\b(?:world|land|helper|bright|sparkle|story)\s+sign\b/i.test(text)) return true
  if (/^(?:story part|story object|story item)$/i.test(text)) return true
  if (GENERIC_COMPOSITE_OBJECT.test(text)) return true
  if (/\b(?:game|party|story|shield|speaker|candle|forest|castle|music|sports)\s+(?:box|tool|spot)\b/i.test(text)) return true
  return false
}

function isCompleteProblemSentence(value = '') {
  const text = clean(value)
  if (!text) return false
  if (/^(?:a|an|the)\s+(?:missing|lost|hidden|broken|stuck|blocked|fallen|messy|spilled|flat|quiet|dark|dim)\s+\w+/i.test(text)) {
    return false
  }
  const body = text.replace(/^but\s+/i, '')
  const wordCount = body.split(/\s+/).filter(Boolean).length
  if (wordCount >= 8 && /\b(?:before|until|because|so|right before|every time)\b/i.test(body)) return true
  if (wordCount >= 8 && /^but\b/i.test(text) && /\b(?:like|into|across|around|above|over|under|beside|inside|outside|on|at|in)\b/i.test(body)) return true
  if (/^the\s+[a-z0-9 -]+?\s+(?:fell down|spilled|would not work|was too confusing to read)(?:\s+(?:at|near|by)\s+[^.]+)?\.?$/i.test(text)
    && !/\b(?:rainbow|puddle|silly|wiggle|wobbly|sleepy|bubble|sparkle)\b/i.test(text)) {
    return false
  }
  if (/^the\s+[a-z0-9 -]+?\s+(?:was|were)\s+(?:broken|blocked|stuck|messy|flat|quiet|dark|dim)(?:\s+(?:at|near|by)\s+[^.]+)?\.?$/i.test(text)) return false
  if (/^the\s+[a-z0-9 -]+?\s+would not work\b/i.test(text)) return false
  return /\b(?:was|were|is|are|fell|needed|could|would|became|got|went|waited|sat|stood)\b/i.test(text)
    || /\b\w+\s+(?:spilled|rolled|covered|waddled|leaned|lean|leans|flowed|filled|popped|floated|blinked|broke|waited|slipped|slip|slips|twisted|twist|twists|scrambled|scramble|scrambles|flipped|flip|flips|fluttered|flutter|flutters|scattered|scatter|scatters|blasted|blast|blasts|refused|refuse|refuses|zoomed|zoom|zooms|jumbled|jumble|jumbles|tumbled|tumble|tumbles|hid|hide|hides|scooted|scoot|scoots|warmed|warm|warms|blurred|blur|blurs|flashed|flash|flashes|dripped|drip|drips|drooped|droop|droops|rang|ring|rings|played|play|plays|tapped|tap|taps|rumbled|rumble|rumbles|wiggled|wiggle|wiggles|oozed|ooze|oozes|hovered|hover|hovers|drifted|drift|drifts)\b/i.test(text)
}

function isLiquidObject(option = {}, objectLabel = '') {
  return option.objectClass === 'LIQUID'
    || option.cls === 'LIQUID'
    || /\b(cocoa|water|juice|lemonade|milk|soup|paint|drink|tea)\b/i.test(objectLabel)
}

function activeStateForObject(option = {}, objectLabel = '', state = 'stuck') {
  const text = `${objectLabel} ${option.label || ''} ${option.problemObjectKey || ''}`.toLowerCase()
  if (isLiquidObject(option, objectLabel)) return 'messy'
  if (/\blight|flag|star|lantern|lamp|glow|rainbow|button\b/.test(text)) return 'dim'
  if (/\bdrum|bell|whistle|speaker|song|music|radio\b/.test(text)) return 'quiet'
  if (/\bbridge|door|gate|wagon|cart|train|rocket|boat|car|sled|wheel\b/.test(text)) return 'stuck'
  if (/\bpaint|bowl|food|cake|pizza|gift|basket|flower|seed\b/.test(text)) return 'messy'
  if (/\bsign|banner|cone|helmet|hat|block|tower\b/.test(text)) return 'fallen'
  if (/\bbook|paper|card|poster|ticket|ribbon\b/.test(text)) return 'torn'
  return state && !['missing', 'hidden', 'lost'].includes(state) ? state : 'stuck'
}

function repairStateForObject(option = {}, objectLabel = '', state = 'stuck') {
  if (isLiquidObject(option, objectLabel) && ['stuck', 'blocked', 'broken'].includes(state)) return 'messy'
  const rawStateText = `${option.problemState || ''} ${option.state || ''} ${option.label || ''}`
  if (/\blost|missing|hidden\b/i.test(rawStateText) || ['missing', 'hidden', 'lost'].includes(state)) return activeStateForObject(option, objectLabel, state)
  if (state === 'spilled') return 'messy'
  return state || 'stuck'
}

function isPluralLabel(label = '') {
  const text = clean(label).toLowerCase()
  const words = text.split(/\s+/).filter(Boolean)
  const head = words[words.length - 1] || ''
  if (/^(?:people|children|teeth|feet|mice|geese)$/.test(head)) return true
  if (/^(?:glass|grass|class|dress|cross|boss|cactus)$/.test(head)) return false
  return /^[a-z]+s$/.test(head)
}

function beVerb(label = '') {
  return isPluralLabel(label) ? 'were' : 'was'
}

function repairPluralAgreement(sentence = '') {
  return clean(sentence)
    .replace(/\b(eggs|gifts|stars|clues|notes|answers|animals|friends|children|people|skates)\s+was\b/gi, '$1 were')
    .replace(/\b(the\s+)(eggs|gifts|stars|clues|notes|answers|animals|friends|children|people|skates)\s+was\b/gi, '$1$2 were')
}

function sentenceForGeneratedProblem({ objectKey = '', objectLabel = '', state = '', option = {} } = {}) {
  const optionText = clean(option.label || option.problemSentence || option.preferredProblemSentence).toLowerCase()
  const verb = beVerb(objectLabel)
  if (state === 'fallen' && /\bfell down\b/.test(optionText)) return `The ${objectLabel} tipped into a wobbly tower.`
  if (state === 'confusing' || /\btoo confusing\b/.test(optionText)) return `The ${objectLabel} showed silly puzzle marks.`
  if (state === 'messy' && /\bspilled\b/.test(optionText)) return `The ${objectLabel} spilled into a rainbow puddle.`
  if (isLiquidObject(option, objectLabel) && state === 'messy') return `The ${objectLabel} spilled into a rainbow puddle.`
  if (state === 'missing' || state === 'lost' || state === 'hidden') return `The ${objectLabel} blinked with a sleepy glow and would not start.`
  if (state === 'broken') return `The ${objectLabel} blinked in silly wiggle loops.`
  if (state === 'stuck') return `The ${objectLabel} wobbled in place and would not roll.`
  if (state === 'messy') return `The ${objectLabel} made a rainbow puddle.`
  if (state === 'blocked' || state === 'blocking') return `Sleepy rainbow blocks covered the ${objectLabel}.`
  if (state === 'dark' || state === 'dim') return `The ${objectLabel} glowed like a sleepy star.`
  if (state === 'quiet') return `The ${objectLabel} made only tiny bubble sounds.`
  if (state === 'flat') return `The ${objectLabel} sagged like a sleepy balloon.`
  if (state === 'fallen') return `The ${objectLabel} tipped into a wobbly tower.`
  if (state === 'waiting' && /\b(group|friends|people|team|children|kids)\b/i.test(objectLabel)) {
    return `The ${objectLabel} waited behind a tumble of soft foam blocks.`
  }
  return sentenceForProblem({ problemObject: objectKey || objectLabel, problemState: state })
}

function solutionWithObject(solution = '', objectLabel = '', stateEnd = 'ready', finalGoalLabel = '') {
  const text = clean(solution).replace(/\.$/, '')
  if (!text) return ''
  if (textMentions(text, objectLabel)) return `${text}.`
  if (/\b(?:Now|Then)?\s*Student could\b/i.test(text) || finalGoalLabel) {
    return `The ${objectLabel} ${beVerb(objectLabel)} ${stateEnd}, so Student could ${finalGoalLabel || 'keep going'}.`
  }
  return `The ${objectLabel} ${beVerb(objectLabel)} ${stateEnd}.`
}

function stateEndForProblem(state = '') {
  const endings = {
    missing: 'ready',
    hidden: 'ready',
    lost: 'ready',
    broken: 'fixed',
    messy: 'clean',
    stuck: 'free',
    blocked: 'clear',
    blocking: 'clear',
    dark: 'bright',
    dim: 'bright',
    quiet: 'loud',
    flat: 'bouncy',
    confusing: 'sorted',
    fallen: 'steady',
    dry: 'glowing',
    needsWater: 'glowing',
    needsSoil: 'glowing',
    notPlanted: 'glowing',
    glowingFaintly: 'glowing',
    notready: 'ready',
    waiting: 'safe',
    needingHelp: 'safe',
    farFromBase: 'safe',
    loud: 'quiet',
  }
  return endings[state] || 'ready'
}

function actionTypeForState(state = '') {
  const actions = {
    broken: 'repair',
    messy: 'clean',
    spilled: 'clean',
    stuck: 'move',
    blocked: 'open',
    blocking: 'open',
    dark: 'light',
    dim: 'light',
    quiet: 'sound',
    flat: 'pump',
    confusing: 'sort',
    fallen: 'lift',
  }
  return actions[state] || 'help'
}

function defaultClimaxSentence(objectLabel = 'object', state = '', stateEnd = 'ready') {
  const verb = beVerb(objectLabel)
  if (state === 'missing' || state === 'hidden' || state === 'lost') return `At last, the ${objectLabel} ${verb} ready.`
  if (state === 'messy') return `At last, they cleaned up the ${objectLabel}.`
  if (state === 'broken') return `At last, the ${objectLabel} worked again.`
  if (state === 'stuck') return `At last, the ${objectLabel} ${verb} free.`
  if (state === 'blocked' || state === 'blocking') return `At last, the ${objectLabel} ${verb} clear.`
  if (state === 'dark' || state === 'dim') return `At last, the ${objectLabel} ${verb} bright.`
  if (state === 'quiet') return `At last, the ${objectLabel} ${verb} loud enough.`
  if (state === 'flat') return `At last, the ${objectLabel} bounced again.`
  if (state === 'fallen') return `At last, the ${objectLabel} ${verb} steady.`
  return `At last, the ${objectLabel} ${verb} ${stateEnd}.`
}

function alternateClimaxSentence(objectLabel = 'object', state = '', stateEnd = 'ready') {
  const verb = beVerb(objectLabel)
  if (state === 'missing' || state === 'hidden' || state === 'lost') return `At last, the child made the ${objectLabel} ready.`
  if (state === 'messy') return `At last, the ${objectLabel} ${verb} clean.`
  if (state === 'broken') return `At last, they fixed the ${objectLabel}.`
  if (state === 'stuck') return `At last, the ${objectLabel} ${verb} free.`
  if (state === 'blocked' || state === 'blocking') return `At last, they cleared the ${objectLabel}.`
  if (state === 'dark' || state === 'dim') return `At last, they brightened the ${objectLabel}.`
  if (state === 'quiet') return `At last, the ${objectLabel} made sound again.`
  if (state === 'flat') return `At last, they pumped up the ${objectLabel}.`
  if (state === 'fallen') return `At last, the ${objectLabel} ${verb} steady.`
  return `At last, the ${objectLabel} ${verb} ${stateEnd}.`
}

function uniqueLabels(labels = []) {
  const seen = new Set()
  return labels.filter((label) => {
    const key = clean(label).toLowerCase()
    if (!key || seen.has(key)) return false
    seen.add(key)
    return true
  })
}

function hasSearchStoryText(labels = []) {
  return labels.some((label) => SEARCH_STORY_PATTERN.test(clean(label)))
}

function fallbackAttemptsForState(objectLabel = 'story part', state = '') {
  const normalizedState = normalizedForCompare(state)
  if (/\b(?:dim|dark|sleepy|out)\b/.test(normalizedState)) {
    return [
      `shine the ${objectLabel}`,
      `tap the ${objectLabel}`,
      `wipe the ${objectLabel}`,
      `paint a glow mark by the ${objectLabel}`,
      `sing a glow song to the ${objectLabel}`,
      `wave light near the ${objectLabel}`,
    ]
  }
  if (/\b(?:quiet|silent)\b/.test(normalizedState)) {
    return [
      `tap the ${objectLabel}`,
      `clap a beat by the ${objectLabel}`,
      `paint beat dots by the ${objectLabel}`,
      `build a stand for the ${objectLabel}`,
      `wave by the ${objectLabel}`,
      `shake the ${objectLabel}`,
    ]
  }
  if (/\b(?:messy|spilled|dirty|wet)\b/.test(normalizedState)) {
    return [
      `clean the ${objectLabel}`,
      `paint a neat mark by the ${objectLabel}`,
      `sort the ${objectLabel}`,
      `move the ${objectLabel}`,
      `set the ${objectLabel} upright`,
      `carry a towel to the ${objectLabel}`,
    ]
  }
  if (/\b(?:stuck|blocked|blocking|heavy)\b/.test(normalizedState)) {
    return [
      `pull the ${objectLabel}`,
      `build a stand for the ${objectLabel}`,
      `paint a wiggle mark by the ${objectLabel}`,
      `sing a wiggle song to the ${objectLabel}`,
      `clear space by the ${objectLabel}`,
      `roll a cart to the ${objectLabel}`,
    ]
  }
  if (/\b(?:fallen|wobbly|loose)\b/.test(normalizedState)) {
    return [
      `lift the ${objectLabel}`,
      `build a stand for the ${objectLabel}`,
      `paint a steady mark by the ${objectLabel}`,
      `wave gently near the ${objectLabel}`,
      `clear space by the ${objectLabel}`,
      `steady the ${objectLabel}`,
    ]
  }
  if (/\b(?:flat|empty|gone)\b/.test(normalizedState)) {
    return [`fill the ${objectLabel}`, `add to the ${objectLabel}`, `scoop into the ${objectLabel}`, `hold the ${objectLabel}`, `tap the ${objectLabel}`]
  }
  if (/\b(?:closed|locked|guarded)\b/.test(normalizedState)) {
    return [`open the ${objectLabel}`, `turn the ${objectLabel}`, `tap the ${objectLabel}`, `press the ${objectLabel}`, `pull the ${objectLabel}`]
  }
  if (/\b(?:hidden|lost|floating|flying|wrong spot)\b/.test(normalizedState)) {
    return [`guide the ${objectLabel}`, `move the ${objectLabel}`, `lift the ${objectLabel}`, `wave to the ${objectLabel}`, `hold the ${objectLabel}`]
  }
  return [
    `fix the ${objectLabel}`,
    `build a stand for the ${objectLabel}`,
    `paint a repair mark by the ${objectLabel}`,
    `wave gently near the ${objectLabel}`,
    `smooth the ${objectLabel}`,
    `patch the ${objectLabel}`,
  ]
}

function generatedAttemptsFor({ storyContext = {}, identity = {}, objectKey = '', objectLabel = '', state = '' } = {}) {
  return getAttemptOptionsForProblem({
    ...storyContext,
    themeFamily: identity.themeFamily,
    themeId: identity.themeId,
    subThemeId: identity.subThemeId,
    problemObject: objectKey,
    problemState: state,
  })
    .map((attempt) => attempt.label)
    .filter((label) => !SEARCH_STORY_PATTERN.test(label) && !/^(?:ask|call|check|use|bring|carry)\b/i.test(clean(label)))
    .concat(fallbackAttemptsForState(objectLabel, state))
    .slice(0, 12)
}

function normalizedForCompare(value = '') {
  return clean(value).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
}

function textMentions(value = '', phrase = '') {
  const haystack = normalizedForCompare(value)
  const needle = normalizedForCompare(phrase)
  return Boolean(needle && haystack.includes(needle))
}

function goalProfile(storyContext = {}) {
  const identity = storyContext.themeIdentity || resolveThemeIdentity(storyContext.theme || {})
  const text = normalizedForCompare([
    goalTextFromContext(storyContext),
    identity.themeId,
    identity.subThemeId,
    identity.themeFamily,
  ].filter(Boolean).join(' '))
  const sharesConcreteThing = /\bshare\b/.test(text) && /\b(gift|food|snack|treat|toy|cake|pizza|recipe|supplies|lunch|drink|ice cream|sundae|candy|leaf)\b/.test(text)
  return {
    text,
    travel: /\b(reach|cross|travel|go|drive|fly|sail|ride|climb|escape|enter|leave|open|path|route|road|trail|bridge|harbor|shore|landing|town)\b/.test(text),
    find: /\b(find|search|look|discover|read|learn|solve|mystery|clue|map|treasure|planet|star)\b/.test(text),
    repair: /\b(fix|repair|build|make|restore|work|grow|plant|decorate|paint|cook|bake|roll|scoop|test|finish|turn|light|water|brush|wash|move|sort|ring|stamp|stack|catch)\b/.test(text),
    help: /\b(help|rescue|save|comfort|care|support)\b/.test(text),
    protect: /\b(protect|safe|guard|keep)\b/.test(text),
    give: sharesConcreteThing || /\b(give|bring|wrap|feed|serve|celebrate|snack|gift|treat|food|recipe|ice cream|sundae|candy)\b/.test(text),
    play: /\b(play|pass|score|win|race|dance|song|music|band|game|team|level|beat)\b/.test(text),
    learn: /\b(learn|read|reading|story|library|page|answer|class|school|book|study|experiment|science|puzzle)\b/.test(text),
    animal: /\b(animal|pet|petworld|zoo|farm|bug|bugworld|bird|birdworld|feed|groom|habitat)\b/.test(text),
  }
}

function objectPurposeFlags(objectKey = '', objectLabel = '') {
  const text = normalizedForCompare([objectKey, objectLabel].join(' '))
  return {
    route: /\b(path|road|route|trail|bridge|gate|door|crosswalk|street|lane|track|way|portal|entrance|exit|dock|harbor|shore|station)\b/.test(text),
    mapClue: /\b(map|clue|key|note|signal|sign|card|book|letter|treasure|fossil|answer|question)\b/.test(text),
    tool: /\b(tool|wrench|pump|engine|robot|gadget|machine|switch|button|cord|radio|kit|lantern|light|shield|cone|bucket|basket|block|wheel|scoreboard|controller|microphone|instrument|antenna|rolling pin|oven mitt|serving tray|scoop|beaker|petri dish|test tube|microscope|battery)\b/.test(text),
    safety: /\b(safe|safety|shield|cone|crosswalk|traffic|radio|kit|helmet|guard|rescue|first aid|light|sign)\b/.test(text),
    giftFood: /\b(gift|egg|basket|food|snack|treat|cake|pizza|recipe|ingredient|bowl|cup|tray|serving tray|spoon|scoop|juice|cocoa|table|cookie|ice cream|cone|cream|topping|sauce|tomato|dough|napkin|order ticket|feed|bucket|balloon|candle|confetti|party hat|jelly bean|candy|jar)\b/.test(text),
    playMusic: /\b(ball|score|game|level|controller|speaker|song|music|note|instrument|stage|dance|beat|band|scoreboard|horn|whistle)\b/.test(text),
    learning: /\b(book|pencil|question|answer|lesson|clue|note|notebook|experiment|fossil|science|paint|canvas|library card|story card|beaker|petri dish|test tube|microscope|battery)\b/.test(text),
    living: /\b(friend|group|people|animal|pet|team|neighbor|student|guest|patient|bunny|deer|puppy|kitten|camel|penguin)\b/.test(text),
    vehicle: /\b(car|boat|ship|train|airplane|rocket|sled|bike|bus|starship|anchor|engine)\b/.test(text),
    light: /\b(light|lantern|lamp|traffic light|star|glow|cloud|dark|moon)\b/.test(text),
    sound: /\b(speaker|song|music|note|instrument|radio|alarm|bell|sound|beat|drum|whistle|horn|microphone)\b/.test(text),
    inflatable: /\b(ball|tire|balloon|wheel)\b/.test(text),
    animalCare: /\b(pet|animal|leash|collar|food bowl|water bowl|chew toy|treat|treat jar|brush|groom|cat tree|pet bed|honey jar|bug hotel|habitat|nest|feed bucket|seed|flower)\b/.test(text),
    wearable: /\b(mask|helmet|hat|goggles|glove|gloves|boot|boots|shoe|shoes|costume|cape|apron|vest|coat|scarf|mitten|mittens|crown|badge)\b/.test(text),
    decoration: /\b(flag|banner|streamer|ribbon|bow|ornament|confetti|sticker|sparkle|flower|candle)\b/.test(text),
  }
}

function techObjectSupportsGoal(objectText = '', flags = {}, goalText = '') {
  if (flags.wearable || flags.decoration || flags.giftFood) return false
  if (/\bopen the lab door\b/.test(goalText)) return flags.route || /\b(door|button|switch|panel|code|badge)\b/.test(objectText)
  if (/\bstart the experiment\b/.test(goalText)) return /\b(beaker|petri dish|test tube|microscope|battery|button|switch|science tray|experiment card)\b/.test(objectText)
  if (/\bshare a discovery\b/.test(goalText)) return /\b(book|notebook|note|sign|card|microscope|discovery|picture|badge)\b/.test(objectText)
  if (/\blight the battery dock\b/.test(goalText)) return /\b(battery|light|switch|button|dock|cord|panel)\b/.test(objectText)
  if (/\bfix the robot\b|\bstart the robot\b|\bcharge the robot\b/.test(goalText)) return /\b(robot|battery|switch|button|cord|wheel|antenna|tool|wrench|panel|machine|gear|parts)\b/.test(objectText)
  if (/\bbuild a gadget\b|\btest the invention\b/.test(goalText)) return /\b(gadget|invention|tool|wrench|kit|parts|button|switch|cord|battery|panel|wheel|gear|machine|antenna)\b/.test(objectText)
  return flags.tool || flags.vehicle || flags.light
}

const GOAL_OBJECT_CONTRACTS = [
  {
    pattern: /\bbuild with blocks\b/,
    allow: /\b(block|blocks|block rug|rug|play mat|block bin|block box|block tower|base plate|toy shelf|toy corner)\b/,
  },
  {
    pattern: /\bfinish (?:the )?puzzle\b/,
    allow: /\b(puzzle|puzzle piece|piece|puzzle board|puzzle box|table)\b/,
  },
  {
    pattern: /\bstart a play\b/,
    allow: /\b(play mat|mat|stage|curtain|costume|prop|puppet|spotlight|microphone|toy duck|duck)\b/,
  },
  {
    pattern: /\bbuild (?:a|the )?display\b/,
    allow: /\b(display|display shelf|shelf|shelf tag|sign|stand)\b/,
  },
  {
    pattern: /\bpaint (?:the )?[a-z0-9 -]*\bsign\b/,
    allow: /\b(sign|paint|paint brush|brush|paint cup|color|banner|flag|display|light|lantern)\b/,
  },
  {
    pattern: /\bfix (?:the )?[a-z0-9 -]*\b(?:tool|light)\b|\bbuild (?:a|the)?\s*gadget\b|\btest (?:the )?invention\b/,
    allow: /\b(tool|toolbox|gadget|wrench|kit|parts|button|switch|cord|battery|panel|wheel|gear|machine|antenna|robot|light|lantern|lamp|sign)\b/,
  },
  {
    pattern: /\bstart (?:the )?robot game\b/,
    allow: /\b(robot|battery|glow pad|panel|screen|controller|console|joystick|game|gadget|machine|gear|parts|antenna|coin|ticket|claw machine|claw token|prize pad|score wall|high score wall|scoreboard)\b/,
  },
  {
    pattern: /\btap (?:the )?[a-z0-9 -]*\bdrum\b|\brecord (?:a|the)?\s*drum song\b|\bbeat (?:the|a) drum\b/,
    allow: /\b(drum|stick|drumstick|beat|speaker|microphone|sound|button|bell|whistle|music|stage light)\b/,
  },
  {
    pattern: /\btap (?:the )?fossil\b|\blearn about (?:a|the) fossil\b/,
    allow: /\b(fossil|brush|dig tool|display case|exhibit sign|field journal|flashlight|fossil table|dino room)\b/,
  },
  {
    pattern: /\bstart (?:the )?fossil dig\b/,
    allow: /\b(fossil|dinosaur egg|egg|brush|dig tool|display case|field journal|flashlight|fossil table|dino room|dino drum)\b/,
  },
  {
    pattern: /\bdecorate (?:the )?[a-z0-9 -]*\bstage\b|\bshare (?:the )?stage\b/,
    allow: /\b(stage|curtain|light|lights|banner|flag|paint|brush|speaker|microphone|music|ribbon|flower|star)\b/,
  },
  {
    pattern: /\bstart (?:the )?circus show\b/,
    allow: /\b(juggling ball|ball|parade flag|flag|tent light|light|drum|speaker|stage|curtain|ticket|ring|wagon)\b/,
  },
  {
    pattern: /\bclean (?:the )?(?:kitchen|farm stand|stand|table|counter)\b|\bpaint (?:the )?farm stand\b|\bdecorate (?:the )?farm stand\b/,
    allow: /\b(bucket|sponge|towel|mop|soap|brush|water|stand|table|counter|paint|paint brush|sign|basket)\b/,
  },
  {
    pattern: /\bshare (?:a|the) snack\b|\bshare (?:a|the) lunch\b|\bpack (?:a|the) picnic\b|\bserve (?:a|the) treat\b|\bmake (?:a|the) snack\b/,
    allow: /\b(snack|food|treat|lunch|picnic|basket|plate|tray|table|cup|juice|cocoa|cookie|cake|cupcake|pizza|slice|cone|ice cream|sundae|topping|napkin|bowl|spoon|serving counter)\b/,
  },
  {
    pattern: /\bset (?:the )?snack table\b/,
    allow: /\b(snack|food|treat|basket|plate|tray|table|cup|juice|cocoa|cookie|cake|cupcake|pizza|slice|cone|ice cream|sundae|topping|napkin|bowl|spoon|serving counter|jelly bean|candy|jar|light|lantern|candle|banner|balloon)\b/,
  },
  {
    pattern: /\bscoop (?:a|the)?\s*cone\b|\b(?:add|sprinkle) (?:a|the)?\s*topping\b|\bshare (?:a|the)?\s*sundae\b/,
    allow: /\b(ice cream|cone|scoop|spoon|sundae|topping|sprinkle|cherry|bowl|cup|freezer|serving counter|topping bar|cone rack)\b/,
  },
  {
    pattern: /\bshare (?:the )?gift\b|\bgive (?:the )?gift\b|\bdecorate (?:the )?gift table\b/,
    allow: /\b(gift|present|bow|ribbon|wrapping|paper|gift table|tree|ornament|tag)\b/,
  },
  {
    pattern: /\bhide (?:the )?eggs?\b/,
    allow: /\b(egg|eggs|basket|carton|jelly bean|ribbon|flower|chick|bunny trail|bunny hop hoop)\b/,
  },
  {
    pattern: /\bpaint (?:the )?eggs?\b/,
    allow: /\b(egg|eggs|paint|brush|paint brush|paint cup|ribbon|basket)\b/,
  },
  {
    pattern: /\bfill (?:the )?basket\b|\bdecorate (?:the )?basket\b|\bshare (?:the )?jelly beans?\b/,
    allow: /\b(basket|egg|eggs|jelly bean|carrot|chick|ribbon|flower|painted egg|chocolate egg)\b/,
  },
  {
    pattern: /\bopen (?:the )?bunny trail\b|\bstart (?:the )?egg parade\b/,
    allow: /\b(trail|sign|basket|egg|eggs|ribbon|flower|chick|bell|whistle|flag)\b/,
  },
  {
    pattern: /\bfeed (?:an|the|a) animal\b|\bfeed (?:the )?(?:animals|pet|pets|bunny|bird|birds)\b/,
    allow: /\b(feed|food|bucket|bowl|treat|hay|carrot|seed|apple|leaf|trough|animal|pet|bunny|bird|habitat)\b/,
  },
  {
    pattern: /\bstart (?:the )?animal game\b/,
    allow: /\b(animal|pet|bird|bug|leaf|seed|leaf bridge|trail|bridge|habitat|bowl|treat|hay|carrot|forest drum|park map|map|field flag)\b/,
  },
  {
    pattern: /\bstart (?:the )?park game\b/,
    allow: /\b(park map|map|ball|field flag|picnic basket|slide|swing|playground|bench|kite|game button|leaf bridge|scoreboard|team flag)\b/,
  },
  {
    pattern: /\bstart (?:the )?weather show\b/,
    allow: /\b(weather flag|flag|sun flag|sun|cloud|cloud bell|light|lantern|rainbow|weather sign|sign|umbrella|rain boot|wind ribbon)\b/,
  },
  {
    pattern: /\bstart (?:the )?village parade\b|\bhelp (?:the )?village\b/,
    allow: /\b(village sign|village bell|bell|bridge|story bridge|trail marker|lantern|flag|banner|drum|map|cave light|basket)\b/,
  },
  {
    pattern: /\bplant (?:a|the)?\s*(?:seed|flower)\b|\bgrow (?:a|the)?\s*(?:seed|flower|garden)\b|\bwater (?:a|the)?\s*(?:seed|flower|garden|plant)\b/,
    allow: /\b(seed|flower|soil|water|pail|bucket|watering can|trowel|garden|plant|pot|sprout)\b/,
  },
  {
    pattern: /\brecord (?:a|the) drum song\b|\bplay (?:a|the) song\b|\bbeat (?:the|a) drum\b|\blead (?:the )?band\b|\bsing on stage\b|\bstart (?:the )?(?:song|music)\b|\bshare (?:the )?stage\b/,
    allow: /\b(drum|song|music|speaker|microphone|mic|radio|bell|whistle|instrument|stage|curtain|lights|beat|band|dance floor|sound)\b/,
  },
  {
    pattern: /\bscore (?:a )?goal\b|\bpass (?:the )?ball\b/,
    allow: /\b(basketball|ball|goal|net|jersey|cone|field|court|cleat|team|teammate)\b/,
  },
  {
    pattern: /\bshare teamwork\b|\bstart (?:the )?(?:game|race)\b|\bplay (?:the )?game\b/,
    allow: /\b(team|team flag|flag|ball|basketball|score|scoreboard|whistle|goal|net|jersey|cone|field|court|baton|finish line|hoop|basket|drum|banner|game|move game|pull game|controller|game controller|console|joystick|screen|button)\b/,
  },
  {
    pattern: /\bshoot (?:a|the)?\s*hoop\b/,
    allow: /\b(basketball|ball|hoop|hoop net|net|basket|backboard|court|court spot)\b/,
  },
  {
    pattern: /\bstart (?:the )?play\b/,
    allow: /\b(basketball|ball|hoop|hoop net|net|basket|backboard|court|court spot|team flag|whistle|scoreboard)\b/,
  },
  {
    pattern: /\bhit (?:a|the)?\s*ball\b|\bcatch (?:a|the)?\s*pop fly\b|\brun (?:the )?bases\b/,
    allow: /\b(baseball|ball|bat|tee|glove|mitt|base|home plate|field|helmet|cap)\b/,
  },
  {
    pattern: /\blight (?:the )?(?:birthday )?candles\b/,
    allow: /\b(candle|candles|wick|flame|sparkle light|lantern|lamp|glow button)\b/,
  },
  {
    pattern: /\blight (?:the )?lanterns?\b|\bstart (?:the )?shadow show\b/,
    allow: /\b(lantern|lamp|light|glow|star|moon|shadow puppet|puppet|stage light|glow button)\b/,
  },
  {
    pattern: /\bmake (?:a|the) pizza\b|\bbake (?:a|the) pizza\b/,
    allow: /\b(pizza|dough|sauce|tomato|cheese|topping|oven|pan|recipe|ingredient)\b/,
  },
  {
    pattern: /\bopen the castle gate\b/,
    allow: /\b(castle gate|gate|drawbridge|bridge|door|rope|tower switch|gate button)\b/,
  },
  {
    pattern: /\bcall for help\b|\bcall (?:the )?rescue radio\b|\brescue radio\b/,
    allow: /\b(radio|walkie|phone|signal|alarm|bell|rescue light|help button)\b/,
  },
  {
    pattern: /\bdecorate (?:the )?cake\b/,
    allow: /\b(cake|frosting|sprinkle|sprinkles|candle|candles|topping|icing)\b/,
  },
  {
    pattern: /\bfly (?:a|the) kite\b/,
    allow: /\b(kite|string|ribbon|wind flag|kite tail)\b/,
  },
  {
    pattern: /\bshare (?:an|the)?\s*umbrella\b|\bstay safe outside\b/,
    allow: /\b(umbrella|rain coat|rain boot|rain hat|weather flag|rainbow flag|puddle map)\b/,
  },
  {
    pattern: /\bread (?:the )?sky\b/,
    allow: /\b(sky|cloud|cloud chart|weather radar|telescope|weather flag|weather vane|field journal|thermometer)\b/,
  },
  {
    pattern: /\bpaint (?:a|the)?\s*rainbow\b/,
    allow: /\b(rainbow|rainbow ribbon|paint|paint brush|paint cup|color|cloud|sun|paper|easel)\b/,
  },
  {
    pattern: /\bfind (?:the )?colors\b/,
    allow: /\b(rainbow|rainbow ribbon|paint|paint brush|paint cup|color|flower bouquet|streamer|balloon|cloud|sun)\b/,
  },
  {
    pattern: /\bbuild (?:a|the)?\s*rocket\b|\bfix (?:a|the)?\s*rocket\b|\breach (?:the )?moon\b/,
    allow: /\b(rocket|rocket parts|battery|button|switch|panel|engine|tool|toolbox|wrench|wheel|star map|moon|moon flag)\b/,
  },
  {
    pattern: /\bbuild (?:a|the)?\s*wall\b|\bmeasure (?:a|the)?\s*board\b|\bshare (?:the )?tools\b/,
    allow: /\b(brick|block|wall|board|hammer|tool|toolbox|measuring tape|blueprint|cement|ladder|safety cone|paint can)\b/,
  },
  {
    pattern: /\bopen (?:the )?treasure chest\b/,
    allow: /\b(treasure chest|chest|lid|lock|chest button)\b/,
  },
  {
    pattern: /\bhide (?:the )?gadget\b|\bprotect (?:the )?secret plan\b|\bguard (?:the )?lair\b|\bstart (?:the )?spy game\b/,
    allow: /\b(secret plan|plan|gadget|spy map|map|code|vault|vault door|door|button|switch|control room|lair)\b/,
  },
  {
    pattern: /\bread (?:the )?(?:book|storybook|story)\b|\bshare (?:a|the) story\b/,
    allow: /\b(book|storybook|story card|page|pages|library card|reading light)\b/,
  },
  {
    pattern: /\bstart (?:the )?museum tour\b/,
    allow: /\b(exhibit sign|display sign|floor map|map rug|audio guide|ticket|rope barrier|display case|fossil|painting|statue light|dino room)\b/,
  },
  {
    pattern: /\blearn about (?:a|the) fossil\b/,
    allow: /\b(fossil|display case|exhibit sign|field journal|audio guide|flashlight|fossil table|dino room)\b/,
  },
  {
    pattern: /\bshare (?:a|the) painting\b/,
    allow: /\b(painting|display sign|exhibit sign|painting wall|frame|ticket|audio guide)\b/,
  },
  {
    pattern: /\bstamp (?:a|the) ticket\b/,
    allow: /\b(ticket|stamp|ticket desk|exhibit ticket|library card)\b/,
  },
  {
    pattern: /\bcatch (?:a|the) butterfly\b/,
    allow: /\b(butterfly|net|butterfly net|bug net|jar|bug jar|leaf|flower)\b/,
  },
  {
    pattern: /\bshare (?:a|the) leaf\b/,
    allow: /\b(leaf|leaf basket|basket|snack|bug food|caterpillar|snail)\b/,
  },
  {
    pattern: /\bopen (?:a|the) bug box\b/,
    allow: /\b(bug box|box|jar|lid|button|gate|bug net)\b/,
  },
  {
    pattern: /\bbuild (?:a|the)?\s*bug hotel\b/,
    allow: /\b(bug hotel|stick|leaf|block|box|jar|nest|habitat)\b/,
  },
  {
    pattern: /\bmove (?:a|the) snail\b/,
    allow: /\b(snail|trail|leaf|ramp|bridge|path)\b/,
  },
  {
    pattern: /\bwater (?:a|the) flower\b/,
    allow: /\b(water|pail|bucket|can|flower|garden|soil)\b/,
  },
  {
    pattern: /\bpaint (?:a|the)?\s*bug wings\b/,
    allow: /\b(paint|brush|paint brush|wing|wings|butterfly|color)\b/,
  },
  {
    pattern: /\bstart (?:a|the)?\s*bug parade\b/,
    allow: /\b(bug whistle|whistle|bug drum|drum|leaf flag|flag|bug sign|butterfly net|bug net|bug box|bug hotel|flower)\b/,
  },
]

function explicitGoalObjectSupport(goalText = '', objectText = '') {
  const goal = normalizedForCompare(goalText)
  if (!goal) return null
  const contract = GOAL_OBJECT_CONTRACTS.find(({ pattern }) => pattern.test(goal))
  if (!contract) return null
  return contract.allow.test(objectText)
}

function curatedChainMatchesGoal(choice = {}, storyContext = {}) {
  const chain = choice.authorityContext?.chain || {}
  const goal = storyContext.goal || storyContext.selectedGoal || {}
  return Boolean(
    !chain.generatedFromOption
    && !chain.generatedFromAdventurePack
    && !choice.fromAdventureWorldPack
    && chain.goals?.length
    && goalMatches(chain, goal),
  )
}

function objectFitsGoal(choice = {}, storyContext = {}) {
  if (curatedChainMatchesGoal(choice, storyContext)) return true
  const profile = goalProfile(storyContext)
  if (!profile.text) return true
  const objectLabel = choice.problemObjectLabel || choice.objectLabel || ''
  const objectKey = choice.problemObjectKey || choice.objectKey || ''
  const objectText = normalizedForCompare([objectLabel, objectKey].join(' '))
  const objectLabelText = normalizedForCompare(objectLabel)
  const objectKeyText = normalizedForCompare(objectKey)
  const goalText = goalTextFromContext(storyContext)
  const target = goalTargetFromText(goalText)
  if (/^(?:path|way|trail|safe path|safety path)(?:\s+(?:path|way|trail|safe path|safety path))*$/.test(objectText)) return false
  if (/\b(?:path|way|trail)$/.test(objectText) && !/\b(?:sign|marker|map)\b/.test(objectText)) return false
  if ((objectLabelText && profile.text.includes(objectLabelText))
    || (objectKeyText && profile.text.includes(objectKeyText))
    || (objectText && profile.text.includes(objectText))) return true
  if (target && (textMentions(objectLabelText, target) || textMentions(objectKeyText, target) || textMentions(objectText, target))) return true
  if (/\b(crosswalk|traffic|street sign|crosswalk sign|traffic light)\b/.test(objectText)
    && !/\b(crosswalk|traffic|street|road|safe|safety)\b/.test(profile.text)) {
    return false
  }
  const flags = objectPurposeFlags(objectKey, objectLabel, storyContext)
  const explicitSupport = explicitGoalObjectSupport(goalText, objectText)
  if (explicitSupport !== null) return explicitSupport
  if (/\bstart the rocket fun\b/.test(goalText)) {
    return /\b(rocket|battery|button|switch|panel|flag|helmet|light|moon|star|engine|ship)\b/.test(objectText)
  }
  if (/\bstart the robot game\b/.test(goalText)) {
    return /\b(robot|battery|button|switch|panel|gadget|controller|screen|machine|gear|wire|cord|tool|wheel)\b/.test(objectText)
  }
  if (/\bstart the ocean song\b/.test(goalText)) {
    return /\b(bubble drum|drum|boat horn|horn|whistle|speaker|song|music|paddle|anchor|boat|dock|harbor|lantern|light|shell)\b/.test(objectText)
  }
  if (/\bcall\b.*\bradio\b|\brescue radio\b/.test(goalText)) {
    return /\b(rescue radio|radio|speaker|button|signal|antenna)\b/.test(objectText)
  }
  if (/\bprotect the castle\b/.test(goalText)) {
    return /\b(castle|gate|shield|banner|bridge|drawbridge|rope|tower|door)\b/.test(objectText)
  }
  if (isTechGoalText(goalText)) return techObjectSupportsGoal(objectText, flags, goalText)
  if (flags.wearable && !(profile.help || profile.protect || profile.learn || /\bwear|costume|safe|safety|doctor|rescue\b/.test(profile.text))) return false
  if (profile.animal && profile.travel) return flags.route || flags.vehicle || flags.tool || flags.light || flags.safety
  if (profile.animal && profile.learn) return flags.learning || flags.mapClue || flags.light || flags.tool || flags.animalCare || flags.living
  if (profile.animal) {
    if (/\b(rescue|help|save|care|safe|clean)\b/.test(profile.text)) {
      return flags.animalCare
        || flags.living
        || flags.route
        || flags.safety
        || /\b(rescue|rope|carrier|leash|gate|habitat|nest|brush|feed|food|bucket|bowl|treat)\b/.test(objectText)
    }
    return flags.animalCare || flags.living || (flags.giftFood && /\b(feed|food|treat|snack|bucket|bowl|seed|carrot|hay)\b/.test(objectText))
  }
  if (profile.travel) return flags.route || flags.mapClue || flags.vehicle || flags.tool || flags.light
  if (profile.find) return flags.mapClue || flags.light || flags.tool || flags.learning
  if (profile.repair) return flags.tool || flags.route || flags.light || flags.playMusic || flags.giftFood || flags.vehicle
  if (profile.help) return flags.safety || flags.living || flags.route || flags.tool || flags.light || flags.giftFood || flags.mapClue || flags.animalCare
  if (profile.protect) return flags.safety || flags.route || flags.tool || flags.light || flags.mapClue
  if (profile.give) return flags.giftFood || flags.mapClue || flags.playMusic
  if (profile.play) {
    return flags.playMusic
      || flags.sound
      || flags.inflatable
      || /\b(controller|scoreboard|ball|drum|speaker|microphone|instrument|stage|dice|puzzle|block|goal|hoop|bat|base)\b/.test(objectText)
  }
  if (profile.learn) return flags.learning || flags.mapClue || flags.tool || flags.light
  return true
}

function stateFitsGoal(choice = {}, storyContext = {}) {
  if (curatedChainMatchesGoal(choice, storyContext)) return true
  const state = normalizeProblemState(choice.problemState || choice.state || '')
  const objectLabel = choice.problemObjectLabel || choice.objectLabel || ''
  const objectKey = choice.problemObjectKey || choice.objectKey || ''
  const objectText = normalizedForCompare([objectLabel, objectKey].join(' '))
  const goalText = goalTextFromContext(storyContext)
  const flags = objectPurposeFlags(objectKey, objectLabel, storyContext)
  const profile = goalProfile(storyContext)
  if (isTechGoalText(goalText) && flags.wearable) return false
  if (explicitGoalObjectSupport(goalText, objectText) === true) return true
  if (state === 'blocked' || state === 'blocking' || state === 'locked' || state === 'closed') {
    return flags.route && (profile.travel || profile.help || profile.protect || profile.repair)
  }
  if (state === 'dark' || state === 'dim') {
    return flags.light || flags.route || profile.find || profile.travel || profile.help
  }
  if (state === 'quiet') return flags.sound
  if (state === 'flat') return flags.inflatable || flags.vehicle
  if (state === 'messy' || state === 'spilled') return flags.giftFood || flags.learning || profile.give || profile.help || profile.repair
  if (state === 'fallen') return flags.safety || flags.route || flags.giftFood || flags.tool || flags.playMusic || flags.learning || profile.help || profile.protect || profile.repair
  if (state === 'broken') {
    return flags.tool
      || flags.route
      || flags.vehicle
      || flags.sound
      || flags.learning
      || flags.safety
      || (flags.giftFood && (profile.give || profile.repair || /\b(egg|gift|cake|pizza|treat|food)\b/i.test(objectLabel)))
      || (flags.mapClue && profile.find)
      || profile.repair
  }
  if (state === 'stuck' || state === 'trapped') {
    return flags.living
      || flags.vehicle
      || flags.route
      || flags.tool
      || flags.playMusic
      || (flags.giftFood && profile.give)
      || (flags.learning && profile.learn)
      || profile.help
      || profile.travel
  }
  return true
}

function stateVariantsForChoice(choice = {}, storyContext = {}) {
  const objectLabel = choice.problemObjectLabel || choice.objectLabel || ''
  const objectKey = choice.problemObjectKey || choice.objectKey || ''
  const flags = objectPurposeFlags(objectKey, objectLabel, storyContext)
  const profile = goalProfile(storyContext)
  const variants = []
  if (flags.route && (profile.travel || profile.help || profile.protect || profile.repair)) variants.push('blocked', 'fallen', 'dark')
  if (flags.tool || flags.route || flags.vehicle || flags.sound || flags.learning || (flags.mapClue && profile.find) || profile.repair) variants.push('broken')
  if (flags.living || flags.vehicle || flags.route || flags.tool || flags.playMusic || (flags.learning && profile.learn) || profile.help || profile.travel) variants.push('stuck')
  if (flags.giftFood || profile.give) variants.push('messy', 'fallen')
  if (flags.safety) variants.push('fallen')
  if (flags.playMusic) variants.push('fallen')
  if (flags.learning && profile.learn) variants.push('messy', 'fallen')
  if (flags.animalCare || (profile.animal && !profile.learn && !profile.travel)) variants.push('stuck', 'messy', 'fallen', 'quiet')
  if (flags.light || profile.find || profile.travel) variants.push('dark')
  if (flags.sound) variants.push('quiet')
  if (flags.inflatable) variants.push('flat')
  if (!variants.length) variants.push(activeStateForObject(choice, objectLabel, 'stuck'), 'broken', 'stuck')
  return uniqueLabels(variants.filter((state) => !['missing', 'hidden', 'lost'].includes(state)))
}

export function buildChainFromProblemOption(option = {}, storyContext = {}, index = 0) {
  const identity = storyContext.themeIdentity || resolveThemeIdentity(storyContext.theme || {})
  const contextFrame = option.contextFrame || {}
  const patchProblem = option.storyPlanPatch?.problem || {}
  const sourceChainCandidate = option.authorityContext?.chain || patchProblem.chain || {}
  const chainIdHint = option.chainId || option.contextChainId || patchProblem.chainId || option.authorityContext?.chainId || sourceChainCandidate.chainId
  const sourceChain = PROBLEM_CHAIN_BY_ID.get(chainIdHint) || sourceChainCandidate
  const sentence = firstClean(
    option.preferredProblemSentence,
    option.problemSentence,
    patchProblem.sentence,
    patchProblem.problemSentence,
    sourceChain.problemSentence,
    contextFrame.preferredProblemSentence,
    option.storyLabel,
    option.fullLabel,
    option.text,
    option.label,
  )
  const extracted = extractObjectAndState(option.problemObjectLabel || option.problemObject || option.objectLabel || option.label || sentence, {
    state: option.problemState || '',
  })
  const rawObjectKey = option.problemObjectKey
    || patchProblem.objectKey
    || patchProblem.problemObject
    || option.problemObject
    || sourceChain.problemObject
    || contextFrame.problemObject
    || option.objectKey
    || normalizeProblemObjectKey(option.objectName || option.objectLabel || extracted.objectLabel || sentence)
    || extracted.objectKey
    || objectKeyFromLabel(sentence)
  const rawObjectLabel = firstClean(
    option.problemObjectLabel,
    patchProblem.objectLabel,
    patchProblem.problemObjectLabel,
    sourceChain.problemObjectLabel,
    option.objectLabel,
    option.objectName,
    contextFrame.problemObjectLabel,
    labelForContextObject(rawObjectKey, labelFromObjectKey(rawObjectKey)),
    extracted.objectLabel,
    storyObjectPhrase,
  )
  const candidateObjectLabel = clean(rawObjectLabel
    .replace(/^(?:missing|lost|hidden|broken|stuck|blocked|fallen|messy|spilled|flat|quiet|dark|dim)\s+/i, '')
    .replace(/^(?:worried|mixed[- ]up|tricky|hard|sad|hungry|tired|late)\s+/i, ''))
  const selectedGeneratedChain = sourceChain.generatedFromAdventurePack
    || sourceChain.generatedFromOption
    || option.fromAdventureWorldPack
    || patchProblem.chainId
    || option.authorityContext?.chainId
    || option.chainId
  const normalizedObjectKey = selectedGeneratedChain
    ? rawObjectKey
    : normalizeProblemObjectKey(candidateObjectLabel) || rawObjectKey
  const baseObject = { objectKey: normalizedObjectKey, objectLabel: candidateObjectLabel }
  const genericObjectNeedsRepair = isAbstractProblemObject(rawObjectKey, candidateObjectLabel, identity)
    || hasGenericCompositeObject(rawObjectKey, candidateObjectLabel)
  const shouldRepairObject = genericObjectNeedsRepair
    || (!selectedGeneratedChain && !validateThemeObjectCompatibility(baseObject.objectKey, identity).ok)
  if (shouldRepairObject) {
    const themeId = identity.themeId || identity.subThemeId || identity.themeFamily || 'unknown-theme'
    throw new Error(`Problem choice for theme "${themeId}" needs a concrete object instead of "${candidateObjectLabel || rawObjectKey}". Generic object repair is disabled.`)
  }
  const repairedObject = baseObject
  const goalText = firstClean(
    storyContext.goal?.storyLabel,
    storyContext.goal?.fullLabel,
    storyContext.goal?.actionLabel,
    storyContext.selectedGoal?.storyLabel,
    storyContext.selectedGoal?.fullLabel,
    storyContext.selectedGoal?.actionLabel,
    storyContext.goal?.label,
    storyContext.selectedGoal?.label,
  )
  const objectFromAction = normalizeObjectPhrase(repairedObject.objectLabel, {
    fallbackObjectKey: repairedObject.objectKey,
    fallbackObjectLabel: repairedObject.objectLabel,
  })
  const shouldRepairActionObject = objectFromAction.repairedFromActionPhrase
    || (normalizedForCompare(repairedObject.objectLabel) && normalizedForCompare(repairedObject.objectLabel) === normalizedForCompare(goalText))
  const objectKey = shouldRepairActionObject ? (objectFromAction.objectKey || repairedObject.objectKey) : repairedObject.objectKey
  const objectLabel = shouldRepairActionObject ? (objectFromAction.objectLabel || repairedObject.objectLabel) : repairedObject.objectLabel
  const rawState = normalizeProblemState(option.problemState || patchProblem.state || patchProblem.problemState || sourceChain.problemState || contextFrame.problemState || option.state || option.patternKey || extracted.state)
    || normalizedState(option.problemState || patchProblem.state || patchProblem.problemState || sourceChain.problemState || contextFrame.problemState || option.state || option.patternKey || extracted.state || 'missing')
  const state = repairStateForObject(option, objectLabel, rawState)
  const location = clean(option.problemLocation || patchProblem.locationLabel || patchProblem.location || sourceChain.problemLocation || option.location || contextFrame.problemLocation || storyContext.setting?.label || fallbackProblemLocationForTheme(identity, storyContext))
  const chainId = chainIdHint || `${identity.themeId || 'story'}-${objectKey}-${state}-${index}`
  const shouldRebuildSearchChain = rawState !== state || SEARCH_STORY_PATTERN.test(sentence)
  const problemSentence = repairPluralAgreement(isCompleteProblemSentence(sentence) && !shouldRebuildSearchChain && textMentions(sentence, objectLabel)
    ? sentence.replace(/\.$/, '.')
    : sentenceForGeneratedProblem({ objectKey, objectLabel, state, option }))
  const stateEnd = stateEndForProblem(state)
  const sourceAttempts = option.attemptOptions || sourceChain.attempts || []
  const attemptOptions = shouldRebuildSearchChain || hasSearchStoryText(sourceAttempts)
    ? generatedAttemptsFor({ storyContext, identity, objectKey, objectLabel, state })
    : sourceAttempts.length ? sourceAttempts : generatedAttemptsFor({ storyContext, identity, objectKey, objectLabel, state })
  const sourceClimaxes = option.climaxOptions || option.climaxSentences || sourceChain.climax || sourceChain.climaxSentences || []
  const sourceSolutions = option.solutionOptions || sourceChain.solution || sourceChain.solutionChoices || []
  const sourceSolutionSentences = option.solutionSentences || sourceChain.solutionSentences || sourceChain.solution || []
  const selectedGoalLabel = firstClean(storyContext.goal?.storyLabel, storyContext.goal?.fullLabel, storyContext.goal?.label, storyContext.selectedGoal?.label, storyContext.goal?.actionLabel)
  const finalGoalLabel = selectedGoalLabel || `help with the ${objectLabel}`
  const climaxSentences = shouldRebuildSearchChain || hasSearchStoryText(sourceClimaxes)
    ? [
      defaultClimaxSentence(objectLabel, state, stateEnd),
      alternateClimaxSentence(objectLabel, state, stateEnd),
      `At last, the ${objectLabel} ${beVerb(objectLabel)} ${stateEnd}.`,
    ]
    : sourceClimaxes
  const solutionChoices = shouldRebuildSearchChain || hasSearchStoryText(sourceSolutions)
    ? [
      `The ${objectLabel} ${beVerb(objectLabel)} ${stateEnd}.`,
      `The ${objectLabel} ${beVerb(objectLabel)} ${stateEnd}, so Student could ${finalGoalLabel}.`,
    ]
    : sourceSolutions.map((solution) => solutionWithObject(solution, objectLabel, stateEnd, finalGoalLabel))
  const solutionSentences = shouldRebuildSearchChain || hasSearchStoryText(sourceSolutionSentences)
    ? [`The ${objectLabel} ${beVerb(objectLabel)} ${stateEnd}, so Student could ${finalGoalLabel}.`]
    : sourceSolutionSentences.map((solution) => solutionWithObject(solution, objectLabel, stateEnd, finalGoalLabel))
  return {
    chainId,
    themes: [identity.themeId, identity.subThemeId, identity.themeFamily].filter(Boolean),
    goals: [finalGoalLabel].filter(Boolean),
    goalAction: storyContext.goal?.actionKey || objectKeyFromLabel(finalGoalLabel),
    goalObject: storyContext.goal?.objectKey || objectKeyFromLabel(finalGoalLabel),
    generatedFromOption: true,
    sourceStructuredChain: Boolean(sourceChain.chainId || sourceChain.problemSentence),
    problemObject: objectKey,
    problemObjectLabel: objectLabel,
    problemState: state,
    problemLocation: location,
    problemSentence,
    stake: sourceChain.stake || patchProblem.stake || option.stake || '',
    helpers: usefulHelpersForChain(option, sourceChain, storyContext, identity),
    attempts: attemptOptions?.length ? uniqueLabels(attemptOptions).slice(0, 12) : [
      `tap the ${objectLabel}`,
      `move the ${objectLabel}`,
      `work with the helper`,
    ],
    climaxSentences: uniqueLabels(climaxSentences?.length ? climaxSentences : [
      defaultClimaxSentence(objectLabel, state, stateEnd),
      alternateClimaxSentence(objectLabel, state, stateEnd),
      `At last, the ${objectLabel} ${beVerb(objectLabel)} ${stateEnd}.`,
    ]),
    solutionChoices: solutionChoices?.length ? solutionChoices : [
      `The ${objectLabel} ${beVerb(objectLabel)} ${stateEnd}.`,
      `The ${objectLabel} ${beVerb(objectLabel)} ${stateEnd}, so Student could ${finalGoalLabel}.`,
    ],
    solutionSentences: solutionSentences?.length ? solutionSentences : [
      `The ${objectLabel} ${beVerb(objectLabel)} ${stateEnd}, so Student could ${finalGoalLabel}.`,
    ],
    scene: {
      ...(patchProblem.scene || {}),
      ...(option.scene || {}),
      backgroundKey: option.scene?.backgroundKey || patchProblem.scene?.backgroundKey || option.backgroundKey || backgroundForContext(identity, storyContext),
      propKey: option.scene?.propKey || patchProblem.scene?.propKey || objectKey,
      actionType: option.scene?.actionType && !SEARCH_STORY_PATTERN.test(option.scene.actionType)
        ? option.scene.actionType
        : patchProblem.scene?.actionType && !SEARCH_STORY_PATTERN.test(patchProblem.scene.actionType)
          ? patchProblem.scene.actionType
        : actionTypeForState(state),
      stateStart: state,
      stateEnd,
    },
  }
}

export function buildProblemChoiceFromChain(chain = {}, storyContext = {}) {
  const identity = storyContext.themeIdentity || resolveThemeIdentity(storyContext.theme || {})
  const stateId = normalizedForCompare(chain.problemState || 'problem').replace(/\s+/g, '-')
  const helperOptions = uniqueLabels([
    ...(chain.helpers || []),
    ...helperLabelsForProblemState({
      problemObjectKey: chain.problemObject,
      problemObjectLabel: chain.problemObjectLabel,
      problemState: chain.problemState,
      problemLocation: chain.problemLocation,
    }, storyContext),
    ...fallbackHelpersForTheme(identity),
  ]).slice(0, 18)
  const enrichedChain = { ...chain, helpers: helperOptions }
  const choice = {
    id: `${identity.themeId || 'story'}-problem-${chain.chainId}-${stateId}`,
    label: clean(chain.problemLabel || chain.problemSentence).replace(/\.$/, ''),
    image: '',
    beat: 'problem',
    role: 'problem',
    storyPlanPatch: {
      problem: {
        chainId: chain.chainId,
        objectKey: chain.problemObject,
        objectLabel: chain.problemObjectLabel,
        state: chain.problemState,
        location: chain.problemLocation,
        sentence: chain.problemSentence,
        scene: chain.scene,
      },
    },
    chainId: chain.chainId,
    problemObjectKey: chain.problemObject,
    problemObjectLabel: chain.problemObjectLabel || chain.problemObject,
    problemState: chain.problemState,
    problemLocation: chain.problemLocation,
    problemSentence: chain.problemSentence,
    helperOptions,
    attemptOptions: chain.attempts || [],
    climaxOptions: chain.climaxSentences || [],
    solutionOptions: chain.solutionChoices || chain.solutionSentences || [],
    scene: chain.scene || {},
    authorityContext: { chainId: chain.chainId, chain: enrichedChain },
    tags: [chain.problemState, chain.problemObject].filter(Boolean),
    compatibleWith: { problem: [chain.problemState, chain.problemObject].filter(Boolean) },
  }
  return { ...choice, image: getImageForProblemChoice(choice) }
}

function problemChoiceKey(choice = {}) {
  return clean(choice.label || choice.problemSentence).toLowerCase().replace(/[.!?]+$/g, '')
}

function ensureMinimumProblemChoices(choices = [], storyContext = {}) {
  if (choices.length >= MIN_PROBLEM_CHOICES) return choices
  const identity = storyContext.themeIdentity || resolveThemeIdentity(storyContext.theme || {})
  const themeId = identity.themeId || identity.subThemeId || identity.themeFamily || 'unknown-theme'
  throw new Error(`Theme "${themeId}" has only ${choices.length} valid problem choices. Add theme-specific problem branches; generic fallback choices are disabled.`)
}

export function validateProblemChoice(choice = {}, storyContext = {}) {
  const identity = storyContext.themeIdentity || resolveThemeIdentity(storyContext.theme || {})
  const errors = []
  if (!choice.chainId) errors.push('missing chainId')
  if (!choice.problemSentence || !choice.problemObjectKey || !choice.problemState) errors.push('incomplete problem choice')
  if (!choice.scene?.propKey || !choice.scene?.backgroundKey) errors.push('missing scene prop/background')
  const themeValidation = validateThemeObjectCompatibility(choice.problemObjectKey, identity)
  const stateValidation = validateObjectStateCompatibility(choice.problemObjectKey, choice.problemState)
  errors.push(...themeValidation.errors, ...stateValidation.errors)
  if (isAbstractProblemObject(choice.problemObjectKey, choice.problemObjectLabel, identity)) {
    errors.push(`problem object is abstract fallback: ${choice.problemObjectLabel || choice.problemObjectKey}`)
  }
  if (hasGenericCompositeObject(choice.problemObjectKey, choice.problemObjectLabel)) {
    errors.push(`problem object is generic filler: ${choice.problemObjectLabel || choice.problemObjectKey}`)
  }
  if (!objectFitsGoal(choice, { ...storyContext, themeIdentity: identity })) {
    errors.push(`problem object does not support goal: ${choice.problemObjectLabel}`)
  }
  if (!stateFitsGoal(choice, { ...storyContext, themeIdentity: identity })) {
    errors.push(`problem state does not support goal: ${choice.problemState} ${choice.problemObjectLabel}`)
  }
  const goalText = firstClean(
    storyContext.goal?.storyLabel,
    storyContext.goal?.fullLabel,
    storyContext.goal?.actionLabel,
    storyContext.selectedGoal?.storyLabel,
    storyContext.selectedGoal?.fullLabel,
    storyContext.selectedGoal?.actionLabel,
    storyContext.goal?.label,
    storyContext.selectedGoal?.label,
  )
  if (normalizedForCompare(choice.problemObjectLabel) && normalizedForCompare(choice.problemObjectLabel) === normalizedForCompare(goalText)) {
    errors.push(`problem object repeats goal action phrase: ${choice.problemObjectLabel}`)
  }
  if (!choice.attemptOptions?.length) errors.push('missing chain attempts')
  if (!choice.solutionOptions?.length) errors.push('missing chain solutions')
  return { ok: errors.length === 0, errors }
}

export function buildProblemChoicesForStoryContext(storyContext = {}) {
  const identity = storyContext.themeIdentity || resolveThemeIdentity(storyContext.theme || {})
  const goal = storyContext.goal || storyContext.selectedGoal || {}
  const problem = storyContext.problem || storyContext.selectedProblem || {}
  const preferred = findProblemChain({ themeIdentity: identity, goal, problem })
  const chains = allProblemChains()
    .filter((chain) => themeMatches(chain, identity))
    .sort((a, b) => (a.chainId === preferred?.chainId ? -1 : b.chainId === preferred?.chainId ? 1 : 0))
  const goalFiltered = chains.filter((chain) => goalMatches(chain, goal))
  const source = goalFiltered.length ? goalFiltered : chains
  const choices = source
    .map((chain) => buildProblemChoiceFromChain(chain, { ...storyContext, themeIdentity: identity }))
    .filter((choice) => validateProblemChoice(choice, { ...storyContext, themeIdentity: identity }).ok)
  return ensureMinimumProblemChoices(choices, { ...storyContext, themeIdentity: identity })
}

export function buildProblemChoicesFromLegacyOptions(options = [], storyContext = {}) {
  const identity = storyContext.themeIdentity || resolveThemeIdentity(storyContext.theme || {})
  const choices = options
    .map((option, index) => buildChainFromProblemOption(option, { ...storyContext, themeIdentity: identity }, index))
    .map((chain) => buildProblemChoiceFromChain(chain, { ...storyContext, themeIdentity: identity }))
    .filter((choice) => validateProblemChoice(choice, { ...storyContext, themeIdentity: identity }).ok)
  return ensureMinimumProblemChoices(choices, { ...storyContext, themeIdentity: identity })
}

import { buildFinalizeBookManifest } from './finalizeBookManifest.js'
import { getAuthorRulesForBlueprint } from './authorRules/authorRuleEngine.js'
import { validateStoryBook } from './storyBookQualityValidator.js'

export const STORY_BOOK_COMPOSER_VERSION = 1
export const DEFAULT_STORY_BOOK_PAGE_COUNT = 12

export const BOOK_ROLE_ORDER = [
  'title',
  'hero_intro',
  'fun_place',
  'clear_goal',
  'silly_problem',
  'problem_stakes',
  'helper_idea',
  'child_action',
  'big_change',
  'goal_works',
  'happy_ending',
  'read_again',
]

export const ROLE_BEATS = {
  title: 'intro',
  hero_intro: 'hero',
  fun_place: 'setting',
  clear_goal: 'goal',
  silly_problem: 'problem',
  problem_stakes: 'problemDetail',
  helper_idea: 'helper',
  child_action: 'attempt',
  big_change: 'climaxAction',
  goal_works: 'solution',
  happy_ending: 'endingFeeling',
  read_again: 'celebration',
}

export const ROLE_ANIMATION = {
  title: 'intro',
  hero_intro: 'hero',
  fun_place: 'setting',
  clear_goal: 'goal',
  silly_problem: 'noticeProblem',
  problem_stakes: 'think',
  helper_idea: 'help',
  child_action: 'attempt',
  big_change: 'change',
  goal_works: 'solution',
  happy_ending: 'celebrate',
  read_again: 'celebrate',
}

const CORPUS_FLAVOR_WORDS = new Set([
  'bright',
  'cozy',
  'fun',
  'gentle',
  'happy',
  'kind',
  'safe',
  'soft',
  'warm',
])

function clean(value = '') {
  return String(value || '').replace(/\s+/g, ' ').trim()
}

const DASH_TEXT = /[-\u2010-\u2015]/g

function cleanBookText(value = '') {
  return clean(value).replace(DASH_TEXT, ' ').replace(/\s+/g, ' ').trim()
}

function lower(value = '') {
  return clean(value).toLowerCase()
}

function normalize(value = '') {
  return lower(value).replace(/[^a-z0-9]+/g, ' ').trim()
}

function stripArticle(value = '') {
  return clean(value).replace(/^(?:a|an|the)\s+/i, '')
}

const GENERIC_OUTPUT_VALUE = /\bstory\s+(?:place|helper|prop|part|object|drum|table|spot)\b/i

function requireConcreteField(value = '', field = 'story field') {
  const text = stripArticle(value)
  if (!text || GENERIC_OUTPUT_VALUE.test(text)) {
    throw new Error(`Missing concrete ${field}; refusing to compose a generic fallback book.`)
  }
  return text
}

function stripPeriod(value = '') {
  return cleanBookText(value).replace(/[.!?]+$/g, '')
}

function sentence(value = '') {
  const text = stripPeriod(value)
  return text ? `${text}.` : ''
}

function textSentences(value = '') {
  return cleanBookText(value)
    .split(/[.!?]+/)
    .map(clean)
    .filter(Boolean)
    .map((part) => `${part}.`)
}

function sentenceCount(value = '') {
  return textSentences(value).length || (clean(value) ? 1 : 0)
}

function firstTwoSentences(value = '') {
  const parts = textSentences(value)
  if (parts.length <= 2) return cleanBookText(value)
  return parts.slice(0, 2).join(' ')
}

function capitalize(value = '') {
  const text = clean(value)
  return text ? `${text.charAt(0).toUpperCase()}${text.slice(1)}` : ''
}

function titleCase(value = '') {
  return clean(value).replace(/\b[a-z]/g, (letter) => letter.toUpperCase())
}

function withArticle(value = '') {
  const text = clean(value)
  if (!text || /^(?:a|an|the)\b/i.test(text)) return text
  return `the ${text}`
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

function choose(items = [], seed = 0, offset = 0) {
  const list = items.filter(Boolean)
  if (!list.length) return ''
  return list[Math.abs(seed + offset) % list.length]
}

function seedForBlueprint(blueprint = {}, options = {}) {
  if (Number.isFinite(Number(options.seed))) return Number(options.seed)
  return stableHash([
    blueprint.student_name,
    blueprint.theme,
    blueprint.setting,
    blueprint.fun_goal,
    blueprint.playful_problem,
    blueprint.child_strategy,
    blueprint.ending_tone,
  ].join('|'))
}

function flavorWords(blueprint = {}) {
  const themeWords = new Set(lower(blueprint.theme).split(/\s+/).filter(Boolean))
  const words = clean(blueprint.theme_flavor)
    .replace(/\band\b/g, ',')
    .split(/,\s*/)
    .map((word) => clean(word.replace(/[.]+$/g, '')))
    .filter((word) => word && !themeWords.has(lower(word)) && !/\b(?:story|adventure|land|world|city|theme|child-led|playful)\b/i.test(word))
  const theme = lower(blueprint.theme)
  if (/\b(?:arcade|video game|videogame)\b/.test(theme)) return ['pixel bright', 'token bright', 'chimey', 'prize happy']
  if (words.length) return words
  if (/\b(lava|volcano|magma)\b/.test(theme)) return ['glowy', 'rocky', 'warm']
  if (/\b(space|moon|star|rocket)\b/.test(theme)) return ['floaty', 'starry', 'glowing']
  if (/\b(ocean|sea|reef)\b/.test(theme)) return ['bubbly', 'swirly', 'bright']
  return ['bright', 'playful', 'kind']
}

function twoFlavorWords(blueprint = {}, seed = 0) {
  const words = flavorWords(blueprint)
  const first = choose(words, seed, 1) || 'bright'
  const second = choose(words.filter((word) => word !== first), seed, 2) || 'playful'
  return `${first} and ${second}`
}

function settingPhrase(setting = '') {
  const place = requireConcreteField(setting, 'setting')
  if (/^(?:at|in|on|by)\b/i.test(place)) return place
  return `at the ${place}`
}

function shortHelper(helperRole = '') {
  const helper = stripArticle(helperRole)
    .replace(/\bwho\s+knows\b.*$/i, '')
    .replace(/\bwith\b.*$/i, '')
    .trim()
  return requireConcreteField(helper, 'helper')
}

function pastAction(value = '') {
  const text = stripPeriod(value)
  const replacements = [
    [/^sort\b/i, 'sorted'],
    [/^steer\b/i, 'steered'],
    [/^nudge\b/i, 'nudged'],
    [/^guide\b/i, 'guided'],
    [/^line\b/i, 'lined'],
    [/^draw\b/i, 'drew'],
    [/^mark\b/i, 'marked'],
    [/^press\b/i, 'pressed'],
    [/^arrange\b/i, 'arranged'],
    [/^pull\b/i, 'pulled'],
    [/^build\b/i, 'built'],
    [/^make\b/i, 'made'],
    [/^paint\b/i, 'painted'],
    [/^plant\b/i, 'planted'],
    [/^place\b/i, 'placed'],
    [/^put\b/i, 'put'],
    [/^tap\b/i, 'tapped'],
    [/^clap\b/i, 'clapped'],
    [/^count\b/i, 'counted'],
    [/^slide\b/i, 'slid'],
    [/^move\b/i, 'moved'],
    [/^carry\b/i, 'carried'],
    [/^wrap\b/i, 'wrapped'],
    [/^sweep\b/i, 'swept'],
    [/^rest\b/i, 'rested'],
    [/^set\b/i, 'set'],
    [/^brushes\b/i, 'brushed'],
    [/^carries\b/i, 'carried'],
    [/^walks\b/i, 'walked'],
    [/^wraps\b/i, 'wrapped'],
    [/^guides\b/i, 'guided'],
    [/^places\b/i, 'placed'],
    [/^puts\b/i, 'put'],
    [/^drops\b/i, 'dropped'],
    [/^lines\b/i, 'lined'],
    [/^whispers\b/i, 'whispered'],
    [/^gives\b/i, 'gave'],
    [/^pushes\b/i, 'pushed'],
    [/^sets\b/i, 'set'],
    [/^rolls\b/i, 'rolled'],
    [/^presses\b/i, 'pressed'],
    [/^blows\b/i, 'blew'],
    [/^holds\b/i, 'held'],
    [/^waves\b/i, 'waved'],
    [/^builds\b/i, 'built'],
    [/^pulls\b/i, 'pulled'],
    [/^sings\b/i, 'sang'],
    [/^claps\b/i, 'clapped'],
    [/^points\b/i, 'pointed'],
    [/^paints\b/i, 'painted'],
    [/^makes\b/i, 'made'],
    [/^loads\b/i, 'loaded'],
    [/^sweeps\b/i, 'swept'],
    [/^sorts\b/i, 'sorted'],
    [/^does\b/i, 'did'],
    [/^uses\b/i, 'used'],
    [/^taps\b/i, 'tapped'],
    [/^counts\b/i, 'counted'],
    [/^slides\b/i, 'slid'],
    [/^hums\b/i, 'hummed'],
    [/^rings\b/i, 'rang'],
    [/^shows\b/i, 'showed'],
    [/^scoops\b/i, 'scooped'],
    [/^stacks\b/i, 'stacked'],
    [/^matches\b/i, 'matched'],
    [/^dabs\b/i, 'dabbed'],
    [/^spreads\b/i, 'spread'],
    [/^scoots\b/i, 'scooted'],
    [/^lifts\b/i, 'lifted'],
    [/^ties\b/i, 'tied'],
    [/^pops\b/i, 'popped'],
    [/^stamps\b/i, 'stamped'],
    [/^rinses\b/i, 'rinsed'],
    [/^clips\b/i, 'clipped'],
    [/^combs\b/i, 'combed'],
    [/^stirs\b/i, 'stirred'],
    [/^splits\b/i, 'split'],
    [/^folds\b/i, 'folded'],
    [/^pours\b/i, 'poured'],
    [/^wiggles\b/i, 'wiggled'],
    [/^steps\b/i, 'stepped'],
    [/^turns\b/i, 'turned'],
    [/^shakes\b/i, 'shook'],
  ]
  const found = replacements.find(([pattern]) => pattern.test(text))
  return found ? text.replace(found[0], found[1]) : text
}

function completedGoalSentence(name = 'Student', goal = '') {
  const text = stripPeriod(goal || 'start the fun')
  const replacements = [
    [/^start\b/i, 'started'],
    [/^turn on\b/i, 'turned on'],
    [/^water\b/i, 'watered'],
    [/^stamp\b/i, 'stamped'],
    [/^lead\b/i, 'led'],
    [/^drive\b/i, 'drove'],
    [/^ride\b/i, 'rode'],
    [/^run\b/i, 'ran'],
    [/^plant\b/i, 'planted'],
    [/^paint\b/i, 'painted'],
    [/^share\b/i, 'shared'],
    [/^build\b/i, 'built'],
    [/^open\b/i, 'opened'],
    [/^make\b/i, 'made'],
    [/^bring\b/i, 'brought'],
    [/^ring\b/i, 'rang'],
    [/^play\b/i, 'played'],
    [/^roll\b/i, 'rolled'],
    [/^decorate\b/i, 'decorated'],
    [/^load\b/i, 'loaded'],
    [/^reach\b/i, 'reached'],
    [/^cross\b/i, 'crossed'],
    [/^hang\b/i, 'hung'],
    [/^feed\b/i, 'fed'],
    [/^wear\b/i, 'wore'],
    [/^read\b/i, 'read'],
    [/^fill\b/i, 'filled'],
    [/^sort\b/i, 'played'],
    [/^show\b/i, 'showed'],
    [/^collect\b/i, 'collected'],
    [/^scoop\b/i, 'scooped'],
    [/^wrap\b/i, 'wrapped'],
  ]
  const found = replacements.find(([pattern]) => pattern.test(text))
  const action = found ? text.replace(found[0], found[1]) : `enjoyed ${text}`
  return `${name} ${action}`
}

function goalPayoff(goal = '') {
  const text = lower(goal)
  if (/\bparade\b/.test(text)) return 'parade'
  if (/\bsample\b/.test(text)) {
    return stripArticle(goal).replace(/^(?:collect|gather|scoop)\s+/i, '').replace(/^(?:a|an|the)\s+/i, '') || 'sample'
  }
  if (/^reach\s+(?:the\s+)?moon\b/.test(text)) return 'moon trip'
  if (/^reach\s+(?:the\s+)?/.test(text)) return 'adventure trip'
  if (/^sort\b/.test(text)) return 'sorting game'
  if (/^hang\s+(?:the\s+)?lantern\b/.test(text)) return 'lantern show'
  if (/\bpicnic|snack|cupcake|cookie|cafe|food\b/.test(text)) return 'picnic'
  if (/\b(?:paint|art|banner|flag)\b/.test(text)) return 'art show'
  if (/\bshow|stage|concert|music|beat|rhythm|song|drum\b/.test(text)) return 'show'
  if (/\bgarden|flower|plant\b/.test(text)) return 'garden'
  if (/\btower|castle|bridge|nest|build\b/.test(text)) return 'building spot'
  if (/\bgame|dance|warmup|rhyme\b/.test(text)) return 'game'
  return stripArticle(goal)
    .replace(/^(?:start|lead|drive|plant|paint|share|build|open|make|bring|ring|play|roll|decorate|load|reach|cross|hang|feed|wear|beat|read|fill|sort|show|use|pack|wave|care\s+for|build\s+by)\s+/i, '')
    .replace(/^(?:a|an|the)\s+/i, '')
    || 'adventure'
}

function endingGoalPhrase(goal = '', payoff = 'adventure') {
  const text = stripPeriod(goal)
  if (/^(?:drive|ride|go|reach|travel)\b/i.test(text)) return payoff
  const withoutVerb = stripArticle(text.replace(/^(?:start|lead|plant|paint|share|build|open|make|bring|ring|play|roll|decorate|load|hang|feed|wear|beat|read|fill|sort|show|scoop|collect)\s+/i, ''))
  return withoutVerb && withoutVerb !== text ? withoutVerb : payoff
}

function problemIntro(value = '') {
  const text = stripPeriod(value)
  return text.replace(/^The\b/, 'the')
}

function goalWorkedSentence(goal = '', object = '', result = 'ready', promise = '') {
  const concreteObject = requireConcreteField(object, 'problem object')
  const polished = stripPeriod(promise)
  if (polished) return capitalize(polished)
  if (/\bsample\b/i.test(goal)) return `The sample was safe because the ${concreteObject} was ${result}`
  return capitalize(`${goalPayoff(goal)} worked because the ${concreteObject} ${stateVerb(concreteObject)} ${result}`)
}

function polishEndingPromise(value = '', blueprint = {}) {
  const object = requireConcreteField(blueprint.problem_object, 'problem object')
  const result = resultWord(blueprint)
  return stripPeriod(value || '')
    .replace(/\bthe\s+(?:a|an)\s+/gi, 'the ')
    .replace(/\bhappens\b/gi, 'happened')
    .replace(/\bbegins\b/gi, 'began')
    .replace(/\bstarts\b/gi, 'started')
    .replace(/\bwhile the ([a-z ]+?) watch\b/i, 'while the $1 watched')
    .replace(new RegExp(`\\bwith the ${object.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')} smooth\\b`, 'i'), `as the ${object} rolls smoothly`)
    .replace(/\bwith the ([a-z ]+?) smooth\b/i, 'as the $1 rolls smoothly')
    .replace(/\bstarts? with the ([a-z ]+?) ready\b/i, 'starts because the $1 is ready')
    .replace(/\bbegins? with the ([a-z ]+?) ready\b/i, 'begins because the $1 is ready')
    .replace(/\bhappens in steady light\b/i, `happens because the ${object} glows steady`)
    .replace(/\bfeels calm and easy\b/i, `feels calm because the ${object} is ${result}`)
}

function storyPromiseSentence(promise = '', goal = '', name = 'Student') {
  const text = stripPeriod(promise).replace(/^the child\b/i, name)
  if (!text) return ''
  const goalText = stripPeriod(goal)
  const textWords = text.split(/\s+/)
  const goalWords = goalText.split(/\s+/)
  if (goalWords.length && normalize(textWords.slice(0, goalWords.length).join(' ')) === normalize(goalText)) {
    const rest = textWords.slice(goalWords.length).join(' ')
    return clean(`${completedGoalSentence(name, goalText)} ${rest}`)
  }
  if (/^(?:start|lead|drive|ride|run|plant|paint|share|build|open|make|bring|ring|play|roll|decorate|load|reach|cross|hang|feed|wear|read|fill|sort|show|collect|scoop)\b/i.test(text)) {
    return completedGoalSentence(name, text)
  }
  return text
}

function stateVerb(object = '') {
  const item = lower(stripArticle(object))
  const plural = /\S+s\b/.test(item) && !/\b(?:glass|grass|class|mess)\b/.test(item)
  return plural ? 'were' : 'was'
}

function resultWord(blueprint = {}) {
  return clean(blueprint.solved_state || 'ready')
}

function childNameFromBlueprint(blueprint = {}) {
  return clean(blueprint.student_name || blueprint.child_name || blueprint.hero_name || 'Student')
}

function normalizeGoal(value = '', childName = 'Student') {
  let text = stripPeriod(value || 'start the fun')
    .replace(new RegExp(`^${childName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s+wanted\\s+(?:to\\s+)?`, 'i'), '')
    .replace(/^(?:he|she|they|the child|student)\s+wanted\s+(?:to\s+)?/i, '')
    .replace(/^wanted\s+(?:to\s+)?/i, '')
    .trim()
  if (/^(?:a|an|the)\s+/i.test(text)) text = `collect ${text}`
  return text || 'start the fun'
}

function helperNameFromBlueprint(blueprint = {}) {
  return clean(blueprint.helper_name || blueprint.card_labels?.helper || shortHelper(blueprint.helper_role))
}

function helperSubject(blueprint = {}) {
  const helper = requireConcreteField(helperNameFromBlueprint(blueprint), 'helper')
  if (/^[A-Z][a-z]+(?:\s+the\s+[a-z][a-z -]+)?$/.test(helper)) return helper
  return withArticle(helper)
}

function solutionIngredientFromBlueprint(blueprint = {}) {
  const labels = blueprint.card_labels || {}
  return stripArticle(
    blueprint.helper_gift
    || blueprint.helper_idea_object
    || blueprint.solution_ingredient
    || blueprint.solution_object
    || labels.strategy
    || blueprint.child_strategy
    || ''
  )
}

function objectFromProblemText(problem = '') {
  const text = lower(problem)
  const candidates = [
    'bucket',
    'lava sample',
    'rover wheel',
    'wheel',
    'flag',
    'lights',
    'drum',
    'bell',
    'tower',
    'wagon',
    'cart',
    'helmet',
    'cup',
    'basket',
    'shells',
    'blocks',
    'stones',
    'snacks',
  ]
  return candidates.find((candidate) => text.includes(candidate)) || ''
}

function problemObjectForBlueprint(blueprint = {}, problem = '') {
  return requireConcreteField(
    blueprint.problem_object
    || blueprint.problem_item
    || objectFromProblemText(problem)
    || solutionIngredientFromBlueprint(blueprint)
    || '',
    'problem object',
  )
}

function childActionForBlueprint(blueprint = {}, object = '') {
  const concreteObject = requireConcreteField(object, 'problem object')
  const gift = solutionIngredientFromBlueprint(blueprint)
  const explicitAction = clean(blueprint.child_strategy_action || blueprint.child_action)
  if (explicitAction) return pastAction(explicitAction)
  const strategy = clean(blueprint.child_strategy)
  if (strategy && !/^(?:use|uses|try|tries)$/i.test(strategy)) return pastAction(strategy)
  if (gift) return `used the ${gift} with two careful hands`
  return `helped the ${concreteObject} with one careful action`
}

function pastVisibleChange(value = '') {
  return stripPeriod(value)
    .replace(/^sort\s+the\s+(.+?)\s+into\b/i, 'the $1 settled into')
    .replace(/^guide\s+the\s+(.+?)\s+into\b/i, 'the $1 moved into')
    .replace(/^steer\s+the\s+(.+?)\s+with\b/i, 'the $1 moved with')
    .replace(/^nudge\s+the\s+(.+?)\s+downward\b/i, 'the $1 settled down')
    .replace(/^mark\s+the\s+(.+?)\s+with\b/i, 'the $1 showed')
    .replace(/^paint\s+the\s+(.+?)\s+with\b/i, 'the $1 glowed with')
    .replace(/^build\s+(.+?)\s+for\b/i, '$1 stood ready for')
    .replace(/^make\s+(.+?)\s+for\b/i, '$1 stood ready for')
    .replace(/\bcopy\b/i, 'copied')
    .replace(/\bholds\b/i, 'held')
    .replace(/\bgives\b/i, 'gave')
    .replace(/\bturns\b/i, 'turned')
    .replace(/\bfollows\b/i, 'followed')
    .replace(/\bslow down\b/i, 'slowed down')
    .replace(/\bstop flashing\b/i, 'stopped flashing')
    .replace(/\bglows\b/i, 'glowed')
    .replace(/\bglow\b/i, 'glowed')
    .replace(/\brings\b/i, 'rang')
    .replace(/\brolls\b/i, 'rolled')
    .replace(/\bfloats\b/i, 'floated')
    .replace(/\bbecomes\b/i, 'became')
    .replace(/\bstops\b/i, 'stopped')
    .replace(/\bcalms\b/i, 'calmed')
    .replace(/\bstands\b/i, 'stood')
    .replace(/\bslides\b/i, 'slid')
    .replace(/\bsettle\b/i, 'settled')
    .replace(/\bwiggle\b/i, 'wiggled')
    .replace(/\bsit\b/i, 'sat')
    .replace(/\bleave\b/i, 'left')
    .replace(/\bmake\b/i, 'made')
}

function visibleChangeForBlueprint(blueprint = {}, object = '') {
  const concreteObject = requireConcreteField(object, 'problem object')
  const explicit = stripPeriod(blueprint.visible_change)
  if (explicit) return pastVisibleChange(explicit)
  const problem = lower(blueprint.playful_problem || blueprint.problem || '')
  const gift = lower(solutionIngredientFromBlueprint(blueprint))
  if (/\bmelt/.test(problem) && /\bbucket\b/.test(`${gift} ${concreteObject}`)) {
    return `the ${gift || concreteObject} held the warm lava without melting`
  }
  if (/\bwobbl/.test(problem)) return `the ${concreteObject} stopped wobbling and moved gently`
  if (/\bfloat/.test(problem)) return `the ${concreteObject} floated back down softly`
  if (/\bblink|flash/.test(problem)) return `the ${concreteObject} glowed slowly and softly`
  if (/\bquiet|peep/.test(problem)) return `the ${concreteObject} made a clear happy sound`
  return `the ${concreteObject} became ${resultWord(blueprint)}`
}

function actionEchoFor(recipe = {}, blueprint = {}, object = '', seed = 0) {
  const concreteObject = requireConcreteField(object, 'problem object')
  const gift = solutionIngredientFromBlueprint(blueprint)
  if (gift && !/\bidea\b/i.test(gift)) return `${recipe.childName} kept the ${gift} steady and slow`
  return choose([
    rhymeLine(blueprint, seed),
    `${recipe.childName} kept the ${concreteObject} in sight`,
    `${recipe.childName} went slow, so the ${concreteObject} could change`,
    `The ${concreteObject} changed bit by bit`,
  ], seed, 5)
}

function helperIdeaText(blueprint = {}, childName = 'Student') {
  const helper = helperSubject(blueprint)
  const gift = solutionIngredientFromBlueprint(blueprint)
  const explicit = stripPeriod(blueprint.helper_idea)
  if (explicit) return capitalize(explicit.replace(/\bgives\b/i, 'gave').replace(/\bidea idea\b/i, 'idea'))
  if (gift && !/\bidea\b/i.test(gift)) return `${helper} brought ${childName} a ${gift}. ${helper} showed a safe little idea`
  if (gift) return `${helper} shared the ${gift}. ${helper} showed how it could work`
  return `${helper} came close. ${helper} gave ${childName} one small idea`
}

function rhymeLine(blueprint = {}, seed = 0) {
  const text = lower([
    blueprint.theme,
    blueprint.setting,
    blueprint.fun_goal,
    blueprint.playful_problem,
    blueprint.child_strategy,
    blueprint.ending_tone,
  ].join(' '))
  const lines = []
  if (/\b(lava|volcano|fire|glow)\b/.test(text)) lines.push('Glow, glow, soft and slow')
  if (/\b(ocean|sea|reef|bubble|shell)\b/.test(text)) lines.push('Bubble, bubble, blue and bright')
  if (/\b(space|moon|star|rocket)\b/.test(text)) lines.push('Up in the glow, ready to go')
  if (/\b(music|drum|bell|song|sound)\b/.test(text)) lines.push('Tap, tap, clear and near')
  if (/\b(arcade|video game|videogame|pixel|token|joystick|prize|level)\b/.test(text)) lines.push('Pixel, pixel, line by line')
  if (/\b(train|wheel|roll|road)\b/.test(text)) lines.push('Roll, roll, smooth and slow')
  if (/\b(garden|forest|leaf|flower)\b/.test(text)) lines.push('Leaf by leaf, soft and sweet')
  lines.push('Step by step, bright and right')
  return choose(lines, seed, 7)
}

function buildMustIncludeList(recipe = {}) {
  return [
    recipe.childName,
    recipe.theme,
    recipe.setting,
    recipe.goal,
    recipe.problem,
    recipe.helperName,
    recipe.helperGift,
    recipe.childAction,
    recipe.visibleChange,
    recipe.endingTone,
  ].map(clean).filter(Boolean)
}

function repairedAuthorTextForRole(authorPage = {}, role = '', blueprint = {}) {
  const name = childNameFromBlueprint(blueprint)
  const goal = normalizeGoal(blueprint.fun_goal || blueprint.goal, name)
  const object = problemObjectForBlueprint(blueprint, blueprint.playful_problem || blueprint.problem || '')
  const result = resultWord(blueprint)
  const theme = requireConcreteField(blueprint.theme, 'theme')
  const action = childActionForBlueprint(blueprint, object)
  const problem = stripPeriod(blueprint.playful_problem || blueprint.problem || `the ${object} got in the way`)
  const visibleChange = visibleChangeForBlueprint(blueprint, object)
  const endingTone = lower(blueprint.ending_feeling || blueprint.ending_tone || 'happy')
  const polishedPromise = polishEndingPromise(blueprint.ending_promise, {
    ...blueprint,
    problem_object: object,
  })
  let text = clean(authorPage.text || authorPage.narrationText)

  if (role === 'silly_problem' && !/\bcould not\b|\bneeded\b|\bso\b|\bcover(?:ed|s)?\b|\bfilled\b|\bblocked\b|\bstuck\b|\bspilled\b|\btipped\b|\btoo\b/i.test(text)) {
    text = `But ${problemIntro(problem)} so ${name} could not ${goal} yet.`
  }

  if (role === 'problem_stakes' && !/\bcould not\b|\bneeded\b|\bbefore\b|\buntil\b/i.test(text)) {
    const setup = textSentences(text)[0] || `The ${object} needed a safe little change.`
    text = `${setup} ${name} could not ${goal} until the ${object} was ${result}.`
  }

  if (role === 'helper_idea' && (
    sentenceCount(text) > 2
    || !/\b(?:idea|showed|shared|brought|gave|offered|whispered|suggested|pointed)\b/i.test(text)
  )) {
    text = helperIdeaText(blueprint, name)
  }

  if (role === 'goal_works' && !/\b(?:started|began|worked|opened|grew|rolled|played|rang|glowed|reached|filled|ran|drove|collected|shared|made|read|painted|planted|built|fed|safe|ready|smooth|clear|steady)\b/i.test(text)) {
    const payoff = polishedPromise || `${goalPayoff(goal)} worked because the ${object} was ${result}`
    text = `${completedGoalSentence(name, goal)}. ${capitalize(payoff)}.`
  }

  if (role === 'big_change' && (
    !/\b(?:At last|Now|because|so)\b/i.test(text)
    || !normalize(text).includes(normalize(object).split(/\s+/).slice(-1)[0])
  )) {
    text = `At last, ${visibleChange}. The ${object} was ${result}.`
  }

  if (role === 'happy_ending' && !/\b(?:because|after|from|with|so|thanks to)\b/i.test(text)) {
    const payoff = polishedPromise || `${name}'s ${theme} adventure ended ${endingTone}`
    text = `${capitalize(payoff)} because ${name} ${action} and the ${object} was ${result}.`
  }

  return firstTwoSentences(text)
}

export function buildStoryAuthorRecipe(blueprint = {}, options = {}) {
  const childName = childNameFromBlueprint(blueprint)
  const goal = normalizeGoal(blueprint.fun_goal || blueprint.goal, childName)
  const problemObject = requireConcreteField(blueprint.problem_object || blueprint.problem_item, 'problem object')
  const problem = stripPeriod(blueprint.playful_problem || blueprint.problem || `the ${problemObject} got silly`)
  const object = problemObjectForBlueprint(blueprint, problem)
  const recipe = {
    version: 1,
    source: 'local-story-book-composer',
    childName,
    hero: childName,
    theme: requireConcreteField(blueprint.theme, 'theme'),
    setting: requireConcreteField(blueprint.setting, 'setting'),
    goal,
    problem: problem.replace(/\bhis\b/gi, `${childName}'s`).replace(/\bher\b/gi, `${childName}'s`),
    whyProblemMatters: stripPeriod(blueprint.why_problem_matters || `${childName} could not ${goal} until the ${object} was ready`),
    helperName: helperNameFromBlueprint(blueprint),
    helperRole: clean(blueprint.helper_role || helperNameFromBlueprint(blueprint)),
    helperReason: clean(blueprint.helper_reason || ''),
    helperGift: solutionIngredientFromBlueprint(blueprint),
    childAction: childActionForBlueprint(blueprint, object),
    visibleChange: visibleChangeForBlueprint(blueprint, object),
    endingPromise: stripPeriod(blueprint.ending_promise || ''),
    endingTone: lower(blueprint.ending_feeling || blueprint.ending_tone || options.tone || 'happy').replace(/[^a-z ]+/g, '').trim() || 'happy',
    tone: clean(options.tone || blueprint.tone || 'warm, playful, safe, preschool clear, and charming'),
    pageCount: Math.max(10, Math.min(options.pageCount || DEFAULT_STORY_BOOK_PAGE_COUNT, 12)),
    sentenceRule: 'one or two short sentences per page',
    dashRule: 'no dash punctuation or hyphen marks in title, page text, or narration text',
    rhymeRule: 'add a small rhyme or read-aloud rhythm only when it fits naturally',
    mustInclude: [],
  }
  recipe.mustInclude = buildMustIncludeList(recipe)
  recipe.promptText = [
    'Use these story ingredients to write a standalone preschool picture book.',
    `Hero: ${recipe.childName}.`,
    `Theme: ${recipe.theme}.`,
    `Setting: ${recipe.setting}.`,
    `Goal: ${recipe.childName} wants to ${recipe.goal}.`,
    `Problem: ${recipe.problem}.`,
    `Helper: ${recipe.helperName || recipe.helperRole}.`,
    recipe.helperGift ? `Helper gift or idea: ${recipe.helperGift}.` : '',
    `Child action: ${recipe.childName} ${recipe.childAction}.`,
    `Visible change: ${recipe.visibleChange}.`,
    `Ending tone: ${recipe.endingTone}.`,
    `Rules: ${recipe.pageCount} pages, ${recipe.sentenceRule}; ${recipe.dashRule}; include every ingredient in meaning; the helper may give an idea, but ${recipe.childName} causes the important change; rhyme only when natural.`,
  ].filter(Boolean).join('\n')
  return recipe
}

function pageImagePrompt({ page, storyBook, blueprint }) {
  const name = childNameFromBlueprint(blueprint)
  const theme = requireConcreteField(blueprint.theme, 'theme')
  const setting = requireConcreteField(blueprint.setting, 'setting')
  const object = requireConcreteField(blueprint.problem_object, 'problem object')
  const helper = shortHelper(blueprint.helper_role)
  const solutionIngredient = solutionIngredientFromBlueprint(blueprint)
  return {
    version: 1,
    source: 'local-story-book-composer',
    role: page.role,
    beat: page.beat,
    childName: name,
    theme,
    setting,
    helper,
    problemObject: object,
    solutionIngredient,
    prompt: [
      `Sprite-like animated preschool book page for ${storyBook.title}.`,
      `Theme: ${theme}. Setting: ${setting}.`,
      `Page role: ${page.role}. Story text: ${page.text}`,
      `Show ${name} as the same child hero, ${helper} when useful, the ${object} in the scene, and ${solutionIngredient || 'the selected story idea'} when it matters.`,
      'Soft colorful shapes, animation-ready poses, clear foreground, no written text in the image.',
    ].join(' '),
  }
}

function spriteHints(role = '', blueprint = {}, storyPlan = {}) {
  const propState = ['big_change', 'goal_works', 'happy_ending', 'read_again'].includes(role)
    ? resultWord(blueprint)
    : blueprint.problem_state || 'ready'
  return {
    hero: {
      actorKey: storyPlan.hero?.actorKey || 'student',
      label: blueprint.student_name || 'Student',
      pose: role === 'child_action' ? 'helping' : role === 'happy_ending' || role === 'read_again' ? 'celebrating' : 'idle',
    },
    helper: {
      label: shortHelper(blueprint.helper_role),
      visible: ['helper_idea', 'child_action', 'big_change', 'goal_works', 'happy_ending'].includes(role),
      pose: role === 'helper_idea' ? 'thinking' : 'happy',
    },
    prop: {
      key: storyPlan.problem?.objectKey || storyPlan.scene?.propKey || '',
      label: blueprint.problem_object || '',
      state: propState,
    },
  }
}

function page({ role, text, blueprint, storyPlan, storyBook, index, animationCue }) {
  const beat = ROLE_BEATS[role] || 'story'
  const pageData = {
    id: `${storyBook.id}-page-${index + 1}-${role}`,
    pageNumber: index + 1,
    role,
    beat,
    text: sentence(text),
    narrationText: sentence(text),
    animationCue: animationCue || ROLE_ANIMATION[role] || beat,
    sprites: spriteHints(role, blueprint, storyPlan),
  }
  pageData.imagePrompt = pageImagePrompt({ page: pageData, storyBook, blueprint })
  return pageData
}

function bookTexts(blueprint = {}, seed = 0, authorRules = {}) {
  const recipe = buildStoryAuthorRecipe(blueprint, { seed })
  const name = recipe.childName
  const theme = recipe.theme
  const setting = recipe.setting
  const goal = recipe.goal
  const problem = recipe.problem
  const why = recipe.whyProblemMatters
  const helperIdea = helperIdeaText(blueprint, name)
  const action = recipe.childAction
  const visibleChange = recipe.visibleChange
  const payoff = goalPayoff(goal)
  const payoffThing = withArticle(payoff)
  const object = problemObjectForBlueprint(blueprint, problem)
  const result = resultWord(blueprint)
  const polishedPromise = storyPromiseSentence(polishEndingPromise(recipe.endingPromise || blueprint.ending_promise, {
    ...blueprint,
    problem_object: object,
  }), goal, name)
  const flavorPair = twoFlavorWords(blueprint, seed)
  const corpusFlavor = (authorRules.vocabulary?.commonSafeWords || [])
    .map((entry) => entry.value)
    .filter((word) => CORPUS_FLAVOR_WORDS.has(word))
  const flavorOne = choose([...flavorWords(blueprint), ...corpusFlavor.slice(0, 10)], seed, 3) || 'bright'
  const endingTone = recipe.endingTone
  const placeDetail = choose([
    `The ${setting} had room for ${payoffThing}`,
    `Friends were ready to watch ${name}`,
    `The ${setting} looked ready for ${payoffThing}`,
  ], seed, 4)
  const actionEcho = actionEchoFor(recipe, blueprint, object, seed)
  const themeAdjective = lower(theme).split(/\s+/).find((word) => !/\b(?:world|land|theme|adventure)\b/.test(word)) || lower(theme)
  const cozyResult = polishedPromise ? capitalize(polishedPromise) : `${capitalize(payoff)} worked because the ${object} ${stateVerb(object)} ${result}`
  const endingFeelingText = endingTone === 'proud' ? 'bright and happy' : endingTone
  const endingGoal = endingGoalPhrase(goal, payoff)
  const completedGoal = completedGoalSentence(name, goal)
  const finalPromise = polishedPromise
    ? capitalize(polishedPromise)
    : `${capitalize(withArticle(endingGoal))} worked at last`
  return {
    title: `${name}'s ${titleCase(theme)} ${titleCase(payoff)} Adventure`,
    title_page: `${name}'s ${theme} ${payoff} adventure`,
    hero_intro: `${name} stepped into the ${setting} for a ${flavorOne} ${lower(theme)} adventure. Something fun was waiting`,
    fun_place: `The ${setting} felt ${flavorPair}. ${placeDetail}`,
    clear_goal: `${name} wanted to ${goal} ${settingPhrase(setting)}`,
    silly_problem: `But ${problemIntro(problem)}. ${capitalize(why)}`,
    problem_stakes: `${capitalize(why)}. ${name} took one careful breath`,
    helper_idea: helperIdea,
    child_action: `${name} ${action}. ${actionEcho}`,
    big_change: `At last, ${visibleChange}. The ${object} ${stateVerb(object)} ${result}`,
    goal_works: `${completedGoal}. ${cozyResult}`,
    happy_ending: `${finalPromise} because ${name} ${action}. The ${themeAdjective} adventure felt ${endingFeelingText}`,
    read_again: `The ${setting} stayed ${result}. ${name} was ready to read the adventure again`,
  }
}

export function buildStoryBook(blueprint = {}, options = {}) {
  const seed = seedForBlueprint(blueprint, options)
  const pageCount = Math.max(10, Math.min(options.pageCount || DEFAULT_STORY_BOOK_PAGE_COUNT, 12))
  const storyPlan = options.storyPlan || {}
  const authorRules = getAuthorRulesForBlueprint(blueprint, storyPlan, options)
  const authorRecipe = buildStoryAuthorRecipe(blueprint, { ...options, seed, pageCount })
  const texts = bookTexts(blueprint, seed, authorRules)
  const book = {
    version: STORY_BOOK_COMPOSER_VERSION,
    id: `story-book-${seed}`,
    title: cleanBookText(texts.title),
    seed,
    source: 'local-story-book-composer',
    authorRuleVersion: authorRules.version,
    authorRuleDigest: authorRules.digest,
    authorRuleSource: authorRules.source,
    authorRuleSourceCount: authorRules.sourceCount,
    pageRhythm: authorRules.rhythm,
    authorRecipe,
    authorPrompt: authorRecipe.promptText,
    storyBlueprint: blueprint,
    localOnly: true,
    paidArtRequired: false,
    paidArtTiming: 'after-finalize-book',
    pages: [],
    qualityReport: null,
    finalizeBookManifest: null,
  }
  const roles = BOOK_ROLE_ORDER.slice(0, pageCount)
  book.pages = roles.map((role, index) => page({
    role,
    text: texts[role] || texts.read_again,
    blueprint,
    storyPlan,
    storyBook: book,
    index,
    animationCue: role === 'child_action' ? storyPlan.attempt?.actionKey || storyPlan.scene?.actionType || 'attempt' : undefined,
  }))
  book.qualityReport = validateStoryBook(book, {
    studentName: blueprint.student_name,
    skipStoryQualityJudge: options.skipStoryQualityJudge,
    choiceRounds: options.choiceRounds,
    authorRules,
  })
  book.finalizeBookManifest = buildFinalizeBookManifest(book)
  return book
}

export function buildStoryBookFromAuthorResponse(authorResponse = {}, blueprint = {}, options = {}) {
  const seed = seedForBlueprint(blueprint, options)
  const pageCount = Math.max(10, Math.min(authorResponse.pages?.length || DEFAULT_STORY_BOOK_PAGE_COUNT, 12))
  const storyPlan = options.storyPlan || {}
  const authorRules = getAuthorRulesForBlueprint(blueprint, storyPlan, options)
  const authorRecipe = buildStoryAuthorRecipe(blueprint, { ...options, seed, pageCount })
  const book = {
    version: STORY_BOOK_COMPOSER_VERSION,
    id: `story-book-author-${seed}`,
    title: cleanBookText(authorResponse.title || `${childNameFromBlueprint(blueprint)}'s Story`),
    seed,
    source: 'hosted-llm-story-author',
    provider: clean(options.provider || authorResponse.provider || ''),
    model: clean(options.model || authorResponse.model || ''),
    qualityNotes: Array.isArray(authorResponse.qualityNotes) ? authorResponse.qualityNotes.filter(Boolean) : [],
    authorRuleVersion: authorRules.version,
    authorRuleDigest: authorRules.digest,
    authorRuleSource: authorRules.source,
    authorRuleSourceCount: authorRules.sourceCount,
    pageRhythm: authorRules.rhythm,
    authorRecipe,
    authorPrompt: authorRecipe.promptText,
    storyBlueprint: blueprint,
    localOnly: false,
    paidArtRequired: false,
    paidArtTiming: 'after-finalize-book',
    pages: [],
    qualityReport: null,
    finalizeBookManifest: null,
  }
  const authorPages = (authorResponse.pages || []).slice(0, pageCount)
  book.pages = authorPages.map((authorPage, index) => {
    const role = BOOK_ROLE_ORDER.includes(authorPage.role)
      ? authorPage.role
      : BOOK_ROLE_ORDER[index] || 'read_again'
    const repairedText = repairedAuthorTextForRole(authorPage, role, blueprint)
    const pageData = page({
      role,
      text: repairedText,
      blueprint,
      storyPlan,
      storyBook: book,
      index,
      animationCue: authorPage.animationCue || (role === 'child_action' ? storyPlan.attempt?.actionKey || storyPlan.scene?.actionType || 'attempt' : undefined),
    })
    return {
      ...pageData,
      narrationText: sentence(repairedText || authorPage.narrationText || authorPage.text || pageData.text),
      imagePromptSeed: clean(authorPage.imagePromptSeed || ''),
      authorProvider: book.provider,
      authorModel: book.model,
    }
  })
  book.qualityReport = validateStoryBook(book, {
    studentName: blueprint.student_name,
    skipStoryQualityJudge: options.skipStoryQualityJudge,
    choiceRounds: options.choiceRounds,
    authorRules,
  })
  book.finalizeBookManifest = buildFinalizeBookManifest(book)
  return book
}

export function storyBookToStoryLines(storyBook = {}, storyPlan = {}, blueprint = storyBook.storyBlueprint || {}) {
  const planForLines = {
    ...storyPlan,
    storyBlueprint: blueprint,
    storyBook,
    meta: {
      ...storyPlan.meta,
      storyBookVersion: storyBook.version || STORY_BOOK_COMPOSER_VERSION,
      storyBookPageCount: storyBook.pages?.length || 0,
      storyBookSeed: storyBook.seed,
      storyRenderer: storyBook.source || 'local-story-book-composer',
      storyAuthorProvider: storyBook.provider || '',
      storyAuthorModel: storyBook.model || '',
    },
  }
  const lineMeta = {
    storyPlanId: storyPlan.problem?.chainId || storyBook.id || 'story-book',
    sourceChainId: storyPlan.problem?.chainId || blueprint.story_pod_id || '',
    themeIdentity: storyPlan.themeIdentity || blueprint.theme_identity || {},
    heroEntityType: storyPlan.hero?.entityType || 'humanRole',
    heroActorKey: storyPlan.hero?.actorKey || 'student',
    studentRenderMode: storyPlan.hero?.renderMode || 'humanCostume',
    problemObjectKey: storyPlan.problem?.objectKey || storyPlan.scene?.propKey || '',
    problemObjectLabel: storyPlan.problem?.objectLabel || blueprint.problem_object || '',
    problemState: storyPlan.problem?.state || blueprint.problem_state || '',
    actionKey: storyPlan.scene?.actionType || storyPlan.attempt?.actionKey || '',
    propKey: storyPlan.scene?.propKey || storyPlan.problem?.objectKey || '',
    backgroundKey: storyPlan.scene?.backgroundKey || storyPlan.setting?.backgroundKey || '',
    scene: storyPlan.scene || storyPlan.problem?.scene || {},
    storyBlueprint: blueprint,
    storyBook,
  }
  const lines = (storyBook.pages || []).map((bookPage, index) => ({
    ...bookPage,
    id: bookPage.id || `${storyBook.id || 'story-book'}-${index + 1}`,
    beat: bookPage.beat || ROLE_BEATS[bookPage.role] || bookPage.role || 'story',
    pageIndex: index,
    text: clean(bookPage.text),
    polishedText: clean(bookPage.text),
    storyPlan: planForLines,
    storyBookPage: bookPage,
    ...lineMeta,
  }))
  lines.storyBook = storyBook
  lines.storyBlueprint = blueprint
  lines.qualityReport = storyBook.qualityReport
  return lines
}

export function buildLocalStoryBookLines(blueprint = {}, storyPlan = {}, options = {}) {
  const storyBook = buildStoryBook(blueprint, { ...options, storyPlan })
  return storyBookToStoryLines(storyBook, storyPlan, blueprint)
}

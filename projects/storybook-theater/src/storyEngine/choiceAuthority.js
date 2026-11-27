import { themeChoices } from './themeChoices.js'
import { buildProblemChoicesForStoryContext, buildProblemChoicesFromLegacyOptions } from './problemChoiceBuilder.js'
import {
  filterValidChoicesForBeat,
  validateChoiceForBeat,
} from './choiceValidation.js'
import { filterGenericFallbackChoiceLabels } from './genericChoiceRules.js'

function selectedProblemFrom(state = {}) {
  const selected = state.problem || state.selectedProblem || null
  if (!selected) return null
  const goalLabel = state.goal?.storyLabel
    || state.goal?.fullLabel
    || state.goal?.text
    || state.goal?.label
    || state.selectedGoal?.storyLabel
    || state.selectedGoal?.fullLabel
    || state.selectedGoal?.text
    || state.selectedGoal?.label
  return {
    ...selected,
    goalLabel: selected.goalLabel || goalLabel,
    theme: selected.theme || state.theme?.id,
    themeId: selected.themeId || state.theme?.id,
  }
}

const MIN_CHAIN_CHOICES = 12
const CHAIN_CHOICE_POOL = MIN_CHAIN_CHOICES + 6

function clean(value = '') {
  return String(value || '').replace(/\s+/g, ' ').trim()
}

function stripArticle(value = '') {
  return clean(value).replace(/^(?:the|a|an)\s+/i, '')
}

function withArticle(value = '') {
  const text = stripArticle(value)
  if (!text) return ''
  return /^[aeiou]/i.test(text) ? `an ${text}` : `a ${text}`
}

function uniqueLabels(labels = []) {
  const seen = new Set()
  return labels.filter((label) => {
    const text = clean(label)
    const key = text.toLowerCase().replace(/[.!?]+$/g, '')
    if (!key || seen.has(key)) return false
    seen.add(key)
    return true
  })
}

function humanLabelFromKey(value = '') {
  return stripArticle(value)
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/[_-]+/g, ' ')
    .toLowerCase()
}

function problemChainContext(selectedProblem = {}) {
  return selectedProblem.authorityContext?.chain
    || selectedProblem.storyPlanPatch?.problem?.chain
    || selectedProblem.chain
    || {}
}

function themeIdentityContext(selectedProblem = {}) {
  return selectedProblem.authorityContext?.identity
    || selectedProblem.themeIdentity
    || {}
}

function themeHint(selectedProblem = {}) {
  const identity = themeIdentityContext(selectedProblem)
  const chain = problemChainContext(selectedProblem)
  return clean(
    selectedProblem.theme
      || selectedProblem.themeId
      || identity.subThemeId
      || identity.themeId
      || identity.themeFamily
      || chain.themes?.[0]
      || '',
  )
}

function themeLabel(selectedProblem = {}) {
  const hint = themeHint(selectedProblem)
  if (hint) return humanLabelFromKey(hint)
  const location = problemLocationLabel(selectedProblem)
  return location ? `${location} team` : 'story team'
}

function problemObjectLabel(selectedProblem = {}) {
  const chain = problemChainContext(selectedProblem)
  return stripArticle(
    selectedProblem.problemObjectLabel
      || selectedProblem.objectLabel
      || selectedProblem.storyPlanPatch?.problem?.objectLabel
      || chain.problemObjectLabel
      || chain.problemObject
      || humanLabelFromKey(selectedProblem.problemObjectKey || selectedProblem.objectKey)
      || 'story drum',
  )
}

function problemLocationLabel(selectedProblem = {}) {
  const chain = problemChainContext(selectedProblem)
  return stripArticle(
    selectedProblem.problemLocation
      || selectedProblem.location
      || selectedProblem.storyPlanPatch?.problem?.location
      || chain.problemLocation
      || chain.location
      || 'map table',
  )
}

function problemState(selectedProblem = {}) {
  const state = clean(selectedProblem.problemState || selectedProblem.state || selectedProblem.scene?.stateStart || 'stuck')
  if (/^(?:missing|lost|hidden)$/i.test(state)) {
    const object = problemObjectLabel(selectedProblem)
    if (/\b(light|lamp|lantern|star|flag|button|screen)\b/i.test(object)) return 'dim'
    if (/\b(book|paper|card|ticket|ribbon|map)\b/i.test(object)) return 'torn'
    if (/\b(ball|wheel|sled|cart)\b/i.test(object)) return 'flat'
    return 'stuck'
  }
  return state
}

function problemEndState(selectedProblem = {}) {
  const state = problemState(selectedProblem)
  return clean(selectedProblem.scene?.stateEnd || ({
    missing: 'ready',
    hidden: 'ready',
    lost: 'ready',
    broken: 'fixed',
    messy: 'clean',
    spilled: 'clean',
    stuck: 'ready',
    blocked: 'clear',
    blocking: 'clear',
    dark: 'bright',
    dim: 'bright',
    quiet: 'loud',
    flat: 'bouncy',
    fallen: 'safe',
    locked: 'open',
    closed: 'open',
    onShelf: 'reachable',
    confusing: 'sorted',
  }[state]) || 'ready')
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

function goalActionLabel(selectedProblem = {}, objectLabel = problemObjectLabel(selectedProblem)) {
  const chain = problemChainContext(selectedProblem)
  const raw = selectedProblem.goalLabel
    || selectedProblem.goalStoryLabel
    || selectedProblem.goal?.storyLabel
    || selectedProblem.goal?.fullLabel
    || selectedProblem.goal?.text
    || selectedProblem.goal?.label
    || selectedProblem.authorityContext?.goal?.label
    || chain.goals?.[0]
    || ''
  const cleanGoal = stripArticle(raw)
    .replace(/^(?:to)\s+/i, '')
    .replace(/[.!?]+$/g, '')
    .replace(/\breach the next town\b/i, 'drive to town')
    .replace(/\bride to the next stop\b/i, 'ride the train')
    .replace(/\bopen the next level\b/i, 'open the game level')
    .replace(/\bnext\b/i, 'happy')
  return cleanGoal || `use the ${objectLabel}`
}

function normalizedText(value = '') {
  return clean(value).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
}

function wordPattern(value = '') {
  const text = normalizedText(value)
  if (!text) return null
  return new RegExp(`\\b${text.replace(/\s+/g, '\\s+')}\\b`, 'i')
}

function textMentions(text = '', phrase = '') {
  const haystack = normalizedText(text)
  const needle = normalizedText(phrase)
  return Boolean(needle && haystack.includes(needle))
}

function goalWithObjectLine(subject = 'Student', objectLabel = '', goalAction = '', location = '') {
  if (textMentions(goalAction, objectLabel)) return `${subject} could ${goalAction} at the ${location}`
  return `${subject} used the ${objectLabel} to ${goalAction}`
}

function themeText(selectedProblem = {}) {
  const identity = themeIdentityContext(selectedProblem)
  const chain = problemChainContext(selectedProblem)
  return clean([
    themeHint(selectedProblem),
    identity.subThemeId,
    identity.themeId,
    identity.themeFamily,
    ...(chain.themes || []),
    problemLocationLabel(selectedProblem),
  ].join(' ')).toLowerCase()
}

function themeRoleLabelsFor(selectedProblem = {}) {
  const text = themeText(selectedProblem)
  const label = themeLabel(selectedProblem)
  if (/\bspace|rocket|star|moon|planet|astronaut|mission\b/.test(text)) return ['astronaut helper', 'mission captain', 'rocket engineer', 'space scout', 'robot mechanic', 'star navigator']
  if (/\bcastle|royal|knight|wizard|dragon|tower|magic\b/.test(text)) return ['castle guard', 'royal scout', 'wise wizard', 'tower keeper', 'royal builder', 'dragon watcher']
  if (/\bocean|reef|sea|boat|pirate|mermaid|tide\b/.test(text)) return ['reef ranger', 'boat captain', 'tide watcher', 'sea turtle scout', 'harbor keeper', 'shell helper']
  if (/\bforest|tree|trail|woods|park|moss|lantern\b/.test(text)) return ['park ranger', 'trail scout', 'forest keeper', 'wise owl', 'grove gardener', 'lantern watcher']
  if (/\bsnow|winter|sled|ice|frost\b/.test(text)) return ['sled captain', 'winter guide', 'snow patrol', 'ice scout', 'warming station keeper', 'sled mechanic']
  if (/\bsports|basketball|soccer|game|ball|race|team|court|field\b/.test(text)) return ['coach', 'team captain', 'referee', 'equipment manager', 'scoreboard keeper', 'practice partner']
  if (/\bdance|dancefloor|dance floor\b/.test(text)) return ['dance instructor', 'stage manager', 'beat keeper', 'sound engineer', 'dance coach', 'song leader']
  if (/\bmusic|band|stage|song|speaker|beat\b/.test(text)) return ['band director', 'stage manager', 'beat keeper', 'sound engineer', 'song leader', 'music helper']
  if (/\btoy|play|store|block|shelf\b/.test(text)) return ['toy maker', 'block builder', 'shop clerk', 'playroom organizer', 'toy shelf checker', 'sharing coach']
  if (/\bfuture|robot|factory|cyber|lab|science|video\s*game|arcade|tech\b/.test(text)) return ['robot engineer', 'scientist', 'technician', 'gadget builder', 'game coach', 'inventor']
  if (/\bfire|rescue|ambulance|medical|doctor|nurse|station\b/.test(text)) return ['rescue captain', 'firefighter', 'first aid worker', 'dispatcher', 'ambulance driver', 'safety medic']
  if (/\bcity|crosswalk|street|community|police|neighbor\b/.test(text)) return ['crossing guard', 'safety officer', 'city worker', 'street captain', 'walkway watcher', 'neighborhood planner']
  if (/\bmagic\s*school\b/.test(text)) return ['magic teacher', 'wise wizard', 'spell reader', 'classroom helper', 'library wizard', 'learning guide']
  if (/\blibrary|book|reader|reading\b/.test(text)) return ['librarian', 'reading tutor', 'story reader', 'classroom teacher', 'book helper', 'museum guide']
  if (/\bschool|classroom|museum\b/.test(text)) return ['classroom teacher', 'librarian', 'reading tutor', 'museum guide', 'kind teacher', 'reader']
  if (/\bfarm|zoo|animal|pet|bird|bug|dinosaur|garden\b/.test(text)) return ['zookeeper', 'animal caretaker', 'farmer', 'wildlife guide', 'gardener', 'habitat keeper']
  if (/\bpizza|food|kitchen|bakery|ice\s*cream|icecream|candy|cake|recipe|snack\b/.test(text)) return ['pizza chef', 'chef', 'baker', 'shop clerk', 'recipe reader', 'treat maker']
  if (/\bparty|birthday|celebration\b/.test(text)) return ['party planner', 'birthday host', 'event host', 'cake baker', 'gift wrapper', 'decorator']
  if (/\bholiday|christmas|easter|gift|egg|basket|market\b/.test(text)) return ['event host', 'gift organizer', 'basket maker', 'market captain', 'egg hunt leader', 'decoration planner']
  if (/\bweather|rain|cloud|storm|rainbow\b/.test(text)) return ['weather reporter', 'forecaster', 'storm spotter', 'rainbow watcher', 'rain gear checker', 'cloud tracker']
  if (/\bairplane|airport|pilot\b/.test(text)) return ['pilot', 'flight helper', 'airport guide', 'safety captain', 'mechanic', 'navigator']
  if (/\btrain|station|conductor\b/.test(text)) return ['conductor', 'station helper', 'track checker', 'ticket helper', 'safety captain', 'engine mechanic']
  if (/\bcar|garage|road\b/.test(text)) return ['mechanic', 'road helper', 'safety captain', 'driver', 'tool helper', 'garage guide']
  if (/\bjungle|desert|mountain|cave|island|explorer|adventure|treasure\b/.test(text)) return ['adventure guide', 'explorer', 'map reader', 'camp scout', 'camp ranger', 'treasure mapper']
  if (/\bsun|day|night|shadow|dream|sky\b/.test(text)) return ['sky guide', 'lantern keeper', 'weather watcher', 'cloud scout', 'dream guide', 'park guide']
  if (/\bcircus\b/.test(text)) return ['ringmaster', 'stage manager', 'trick coach', 'ticket helper', 'costume helper', 'safety captain']
  if (/\bsuperhero|villain|lair\b/.test(text)) return ['safety captain', 'gadget friend', 'watch helper', 'brave helper', 'city worker', 'gadget helper']
  return [`${label} guide`, `${label} scout`, `${label} keeper`, `${label} captain`, `${label} helper`, `${label} checker`]
}

function primarySupportRole(selectedProblem = {}) {
  return themeRoleLabelsFor(selectedProblem)[0] || `${problemObjectLabel(selectedProblem)} specialist`
}

function objectRoleLabelsForState(selectedProblem = {}) {
  const objectLabel = problemObjectLabel(selectedProblem)
  const state = problemState(selectedProblem)
  const byState = {
    missing: [`${objectLabel} helper`, `${objectLabel} tapper`, `${objectLabel} idea giver`, `${objectLabel} keeper`],
    hidden: [`${objectLabel} helper`, `${objectLabel} tapper`, `${objectLabel} idea giver`, `${objectLabel} keeper`],
    lost: [`${objectLabel} helper`, `${objectLabel} guide`, `${objectLabel} idea giver`, `${objectLabel} keeper`],
    broken: [`${objectLabel} fixer`, `${objectLabel} repairer`, `${objectLabel} mechanic`, `${objectLabel} checker`],
    messy: [`${objectLabel} cleaner`, `${objectLabel} tidier`, `${objectLabel} organizer`, `${objectLabel} washer`],
    spilled: [`${objectLabel} cleaner`, `${objectLabel} towel carrier`, `${objectLabel} tidier`, `${objectLabel} safety checker`],
    stuck: [`${objectLabel} rescuer`, `${objectLabel} loosener`, `${objectLabel} pull captain`, `${objectLabel} safety checker`],
    blocked: [`${objectLabel} clearer`, `${objectLabel} path maker`, `${objectLabel} mover`, `${objectLabel} safety checker`],
    blocking: [`${objectLabel} clearer`, `${objectLabel} path maker`, `${objectLabel} mover`, `${objectLabel} safety checker`],
    dark: [`${objectLabel} lighter`, `${objectLabel} tapper`, `${objectLabel} glow checker`, `${objectLabel} cord checker`],
    dim: [`${objectLabel} lighter`, `${objectLabel} tapper`, `${objectLabel} glow checker`, `${objectLabel} cord checker`],
    quiet: [`${objectLabel} sound checker`, `${objectLabel} button tapper`, `${objectLabel} listener`, `${objectLabel} cord checker`],
    flat: [`${objectLabel} pumper`, `${objectLabel} air checker`, `${objectLabel} bounce tester`, `${objectLabel} valve checker`],
    fallen: [`${objectLabel} lifter`, `${objectLabel} steady holder`, `${objectLabel} safety checker`, `${objectLabel} placer`],
  }
  return byState[state] || [`${objectLabel} helper`, `${objectLabel} checker`, `${objectLabel} keeper`, `${objectLabel} planner`]
}

function helperLabelsFor(selectedProblem = {}) {
  const objectLabel = problemObjectLabel(selectedProblem)
  const location = problemLocationLabel(selectedProblem)
  const theme = themeLabel(selectedProblem)
  const base = filterGenericFallbackChoiceLabels(selectedProblem.helperOptions || [], 'helper')
  return filterGenericFallbackChoiceLabels(uniqueLabels([
    ...base,
    ...themeRoleLabelsFor(selectedProblem),
    ...objectRoleLabelsForState(selectedProblem),
    `${location} scout`,
    `${location} safety checker`,
    `${location} idea helper`,
    `${theme} ${objectLabel} specialist`,
    `${theme} ${objectLabel} keeper`,
    `${objectLabel} helper`,
    `${objectLabel} guide`,
  ]), 'helper').slice(0, CHAIN_CHOICE_POOL)
}

function missingAttempts(objectLabel, location, theme = '', supportRole = 'idea helper') {
  return [
    `tap the ${objectLabel}`,
    `shine the ${objectLabel}`,
    `paint the ${objectLabel}`,
    `roll the ${objectLabel}`,
    `wave to the ${objectLabel}`,
    `guide the ${objectLabel}`,
    `build a stand for the ${objectLabel}`,
    `make a ${theme || location} plan for the ${objectLabel}`,
    `mark the ${objectLabel}`,
    `move beside the ${objectLabel}`,
    `open space near the ${objectLabel}`,
  ]
}

function attemptLabelsFor(selectedProblem = {}) {
  const objectLabel = problemObjectLabel(selectedProblem)
  const switchTarget = /\bswitch\b/i.test(objectLabel) ? objectLabel : `${objectLabel} switch`
  const location = problemLocationLabel(selectedProblem)
  const theme = themeLabel(selectedProblem)
  const supportRole = primarySupportRole(selectedProblem)
  const state = problemState(selectedProblem)
  const objectPattern = wordPattern(objectLabel)
  const objectHasPlan = /\bplan\b/i.test(objectLabel)
  const shareFitsTheme = /\b(food|pizza|ice\s*cream|icecream|candy|cake|snack|treat|party|birthday|holiday|gift)\b/i.test(themeText(selectedProblem))
  const directAttempt = (label = '') => {
    const text = clean(label)
    if (/^(?:ask|call|check|use|bring|carry)\b|\bsearch\b|\blook\b|\bfind\b|\bfound\b|\bclue\b/i.test(text)) return false
    if (/^share\b/i.test(text) && !shareFitsTheme) return false
    if (/\bplan\b/i.test(text) && !objectHasPlan) return false
    const actionText = objectPattern ? text.replace(objectPattern, '').trim() : text
    if (/^(?:make|try|do)\b.*\bplan\b/i.test(actionText)) return false
    return true
  }
  const stateMatchedAttempt = (label = '') => {
    const text = clean(label).toLowerCase()
    if (['stuck', 'trapped', 'blocked', 'blocking'].includes(state)) return /\b(pull|wiggle|room|move|clear|open|loosen|free|push|hold|tap|lift|roll|build|paint|sing|sweep|guide|wave)\b/.test(text)
    if (['locked', 'closed', 'guarded'].includes(state)) return /\b(button|switch|handle|knock|tap|press|turn|paint|sing|wave|build|step)\b/.test(text)
    if (state === 'onShelf') return /\b(step|stool|shelf|point|reach|roll|cart|lift|move|build|stack|tap)\b/.test(text)
    if (['broken', 'torn', 'ripped', 'smudged', 'confusing', 'unfinished'].includes(state)) return /\b(fix|build|try|tap|patch|tighten|test|match|sort|draw|paint|turn|trace|smooth|tape)\b/.test(text)
    if (['dim', 'dark'].includes(state)) return /\b(shine|light|tap|turn|bright|glow|bring|hold|test|switch)\b/.test(text)
    if (state === 'quiet') return /\b(sing|tap|press|turn|test|listen|sound|song|volume)\b/.test(text)
    if (['messy', 'spilled'].includes(state)) return /\b(clean|wipe|towel|tidy|wash|clear|move|set|upright|spill)\b/.test(text)
    if (['fallen', 'wobbly', 'loose'].includes(state)) return /\b(stand|hold|steady|build|clear|lift|move|tap|set)\b/.test(text)
    if (state === 'flat') return /\b(pump|fill|air|hold|bounce|valve|test)\b/.test(text)
    return true
  }
  const base = filterGenericFallbackChoiceLabels((selectedProblem.attemptOptions || []).filter(directAttempt).filter(stateMatchedAttempt), 'attempt')
  const clearingAttempts = [
    `clear the ${objectLabel}`,
    `move the ${objectLabel}`,
    `open a safe path around the ${objectLabel}`,
      `move the ${objectLabel} one piece at a time`,
      `make room near the ${objectLabel} at the ${location}`,
      `guide everyone around the ${objectLabel}`,
      `lift small pieces from the ${objectLabel}`,
      /\b(?:path|trail|way)\b/i.test(objectLabel) ? 'mark the safe path' : `mark a safe path near the ${objectLabel}`,
    `clear the ${location} path together`,
    `build another path near the ${location}`,
  ]
  const lightingAttempts = [
    `turn on the ${objectLabel}`,
      `bring a bright light to the ${objectLabel}`,
      `tap the ${objectLabel} power button`,
      `shine a small light on the ${objectLabel}`,
      `tap the ${switchTarget}`,
      `shine a light near the ${location}`,
    `shine a light on the ${objectLabel}`,
    `test the ${objectLabel} light again`,
    `hold the light near the ${objectLabel}`,
  ]
  const byState = {
    missing: missingAttempts(objectLabel, location, theme, supportRole),
    hidden: missingAttempts(objectLabel, location, theme, supportRole),
    lost: missingAttempts(objectLabel, location, theme, supportRole),
    broken: [
      `fix the ${objectLabel}`,
      `check the ${objectLabel}`,
      `tap a repair tool for the ${objectLabel}`,
      `tighten the ${objectLabel}`,
      `patch the ${objectLabel}`,
      `test the ${objectLabel}`,
      `tap the broken part of the ${objectLabel}`,
      `bring the ${objectLabel} to the ${supportRole}`,
      `try a careful repair on the ${objectLabel}`,
      `press the ${objectLabel} reset button`,
      `make the ${objectLabel} work again`,
      `match the ${objectLabel} pieces`,
    ],
    messy: [
      `clean the ${objectLabel}`,
      `wipe the ${objectLabel}`,
      `pick up the ${objectLabel}`,
      `bring a towel to the ${objectLabel}`,
      `clear the ${location}`,
      `set the ${objectLabel} upright`,
      `make a neat place for the ${objectLabel}`,
      `wash the ${objectLabel}`,
      `move the ${objectLabel} safely`,
      `tidy the ${location}`,
      `start with the biggest spill near the ${objectLabel}`,
    ],
    spilled: [
      `clean the ${objectLabel}`,
      `wipe the ${objectLabel}`,
      `bring a towel to the ${objectLabel}`,
      `tidy the ${location}`,
      `set the ${objectLabel} upright`,
      `move the ${objectLabel} safely`,
      `wash the sticky spot near the ${objectLabel}`,
      `clear the path around the ${objectLabel}`,
      `make a neat place for the ${objectLabel}`,
      `start with the biggest spill near the ${objectLabel}`,
      `check the ${objectLabel} for more spills`,
    ],
    stuck: [
      `loosen the ${objectLabel}`,
      `move the ${objectLabel}`,
      `free the ${objectLabel}`,
      `pull the ${objectLabel} gently`,
      `tap the stuck spot on the ${objectLabel}`,
      `wiggle the ${objectLabel} carefully`,
      `make more room around the ${objectLabel}`,
      `push the ${objectLabel} from the safe side`,
      `hold the ${objectLabel} with both hands`,
      `clear space near the ${objectLabel}`,
      `try another gentle pull on the ${objectLabel}`,
    ],
    locked: [
      `press the ${objectLabel} button`,
      `turn the ${objectLabel} handle`,
      `tap the wall switch by the ${objectLabel}`,
      `paint a glow arrow by the ${objectLabel}`,
      `sing a knock-knock song to the ${objectLabel}`,
      `wave a tiny flag by the ${objectLabel}`,
      `build a little step by the ${objectLabel}`,
    ],
    closed: [
      `press the ${objectLabel} button`,
      `turn the ${objectLabel} handle`,
      `tap the wall switch by the ${objectLabel}`,
      `paint a glow arrow by the ${objectLabel}`,
      `sing a knock-knock song to the ${objectLabel}`,
      `wave a tiny flag by the ${objectLabel}`,
      `build a little step by the ${objectLabel}`,
    ],
    onShelf: [
      `move the step stool by the ${objectLabel}`,
      `point to the ${objectLabel} shelf`,
      `roll a toy cart to the ${objectLabel}`,
      `build block steps by the ${objectLabel}`,
      `tap the low shelf spot`,
      `lift the ${objectLabel} down safely`,
    ],
    blocked: clearingAttempts,
    blocking: clearingAttempts,
    dark: lightingAttempts,
    dim: lightingAttempts,
    quiet: [
      `check the ${objectLabel}`,
      `turn up the ${objectLabel}`,
      `press the ${objectLabel} sound button`,
      `check the ${objectLabel} cord`,
      `try the ${objectLabel} song again`,
      `tap the ${objectLabel} volume button`,
      `turn up the ${objectLabel} sound`,
      `test the ${objectLabel} sound carefully`,
      `move closer to the ${objectLabel}`,
      `tap the quiet part of the ${objectLabel}`,
      `ask everyone to listen to the ${objectLabel}`,
    ],
    flat: [
      `bring the pump to the ${objectLabel}`,
      `pump up the ${objectLabel}`,
      `check the ${objectLabel} air valve`,
      `hold the ${objectLabel} steady`,
      `add air to the ${objectLabel} slowly`,
      `test the ${objectLabel} bounce`,
      `hold the ${objectLabel} pump hose`,
      `hold the ${objectLabel} by the pump`,
      `pump the ${objectLabel} until it bounces`,
      `try one more pump for the ${objectLabel}`,
      `test if the ${objectLabel} is ready`,
    ],
    fallen: [
      `stand the ${objectLabel} up`,
      `move the ${objectLabel} safely`,
      `clear space near the ${objectLabel}`,
      `set the ${objectLabel} back in place`,
      `check that the ${objectLabel} is safe`,
      `lift the ${objectLabel} carefully`,
      `hold the ${objectLabel} steady`,
      `make a safe spot for the ${objectLabel}`,
      `guide everyone around the ${objectLabel}`,
      `try lifting the ${objectLabel} from the safe side`,
      `make a home for the ${objectLabel}`,
    ],
    confusing: [
      `sort the ${objectLabel}`,
      `match the ${objectLabel} shapes`,
      `line up the ${objectLabel}`,
      `read the ${objectLabel}`,
      `mark the ${objectLabel}`,
      `count the ${objectLabel}`,
      `slide the ${objectLabel} closer`,
      `stack picture cards by the ${objectLabel}`,
      `trace the ${objectLabel}`,
    ],
    unfinished: [
      `finish the ${objectLabel}`,
      `build the ${objectLabel}`,
      `paint the ${objectLabel}`,
      `draw on the ${objectLabel}`,
      `match the ${objectLabel} pieces`,
      `stack cards by the ${objectLabel}`,
      `place the ${objectLabel}`,
      `hold the ${objectLabel} steady`,
      `smooth the ${objectLabel}`,
      `slide the ${objectLabel} closer`,
      `trace the ${objectLabel}`,
    ],
    torn: [
      `patch the ${objectLabel}`,
      `tape the ${objectLabel}`,
      `smooth the ${objectLabel}`,
      `fix the ${objectLabel}`,
      `fold the ${objectLabel}`,
      `match the ${objectLabel} pieces`,
      `hold the ${objectLabel} steady`,
      `slide the ${objectLabel} closer`,
      `line up the ${objectLabel}`,
      `press the ${objectLabel} flat`,
      `trace the ${objectLabel}`,
    ],
    smudged: [
      `wipe the ${objectLabel}`,
      `clean the ${objectLabel}`,
      `wash the ${objectLabel}`,
      `dust the ${objectLabel}`,
      `smooth the ${objectLabel}`,
      `shine the ${objectLabel}`,
      `match the ${objectLabel} shapes`,
      `slide the ${objectLabel} closer`,
      `stack cards by the ${objectLabel}`,
      `trace the ${objectLabel}`,
    ],
  }
  const anchoredBackupsByState = {
    broken: [`tap the ${objectLabel} from the safe side`, `hold the ${objectLabel} at the ${location}`, `test the ${objectLabel} again`],
    torn: [`hold the ${objectLabel} at the ${location}`, `smooth the ${objectLabel}`, `match the ${objectLabel} pieces`],
    ripped: [`hold the ${objectLabel} at the ${location}`, `smooth the ${objectLabel}`, `match the ${objectLabel} pieces`],
    smudged: [`wipe the ${objectLabel}`, `shine the ${objectLabel}`, `dust the ${objectLabel}`],
    confusing: [`sort the ${objectLabel}`, `match the ${objectLabel}`, `count the ${objectLabel}`],
    unfinished: [`finish the ${objectLabel}`, `place the ${objectLabel}`, `stack the ${objectLabel}`],
    stuck: [`make room for the ${objectLabel} at the ${location}`, `tap the ${objectLabel} from the safe side`, `hold the ${objectLabel} at the ${location}`],
    blocked: [`make room for the ${objectLabel} at the ${location}`, `clear the path around the ${objectLabel}`, `roll the ${objectLabel}`],
    blocking: [`make room for the ${objectLabel} at the ${location}`, `clear the path around the ${objectLabel}`, `roll the ${objectLabel}`],
    messy: [`hold the ${objectLabel} at the ${location}`, `sort the ${objectLabel}`, `sweep near the ${objectLabel}`],
    spilled: [`hold the ${objectLabel} at the ${location}`, `sort the ${objectLabel}`, `sweep near the ${objectLabel}`],
    dim: [`tap the ${objectLabel} from the safe side`, `shine the ${objectLabel}`, `turn the ${objectLabel}`],
    dark: [`tap the ${objectLabel} from the safe side`, `shine the ${objectLabel}`, `turn the ${objectLabel}`],
    quiet: [`tap the ${objectLabel} from the safe side`, `play the ${objectLabel}`, `shake the ${objectLabel}`],
    fallen: [`hold the ${objectLabel} at the ${location}`, `build a small stand for the ${objectLabel}`, `place the ${objectLabel}`],
    flat: [`hold the ${objectLabel} at the ${location}`, `pump the ${objectLabel}`, `pat the ${objectLabel}`],
    empty: [`hold the ${objectLabel} at the ${location}`, `fill the ${objectLabel}`, `pat the ${objectLabel}`],
    gone: [`hold the ${objectLabel} at the ${location}`, `fill the ${objectLabel}`, `pat the ${objectLabel}`],
    closed: [`tap the ${objectLabel} button`, `turn the ${objectLabel} handle`, `sing a knock-knock song to the ${objectLabel}`],
    locked: [`tap the ${objectLabel} button`, `turn the ${objectLabel} handle`, `sing a knock-knock song to the ${objectLabel}`],
    guarded: [`tap the ${objectLabel} from the safe side`, `turn the ${objectLabel}`, `touch the ${objectLabel}`],
    onShelf: [`move the step stool by the ${objectLabel}`, `roll a toy cart to the ${objectLabel}`, `build block steps by the ${objectLabel}`],
    hidden: [`move the ${objectLabel}`, `shine the ${objectLabel}`, `point to the ${objectLabel}`],
    lost: [`move the ${objectLabel}`, `shine the ${objectLabel}`, `point to the ${objectLabel}`],
    floating: [`catch the ${objectLabel}`, `wave to the ${objectLabel}`, `pull the ${objectLabel}`],
    flying: [`catch the ${objectLabel}`, `wave to the ${objectLabel}`, `pull the ${objectLabel}`],
  }
  const anchoredBackups = anchoredBackupsByState[state] || [`tap the ${objectLabel} from the safe side`, `hold the ${objectLabel} at the ${location}`]
  return filterGenericFallbackChoiceLabels(
    uniqueLabels([...base, ...(byState[state] || missingAttempts(objectLabel, location, theme, supportRole)), ...anchoredBackups].filter(directAttempt)),
    'attempt',
  ).slice(0, CHAIN_CHOICE_POOL)
}

function climaxStateLine(studentName = 'Student', objectLabel = 'story part', endState = 'ready', location = 'story place') {
  const object = objectLabel || 'story part'
  const place = location ? ` at the ${location}` : ''
  const state = String(endState || 'ready').toLowerCase()
  if (/\bfixed|working|worked\b/.test(state)) return `At last, ${studentName} fixed the ${object}${place}.`
  if (/\bclean|tidy|neat\b/.test(state)) return `At last, ${studentName} cleaned the ${object}${place}.`
  if (/\bbright|lit|glow|glowed\b/.test(state)) return `At last, ${studentName} lit the ${object}${place}.`
  if (/\bfree|loose|moved\b/.test(state)) return `At last, ${studentName} freed the ${object}${place}.`
  if (/\bopen|clear\b/.test(state)) {
    if (/\b(?:door|gate|vault)\b/i.test(object)) return `At last, the ${object} swung open with sparkle lights${place}.`
    return /\b(?:path|trail|way)\b/i.test(object)
      ? `At last, ${studentName} opened the ${object}${place}.`
      : `At last, ${studentName} opened the way by the ${object}${place}.`
  }
  if (/\breachable|reached\b/.test(state)) return `At last, ${studentName} brought the ${object} down${place}.`
  if (/\bloud|sing|singing|sound|music\b/.test(state)) return `At last, ${studentName} helped the ${object} make a clear sound${place}.`
  if (/\bsteady|stood|standing|safe\b/.test(state)) return `At last, ${studentName} set the ${object} steady${place}.`
  if (/\bfull|filled|bouncy\b/.test(state)) return `At last, ${studentName} filled the ${object}${place}.`
  if (/\bsorted|confusing|understood\b/.test(state)) {
    return /\bsecret plan\b/i.test(object)
      ? `At last, the ${object} pictures sorted into a tiny map${place}.`
      : `At last, ${studentName} sorted the ${object}${place}.`
  }
  return `At last, ${studentName} made the ${object} ready${place}.`
}

function climaxLabelsFor(selectedProblem = {}) {
  const objectLabel = problemObjectLabel(selectedProblem)
  const location = problemLocationLabel(selectedProblem)
  const theme = themeLabel(selectedProblem)
  const goalAction = goalActionLabel(selectedProblem, objectLabel)
  const supportRole = primarySupportRole(selectedProblem)
  const endState = problemEndState(selectedProblem)
  const state = problemState(selectedProblem)
  const verb = beVerb(objectLabel)
  const goalLine = goalWithObjectLine('Student', objectLabel, goalAction, location)
  const resolvedStateLine = climaxStateLine('Student', objectLabel, endState, location)
  const base = filterGenericFallbackChoiceLabels(selectedProblem.climaxOptions || [], 'climaxAction')
  const byState = {
    missing: [`At last, Student made the ${objectLabel} ready at the ${location}.`, `At last, Student woke up the ${objectLabel} at the ${location}.`],
    hidden: [`At last, Student made the ${objectLabel} ready at the ${location}.`, `At last, Student woke up the ${objectLabel} at the ${location}.`],
    lost: [`At last, Student guided the ${objectLabel} at the ${location}.`, `At last, Student made the ${objectLabel} ready at the ${location}.`],
    broken: [`At last, Student fixed the ${objectLabel} at the ${location}.`, `At last, Student made the ${objectLabel} work so Student could ${goalAction}.`],
    messy: [`At last, Student cleaned up the ${objectLabel} at the ${location}.`, `At last, Student made the ${location} neat around the ${objectLabel}.`],
    spilled: [`At last, Student cleaned up the ${objectLabel} at the ${location}.`, `At last, Student wiped the spill near the ${objectLabel}.`],
    stuck: [`At last, Student freed the ${objectLabel} at the ${location}.`, `At last, Student moved the ${objectLabel} out of the stuck spot.`],
    blocked: [`At last, Student cleared a path around the ${objectLabel}.`, `At last, Student moved the ${objectLabel} from the ${location}.`],
    blocking: [`At last, Student cleared a path around the ${objectLabel}.`, `At last, Student moved the ${objectLabel} from the ${location}.`],
    dark: [`At last, Student lit up the ${objectLabel} at the ${location}.`, `At last, Student lit the ${objectLabel} so Student could ${goalAction}.`],
    dim: [`At last, Student lit up the ${objectLabel} at the ${location}.`, `At last, Student made the ${objectLabel} shine at the ${location}.`],
    quiet: [`At last, Student woke the sound in the ${objectLabel}.`, `At last, Student helped the ${objectLabel} play so Student could ${goalAction}.`],
    flat: [`At last, Student made the ${objectLabel} bounce again at the ${location}.`, `At last, Student filled the ${objectLabel} with air.`],
    fallen: [`At last, Student stood the ${objectLabel} safely at the ${location}.`, `At last, Student put the ${objectLabel} back in place.`],
    locked: [`At last, the ${objectLabel} swung open with sparkle lights.`, `At last, Student opened the ${objectLabel} with a tiny click.`],
    closed: [`At last, the ${objectLabel} swung open with sparkle lights.`, `At last, Student opened the ${objectLabel} with a tiny click.`],
    onShelf: [`At last, Student brought the ${objectLabel} down to the play mat.`, `At last, the ${objectLabel} rolled safely to the low shelf.`],
    confusing: [`At last, the ${objectLabel} pictures sorted into a tiny map.`, `At last, Student sorted the ${objectLabel} at the ${location}.`],
  }
  return filterGenericFallbackChoiceLabels(uniqueLabels([
    ...base,
    ...(byState[state] || []),
    resolvedStateLine,
    `At last, ${goalLine}.`,
    `At last, Student used the ${objectLabel} so Student could ${goalAction}.`,
    `At last, Student checked the ${objectLabel} at the ${location}.`,
    `At last, Student showed everyone the ${objectLabel} ${verb} ${endState}.`,
    `At last, Student got the ${objectLabel} ready so Student could ${goalAction}.`,
    `At last, Student moved the ${objectLabel} into place at the ${location}.`,
    `At last, Student gave the ${objectLabel} a gentle tap.`,
    `At last, Student helped the ${objectLabel} work for the ${theme} fun.`,
    `At last, Student finished with the ${objectLabel} at the ${location}.`,
    `At last, Student put the ${objectLabel} where it belonged.`,
    `At last, Student smiled when the ${objectLabel} ${verb} ${endState}.`,
  ]), 'climaxAction').slice(0, CHAIN_CHOICE_POOL)
}

function solutionLabelsFor(selectedProblem = {}) {
  const objectLabel = problemObjectLabel(selectedProblem)
  const location = problemLocationLabel(selectedProblem)
  const theme = themeLabel(selectedProblem)
  const goalAction = goalActionLabel(selectedProblem, objectLabel)
  const supportRole = primarySupportRole(selectedProblem)
  const endState = problemEndState(selectedProblem)
  const verb = beVerb(objectLabel)
  const goalLine = goalWithObjectLine('Student', objectLabel, goalAction, location)
  const base = filterGenericFallbackChoiceLabels((selectedProblem.solutionOptions || []).filter((label) => !/\bstory\s+could\s+continue\b|\bcontinue(?:s|d)?\s+(?:the\s+)?story\b|\bfinish(?:ed)?(?:\s+the)?\s+story\b|\bstory\s+continues\b|^(?:next|next step|the next thing)$/i.test(label)), 'solution')
  return filterGenericFallbackChoiceLabels(uniqueLabels([
    ...base,
    `Now Student could ${goalAction}.`,
    `The ${objectLabel} ${verb} ${endState} at the ${location}.`,
    `The ${objectLabel} stayed ${endState} so Student could ${goalAction}.`,
    `${goalLine}.`,
    `The ${theme} friends kept the ${objectLabel} ready at the ${location}.`,
    `Everyone at the ${location} could use the ${objectLabel}.`,
    `The ${supportRole} checked that the ${objectLabel} ${verb} ${endState}.`,
    `The ${location} was ready because the ${objectLabel} ${verb} ${endState}.`,
    `Student brought the ${objectLabel} back to the ${location}.`,
    `The ${objectLabel} made it possible to ${goalAction}.`,
    `The ${objectLabel} helped the ${theme} moment feel happy.`,
    `Student got ${withArticle(`${theme} cheer`)} at the ${location}.`,
  ]), 'solution').slice(0, CHAIN_CHOICE_POOL)
}

function optionFromChainLabel(label, beat, selectedProblem, index = 0) {
  return {
    id: `${selectedProblem.chainId || selectedProblem.authorityContext?.chainId || 'chain'}-${beat}-${index}`,
    label,
    image: beat === 'helper' ? '🤝' : beat === 'solution' ? '✅' : beat === 'climaxAction' ? '🌟' : '🔎',
    beat,
    role: beat,
    chainId: selectedProblem.chainId || selectedProblem.authorityContext?.chainId,
    sourceChainId: selectedProblem.chainId || selectedProblem.authorityContext?.chainId,
    problemObjectKey: selectedProblem.problemObjectKey,
    problemObjectLabel: selectedProblem.problemObjectLabel,
    problemState: selectedProblem.problemState,
    scene: selectedProblem.scene,
    compatibleWith: selectedProblem.compatibleWith,
    tags: selectedProblem.tags || [],
  }
}

export function getChainChoicesForBeat(storyState = {}, beat = '') {
  const selectedProblem = selectedProblemFrom(storyState)
  if (!selectedProblem?.chainId && !selectedProblem?.authorityContext?.chainId) return []
  if (beat === 'helper') return helperLabelsFor(selectedProblem).map((label, index) => optionFromChainLabel(label, beat, selectedProblem, index))
  if (beat === 'attempt') return attemptLabelsFor(selectedProblem).map((label, index) => optionFromChainLabel(label, beat, selectedProblem, index))
  if (beat === 'climaxAction') return climaxLabelsFor(selectedProblem).map((label, index) => optionFromChainLabel(label, beat, selectedProblem, index))
  if (beat === 'solution') return solutionLabelsFor(selectedProblem).map((label, index) => optionFromChainLabel(label, beat, selectedProblem, index))
  return []
}

export function getChoicesForBeat(storyState = {}, beat = '', sourceOptions = []) {
  if (beat === 'theme') return themeChoices
  if (beat === 'problem') {
    return filterValidChoicesForBeat([
      ...buildProblemChoicesForStoryContext(storyState),
      ...buildProblemChoicesFromLegacyOptions(sourceOptions, storyState),
    ], beat, storyState)
  }
  if (['helper', 'attempt', 'climaxAction', 'solution'].includes(beat)) {
    return filterValidChoicesForBeat(getChainChoicesForBeat(storyState, beat), beat, storyState)
  }
  return filterValidChoicesForBeat(sourceOptions, beat, storyState)
}

export { validateChoiceForBeat }
export { filterValidChoicesForBeat }

export function repairChoiceForBeat(choice = {}, storyState = {}, beat = choice.beat) {
  const validation = validateChoiceForBeat(choice, beat, storyState)
  return validation.ok ? choice : null
}

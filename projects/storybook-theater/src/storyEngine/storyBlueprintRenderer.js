import { defaultHelperForTheme, defaultSettingForTheme } from './defaultThemeFrames.js'
import { repairLocation } from './locationRules.js'
import { buildStoryBook, storyBookToStoryLines } from './storyBookComposer.js'
import { validateStoryBook } from './storyBookQualityValidator.js'
import { repairStudentVisibleText } from './storyContextReplacementRules.js'
import { judgeStoryQuality } from './storyQualityJudge.js'

export const STORY_BLUEPRINT_FIELDS = [
  'theme',
  'setting',
  'fun_goal',
  'playful_problem',
  'why_problem_matters',
  'helper_role',
  'child_strategy',
  'visible_change',
  'ending_promise',
  'theme_flavor',
  'card_labels',
  'quality_guardrails',
]

const BAD_SIGN_GOAL = /\b(?:tap|paint|fix|build|pull|move|open|start|decorate|finish|turn|tighten)\s+(?:the\s+)?[a-z0-9 -]*\bsign\b/i
const GENERIC_OUTPUT_VALUE = /\bstory\s+(?:place|helper|prop|part|object|drum|table|spot)\b/i

function requireConcreteField(value = '', field = 'story field') {
  const text = stripArticle(value)
  if (!text || GENERIC_OUTPUT_VALUE.test(text)) {
    throw new Error(`Missing concrete ${field}; refusing to render a generic fallback.`)
  }
  return text
}

export const BLUEPRINT_FIRST_STORY_GENERATION_RULE = `
Blueprint First Story Generation Rule

Do not build the final story by stitching prewritten story fragments together.
The selected cards are not final prose. The selected cards are story ingredients.
First create a Story Blueprint. Then write a fresh original story from the full blueprint.
Then judge the completed story. Then repair the blueprint if the story does not work.

Required Story Blueprint fields:
theme, setting, fun_goal, playful_problem, why_problem_matters, helper_role, child_strategy,
visible_change, ending_promise, theme_flavor, card_labels, quality_guardrails.

Do not render from fragments. Render from meaning.
If the selected pieces do not naturally form a good story, revise the blueprint fields before writing the final story.
`.trim()

export const BLUEPRINT_COHERENCE_JUDGE_PROMPT = `
Agent: Blueprint Coherence Judge

Judge the story before it is written.
Ask whether the goal fits the setting, the problem affects the goal, the helper belongs, the child strategy changes the problem,
the visible change follows from the strategy, the ending follows from the visible change, and the theme matters.
If any answer is no, repair the blueprint before the story is rendered.
`.trim()

export const ORIGINAL_STORY_RENDERER_PROMPT = `
Agent: Original Story Renderer

Receive a Story Blueprint and write a fresh preschool story from the blueprint.
Do not glue together the source text. Do not repeat card labels mechanically.
Use the selected cards as creative direction.
The story must include a real opening, clear fun goal, playful visible problem, fitting helper, one child action,
visible change, and happy ending caused by the child.
`.trim()

const THEME_FLAVOR = {
  space: 'floaty, glowing, bouncy, and bright',
  castle: 'royal, cozy, brave, and silly',
  ocean: 'bubbly, colorful, rhythmic, and friendly',
  farm: 'sunny, muddy, gentle, and busy',
  forest: 'leafy, musical, handmade, and calm',
  fairy: 'sparkly, tiny, soft, and magical',
  magic: 'sparkly, tiny, soft, and magical',
  train: 'tooty, rolling, helpful, and cheerful',
  holiday: 'glowy, gift-bright, cozy, and cheerful',
  christmas: 'glowy, gift-bright, cozy, and cheerful',
  easter: 'hoppy, basket-bright, springy, and sweet',
  halloween: 'pumpkin-bright, silly, safe, and party-like',
  toy: 'soft, bouncy, colorful, and playful',
  music: 'rhythmic, noisy, bright, and cheerful',
  dance: 'swirly, rhythmic, bright, and cheerful',
  sports: 'bouncy, teamwork-filled, bright, and active',
  city: 'busy, friendly, helpful, and bright',
  rescue: 'helpful, safe, bright, and brave',
  classroom: 'cozy, curious, colorful, and kind',
  school: 'cozy, curious, colorful, and kind',
  robot: 'blinky, inventive, friendly, and bright',
  future: 'blinky, inventive, friendly, and bright',
  food: 'yummy, warm, colorful, and sharing-focused',
}

const PLAYFUL_FALLBACKS = {
  dark: 'sleepy lights blinked tiny glow dots',
  dim: 'sleepy lights blinked tiny glow dots',
  quiet: 'the sound came out as tiny bubble taps',
  messy: 'rainbow pieces tumbled into a silly pile',
  spilled: 'rainbow pieces tumbled into a silly pile',
  smudged: 'rainbow smudges wiggled across the spot',
  stuck: 'the {object} wobbled in place',
  blocked: 'sleepy rainbow blocks crowded around the {object}',
  blocking: 'sleepy rainbow blocks crowded around the {object}',
  fallen: 'the {object} tipped into a pillow stack',
  wobbly: 'the {object} wobbled like a jelly tower',
  loose: 'the {object} wiggled like a jelly tower',
  flat: 'the {object} sagged like a sleepy balloon',
  empty: 'the {object} echoed with tiny hollow taps',
  locked: 'the {object} made soft click-click sounds',
  closed: 'the {object} made soft click-click sounds',
  confusing: 'silly puzzle marks danced across the {object}',
  unfinished: 'the {object} stopped halfway with a tiny blank spot',
  tangled: 'curly loops made a silly knot pile',
  broken: 'the {object} blinked in silly wiggle loops',
  torn: 'the {object} opened into flappy paper wings',
  ripped: 'the {object} opened into flappy paper wings',
}

const ACTION_PAST = [
  [/^look\b/i, 'checked'],
  [/^search\b/i, 'checked'],
  [/^find\b/i, 'checked'],
  [/^check\b/i, 'checked'],
  [/^listen\b/i, 'listened to'],
  [/^ask\b/i, 'checked'],
  [/^clear\b/i, 'cleared'],
  [/^move\b/i, 'moved'],
  [/^follow\b/i, 'followed'],
  [/^untangle\b/i, 'untangled'],
  [/^fix\b/i, 'fixed'],
  [/^clean\b/i, 'cleaned'],
  [/^wash\b/i, 'washed'],
  [/^wipe\b/i, 'wiped'],
  [/^sweep\b/i, 'swept by'],
  [/^tidy\b/i, 'tidied'],
  [/^repair\b/i, 'repaired'],
  [/^build\b/i, 'built beside'],
  [/^open\b/i, 'opened'],
  [/^bring\b/i, 'brought'],
  [/^carry\b/i, 'carried'],
  [/^deliver\b/i, 'delivered'],
  [/^add\b/i, 'added sparkle to'],
  [/^place\b/i, 'placed'],
  [/^make\b/i, 'made'],
  [/^finish\b/i, 'finished'],
  [/^start\b/i, 'started'],
  [/^grow\b/i, 'grew'],
  [/^ride\b/i, 'rode by'],
  [/^fly\b/i, 'flew by'],
  [/^play\b/i, 'played beside'],
  [/^help\b/i, 'helped'],
  [/^try\b/i, 'tried a tiny tap on'],
  [/^use\b/i, 'used'],
  [/^test\b/i, 'tested'],
  [/^point\b/i, 'pointed to'],
  [/^shine\b/i, 'shined light on'],
  [/^light\b/i, 'lit'],
  [/^turn\b/i, 'turned'],
  [/^protect\b/i, 'protected'],
  [/^share\b/i, 'shared'],
  [/^feed\b/i, 'fed'],
  [/^water\b/i, 'watered'],
  [/^fill\b/i, 'filled'],
  [/^lift\b/i, 'lifted'],
  [/^press\b/i, 'pressed'],
  [/^hold\b/i, 'held'],
  [/^steady\b/i, 'steadied'],
  [/^free\b/i, 'freed'],
  [/^pump\b/i, 'pumped'],
  [/^wake\b/i, 'woke'],
  [/^match\b/i, 'matched'],
  [/^tap\b/i, 'tapped'],
  [/^clap\b/i, 'clapped near'],
  [/^sing\b/i, 'sang to'],
  [/^paint\b/i, 'painted beside'],
  [/^roll\b/i, 'rolled'],
  [/^wave\b/i, 'waved near'],
  [/^stir\b/i, 'stirred'],
  [/^sort\b/i, 'sorted'],
  [/^stack\b/i, 'stacked'],
  [/^guide\b/i, 'guided'],
  [/^pull\b/i, 'pulled'],
  [/^push\b/i, 'pushed'],
  [/^wiggle\b/i, 'wiggled'],
  [/^loosen\b/i, 'loosened'],
  [/^stand\b/i, 'stood up'],
  [/^mark\b/i, 'marked'],
  [/^tighten\b/i, 'tightened'],
  [/^patch\b/i, 'patched'],
  [/^brighten\b/i, 'brightened'],
  [/^glow\b/i, 'lit'],
  [/^smooth\b/i, 'smoothed'],
  [/^slide\b/i, 'slid'],
  [/^straighten\b/i, 'straightened'],
  [/^tie\b/i, 'tied'],
  [/^shake\b/i, 'shook'],
  [/^scoop\b/i, 'scooped'],
  [/^line\b/i, 'lined up'],
  [/^lay\b/i, 'laid'],
  [/^pat\b/i, 'patted'],
  [/^sprinkle\b/i, 'sprinkled'],
  [/^pour\b/i, 'poured'],
]

function clean(value = '') {
  return String(value || '').replace(/\s+/g, ' ').trim()
}

function stripArticle(value = '') {
  return clean(value).replace(/^(?:the|a|an)\s+/i, '')
}

function lower(value = '') {
  return clean(value).toLowerCase()
}

function titleCase(value = '') {
  return clean(value)
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/[-_]+/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase())
}

function withArticle(value = '') {
  const text = stripArticle(value)
  if (!text) return ''
  return /^[aeiou]/i.test(text) ? `an ${text}` : `a ${text}`
}

function escapeRegExp(value = '') {
  return String(value || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function textMentions(value = '', phrase = '') {
  const haystack = lower(value).replace(/[^a-z0-9]+/g, ' ')
  const needle = lower(phrase).replace(/[^a-z0-9]+/g, ' ')
  if (!needle) return false
  if (haystack.includes(needle)) return true
  const ignored = new Set(['a', 'an', 'the', 'in', 'on', 'at', 'by', 'with', 'for', 'to', 'of'])
  const haystackTokens = haystack.split(/\s+/).filter(Boolean)
  const needleTokens = needle.split(/\s+/).filter((token) => token && !ignored.has(token))
  if (!needleTokens.length) return false
  let cursor = 0
  return needleTokens.every((token) => {
    const foundAt = haystackTokens.findIndex((candidate, index) => index >= cursor && candidate === token)
    if (foundAt < 0) return false
    cursor = foundAt + 1
    return true
  })
}

function singularStateVerb(label = '') {
  const object = stripArticle(label)
  if (/\b(?:children|people|friends|animals|supplies|stars|lights|blocks|bears|ducks|eggs|gifts|cards|cookies)\b$/i.test(object)) return 'were'
  if (/\b(?:bus|class|dress|glass|grass|mess|pass)\b$/i.test(object)) return 'was'
  if (/\S+s\b/i.test(object)) return 'were'
  return 'was'
}

function soundVisibleChange(objectLabel = '') {
  const object = requireConcreteField(objectLabel, 'problem object')
  if (/\b(?:bell|whistle|horn|chime)\b/i.test(object)) return `the ${object} rang clearly and stayed ready`
  if (/\b(?:drum|guitar|piano|instrument|speaker|microphone|radio|song|music)\b/i.test(object)) return `the ${object} played clearly and stayed ready`
  return `the ${object} made a clear sound and stayed ready`
}

function solvedStateWord(state = '', explicitStateEnd = '') {
  const text = lower(`${state} ${explicitStateEnd}`)
  if (/\b(?:bright|lit|glow|glowed|dim|dark|sleepy)\b/.test(text)) return 'bright'
  if (/\b(?:loud|sing|singing|sound|music|quiet|silent)\b/.test(text)) return 'ready'
  if (/\b(?:free|loose|moved|stuck|blocked|blocking|floating|flying)\b/.test(text)) return 'free'
  if (/\b(?:open|clear|closed|locked|guarded)\b/.test(text)) return 'open'
  if (/\b(?:steady|stood|standing|safe|fallen|wobbly|loose)\b/.test(text)) return 'steady'
  if (/\b(?:full|filled|bouncy|flat|empty)\b/.test(text)) return 'full'
  if (/\b(?:clean|tidy|neat|messy|spilled|smudged|dirty)\b/.test(text)) return 'clean'
  if (/\b(?:sorted|matched|confusing)\b/.test(text)) return 'sorted'
  if (/\b(?:finished|complete|done|unfinished)\b/.test(text)) return 'finished'
  if (/\b(?:fixed|working|worked|broken|bent|torn|ripped|patched|whole)\b/.test(text)) return 'fixed'
  if (/\b(?:waiting|needinghelp|farfrombase)\b/.test(text)) return 'safe'
  return 'ready'
}

function themeName(identity = {}) {
  return titleCase(identity.subThemeId || identity.themeId || identity.themeFamily || 'Story')
    .replace(/\bGeneric\b/g, '')
    .trim() || 'Story'
}

function themeFlavor(identity = {}) {
  const keys = [identity.subThemeId, identity.themeId, identity.themeFamily].map((key) => lower(key))
  return keys.map((key) => THEME_FLAVOR[key]).find(Boolean) || 'colorful, friendly, safe, and playful'
}

function settingPhrase(setting = '') {
  const text = requireConcreteField(setting, 'setting')
  if (/\b(?:sky|clouds?|sun|rain|snow)\b/i.test(text)) return `under the ${text}`
  if (/^(?:home|school|camp|practice)$/i.test(text)) return `at ${text}`
  return `at the ${text}`
}

function stripSentenceEnd(value = '') {
  return clean(value).replace(/[.!?]+$/g, '')
}

function firstSentence(value = '') {
  return stripSentenceEnd(clean(value).split(/(?<=[.!?])\s+/)[0] || value)
}

function removeStoryGlue(value = '', studentName = 'Student') {
  const name = escapeRegExp(studentName)
  return stripSentenceEnd(value)
    .replace(/^then\s+/i, '')
    .replace(new RegExp(`\\s*[.,]?\\s*(?:Student|${name}) needed the .+? to .+$`, 'i'), '')
    .replace(new RegExp(`\\s*[.,]?\\s*(?:Student|${name}) could not .+? yet$`, 'i'), '')
    .replace(/\s*,?\s*so the .+? had to wait$/i, '')
    .trim()
}

function problemFallback(problem = {}, objectLabel = '') {
  const object = requireConcreteField(objectLabel || problem.objectLabel, 'problem object')
  const state = lower(problem.state)
  const base = Object.entries(PLAYFUL_FALLBACKS).find(([key]) => state.includes(key))?.[1] || 'the {object} wiggled in a silly way'
  return base.replace(/\{object\}/g, object)
}

function hasPlayfulDetail(value = '') {
  return /\b(teddy|bear|duck|wagon|bump|boop|wiggle|wobbly|bouncy|bubble|sparkle|glow|rainbow|sleepy|snuggle|cozy|giggle|swirl|float|parade|drum|song|tower|pillow|blanket|toy|block|cupcake|star|moon|leaf|flower|balloon|puppet|robot|rocket|dolphin|shell|mushroom|garden|paint|flag|bell|train|cake|cookie|silly|candy|basket|egg|pumpkin|lantern|gift|ribbon)\b/i.test(value)
}

function playfulProblem(problem = {}, objectLabel = '', studentName = 'Student') {
  let text = removeStoryGlue(firstSentence(problem.sentence || ''), studentName)
  if (!text || /\b(?:object|thing|item|path|way|problem|part|stuff|something)\b/i.test(text) || !textMentions(text, objectLabel)) {
    text = problemFallback(problem, objectLabel)
  }
  return text.replace(/^the\b/i, 'the')
}

function whyProblemMatters(goal = '', problem = {}, objectLabel = '', studentName = 'Student') {
  const object = requireConcreteField(objectLabel || problem.objectLabel, 'problem object')
  const result = solvedStateWord(problem.state, problem.stateEnd)
  const stake = removeStoryGlue(problem.stake || '', studentName)
  if (stake && !/\b(?:path|way|object|thing|item)\b/i.test(stake)) return stake
  if (textMentions(goal, object)) return `The ${object} needed to be ${result} before ${studentName} could ${goal}`
  return `${studentName} could not ${goal} until the ${object} was ${result}`
}

function helperSkill(state = '', objectLabel = '', theme = '') {
  const object = requireConcreteField(objectLabel, 'problem object')
  const text = lower(`${state} ${theme}`)
  if (/\b(?:dim|dark|bright|light|glow)\b/.test(text)) return `where the glow spot sits on the ${object}`
  if (/\b(?:quiet|sound|music|bell|song)\b/.test(text)) return `how to help the ${object} make a clear sound`
  if (/\b(?:messy|spilled|clean|tidy|sort)\b/.test(text)) return `how to make a neat rainbow space for the ${object}`
  if (/\b(?:stuck|blocked|free|floating|flying|tangled)\b/.test(text)) return `how gentle moves can free the ${object}`
  if (/\b(?:wobbly|fallen|steady|safe)\b/.test(text)) return `where the steady spot belongs on the ${object}`
  if (/\b(?:flat|empty|full|fill|pump)\b/.test(text)) return `how to fill the ${object} safely`
  if (/\b(?:locked|closed|open)\b/.test(text)) return `where the click-click spot opens the ${object}`
  if (/\b(?:confusing|sorted|matched)\b/.test(text)) return `how matching pictures help the ${object}`
  return `one small way to help the ${object}`
}

function helperRole(plan = {}, blueprint = {}) {
  const helper = requireConcreteField(plan.helper?.label || defaultHelperForTheme(plan.themeIdentity || {}), 'helper')
  return `${withArticle(helper)} who knows ${helperSkill(plan.problem?.state, blueprint.problem_object, blueprint.theme)}`
}

function stateActionFallback(state = '', objectLabel = '') {
  const object = requireConcreteField(objectLabel, 'problem object')
  const text = lower(state)
  if (/\b(?:dim|dark)\b/.test(text)) return `lit the ${object}`
  if (/\bquiet\b/.test(text)) return `rang the ${object}`
  if (/\b(?:messy|spilled|smudged)\b/.test(text)) return `cleaned the ${object}`
  if (/\btangled\b/.test(text)) return `smoothed the ${object}`
  if (/\b(?:stuck|blocked|blocking|floating|flying)\b/.test(text)) return `freed the ${object}`
  if (/\b(?:fallen|wobbly|loose)\b/.test(text)) return `steadied the ${object}`
  if (/\b(?:flat|empty)\b/.test(text)) return `filled the ${object}`
  if (/\b(?:locked|closed|guarded)\b/.test(text)) return `opened the ${object}`
  if (/\bconfusing\b/.test(text)) return `sorted the ${object}`
  if (/\bunfinished\b/.test(text)) return `finished the ${object}`
  if (/\b(?:broken|torn|ripped|bent)\b/.test(text)) return `fixed the ${object}`
  return `helped the ${object}`
}

function actionWorksForState(state = '', label = '') {
  const stateText = lower(state)
  const text = lower(label)
  if (/\b(?:dim|dark)\b/.test(stateText)) return /\b(?:tap|press|turn|shine|light|glow|bright|wave|hang)\b/.test(text)
  if (/\bquiet\b/.test(stateText)) return /\b(?:ring|tap|press|turn|clap|sing|play|shake|listen|bell|sound|song)\b/.test(text)
  if (/\b(?:messy|spilled|smudged)\b/.test(stateText)) return /\b(?:clean|wipe|wash|sweep|sort|stack|scoop|slide|tidy|line|pick)\b/.test(text)
  if (/\btangled\b/.test(stateText)) return /\b(?:smooth|untangle|tie|roll|wave|loosen|lay|slide)\b/.test(text)
  if (/\b(?:fallen|wobbly|loose)\b/.test(stateText)) return /\b(?:steady|hold|lift|stand|stack|tie|straighten|set|place|pat)\b/.test(text)
  if (/\b(?:flat|empty)\b/.test(stateText)) return /\b(?:fill|pump|scoop|pour|stack|add)\b/.test(text)
  if (/\b(?:locked|closed|guarded)\b/.test(stateText)) return /\b(?:tap|press|open|turn|pull|slide|knock)\b/.test(text)
  if (/\bconfusing\b/.test(stateText)) return /\b(?:sort|match|trace|mark|read|line|paint)\b/.test(text)
  if (/\bunfinished\b/.test(stateText)) return /\b(?:finish|build|paint|draw|add|place|stack)\b/.test(text)
  return true
}

function strategyAction(label = '', state = '', objectLabel = '') {
  const object = requireConcreteField(objectLabel, 'problem object')
  const text = stripSentenceEnd(repairStudentVisibleText(label || '')).replace(/^(?:Student|the child|they|we|you)\s+/i, '')
  const lowerText = lower(text)
  if (!actionWorksForState(state, text)) return stateActionFallback(state, object)
  if (/\bbubble wind\b/.test(lowerText)) return `blew bubble wind toward the ${object}`
  if (/\bwagon\b/.test(lowerText)) return `rolled a little wagon by the ${object}`
  if (/\bbridge\b/.test(lowerText)) return `built a tiny bridge by the ${object}`
  if (/\bflag\b/.test(lowerText) && !textMentions(lowerText, object)) return `waved a bright flag near the ${object}`
  const found = ACTION_PAST.find(([pattern]) => pattern.test(text))
  if (!found) return stateActionFallback(state, object)
  let action = text.replace(found[0], found[1])
  if (!textMentions(action, object)) action = `${action} the ${object}`
  return clean(action)
}

function visibleChangeFor(problem = {}, objectLabel = '', explicit = '') {
  const object = requireConcreteField(objectLabel || problem.objectLabel, 'problem object')
  const result = solvedStateWord(problem.state, problem.stateEnd)
  const state = lower(problem.state)
  if (explicit && textMentions(explicit, object) && /\b(?:sang|sings|singing)\b/i.test(explicit)) return soundVisibleChange(object)
  if (explicit && textMentions(explicit, object) && !/\b(?:Student|the child|fixed|problem|thing|object)\b/i.test(explicit) && !/\b(?:built|build|lifted|lift|tapped|tap|pressed|press|moved|move|opened|open|painted|paint|rolled|roll|waved|wave|pulled|pull|pushed|push)\b/i.test(explicit)) {
    return stripSentenceEnd(explicit).replace(/^At last,\s*/i, '')
  }
  if (/\b(?:dim|dark)\b/.test(state)) return `the ${object} glowed bright and ready`
  if (/\bquiet\b/.test(state)) return soundVisibleChange(object)
  if (/\btangled\b/.test(state)) return `the ${object} slid loose and ready`
  if (/\b(?:messy|spilled|smudged)\b/.test(state)) return `the ${object} looked clean and ready`
  if (/\b(?:stuck|blocked|blocking|floating|flying)\b/.test(state)) return `the ${object} moved free and ready`
  if (/\b(?:fallen|wobbly|loose)\b/.test(state)) return `the ${object} stood steady and ready`
  if (/\b(?:flat|empty)\b/.test(state)) return `the ${object} grew full and ready`
  if (/\b(?:locked|closed|guarded)\b/.test(state)) return `the ${object} opened wide and ready`
  if (/\bconfusing\b/.test(state)) return `the ${object} sorted into a clear picture`
  if (/\bunfinished\b/.test(state)) return `the ${object} looked finished and ready`
  if (/\b(?:broken|torn|ripped|bent)\b/.test(state)) return `the ${object} looked fixed and ready`
  return `the ${object} was ${result} and ready`
}

function endingPromise(goal = '', problem = {}, objectLabel = '', studentName = 'Student') {
  const object = requireConcreteField(objectLabel || problem.objectLabel, 'problem object')
  const result = solvedStateWord(problem.state, problem.stateEnd)
  return `${studentName} could ${goal} because the ${object} ${singularStateVerb(object)} ${result}`
}

function cardLabelsFromPlan(plan = {}) {
  return {
    setting: clean(plan.setting?.label || ''),
    goal: clean(plan.goal?.actionLabel || plan.goal?.action || ''),
    problem: clean(plan.problem?.label || plan.problem?.objectLabel || ''),
    helper: clean(plan.helper?.label || ''),
    strategy: clean(plan.attempt?.label || plan.attempt?.actionLabel || ''),
    ending: clean(plan.ending?.label || plan.ending?.feeling || ''),
  }
}

export function buildStoryBlueprint(storyPlan = {}, options = {}) {
  const studentName = options.studentName || storyPlan.meta?.studentName || 'Student'
  if (storyPlan.storyBlueprint?.source === 'story-pod-engine') {
    return repairStoryBlueprint({
      ...storyPlan.storyBlueprint,
      student_name: studentName,
      theme_identity: storyPlan.storyBlueprint.theme_identity || storyPlan.themeIdentity || {},
      story_variant: storyPlan.storyBlueprint.story_variant || storyPlan.meta?.storyTextVariant || {},
    })
  }
  const identity = storyPlan.themeIdentity || {}
  const setting = requireConcreteField(storyPlan.setting?.label || defaultSettingForTheme(identity), 'setting')
  const goal = stripSentenceEnd(storyPlan.goal?.actionLabel || storyPlan.goal?.action || 'start the fun')
  const objectLabel = requireConcreteField(storyPlan.problem?.objectLabel || storyPlan.scene?.propLabel, 'problem object')
  const problem = {
    ...storyPlan.problem,
    stateEnd: storyPlan.climax?.stateEnd || storyPlan.scene?.stateEnd || '',
  }
  const blueprint = {
    version: 1,
    renderer: 'blueprint-original-story-renderer',
    student_name: studentName,
    theme: themeName(identity),
    theme_identity: identity,
    setting,
    setting_phrase: settingPhrase(setting),
    hero_role: stripArticle(storyPlan.hero?.label || `${themeName(identity)} hero`),
    problem_object: objectLabel,
    problem_state: clean(storyPlan.problem?.state || storyPlan.scene?.stateStart || ''),
    solved_state: solvedStateWord(storyPlan.problem?.state, storyPlan.climax?.stateEnd || storyPlan.scene?.stateEnd),
    fun_goal: goal,
    playful_problem: playfulProblem(problem, objectLabel, studentName),
    why_problem_matters: whyProblemMatters(goal, problem, objectLabel, studentName),
    helper_role: '',
    child_strategy: clean(storyPlan.attempt?.label || storyPlan.attempt?.actionLabel || stateActionFallback(storyPlan.problem?.state, objectLabel)),
    child_strategy_action: strategyAction(storyPlan.attempt?.label || storyPlan.attempt?.actionLabel, storyPlan.problem?.state, objectLabel),
    visible_change: visibleChangeFor(problem, objectLabel, storyPlan.climax?.sentence || ''),
    ending_promise: endingPromise(goal, problem, objectLabel, studentName),
    theme_flavor: themeFlavor(identity),
    story_variant: storyPlan.meta?.storyTextVariant || {},
    card_labels: cardLabelsFromPlan(storyPlan),
    quality_guardrails: [
      'no-missing-item-story',
      'no-clue-card-story',
      'no-search-errand',
      'child-action-causes-change',
      'no-empty-feeling-ending',
      'no-random-object-solution',
    ],
    tone: 'warm, playful, safe, preschool clear, and charming',
  }
  blueprint.helper_role = helperRole(storyPlan, blueprint)
  return repairStoryBlueprint(blueprint)
}

export function judgeStoryBlueprintCoherence(blueprint = {}) {
  const issues = []
  const goal = clean(blueprint.fun_goal)
  const problem = clean(blueprint.playful_problem)
  const strategy = clean(blueprint.child_strategy_action)
  const visible = clean(blueprint.visible_change)
  const ending = clean(blueprint.ending_promise)
  const object = clean(blueprint.problem_object)
  if (!goal || /\b(?:path|way|need|get somewhere|fix it|help)\b/i.test(goal) || BAD_SIGN_GOAL.test(goal)) issues.push({ field: 'fun_goal', reason: 'Goal is too errand-like or vague.' })
  if (!problem || !textMentions(problem, object) || /\b(?:path was blocked|object|thing|problem)\b/i.test(problem)) issues.push({ field: 'playful_problem', reason: 'Problem is vague or does not name a visible blocker.' })
  if (!clean(blueprint.why_problem_matters) || !/\b(?:could not|needed|before|until)\b/i.test(blueprint.why_problem_matters)) issues.push({ field: 'why_problem_matters', reason: 'Blueprint does not explain why the problem blocks the goal.' })
  if (!clean(blueprint.helper_role) || !textMentions(blueprint.helper_role, object)) issues.push({ field: 'helper_role', reason: 'Helper does not connect to the problem object.' })
  if (!strategy || !textMentions(strategy, object)) issues.push({ field: 'child_strategy', reason: 'Child strategy does not act on the problem object.' })
  if (!visible || !textMentions(visible, object) || !textMentions(visible, blueprint.solved_state)) issues.push({ field: 'visible_change', reason: 'Visible change does not show the solved state.' })
  if (!ending || !textMentions(ending, goal) || !textMentions(ending, object) || !textMentions(ending, blueprint.solved_state)) issues.push({ field: 'ending_promise', reason: 'Ending does not follow from the visible change.' })
  return { ok: issues.length === 0, issues }
}

export function repairStoryBlueprint(blueprint = {}, qualityResult = null) {
  const repaired = { ...blueprint }
  const preservePodMeaning = repaired.source === 'story-pod-engine'
  const object = requireConcreteField(repaired.problem_object, 'problem object')
  const problem = {
    objectLabel: object,
    state: repaired.problem_state,
    stateEnd: repaired.solved_state,
    sentence: repaired.playful_problem,
  }
  if (!repaired.fun_goal || /\b(?:path|way|need|get somewhere|fix it|help)\b/i.test(repaired.fun_goal) || BAD_SIGN_GOAL.test(repaired.fun_goal)) {
    repaired.fun_goal = `finish the ${lower(repaired.theme || 'story')} adventure with the ${object}`
  }
  if (!repaired.playful_problem || !textMentions(repaired.playful_problem, object) || /\b(?:path was blocked|object|thing|problem)\b/i.test(repaired.playful_problem)) {
    repaired.playful_problem = problemFallback(problem, object)
  }
  if (!repaired.why_problem_matters || !/\b(?:could not|needed|before|until)\b/i.test(repaired.why_problem_matters)) {
    repaired.why_problem_matters = whyProblemMatters(repaired.fun_goal, problem, object, repaired.student_name)
  }
  repaired.child_strategy_action = preservePodMeaning && repaired.child_strategy_action
    ? repaired.child_strategy_action
    : strategyAction(repaired.child_strategy || repaired.child_strategy_action, repaired.problem_state, object)
  repaired.visible_change = preservePodMeaning && repaired.visible_change
    ? repaired.visible_change
    : visibleChangeFor(problem, object, repaired.visible_change)
  repaired.ending_promise = preservePodMeaning && repaired.ending_promise
    ? repaired.ending_promise
    : endingPromise(repaired.fun_goal, problem, object, repaired.student_name)
  repaired.helper_role = repaired.helper_role && textMentions(repaired.helper_role, object)
    ? repaired.helper_role
    : `${withArticle(defaultHelperForTheme(repaired.theme_identity || {}))} who knows ${helperSkill(repaired.problem_state, object, repaired.theme)}`
  repaired.blueprint_quality = {
    coherence: judgeStoryBlueprintCoherence(repaired),
    repairedBecause: qualityResult?.hardFails?.map((fail) => fail.rule) || [],
  }
  return repaired
}

export function renderOriginalStoryFromBlueprint(blueprint = {}, storyPlan = {}) {
  const storyBook = buildStoryBook(blueprint, {
    storyPlan,
    seed: storyPlan.meta?.storyBookSeed || storyPlan.meta?.storySeed || blueprint.story_variant?.seed,
  })
  return storyBookToStoryLines(storyBook, storyPlan, blueprint)
}

export function buildBlueprintStoryFromPlan(name = 'Student', storyPlan = {}) {
  const studentName = name || storyPlan.meta?.studentName || 'Student'
  const fallbackLocation = repairLocation('', {
    themeIdentity: storyPlan.themeIdentity,
    problemObjectKey: storyPlan.problem?.objectKey || 'brightButton',
    problemState: storyPlan.problem?.state || 'stuck',
    goalObjectKey: storyPlan.goal?.objectKey,
  })
  let blueprint = buildStoryBlueprint({
    ...storyPlan,
    meta: { ...storyPlan.meta, studentName },
    setting: {
      ...storyPlan.setting,
      label: storyPlan.setting?.label || fallbackLocation,
    },
  }, { studentName })
  let story = renderOriginalStoryFromBlueprint(blueprint, storyPlan)
  let bookQuality = validateStoryBook(story.storyBook, { studentName })
  const firstJudge = judgeStoryQuality(story, {
    studentName,
    goalAction: blueprint.fun_goal,
    problemObjectLabel: blueprint.problem_object,
  })
  if (!firstJudge.pass || !bookQuality.pass) {
    const firstBookQuality = bookQuality
    blueprint = repairStoryBlueprint(blueprint, firstJudge)
    story = renderOriginalStoryFromBlueprint(blueprint, storyPlan)
    bookQuality = validateStoryBook(story.storyBook, { studentName })
    const secondJudge = judgeStoryQuality(story, {
      studentName,
      goalAction: blueprint.fun_goal,
      problemObjectLabel: blueprint.problem_object,
    })
    story.storyBlueprintRepair = {
      firstJudge,
      secondJudge,
      firstBookQuality,
      secondBookQuality: bookQuality,
    }
  }
  story.storyBlueprint = blueprint
  story.storyBook = story.storyBook || buildStoryBook(blueprint, { storyPlan, seed: storyPlan.meta?.storyBookSeed })
  return story
}

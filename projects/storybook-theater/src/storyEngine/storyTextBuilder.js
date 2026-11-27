import { isLivingEntity } from './entityTypeRules.js'
import { repairLocation } from './locationRules.js'
import { defaultSettingForTheme } from './defaultThemeFrames.js'
import { repairStudentVisibleText } from './storyContextReplacementRules.js'
import { buildBlueprintStoryFromPlan } from './storyBlueprintRenderer.js'

function clean(value = '') {
  return String(value || '').replace(/\s+/g, ' ').trim()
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

function normalizeActionCasing(value = '') {
  return clean(value)
    .replace(/\b(could|to|before|after)\s+([A-Z][A-Za-z]+(?:\s+[A-Z][A-Za-z]+)+)/g, (_, lead, phrase) => `${lead} ${phrase.toLowerCase()}`)
    .replace(/^([A-Z][A-Za-z]+(?:\s+[A-Z][A-Za-z]+)+)$/g, (phrase) => phrase.toLowerCase())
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
  const setting = stripArticle(settingLabel || 'community center')
  const theme = themeAdventurePhrase(identity)
  const adventure = theme ? ` for the ${theme} adventure` : ''
  if (/\b(?:sky|clouds?|sun|rain|snow)\b/i.test(setting)) return `${studentName} is under the ${setting}${adventure}.`
  if (/^(?:home|school|camp|practice)$/i.test(setting)) return `${studentName} is at ${setting}${adventure}.`
  return `${studentName} is at the ${setting}${adventure}.`
}

function openingSettingPhrase(settingLabel = '') {
  const setting = stripArticle(settingLabel || '')
  if (!setting) return ''
  if (/\b(?:sky|clouds?|sun|rain|snow)\b/i.test(setting)) return ` under the ${setting}`
  if (/^(?:home|school|camp|practice)$/i.test(setting)) return ` at ${setting}`
  return ` at the ${setting}`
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

function storyActionPhrase(value = '', studentName = 'Student', fallback = 'finish the fun') {
  return normalizeActionCasing(repairStudentVisibleText(value || fallback))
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

function pastAttemptPhrase(label = '') {
  const text = normalizeActionCasing(clean(repairStudentVisibleText(label || 'tap the story drum')))
    .replace(/^(?:Student|the child|they|we|you)\s+/i, '')
  if (/^make the (.+?) bright\b/i.test(text)) return text.replace(/^make the (.+?) bright\b/i, 'lit the $1')
  if (/^make the (.+?) loud enough\b/i.test(text)) return text.replace(/^make the (.+?) loud enough\b/i, 'turned up the $1')
  if (/^make the (.+?) ready\b/i.test(text)) return text.replace(/^make the (.+?) ready\b/i, 'got the $1 ready')
  const replacements = [
    [/^look\b/i, 'tapped'],
    [/^search\b/i, 'tapped'],
    [/^find\b/i, 'tapped'],
    [/^check\b/i, 'checked'],
    [/^listen\b/i, 'listened'],
    [/^ask\b/i, 'asked'],
    [/^clear\b/i, 'cleared'],
    [/^move\b/i, 'moved'],
    [/^follow\b/i, 'followed'],
    [/^untangle\b/i, 'untangled'],
    [/^fix\b/i, 'fixed'],
    [/^clean\b/i, 'cleaned'],
    [/^wash\b/i, 'washed'],
    [/^wipe\b/i, 'wiped'],
    [/^sweep\b/i, 'swept'],
    [/^tidy\b/i, 'tidied'],
    [/^repair\b/i, 'repaired'],
    [/^build\b/i, 'built'],
    [/^open\b/i, 'opened'],
    [/^bring\b/i, 'brought'],
    [/^carry\b/i, 'carried'],
    [/^deliver\b/i, 'delivered'],
    [/^add\b/i, 'added'],
    [/^place\b/i, 'placed'],
    [/^slide\b/i, 'slid'],
    [/^straighten\b/i, 'straightened'],
    [/^tie\b/i, 'tied'],
    [/^shake\b/i, 'shook'],
    [/^scoop\b/i, 'scooped'],
    [/^line\b/i, 'lined'],
    [/^lay\b/i, 'laid'],
    [/^pat\b/i, 'patted'],
    [/^make\b/i, 'made'],
    [/^finish\b/i, 'finished'],
    [/^start\b/i, 'started'],
    [/^grow\b/i, 'grew'],
    [/^ride\b/i, 'rode'],
    [/^fly\b/i, 'flew'],
    [/^win\b/i, 'won'],
    [/^play\b/i, 'played'],
    [/^help\b/i, 'helped'],
    [/^save\b/i, 'saved'],
    [/^rescue\b/i, 'rescued'],
    [/^try\b/i, 'tried'],
    [/^use\b/i, 'used'],
    [/^test\b/i, 'tested'],
    [/^point\b/i, 'pointed'],
    [/^shine\b/i, 'shined'],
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
    [/^clap\b/i, 'clapped'],
    [/^sing\b/i, 'sang'],
    [/^paint\b/i, 'painted'],
    [/^roll\b/i, 'rolled'],
    [/^wave\b/i, 'waved'],
    [/^stir\b/i, 'stirred'],
    [/^sort\b/i, 'sorted'],
    [/^stack\b/i, 'stacked'],
    [/^guide\b/i, 'guided'],
    [/^pull\b/i, 'pulled'],
    [/^push\b/i, 'pushed'],
    [/^wiggle\b/i, 'wiggled'],
    [/^loosen\b/i, 'loosened'],
    [/^stand\b/i, 'stood'],
    [/^mark\b/i, 'marked'],
    [/^tighten\b/i, 'tightened'],
    [/^patch\b/i, 'patched'],
    [/^brighten\b/i, 'brightened'],
    [/^glow\b/i, 'lit'],
    [/^smooth\b/i, 'smoothed'],
    [/^decode\b/i, 'tapped'],
    [/^map\b/i, 'painted'],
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
  let explicitStake = clean(context.stake || context.storyPlan?.problem?.stake || '')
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
    if (/\b(?:waiting)\b/.test(stateText)) return 'safe'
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
  return withProblemObject(`${repaired.replace(/\bStudent\b/g, studentName)}.`)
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
    themeIdentity: storyPlan.themeIdentity || {},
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
  const climaxLine = childCausedClimaxSentence(storyPlan.climax?.sentence, studentName, storyPlan)
  const solutionLine = preschoolSolutionSentence(storyPlan.solution?.sentence, {
    storyPlan,
    studentName,
    goalAction,
  })
  const endingLine = endingPayoffSentence(storyPlan, studentName, goalAction)
  return [
    { text: introSentence(studentName, storyPlan), image: null, beat: 'intro' },
    { text: `${studentName} is ${withArticle(preschoolHeroLabel(storyPlan.hero?.label || 'story helper'))}${heroVariantDetail(storyPlan)}.`, image: null, beat: 'hero' },
    { text: settingSentence(studentName, storyPlan.setting?.label || defaultSettingForTheme(storyPlan.themeIdentity), storyPlan.themeIdentity), image: null, beat: 'setting' },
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

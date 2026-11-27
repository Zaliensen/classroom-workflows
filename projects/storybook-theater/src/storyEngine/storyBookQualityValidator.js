import { getAuthorRulesForBlueprint, validatePageRhythm } from './authorRules/authorRuleEngine.js'
import { validateChoiceRespect } from './storyAuthorHardRules.js'
import { judgeStoryQuality } from './storyQualityJudge.js'
import { validateStoryVoice } from './storyVoiceValidator.js'

const REQUIRED_ROLES = [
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
]

const BANNED_BOOK_TEXT = /\b(?:missing key|clue card|lost path|search everywhere|path was blocked|needed the path|object|thing|the item was found|trail guide|bright sign|sparkle sign|helper sign|story sign|world sign|land sign|theme sign|open land gate|land gate|token parade|arcade ribbon|dino bell|lava parade|music parade|page flowers|book flowers|page books|sort picture pages)\b/i
const WORKSHEET_TEXT = /\b(?:task|worksheet|good job|look around|try again|fixed it|solved it|the solution was|the choice was|had to fix|helped fix)\b/i
const CHILD_ACTION = /\b(?:tap|taps|tapped|press|presses|pressed|paint|paints|painted|plant|plants|planted|mark|marks|marked|add|adds|added|build|builds|built|brush|brushes|brushed|push|pushes|pushed|pull|pulls|pulled|carry|carries|carried|walk|walks|walked|wrap|wraps|wrapped|put|puts|placed|roll|rolls|rolled|wave|waves|waved|hold|holds|held|blow|blows|blew|blink|blinks|blinked|sing|sings|sang|play|plays|played|clap|claps|clapped|hum|hums|hummed|ring|rings|rang|load|loads|loaded|sweep|sweeps|swept|sort|sorts|sorted|stack|stacks|stacked|match|matches|matched|scoop|scoops|scooped|scoot|scoots|scooted|set|sets|gave|give|gives|show|shows|showed|point|points|pointed|tuck|tucks|tucked|move|moves|moved|guide|guides|guided|make|makes|made|do|does|did|use|uses|used|counted|counts|slid|slides|slide|caught|catches|catch|pat|pats|patted|place|places|placed|lay|lays|laid|line|lines|lined|drip|drips|dripped|trace|traces|traced|draw|draws|drew|dab|dabs|dabbed|spread|spreads|tie|ties|tied|lift|lifts|lifted|pop|pops|popped|stamp|stamps|stamped|rinse|rinses|rinsed|clip|clips|clipped|comb|combs|combed|stir|stirs|stirred|split|splits|split|wipe|wipes|wiped|fold|folds|folded|pour|pours|poured|wiggle|wiggles|wiggled|step|steps|stepped|turn|turns|turned|shake|shakes|shook)\b/i
const DASH_TEXT = /[-\u2010-\u2015]/

function clean(value = '') {
  return String(value || '').replace(/\s+/g, ' ').trim()
}

function normalize(value = '') {
  return clean(value).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
}

function sentenceCount(value = '') {
  const text = clean(value)
  if (!text) return 0
  const sentences = text.split(/[.!?]+/).map(clean).filter(Boolean)
  return Math.max(1, sentences.length)
}

function rolePage(storyBook = {}, role = '') {
  return (storyBook.pages || []).find((page) => page.role === role)
}

function hasText(page = {}, value = '') {
  const target = normalize(value)
  return target && normalize(page.text).includes(target)
}

function imagePromptMatchesPage(page = {}, storyBook = {}) {
  const prompt = clean(page.imagePrompt?.prompt || '')
  if (!prompt) return false
  const text = normalize(page.text)
  const promptText = normalize(prompt)
  const title = normalize(storyBook.title)
  const keyWords = text.split(/\s+/).filter((word) => word.length > 3).slice(0, 8)
  return promptText.includes(normalize(page.role || 'story'))
    || promptText.includes(title.split(/\s+/)[0])
    || keyWords.some((word) => promptText.includes(word))
}

export function validateStoryBook(storyBook = {}, options = {}) {
  const failures = []
  const warnings = []
  const pages = Array.isArray(storyBook.pages) ? storyBook.pages : []
  const text = pages.map((page) => page.text || '').join(' ')
  const blueprint = storyBook.storyBlueprint || {}
  const childName = clean(blueprint.student_name || options.studentName || 'Student')
  const goal = clean(blueprint.fun_goal)
  const problemObject = clean(blueprint.problem_object)
  const solvedState = clean(blueprint.solved_state)
  const authorRules = getAuthorRulesForBlueprint(blueprint, {}, { authorRules: options.authorRules })

  if (pages.length < 10 || pages.length > 12) {
    failures.push(`StoryBook must have 10-12 pages; found ${pages.length}.`)
  }

  if (DASH_TEXT.test(clean(storyBook.title))) {
    failures.push('StoryBook title contains dash or hyphen punctuation.')
  }

  REQUIRED_ROLES.forEach((role) => {
    if (!rolePage(storyBook, role)) failures.push(`StoryBook is missing required page role: ${role}.`)
  })

  pages.forEach((page, index) => {
    const count = sentenceCount(page.text)
    if (count < 1 || count > 2) failures.push(`Page ${index + 1} must have one or two sentences; found ${count}.`)
    if (!clean(page.narrationText)) failures.push(`Page ${index + 1} is missing narration text.`)
    if (DASH_TEXT.test(clean(page.text))) failures.push(`Page ${index + 1} text contains dash or hyphen punctuation.`)
    if (DASH_TEXT.test(clean(page.narrationText))) failures.push(`Page ${index + 1} narration contains dash or hyphen punctuation.`)
    if (!page.imagePrompt || !imagePromptMatchesPage(page, storyBook)) failures.push(`Page ${index + 1} image prompt does not match the page text.`)
    if (!page.animationCue) warnings.push(`Page ${index + 1} is missing an animation cue.`)
    const rhythm = validatePageRhythm(page, authorRules)
    failures.push(...rhythm.failures)
    warnings.push(...rhythm.warnings)
  })

  if (BANNED_BOOK_TEXT.test(text)) failures.push('StoryBook contains banned generic or missing-item story language.')
  if (WORKSHEET_TEXT.test(text)) failures.push('StoryBook sounds like a task, worksheet, or generic repair.')

  const title = rolePage(storyBook, 'title')
  const goalPage = rolePage(storyBook, 'clear_goal')
  const problemPage = rolePage(storyBook, 'silly_problem')
  const stakesPage = rolePage(storyBook, 'problem_stakes')
  const helperPage = rolePage(storyBook, 'helper_idea')
  const actionPage = rolePage(storyBook, 'child_action')
  const changePage = rolePage(storyBook, 'big_change')
  const worksPage = rolePage(storyBook, 'goal_works')
  const endingPage = rolePage(storyBook, 'happy_ending')

  if (childName && title && !hasText(title, childName)) failures.push('Title page does not include the child name.')
  if (goal && goalPage && !hasText(goalPage, goal.split(/\s+/).slice(-2).join(' '))) failures.push('Goal page does not clearly reflect the selected goal.')
  if (problemObject && problemPage && !hasText(problemPage, problemObject.split(/\s+/).slice(-1)[0])) failures.push('Problem page does not name the problem object.')
  if (stakesPage && !/\bcould not\b|\bneeded\b|\bbefore\b|\buntil\b/i.test(stakesPage.text)) failures.push('Problem stakes page does not explain why the problem blocks the goal.')
  if (helperPage && !/\b(?:idea|showed|shared|brought|gave|offered|whispered|suggested|pointed)\b/i.test(helperPage.text)) failures.push('Helper page does not show the helper giving a useful idea.')
  if (actionPage && !(hasText(actionPage, childName) && CHILD_ACTION.test(actionPage.text))) failures.push('Child action page does not show the child doing a clear action.')
  if (changePage && problemObject && !hasText(changePage, problemObject.split(/\s+/).slice(-1)[0])) failures.push('Big change page does not show the problem object changing.')
  if (changePage && solvedState && !hasText(changePage, solvedState)) warnings.push('Big change page may not name the solved state.')
  if (worksPage && !/\b(?:started|began|worked|opened|grew|rolled|played|rang|glowed|reached|filled|ran|drove|collected|shared|made|read|painted|planted|built|fed|turned|safe|ready|smooth|clear|steady)\b/i.test(worksPage.text)) failures.push('Goal-works page does not show the goal working after the child action.')
  if (endingPage && !/\b(?:because|after|from|with|so|thanks to)\b/i.test(endingPage.text)) failures.push('Happy ending page must show the ending happened from the child action.')

  const choiceRespect = validateChoiceRespect(storyBook, { blueprint })
  failures.push(...choiceRespect.failures.map((failure) => `Choice respect failed: ${failure}`))
  warnings.push(...choiceRespect.warnings.map((warning) => `Choice respect warning: ${warning}`))

  const voice = validateStoryVoice(storyBook)
  failures.push(...voice.failures.map((failure) => `Story voice failed: ${failure}`))
  warnings.push(...voice.warnings.map((warning) => `Story voice warning: ${warning}`))

  const uniqueTexts = new Set(pages.map((page) => normalize(page.text)).filter(Boolean))
  if (uniqueTexts.size !== pages.length) failures.push('StoryBook repeats a page text.')

  const quality = options.skipStoryQualityJudge
    ? null
    : judgeStoryQuality(pages.map((page, index) => ({
      ...page,
      id: page.id || `book-page-${index + 1}`,
      beat: page.beat || 'story',
      polishedText: page.text,
      storyPlan: {
        storyBlueprint: blueprint,
        goal: { actionLabel: goal, action: goal },
        problem: { objectLabel: problemObject },
        themeIdentity: blueprint.theme_identity || {},
      },
    })), {
      studentName: childName,
      goalAction: goal,
      problemObjectLabel: problemObject,
      themeId: blueprint.theme_identity?.themeId || blueprint.theme,
      choiceRounds: options.choiceRounds,
    })

  if (quality && !quality.pass) {
    failures.push(`Story Quality Judge failed book: ${quality.totalScore}/50.`)
  }

  return {
    pass: failures.length === 0,
    failures,
    warnings,
    quality,
    choiceRespect,
    voice,
    pageCount: pages.length,
  }
}

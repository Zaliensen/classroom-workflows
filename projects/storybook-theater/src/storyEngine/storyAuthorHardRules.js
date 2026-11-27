export const STORY_AUTHOR_HARD_RULES_VERSION = 1

export const STORY_AUTHOR_HARD_RULES = [
  'The student choices are story promises, not decoration.',
  'The author must include the selected setting, goal, problem, helper, helper idea or gift, child strategy, visible change, and ending tone in meaning.',
  'The author may rewrite awkward wording and repair impossible literal meanings, but may not replace a student choice with a different story job.',
  'If a card label is cute but nonsensical, preserve the intent and make the story relationship make sense for the theme.',
  'The child is always the hero and performs the important action.',
  'The helper gives one useful idea; the helper does not solve the story.',
  'Every added detail must support the selected blueprint field already on the page.',
  'Do not add new tools, costumes, snacks, animals, vehicles, celebration objects, or magical items in the final pages unless they came from the blueprint.',
  'The final story must be a standalone 10-12 page preschool book with one or two sentences per page.',
  'The final page must show the result of the child action, not a new action.',
]

const RANDOM_ADD_ON = /\b(?:suddenly|out of nowhere|another|extra|new|surprise)\s+(?:tool|key|mask|map|snack|kite|costume|button|gadget|gift|card|clue|door|path)\b/i
const FORBIDDEN_REPLACEMENT = /\b(?:missing key|clue card|lost path|search everywhere|the item was found|helper fixed it|helper solved it)\b/i

function clean(value = '') {
  return String(value || '').replace(/\s+/g, ' ').trim()
}

function normalize(value = '') {
  return clean(value).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
}

function stripArticle(value = '') {
  return clean(value).replace(/^(?:a|an|the)\s+/i, '')
}

function contentWords(value = '') {
  return normalize(value)
    .split(/\s+/)
    .filter((word) => (word.length > 2 || word === 'dj') && !/^(?:the|and|with|for|this|that|story|happy|cozy|big|soft|tiny)$/.test(word))
}

function pageForRole(storyBook = {}, role = '') {
  return (storyBook.pages || []).find((page) => page.role === role)
}

function bookText(storyBook = {}) {
  return (storyBook.pages || []).map((page) => page.text || '').join(' ')
}

function textHasAny(text = '', values = []) {
  const haystack = normalize(text)
  return values.some((value) => {
    const words = contentWords(value)
    if (!words.length) return false
    return words.some((word) => haystack.includes(word))
  })
}

function lastContentWords(value = '', count = 2) {
  const words = contentWords(value)
  return words.slice(Math.max(0, words.length - count)).join(' ')
}

export function choiceCoverageFromBlueprint(blueprint = {}) {
  const labels = blueprint.card_labels || {}
  const helper = clean(labels.helper || blueprint.helper_role || '')
  const strategy = clean(labels.strategy || blueprint.child_strategy || blueprint.child_strategy_action || '')
  const ending = clean(labels.ending || blueprint.ending_tone || blueprint.ending_feeling || '')
  const helperGift = clean(blueprint.helper_gift || blueprint.helper_idea_object || blueprint.solution_ingredient || blueprint.solution_object || '')
  const requirements = [
    {
      field: 'student_name',
      role: 'title',
      requiredAny: [blueprint.student_name],
      message: 'Title page must include the child name.',
    },
    {
      field: 'setting',
      role: 'fun_place',
      requiredAny: [labels.setting, blueprint.setting],
      message: 'Place page must include the selected setting.',
    },
    {
      field: 'goal',
      role: 'clear_goal',
      requiredAny: [labels.goal, blueprint.fun_goal, lastContentWords(blueprint.fun_goal)],
      message: 'Goal page must include the selected goal.',
    },
    {
      field: 'problem',
      role: 'silly_problem',
      requiredAny: [labels.problem, blueprint.problem_object, blueprint.problem_state],
      message: 'Problem page must include the selected problem meaning.',
    },
    {
      field: 'helper',
      role: 'helper_idea',
      requiredAny: [helper, stripArticle(helper).split(/\s+/).slice(0, 2).join(' ')],
      message: 'Helper page must include the selected helper.',
    },
    helperGift ? {
      field: 'helper_gift',
      role: 'helper_idea',
      requiredAny: [helperGift, lastContentWords(helperGift), blueprint.helper_idea],
      message: 'Helper page must include the helper gift or idea.',
    } : null,
    {
      field: 'strategy',
      role: 'child_action',
      requiredAny: [strategy, blueprint.child_strategy_action, blueprint.problem_object, helperGift],
      message: 'Child action page must include the selected strategy meaning.',
    },
    {
      field: 'visible_change',
      role: 'big_change',
      requiredAny: [blueprint.visible_change, blueprint.problem_object, blueprint.solved_state],
      message: 'Big change page must include the selected visible change.',
    },
    {
      field: 'ending',
      role: 'happy_ending',
      requiredAny: [ending, blueprint.ending_feeling, blueprint.ending_promise, blueprint.fun_goal],
      message: 'Ending page must include the selected ending meaning.',
    },
  ]
  return requirements.filter(Boolean)
}

export function validateChoiceRespect(storyBook = {}, options = {}) {
  const failures = []
  const warnings = []
  const blueprint = storyBook.storyBlueprint || options.blueprint || {}
  const fullText = bookText(storyBook)

  choiceCoverageFromBlueprint(blueprint).forEach((requirement) => {
    const page = pageForRole(storyBook, requirement.role)
    if (!page) {
      failures.push(`${requirement.field}: missing page role ${requirement.role}.`)
      return
    }
    if (!textHasAny(page.text, requirement.requiredAny)) {
      failures.push(`${requirement.field}: ${requirement.message}`)
    }
  })

  if (RANDOM_ADD_ON.test(fullText)) {
    failures.push('The book adds a random new object or tool that was not earned by the student choices.')
  }
  if (FORBIDDEN_REPLACEMENT.test(fullText)) {
    failures.push('The book replaced the selected story with a banned missing-item or helper-solves-it pattern.')
  }

  const helperPage = pageForRole(storyBook, 'helper_idea')
  const actionPage = pageForRole(storyBook, 'child_action')
  if (helperPage && actionPage) {
    const helperText = normalize(helperPage.text)
    const actionText = normalize(actionPage.text)
    const helperWords = contentWords(blueprint.card_labels?.helper || blueprint.helper_role || '')
    if (helperWords.some((word) => actionText.startsWith(word)) || /\bhelper\s+(?:fixed|solved|made)\b/i.test(actionPage.text)) {
      failures.push('The helper appears to do the important action instead of the child.')
    }
    if (!/\bidea\b/i.test(helperText)) warnings.push('Helper page should say the helper gives an idea.')
  }

  return {
    pass: failures.length === 0,
    failures,
    warnings,
    ruleVersion: STORY_AUTHOR_HARD_RULES_VERSION,
  }
}

export function storyAuthorHardRuleSummary() {
  return STORY_AUTHOR_HARD_RULES.join('\n')
}

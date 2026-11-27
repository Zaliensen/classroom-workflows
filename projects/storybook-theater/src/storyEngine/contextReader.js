import {
  ATTEMPT_OPTIONS,
  classifyContextObject,
  getAttemptOptionsForProblem,
  getAttemptPromptForProblem,
  labelForContextObject,
  normalizeProblemObjectKey,
  normalizeProblemState,
} from './contextRules'

function safeLabel(value) {
  if (typeof value === 'string') return value
  if (!value || typeof value !== 'object') return ''
  return value.label || value.text || value.name || value.id || value.role || value.object || ''
}

function themeFamilyFromContext(storyContext = {}) {
  const theme = storyContext.theme || storyContext.selectedTheme || {}
  return storyContext.themeFamily
    || storyContext.resolvedThemeFamily
    || storyContext.resolvedFamilyKey
    || theme.resolvedFamilyKey
    || theme.theme
    || theme.id
    || storyContext.themeId
    || storyContext.subThemeId
    || 'adventure'
}

function subThemeFromContext(storyContext = {}) {
  const theme = storyContext.theme || storyContext.selectedTheme || {}
  return storyContext.subThemeId
    || storyContext.resolvedThemePackKey
    || theme.id
    || storyContext.themeId
    || themeFamilyFromContext(storyContext)
}

function stateFromProblemInput(storyContext = {}) {
  const problem = storyContext.selectedProblem || storyContext.problem || {}
  return normalizeProblemState(
    storyContext.problemState
      || problem.problemState
      || problem.state
      || problem.patternKey
      || problem.label
      || problem.tags?.[0]
      || storyContext.problemWord,
  )
}

function objectFromProblemInput(storyContext = {}) {
  const problem = storyContext.selectedProblem || storyContext.problem || {}
  return normalizeProblemObjectKey(
    storyContext.problemObject
      || problem.objectName
      || problem.object
      || problem.targetObject
      || problem.label
      || storyContext.goalObject
      || storyContext.targetObject
      || storyContext.careSubject,
  )
}

function attemptFromInput(storyContext = {}) {
  const attempt = storyContext.selectedAttempt || storyContext.attempt || {}
  const label = safeLabel(storyContext.attemptAction || attempt.action || attempt.label || storyContext.attemptVerb)
  const lower = label.toLowerCase()
  const matching = Object.values(ATTEMPT_OPTIONS).find((option) => {
    const optionLabel = typeof option.label === 'string' ? option.label.toLowerCase() : ''
    return option.id === label || option.action === label || (optionLabel && lower.includes(optionLabel))
  })
  if (matching) return matching.action
  if (/\bfind\b.*\bkey\b/i.test(label)) return 'findKey'
  if (/\bunlock|open\b/i.test(label) && /\bdoor|gate\b/i.test(label)) return 'unlock'
  if (/\bswitch\b/i.test(label)) return 'lookForSwitch'
  if (/\bsearch|look for|looked for\b/i.test(label)) return 'search'
  if (/\bread\b/i.test(label)) return 'readClue'
  if (/\bmatch\b/i.test(label)) return 'matchSymbols'
  if (/\brescue rope|rope\b/i.test(label)) return 'useRescueRope'
  if (/\bpull\b/i.test(label)) return 'pullGently'
  if (/\bstand\b.*\bcone\b/i.test(label)) return 'standConeUp'
  if (/\bmove\b.*\bcone\b/i.test(label)) return 'moveCone'
  if (/\bfix|repair|tape\b/i.test(label)) return 'fix'
  if (/\bclean|wash\b/i.test(label)) return 'clean'
  if (/\bclear\b/i.test(label)) return 'clear'
  return label || null
}

function toolFromInput(storyContext = {}) {
  const attempt = storyContext.selectedAttempt || storyContext.attempt || {}
  const label = [
    safeLabel(storyContext.attemptTool),
    safeLabel(storyContext.tool),
    safeLabel(attempt.tool),
    safeLabel(attempt.label),
    safeLabel(storyContext.attemptVerb),
  ].join(' ')
  const lower = label.toLowerCase()
  if (/\brescue rope|rope\b/i.test(lower)) return 'rescueRope'
  if (/\bkey\b/i.test(lower)) return 'key'
  if (/\bclue\b/i.test(lower)) return 'clue'
  if (/\bmap\b/i.test(lower)) return 'map'
  if (/\bswitch\b/i.test(lower)) return 'hiddenSwitch'
  if (/\bcone\b/i.test(lower)) return 'safetyCone'
  if (/\bradio\b/i.test(lower)) return 'radio'
  if (/\bladder\b/i.test(lower)) return 'ladder'
  return null
}

export function buildStoryContextFrame(storyContext = {}) {
  const theme = storyContext.theme || storyContext.selectedTheme || {}
  const problemObject = objectFromProblemInput(storyContext)
  const objectInfo = classifyContextObject(problemObject)
  const problemState = stateFromProblemInput(storyContext)
  const helper = storyContext.selectedHelper || storyContext.helper || {}
  const attemptOptions = getAttemptOptionsForProblem({
    ...storyContext,
    themeFamily: themeFamilyFromContext(storyContext),
    subThemeId: subThemeFromContext(storyContext),
    themeTags: theme.tags || storyContext.themeTags || [],
    problemObject,
    problemState,
  })
  const preferredAttempt = attemptFromInput(storyContext)
  const explicitAttemptProvided = Boolean(
    storyContext.attemptAction
      || storyContext.attemptVerb
      || storyContext.attemptTool
      || storyContext.tool
      || storyContext.selectedAttempt
      || storyContext.attempt,
  )
  const selectedAttempt = attemptOptions.find((option) => option.action === preferredAttempt || option.id === preferredAttempt)
    || attemptOptions[0]
  const explicitTool = toolFromInput(storyContext)

  return {
    themeFamily: themeFamilyFromContext(storyContext),
    subThemeId: subThemeFromContext(storyContext),
    themeId: theme.id || storyContext.themeId || storyContext.selectedThemeId,
    themeTags: theme.tags || storyContext.themeTags || [],
    storyTone: storyContext.storyTone || theme.tone || '',
    careSubject: storyContext.careSubject || storyContext.caredAbout || '',
    goal: safeLabel(storyContext.selectedGoal || storyContext.goal || storyContext.goalVerb),
    goalObject: safeLabel(storyContext.goalObject || storyContext.needObject),
    problemObject,
    problemObjectLabel: objectInfo?.label || labelForContextObject(problemObject),
    problemObjectCategories: objectInfo?.categories || [],
    problemState,
    problemCause: storyContext.problemCause || '',
    helperRole: safeLabel(storyContext.helperRole || helper.role || helper.label || helper.name),
    attemptAction: explicitAttemptProvided ? preferredAttempt : selectedAttempt?.action,
    attemptActionId: explicitAttemptProvided ? preferredAttempt : selectedAttempt?.id,
    attemptTool: explicitTool || (!explicitAttemptProvided ? selectedAttempt?.tool : null),
    resultAction: storyContext.resultAction || storyContext.climaxVerb || '',
    reward: storyContext.reward || storyContext.rewardVerb || '',
    selectedProblem: storyContext.selectedProblem || storyContext.problem || null,
    selectedAttempt: storyContext.selectedAttempt || storyContext.attempt || null,
    selectedHelper: helper || null,
    selectedGoal: storyContext.selectedGoal || storyContext.goal || null,
    level3StoryState: storyContext.level3StoryState || storyContext.structuredState || null,
    attemptOptions,
    attemptPrompt: getAttemptPromptForProblem({ ...storyContext, problemObject, problemState }),
  }
}

export { getAttemptOptionsForProblem, getAttemptPromptForProblem } from './contextRules'

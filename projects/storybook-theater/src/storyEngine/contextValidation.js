import {
  ATTEMPT_OPTIONS,
  classifyContextObject,
  findSolverChain,
  getCompatibleAttempts,
  getCompatibleHelpers,
  getCompatibleProblemStates,
  normalizeProblemObjectKey,
  normalizeProblemState,
  themeBlocked,
  themeMatches,
} from './contextRules'

const error = (type, message, suggestedRepair = null) => ({ type, message, suggestedRepair })

function actionSolvesState(action, tool, problemObject, problemState, frame = {}) {
  const state = normalizeProblemState(problemState)
  const objectKey = normalizeProblemObjectKey(problemObject)
  const actionText = String(action || '').toLowerCase()
  const toolText = String(tool || '').toLowerCase()

  if (!actionText && !toolText) return false
  if (toolText === 'rescuerpoe') return false
  if (toolText === 'rescuerope' || actionText.includes('rescuerope') || /\brope\b/.test(actionText)) {
    return ['stuck', 'trapped', 'bridgeGap', 'blocked'].includes(state)
      && !['secretDoor', 'secretPlan'].includes(objectKey)
      && (objectKey === 'friend' || objectKey === 'bridge' || /\brescue|pull|climb|trapped|stuck|bridge\b/i.test(`${frame.goal || ''} ${frame.problemCause || ''}`))
  }
  if (actionText.includes('clean')) return state === 'messy'
  if (actionText.includes('fix') || actionText.includes('repair')) return state === 'broken'
  if (actionText.includes('unlock') || actionText.includes('key') || actionText.includes('switch') || actionText.includes('open')) {
    return ['locked', 'closed', 'guarded', 'hidden', 'blocked'].includes(state) && /door|gate|secretdoor/i.test(objectKey)
  }
  if (actionText.includes('search') || actionText.includes('look')) return ['missing', 'hidden', 'locked'].includes(state)
  if (actionText.includes('read') || actionText.includes('match') || actionText.includes('understand')) {
    return ['confusing', 'unfinished', 'torn', 'smudged', 'hidden'].includes(state)
  }
  if (actionText.includes('standcone') || actionText.includes('movec')) {
    return objectKey === 'safetyCone' && ['fallen', 'blockingTheRoad', 'inTheWrongPlace', 'blocked'].includes(state)
  }
  if (actionText.includes('clear')) return ['blocked', 'blockingTheRoad'].includes(state)
  if (actionText.includes('loosen') || actionText === 'move') return ['stuck', 'blocked'].includes(state)
  if (actionText.includes('pull')) return ['stuck', 'trapped'].includes(state) && objectKey !== 'friend'
  return true
}

function optionForAction(action) {
  return Object.values(ATTEMPT_OPTIONS).find((option) => option.action === action || option.id === action)
}

export function validateContextCoherence(frame = {}) {
  const errors = []
  const problemObject = normalizeProblemObjectKey(frame.problemObject)
  const problemState = normalizeProblemState(frame.problemState)
  const object = classifyContextObject(problemObject)

  if (!problemObject) {
    errors.push(error('missing-problem-object', 'Context frame is missing a problem object.', 'Choose a concrete problem object.'))
  }
  if (!problemState) {
    errors.push(error('missing-problem-state', 'Context frame is missing a problem state.', 'Choose a state that belongs to the problem object.'))
  }

  if (object?.allowedThemes?.length && !themeMatches(frame, object.allowedThemes)) {
    errors.push(error(
      'object-theme-mismatch',
      `${object.label} does not belong in this theme.`,
      `Use ${object.label} only in ${object.allowedThemes.join(', ')} stories.`,
    ))
  }
  if (object?.blockedThemes?.length && themeBlocked(frame, object.blockedThemes)) {
    errors.push(error(
      'object-blocked-theme',
      `${object.label} is blocked in this theme.`,
      problemObject === 'safetyCone'
        ? 'Use a secret door, hidden key, magic lock, shadow gate, or secret plan for a villain story.'
        : 'Choose an object from the same story world.',
    ))
  }

  const allowedStates = getCompatibleProblemStates(problemObject, frame)
  if (allowedStates.length && problemState && !allowedStates.includes(problemState)) {
    errors.push(error(
      'state-object-mismatch',
      `${problemState} does not fit ${object?.label || problemObject}.`,
      `Use ${allowedStates.slice(0, 3).join(', ')} for ${object?.label || problemObject}.`,
    ))
  }

  if (object?.blockedStates?.includes(problemState)) {
    errors.push(error(
      'blocked-state',
      `${object.label} cannot be ${problemState}.`,
      `Use ${object.allowedStates?.slice(0, 3).join(', ') || 'a compatible state'} instead.`,
    ))
  }

  if (problemObject === 'secretDoor' && problemState === 'messy') {
    errors.push(error('messy-secret-door', 'A secret door should not be messy as the main problem.', 'Make the secret door locked or hidden.'))
  }
  if (problemObject === 'secretPlan' && ['broken', 'stuck'].includes(problemState)) {
    errors.push(error(`bad-secret-plan-${problemState}`, `A secret plan should not be ${problemState}.`, 'Make the secret plan missing, hidden, unfinished, confusing, torn, or smudged.'))
  }
  if (problemObject === 'safetyCone' && problemState === 'broken') {
    errors.push(error('broken-safety-cone', 'A safety cone should not be a broken main problem.', 'Make the cone fallen, missing, blocking the road, or in the wrong place.'))
  }

  const attemptAction = frame.attemptAction || frame.attemptActionId
  const attemptTool = frame.attemptTool
  if (attemptAction || attemptTool) {
    const compatibleAttempts = getCompatibleAttempts(problemObject, problemState, frame)
    const compatibleIds = new Set(compatibleAttempts.flatMap((attempt) => [attempt.id, attempt.action]))
    const option = optionForAction(attemptAction)
    const candidateId = option?.id || attemptAction
    const candidateAction = option?.action || attemptAction

    if ((candidateId || candidateAction) && !compatibleIds.has(candidateId) && !compatibleIds.has(candidateAction)) {
      errors.push(error(
        'attempt-state-mismatch',
        `Attempt "${attemptAction}" does not solve ${problemState} ${object?.label || problemObject}.`,
        `Use ${compatibleAttempts.slice(0, 2).map((attempt) => attempt.label).join(' or ')}.`,
      ))
    }
    if (!actionSolvesState(candidateAction, attemptTool, problemObject, problemState, frame)) {
      errors.push(error(
        'attempt-does-not-address-problem',
        `Attempt "${attemptAction || attemptTool}" does not address the selected problem.`,
        `Use ${compatibleAttempts[0]?.label || 'a compatible attempt'}.`,
      ))
    }
    if (normalizeProblemObjectKey(attemptTool) === 'rescueRope' && !actionSolvesState('useRescueRope', 'rescueRope', problemObject, problemState, frame)) {
      errors.push(error(
        'rescue-rope-wrong-context',
        'A rescue rope only fits rescue, stuck, trapped, pull, climb, or bridge-gap problems.',
        problemObject === 'secretDoor' ? 'Use a key or hidden switch for the secret door.' : 'Choose a rescue problem if the tool is a rope.',
      ))
    }
  }

  if (frame.helperRole) {
    const helpers = getCompatibleHelpers(problemObject, problemState, frame)
    const helperText = String(frame.helperRole || '').toLowerCase().replace(/\s+/g, '')
    const helperLooksCompatible = helpers.some((helper) => helperText.includes(String(helper).toLowerCase().replace(/\s+/g, '')))
      || /\bfriend|helper|guide|teacher|detective|wizard|guard|officer|builder|firefighter|rescue/i.test(frame.helperRole)
    if (!helperLooksCompatible) {
      errors.push(error('helper-problem-mismatch', `Helper "${frame.helperRole}" may not plausibly help with this problem.`, `Use ${helpers.slice(0, 2).join(' or ')}.`))
    }
  }

  const chain = findSolverChain(frame)
  if (chain && frame.resultAction) {
    const resultText = String(frame.resultAction).toLowerCase()
    const resultLooksConnected = chain.resultActions.some((result) => resultText.includes(String(result).toLowerCase()))
      || /found|opened|safe|understood|solved|fixed/.test(resultText)
    if (!resultLooksConnected) {
      errors.push(error('result-attempt-mismatch', 'The result does not connect to the chosen problem chain.', `Use a result like ${chain.resultActions[0]}.`))
    }
  }

  return {
    ok: errors.length === 0,
    errors,
  }
}

export function validateStoryContextFrame(frame = {}) {
  return validateContextCoherence(frame)
}

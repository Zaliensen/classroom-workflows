import { buildStoryContextFrame } from './contextReader'
import {
  findSolverChain,
  getAttemptOptionsForProblem,
  getCompatibleProblemStates,
  labelForContextObject,
  normalizeProblemObjectKey,
  normalizeProblemState,
  sentenceForAttempt,
  sentenceForProblem,
  themeBlocked,
} from './contextRules'
import { validateStoryContextFrame } from './contextValidation'

function makeFix(type, before, after, reason) {
  return { type, before, after, reason }
}

function firstAllowedState(problemObject, frame) {
  const allowed = getCompatibleProblemStates(problemObject, frame)
  return allowed[0] || 'missing'
}

function repairObjectForTheme(frame, fixes) {
  const objectKey = normalizeProblemObjectKey(frame.problemObject)
  if (objectKey === 'safetyCone' && themeBlocked(frame, ['villain', 'castle', 'space', 'easter', 'treasureHunt', 'pirate', 'magic'])) {
    const nextObject = /plan|protect|paper|clue/i.test(`${frame.goal || ''} ${frame.selectedGoal?.label || ''}`)
      ? 'secretPlan'
      : 'secretDoor'
    fixes.push(makeFix('object-theme-repair', frame.problemObject, nextObject, 'Safety cone does not belong as the main problem in this theme.'))
    return {
      ...frame,
      problemObject: nextObject,
      problemObjectLabel: labelForContextObject(nextObject),
      problemState: nextObject === 'secretPlan' ? 'missing' : 'locked',
    }
  }
  return frame
}

function repairStateForObject(frame, fixes) {
  const objectKey = normalizeProblemObjectKey(frame.problemObject)
  const state = normalizeProblemState(frame.problemState)

  if (objectKey === 'secretDoor' && ['messy', 'hungry', 'broken', 'thirsty', 'stuck'].includes(state)) {
    const nextState = state === 'stuck' ? 'closed' : 'locked'
    fixes.push(makeFix('state-object-repair', state, nextState, 'Secret doors should be locked, hidden, guarded, closed, or blocked.'))
    return { ...frame, problemState: nextState }
  }

  if (objectKey === 'secretPlan' && ['broken', 'stuck', 'hungry', 'thirsty'].includes(state)) {
    const nextState = state === 'broken' ? 'torn' : 'missing'
    fixes.push(makeFix('state-object-repair', state, nextState, 'Secret plans are papers or ideas; they can be missing, confusing, unfinished, torn, or smudged.'))
    return { ...frame, problemState: nextState }
  }

  if (objectKey === 'safetyCone' && ['broken', 'stuck', 'messy'].includes(state)) {
    const nextState = 'fallen'
    fixes.push(makeFix('state-object-repair', state, nextState, 'Safety cone problems should be about placement and safety.'))
    return { ...frame, problemState: nextState }
  }

  const allowed = getCompatibleProblemStates(frame.problemObject, frame)
  if (allowed.length && state && !allowed.includes(state)) {
    const nextState = firstAllowedState(frame.problemObject, frame)
    fixes.push(makeFix('state-compatibility-repair', state, nextState, 'Problem state did not fit the problem object.'))
    return { ...frame, problemState: nextState }
  }

  return frame
}

function repairAttemptForProblem(frame, fixes) {
  const attempts = getAttemptOptionsForProblem(frame)
  if (!attempts.length) return frame
  const currentAction = frame.attemptAction || frame.attemptActionId
  const currentTool = normalizeProblemObjectKey(frame.attemptTool)
  const compatible = attempts.find((attempt) => attempt.action === currentAction || attempt.id === currentAction)
  const ropeMismatch = currentTool === 'rescueRope' && !attempts.some((attempt) => normalizeProblemObjectKey(attempt.tool) === 'rescueRope')
  if (compatible && !ropeMismatch) return frame

  const preferred = attempts[0]
  fixes.push(makeFix(
    'attempt-problem-repair',
    currentAction || frame.attemptTool || null,
    preferred.label,
    'Attempt must solve the selected problem state.',
  ))
  return {
    ...frame,
    attemptAction: preferred.action,
    attemptActionId: preferred.id,
    attemptTool: preferred.tool,
    selectedAttempt: {
      ...(frame.selectedAttempt || {}),
      id: preferred.id,
      label: preferred.label,
      tags: preferred.tags,
      tool: preferred.tool,
    },
  }
}

function attachSentences(frame) {
  return {
    ...frame,
    preferredProblemSentence: sentenceForProblem(frame),
    preferredAttemptPhrase: sentenceForAttempt(frame),
  }
}

export function repairStoryContextFrame(inputFrame = {}) {
  const base = inputFrame.problemObject || inputFrame.problemState || inputFrame.themeFamily
    ? { ...inputFrame }
    : buildStoryContextFrame(inputFrame)
  const fixes = []
  let frame = repairObjectForTheme(base, fixes)
  frame = repairStateForObject(frame, fixes)
  frame = repairAttemptForProblem(frame, fixes)

  const chain = findSolverChain(frame)
  if (chain) {
    frame = {
      ...frame,
      solverChainId: chain.id,
      resultAction: frame.resultAction || chain.resultActions[0],
      reward: frame.reward || chain.reward,
    }
  }

  const validation = validateStoryContextFrame(frame)
  if (!validation.ok) {
    const allowedState = firstAllowedState(frame.problemObject, frame)
    if (allowedState && allowedState !== frame.problemState) {
      fixes.push(makeFix('last-pass-state-repair', frame.problemState, allowedState, 'Final repair pass chose the first compatible state.'))
      frame = { ...frame, problemState: allowedState }
    }
    frame = repairAttemptForProblem(frame, fixes)
  }

  return {
    frame: attachSentences(frame),
    fixes,
    validation: validateStoryContextFrame(frame),
  }
}

export function repairStoryContext(storyContext = {}) {
  return repairStoryContextFrame(buildStoryContextFrame(storyContext))
}

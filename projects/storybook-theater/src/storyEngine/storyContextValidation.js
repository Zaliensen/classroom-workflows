import { inferObjectStateFromLabel, getObjectProblemRule, normalizeStoryObjectKey, stateAllowedForObject, themeAllowsObject } from './storyContextObjectRules.js'
import { choiceHasUnsafeLabel, findForbiddenStudentPhrase } from './storyContextReplacementRules.js'

export function validateAuthoritativeStoryContext(frame = {}) {
  const errors = []
  const identity = frame.identity || frame
  const objectKey = normalizeStoryObjectKey(frame.problemObject || frame.problemObjectLabel || frame.selectedProblem?.problemObject || frame.selectedProblem?.label)
  const state = frame.problemState || inferObjectStateFromLabel(frame.problemSentence || frame.selectedProblem?.label || '')
  const rule = getObjectProblemRule(objectKey)

  if (objectKey && rule && !themeAllowsObject(rule, identity)) {
    errors.push({ type: 'object-theme-mismatch', message: `${rule.label} does not belong in ${identity.subThemeId || identity.themeFamily}.` })
  }
  if (objectKey && rule && state && !stateAllowedForObject(rule, state)) {
    errors.push({ type: 'state-object-mismatch', message: `${state} does not fit ${rule.label}.` })
  }
  const text = [
    frame.problemSentence,
    frame.selectedProblem?.label,
    frame.selectedAttempt?.label,
    frame.selectedClimax?.label,
    frame.selectedSolution?.label,
  ].filter(Boolean).join(' ')
  const forbidden = findForbiddenStudentPhrase(text)
  if (forbidden) errors.push({ type: 'forbidden-phrase', message: `Forbidden phrase: ${forbidden}` })

  return { ok: errors.length === 0, errors }
}

export function validateChoiceForContext(option = {}, beat = '', frame = {}) {
  const identity = frame.identity || frame
  if (!option?.label) return { ok: false, errors: [{ type: 'missing-label', message: `${beat} option has no label.` }] }
  if (choiceHasUnsafeLabel(option, identity)) {
    return { ok: false, errors: [{ type: 'unsafe-label', message: `${option.label} is not context safe.` }] }
  }
  if (beat === 'problem') {
    const objectKey = normalizeStoryObjectKey(option.problemObject || option.objectKey || option.label)
    const state = option.problemState || inferObjectStateFromLabel(option.preferredProblemSentence || option.label)
    const rule = getObjectProblemRule(objectKey)
    if (rule && !themeAllowsObject(rule, identity)) return { ok: false, errors: [{ type: 'object-theme-mismatch', message: `${rule.label} is not allowed in this theme.` }] }
    if (rule && !stateAllowedForObject(rule, state)) return { ok: false, errors: [{ type: 'state-object-mismatch', message: `${state} is not allowed for ${rule.label}.` }] }
  }
  return { ok: true, errors: [] }
}

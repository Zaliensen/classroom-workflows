import { CAPABILITIES } from '../storyEngine/themeContentLibrary'
import { ACTION_FAMILIES, ENDING_POSES, SUPPORTING_CHARACTER_TYPES, THEME_BACKGROUNDS, propFromNoun, supportingCharacterFromText } from './animationTaxonomy'
import { RESOLUTION_MAP, resultStateForProblem } from './cartoonActions'

const ACTION_OBJECT_CAPABILITIES = {
  feed: ['FOOD', 'SOFTFOOD', 'DRYFOOD', 'LIQUID'],
  give: ['FOOD', 'SOFTFOOD', 'DRYFOOD', 'PAPER', 'TICKET', 'TOY', 'TREASURE', 'HARD', 'SOFT', 'BANNER'],
  carry: ['CONTAINER', 'TOOL', 'TOY', 'BAGGAGE', 'HARD', 'SOFT', 'TREASURE'],
  read: ['PAPER', 'TICKET'],
  score: ['GAME', 'TOY'],
  clean: ['LIQUID', 'FOOD', 'SOFTFOOD', 'CONTAINER', 'GROOM'],
  fix: ['FRAGILE', 'TOOL', 'ELECTRIC', 'LIGHT', 'STRUCTURE', 'PASSAGE', 'MUSIC', 'VEHICLE', 'TOY', 'PROP'],
  open: ['CONTAINER', 'KEY', 'STRUCTURE', 'PASSAGE', 'TREASURE'],
  pull: ['KEY', 'TOY', 'STRUCTURE', 'PASSAGE', 'VEHICLE', 'TREASURE', 'HARD', 'BANNER', 'BAGGAGE', 'PROP'],
  build: ['STRUCTURE', 'PLANT', 'HARD', 'SOFT', 'PROP'],
}

function objectClassSupports(actionType, objectClass) {
  if (!objectClass || !ACTION_OBJECT_CAPABILITIES[actionType]) return true
  return ACTION_OBJECT_CAPABILITIES[actionType].includes(objectClass)
}

function capabilityAllowsState(objectClass, stateKind) {
  if (!objectClass || !stateKind || !CAPABILITIES[objectClass]) return true
  const normalized = stateKind === 'mess' ? 'spilled' : stateKind
  return CAPABILITIES[objectClass].includes(normalized)
}

export function validateCartoonScene(scene = {}) {
  const errors = []
  if (!scene.studentName) errors.push({ type: 'missing-student-name', message: 'Cartoon scene needs a student name.' })
  if (!scene.studentRole) errors.push({ type: 'missing-student-role', message: 'Cartoon scene needs a student role or costume.' })
  if (!ACTION_FAMILIES.includes(scene.actionType)) errors.push({ type: 'unknown-action-type', message: `Unknown action type "${scene.actionType}".` })
  if (!scene.targetObject?.label) errors.push({ type: 'missing-target-object', message: 'Cartoon scene needs a target object or character.' })
  if (!scene.helper || !SUPPORTING_CHARACTER_TYPES.includes(scene.helper.type)) errors.push({ type: 'missing-helper', message: 'Cartoon scene needs one supporting character.' })
  if (!THEME_BACKGROUNDS.includes(scene.themeFamily)) errors.push({ type: 'unknown-theme-family', message: `Unknown theme family "${scene.themeFamily}".` })
  if (!ENDING_POSES.includes(scene.feeling)) errors.push({ type: 'unknown-feeling', message: `Unknown feeling "${scene.feeling}".` })

  const objectClass = scene.targetObject?.objectClass
  if (!objectClassSupports(scene.actionType, objectClass)) {
    errors.push({ type: 'action-object-mismatch', message: `Action "${scene.actionType}" does not fit object class "${objectClass}".` })
  }
  if (!capabilityAllowsState(objectClass, scene.problemState?.kind)) {
    errors.push({ type: 'state-object-mismatch', message: `State "${scene.problemState?.kind}" does not fit object class "${objectClass}".` })
  }
  if (['fix', 'clean', 'open', 'pull'].includes(scene.actionType) && !scene.problemState?.kind) {
    errors.push({ type: 'missing-state-arc', message: `Action "${scene.actionType}" needs a problem state to animate.` })
  }
  if (scene.problemState?.kind && !scene.resultState?.kind && !RESOLUTION_MAP[scene.problemState.kind]) {
    errors.push({ type: 'missing-result-state', message: `No result state for problem "${scene.problemState.kind}".` })
  }
  if (['feed', 'give', 'carry', 'read', 'score'].includes(scene.actionType) && scene.targetObject?.key === 'story-object') {
    errors.push({ type: 'weak-action-prop', message: `Action "${scene.actionType}" needs a concrete prop.` })
  }
  return { ok: errors.length === 0, errors }
}

export function repairCartoonScene(scene = {}) {
  const helper = scene.helper && SUPPORTING_CHARACTER_TYPES.includes(scene.helper.type)
    ? scene.helper
    : supportingCharacterFromText(scene.helper?.label || 'story friend', 'helper')
  const actionType = ACTION_FAMILIES.includes(scene.actionType) ? scene.actionType : 'help'
  const themeFamily = THEME_BACKGROUNDS.includes(scene.themeFamily) ? scene.themeFamily : 'community'
  const feeling = ENDING_POSES.includes(scene.feeling) ? scene.feeling : 'happy'
  const targetObject = scene.targetObject?.label
    ? scene.targetObject
    : { ...propFromNoun(scene.prop?.label || 'sign', scene.sentence, actionType), type: 'object' }
  const problemState = scene.problemState || null
  const resultState = scene.resultState || (problemState ? resultStateForProblem(problemState, actionType) : null)

  return {
    ...scene,
    actionType,
    themeFamily,
    feeling,
    helper,
    targetObject,
    problemState,
    resultState,
    studentName: scene.studentName || 'Student',
    studentRole: scene.studentRole || 'story helper',
  }
}

export function validateAndRepairCartoonScene(scene = {}) {
  const rawValidation = validateCartoonScene(scene)
  const repaired = repairCartoonScene(scene)
  const repairedValidation = validateCartoonScene(repaired)
  return {
    ok: repairedValidation.ok,
    rawOk: rawValidation.ok,
    errors: repairedValidation.errors,
    rawErrors: rawValidation.errors,
    repaired,
  }
}

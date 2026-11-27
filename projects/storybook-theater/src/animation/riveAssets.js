export const RIVE_LAYER_NAMES = [
  'background',
  'studentAvatar',
  'studentCostume',
  'supportingCharacter',
  'target',
  'prop',
  'actionAnimation',
  'emotionReaction',
  'rewardEffect',
]

export const RIVE_STATE_INPUTS = {
  background: 'themeBackground',
  studentAction: 'studentAction',
  studentCostume: 'studentCostume',
  supportType: 'supportType',
  propKey: 'propKey',
  endingPose: 'endingPose',
  rewardEffect: 'rewardEffect',
}

const RIVE_ASSET_REGISTRY = {
  background: {},
  studentAvatar: {},
  studentCostume: {},
  supportingCharacter: {},
  target: {},
  prop: {},
  actionAnimation: {},
  emotionReaction: {},
  rewardEffect: {},
}

export function getRiveAssetForLayer(layerName, key) {
  return RIVE_ASSET_REGISTRY[layerName]?.[key] || null
}

export function riveAssetsForScene(scene) {
  return {
    background: getRiveAssetForLayer('background', scene.background),
    studentAvatar: getRiveAssetForLayer('studentAvatar', 'student'),
    studentCostume: getRiveAssetForLayer('studentCostume', scene.studentCostume?.key),
    supportingCharacter: getRiveAssetForLayer('supportingCharacter', scene.supportingCharacter?.type),
    target: getRiveAssetForLayer('target', scene.target?.key || scene.target?.type),
    prop: getRiveAssetForLayer('prop', scene.prop?.key),
    actionAnimation: getRiveAssetForLayer('actionAnimation', scene.actionFamily),
    emotionReaction: getRiveAssetForLayer('emotionReaction', scene.emotionReaction?.pose),
    rewardEffect: getRiveAssetForLayer('rewardEffect', scene.rewardEffect?.key),
  }
}

export function riveStateForScene(scene) {
  return {
    [RIVE_STATE_INPUTS.background]: scene.background,
    [RIVE_STATE_INPUTS.studentAction]: scene.actionFamily,
    [RIVE_STATE_INPUTS.studentCostume]: scene.studentCostume?.key || 'explorer',
    [RIVE_STATE_INPUTS.supportType]: scene.supportingCharacter?.type || 'friend',
    [RIVE_STATE_INPUTS.propKey]: scene.prop?.key || 'story-object',
    [RIVE_STATE_INPUTS.endingPose]: scene.emotionReaction?.pose || 'happy',
    [RIVE_STATE_INPUTS.rewardEffect]: scene.rewardEffect?.key || 'sparkle',
  }
}

export function hasCompleteRiveScene(scene) {
  const assets = riveAssetsForScene(scene)
  return RIVE_LAYER_NAMES.every((layerName) => Boolean(assets[layerName]))
}

import {
  ACTION_FAMILIES,
  ENDING_POSES,
  SUPPORTING_CHARACTER_TYPES,
  THEME_BACKGROUNDS,
  actionFamilyFromVerb,
  backgroundFromTheme,
  costumeFromMemory,
  endingPoseFromFeeling,
  propFromNoun,
  rewardEffectForScene,
  supportingCharacterFromText,
} from './animationTaxonomy'
import { hasCompleteRiveScene, riveAssetsForScene, riveStateForScene } from './riveAssets'

function memoryFromChoice(choice) {
  return choice?.level3StoryMemory || choice?.madLib?.level3StoryMemory || {}
}

function storyMemoryFromItem(storyItem = {}, storyContext = {}, beat = '') {
  const memoriesByBeat = {
    hero: memoryFromChoice(storyContext.hero || storyContext.selectedHero),
    setting: memoryFromChoice(storyContext.setting || storyContext.selectedSetting),
    goal: memoryFromChoice(storyContext.goal || storyContext.selectedGoal),
    problem: memoryFromChoice(storyContext.problem || storyContext.selectedProblem),
    helper: memoryFromChoice(storyContext.helper || storyContext.selectedHelper),
    attempt: memoryFromChoice(storyContext.attempt || storyContext.selectedAttempt),
    climaxAction: memoryFromChoice(storyContext.climaxAction || storyContext.selectedClimaxAction || storyContext.selectedClimax),
    solution: memoryFromChoice(storyContext.solution || storyContext.selectedSolution),
    endingFeeling: memoryFromChoice(storyContext.endingFeeling || storyContext.selectedEndingFeeling),
  }
  const globalMemory = Object.values(memoriesByBeat)
    .filter(Boolean)
    .reduce((merged, memory) => ({ ...merged, ...memory }), {})
  const beatMemory = memoriesByBeat[beat] || {}

  return {
    ...globalMemory,
    ...beatMemory,
    ...(storyItem.level3StoryMemory || {}),
    ...(storyItem.madLib?.level3StoryMemory || {}),
    ...(storyItem.sentenceParts?.level3StoryMemory || {}),
  }
}

function animationFromItem(storyItem = {}) {
  return storyItem.animation || storyItem.madLib?.animation || storyItem.sentenceParts?.animation || {}
}

function visualCueFromItem(storyItem = {}, memory = {}) {
  return storyItem.visualCue || storyItem.madLib?.visualCue || storyItem.sentenceParts?.visualCue || memory.visualCue || ''
}

function firstPresent(...values) {
  return values.find((value) => String(value || '').trim())
}

function targetFromMemory(memory = {}, prop = {}) {
  const label = firstPresent(
    memory.problemObject,
    memory.goalObject,
    memory.needObject,
    memory.rewardSubject,
    memory.caredAbout,
    prop.label,
  )
  const propTarget = propFromNoun(label, label)
  return {
    key: propTarget.key,
    type: /\b(friend|team|class|neighbor|robot|puppy|dog|kitten|bird|camel|penguin|dragon|deer|bunny|rabbit|captain|teacher|coach)\b/i.test(label || '')
      ? 'character'
      : 'object',
    label: label || '',
    icon: propTarget.icon,
  }
}

function supportFromMemory(memory = {}, storyContext = {}, sentence = '') {
  const helperLabel = firstPresent(
    memory.helper,
    memory.identityLocks?.helper,
    storyContext.helper?.label,
    storyContext.helper?.level3StoryMemory?.helper,
    storyContext.selectedHelper?.label,
  )
  if (helperLabel) return supportingCharacterFromText(helperLabel, 'helper')

  const companionLabel = firstPresent(
    memory.caredAbout,
    memory.companion,
    memory.rewardSubject,
    storyContext.selectedSetting?.label,
    sentence.match(/\b(?:friend|teacher|coach|robot|puppy|bird|camel|penguin|neighbor|guard)\b/i)?.[0],
  )
  return supportingCharacterFromText(companionLabel || 'story friend', 'companion')
}

function actionVerbFromSources(memory = {}, animation = {}, sentence = '', beat = '') {
  const byBeat = {
    hero: firstPresent(animation.verb, 'walk'),
    setting: firstPresent(animation.verb, 'need'),
    goal: firstPresent(memory.goalVerb, animation.verb),
    problem: firstPresent(memory.problemWord, animation.verb, 'search'),
    helper: firstPresent(animation.verb, 'help'),
    attempt: firstPresent(memory.actionVerb, animation.verb),
    climaxAction: firstPresent(memory.resultWord, animation.verb, 'find'),
    solution: firstPresent(memory.rewardVerb, animation.verb, 'celebrate'),
    endingFeeling: firstPresent(memory.feeling, memory.rewardFeeling, animation.verb, 'celebrate'),
  }
  return firstPresent(byBeat[beat], memory.actionVerb, memory.goalVerb, memory.rewardVerb, animation.verb, sentence)
}

export function validateAnimationScene(scene = {}) {
  const errors = []
  if (!scene.studentAvatar?.isMainActor || scene.studentAvatar?.role !== 'student') {
    errors.push({ type: 'missing-student-main-actor', message: 'Scene must have the student as the main actor.' })
  }
  if (!THEME_BACKGROUNDS.includes(scene.background)) {
    errors.push({ type: 'unknown-background', message: `Unknown Level 3 background "${scene.background}".` })
  }
  if (!ACTION_FAMILIES.includes(scene.actionFamily)) {
    errors.push({ type: 'unknown-action-family', message: `Unknown action family "${scene.actionFamily}".` })
  }
  if (!scene.supportingCharacter || !SUPPORTING_CHARACTER_TYPES.includes(scene.supportingCharacter.type)) {
    errors.push({ type: 'bad-supporting-character', message: 'Scene must have exactly one supported character from the allowed taxonomy.' })
  }
  if (!scene.prop?.key || !scene.prop?.icon) {
    errors.push({ type: 'missing-prop', message: 'Scene needs a mapped prop or a meaningful fallback prop.' })
  }
  if (!scene.target?.label) {
    errors.push({ type: 'missing-target', message: 'Scene needs a target character or object.' })
  }
  if (!ENDING_POSES.includes(scene.emotionReaction?.pose)) {
    errors.push({ type: 'bad-ending-pose', message: `Unknown ending pose "${scene.emotionReaction?.pose}".` })
  }
  if (['feed', 'give', 'carry', 'read', 'score'].includes(scene.actionFamily) && scene.prop?.key === 'story-object') {
    errors.push({ type: 'weak-action-prop', message: `Action "${scene.actionFamily}" needs a more specific prop.` })
  }
  if (scene.actionFamily === 'score' && !['sports', 'party', 'school'].includes(scene.background) && scene.prop?.key !== 'ball') {
    errors.push({ type: 'score-scene-mismatch', message: 'Score scenes need a sports-like background or a ball prop.' })
  }
  return { ok: errors.length === 0, errors }
}

function repairScene(scene) {
  const fixedBackground = THEME_BACKGROUNDS.includes(scene.background) ? scene.background : 'forest'
  const fixedAction = ACTION_FAMILIES.includes(scene.actionFamily) ? scene.actionFamily : 'search'
  const fixedSupport = SUPPORTING_CHARACTER_TYPES.includes(scene.supportingCharacter?.type)
    ? scene.supportingCharacter
    : supportingCharacterFromText(scene.supportingCharacter?.label || 'story friend', 'helper')
  const fixedEmotion = ENDING_POSES.includes(scene.emotionReaction?.pose)
    ? scene.emotionReaction
    : endingPoseFromFeeling(scene.emotionReaction?.feeling || 'happy')
  let fixedProp = scene.prop?.key ? scene.prop : propFromNoun(scene.target?.label || '', scene.sentence || '', fixedAction)

  if (fixedProp.key === 'story-object') {
    const byAction = {
      feed: propFromNoun('food', scene.sentence, fixedAction),
      give: propFromNoun('gift', scene.sentence, fixedAction),
      carry: propFromNoun('toolbox', scene.sentence, fixedAction),
      read: propFromNoun('book', scene.sentence, fixedAction),
      score: propFromNoun('ball', scene.sentence, fixedAction),
    }
    fixedProp = byAction[fixedAction] || fixedProp
  }

  return {
    ...scene,
    background: fixedBackground,
    actionFamily: fixedAction,
    supportingCharacter: fixedSupport,
    emotionReaction: fixedEmotion,
    prop: fixedProp,
    target: scene.target?.label ? scene.target : targetFromMemory({}, fixedProp),
  }
}

export function animationSceneFromStoryMemory({
  storyItem = {},
  storyContext = {},
  sentence = '',
  beat = '',
  activePage = 0,
} = {}) {
  const text = sentence || storyItem.polishedText || storyItem.text || ''
  const activeBeat = beat || storyItem.beat || 'story'
  const memory = storyMemoryFromItem(storyItem, storyContext, activeBeat)
  const animation = animationFromItem(storyItem)
  const actionVerb = actionVerbFromSources(memory, animation, text, activeBeat)
  const actionFamily = actionFamilyFromVerb(actionVerb, text, activeBeat)
  const propSource = firstPresent(
    animation.prop,
    memory.problemObject,
    memory.actionObject,
    memory.goalObject,
    memory.needObject,
    memory.resultObject,
    memory.rewardSubject,
  )
  const prop = propFromNoun(propSource, text, actionFamily)
  const target = targetFromMemory(memory, prop)
  const emotionReaction = endingPoseFromFeeling(firstPresent(memory.rewardFeeling, memory.feeling), text)
  const baseScene = {
    id: `${activeBeat || 'story'}-${activePage}`,
    beat: activeBeat,
    sentence: text,
    visualCue: visualCueFromItem(storyItem, memory),
    background: backgroundFromTheme(storyContext.theme, memory, text),
    studentAvatar: {
      id: 'student',
      role: 'student',
      label: memory.studentName || storyContext.name || 'Student',
      isMainActor: true,
    },
    studentCostume: costumeFromMemory(memory, storyContext),
    supportingCharacter: supportFromMemory(memory, storyContext, text),
    target,
    prop,
    actionFamily,
    actionVerb,
    emotionReaction,
    rewardEffect: rewardEffectForScene(actionFamily, emotionReaction.pose),
    layers: [
      'background',
      'studentAvatar',
      'studentCostume',
      'supportingCharacter',
      'target',
      'prop',
      'actionAnimation',
      'emotionReaction',
      'rewardEffect',
    ],
    memory,
  }

  const repairedScene = repairScene(baseScene)
  const validation = validateAnimationScene(repairedScene)
  const riveAssets = riveAssetsForScene(repairedScene)
  return {
    ...repairedScene,
    validation,
    fallbackMode: !hasCompleteRiveScene(repairedScene),
    fallbackReasons: validation.ok ? [] : validation.errors.map((error) => error.type),
    rive: {
      enabled: hasCompleteRiveScene(repairedScene),
      assets: riveAssets,
      stateInputs: riveStateForScene(repairedScene),
    },
  }
}

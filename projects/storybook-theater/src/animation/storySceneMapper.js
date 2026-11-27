import { animationSceneFromStoryMemory } from './animationSceneMapper'
import {
  actionFamilyFromVerb,
  backgroundFromTheme,
  costumeFromMemory,
  endingPoseFromFeeling,
  propFromNoun,
  supportingCharacterFromText,
} from './animationTaxonomy'
import { resultStateForProblem } from './cartoonActions'
import { expressionArcForScene } from './cartoonFacialExpressions'
import { validateAndRepairCartoonScene } from './cartoonSceneValidation'
import { themeStyleForScene, layoutForSceneMode } from './cartoonThemeStyles'
import { timelineForAction } from './cartoonTimelines'
import { normalizeSceneEntity } from './sceneEntityNormalizer'
import { extractSceneObjectFromSentence } from './sceneObjectResolver'
import { buildSceneScriptFromStoryLine } from './sceneFromStoryPlan'
import { structuredStateFromLevel3Memory } from '../storyEngine/level3StructuredData'

function firstPresent(...values) {
  return values.find((value) => {
    if (value === null || value === undefined || typeof value === 'boolean') return false
    if (typeof value === 'object') return Boolean(normalizeSceneEntity(value))
    return String(value || '').trim()
  })
}

function cleanText(value = '') {
  return String(value || '').replace(/\s+/g, ' ').trim()
}

function subThemeFromContext(storyContext = {}, fallback = '') {
  return storyContext.subThemeId
    || storyContext.theme?.subThemeId
    || storyContext.theme?.id
    || fallback
    || ''
}

function themeIdentityFromContext(storyContext = {}, memory = {}, themeFamily = '', subThemeId = '') {
  const explicit = storyContext.themeIdentity || storyContext.storyPlan?.themeIdentity || {}
  const theme = storyContext.theme || {}
  const themeId = explicit.themeId
    || theme.themeId
    || theme.id
    || memory.themeId
    || memory.storyThread?.themeId
    || subThemeId
    || themeFamily
    || 'story'
  return {
    themeId,
    themeFamily: explicit.themeFamily || theme.resolvedFamilyKey || theme.family || themeFamily || themeId,
    subThemeId: explicit.subThemeId || theme.subThemeId || subThemeId || themeId,
  }
}

function studentNameFromContext(storyContext = {}, memory = {}) {
  return firstPresent(memory.studentName, storyContext.studentName, storyContext.name, 'Student')
}

function studentRoleFromContext(storyContext = {}, memory = {}) {
  const costume = costumeFromMemory(memory, storyContext)
  return firstPresent(memory.studentRole, memory.role, storyContext.studentRole, costume.label, costume.key, 'story helper')
}

function helperFromContext(storyContext = {}, memory = {}, sentence = '') {
  const helperLabel = firstPresent(
    memory.helper,
    memory.identityLocks?.helper,
    storyContext.helper?.label,
    storyContext.selectedHelper?.label,
    sentence.match(/\b(?:friend|teacher|coach|robot|puppy|bird|camel|penguin|neighbor|guard|helper|captain|officer|firefighter)\b/i)?.[0],
    'story friend',
  )
  return supportingCharacterFromText(helperLabel, 'helper')
}

function problemKindFromChoice(choice = {}, sentence = '') {
  const explicit = choice.patternKey || choice.problemState || choice.problemType
  if (explicit) {
    if (explicit === 'mess') return 'spilled'
    if (explicit === 'dark') return 'dim'
    return explicit
  }
  const text = cleanText(`${choice.label || ''} ${(choice.tags || []).join(' ')} ${sentence}`).toLowerCase()
  if (/\b(hidden)\b/.test(text)) return 'hidden'
  if (/\b(lost|missing)\b/.test(text)) return 'lost'
  if (/\b(broken|breaks|dim)\b/.test(text)) return /\bdim\b/.test(text) ? 'dim' : 'broken'
  if (/\b(stuck|trapped|tangled)\b/.test(text)) return 'stuck'
  if (/\b(spilled|messy|mess)\b/.test(text)) return 'spilled'
  if (/\b(blocked|closed|locked)\b/.test(text)) return 'blocked'
  if (/\b(quiet|silent)\b/.test(text)) return 'quiet'
  if (/\b(danger|unsafe|not safe)\b/.test(text)) return 'danger'
  return null
}

function targetObjectFromSources({ choice = {}, memory = {}, baseScene = {}, sentence = '', actionType = 'help' } = {}) {
  const resolved = extractSceneObjectFromSentence(sentence, memory)
  const rawLabel = firstPresent(
    choice.objectName,
    choice.targetObject?.label,
    choice.prop?.label,
    memory.problemObject,
    memory.actionObject,
    memory.goalObject,
    memory.needObject,
    baseScene.target?.label,
    baseScene.prop?.label,
    choice.label,
  )
  const normalized = resolved.primary || normalizeSceneEntity(rawLabel)
  const label = normalized?.label || ''
  const prop = propFromNoun(label, sentence, actionType)
  return {
    key: resolved.propKey || choice.objectKey || prop.key || normalized?.key || '',
    label: label || '',
    icon: choice.icon || choice.image || prop.icon,
    type: choice.objectType || baseScene.target?.type || (/\b(friend|helper|robot|animal|puppy|bird|teacher|coach|captain|officer|firefighter)\b/i.test(label) ? 'character' : 'object'),
    objectClass: choice.objectClass || choice.capabilityClass || baseScene.target?.objectClass || null,
  }
}

function storyMemoryFromBaseScene(baseScene = {}) {
  return baseScene.memory || {}
}

function canonicalSceneFromBase({
  baseScene,
  mode = 'finalPlayback',
  storyContext = {},
  selectedChoice = null,
  sentence = '',
  beat = '',
  activePage = 0,
  storyMemory = {},
  level3State = null,
} = {}) {
  const memory = { ...storyMemoryFromBaseScene(baseScene), ...storyMemory }
  const sceneSentence = cleanText(sentence || baseScene.sentence || selectedChoice?.label)
  const sceneBeat = beat || baseScene.beat || selectedChoice?.beat || 'story'
  const sentenceObject = extractSceneObjectFromSentence(sceneSentence, memory)
  const actionType = actionFamilyFromVerb(
    sentenceObject.actionType || selectedChoice?.actionType || selectedChoice?.label || baseScene.actionVerb,
    sceneSentence,
    sceneBeat,
  ) || baseScene.actionFamily || 'help'
  const targetObject = targetObjectFromSources({ choice: selectedChoice || {}, memory, baseScene, sentence: sceneSentence, actionType })
  const problemKind = sceneBeat === 'problem' || sceneBeat === 'attempt' || sceneBeat === 'climaxAction'
    ? problemKindFromChoice(selectedChoice || {}, sceneSentence)
    : null
  const problemState = problemKind ? { kind: problemKind, visual: `${problemKind}-${targetObject.key}` } : null
  const resultState = sceneBeat === 'climaxAction' || sceneBeat === 'solution' || sceneBeat === 'endingFeeling'
    ? resultStateForProblem(problemState, actionType)
    : null
  const emotion = endingPoseFromFeeling(firstPresent(memory.rewardFeeling, memory.feeling, level3State?.reward?.feeling), sceneSentence)
  const themeFamily = baseScene.background || backgroundFromTheme(storyContext.theme, memory, sceneSentence)
  const subThemeId = subThemeFromContext(storyContext, level3State?.subThemeId)
  const themeIdentity = themeIdentityFromContext(storyContext, memory, themeFamily, subThemeId)
  const studentRole = studentRoleFromContext(storyContext, memory)
  const helper = helperFromContext(storyContext, memory, sceneSentence)

  const rawScene = {
    id: `${mode}-${sceneBeat}-${baseScene.id || selectedChoice?.id || 'scene'}`,
    mode,
    beat: sceneBeat,
    sentence: sceneSentence,
    pageIndex: activePage ?? 0,
    activePage: activePage ?? 0,
    themeId: themeIdentity.themeId,
    themeIdentity,
    themeFamily,
    subThemeId,
    studentName: studentNameFromContext(storyContext, memory),
    studentRole,
    helper,
    companion: memory.caredAbout ? supportingCharacterFromText(memory.caredAbout, 'companion') : null,
    targetObject,
    prop: targetObject,
    actionType,
    actionVerb: baseScene.actionVerb || selectedChoice?.label || actionType,
    problemState,
    resultState,
    feeling: emotion.pose || 'happy',
    setting: firstPresent(memory.mainPlace, memory.placeObject, storyContext.setting?.label, storyContext.selectedSetting?.label, ''),
    selectedChoice,
    storyMemory: memory,
    sourceScene: baseScene,
  }

  const validation = validateAndRepairCartoonScene(rawScene)
  const scene = validation.repaired
  return {
    ...scene,
    validation,
    themeStyle: themeStyleForScene(scene.themeFamily, scene.subThemeId),
    layout: layoutForSceneMode(mode),
    timeline: timelineForAction(scene.actionType, { mode }),
    facialExpressions: expressionArcForScene(scene.actionType, scene.feeling),
  }
}

export function buildStoryScene(input = {}) {
  const storyPlan = input.storyItem?.storyPlan || input.storyContext?.storyPlan || null
  if (storyPlan) {
    const storyLine = {
      ...input.storyItem,
      text: input.sentence || input.storyItem?.text || input.storyItem?.sentence || '',
      beat: input.beat || input.storyItem?.beat || '',
    }
    const sceneScript = buildSceneScriptFromStoryLine(storyPlan, storyLine, input.activePage || 0)
    const themeIdentity = themeIdentityFromContext(
      input.storyContext || {},
      input.storyMemory || input.storyItem?.level3StoryMemory || {},
      sceneScript.themeFamily,
      sceneScript.subThemeId,
    )
    return {
      id: sceneScript.sceneId,
      mode: input.mode || sceneScript.mode,
      beat: sceneScript.beat,
      sentence: sceneScript.sentence,
      pageIndex: sceneScript.pageIndex,
      themeId: storyPlan.themeIdentity?.themeId || sceneScript.themeId || themeIdentity.themeId,
      themeIdentity: storyPlan.themeIdentity || themeIdentity,
      themeFamily: sceneScript.themeFamily,
      subThemeId: sceneScript.subThemeId,
      backgroundKey: sceneScript.backgroundKey,
      stage: sceneScript.stage,
      studentName: sceneScript.studentName,
      studentRole: sceneScript.studentRole,
      helper: sceneScript.helper,
      prop: sceneScript.prop,
      targetObject: sceneScript.targetObject,
      actionType: sceneScript.actionType,
      storyPlan,
      sceneScript,
      validation: { ok: true, errors: [] },
      themeStyle: themeStyleForScene(sceneScript.themeFamily, sceneScript.subThemeId),
      layout: layoutForSceneMode(input.mode || sceneScript.mode),
      timeline: timelineForAction(sceneScript.actionType, { mode: input.mode || sceneScript.mode }),
      facialExpressions: expressionArcForScene(sceneScript.actionType, storyPlan.ending?.feeling || 'happy'),
    }
  }
  const baseScene = input.baseScene || animationSceneFromStoryMemory({
    storyItem: input.storyItem || input.selectedChoice || {},
    storyContext: input.storyContext || {},
    sentence: input.sentence || input.selectedChoice?.label || '',
    beat: input.beat || input.selectedChoice?.beat || '',
    activePage: input.activePage || 0,
  })
  return canonicalSceneFromBase({ ...input, baseScene })
}

export function sceneFromTwoChoiceSelection(choice = {}, storyContext = {}) {
  return buildStoryScene({
    mode: 'twoChoice',
    selectedChoice: choice,
    storyItem: choice,
    storyContext,
    sentence: choice.builtSentence || choice.sentence || choice.label,
    beat: choice.beat,
  })
}

export function sceneFromEyeGazeSelection(choice = {}, storyContext = {}) {
  return buildStoryScene({
    mode: 'eyeGaze',
    selectedChoice: choice,
    storyItem: choice,
    storyContext,
    sentence: choice.builtSentence || choice.sentence || choice.label,
    beat: choice.beat,
  })
}

export function sceneFromLevel3Sentence(level3StoryState = {}, currentBeat = '', currentSentence = '') {
  const structuredState = level3StoryState.careSubject
    ? level3StoryState
    : structuredStateFromLevel3Memory(level3StoryState.level3StoryMemory || level3StoryState.storyMemory || level3StoryState)
  const memory = level3StoryState.level3StoryMemory || level3StoryState.storyMemory || level3StoryState
  return buildStoryScene({
    mode: 'level3',
    storyItem: {
      beat: currentBeat,
      text: currentSentence,
      level3StoryMemory: memory,
    },
    storyContext: {
      name: structuredState.studentName || memory.studentName,
      theme: {
        id: structuredState.themeId,
        subThemeId: structuredState.subThemeId,
        resolvedFamilyKey: structuredState.themeFamily,
      },
    },
    sentence: currentSentence,
    beat: currentBeat,
    storyMemory: memory,
    level3State: structuredState,
  })
}

export function sceneFromFinalStoryLine(storyLine = {}, storyMemory = {}, storyContext = {}) {
  return buildStoryScene({
    mode: 'finalPlayback',
    storyItem: storyLine,
    storyContext,
    sentence: storyLine.polishedText || storyLine.text || storyLine.builtSentence || '',
    beat: storyLine.beat,
    activePage: storyLine.pageIndex ?? storyLine.index ?? 0,
    storyMemory,
  })
}

import { createEmptySceneScript } from './cartoonSceneTypes.js'
import { choreographyForAction } from './cartoonChoreography.js'
import { costumeKeyForRole } from './costumes/costumeRegistry.js'
import { repairSeasonalBackground } from './backgrounds/visualThemeRules.js'

function clean(value = '') {
  return String(value || '').replace(/\s+/g, ' ').trim()
}

function defaultSettingForTheme(identity = {}) {
  if (identity?.themeId === 'rescueMission' || identity?.subThemeId === 'rescueMission') return 'rescue base'
  if (identity?.themeId === 'holiday' || identity?.subThemeId === 'holidayGeneric') return 'holiday market'
  if (identity?.themeId === 'christmas' || identity?.subThemeId === 'christmas') return 'Christmas market'
  if (identity?.themeFamily === 'community') return 'meeting spot'
  return 'stage'
}

function beatSceneDetails(storyPlan = {}, line = {}) {
  const beat = line.beat || 'story'
  const chainScene = storyPlan.scene || storyPlan.problem?.scene || {}
  const problemProp = {
    key: chainScene.propKey || storyPlan.problem?.objectKey,
    label: storyPlan.problem?.objectLabel,
    stateStart: chainScene.stateStart || storyPlan.problem?.state || 'ready',
    stateEnd: chainScene.stateEnd || 'found',
    location: storyPlan.problem?.locationLabel || storyPlan.problem?.location,
  }
  const details = {
    backgroundKey: storyPlan.setting?.backgroundKey || chainScene.backgroundKey || 'cityStreet',
    prop: { ...problemProp, visible: false },
    actionType: 'intro',
    helperVisible: false,
  }
  if (beat === 'goal') {
    const isCrosswalkSafety = storyPlan.goal?.actionKey === 'makeSafe' && storyPlan.goal?.objectKey === 'crosswalk'
    const isCastleProtect = storyPlan.goal?.actionKey === 'protect' && storyPlan.goal?.objectKey === 'castle'
    const goalBackground = isCrosswalkSafety
      ? 'crosswalkCorner'
      : isCastleProtect || storyPlan.themeIdentity?.themeFamily === 'castle'
        ? 'castleGate'
        : details.backgroundKey
    return {
      ...details,
      backgroundKey: goalBackground,
      prop: {
        ...problemProp,
        key: isCastleProtect && !['shield', 'castleGate'].includes(problemProp.key) ? 'shield' : problemProp.key,
        visible: true,
        stateStart: 'ready',
        stateEnd: 'ready',
      },
      actionType: storyPlan.goal?.actionKey === 'makeSafe' ? 'makeSafe' : storyPlan.goal?.actionKey === 'protect' ? 'protect' : 'goal',
    }
  }
  if (beat === 'problem') {
    return {
      ...details,
      backgroundKey: chainScene.backgroundKey || details.backgroundKey,
      prop: { ...problemProp, visible: true },
      actionType: 'noticeProblem',
    }
  }
  if (beat === 'helper') {
    return { ...details, actionType: 'help', helperVisible: true }
  }
  if (beat === 'attempt') {
    return {
      ...details,
      backgroundKey: chainScene.backgroundKey || details.backgroundKey,
      prop: { ...problemProp, visible: true },
      actionType: /search|look|check/i.test(storyPlan.attempt?.sentence) ? 'search' : chainScene.actionType || 'help',
      helperVisible: true,
    }
  }
  if (beat === 'climaxAction') {
    return {
      ...details,
      backgroundKey: chainScene.backgroundKey || details.backgroundKey,
      prop: { ...problemProp, visible: true, stateStart: storyPlan.climax?.stateStart || problemProp.stateStart, stateEnd: storyPlan.climax?.stateEnd || problemProp.stateEnd },
      actionType: storyPlan.climax?.actionKey || chainScene.actionType || 'find',
      helperVisible: true,
    }
  }
  if (beat === 'solution' || beat === 'endingFeeling') {
    const solutionAction = storyPlan.solution?.actionKey
      || storyPlan.scene?.actionType
      || chainScene.actionType
      || 'celebrate'
    return {
      ...details,
      backgroundKey: chainScene.backgroundKey || details.backgroundKey,
      prop: { ...problemProp, visible: beat === 'solution', stateStart: problemProp.stateEnd, stateEnd: problemProp.stateEnd },
      actionType: beat === 'endingFeeling' ? 'celebrate' : solutionAction,
      helperVisible: true,
    }
  }
  if (beat === 'setting') return { ...details, actionType: 'setting' }
  if (beat === 'hero') return { ...details, actionType: 'intro' }
  return details
}

export function buildSceneScriptFromStoryLine(storyPlan = {}, line = {}, pageIndex = 0) {
  const sentence = clean(line.text || line.sentence)
  const beat = line.beat || 'story'
  const details = beatSceneDetails(storyPlan, line)
  const actionType = details.actionType === 'goal' ? 'help' : details.actionType
  const backgroundKey = repairSeasonalBackground(details.backgroundKey, {
    themeIdentity: storyPlan.themeIdentity,
    sentence,
    beat,
    storyPlan,
    propKey: details.prop.key,
    actionType,
  })
  const choreography = choreographyForAction(actionType)
  const firstFrame = choreography[0] || {}
  const lastFrame = choreography[choreography.length - 1] || firstFrame
  const studentName = storyPlan.meta?.studentName || storyPlan.studentName || 'Student'
  const helperLabel = storyPlan.helper?.label || 'classroom teacher'
  const script = createEmptySceneScript({
    sceneId: `story-plan__${pageIndex}__${beat}__${backgroundKey}__${details.prop.key || 'noProp'}`,
    mode: 'finalPlayback',
    beat,
    sentence,
    themeFamily: storyPlan.themeIdentity?.themeFamily || 'community',
    subThemeId: storyPlan.themeIdentity?.subThemeId || '',
    pageIndex,
    setting: storyPlan.setting?.label || '',
    themeId: storyPlan.themeIdentity?.themeId || '',
    stage: backgroundKey,
    backgroundKey,
    studentName,
    studentRole: storyPlan.hero?.role || 'story helper',
    studentCostume: storyPlan.hero?.costumeKey || costumeKeyForRole(storyPlan.hero?.role || '', 'explorerHat'),
    student: {
      name: studentName,
      role: storyPlan.hero?.role || 'story helper',
      entityType: storyPlan.hero?.entityType || 'humanRole',
      actorKey: storyPlan.hero?.actorKey || 'student',
      renderMode: storyPlan.hero?.renderMode || 'humanCostume',
      costume: storyPlan.hero?.costumeKey || costumeKeyForRole(storyPlan.hero?.role || '', 'explorerHat'),
      poseStart: firstFrame.studentPose || 'idle',
      poseEnd: lastFrame.studentPose || 'proud',
      emotionStart: beat === 'problem' ? 'worried' : 'curious',
      emotionEnd: beat === 'problem' ? 'worried' : 'happy',
    },
    helper: {
      label: helperLabel,
      role: storyPlan.helper?.role || helperLabel,
      type: 'helper',
      costume: storyPlan.helper?.costumeKey || costumeKeyForRole(`${helperLabel} ${storyPlan.themeIdentity?.themeFamily || ''}`, 'schoolBackpack'),
      action: firstFrame.helperPose || 'point',
      emotionStart: beat === 'problem' ? 'worried' : 'neutral',
      emotionEnd: 'happy',
    },
    prop: {
      type: details.prop.visible ? details.prop.key : null,
      key: details.prop.key,
      label: details.prop.label || '',
      stateStart: details.prop.stateStart || 'ready',
      stateEnd: details.prop.stateEnd || 'ready',
      location: details.prop.location || storyPlan.setting?.label || 'stage',
      visible: details.prop.visible,
    },
    targetObject: details.prop.visible ? {
      key: details.prop.key,
      label: details.prop.label,
      type: details.prop.key,
    } : null,
    targetObjectLabel: details.prop.visible ? details.prop.label : '',
    targetObjectKey: details.prop.visible ? details.prop.key : '',
    targetObjectType: details.prop.visible ? details.prop.key : '',
    propKey: details.prop.visible ? details.prop.key : '',
    propLabel: details.prop.visible ? details.prop.label : '',
    propStateStart: details.prop.stateStart || 'ready',
    propStateEnd: details.prop.stateEnd || 'ready',
    actionType,
    problemState: details.prop.stateStart || '',
    resultState: details.prop.stateEnd || '',
    feeling: storyPlan.ending?.feeling || '',
    choreographyKey: `${actionType}MiniScene`,
    action: {
      family: actionType,
      choreography: `${actionType}MiniScene`,
      verb: storyPlan.scene?.actionType || actionType,
    },
    framePlan: choreography,
    visibleCharacters: {
      student: true,
      helper: details.helperVisible,
      companion: false,
      targetObject: Boolean(details.prop.visible && details.prop.key),
    },
    timing: {
      durationMs: 5400,
      frameCount: choreography.length,
    },
    storyPlan,
  })
  script.cameraPlan = [...new Set(choreography.map((frame) => frame.camera).filter(Boolean))]
  return script
}

export function buildSceneScriptFromStoryPlan(storyPlan = {}, beat = 'story', pageIndex = 0) {
  const lineMap = {
    intro: `This is ${storyPlan.meta?.studentName || 'Student'}.`,
    hero: `${storyPlan.meta?.studentName || 'Student'} is a ${storyPlan.hero?.label || 'story helper'}.`,
    setting: `${storyPlan.meta?.studentName || 'Student'} is at the ${storyPlan.setting?.label || defaultSettingForTheme(storyPlan.themeIdentity)}.`,
    goal: storyPlan.goal?.sentence,
    problem: storyPlan.problem?.sentence,
    helper: `${storyPlan.helper?.label || 'classroom teacher'} came to help.`,
    attempt: storyPlan.attempt?.sentence,
    climaxAction: storyPlan.climax?.sentence,
    solution: storyPlan.solution?.sentence,
    endingFeeling: storyPlan.ending?.sentence,
  }
  return buildSceneScriptFromStoryLine(storyPlan, { beat, text: lineMap[beat] || '' }, pageIndex)
}

import { costumeForRole, labelFromPlanEntity, resolveBackgroundKey, resolvePropKey } from './storybookArtRegistry.js'
import { storybookActorAssetBaseKey } from './storybookActorAssetKeys.js'
import { storybookObjectAssetKey } from './storybookPropAssetKeys.js'
import { pageBeatFromIndex, storybookTimelineFor } from './storybookTimeline.js'
import { resolveThemeIdentity } from '../../storyEngine/themeIdentity.js'

const clean = (value = '') => String(value || '').replace(/\s+/g, ' ').trim()

const ACTION_BY_GOAL = {
  makeSafe: 'makeSafe',
  protect: 'protect',
  repair: 'fix',
  fix: 'fix',
  clean: 'clean',
  find: 'find',
  give: 'give',
  feed: 'feed',
  open: 'open',
  build: 'build',
  read: 'read',
  count: 'count',
  dance: 'dance',
  score: 'score',
  pull: 'pull',
  push: 'push',
  place: 'place',
  wrap: 'wrap',
  solve: 'solve',
  rescue: 'rescue',
}

function actionForBeat(storyPlan = {}, beat = 'story') {
  if (beat === 'problem') return 'noticeProblem'
  if (beat === 'helper') return 'help'
  if (beat === 'attempt') return storyPlan.scene?.actionType || storyPlan.attempt?.actionKey || 'search'
  if (beat === 'climaxAction') return storyPlan.climax?.actionKey || storyPlan.scene?.actionType || 'find'
  if (beat === 'solution') return storyPlan.solution?.actionKey || storyPlan.scene?.actionType || ACTION_BY_GOAL[storyPlan.goal?.actionKey] || 'help'
  if (beat === 'endingFeeling') return 'celebrate'
  if (beat === 'goal') return ACTION_BY_GOAL[storyPlan.goal?.actionKey] || 'goal'
  if (beat === 'setting') return 'setting'
  return 'intro'
}

function textForBeat(storyPlan = {}, beat = 'story', line = {}) {
  if (line.text || line.sentence || line.polishedText) return clean(line.polishedText || line.text || line.sentence)
  const studentName = storyPlan.meta?.studentName || storyPlan.studentName || 'Student'
  const setting = storyPlan.setting?.label || 'storybook place'
  const helper = storyPlan.helper?.label || 'story helper'
  const map = {
    hero: `${studentName} is ${storyPlan.hero?.label || 'ready to help'}.`,
    setting: `${studentName} is at the ${setting}.`,
    goal: storyPlan.goal?.sentence || `${studentName} has a goal.`,
    problem: storyPlan.problem?.sentence || 'Something needs help.',
    helper: `${helper} comes to help.`,
    attempt: storyPlan.attempt?.sentence || `${studentName} and ${helper} try a plan.`,
    climaxAction: storyPlan.climax?.sentence || 'The important clue appears.',
    solution: storyPlan.solution?.sentence || `${studentName} solves the problem.`,
    endingFeeling: storyPlan.ending?.sentence || `${studentName} feels proud.`,
  }
  return clean(map[beat] || storyPlan.goal?.sentence || `${studentName} begins the story.`)
}

function propForBeat(storyPlan = {}, beat = 'story') {
  const scene = storyPlan.scene || storyPlan.problem?.scene || {}
  const visible = ['problem', 'attempt', 'climaxAction', 'solution'].includes(beat)
  const isGoalBeat = beat === 'goal'
  const rawKey = isGoalBeat
    ? storyPlan.goal?.objectKey || scene.propKey || storyPlan.problem?.objectKey || 'clueCard'
    : scene.propKey || storyPlan.problem?.objectKey || storyPlan.goal?.objectKey || 'clueCard'
  const key = resolvePropKey(rawKey)
  return {
    key,
    sourceKey: rawKey,
    label: isGoalBeat
      ? storyPlan.goal?.objectLabel || storyPlan.goal?.objectKey || storyPlan.problem?.objectLabel || key
      : storyPlan.problem?.objectLabel || storyPlan.goal?.objectLabel || storyPlan.goal?.objectKey || key,
    assetKey: storybookObjectAssetKey(rawKey, isGoalBeat
      ? storyPlan.goal?.objectLabel || storyPlan.goal?.objectKey || storyPlan.problem?.objectLabel || key
      : storyPlan.problem?.objectLabel || storyPlan.goal?.objectLabel || storyPlan.goal?.objectKey || key),
    visible,
    state: beat === 'problem'
      ? storyPlan.problem?.state || scene.stateStart || 'problem'
      : beat === 'solution'
        ? scene.stateEnd || storyPlan.climax?.stateEnd || 'resolved'
        : scene.stateStart || storyPlan.problem?.state || 'ready',
    location: storyPlan.problem?.locationLabel || storyPlan.problem?.location || storyPlan.setting?.label || 'stage',
  }
}

function planForScene(storyPlan = {}, line = {}) {
  const linePlan = line?.storyPlan || {}
  const storyBook = storyPlan.storyBook || line.storyBook || linePlan.storyBook || line.storyBookPage?.storyBook
  const storyBlueprint = storyPlan.storyBlueprint
    || line.storyBlueprint
    || linePlan.storyBlueprint
    || storyBook?.storyBlueprint
  const themeMeta = storyPlan.themeIdentity
    || line.themeIdentity
    || linePlan.themeIdentity
    || storyBlueprint?.theme_identity
    || storyPlan.theme
    || line.theme
    || linePlan.theme
    || storyPlan
  const themeIdentity = resolveThemeIdentity(themeMeta)
  const settingLabel = storyPlan.setting?.label
    || linePlan.setting?.label
    || storyBlueprint?.setting
    || line.storyBookPage?.imagePrompt?.setting
  const problemObjectLabel = storyPlan.problem?.objectLabel
    || linePlan.problem?.objectLabel
    || line.problemObjectLabel
    || storyBlueprint?.problem_object
  const problemObjectKey = storyPlan.problem?.objectKey
    || linePlan.problem?.objectKey
    || line.problemObjectKey
    || line.propKey
  const problemState = storyPlan.problem?.state
    || linePlan.problem?.state
    || line.problemState
    || storyBlueprint?.problem_state
  return {
    ...linePlan,
    ...storyPlan,
    themeIdentity,
    storyBook,
    storyBlueprint,
    setting: {
      ...(linePlan.setting || {}),
      ...(storyPlan.setting || {}),
      ...(settingLabel && !(storyPlan.setting?.label || linePlan.setting?.label) ? { label: settingLabel } : {}),
    },
    problem: {
      ...(linePlan.problem || {}),
      ...(storyPlan.problem || {}),
      ...(problemObjectLabel && !(storyPlan.problem?.objectLabel || linePlan.problem?.objectLabel) ? { objectLabel: problemObjectLabel } : {}),
      ...(problemObjectKey && !(storyPlan.problem?.objectKey || linePlan.problem?.objectKey) ? { objectKey: problemObjectKey } : {}),
      ...(problemState && !(storyPlan.problem?.state || linePlan.problem?.state) ? { state: problemState } : {}),
    },
    scene: {
      ...(line.scene || {}),
      ...(linePlan.scene || {}),
      ...(storyPlan.scene || {}),
    },
  }
}

export function buildStorybookScenePlan({
  storyPlan = {},
  line = {},
  pageIndex = 0,
  mode = 'finalPlayback',
} = {}) {
  const beat = line.beat || pageBeatFromIndex(pageIndex)
  const plan = planForScene(storyPlan, line)
  const actionKey = actionForBeat(plan, beat)
  const studentName = plan.meta?.studentName || plan.studentName || 'Student'
  const heroRole = labelFromPlanEntity(plan.hero, 'story helper')
  const helperRole = labelFromPlanEntity(plan.helper, 'story friend')
  const studentActor = {
    name: studentName,
    label: studentName,
    assetLabel: heroRole,
    role: heroRole,
    costume: plan.hero?.costumeKey || costumeForRole(heroRole, 'explorer'),
    actorKey: plan.hero?.actorKey || 'student',
    entityType: plan.hero?.entityType || 'humanRole',
  }
  const helperActor = {
    label: helperRole,
    assetLabel: helperRole,
    role: plan.helper?.role || helperRole,
    costume: plan.helper?.costumeKey || costumeForRole(helperRole, 'helper'),
    actorKey: plan.helper?.actorKey || plan.helper?.role || helperRole,
    visible: ['helper', 'attempt', 'climaxAction', 'solution', 'endingFeeling'].includes(beat),
  }
  studentActor.assetBaseKey = storybookActorAssetBaseKey(studentActor, 'hero')
  helperActor.assetBaseKey = storybookActorAssetBaseKey(helperActor, 'helper')
  const prop = propForBeat(plan, beat)
  const backgroundKey = resolveBackgroundKey(plan)

  return {
    sceneId: `storybook-${pageIndex}-${beat}-${backgroundKey}-${prop.key}`,
    mode,
    beat,
    pageIndex,
    sentence: textForBeat(plan, beat, line),
    backgroundKey,
    themeFamily: plan.themeIdentity?.themeFamily || 'storybook',
    themeId: plan.themeIdentity?.themeId || '',
    subThemeId: plan.themeIdentity?.subThemeId || '',
    settingLabel: plan.setting?.label || '',
    actionKey,
    student: studentActor,
    helper: helperActor,
    prop,
    spriteRigPack: plan.spriteRigPack,
    feeling: plan.ending?.feeling || 'proud',
    timeline: storybookTimelineFor({ storyPlan: plan, beat, actionKey, mode }),
    storyPlan: plan,
  }
}

export function buildStorybookPages(storyPlan = {}, storyLines = []) {
  if (Array.isArray(storyLines) && storyLines.length) {
    return storyLines.map((line, index) => ({
      ...line,
      beat: line.beat || pageBeatFromIndex(index),
      text: clean(line.polishedText || line.text || line.sentence),
    }))
  }
  return [
    'hero',
    'setting',
    'goal',
    'problem',
    'helper',
    'attempt',
    'climaxAction',
    'solution',
    'endingFeeling',
  ].map((beat, index) => ({
    beat,
    pageIndex: index,
    text: textForBeat(storyPlan, beat),
  }))
}

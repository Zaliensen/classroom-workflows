import { timelineForSceneScript } from './cartoonTimeline'
import { beatRulesFor } from './sceneBeats'
import { stageLayoutForScene } from './sceneBlocking'
import { parseSceneIntent } from './sceneIntentParser'

function stableSceneId(script = {}) {
  return [
    script.mode || 'scene',
    script.pageIndex ?? 0,
    script.beat || 'story',
    script.backgroundKey || 'stage',
    script.propKey || 'no-prop',
    script.actionType || 'action',
    String(script.sentence || '').slice(0, 42).replace(/[^a-z0-9]+/gi, '-'),
  ].join('__')
}

function propEntry(script = {}, intent = {}) {
  if (!script.visibleCharacters?.targetObject || !script.propKey) return []
  return [{
    id: `${script.propKey}-${script.pageIndex ?? 0}`,
    key: script.propKey,
    label: script.propLabel || script.prop?.label || script.targetObjectLabel || intent.objectLabel || script.propKey,
    stateStart: script.propStateStart || script.prop?.stateStart || intent.problemState || 'ready',
    stateEnd: script.propStateEnd || script.prop?.stateEnd || 'ready',
    role: 'target',
  }]
}

export function directScene(sceneScript = {}) {
  const intent = parseSceneIntent(sceneScript)
  const timeline = timelineForSceneScript(sceneScript)
  const rules = beatRulesFor(sceneScript.beat)
  const actors = [
    {
      id: 'student',
      type: 'student',
      visible: true,
      role: sceneScript.studentRole,
      costume: sceneScript.studentCostume,
      emotionStart: sceneScript.student?.emotionStart,
      emotionEnd: sceneScript.student?.emotionEnd,
    },
    {
      id: 'helper',
      type: 'helper',
      visible: Boolean(sceneScript.visibleCharacters?.helper),
      role: sceneScript.helper?.role || sceneScript.helper?.label,
      costume: sceneScript.helper?.costume,
      emotionStart: sceneScript.helper?.emotionStart,
      emotionEnd: sceneScript.helper?.emotionEnd,
    },
    {
      id: 'companion',
      type: 'companion',
      visible: Boolean(sceneScript.visibleCharacters?.companion),
      role: sceneScript.companion?.label,
      emotionStart: sceneScript.companion?.emotionStart,
      emotionEnd: sceneScript.companion?.emotionEnd,
    },
  ]
  const actionTimeline = timeline.frames.map((frame, index) => ({
    ...frame,
    phase: frame.phase || ['setup', 'anticipation', 'actionStart', 'actionPeak', 'objectChange', 'reaction'][Math.min(index, 5)] || 'reaction',
    studentExpression: frame.studentExpression || sceneScript.student?.emotionEnd || 'happy',
    helperExpression: frame.helperExpression || sceneScript.helper?.emotionEnd || 'happy',
  }))
  const stageLayout = stageLayoutForScene(sceneScript, actionTimeline)

  return {
    sceneId: stableSceneId(sceneScript),
    pageIndex: sceneScript.pageIndex ?? 0,
    beat: sceneScript.beat,
    backgroundKey: sceneScript.backgroundKey,
    cameraPlan: stageLayout.camera,
    stageLayout,
    actors,
    props: propEntry(sceneScript, intent),
    actionTimeline,
    objectTimeline: actionTimeline.map((frame) => ({
      phase: frame.phase,
      propState: frame.propState || sceneScript.propStateStart || 'ready',
    })),
    emotionTimeline: actionTimeline.map((frame) => ({
      phase: frame.phase,
      student: frame.studentExpression,
      helper: frame.helperExpression,
    })),
    caption: sceneScript.sentence,
    rules,
    intent,
    durationMs: timeline.durationMs,
    frameDurationMs: timeline.frameDurationMs,
  }
}

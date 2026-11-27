import React, { useEffect, useMemo } from 'react'
import ActionEffect from './ActionEffect'
import CameraDirector from './CameraDirector'
import CaptionStrip from './CaptionStrip'
import SceneEffects from './sceneEffects'
import StageBackground from './StageBackground'
import CompanionActor from './actors/CompanionActor'
import HelperActor from './actors/HelperActor'
import StudentActor from './actors/StudentActor'
import PropActor from './props/PropActor'
import { validateCartoonSceneScript } from './cartoonValidation'
import { directScene } from './sceneDirector'
import { sceneScriptFromStoryScene } from './storySceneScript'
import { useSceneTimeline } from './useSceneTimeline'
import './storyAnimations.css'

function scriptFromProps({ sceneScript, storyScene, mode }) {
  if (sceneScript) return sceneScript
  return sceneScriptFromStoryScene(storyScene || {}, mode ? { mode } : {})
}

function cartoonDebugOverlayEnabled() {
  if (typeof import.meta === 'undefined' || !import.meta.env?.DEV) return false
  if (typeof window === 'undefined') return false
  return window.localStorage?.getItem('storyApp:cartoonDebugOverlay') === 'true'
}

export default function CartoonTheater({
  sceneScript = null,
  storyScene = null,
  mode = '',
  compact = false,
  isReading = false,
  showCaption = true,
  autoPlay = true,
}) {
  const script = useMemo(
    () => scriptFromProps({ sceneScript, storyScene, mode }),
    [mode, sceneScript, storyScene],
  )
  const directedScene = useMemo(() => directScene(script), [script])
  const validation = useMemo(() => validateCartoonSceneScript(script), [script])
  const isDev = typeof import.meta !== 'undefined' && import.meta.env?.DEV
  const showCartoonDebugOverlay = cartoonDebugOverlayEnabled()
  const shouldAnimate = autoPlay && script.mode !== 'eyeGaze' && !compact
  const reducedMotion = typeof window !== 'undefined'
    && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  const { currentFrameIndex, currentPhase, timelineFrames, shouldStepFrames } = useSceneTimeline(directedScene, {
    autoPlay: shouldAnimate,
    compact,
    reducedMotion,
  })
  const frames = compact || !shouldAnimate
    ? [timelineFrames[timelineFrames.length - 1] || timelineFrames[0] || {}]
    : timelineFrames

  useEffect(() => {
    if (!isDev || validation.ok) return
    console.warn('[CartoonTheater] Scene script repaired or needs review', {
      errors: validation.errors,
      page: script.pageIndex,
      beat: script.beat,
      sentence: script.sentence,
      backgroundKey: script.backgroundKey,
      propKey: script.propKey,
      actionType: script.actionType,
      visibleCharacters: script.visibleCharacters,
    })
  }, [isDev, script, validation])

  return (
    <section
      className={`cartoon-theater cartoon-theater--${script.mode} cartoon-theater--${script.themeFamily} cartoon-theater--stage-${script.stage} ${compact ? 'cartoon-theater--compact' : ''} ${isReading ? 'cartoon-theater--reading' : ''} ${shouldAnimate ? 'cartoon-theater--animate' : 'cartoon-theater--still'}`}
      data-cartoon-theater="true"
      data-directed-scene-id={directedScene.sceneId}
      data-scene-mode={script.mode}
      data-scene-beat={script.beat}
      data-background-key={script.backgroundKey}
      data-theme-id={script.themeId || ''}
      data-sub-theme-id={script.subThemeId || ''}
      data-student-visible="true"
      data-helper-visible={script.visibleCharacters?.helper ? 'true' : 'false'}
      data-companion-visible={script.visibleCharacters?.companion ? 'true' : 'false'}
      data-prop-key={script.propKey || ''}
      data-prop-label={script.propLabel || ''}
      data-secondary-prop-key={script.secondaryPropKey || ''}
      data-prop-state={script.prop?.stateStart || ''}
      data-prop-state-start={script.propStateStart || script.prop?.stateStart || ''}
      data-prop-state-end={script.propStateEnd || script.prop?.stateEnd || ''}
      data-action={script.action.family}
      data-action-type={script.actionType}
      data-choreography-key={script.choreographyKey}
      data-frame-count={directedScene.actionTimeline.length}
      data-current-frame-index={currentFrameIndex}
      data-current-frame-phase={currentPhase}
      data-valid={validation.ok ? 'true' : 'false'}
      style={{
        '--scene-duration': `${directedScene.durationMs}ms`,
        '--frame-duration': `${directedScene.frameDurationMs}ms`,
        '--student-x': `${directedScene.stageLayout.student.x}%`,
        '--helper-x': `${directedScene.stageLayout.helper.x}%`,
        '--prop-x': `${directedScene.stageLayout.prop.x}%`,
        '--prop-scale': directedScene.stageLayout.prop.scale,
      }}
      aria-label={`Cartoon scene: ${script.sentence || 'story scene'}`}
    >
      <StageBackground stage={script.stage} themeFamily={script.themeFamily} />
      <div className="cartoon-theater__stage">
        {frames.map((frame, index) => {
          const isLast = index === frames.length - 1
          const isActive = !shouldStepFrames || index === currentFrameIndex
          return (
            <div
              key={`${script.beat}-${script.action.family}-${frame.index ?? index}`}
              className={`cartoon-theater__frame ${isLast ? 'cartoon-theater__frame--last' : ''} ${isActive ? 'cartoon-theater__frame--active' : ''}`}
              data-action-frame={frame.index ?? index}
              data-frame-phase={frame.phase || ''}
              data-frame-active={isActive ? 'true' : 'false'}
              data-student-pose={frame.studentPose || ''}
              data-student-expression={frame.studentExpression || script.student?.emotionEnd || ''}
              data-helper-pose={script.visibleCharacters?.helper ? frame.helperPose || '' : 'offstage'}
              data-prop-state={frame.propState || script.prop?.stateStart || ''}
              data-camera={frame.camera || 'wide'}
              style={{
                '--frame-index': index,
                animationDuration: shouldAnimate ? `${directedScene.frameDurationMs}ms` : '1ms',
              }}
            >
              <CameraDirector camera={frame.camera || 'wide'}>
                {script.visibleCharacters?.targetObject && (
                  <div className="cartoon-theater__prop-slot">
                    <PropActor prop={script.prop} frame={frame} />
                    {script.secondaryProp && (
                      <div className="cartoon-theater__secondary-prop">
                        <PropActor prop={script.secondaryProp} frame={frame} />
                      </div>
                    )}
                  </div>
                )}
                  <div className="cartoon-theater__student-slot">
                  <StudentActor student={script.student} frame={frame} />
                </div>
                {script.visibleCharacters?.helper && (
                  <div className={`cartoon-theater__helper-slot cartoon-theater__helper-slot--${frame.helperPose || 'idle'}`}>
                    <HelperActor helper={script.helper} frame={frame} />
                  </div>
                )}
                {script.visibleCharacters?.companion && (
                  <div className="cartoon-theater__companion-slot">
                    <CompanionActor companion={script.companion} frame={frame} />
                  </div>
                )}
                <ActionEffect effect={frame.effect} actionFamily={script.action.family} />
                <SceneEffects effect={frame.effect} actionFamily={script.action.family} frame={frame} />
              </CameraDirector>
            </div>
          )
        })}
      </div>
      {showCaption && <CaptionStrip beat={script.beat} sentence={script.sentence} />}
      {isDev && showCartoonDebugOverlay && !validation.ok && (
        <div className="cartoon-theater__validation" aria-hidden="true">
          {validation.errors.slice(0, 2).map((error) => error.type).join(', ')}
        </div>
      )}
      {isDev && showCartoonDebugOverlay && (
        <pre className="cartoon-theater__debug" aria-hidden="true">
          {JSON.stringify({
            page: script.pageIndex,
            beat: script.beat,
            backgroundKey: script.backgroundKey,
            studentPose: frames[0]?.studentPose,
            helperPose: frames[0]?.helperPose,
            visibleCharacters: script.visibleCharacters,
            targetObject: script.targetObject,
            propKey: script.propKey,
            propState: frames[0]?.propState || script.prop?.stateStart,
            actionType: script.actionType,
            choreographyKey: script.choreographyKey,
            currentFrame: frames[0]?.index,
            directedSceneId: directedScene.sceneId,
          }, null, 2)}
        </pre>
      )}
    </section>
  )
}

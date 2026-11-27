import { choreographyForAction } from './cartoonChoreography.js'

const DEFAULT_DURATION_MS = 5200

export function timelineForSceneScript(sceneScript = {}) {
  const frames = choreographyForAction(sceneScript.action?.family || 'help')
  const durationMs = sceneScript.timing?.durationMs || DEFAULT_DURATION_MS
  const frameDurationMs = Math.max(450, Math.round(durationMs / Math.max(frames.length, 1)))

  return {
    durationMs,
    frameDurationMs,
    frames: frames.map((frame, index) => ({
      ...frame,
      startMs: index * frameDurationMs,
      endMs: Math.min(durationMs, (index + 1) * frameDurationMs),
    })),
  }
}

export function currentFrameForProgress(sceneScript = {}, progress = 0) {
  const timeline = timelineForSceneScript(sceneScript)
  const clamped = Math.max(0, Math.min(1, progress))
  const elapsed = clamped * timeline.durationMs
  return timeline.frames.find((frame) => elapsed >= frame.startMs && elapsed < frame.endMs)
    || timeline.frames[timeline.frames.length - 1]
    || {}
}

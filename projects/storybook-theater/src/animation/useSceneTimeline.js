import { useCallback, useEffect, useMemo, useState } from 'react'

export function useSceneTimeline(scene, { autoPlay = true, compact = false, reducedMotion = false } = {}) {
  const timelineFrames = useMemo(() => (
    scene?.actionTimeline?.length ? scene.actionTimeline : [{}]
  ), [scene])
  const [currentFrameIndex, setCurrentFrameIndex] = useState(0)
  const shouldStepFrames = autoPlay && !compact && !reducedMotion && timelineFrames.length > 1

  const restart = useCallback(() => setCurrentFrameIndex(0), [])

  useEffect(() => {
    restart()
  }, [restart, scene?.sceneId])

  useEffect(() => {
    if (!shouldStepFrames) return undefined
    const interval = window.setInterval(() => {
      setCurrentFrameIndex((index) => Math.min(index + 1, timelineFrames.length - 1))
    }, scene?.frameDurationMs || 800)
    return () => window.clearInterval(interval)
  }, [scene?.frameDurationMs, scene?.sceneId, shouldStepFrames, timelineFrames.length])

  const currentFrame = timelineFrames[currentFrameIndex] || timelineFrames[0] || {}

  return {
    currentFrame,
    currentFrameIndex,
    currentPhase: currentFrame.phase || '',
    progress: timelineFrames.length > 1 ? currentFrameIndex / (timelineFrames.length - 1) : 1,
    restart,
    isPlaying: shouldStepFrames && currentFrameIndex < timelineFrames.length - 1,
    timelineFrames,
    shouldStepFrames,
  }
}


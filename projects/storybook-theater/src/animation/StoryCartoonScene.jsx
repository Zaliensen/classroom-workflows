import React, { useMemo } from 'react'
import CartoonTheater from './CartoonTheater'
import { buildStoryScene } from './storySceneMapper'
import { sceneScriptFromStoryScene } from './storySceneScript'

export default function StoryCartoonScene({
  storyScene = null,
  mode = 'finalPlayback',
  storyItem = {},
  storyContext = {},
  sentence = '',
  beat = '',
  activePage = 0,
  compact = false,
  isReading = false,
  showCaption = false,
}) {
  const scene = useMemo(
    () => storyScene || buildStoryScene({ mode, storyItem, storyContext, sentence, beat, activePage }),
    [activePage, beat, mode, sentence, storyContext, storyItem, storyScene],
  )
  const sceneScript = useMemo(
    () => sceneScriptFromStoryScene(scene),
    [scene],
  )

  return (
    <CartoonTheater
      sceneScript={sceneScript}
      mode={mode}
      compact={compact}
      isReading={isReading}
      showCaption={showCaption}
    />
  )
}

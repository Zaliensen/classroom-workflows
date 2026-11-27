import React, { useMemo } from 'react'
import { buildStoryScene } from './storySceneMapper'
import StoryCartoonScene from './StoryCartoonScene'

function RiveSceneBoundary({ scene, isReading }) {
  if (!scene.rive?.enabled) return null

  return (
    <div className={`level3-rive-scene ${isReading ? 'level3-rive-scene--reading' : ''}`} aria-hidden="true">
      {Object.entries(scene.rive.assets).map(([layerName, asset]) => (
        <div key={layerName} className={`level3-rive-scene__layer level3-rive-scene__layer--${layerName}`} data-rive-src={asset?.src || ''} />
      ))}
    </div>
  )
}

export default function Level3AnimationEngine({
  story = [],
  activePage = 0,
  scene,
  storyItem = {},
  storyContext = {},
  activeSentence = '',
  activeBeat = '',
  isReading = false,
  soundEnabled = true,
  onPrevious,
  onNext,
  onReplay,
  onReadStory,
  onStopStory,
}) {
  const pageCount = Math.max(story.length, 1)
  const mappedScene = useMemo(
    () => buildStoryScene({
      mode: 'finalPlayback',
      baseScene: scene,
      storyItem,
      storyContext,
      sentence: activeSentence,
      beat: activeBeat,
      activePage,
    }),
    [activeBeat, activePage, activeSentence, scene, storyContext, storyItem],
  )

  return (
    <section className={`level3-animation level3-animation--${mappedScene.themeFamily} level3-animation--action-${mappedScene.actionType}`} aria-label="Story animation">
      {mappedScene.sourceScene?.rive?.enabled ? (
        <RiveSceneBoundary scene={mappedScene.sourceScene} isReading={isReading} />
      ) : (
        <StoryCartoonScene storyScene={mappedScene} mode="finalPlayback" isReading={isReading} />
      )}

      <div className="level3-animation__sentence" aria-live="polite">
        <span>Page {activePage + 1} of {pageCount}</span>
        {activeSentence || 'Your story is ready.'}
      </div>

      <div className="level3-animation__controls">
        <button type="button" onClick={onPrevious} disabled={activePage <= 0 || isReading}>Back</button>
        <button type="button" onClick={onReplay} disabled={!soundEnabled || isReading}>
          {soundEnabled ? 'Replay Page' : 'Sound Is Off'}
        </button>
        <button type="button" onClick={onNext} disabled={activePage >= pageCount - 1 || isReading}>Next</button>
        <button type="button" onClick={isReading ? onStopStory : onReadStory} disabled={!soundEnabled}>
          {isReading ? 'Stop Reading' : soundEnabled ? 'Read Full Story' : 'Sound Is Off'}
        </button>
      </div>
    </section>
  )
}

import { Suspense, lazy, useEffect, useMemo } from 'react'

const FinalStoryPlayback = lazy(() => import('../storyPlayback/FinalStoryPlayback'))
const StorybookPlayer = lazy(() => import('../animation/storybook/StorybookPlayer'))

function modeForPlayback(storyMode = 'touch') {
  if (/eye|gaze|head/i.test(storyMode)) return 'eyeGaze'
  if (/level3|level_3|drag/i.test(storyMode)) return 'level3'
  return 'touch'
}

function storyPlanFrom(story = [], storyContext = {}) {
  return story.find((line) => line?.storyPlan)?.storyPlan
    || storyContext.storyPlan
    || storyContext.level3StoryState?.storyPlan
    || storyContext.twoChoiceStoryState?.storyPlan
    || {}
}

export default function StoryScreen({
  story = [],
  storyMode = 'touch',
  storyContext = {},
  restart,
  onSceneMusicChange,
}) {
  const storyPlan = useMemo(() => storyPlanFrom(story, storyContext), [story, storyContext])
  const playbackMode = modeForPlayback(storyMode)

  useEffect(() => {
    onSceneMusicChange?.({
      screen: 'story',
      mode: playbackMode,
      storyPlan,
      themeId: storyPlan.themeIdentity?.themeId || storyContext?.theme?.id,
      themeFamily: storyPlan.themeIdentity?.themeFamily || storyContext?.theme?.resolvedFamilyKey || storyContext?.theme?.id,
      label: storyPlan.themeIdentity?.label || storyContext?.theme?.label,
      sentence: story[0]?.polishedText || story[0]?.text,
      beat: story[0]?.beat || 'intro',
      pageIndex: 0,
    })
  }, [onSceneMusicChange, playbackMode, story, storyContext?.theme, storyPlan])

  return (
    <Suspense fallback={<main className="final-story-playback final-story-playback--loading">Loading final story...</main>}>
      <FinalStoryPlayback
        StorybookPlayer={StorybookPlayer}
        storyPlan={storyPlan}
        storyLines={story}
        studentName={storyContext.name}
        mode={playbackMode}
        onEditStory={restart}
      />
    </Suspense>
  )
}

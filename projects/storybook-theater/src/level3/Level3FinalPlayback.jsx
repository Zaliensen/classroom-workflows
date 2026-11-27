import { Suspense, lazy } from "react"

const FinalStoryPlayback = lazy(() => import("../storyPlayback/FinalStoryPlayback"))
const StorybookPlayer = lazy(() => import("../animation/storybook/StorybookPlayer"))

export default function Level3FinalPlayback({ plan, storyState, currentStep = "playback", onRestart, onComplete }) {
  const lines = storyState.sentences?.length ? storyState.sentences : plan.storyLines

  return (
    <div className="level3-final-playback" data-level3-step={currentStep}>
      <Suspense fallback={<div className="level3-loading">Loading final story...</div>}>
        <FinalStoryPlayback
          StorybookPlayer={StorybookPlayer}
          storyPlan={plan.storyPlan}
          storyLines={lines}
          studentName={plan.studentName}
          mode="level3"
          onEditStory={onRestart}
          onCelebrate={onComplete}
        />
      </Suspense>
    </div>
  )
}

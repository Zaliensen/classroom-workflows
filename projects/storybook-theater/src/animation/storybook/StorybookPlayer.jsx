import React, { useCallback, useEffect, useMemo, useState } from 'react'
import StorybookControls from './StorybookControls.jsx'
import StorybookScene from './StorybookScene.jsx'
import StorybookTextPanel from './StorybookTextPanel.jsx'
import { buildStorybookPages, buildStorybookScenePlan } from './storybookSceneDirector.js'
import { preloadStorybookSceneAssets } from './lazySceneLoader.js'

export default function StorybookPlayer({
  storyPlan = {},
  storyLines = [],
  activePage = null,
  mode = 'finalPlayback',
  compact = false,
  fitToFrame = false,
  isReading = false,
  showControls = true,
  showText = true,
  autoPlay = true,
  onPageChange,
}) {
  const normalizedMode = String(mode || '').toLowerCase()
  const isEyeGazeMode = /eye|gaze/.test(normalizedMode)
  const isLevel3Mode = /level\s*-?3|level3|keyboard|switch/.test(normalizedMode)
  const pages = useMemo(() => buildStorybookPages(storyPlan, storyLines), [storyPlan, storyLines])
  const clampPage = useCallback((value) => Math.max(0, Math.min(pages.length - 1, value)), [pages.length])
  const [localPageIndex, setLocalPageIndex] = useState(clampPage(activePage ?? 0))
  const [frameIndex, setFrameIndex] = useState(0)
  const [playing, setPlaying] = useState(autoPlay && !isEyeGazeMode)
  const pageIndex = activePage === null || activePage === undefined ? clampPage(localPageIndex) : clampPage(activePage)

  const scenePlan = useMemo(
    () => buildStorybookScenePlan({ storyPlan, line: pages[pageIndex] || {}, pageIndex, mode }),
    [mode, pageIndex, pages, storyPlan],
  )
  const nextScenePlan = useMemo(
    () => pageIndex < pages.length - 1
      ? buildStorybookScenePlan({ storyPlan, line: pages[pageIndex + 1] || {}, pageIndex: pageIndex + 1, mode })
      : null,
    [mode, pageIndex, pages, storyPlan],
  )
  const frame = scenePlan.timeline[frameIndex] || scenePlan.timeline[0]

  const goToPage = useCallback((nextPage) => {
    const next = clampPage(nextPage)
    setLocalPageIndex(next)
    setFrameIndex(0)
    onPageChange?.(next)
  }, [clampPage, onPageChange])

  useEffect(() => {
    preloadStorybookSceneAssets(scenePlan)
    if (nextScenePlan) preloadStorybookSceneAssets(nextScenePlan)
  }, [nextScenePlan, scenePlan])

  useEffect(() => {
    if (!playing || isEyeGazeMode) return undefined
    const current = scenePlan.timeline[frameIndex] || scenePlan.timeline[0]
    const timer = window.setTimeout(() => {
      const nextFrame = frameIndex + 1
      if (nextFrame < scenePlan.timeline.length) {
        setFrameIndex(nextFrame)
      } else if (pageIndex < pages.length - 1) {
        goToPage(pageIndex + 1)
      } else {
        setPlaying(false)
      }
    }, current?.durationMs || 1100)
    return () => window.clearTimeout(timer)
  }, [frameIndex, goToPage, isEyeGazeMode, pageIndex, pages.length, playing, scenePlan.timeline])

  return (
    <section
      style={{
        display: fitToFrame ? 'grid' : undefined,
        gridTemplateRows: fitToFrame ? 'minmax(0, 1fr)' : undefined,
        width: fitToFrame ? '100%' : compact ? 'min(48vw, 380px)' : 'min(94vw, 820px)',
        minWidth: 0,
        height: fitToFrame ? '100%' : undefined,
        minHeight: fitToFrame ? 0 : undefined,
        boxSizing: 'border-box',
        border: fitToFrame ? 0 : '4px solid #20314b',
        borderRadius: fitToFrame ? 0 : 8,
        overflow: 'hidden',
        background: '#fffdf7',
        boxShadow: fitToFrame ? 'none' : '0 18px 0 rgba(32,49,75,0.12), 0 22px 42px rgba(32,49,75,0.22)',
      }}
      data-storybook-player="true"
      data-storybook-mode={mode}
      data-storybook-fit={fitToFrame ? 'frame' : 'standalone'}
      data-storybook-level3={isLevel3Mode ? 'true' : 'false'}
      data-storybook-touch-ready="true"
      data-storybook-eye-gaze-ready={isEyeGazeMode ? 'true' : 'false'}
      aria-label={`Storybook scene: ${scenePlan.sentence || 'story page'}`}
    >
      <StorybookScene scenePlan={scenePlan} frame={frame} compact={compact} fitToFrame={fitToFrame && !showText && !showControls} />
      {showText && <StorybookTextPanel sentence={scenePlan.sentence} beat={scenePlan.beat} compact={compact} />}
      {showControls && !isReading && (
        <StorybookControls
          pageIndex={pageIndex}
          pageCount={pages.length}
          playing={playing}
          mode={mode}
          onPrevious={() => goToPage(pageIndex - 1)}
          onNext={() => goToPage(pageIndex + 1)}
          onTogglePlay={() => setPlaying((value) => !value)}
        />
      )}
    </section>
  )
}

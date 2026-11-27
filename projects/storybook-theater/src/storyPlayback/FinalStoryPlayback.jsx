import React, { useEffect, useMemo, useRef, useState } from 'react'
import FinalStoryAnimationPanel from './FinalStoryAnimationPanel'
import FinalStoryControls from './FinalStoryControls'
import FinalStoryTextPanel from './FinalStoryTextPanel'
import { buildFinalizeBookManifest } from '../storyEngine/finalizeBookManifest'
import { finalStoryMetadata, normalizeFinalStoryLines, playbackModeClass } from './finalStoryPlaybackAdapter'
import './finalStoryStyles.css'

function localNarrationVoice() {
  if (typeof window === 'undefined' || !window.speechSynthesis) return null
  const voices = window.speechSynthesis.getVoices().filter((voice) => voice.localService === true)
  return voices.find((voice) => /^en(?:-|$)/i.test(voice.lang || '')) || voices[0] || null
}

function speak(text, onEnd) {
  if (typeof window === 'undefined' || !window.speechSynthesis || !text) {
    onEnd?.()
    return null
  }
  const voice = localNarrationVoice()
  if (!voice) {
    onEnd?.()
    return null
  }
  window.speechSynthesis.cancel()
  const utterance = new SpeechSynthesisUtterance(text)
  utterance.voice = voice
  utterance.lang = voice.lang
  utterance.rate = 0.82
  utterance.pitch = 1.2
  utterance.onend = () => onEnd?.()
  utterance.onerror = () => onEnd?.()
  window.speechSynthesis.speak(utterance)
  return utterance
}

export default function FinalStoryPlayback({
  StorybookPlayer = null,
  storyPlan = {},
  storyLines,
  story,
  lines,
  studentName,
  mode = 'touch',
  accessMode,
  initialPage = 0,
  onEditStory,
  onFinalizeBook,
  onPageChange,
}) {
  const normalizedLines = useMemo(
    () => normalizeFinalStoryLines({ storyPlan, storyLines, story, lines, studentName }),
    [lines, story, storyLines, storyPlan, studentName],
  )
  const metadata = useMemo(() => finalStoryMetadata(storyPlan), [storyPlan])
  const [activePage, setActivePage] = useState(Math.min(initialPage, Math.max(normalizedLines.length - 1, 0)))
  const [isReading, setIsReading] = useState(false)
  const [narrationNotice, setNarrationNotice] = useState('')
  const [finalizeManifest, setFinalizeManifest] = useState(null)
  const utteranceRef = useRef(null)
  const readingRunRef = useRef(0)
  const modeClass = playbackModeClass(accessMode || mode)
  const pageCount = Math.max(normalizedLines.length, 1)
  const displayPage = Math.min(activePage + 1, pageCount)
  const progressSteps = Array.from({ length: Math.min(pageCount, 6) }, (_, index) => index)

  useEffect(() => () => {
    if (typeof window !== 'undefined' && window.speechSynthesis) window.speechSynthesis.cancel()
  }, [])

  const selectPage = (page) => {
    const nextPage = Math.max(0, Math.min(page, normalizedLines.length - 1))
    setActivePage(nextPage)
    onPageChange?.(nextPage)
  }

  const stopReading = () => {
    readingRunRef.current += 1
    if (typeof window !== 'undefined' && window.speechSynthesis) window.speechSynthesis.cancel()
    setIsReading(false)
  }

  const readScene = (page, runId) => {
    if (runId !== readingRunRef.current) return
    const line = normalizedLines[page]
    if (!line) {
      setIsReading(false)
      return
    }
    selectPage(page)
    utteranceRef.current = speak(line.polishedText || line.text, () => {
      if (runId !== readingRunRef.current) return
      if (page < normalizedLines.length - 1) {
        readScene(page + 1, runId)
      } else {
        setIsReading(false)
      }
    })
  }

  const readFromPage = (page = activePage, force = false) => {
    if (isReading && !force) {
      stopReading()
      return
    }
    if (!localNarrationVoice()) {
      setNarrationNotice('No local narration voice is available. Use Turn Page to read.')
      return
    }
    setNarrationNotice('')
    setIsReading(true)
    const runId = readingRunRef.current + 1
    readingRunRef.current = runId
    readScene(page, runId)
  }

  const handleTurnPage = () => {
    stopReading()
    selectPage(activePage + 1)
  }

  const handleBackPage = () => {
    stopReading()
    selectPage(activePage - 1)
  }

  const handleFinalizeBook = () => {
    const storyBook = storyPlan.storyBook || normalizedLines.storyBook || normalizedLines[0]?.storyBook
    const manifest = buildFinalizeBookManifest(storyBook || {
      title: `${metadata.studentName}'s story`,
      pages: normalizedLines,
      storyBlueprint: storyPlan.storyBlueprint,
    })
    setFinalizeManifest(manifest)
    onFinalizeBook?.(manifest)
  }

  return (
    <main className={`final-story-playback final-story-playback--${modeClass}`} data-playback-mode={modeClass}>
      <header className="final-story-playback__header">
        <button
          type="button"
          className="final-story-playback__home"
          onClick={onEditStory}
          aria-label="New story"
          disabled={!onEditStory}
        >
          <span aria-hidden="true">⌂</span>
        </button>

        <div className="final-story-playback__music" aria-hidden="true">
          <span>♪</span>
          <span>♫</span>
        </div>

        <div className="final-story-playback__title-ribbon" aria-label={metadata.title || `${metadata.studentName}'s story complete`}>
          <span className="final-story-playback__title-star" aria-hidden="true">★</span>
          <div>
            <p>Story Complete!</p>
            <h1>{metadata.title || `${metadata.studentName}'s story`}</h1>
          </div>
          <span className="final-story-playback__title-star" aria-hidden="true">★</span>
        </div>

        <div className="final-story-playback__progress" aria-label={`Page ${displayPage} of ${pageCount}`}>
          {progressSteps.map((step) => (
            <span
              key={step}
              className={step <= Math.min(activePage, progressSteps.length - 1) ? 'final-story-playback__progress-dot final-story-playback__progress-dot--done' : 'final-story-playback__progress-dot'}
            />
          ))}
          <span className={activePage >= pageCount - 1 ? 'final-story-playback__progress-star final-story-playback__progress-star--done' : 'final-story-playback__progress-star'} aria-hidden="true">★</span>
        </div>

        <div className="final-story-playback__page-badge" aria-hidden="true">
          <span>Page</span>
          <strong>{displayPage}</strong>
          <em>/{pageCount}</em>
        </div>
      </header>

      <section className="final-story-book" aria-label="Final story book">
        <div className="final-story-playback__stage">
          <FinalStoryAnimationPanel
            StorybookPlayer={StorybookPlayer}
            storyPlan={storyPlan}
            lines={normalizedLines}
            activePage={activePage}
            isReading={isReading}
            showAnimation
            mode={modeClass}
          />
          <FinalStoryTextPanel
            storyPlan={storyPlan}
            lines={normalizedLines}
            activePage={activePage}
            isReading={isReading}
          />
        </div>

        <FinalStoryControls
          isReading={isReading}
          activePage={activePage}
          pageCount={normalizedLines.length}
          onPlayStory={() => readFromPage(activePage)}
          onTurnPage={handleTurnPage}
          onBack={handleBackPage}
          onFinalizeBook={handleFinalizeBook}
          onNewStory={onEditStory}
        />
        {narrationNotice && <p role="status" className="final-story-narration-notice">{narrationNotice}</p>}
      </section>
      {finalizeManifest && (
        <section className="final-story-finalize" aria-live="polite" aria-label="Finalize book status">
          <strong>Story review summary ready</strong>
          <span>{finalizeManifest.pageCount} pages are recorded in this review summary. This edition does not generate artwork or export a PDF.</span>
        </section>
      )}
    </main>
  )
}

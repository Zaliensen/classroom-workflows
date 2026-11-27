import React from 'react'
// The release retains page-by-page story playback, but excludes original art.
// Render the actual active story text rather than an empty animation canvas.
export default function FinalStoryAnimationPanel({
  lines = [],
  activePage = 0,
}) {
  const activeLine = lines[activePage] || lines[0] || {}

  return (
    <section className="final-story-animation" aria-label="Text-only story theater" data-review-mode="text-only">
      <div className="final-story-animation__placeholder">
        <strong>Story theater · Page {activePage + 1}</strong>
        <span>{activeLine.polishedText || activeLine.text || 'Your story will appear here.'}</span>
        <small>Text-only review. Original artwork is not included.</small>
      </div>
    </section>
  )
}

import React from 'react'

const buttonStyle = {
  minWidth: 48,
  minHeight: 44,
  border: '3px solid #20314b',
  borderRadius: 8,
  background: '#fffdf7',
  color: '#20314b',
  fontSize: 18,
  fontWeight: 900,
  cursor: 'pointer',
}

export default function StorybookControls({
  pageIndex = 0,
  pageCount = 1,
  playing = false,
  mode = 'finalPlayback',
  onPrevious,
  onNext,
  onTogglePlay,
}) {
  const gaze = mode === 'eyeGaze'
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: gaze ? 16 : 10,
        padding: gaze ? 14 : 10,
        background: '#eef7ff',
        borderTop: '3px solid #20314b',
      }}
      data-storybook-controls-mode={mode}
    >
      <button type="button" style={buttonStyle} onClick={onPrevious} disabled={pageIndex <= 0} aria-label="Previous page">‹</button>
      <button type="button" style={{ ...buttonStyle, minWidth: gaze ? 78 : 56 }} onClick={onTogglePlay} aria-label={playing ? 'Pause story' : 'Play story'}>
        {playing ? 'II' : '▶'}
      </button>
      <button type="button" style={buttonStyle} onClick={onNext} disabled={pageIndex >= pageCount - 1} aria-label="Next page">›</button>
      <span style={{ fontWeight: 900, color: '#20314b', minWidth: 72, textAlign: 'center' }}>
        {pageIndex + 1} / {pageCount}
      </span>
    </div>
  )
}

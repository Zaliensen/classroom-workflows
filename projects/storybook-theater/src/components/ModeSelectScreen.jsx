import React from 'react'
import { CAMERA_ENABLED } from '../publicationConfig.js'

const MODES = [
  { id: 'touch', label: 'Touch', detail: 'Tap big choices' },
  { id: 'head', label: 'Eye Gaze', detail: 'Camera is disabled in this review' },
  { id: 'level3_drag', label: 'Level 3', detail: 'Build the story' },
]

export default function ModeSelectScreen({ name = 'Student', onSelectMode }) {
  return (
    <main className="mode-select-screen" aria-label="Choose story mode">
      <div className="mode-select-screen__motion" aria-hidden="true">
        <span />
        <span />
        <span />
        <span />
      </div>
      <section className="mode-select-screen__panel">
        <p>Hi {name}</p>
        <h1>Choose a way to play</h1>
        <div className="mode-select-screen__grid">
          {MODES.map((mode, index) => (
            <button
              key={mode.id}
              type="button"
              disabled={mode.id === 'head' && !CAMERA_ENABLED}
              className={`mode-select-card mode-select-card--${index}`}
              onClick={() => onSelectMode(mode.id)}
            >
              <span aria-hidden="true">{index + 1}</span>
              <strong>{mode.label}</strong>
              <small>{mode.detail}</small>
            </button>
          ))}
        </div>
      </section>
    </main>
  )
}

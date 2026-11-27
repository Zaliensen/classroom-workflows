import React from 'react'
import { PUBLICATION_READER } from '../publicationConfig.js'
import StoryGuideMascot from './StoryGuideMascot'

export default function NameScreen({ onStart, soundEnabled, toggleSound }) {
  const name = PUBLICATION_READER
  const startName = PUBLICATION_READER

  function handleSubmit(event) {
    event.preventDefault()
    onStart(startName)
  }

  return (
    <main className="name-screen" aria-label="Start synthetic story review">
      <div className="name-screen__sky" aria-hidden="true">
        {Array.from({ length: 20 }).map((_, index) => (
          <span key={index} className={`name-screen__sparkle name-screen__sparkle--${index % 5}`}>✦</span>
        ))}
        <i className="name-screen__cloud name-screen__cloud--left" />
        <i className="name-screen__cloud name-screen__cloud--right" />
        <i className="name-screen__planet name-screen__planet--blue" />
        <i className="name-screen__planet name-screen__planet--pink" />
        <span className="name-screen__music-note name-screen__music-note--pink">♫</span>
        <span className="name-screen__music-note name-screen__music-note--blue">♫</span>
      </div>

      <div className="name-screen__bubble name-screen__bubble--one" aria-hidden="true" />
      <div className="name-screen__bubble name-screen__bubble--two" aria-hidden="true" />
      <div className="name-screen__bubble name-screen__bubble--three" aria-hidden="true" />

      <section className="name-screen__popup-shell">
        <div className="name-screen__mascot">
          <StoryGuideMascot label="Story Guide" bubble="Let's make a story!" />
        </div>

        <form className="name-screen__panel" onSubmit={handleSubmit}>
          <div className="name-screen__logo" aria-hidden="true">Story Spark</div>
          <h1>Meet Reader</h1>
          <p>This review uses a fixed fictional name. No student details are needed.</p>
          <label className="name-screen__input-wrap">
            <span className="name-screen__input-icon" aria-hidden="true">★</span>
            <input
              aria-label="Fictional review name"
              value={name}
              readOnly
              placeholder="Student name"
              autoComplete="off"
            />
          </label>
          <div className="name-screen__actions">
            <button className="name-screen__start" type="submit">
              <span className="name-screen__start-icon" aria-hidden="true">▶</span>
              <span>Start Story</span>
            </button>
            <button
              type="button"
              className={`sound-toggle name-screen__music${soundEnabled ? '' : ' sound-toggle--off name-screen__music--off'}`}
              aria-pressed={soundEnabled}
              aria-label={soundEnabled ? 'Turn sound off' : 'Turn sound on'}
              onPointerDown={event => event.stopPropagation()}
              onClick={toggleSound}
            >
              <span className="name-screen__sound-icon" aria-hidden="true" />
              <span>{soundEnabled ? 'Sound On' : 'Sound Off'}</span>
            </button>
          </div>
        </form>
      </section>
    </main>
  )
}

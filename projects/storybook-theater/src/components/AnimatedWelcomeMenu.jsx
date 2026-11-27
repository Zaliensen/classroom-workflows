import React from 'react'
import { themeChoices } from '../storyEngine/themeChoices'

const TILE_ACCENT_COUNT = 8

const WELCOME_THEME_IMAGE_OVERRIDES = {
  sports: '🏆',
}

function welcomeThemeImage(theme) {
  return WELCOME_THEME_IMAGE_OVERRIDES[theme.id] || theme.image || '★'
}

function shortThemeLabel(label = '') {
  return String(label || 'Story')
    .replace(/\b(?:Adventure|World|Land|City|Station|Journey|Trip|Field|Court|Game|Town)\b/gi, '')
    .replace(/\s+/g, ' ')
    .trim()
}

export default function AnimatedWelcomeMenu({ onStart, soundEnabled, toggleSound }) {
  const themes = themeChoices.length ? themeChoices : [
    { id: 'space', label: 'Space', image: '🚀' },
    { id: 'music', label: 'Music', image: '🎵' },
    { id: 'train', label: 'Train', image: '🚂' },
    { id: 'ocean', label: 'Ocean', image: '🐬' },
    { id: 'farm', label: 'Farm', image: '🐄' },
    { id: 'magic', label: 'Magic', image: '⭐' },
  ]
  const conveyorThemes = [...themes, ...themes]
  const conveyorDuration = `${Math.max(140, themes.length * 4.75)}s`

  return (
    <main className="welcome-menu" aria-label="Story Spark welcome">
      <div className="welcome-menu__sky" aria-hidden="true">
        {Array.from({ length: 34 }).map((_, index) => (
          <span key={index} className={`welcome-menu__sparkle welcome-menu__sparkle--${index % 7}`}>✦</span>
        ))}
        <i className="welcome-menu__cloud welcome-menu__cloud--left" />
        <i className="welcome-menu__cloud welcome-menu__cloud--right" />
        <i className="welcome-menu__planet welcome-menu__planet--blue" />
        <i className="welcome-menu__planet welcome-menu__planet--pink" />
        <i className="welcome-menu__rocket" />
        <i className="welcome-menu__shooting-star" />
        <span className="welcome-menu__music-note welcome-menu__music-note--pink">♫</span>
        <span className="welcome-menu__music-note welcome-menu__music-note--blue">♫</span>
      </div>

      <section className="welcome-menu__stage">
        <div className="welcome-menu__mascot-star" aria-hidden="true">
          <span className="welcome-menu__mascot-face">● ●</span>
          <span className="welcome-menu__mascot-smile">⌣</span>
        </div>
        <div className="welcome-menu__logo" aria-hidden="true">
          <span>s</span>
          <span>t</span>
          <span>o</span>
          <span>r</span>
          <span>y</span>
        </div>
        <h1>Story Spark</h1>
        <p><span aria-hidden="true">✦</span> Make a story. Read it together. <span aria-hidden="true">✦</span></p>
        <div className="welcome-menu__actions">
          <button type="button" className="welcome-menu__start" onClick={onStart}>
            <span className="welcome-menu__start-icon" aria-hidden="true">▶</span>
            <span>Start</span>
          </button>
          <button
            type="button"
            className={`welcome-menu__sound${soundEnabled ? '' : ' welcome-menu__sound--off'}`}
            aria-pressed={soundEnabled}
            onClick={toggleSound}
          >
            <span className="welcome-menu__sound-icon" aria-hidden="true" />
            {soundEnabled ? 'Sound On' : 'Sound Off'}
          </button>
        </div>
      </section>

      <div className="welcome-menu__grass" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>

      <div
        className="welcome-menu__theme-conveyor"
        aria-hidden="true"
        style={{ '--theme-count': themes.length, '--theme-duration': conveyorDuration }}
      >
        <div className="welcome-menu__theme-track">
          {conveyorThemes.map((theme, index) => (
            <span
              key={`${theme.id}-${index}`}
              className={`welcome-menu__theme-tile welcome-menu__theme-tile--${index % TILE_ACCENT_COUNT}`}
            >
              <span className="welcome-menu__theme-picture">{welcomeThemeImage(theme)}</span>
              <span className="welcome-menu__theme-label">{shortThemeLabel(theme.label)}</span>
            </span>
          ))}
        </div>
      </div>
    </main>
  )
}

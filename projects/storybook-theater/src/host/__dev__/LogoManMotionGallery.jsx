import React from 'react'
import { createRoot } from 'react-dom/client'
import LogoManHost from '../LogoManHost.jsx'
import { LOGOMAN_EXPRESSIONS } from '../logoManExpressions.js'
import { LOGOMAN_GESTURES } from '../logoManGestures.js'
import './logoManMotionGallery.css'

export default function LogoManMotionGallery() {
  return (
    <main className="logoman-motion-gallery">
      <header className="logoman-motion-gallery__header">
        <h1>LogoMan Motion Gallery</h1>
        <p>All expressions and gestures render here without importing this page from production code.</p>
      </header>
      <section className="logoman-motion-gallery__grid" aria-label="LogoMan expression and gesture grid">
        {LOGOMAN_EXPRESSIONS.map((expression) => (
          <div className="logoman-motion-gallery__row" key={expression}>
            <h2>{expression}</h2>
            <div className="logoman-motion-gallery__cards">
              {LOGOMAN_GESTURES.map((gesture, index) => (
                <article className="logoman-motion-gallery__card" key={`${expression}-${gesture}`}>
                  <LogoManHost
                    expression={expression}
                    gesture={gesture}
                    state={gesture === 'celebrate' ? 'celebration' : 'gallery'}
                    side={index % 2 === 0 ? 'left' : 'right'}
                    selectionActive={gesture === 'presentChoice'}
                    dwellProgress={gesture === 'presentChoice' ? 0.62 : 0}
                    compact
                    quiet
                    ariaLabel={`LogoMan ${expression} ${gesture}`}
                  />
                  <strong>{gesture}</strong>
                </article>
              ))}
            </div>
          </div>
        ))}
      </section>
    </main>
  )
}

const mountNode = typeof document !== 'undefined'
  ? document.getElementById('logoman-motion-gallery-root')
  : null

if (mountNode) {
  createRoot(mountNode).render(<LogoManMotionGallery />)
}

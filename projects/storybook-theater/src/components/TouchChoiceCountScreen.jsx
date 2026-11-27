import React from 'react'

const COUNTS = [2, 3, 4]

export default function TouchChoiceCountScreen({ selectedCount = 2, onSelectCount }) {
  return (
    <main className="touch-count-screen" aria-label="Choose number of touch choices">
      <section className="touch-count-screen__panel">
        <p>Touch mode</p>
        <h1>Choices per question</h1>
        <div className="touch-count-screen__choices">
          {COUNTS.map((count) => (
            <button
              key={count}
              type="button"
              className={selectedCount === count ? 'touch-count-card touch-count-card--selected' : 'touch-count-card'}
              onClick={() => onSelectCount(count)}
            >
              <strong>{count}</strong>
              <span>{count === 2 ? 'Default' : 'Per question'}</span>
            </button>
          ))}
        </div>
      </section>
    </main>
  )
}

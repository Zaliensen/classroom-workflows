import React from 'react'

export default function FinalStoryControls({
  isReading = false,
  activePage = 0,
  pageCount = 1,
  onPlayStory,
  onTurnPage,
  onBack,
  onFinalizeBook,
  onNewStory,
}) {
  const controls = [
    { key: 'playStory', label: isReading ? 'Stop Story' : 'Play Story', icon: isReading ? 'Ⅱ' : '▶', handler: onPlayStory, active: isReading },
    { key: 'turnPage', label: 'Turn Page', icon: '▰', handler: onTurnPage, disabled: activePage >= pageCount - 1 },
    { key: 'back', label: 'Back', icon: '↶', handler: onBack, disabled: activePage <= 0 },
    { key: 'finalizeStory', label: 'Finalize Story', icon: '★', handler: onFinalizeBook },
    { key: 'newStory', label: 'New Story', icon: '+', handler: onNewStory },
  ].filter((control) => Boolean(control.handler))

  return (
    <nav className="final-story-controls" aria-label="Final story controls">
      <div className="final-story-controls__group">
        {controls.map((control) => (
          <button
            key={control.key}
            type="button"
            className={`final-story-control final-story-control--${control.key} ${control.active ? 'final-story-control--active' : ''}`}
            onClick={control.handler}
            disabled={control.disabled}
            aria-pressed={control.active || undefined}
          >
            <span className="final-story-control__icon" aria-hidden="true">{control.icon}</span>
            <span className="final-story-control__label">{control.label}</span>
          </button>
        ))}
      </div>
    </nav>
  )
}

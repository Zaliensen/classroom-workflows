import { useMemo, useState } from "react"
import { Level3Shell } from "./Level3Shell"
import AccessibleChoiceGrid from "../accessibility/AccessibleChoiceGrid"

const PAGE_SIZE = 6

export default function Level3WorldScreen({ plan, currentStep = "world", promptReady = true, onSelect, onBack }) {
  return (
    <Level3ChoiceScreen
      plan={plan}
      currentStep={currentStep}
      eyebrow="Choose the story world"
      title="Where does this story belong?"
      cards={plan.worlds}
      promptReady={promptReady}
      onSelect={onSelect}
      onBack={onBack}
    />
  )
}

export function Level3ChoiceScreen({ plan, currentStep, eyebrow, title, cards = [], promptReady = true, onSelect, onBack }) {
  const [page, setPage] = useState(0)
  const totalPages = Math.max(1, Math.ceil(cards.length / PAGE_SIZE))
  const safePage = Math.min(page, totalPages - 1)
  const visibleCards = useMemo(
    () => cards.slice(safePage * PAGE_SIZE, safePage * PAGE_SIZE + PAGE_SIZE),
    [cards, safePage],
  )
  const showPager = cards.length > PAGE_SIZE

  return (
    <Level3Shell
      plan={plan}
      currentStep={currentStep}
      eyebrow={eyebrow}
      title={title}
      actions={
        <>
          {showPager && (
            <div className="level3-pager" role="group" aria-label="More choices">
              <button
                className="level3-button"
                type="button"
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                disabled={safePage === 0}
              >
                ← Back
              </button>
              <span className="level3-pager__status">
                Page {safePage + 1} of {totalPages}
              </span>
              <button
                className="level3-button"
                type="button"
                onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                disabled={safePage >= totalPages - 1}
              >
                More choices →
              </button>
            </div>
          )}
          {onBack && (
            <button className="level3-button" type="button" onClick={onBack}>
              Back
            </button>
          )}
        </>
      }
    >
      <AccessibleChoiceGrid
        id={`level3-${currentStep}-choices`}
        className="level3-choice-grid"
        options={visibleCards}
        variant={currentStep === "world" ? "theme" : currentStep}
        minColumnWidth={180}
        promptReady={promptReady}
        ariaLabel={title}
        onSelect={(card) => onSelect?.(card)}
        renderOption={(card) => {
          const hasExtraText = card.text && card.text !== card.label
          return (
            <span className="level3-choice-card">
              <span className="level3-choice-card__image" aria-hidden="true">
                {card.image || card.label.slice(0, 1).toUpperCase()}
              </span>
              <span className="level3-choice-card__label">{card.label}</span>
              {hasExtraText && <small>{card.text}</small>}
            </span>
          )
        }}
      />
    </Level3Shell>
  )
}

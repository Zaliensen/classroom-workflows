import Level3WordTile from "./Level3WordTile"

const PARTS_OF_SPEECH = {
  noun: { label: "Nouns", icon: "🧒" },
  verb: { label: "Verbs", icon: "🏃" },
  adjective: { label: "Adjectives", icon: "⭐" },
  feeling: { label: "Feelings", icon: "💗" },
  place: { label: "Places", icon: "🌳" },
}

export default function Level3WordBank({ words = {}, activePart = "noun", selectedWord, onSelect, showAll = false, limit = 6, parts = null, disabled = false }) {
  const visibleParts = Array.isArray(parts) && parts.length ? parts : Object.keys(PARTS_OF_SPEECH)

  if (showAll) {
    return (
      <section className="level3-word-bank level3-word-bank--all" aria-label="Word bank">
        {visibleParts.map((part) => {
          const meta = PARTS_OF_SPEECH[part]
          const displayList = wordsForPart(words, part).slice(0, limit)
          return (
            <article
              key={part}
              className={`level3-word-bank__group level3-word-bank__group--${part} ${activePart === part ? "level3-word-bank__group--active" : ""}`}
            >
              <h2>{meta.label} <span aria-hidden="true">{meta.icon}</span></h2>
              <div className="level3-word-bank__grid">
                {displayList.map((word, index) => {
                  const label = typeof word === "string" ? word : word.label || word.text
                  return (
                    <Level3WordTile
                      key={`${part}-${label}-${index}`}
                      word={word}
                      partOfSpeech={typeof word === "object" ? word.partOfSpeech || part : part}
                      selected={selectedWord === label}
                      disabled={disabled}
                      onClick={onSelect}
                    />
                  )
                })}
              </div>
            </article>
          )
        })}
      </section>
    )
  }

  const displayList = wordsForPart(words, activePart).slice(0, limit)

  return (
    <section className={`level3-word-bank level3-word-bank--single level3-word-bank__group--${activePart}`} aria-label={`${PARTS_OF_SPEECH[activePart]?.label || "Word"} bank`}>
      <header>
        <h2>Pick a {PARTS_OF_SPEECH[activePart]?.label || "Word"} <span aria-hidden="true">{PARTS_OF_SPEECH[activePart]?.icon}</span></h2>
      </header>
      <div className="level3-word-bank__grid">
        {displayList.map((word, index) => {
          const label = typeof word === "string" ? word : word.label || word.text
          return (
            <Level3WordTile
              key={`${label}-${index}`}
              word={word}
              partOfSpeech={typeof word === "object" ? word.partOfSpeech || activePart : activePart}
              selected={selectedWord === label}
              disabled={disabled}
              onClick={onSelect}
            />
          )
        })}
      </div>
    </section>
  )
}

function wordsForPart(words, part) {
  const list = Array.isArray(words) ? words.filter((word) => word.partOfSpeech === part) : words[part] || words[`${part}s`] || []
  return list
}

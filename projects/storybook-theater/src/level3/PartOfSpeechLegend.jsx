const PARTS_OF_SPEECH = {
  noun: { label: "Noun", color: "blue", icon: "🧒", hint: "A person, place, thing, or idea." },
  verb: { label: "Verb", color: "green", icon: "🏃", hint: "An action or what you do." },
  adjective: { label: "Adjective", color: "purple", icon: "⭐", hint: "A word that describes a noun." },
  feeling: { label: "Feeling", color: "pink", icon: "💗", hint: "How someone feels." },
  place: { label: "Place", color: "orange", icon: "🌳", hint: "A location or where." },
}

export default function PartOfSpeechLegend({ compact = false, parts = Object.keys(PARTS_OF_SPEECH) }) {
  return (
    <section className={`level3-legend ${compact ? "level3-legend--compact" : ""}`} aria-label="Parts of speech colors">
      <h2>Word Colors</h2>
      <div className="level3-legend__items">
        {parts.map((part) => {
          const meta = PARTS_OF_SPEECH[part] || PARTS_OF_SPEECH.noun
          return (
            <span key={part} className={`level3-pos-chip level3-pos-chip--${meta.color}`}>
              <span aria-hidden="true">{meta.icon}</span>
              <strong>{meta.label}</strong>
              <small>{meta.hint}</small>
            </span>
          )
        })}
      </div>
    </section>
  )
}

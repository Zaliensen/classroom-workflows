const PARTS_OF_SPEECH = {
  noun: { label: "Noun", color: "blue" },
  verb: { label: "Verb", color: "green" },
  adjective: { label: "Adjective", color: "purple" },
  feeling: { label: "Feeling", color: "pink" },
  place: { label: "Place", color: "orange" },
}

function getPartMeta(part = "noun") {
  return PARTS_OF_SPEECH[part] || PARTS_OF_SPEECH.noun
}

export default function Level3SentenceFrame({ frame, selections = {}, activeBlank, onBlankSelect }) {
  const tokens = frame?.tokens || frame?.parts || defaultTokens(frame)

  return (
    <section className="level3-sentence-frame" aria-label="Sentence frame">
      {frame?.sectionLabel && (
        <span className="level3-sentence-frame__section">{frame.sectionLabel}</span>
      )}
      {tokens.map((token, index) => {
        if (typeof token === "string" || token.type === "text") {
          return <span key={`text-${index}`} className="level3-sentence-frame__text">{typeof token === "string" ? token : token.text}</span>
        }
        const meta = getPartMeta(token.partOfSpeech)
        const value = selections[token.id]?.label || selections[token.id]?.text || selections[token.id] || token.placeholder || meta.label
        const active = activeBlank === token.id
        return (
          <button
            key={token.id || `blank-${index}`}
            className={`level3-sentence-frame__blank level3-sentence-frame__blank--${meta.color} ${active ? "level3-sentence-frame__blank--active" : ""}`}
            type="button"
            onClick={() => onBlankSelect?.(token)}
          >
            <span>{value}</span>
            <small>{meta.label}</small>
          </button>
        )
      })}
    </section>
  )
}

function defaultTokens(frame = {}) {
  if (frame.template) return frame.template.split(/(\{[^}]+\})/).filter(Boolean).map((part, index) => {
    const match = part.match(/^\{(.+)\}$/)
    if (!match) return { type: "text", text: part }
    const blank = frame.blanks?.find((item) => item.id === match[1])
    return blank || { id: match[1] || `blank-${index}`, partOfSpeech: match[1] || "noun" }
  })
  return [
    { type: "text", text: "The " },
    { id: "noun", partOfSpeech: "noun" },
    { type: "text", text: " will " },
    { id: "verb", partOfSpeech: "verb" },
    { type: "text", text: " with a " },
    { id: "adjective", partOfSpeech: "adjective" },
    { type: "text", text: " idea." },
  ]
}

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

export default function Level3WordTile({ word, partOfSpeech = "noun", selected = false, disabled = false, onClick }) {
  const meta = getPartMeta(partOfSpeech)
  const label = typeof word === "string" ? word : word?.label || word?.text || "word"
  const image = typeof word === "object" ? word.image || word.icon : null

  return (
    <button
      className={`level3-word-tile level3-word-tile--${meta.color} ${selected ? "level3-word-tile--selected" : ""}`}
      type="button"
      disabled={disabled}
      onClick={() => onClick?.(word)}
    >
      <span className="level3-word-tile__image" aria-hidden="true">{image || iconForWord(label, partOfSpeech)}</span>
      <span>{label}</span>
      <small>{meta.label}</small>
    </button>
  )
}

function iconForWord(label = "", partOfSpeech = "noun") {
  const text = String(label).toLowerCase()
  const rules = [
    [/seal/, "🦭"],
    [/arctic|snow|plain/, "❄️"],
    [/icy|ice|frozen|glacier|shore/, "🧊"],
    [/camp|tent/, "⛺"],
    [/station|signal|radio/, "📡"],
    [/cove|bay/, "🌊"],
    [/cabin|house|home/, "🏠"],
    [/pond|rink|skate/, "⛸️"],
    [/hill|sled/, "🛷"],
    [/reef|coral/, "🪸"],
    [/beach|sand/, "🏖️"],
    [/dock|boat|ship/, "⛵"],
    [/castle|palace|gate|tower/, "🏰"],
    [/rocket/, "🚀"],
    [/moon/, "🌕"],
    [/planet|space/, "🪐"],
    [/crosswalk/, "🚸"],
    [/city/, "🏙️"],
    [/playground/, "🛝"],
    [/dog|puppy/, "🐶"],
    [/robot/, "🤖"],
    [/sister|girl|mom|friend|hero|student|child|kid/, "🧒"],
    [/turtle/, "🐢"],
    [/ball/, "⚽"],
    [/book/, "📕"],
    [/run|ran|jump|climb|play/, "🏃"],
    [/build|fix|make/, "🧱"],
    [/laugh|funny|silly/, "😄"],
    [/watch|look|see/, "📺"],
    [/sun|sunny|bright/, "☀️"],
    [/giant|big/, "🐘"],
    [/spark|star/, "✨"],
    [/beautiful|flower/, "🌸"],
    [/exciting|party/, "🎉"],
    [/happy|surprise|excited|proud|calm|loved|grateful/, "😊"],
    [/brave|safe|shield/, "🛡️"],
    [/park|forest|tree|grove/, "🌳"],
    [/beach|ocean/, "🏖️"],
    [/mountain/, "⛰️"],
    [/zoo/, "🦁"],
    [/castle/, "🏰"],
    [/space|planet/, "🪐"],
    [/city/, "🏙️"],
  ]
  const match = rules.find(([pattern]) => pattern.test(text))
  if (match) return match[1]
  if (partOfSpeech === "verb") return "🏃"
  if (partOfSpeech === "adjective") return "⭐"
  if (partOfSpeech === "feeling") return "💗"
  if (partOfSpeech === "place") return "🌳"
  return "🧒"
}

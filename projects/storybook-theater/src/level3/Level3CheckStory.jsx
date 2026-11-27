import { Level3Shell } from "./Level3Shell"
import { speakNow } from "../utils/speech.js"

export default function Level3CheckStory({ plan, storyState, currentStep = "check", onEdit, onContinue }) {
  const lines = storyState.sentences?.length ? storyState.sentences : plan.storyLines
  const listen = () => {
    const text = lines.map((line) => line.text || line).join(" ")
    speakNow(text)
  }

  return (
    <Level3Shell
      plan={plan}
      currentStep={currentStep}
      eyebrow="Story check"
      title="Read your story."
      actions={(
        <>
          <button className="level3-button" type="button">Keep</button>
          <button className="level3-button" type="button" onClick={onEdit}>Change</button>
          <button className="level3-button" type="button" onClick={onEdit}>New Idea</button>
          <button className="level3-button" type="button" onClick={listen}>Listen</button>
          <button className="level3-button" type="button" onClick={onEdit}>Shuffle Words</button>
          <button className="level3-button level3-button--primary" type="button" onClick={onContinue}>Next</button>
        </>
      )}
    >
      <div className="level3-story-paper">
        {lines.map((line, index) => (
          <p key={line.id || `${line.text}-${index}`}>
            <HighlightedLine line={line} />
          </p>
        ))}
      </div>
    </Level3Shell>
  )
}

function HighlightedLine({ line }) {
  const text = line.text || line.polishedText || line
  const selectedWords = Array.isArray(line.selectedWords) ? line.selectedWords : []
  if (!selectedWords.length) return text

  const labels = selectedWords
    .map((word) => word?.label || word?.text)
    .filter(Boolean)
    .sort((a, b) => b.length - a.length)
  if (!labels.length) return text

  const pattern = new RegExp(`(${labels.map(escapeRegExp).join("|")})`, "gi")
  return String(text).split(pattern).map((part, index) => {
    const match = selectedWords.find((word) => (word.label || word.text || "").toLowerCase() === part.toLowerCase())
    if (!match) return part
    return (
      <span
        key={`${part}-${index}`}
        className={`level3-selected-word level3-selected-word--${match.partOfSpeech || "noun"}`}
      >
        {part}
      </span>
    )
  })
}

function escapeRegExp(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
}

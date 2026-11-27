import { Level3Shell } from "./Level3Shell"
import PartOfSpeechLegend from "./PartOfSpeechLegend"

const PARTS_OF_SPEECH = {
  noun: { label: "Noun", color: "blue", hint: "person, place, or thing" },
  verb: { label: "Verb", color: "green", hint: "action word" },
  adjective: { label: "Adjective", color: "purple", hint: "describing word" },
  feeling: { label: "Feeling", color: "pink", hint: "emotion word" },
  place: { label: "Place", color: "orange", hint: "where something happens" },
}

export default function Level3PartsOfSpeechIntro({ plan, currentStep = "speech", promptReady = true, onContinue, onBack }) {
  return (
    <Level3Shell
      plan={plan}
      currentStep={currentStep}
      eyebrow="Word tools"
      title="Use color clues to build sentences."
      aside={<PartOfSpeechLegend parts={Object.keys(PARTS_OF_SPEECH)} />}
      actions={(
        <>
          <button className="level3-button" type="button" onClick={onBack}>Back</button>
          <button className="level3-button level3-button--primary" type="button" disabled={!promptReady} onClick={onContinue}>Build Sentences</button>
        </>
      )}
    >
      <div className="level3-pos-cards">
        {Object.entries(PARTS_OF_SPEECH).map(([part, meta]) => (
          <article key={part} className={`level3-pos-card level3-pos-card--${meta.color}`}>
            <strong>{meta.label}</strong>
            <span>{meta.hint}</span>
          </article>
        ))}
      </div>
    </Level3Shell>
  )
}

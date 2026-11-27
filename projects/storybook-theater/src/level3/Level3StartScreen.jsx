import { Level3Shell } from "./Level3Shell"

export default function Level3StartScreen({ plan, currentStep = "start", studentName, promptReady = true, onStart }) {
  return (
    <Level3Shell
      plan={plan}
      currentStep={currentStep}
      eyebrow="Level 3 Story Builder"
      title={`Ready, ${studentName || 'Reader'}?`}
      actions={<button className="level3-button level3-button--primary" type="button" disabled={!promptReady} onClick={onStart}>Start Level 3</button>}
    >
      <div className="level3-start-card">
        <p>Build a story with choices, color words, and sentence frames.</p>
      </div>
    </Level3Shell>
  )
}

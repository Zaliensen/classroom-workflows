import { Level3ChoiceScreen } from "./Level3WorldScreen"

export default function Level3HeroScreen({ plan, currentStep = "hero", promptReady = true, onSelect, onBack }) {
  return (
    <Level3ChoiceScreen
      plan={plan}
      currentStep={currentStep}
      eyebrow="Choose the child role"
      title="Who will the child pretend to be?"
      cards={plan.heroes}
      promptReady={promptReady}
      onSelect={onSelect}
      onBack={onBack}
    />
  )
}

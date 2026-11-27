import { Level3ChoiceScreen } from "./Level3WorldScreen"

export default function Level3GoalScreen({ plan, currentStep = "goal", promptReady = true, onSelect, onBack }) {
  return (
    <Level3ChoiceScreen
      plan={plan}
      currentStep={currentStep}
      eyebrow="Choose the goal"
      title="What fun should the child try to do?"
      cards={plan.goals}
      promptReady={promptReady}
      onSelect={onSelect}
      onBack={onBack}
    />
  )
}

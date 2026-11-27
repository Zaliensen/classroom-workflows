import { Level3ChoiceScreen } from "./Level3WorldScreen"

export default function Level3SettingScreen({ plan, currentStep = "setting", promptReady = true, onSelect, onBack }) {
  return (
    <Level3ChoiceScreen
      plan={plan}
      currentStep={currentStep}
      eyebrow="Choose the setting"
      title="Pick a place for the action."
      cards={plan.settings}
      promptReady={promptReady}
      onSelect={onSelect}
      onBack={onBack}
    />
  )
}

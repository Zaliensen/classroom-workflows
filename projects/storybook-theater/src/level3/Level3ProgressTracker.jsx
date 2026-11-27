const LEVEL3_STEPS = [
  { id: "start", label: "Start", icon: "✨" },
  { id: "world", label: "World", icon: "🌎" },
  { id: "hero", label: "Child", icon: "🧒" },
  { id: "setting", label: "Theme", icon: "🎨" },
  { id: "goal", label: "Goal", icon: "🎯" },
  { id: "speech", label: "Parts of Speech", icon: "Aa" },
  { id: "build", label: "Build", icon: "🧩" },
  { id: "check", label: "Check", icon: "🔍" },
  { id: "playback", label: "Read", icon: "📖" },
]

export default function Level3ProgressTracker({ steps = LEVEL3_STEPS, currentStep = "start" }) {
  const activeIndex = Math.max(0, steps.findIndex((step) => step.id === currentStep))

  return (
    <nav className="level3-progress" aria-label="Level 3 progress">
      {steps.map((step, index) => {
        const state = index < activeIndex ? "done" : index === activeIndex ? "current" : "waiting"
        return (
          <span key={step.id} className={`level3-progress__step level3-progress__step--${state}`} aria-current={state === "current" ? "step" : undefined}>
            <span className="level3-progress__dot">{step.icon || index + 1}</span>
            <span className="level3-progress__label">{step.label}</span>
          </span>
        )
      })}
    </nav>
  )
}

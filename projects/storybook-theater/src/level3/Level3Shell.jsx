import Level3ProgressTracker from "./Level3ProgressTracker"
import PartOfSpeechLegend from "./PartOfSpeechLegend"
import Level3HelpPanel from "./Level3HelpPanel"
import Level3Mascot from "./Level3Mascot"

export const LEVEL3_STEPS = [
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

export { Level3Mascot }

export function Level3Shell({
  title,
  eyebrow,
  children,
  aside,
  actions,
  plan,
  currentStep,
  steps = LEVEL3_STEPS,
}) {
  const activeIndex = Math.max(0, steps.findIndex((step) => step.id === currentStep))
  const pageTotal = steps.length
  const showSidePanel = Boolean(aside) || currentStep === "speech"

  return (
    <section className={`level3-shell level3-shell--${currentStep}${showSidePanel ? "" : " level3-shell--no-side"}`} style={{ "--level3-accent": plan?.accent || "#4f7cff" }}>
      <header className="level3-shell__top">
        <div className="level3-shell__mascot">
          <Level3Mascot label={plan?.mascotName} mood="celebrating" size="lg" />
          <div className="level3-shell__speech">
            Wow! You're building an amazing story!
          </div>
        </div>
        <div className="level3-shell__headline">
          <h1>Level 3: Build Your Story!</h1>
          <Level3ProgressTracker steps={steps} currentStep={currentStep} />
        </div>
        <div className="level3-shell__story-card">
          <span aria-hidden="true">📖</span>
          <strong>Your Story</strong>
          <small>Page {activeIndex + 1} of {pageTotal}</small>
        </div>
      </header>
      <div className="level3-shell__instruction-bar">
        <span className="level3-shell__listen-icon" aria-hidden="true">🔊</span>
        <div>
          <strong>{title || "Build your story."}</strong>
          <p>{eyebrow || "Tap a choice, then listen to your story!"}</p>
        </div>
        <button className="level3-button level3-button--listen" type="button">🔊 Listen</button>
        <div className="level3-shell__guide">
          <Level3Mascot label={plan?.mascotName} />
          <div>
            <p>{plan?.mascotName || "Story Guide"}</p>
            <strong>{plan?.themeName || "Story world"}</strong>
          </div>
        </div>
      </div>
      <main className="level3-shell__main">
        <section className="level3-panel level3-panel--primary">
          {children}
        </section>
        {showSidePanel && (
          <aside className="level3-panel level3-panel--side">
            {aside || (
              <>
                <PartOfSpeechLegend compact />
                <Level3HelpPanel />
              </>
            )}
          </aside>
        )}
      </main>
      {actions && <footer className="level3-actions">{actions}</footer>}
    </section>
  )
}

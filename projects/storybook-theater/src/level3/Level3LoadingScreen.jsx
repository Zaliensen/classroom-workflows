import { useEffect, useMemo, useState } from "react"
import Level3Mascot from "./Level3Mascot"
import "./Level3LoadingScreen.css"

const STEP_MESSAGES = {
  world: { title: "Loading your story world", hint: "Picking the perfect place" },
  hero: { title: "Picking the child's role", hint: "Who will the child pretend to be?" },
  setting: { title: "Setting the scene", hint: "Picking just the right spot" },
  goal: { title: "Choosing the goal", hint: "What fun does the child want?" },
  speech: { title: "Reading the word colors", hint: "Get ready to build a story" },
  build: { title: "Building your story", hint: "Tap words to fill the blanks" },
  check: { title: "Checking your story", hint: "Making sure it sounds great" },
  playback: { title: "Loading the playback", hint: "Get ready to read it aloud" },
  start: { title: "Getting ready", hint: "Setting up your story" },
}

const FACTS = [
  "Nouns name people, places, and things.",
  "Verbs are action words.",
  "Adjectives describe what things are like.",
  "A story has a beginning, middle, and end.",
  "Every story needs a child, a goal, and a happy ending.",
]

const CONFETTI_EMOJI = ["✨", "⭐", "💫", "🌟", "🪄"]

const CONFETTI = Array.from({ length: 14 }).map((_, i) => ({
  id: i,
  glyph: CONFETTI_EMOJI[i % CONFETTI_EMOJI.length],
  left: `${(i * 71) % 95 + 2}%`,
  delay: `${(i % 7) * 0.35}s`,
  duration: `${3 + (i % 5) * 0.4}s`,
  size: `${1.1 + (i % 4) * 0.4}rem`,
}))

export default function Level3LoadingScreen({ step = "start", title, hint }) {
  const message = STEP_MESSAGES[step] || STEP_MESSAGES.start
  const headline = title || message.title
  const subline = hint || message.hint
  const [factIndex, setFactIndex] = useState(() => Math.floor(Math.random() * FACTS.length))
  const confetti = useMemo(() => CONFETTI, [])

  useEffect(() => {
    const id = setInterval(() => {
      setFactIndex((value) => (value + 1) % FACTS.length)
    }, 2200)
    return () => clearInterval(id)
  }, [])

  return (
    <div className="level3-loading" role="status" aria-live="polite">
      <div className="level3-loading__confetti" aria-hidden="true">
        {confetti.map((piece) => (
          <span
            key={piece.id}
            className="level3-loading__confetti-piece"
            style={{
              left: piece.left,
              animationDelay: piece.delay,
              animationDuration: piece.duration,
              fontSize: piece.size,
            }}
          >
            {piece.glyph}
          </span>
        ))}
      </div>

      <div className="level3-loading__card">
        <div className="level3-loading__stage">
          <span className="level3-loading__halo level3-loading__halo--outer" aria-hidden="true" />
          <span className="level3-loading__halo level3-loading__halo--inner" aria-hidden="true" />
          <Level3Mascot mood="thinking" size="xl" label={headline} />
        </div>
        <h2 className="level3-loading__title">
          {headline}
          <span className="level3-loading__dots" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
        </h2>
        <p className="level3-loading__hint">{subline}</p>
        <div className="level3-loading__bar" aria-hidden="true">
          <span />
        </div>
        <p className="level3-loading__fact" key={factIndex}>
          <span className="level3-loading__fact-eyebrow">Did you know?</span>
          {FACTS[factIndex]}
        </p>
      </div>
    </div>
  )
}

export { Level3LoadingScreen }

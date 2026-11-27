import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react"
import "./level3Styles.css"
import { LEVEL3_STEPS, Level3Shell, Level3Mascot } from "./Level3Shell"
import { getLevel3ThemePackLazy } from "./level3LazyLoaders"
import Level3StartScreen from "./Level3StartScreen"
import Level3WorldScreen from "./Level3WorldScreen"
import Level3HeroScreen from "./Level3HeroScreen"
import Level3SettingScreen from "./Level3SettingScreen"
import Level3GoalScreen from "./Level3GoalScreen"
import Level3PartsOfSpeechIntro from "./Level3PartsOfSpeechIntro"

const loadLevel3MadLibBuilder = () => import("./Level3MadLibBuilder")
const loadLevel3CheckStory = () => import("./Level3CheckStory")
const loadLevel3FinalPlayback = () => import("./Level3FinalPlayback")

const Level3MadLibBuilder = lazy(loadLevel3MadLibBuilder)
const Level3CheckStory = lazy(loadLevel3CheckStory)
const Level3FinalPlayback = lazy(loadLevel3FinalPlayback)

const LEVEL3_SCREEN_LOADERS = {
  build: loadLevel3MadLibBuilder,
  check: loadLevel3CheckStory,
  playback: loadLevel3FinalPlayback,
}

const LEVEL3_NEXT_PRELOADS = {
  speech: ["build"],
  build: ["check"],
  check: ["playback"],
}

const LEVEL3_DATA_PRELOAD_STEPS = new Set(["speech", "build", "check", "playback"])
const LEVEL3_DATA_REQUIRED_STEPS = new Set(["build", "check", "playback"])

function preloadLevel3Step(stepId) {
  const loader = LEVEL3_SCREEN_LOADERS[stepId]
  return loader?.()
}

function normalizeLevel3Plan(themePlan = {}) {
  const themeName = themePlan.themeName || themePlan.title || themePlan.theme?.label || themePlan.theme?.name || "Story world"
  const accent = themePlan.accent || themePlan.theme?.accent || "#4f7cff"
  const cardsFrom = (key, fallbackLabel) => {
    const values = themePlan[key] || themePlan.options?.[key] || themePlan.choices?.[key] || []
    if (values.length) return values.map((item, index) => normalizeCard(item, `${key}-${index}`))
    const derived = themePlan[key.replace(/s$/, "")]?.label || themePlan[key.replace(/s$/, "")]?.name || fallbackLabel
    return [normalizeCard({ label: derived, text: derived }, `${key}-fallback`)]
  }

  return {
    ...themePlan,
    themeName,
    accent,
    mascotName: themePlan.mascotName || themePlan.guideName || "Story Guide",
    worlds: cardsFrom("worlds", themeName),
    heroes: cardsFrom("heroes", themePlan.hero?.label || themePlan.studentName || 'Reader'),
    settings: cardsFrom("settings", themePlan.setting?.label || "Meeting spot"),
    goals: cardsFrom("goals", themePlan.goal?.label || "Story goal"),
    frames: themePlan.frames || themePlan.sentenceFrames || [],
    wordBank: themePlan.wordBank || themePlan.words || {},
    storyLines: themePlan.storyLines || themePlan.sentences || [],
  }
}

function normalizeCard(item, fallbackId = "card") {
  if (typeof item === "string") return { id: item.toLowerCase().replace(/[^a-z0-9]+/g, "-"), label: item, text: item }
  const label = item.label || item.title || item.name || item.text || "Story choice"
  return {
    ...item,
    id: item.id || fallbackId,
    label,
    text: item.text || item.description || label,
    image: item.image || item.icon || null,
  }
}

function selectionCacheKey(selections = {}) {
  return Object.entries(selections)
    .map(([key, value]) => `${key}:${value?.id || value?.label || value?.text || ""}`)
    .sort()
    .join("|")
}

function hasSelections(selections = {}) {
  return Object.keys(selections || {}).length > 0
}

export { Level3Mascot }

function Level3StepFallback({ plan, currentStep, title = "Opening the next page.", eyebrow = "Getting it ready." }) {
  return (
    <Level3Shell plan={plan} currentStep={currentStep} title={title} eyebrow={eyebrow}>
      <div className="level3-start-card">
        <p>One moment...</p>
      </div>
    </Level3Shell>
  )
}

export default function Level3StoryBuilder({
  themePlan,
  initialStep = "start",
  onChange,
  onComplete,
  studentName = "Reader",
  promptReady = true,
  disabled = false,
}) {
  const initialPlan = useMemo(() => normalizeLevel3Plan({ ...themePlan, studentName }), [themePlan, studentName])
  const [currentStep, setCurrentStep] = useState(initialStep)
  const resolvedPlanCacheRef = useRef(new Map())
  const [storyState, setStoryState] = useState({ selections: {}, sentences: [] })
  const resolvedPlan = useMemo(() => {
    if (typeof themePlan?.resolvePlan !== "function") return themePlan
    if (!hasSelections(storyState.selections)) return themePlan

    const cacheKey = `${themePlan?.id || themePlan?.theme?.id || "level3"}::${selectionCacheKey(storyState.selections || {})}`
    if (resolvedPlanCacheRef.current.has(cacheKey)) return resolvedPlanCacheRef.current.get(cacheKey)
    const nextPlan = themePlan.resolvePlan(storyState.selections || {})
    resolvedPlanCacheRef.current.set(cacheKey, nextPlan)
    return nextPlan
  }, [storyState.selections, themePlan])
  const [lazyLevel3Data, setLazyLevel3Data] = useState(null)

  useEffect(() => {
    const preloadSteps = LEVEL3_NEXT_PRELOADS[currentStep] || []
    if (!preloadSteps.length) return undefined

    let cancelled = false
    const preload = () => {
      if (cancelled) return
      preloadSteps.forEach(preloadLevel3Step)
    }

    if (typeof window === "undefined") {
      preload()
      return undefined
    }

    const requestIdle = window.requestIdleCallback || ((callback) => window.setTimeout(callback, 120))
    const cancelIdle = window.cancelIdleCallback || window.clearTimeout
    const handle = requestIdle(preload, { timeout: 600 })

    return () => {
      cancelled = true
      cancelIdle(handle)
    }
  }, [currentStep])

  useEffect(() => {
    let active = true
    if (!LEVEL3_DATA_PRELOAD_STEPS.has(currentStep)) return () => { active = false }
    if (!resolvedPlan?.storyPlan || resolvedPlan.lazyLevel3Data === false) return () => { active = false }
    getLevel3ThemePackLazy(resolvedPlan, { studentName }).then((data) => {
      if (active) setLazyLevel3Data(data)
    })
    return () => { active = false }
  }, [currentStep, resolvedPlan, studentName])

  const plan = useMemo(
    () => normalizeLevel3Plan({ ...initialPlan, ...resolvedPlan, ...(lazyLevel3Data || {}), studentName }),
    [initialPlan, lazyLevel3Data, resolvedPlan, studentName],
  )

  const goTo = (stepId, patch = {}) => {
    const nextState = {
      ...storyState,
      ...patch,
      selections: { ...storyState.selections, ...(patch.selections || {}) },
    }
    setStoryState(nextState)
    if (stepId === currentStep) {
      onChange?.({ step: stepId, storyState: nextState })
      return
    }
    setCurrentStep(stepId)
    onChange?.({ step: stepId, storyState: nextState })
  }

  const chooseAndContinue = (key, value, nextStep) => {
    goTo(nextStep, { selections: { [key]: normalizeCard(value, key) } })
  }

  const effectivePromptReady = promptReady && !disabled
  const common = { plan, storyState, currentStep, promptReady: effectivePromptReady, disabled: !effectivePromptReady, onBack: () => goTo(previousStep(currentStep)), onNext: goTo }
  const needsLevel3Data = LEVEL3_DATA_REQUIRED_STEPS.has(currentStep)
    && resolvedPlan?.storyPlan
    && resolvedPlan.lazyLevel3Data !== false
    && !lazyLevel3Data

  let screen = null
  if (needsLevel3Data) {
    screen = <Level3StepFallback plan={plan} currentStep={currentStep} title="Getting your word choices ready." eyebrow="Almost there." />
  } else if (currentStep === "start") {
    screen = <Level3StartScreen {...common} studentName={studentName} onStart={() => goTo("world")} />
  } else if (currentStep === "world") {
    screen = <Level3WorldScreen {...common} onSelect={(value) => chooseAndContinue("world", value, "hero")} />
  } else if (currentStep === "hero") {
    screen = <Level3HeroScreen {...common} onSelect={(value) => chooseAndContinue("hero", value, "setting")} />
  } else if (currentStep === "setting") {
    screen = <Level3SettingScreen {...common} onSelect={(value) => chooseAndContinue("setting", value, "goal")} />
  } else if (currentStep === "goal") {
    screen = <Level3GoalScreen {...common} onSelect={(value) => chooseAndContinue("goal", value, "speech")} />
  } else if (currentStep === "speech") {
    screen = <Level3PartsOfSpeechIntro {...common} onContinue={() => goTo("build")} />
  } else if (currentStep === "build") {
    screen = (
      <Level3MadLibBuilder
        {...common}
        onSentencesChange={(sentences) => setStoryState((state) => ({ ...state, sentences }))}
        onContinue={(sentences) => goTo("check", { sentences })}
      />
    )
  } else if (currentStep === "check") {
    screen = <Level3CheckStory {...common} onEdit={() => goTo("build", { sentences: [] })} onContinue={() => goTo("playback")} />
  } else if (currentStep === "playback") {
    screen = <Level3FinalPlayback {...common} onRestart={() => goTo("start", { selections: {}, sentences: [] })} onComplete={() => onComplete?.({ storyState, plan })} />
  } else {
    screen = <Level3StartScreen {...common} studentName={studentName} onStart={() => goTo("world")} />
  }

  return (
    <Suspense fallback={<Level3StepFallback plan={plan} currentStep={currentStep} />}>
      {screen}
    </Suspense>
  )
}

function previousStep(stepId) {
  const index = LEVEL3_STEPS.findIndex((step) => step.id === stepId)
  return LEVEL3_STEPS[Math.max(0, index - 1)]?.id || "start"
}

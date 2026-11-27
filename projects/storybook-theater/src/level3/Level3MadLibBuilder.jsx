import { useMemo, useState } from "react"
import { Level3Shell } from "./Level3Shell"
import Level3SentenceFrame from "./Level3SentenceFrame"
import Level3WordBank from "./Level3WordBank"
import { renderLevel3FrameSentence, validateSelectionForFrame } from "./level3FrameBuilder"
import { validateLevel3FrameSelections } from "./level3FrameValidation"
import StorybookPlayer from "../animation/storybook/StorybookPlayer"

export default function Level3MadLibBuilder({ plan, storyState, currentStep = "build", promptReady = true, onBack, onSentencesChange, onContinue }) {
  const frames = useMemo(() => plan.frames.length ? plan.frames : [{ id: "first", template: "The {noun} will {verb} with a {adjective} idea." }], [plan.frames])
  const [frameIndex, setFrameIndex] = useState(0)
  const [selections, setSelections] = useState({})
  const [activeBlank, setActiveBlank] = useState(null)
  const frame = frames[frameIndex]
  const blanks = getBlanks(frame)
  const activeBlankId = blanks.some((blank) => blank.id === activeBlank) ? activeBlank : blanks[0]?.id || null
  const active = blanks.find((blank) => blank.id === activeBlankId) || blanks[0]
  const complete = blanks.every((blank) => selections[blank.id])
  const neededParts = useMemo(() => uniqueParts(blanks), [blanks])
  const wordsByNeededPart = useMemo(
    () => wordsForNeededParts(blanks, selections, active?.id),
    [active?.id, blanks, selections],
  )
  const previewScene = useMemo(() => buildPreviewScene({ frame, plan, storyState }), [frame, plan, storyState])

  const chooseWord = (word) => {
    if (!promptReady) return
    const label = typeof word === "string" ? word : word.label || word.text
    const wordPart = typeof word === "object" ? word.partOfSpeech : null
    const targetBlank = wordPart && active?.partOfSpeech !== wordPart
      ? blanks.find((blank) => blank.partOfSpeech === wordPart && !selections[blank.id])
        || blanks.find((blank) => blank.partOfSpeech === wordPart)
        || active
      : active
    if (!targetBlank) return
    const candidate = {
      ...(typeof word === "object" ? word : {}),
      label,
      blankId: targetBlank.id,
      partOfSpeech: targetBlank.partOfSpeech,
      semanticRole: targetBlank.semanticRole,
    }
    const validation = validateSelectionForFrame(frame, targetBlank, candidate, targetBlank.validationContext || {})
    if (!validation.ok) return
    const nextSelections = {
      ...selections,
      [targetBlank.id]: candidate,
    }
    setSelections(nextSelections)
    const targetIndex = blanks.findIndex((blank) => blank.id === targetBlank.id)
    const nextBlank = blanks.slice(targetIndex + 1).find((blank) => !nextSelections[blank.id])
      || blanks.find((blank) => !nextSelections[blank.id])
    setActiveBlank(nextBlank?.id || targetBlank.id)
  }

  const addSentence = () => {
    if (!promptReady) return
    const validation = validateLevel3FrameSelections(frame, selections, {
      expectedThemeFamily: frame.themeIdentity?.themeFamily,
    })
    if (!validation.ok) return
    const text = renderSentence(frame, selections)
    const nextSentences = [...(storyState.sentences || []), {
      id: `${frame.id || "frame"}-${Date.now()}`,
      text,
      polishedText: text,
      beat: frame.beat,
      storyPlan: plan.storyPlan,
      selections,
      selectedWords: Object.values(selections),
    }]
    onSentencesChange?.(nextSentences)
    if (frameIndex < frames.length - 1) {
      setFrameIndex(frameIndex + 1)
      setSelections({})
      setActiveBlank(null)
    } else {
      onContinue?.(nextSentences)
    }
  }

  return (
    <Level3Shell
      plan={plan}
      currentStep={currentStep}
      eyebrow="Sentence builder"
      title={frame.question || "Fill in this part of your story."}
      actions={(
        <>
          <button className="level3-button" type="button" onClick={onBack}>Back</button>
          <button className="level3-button level3-button--words" type="button" disabled={!promptReady} onClick={() => setActiveBlank(nextBlankId(blanks, active?.id))}>
            More Words <small>See more choices!</small>
          </button>
          <button className="level3-button level3-button--shuffle" type="button" disabled={!promptReady} onClick={() => setActiveBlank((current) => {
            const currentIndex = Math.max(0, blanks.findIndex((blank) => blank.id === current))
            return blanks[(currentIndex + 1) % blanks.length]?.id || null
          })}>
            Shuffle <small>Mix it up!</small>
          </button>
          <button className="level3-button level3-button--primary" type="button" disabled={!promptReady || !complete} onClick={addSentence}>
            {frameIndex < frames.length - 1 ? "Next" : "Next"} <small>{frameIndex < frames.length - 1 ? "Next paragraph!" : "Check your story!"}</small>
          </button>
          <button className="level3-button level3-button--help" type="button" disabled={!promptReady} onClick={() => setActiveBlank(active?.id || blanks[0]?.id || null)}>
            Help <small>I need help!</small>
          </button>
        </>
      )}
    >
      <div className="level3-builder-grid">
        <div className="level3-generated-animation-panel" aria-label="Story animation preview">
          <StorybookPlayer
            storyPlan={previewScene.storyPlan || {}}
            storyLines={[{
              beat: previewScene.beat,
              text: previewScene.sentence,
              polishedText: previewScene.sentence,
              storyPlan: previewScene.storyPlan,
            }]}
            mode="level3Builder"
            compact
            showControls={false}
            showText={false}
            autoPlay={promptReady}
          />
        </div>
        <Level3SentenceFrame frame={frame} selections={selections} activeBlank={active?.id} onBlankSelect={(blank) => setActiveBlank(blank.id)} />
        <Level3WordBank
          words={wordsByNeededPart}
          activePart={active?.partOfSpeech || neededParts[0] || "noun"}
          parts={neededParts}
          onSelect={chooseWord}
          disabled={!promptReady}
          showAll
          limit={6}
        />
      </div>
    </Level3Shell>
  )
}

function getBlanks(frame = {}) {
  if (frame.blanks?.length) return frame.blanks
  const tokens = frame.tokens || frame.parts
  if (tokens?.length) return tokens.filter((token) => token.type !== "text" && typeof token !== "string")
  const matches = [...String(frame.template || "").matchAll(/\{([^}]+)\}/g)]
  return matches.map((match) => ({ id: match[1], partOfSpeech: match[1] }))
}

function buildPreviewScene({ frame = {}, plan = {}, storyState = {} } = {}) {
  const themeIdentity = frame.themeIdentity
    || plan.themeIdentity
    || plan.storyPlan?.themeIdentity
    || {}
  const selectedWorld = storyState.selections?.world || {}
  const themeId = themeIdentity.themeId
    || plan.themeId
    || plan.id
    || plan.theme?.id
    || selectedWorld.id
    || selectedWorld.themeId
    || ""
  return {
    id: `level3-builder-${frame.id || frame.beat || "frame"}`,
    mode: "level3",
    beat: frame.beat,
    themeId,
    themeIdentity: {
      themeId,
      themeFamily: themeIdentity.themeFamily || plan.themeFamily || plan.theme?.resolvedFamilyKey || themeId,
      subThemeId: themeIdentity.subThemeId || plan.subThemeId || plan.theme?.subThemeId || themeId,
    },
    themeFamily: themeIdentity.themeFamily || plan.themeFamily || plan.theme?.resolvedFamilyKey || themeId,
    subThemeId: themeIdentity.subThemeId || plan.subThemeId || plan.theme?.subThemeId || themeId,
    actionKey: frame.animation?.verb || frame.beat,
    actionType: frame.animation?.verb || frame.beat,
    sentence: frame.template || frame.question || "",
    storyPlan: plan.storyPlan,
    sourceScene: {
      themeId,
      themeIdentity,
      themeFamily: themeIdentity.themeFamily || themeId,
      subThemeId: themeIdentity.subThemeId || themeId,
    },
  }
}

function renderSentence(frame, selections) {
  if (typeof frame?.sentenceForSelections === "function") return renderLevel3FrameSentence(frame, selections)
  const template = frame.template || "The {noun} will {verb} with a {adjective} idea."
  return template.replace(/\{([^}]+)\}/g, (_, id) => selections[id]?.label || id)
}

function uniqueParts(blanks = []) {
  const order = ["noun", "verb", "adjective", "feeling", "place"]
  const parts = new Set(blanks.map((blank) => blank.partOfSpeech).filter(Boolean))
  return order.filter((part) => parts.has(part))
}

function wordsForNeededParts(blanks = [], selections = {}, activeBlankId = null) {
  return uniqueParts(blanks).reduce((groups, part) => {
    const target = targetBlankForPart(blanks, selections, part, activeBlankId)
    groups[`${part}s`] = target?.choices || target?.choicePool || []
    return groups
  }, {})
}

function targetBlankForPart(blanks = [], selections = {}, part, activeBlankId = null) {
  const active = blanks.find((blank) => blank.id === activeBlankId)
  if (active?.partOfSpeech === part) return active
  return blanks.find((blank) => blank.partOfSpeech === part && !selections[blank.id])
    || blanks.find((blank) => blank.partOfSpeech === part)
}

function nextBlankId(blanks = [], activeBlankId = null) {
  if (!blanks.length) return null
  const currentIndex = Math.max(0, blanks.findIndex((blank) => blank.id === activeBlankId))
  return blanks[(currentIndex + 1) % blanks.length]?.id || blanks[0]?.id || null
}

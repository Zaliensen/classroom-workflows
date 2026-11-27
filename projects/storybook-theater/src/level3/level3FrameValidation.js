import { renderLevel3FrameSentence } from './level3FrameBuilder.js'
import { validateWordFitsBlank } from './level3WordValidation.js'

const GENERIC_FRAME_TEXT = /\b(?:story item|meeting spot|bright button|story guide|generic object|generic place)\b/i
const HELPER_SOLVES_TEMPLATE = /\bcame to\b.*\bto help\b/i
const HELPER_COSOLVES_TEMPLATE = /\band the\s+\$?\{?helper(?:Display)?\}?\s+(?:fixed|cleared|finished|opened|built|moved|pulled|held)\b/i
const OBJECT_ONLY_CLIMAX_TEMPLATE = /^(?:At last,\s+)?the\s+[^.]+?\s+(?:was|opened|got|stood|turned|came)\b/i

function templateBlankIds(template = '') {
  return [...String(template).matchAll(/\{([^}]+)\}/g)].map((match) => match[1])
}

export function validateLevel3Frame(frame = {}, options = {}) {
  const errors = []
  const blanks = frame.blanks || []
  const ids = templateBlankIds(frame.template)

  if (!frame.id) errors.push({ type: 'missing-id', message: 'Frame is missing an id.' })
  if (!frame.beat) errors.push({ type: 'missing-beat', message: 'Frame is missing a beat.' })
  if (!frame.template) errors.push({ type: 'missing-template', message: 'Frame is missing a template.' })
  if (GENERIC_FRAME_TEXT.test(frame.template || '')) errors.push({ type: 'generic-frame-template', message: `Frame "${frame.id}" uses generic fallback text.` })
  if (HELPER_SOLVES_TEMPLATE.test(frame.template || '')) errors.push({ type: 'helper-solves-template', message: `Frame "${frame.id}" makes the helper sound like the main actor.` })
  if (HELPER_COSOLVES_TEMPLATE.test(frame.template || '')) errors.push({ type: 'helper-cosolves-template', message: `Frame "${frame.id}" makes the helper a co-solver instead of an idea giver.` })
  if (OBJECT_ONLY_CLIMAX_TEMPLATE.test(frame.template || '')) errors.push({ type: 'object-only-climax-template', message: `Frame "${frame.id}" does not show the child causing the result.` })
  if (!ids.length) errors.push({ type: 'missing-template-blanks', message: 'Frame template does not contain blanks.' })
  if (!blanks.length) errors.push({ type: 'missing-blanks', message: 'Frame has no blank definitions.' })
  if (blanks.length > 3) errors.push({ type: 'too-many-blanks', message: 'Frame has more than three blanks.' })

  blanks.forEach((blank) => {
    if (!ids.includes(blank.id)) errors.push({ type: 'blank-not-in-template', message: `Blank "${blank.id}" is not in the template.` })
    if (!blank.partOfSpeech) errors.push({ type: 'missing-part-of-speech', message: `Blank "${blank.id}" is missing part of speech metadata.` })
    if (!blank.semanticRole || !blank.allowedRole || !blank.blankType) errors.push({ type: 'missing-semantic-role', message: `Blank "${blank.id}" is missing role metadata.` })
    if (!blank.choices?.length) errors.push({ type: 'empty-choices', message: `Blank "${blank.id}" has no compatible choices.` })
    ;(blank.choices || []).forEach((choice) => {
      const result = validateWordFitsBlank(choice, blank, {
        expectedThemeFamily: options.expectedThemeFamily || frame.themeIdentity?.themeFamily,
        ...(blank.validationContext || {}),
      })
      result.errors.forEach((error) => errors.push({ ...error, blankId: blank.id, word: choice.label }))
    })
  })

  ids.forEach((id) => {
    if (!blanks.some((blank) => blank.id === id)) errors.push({ type: 'template-blank-without-definition', message: `Template blank "${id}" has no definition.` })
  })

  return { ok: errors.length === 0, errors }
}

export function validateLevel3Frames(frames = [], options = {}) {
  const results = frames.map((frame) => ({ frameId: frame.id, ...validateLevel3Frame(frame, options) }))
  return {
    ok: results.every((result) => result.ok),
    results,
    errors: results.flatMap((result) => result.errors.map((error) => ({ ...error, frameId: result.frameId }))),
  }
}

export function validateLevel3FrameSelections(frame = {}, selections = {}, options = {}) {
  const frameResult = validateLevel3Frame(frame, options)
  const errors = [...frameResult.errors]
  ;(frame.blanks || []).forEach((blank) => {
    const selected = selections[blank.id]
    if (!selected) {
      errors.push({ type: 'missing-selection', message: `Blank "${blank.id}" has no selected word.` })
      return
    }
    const result = validateWordFitsBlank(selected, blank, {
      expectedThemeFamily: options.expectedThemeFamily || frame.themeIdentity?.themeFamily,
      ...(blank.validationContext || {}),
      ...options,
    })
    result.errors.forEach((error) => errors.push({ ...error, blankId: blank.id, word: selected.label }))
  })
  const sentence = renderLevel3FrameSentence(frame, selections)
  if (sentence.includes('______')) errors.push({ type: 'unfilled-sentence', message: 'Rendered sentence still has an unfilled blank.' })
  return { ok: errors.length === 0, errors, sentence }
}

export function assertValidLevel3Frame(frame = {}, options = {}) {
  const result = validateLevel3Frame(frame, options)
  if (!result.ok) {
    const message = result.errors.map((error) => error.message).join(' ')
    throw new Error(message || 'Invalid Level 3 frame.')
  }
  return frame
}

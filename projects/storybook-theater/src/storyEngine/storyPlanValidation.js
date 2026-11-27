import { hasRepeatedStateObjectPhrase } from './objectNormalizer.js'
import { validateObjectStateCompatibility, validateThemeObjectCompatibility } from './objectStateRules.js'
import { validateProblemChoice } from './problemChoiceBuilder.js'
import { validateSeasonalVisual } from './seasonalVisualRules.js'
import { isActionPhrase } from './storyEntityNormalizer.js'

const phrase = (...parts) => parts.join(' ')

const BAD_PHRASES = [
  /\bclue spot\b/i,
  /\bhelp(?:ed)? together\b/i,
  /\bfriend feels better\b/i,
  /\bthe plan works again\b/i,
  new RegExp(`\\b${phrase('story', 'object')}\\b`, 'i'),
  new RegExp(`\\b${phrase('story', 'place')}\\b`, 'i'),
  new RegExp(`\\b${['object', 'Prop'].join('')}\\b`, 'i'),
  new RegExp(`\\b${phrase('generic', 'object')}\\b`, 'i'),
  /\bmissing shield was missing\b/i,
  /\bmessy basketball\b/i,
  /\bbroken secret plan\b/i,
  /\bstuck secret plan\b/i,
  /\bmake the crosswalk safe was missing\b/i,
  /\bfound the make the crosswalk safe\b/i,
  /\bsave the sled race was missing\b/i,
  /\ba stuck hot cocoa\b/i,
  new RegExp(`\\b${phrase('story', 'table')}\\b`, 'i'),
  /\bstory guide\b/i,
  /\bneedswater\b/i,
  /\bneedsWater\b/i,
  /\b(?:rolled|fixed|patched|tightened|pumped|filled|opened|lit|painted)\s+the\s+(?:group|team|class|people|friends|children|kids)\b/i,
  /\bcity helper came to help\b/i,
  /\bcommunity helper came to help\b/i,
]

function isCompleteProblemSentence(value = '') {
  const text = String(value || '').replace(/\s+/g, ' ').trim()
  if (!text) return false
  if (/^(?:a|an|the)\s+(?:missing|lost|hidden|broken|stuck|blocked|fallen|messy|spilled|flat|quiet|dark|dim)\s+\w+/i.test(text)) {
    return false
  }
  const body = text.replace(/^but\s+/i, '')
  const wordCount = body.split(/\s+/).filter(Boolean).length
  if (wordCount >= 8 && /\b(?:before|until|because|so|right before|every time)\b/i.test(body)) return true
  if (wordCount >= 8 && /^but\b/i.test(text) && /\b(?:like|into|across|around|above|over|under|beside|inside|outside|on|at|in)\b/i.test(body)) return true
  return /\b(?:was|were|is|are|fell|needed|could|would|became|got|went)\b/i.test(text)
    || /\b\w+\s+(?:spilled|rolled|covered|waddled|leaned|lean|leans|flowed|filled|popped|floated|blinked|broke|waited|sat|stood|slipped|slip|slips|twisted|twist|twists|scrambled|scramble|scrambles|flipped|flip|flips|fluttered|flutter|flutters|scattered|scatter|scatters|blasted|blast|blasts|refused|refuse|refuses|zoomed|zoom|zooms|jumbled|jumble|jumbles|tumbled|tumble|tumbles|hid|hide|hides|scooted|scoot|scoots|warmed|warm|warms|blurred|blur|blurs|flashed|flash|flashes|dripped|drip|drips|drooped|droop|droops|rang|ring|rings|played|play|plays|tapped|tap|taps|rumbled|rumble|rumbles|wiggled|wiggle|wiggles|oozed|ooze|oozes|hovered|hover|hovers|drifted|drift|drifts)\b/i.test(text)
}

export function validateAnimationSync(storyPlan = {}) {
  const errors = []
  if (storyPlan.themeIdentity?.themeFamily === 'castle' && /protect the castle/i.test(storyPlan.goal?.sentence || '')) {
    if (['snowman', 'sign', 'trafficCone'].includes(storyPlan.problem?.objectKey)) {
      errors.push(`castle protect story cannot use ${storyPlan.problem.objectKey}`)
    }
  }
  const seasonal = validateSeasonalVisual(storyPlan.scene?.backgroundKey || storyPlan.problem?.scene?.backgroundKey || '', {
    themeIdentity: storyPlan.themeIdentity,
    sentence: storyPlan.problem?.sentence,
    storyPlan,
  })
  errors.push(...seasonal.errors)
  return { ok: errors.length === 0, errors }
}

export function validateStoryPlan(storyPlan = {}) {
  const lines = [
    storyPlan.goal?.sentence,
    storyPlan.problem?.sentence,
    storyPlan.attempt?.sentence,
    storyPlan.climax?.sentence,
    storyPlan.solution?.sentence,
    storyPlan.ending?.sentence,
  ].filter(Boolean)
  const errors = []
  lines.forEach((line) => {
    if (hasRepeatedStateObjectPhrase(line)) errors.push(`Repeated state/object phrase: ${line}`)
    BAD_PHRASES.forEach((pattern) => {
      if (pattern.test(line)) errors.push(`Bad phrase in line: ${line}`)
    })
  })
  const objectKey = storyPlan.problem?.objectKey
  const objectLabel = storyPlan.problem?.objectLabel || ''
  const state = storyPlan.problem?.state
  if (isActionPhrase(objectLabel)) errors.push(`Problem object is an action phrase: ${objectLabel}`)
  if (normalizedForCompare(objectLabel) && normalizedForCompare(objectLabel) === normalizedForCompare(storyPlan.goal?.actionLabel)) {
    errors.push(`Problem object repeats goal action phrase: ${objectLabel}`)
  }
  if (storyPlan.problem?.sentence && !isCompleteProblemSentence(storyPlan.problem.sentence)) {
    errors.push(`Problem sentence is not a complete story beat: ${storyPlan.problem.sentence}`)
  }
  if (/^(?:friend|city helper|community helper|helper|story helper|story guide|friendly helper|idea helper|careful guide|camp helper)$/i.test(storyPlan.helper?.label || '')) {
    errors.push(`Helper label is too generic: ${storyPlan.helper?.label}`)
  }
  if (new RegExp(`${phrase('story', 'table')}|${phrase('story', 'place')}`, 'i').test(storyPlan.problem?.locationLabel || storyPlan.problem?.location || '')) {
    errors.push('Problem location used forbidden generic fallback')
  }
  if (/\b(group|people|class|team)\b/i.test(storyPlan.problem?.objectLabel || storyPlan.problem?.objectKey || '') && /\bmissing from\b/i.test(storyPlan.problem?.sentence || '')) {
    errors.push('Living group used object missing-from problem frame')
  }
  ;[
    ['attempt', storyPlan.attempt],
    ['climax', storyPlan.climax],
  ].forEach(([beat, beatPlan]) => {
    if (beatPlan?.targetObjectKey || beatPlan?.targetObjectLabel) {
      const matchesProblem = targetMatchesProblem(beatPlan, objectKey, objectLabel)
      if (!matchesProblem) {
        errors.push(`${beat} target object drifted away from problem object: ${beatPlan.targetObjectLabel || beatPlan.targetObjectKey}`)
      }
    }
  })
  const lockedBlueprint = storyPlan.meta?.storyPodEngine || storyPlan.storyBlueprint?.source === 'story-pod-engine'
  if (!lockedBlueprint) {
    const goalSupport = validateProblemChoice({
      chainId: storyPlan.problem?.chainId || 'final-story-plan',
      problemSentence: storyPlan.problem?.sentence || `The ${objectLabel || objectKey || 'story part'} was ${state || 'not ready'}.`,
      problemObjectKey: objectKey,
      problemObjectLabel: objectLabel,
      problemState: state,
      scene: {
        propKey: storyPlan.scene?.propKey || storyPlan.problem?.scene?.propKey || objectKey || 'storyPart',
        backgroundKey: storyPlan.scene?.backgroundKey || storyPlan.problem?.scene?.backgroundKey || storyPlan.setting?.backgroundKey || 'storyBackground',
      },
      attemptOptions: [storyPlan.attempt || { label: 'try the story part' }],
      solutionOptions: [storyPlan.solution || { label: 'finish the story' }],
    }, {
      themeIdentity: storyPlan.themeIdentity,
      goal: storyPlan.goal,
      selectedGoal: storyPlan.goal,
    })
    goalSupport.errors
      .filter((error) => /\bdoes not support goal\b/.test(error))
      .forEach((error) => errors.push(`Final plan ${error}`))
  }
  const stateCheck = validateObjectStateCompatibility(objectKey, state)
  const themeCheck = validateThemeObjectCompatibility(objectKey, storyPlan.themeIdentity)
  errors.push(...stateCheck.errors, ...themeCheck.errors, ...validateAnimationSync(storyPlan).errors)
  return { ok: errors.length === 0, errors }
}

function normalizedForCompare(value = '') {
  return String(value || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
}

function targetMatchesProblem(beatPlan = {}, problemKey = '', problemLabel = '') {
  const targetKey = normalizedForCompare(beatPlan.targetObjectKey)
  const targetLabel = normalizedForCompare(beatPlan.targetObjectLabel)
  const key = normalizedForCompare(problemKey)
  const label = normalizedForCompare(problemLabel)
  if (targetKey && key && targetKey === key) return true
  if (targetLabel && label && targetLabel === label) return true
  if (targetLabel && key && targetLabel === key) return true
  if (targetKey && label && targetKey === label) return true
  return false
}

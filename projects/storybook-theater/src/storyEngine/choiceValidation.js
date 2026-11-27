import { validateProblemChoice } from './problemChoiceBuilder.js'
import { isGenericFallbackChoiceLabel } from './genericChoiceRules.js'

const META_SOLUTION = /\b(?:the\s+)?story\s+could\s+continue\b|\bcontinue(?:s|d)?\s+(?:the\s+)?story\b|\bfinish(?:ed)?(?:\s+the)?\s+story\b|\bstory\s+continues\b|\bnext\b|generic success|checkmark only/i
const phrase = (...parts) => parts.join(' ')
const FORBIDDEN_LABELS = [
  /broken magic seed/i,
  /messy magic seed/i,
  /stuck magic seed/i,
  /broken mossy log/i,
  /stuck lantern/i,
  /bring back the forest magic was missing/i,
  /make the crosswalk safe was missing/i,
  new RegExp(phrase('story', 'place'), 'i'),
  new RegExp(phrase('story', 'table'), 'i'),
  /\b(?:bright|sparkle|helper|story|world|land|theme)\s+sign\b/i,
  /clue spot/i,
]

function stripArticle(value = '') {
  return String(value || '').replace(/\s+/g, ' ').trim().replace(/^(?:the|a|an)\s+/i, '')
}

function selectedChainId(context = {}) {
  return context.problem?.storyPlanPatch?.problem?.chainId
    || context.problem?.authorityContext?.chain?.chainId
    || context.problem?.authorityContext?.chainId
    || context.problem?.chainId
    || context.problem?.sourceChainId
    || context.selectedProblem?.storyPlanPatch?.problem?.chainId
    || context.selectedProblem?.authorityContext?.chain?.chainId
    || context.selectedProblem?.authorityContext?.chainId
    || context.selectedProblem?.chainId
    || context.selectedProblem?.sourceChainId
    || ''
}

function optionChainId(choice = {}) {
  return choice.storyPlanPatch?.problem?.chainId
    || choice.authorityContext?.chain?.chainId
    || choice.authorityContext?.chainId
    || choice.chainId
    || choice.sourceChainId
    || ''
}

function isStoryPodChoice(choice = {}) {
  return choice.generatedBy === 'story-pod-engine' || choice.source === 'storyPodEngine' || Boolean(choice.storyPodId)
}

function isAllowedPreschoolFeeling(value = '') {
  return /^(?:proud|happy|safe|calm|kind|excited|surprised|cozy|thankful|brave|hopeful|relieved|curious|cheerful|joyful|creative|strong|gentle|silly)$/i.test(stripArticle(value))
}

export function validateChoiceForBeat(choice = {}, beat = choice.beat, storyContext = {}) {
  const errors = []
  const label = String(choice.label || '')
  if (!label.trim()) errors.push('missing label')
  FORBIDDEN_LABELS.forEach((pattern) => {
    if (pattern.test(label)) errors.push(`forbidden label ${pattern}`)
  })

  if (beat === 'theme' && !choice.id) errors.push('theme choice missing id')
  if (beat === 'hero' && !(choice.entityType || choice.actorKey || choice.renderMode || label)) errors.push('hero missing actor plan')
  if (beat === 'setting' && !(choice.backgroundKey || choice.scene?.backgroundKey || label)) errors.push('setting missing background')
  if (beat === 'goal' && !/\b\w+\b/.test(label)) errors.push('goal missing action/object')

  if (beat === 'problem') {
    if (isStoryPodChoice(choice)) {
      if (!choice.storyPodId) errors.push('story pod problem missing storyPodId')
      if (!choice.problemFamily) errors.push('story pod problem missing problemFamily')
      if (!(choice.problemObjectLabel || choice.objectLabel)) errors.push('story pod problem missing problem object')
      if (!(choice.scene?.propKey || choice.problemObjectKey)) errors.push('story pod problem missing scene prop')
    } else {
      const result = validateProblemChoice(choice, storyContext)
      if (!result.ok) errors.push(...result.errors)
    }
    if (!optionChainId(choice)) errors.push('problem choice missing chainId')
  }

  if (['helper', 'attempt', 'climaxAction', 'solution'].includes(beat)) {
    const expectedChainId = selectedChainId(storyContext)
    const actualChainId = optionChainId(choice)
    if (expectedChainId && actualChainId && expectedChainId !== actualChainId) {
      errors.push(`choice chain ${actualChainId} does not match selected chain ${expectedChainId}`)
    }
    if (expectedChainId && !actualChainId) errors.push(`${beat} choice missing selected chain metadata`)
  }

  if (['helper', 'attempt', 'climaxAction', 'solution'].includes(beat) && isGenericFallbackChoiceLabel(label, beat)) {
    errors.push(`${beat} choice is generic fallback`)
  }

  if (beat === 'helper' && /^(?:friend|helper|city helper|community helper|story helper|story guide|friendly helper|idea helper|careful guide)$/i.test(stripArticle(label))) {
    errors.push('helper choice is too generic')
  }
  if (beat === 'solution' && META_SOLUTION.test(label)) {
    errors.push('solution choice is meta filler')
  }

  if (beat === 'endingFeeling' && /\bmissing|broken|stuck|blocked|solve|fix\b/i.test(label)) {
    errors.push('ending feeling is still problem-solving')
  }
  if (beat === 'endingFeeling' && isStoryPodChoice(choice)) {
    if (!isAllowedPreschoolFeeling(choice.feeling || label)) errors.push('ending tone is missing a preschool feeling')
  } else if (beat === 'endingFeeling' && !isAllowedPreschoolFeeling(label)) {
    errors.push('ending feeling is not a preschool feeling')
  }

  return {
    ok: errors.length === 0,
    errors,
  }
}

export function filterValidChoicesForBeat(choices = [], beat, storyContext = {}) {
  return choices.filter((choice) => validateChoiceForBeat(choice, beat || choice.beat, storyContext).ok)
}

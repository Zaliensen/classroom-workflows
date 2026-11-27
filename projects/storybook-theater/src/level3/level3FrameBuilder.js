import { buildLevel3WordBank, resolveLevel3StoryPlan, wordBankForBlank } from './level3WordBankBuilder.js'
import { displayPartOfSpeech, validateWordFitsBlank } from './level3WordValidation.js'
import { defaultSettingForTheme } from '../storyEngine/defaultThemeFrames.js'

const BEAT_ORDER = ['hero', 'setting', 'goal', 'problem', 'helper', 'attempt', 'climaxAction', 'solution', 'endingFeeling']

function clean(value) {
  return String(value || '').replace(/\s+/g, ' ').trim()
}

function blankDef(id, label, partOfSpeech, semanticRole, wordBank, prompt, extra = {}) {
  const blank = {
    id,
    label,
    prompt: prompt || `Pick a ${displayPartOfSpeech(partOfSpeech).toLowerCase()}.`,
    partOfSpeech,
    semanticRole,
    allowedRole: semanticRole,
    blankType: semanticRole,
    requiredCategories: extra.requiredCategories || [],
    validationContext: extra.validationContext || {},
    ...extra,
  }
  const choices = wordBankForBlank(wordBank, blank, extra.validationContext).map((choice) => ({
    ...choice,
    blankId: id,
    blankLabel: label,
    canFillBlankIds: [...new Set([...(choice.canFillBlankIds || []), id])],
  }))
  return {
    ...blank,
    choices,
    choicePool: choices,
  }
}

function makeFrame({ id, beat, question, template, blanks, visualCue, animation, sentenceForSelections, storyPlan, sectionLabel }) {
  return {
    id,
    beat,
    sectionLabel,
    question,
    template,
    blanks,
    primaryBlank: blanks[0]?.id,
    visualCue,
    animation,
    storyPlanId: storyPlan?.problem?.chainId || storyPlan?.meta?.chain?.chainId || storyPlan?.themeIdentity?.themeId,
    themeIdentity: storyPlan?.themeIdentity,
    sentenceForSelections,
  }
}

function valueOrBlank(selection, id) {
  return selection?.[id]?.label || '______'
}

function fillTemplate(template, selections = {}) {
  return String(template || '').replace(/\{([^}]+)\}/g, (_, id) => valueOrBlank(selections, id))
}

function buildAnimation(storyPlan, beat, verb, prop) {
  return {
    verb: clean(verb || storyPlan.scene?.actionType || storyPlan.goal?.actionKey || beat),
    prop: clean(prop || storyPlan.problem?.objectLabel || storyPlan.scene?.propLabel),
    background: storyPlan.setting?.backgroundKey || storyPlan.scene?.backgroundKey,
    cue: storyPlan.scene?.propLabel || storyPlan.problem?.objectLabel,
  }
}

function themeFallbackObject(themeIdentity = {}) {
  const text = `${themeIdentity.themeId || ''} ${themeIdentity.subThemeId || ''} ${themeIdentity.themeFamily || ''}`.toLowerCase()
  if (/\bspace|rocket|moon\b/.test(text)) return 'moon flag'
  if (/\bocean|reef|sea|boat\b/.test(text)) return 'bubble drum'
  if (/\bcastle|knight|dragon\b/.test(text)) return 'castle banner'
  if (/\bforest|jungle|tree|garden|farm\b/.test(text)) return 'leaf drum'
  if (/\btrain\b/.test(text)) return 'train whistle'
  if (/\bmusic|dance|band\b/.test(text)) return 'stage drum'
  if (/\bsports|soccer|basketball|baseball\b/.test(text)) return 'game ball'
  if (/\bcity|street|community|police|fire\b/.test(text)) return 'town sign'
  if (/\bholiday|christmas|birthday|party\b/.test(text)) return 'party ribbon'
  return 'rainbow drum'
}

function verbFromAction(value = '') {
  return clean(value).replace(/([a-z])([A-Z])/g, '$1 $2').replace(/^(student|they|we|you|now|then)\s+/i, '').split(/\s+/)[0]?.toLowerCase() || ''
}

function allowedActionsForPlan(plan = {}) {
  return [...new Set([
    verbFromAction(plan.attempt?.actionLabel || plan.attempt?.label),
    verbFromAction(plan.climax?.actionKey),
    verbFromAction(plan.scene?.actionType),
  ].filter(Boolean))]
}

function objectWordForPlan(plan = {}, label = '') {
  return {
    label: clean(label || plan.problem?.objectLabel || themeFallbackObject(plan.themeIdentity)),
    objectKey: plan.problem?.objectKey,
    objectType: plan.problem?.entityType || 'object',
    semanticRole: 'problemObject',
    semanticCategories: [plan.problem?.entityType, plan.problem?.state, plan.problem?.objectKey, plan.scene?.actionType].filter(Boolean),
    allowedActions: allowedActionsForPlan(plan),
  }
}

function problemStateCue(state = '') {
  const text = clean(state).replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase()
  if (/\b(?:needs water|needswater|dry|thirsty)\b/.test(text)) return 'needs water'
  if (/\b(?:needs soil|needssoil|not planted|notplanted|unplanted)\b/.test(text)) return 'needs planting'
  if (/\btangled\b/.test(text)) return 'is tangled'
  if (/\b(?:waiting|not ready|notready|needing help|far from base)\b/.test(text)) return 'is waiting'
  if (/\b(?:dim|dark|sleepy|out)\b/.test(text)) return 'needs light'
  if (/\b(?:quiet|silent)\b/.test(text)) return 'needs sound'
  if (/\b(?:flat|empty|gone)\b/.test(text)) return 'needs filling'
  if (/\b(?:messy|spilled|dirty|wet|smudged)\b/.test(text)) return 'is messy'
  if (/\b(?:wobbly|loose|fallen)\b/.test(text)) return 'is wobbly'
  if (/\b(?:closed|locked|guarded)\b/.test(text)) return 'is closed'
  if (/\b(?:stuck|blocked|blocking|heavy)\b/.test(text)) return 'is stuck'
  if (/\b(?:broken|torn|ripped|bent|confusing|unfinished)\b/.test(text)) return 'needs fixing'
  return ''
}

function helperSubject(label = '') {
  const helper = clean(label || 'helper')
  if (/^(?:a|an|the)\s+/i.test(helper)) return helper
  const article = /^[aeiou]/i.test(helper) ? 'An' : 'A'
  return `${article} ${helper}`
}

export function renderLevel3FrameSentence(frame, selections = {}) {
  if (typeof frame?.sentenceForSelections === 'function') return frame.sentenceForSelections(selections)
  return fillTemplate(frame?.template, selections)
}

export function buildLevel3SentenceFrame({ beat, storyPlan, wordBank, studentName = 'Student', variant = 0 } = {}) {
  const plan = resolveLevel3StoryPlan(storyPlan || {}, { studentName })
  const bank = wordBank || buildLevel3WordBank(plan, { studentName })
  const name = clean(studentName || plan.meta?.studentName || 'Student')
  const helper = clean(plan.helper?.label || plan.hero?.label || 'friendly guide')
  const setting = clean(plan.setting?.label || plan.problem?.locationLabel || plan.problem?.location || defaultSettingForTheme(plan.themeIdentity))
  const goalObject = clean(plan.goal?.objectLabel || plan.problem?.objectLabel || themeFallbackObject(plan.themeIdentity))
  const problemObject = clean(plan.problem?.objectLabel || goalObject)
  const problemPlace = clean(plan.problem?.locationLabel || plan.problem?.location || setting)
  const goalAction = clean(plan.goal?.actionLabel || plan.goal?.action || `tap the ${goalObject}`)
  const endingFeeling = clean(plan.ending?.feeling || 'proud')
  const beatKey = beat || BEAT_ORDER[Math.abs(variant) % BEAT_ORDER.length]

  const templates = {
    hero: () => makeFrame({
      id: `level3-${beatKey}-opening`,
      beat: beatKey,
      question: `Pick how ${name} feels in the story.`,
      template: `${name} started at the ${setting} feeling {feeling}.`,
      visualCue: setting,
      animation: buildAnimation(plan, beatKey, 'enter', setting),
      storyPlan: plan,
      blanks: [
        blankDef('feeling', 'Feeling', 'feeling', 'feeling', bank, `Pick how ${name} feels.`),
      ],
    }),
    setting: () => makeFrame({
      id: `level3-${beatKey}-setting-detail`,
      beat: beatKey,
      question: `What kind of place is the ${setting}?`,
      template: `The ${setting} felt {adjective} and ready for ${name}.`,
      visualCue: setting,
      animation: buildAnimation(plan, beatKey, 'show', setting),
      storyPlan: plan,
      blanks: [
        blankDef('adjective', 'Place word', 'adjective', 'settingAdjective', bank, `Pick how the ${setting} feels.`),
      ],
    }),
    goal: () => makeFrame({
      id: `level3-${beatKey}-goal-place`,
      beat: beatKey,
      question: `What kind of plan should ${name} try?`,
      template: `${name} wanted to ${goalAction} at the ${setting} with a {adjective} plan.`,
      visualCue: goalObject,
      animation: buildAnimation(plan, beatKey, plan.goal?.actionKey, goalObject),
      storyPlan: plan,
      blanks: [
        blankDef('adjective', 'Plan word', 'adjective', 'planAdjective', bank, 'Pick what the plan feels like.'),
      ],
    }),
    problem: () => makeFrame({
      id: `level3-${beatKey}-problem-place`,
      beat: beatKey,
      question: `What happened to the ${problemObject}?`,
      template: `At the ${setting}, the ${problemObject} was {adjective}.`,
      visualCue: problemObject,
      animation: buildAnimation(plan, beatKey, 'problem', problemObject),
      storyPlan: plan,
      blanks: [
        blankDef('adjective', 'Problem word', 'adjective', 'problemWord', bank, `Pick what happened to the ${problemObject}.`, {
          validationContext: { objectWord: objectWordForPlan(plan, problemObject) },
        }),
      ],
    }),
    helper: () => makeFrame({
      id: `level3-${beatKey}-helper-adjective`,
      beat: beatKey,
      question: `What kind of helper gives an idea?`,
      template: `${name} met ${helperSubject(helper)} at the ${setting}. The helper was {adjective} and gave an idea for the ${problemObject}.`,
      visualCue: helper,
      animation: buildAnimation(plan, beatKey, 'help', helper),
      storyPlan: plan,
      blanks: [
        blankDef('adjective', 'Helper word', 'adjective', 'characterAdjective', bank, 'Pick how the helper acts.'),
      ],
    }),
    attempt: () => makeFrame({
      id: `level3-${beatKey}-attempt-place`,
      beat: beatKey,
      question: problemStateCue(plan.problem?.state)
        ? `The ${problemObject} ${problemStateCue(plan.problem?.state)}. What should ${name} do?`
        : `What should ${name} do to help the ${problemObject}?`,
      template: `${name} used the idea to {verb} the ${problemObject} at the ${setting}.`,
      visualCue: problemPlace,
      animation: buildAnimation(plan, beatKey, plan.attempt?.actionKey, problemObject),
      storyPlan: plan,
      blanks: [
        blankDef('verb', 'Action', 'verb', 'actionVerb', bank, `Pick the small action for the ${problemObject}.`, {
          validationContext: { objectWord: objectWordForPlan(plan, problemObject) },
        }),
      ],
    }),
    climaxAction: () => makeFrame({
      id: `level3-${beatKey}-climax-result`,
      beat: beatKey,
      question: `How does the ${problemObject} look now?`,
      template: `At last, ${name} made the ${problemObject} {adjective} at the ${setting}.`,
      visualCue: problemObject,
      animation: buildAnimation(plan, beatKey, plan.climax?.actionKey, problemObject),
      storyPlan: plan,
      blanks: [
        blankDef('adjective', 'Changed word', 'adjective', 'resultWord', bank, `Pick how the ${problemObject} changed.`, {
          validationContext: { objectWord: objectWordForPlan(plan, problemObject) },
        }),
      ],
    }),
    solution: () => makeFrame({
      id: `level3-${beatKey}-solution-feeling`,
      beat: beatKey,
      question: `How should it feel when the ${problemObject} is ready?`,
      template: `${name} could ${goalAction} at the ${setting}. Everyone felt {feeling}.`,
      visualCue: goalObject,
      animation: buildAnimation(plan, beatKey, plan.solution?.actionKey, goalObject),
      storyPlan: plan,
      blanks: [
        blankDef('feeling', 'Feeling', 'feeling', 'feeling', bank, 'Pick a feeling.'),
      ],
    }),
    endingFeeling: () => makeFrame({
      id: `level3-${beatKey}-ending-feeling`,
      beat: beatKey,
      question: 'Pick the ending feeling.',
      template: `${name} felt {feeling} at the ${setting}.`,
      visualCue: endingFeeling,
      animation: buildAnimation(plan, beatKey, 'smile', endingFeeling),
      storyPlan: plan,
      blanks: [
        blankDef('feeling', 'Feeling', 'feeling', 'feeling', bank, 'Pick how the story ends.'),
      ],
    }),
  }

  return (templates[beatKey] || templates.setting)()
}

export function buildLevel3SentenceFrames(storyPlanOrState = {}, options = {}) {
  const storyPlan = resolveLevel3StoryPlan(storyPlanOrState, options)
  const wordBank = buildLevel3WordBank(storyPlan, options)
  if (options.paragraphs === true) {
    return buildLevel3ParagraphFrames(storyPlan, wordBank, options)
  }
  const beats = options.beats || BEAT_ORDER
  return beats.map((beat, index) => buildLevel3SentenceFrame({
    beat,
    storyPlan,
    wordBank,
    studentName: options.studentName || storyPlan.meta?.studentName,
    variant: index,
  }))
}

export function buildLevel3ParagraphFrames(storyPlanOrState = {}, wordBank, options = {}) {
  const plan = resolveLevel3StoryPlan(storyPlanOrState, options)
  const bank = wordBank || buildLevel3WordBank(plan, options)
  const name = clean(options.studentName || plan.meta?.studentName || 'Student')
  const hero = clean(plan.hero?.label || name || 'the hero')
  const helper = clean(plan.helper?.label || plan.hero?.label || 'friendly guide')
  const setting = clean(plan.setting?.label || plan.problem?.locationLabel || plan.problem?.location || defaultSettingForTheme(plan.themeIdentity))
  const goalObject = clean(plan.goal?.objectLabel || plan.problem?.objectLabel || themeFallbackObject(plan.themeIdentity))
  const problemObject = clean(plan.problem?.objectLabel || goalObject)
  const goalAction = clean(plan.goal?.actionLabel || plan.goal?.action || `tap the ${goalObject}`)
  const frames = [
    {
      id: 'level3-paragraph-beginning',
      beat: 'beginning',
      sectionLabel: 'Beginning',
      question: 'Build the beginning of your story.',
      template: `${name} felt {heroFeeling} at the ${setting}. The day was {settingAdjective}, and ${name} wanted to ${goalAction}.`,
      visualCue: setting,
      animation: buildAnimation(plan, 'beginning', 'enter', setting),
      blanks: [
        blankDef('heroFeeling', 'Feeling', 'feeling', 'feeling', bank, `Pick how ${name} feels.`),
        blankDef('settingAdjective', 'Describing word', 'adjective', 'settingAdjective', bank, `Pick what the day was like.`),
      ],
    },
    {
      id: 'level3-paragraph-middle',
      beat: 'middle',
      sectionLabel: 'Middle',
      question: `Build what blocks the goal and what ${name} does to the ${problemObject}.`,
      template: `Then the ${problemObject} was {problemState} at the ${setting}. The {helperAdjective} ${helper} gave ${name} an idea, and ${name} used it to {actionVerb} the ${problemObject}.`,
      visualCue: problemObject,
      animation: buildAnimation(plan, 'middle', plan.attempt?.actionKey, problemObject),
      blanks: [
        blankDef('problemState', 'Problem word', 'adjective', 'problemWord', bank, `Pick what happened to the ${problemObject}.`, {
          validationContext: { objectWord: objectWordForPlan(plan, problemObject) },
        }),
        blankDef('helperAdjective', 'Describing word', 'adjective', 'characterAdjective', bank, `Pick a word that describes ${helper}.`),
        blankDef('actionVerb', 'Action', 'verb', 'actionVerb', bank, `Pick the small action for the ${problemObject}.`, {
          validationContext: { objectWord: objectWordForPlan(plan, problemObject) },
        }),
      ],
    },
    {
      id: 'level3-paragraph-end',
      beat: 'end',
      sectionLabel: 'End',
      question: `Build how the ${problemObject} gets ready and the goal happens.`,
      template: `At last, ${name} made the ${problemObject} {resultWord}. ${name} could ${goalAction}, and everyone felt {endingFeeling} at the ${setting}.`,
      visualCue: goalObject,
      animation: buildAnimation(plan, 'end', plan.solution?.actionKey, goalObject),
      blanks: [
        blankDef('resultWord', 'Changed word', 'adjective', 'resultWord', bank, `Pick how the ${problemObject} changed.`, {
          validationContext: { objectWord: objectWordForPlan(plan, problemObject) },
        }),
        blankDef('endingFeeling', 'Feeling', 'feeling', 'feeling', bank, 'Pick the ending feeling.'),
      ],
    },
  ]

  return frames.map((frame) => makeFrame({ ...frame, storyPlan: plan }))
}

export function validateSelectionForFrame(frame, blank, word, context = {}) {
  return validateWordFitsBlank(word, blank, {
    ...context,
    expectedThemeFamily: frame?.themeIdentity?.themeFamily,
  })
}

import { SUBTHEME_CONTEXT_PACKS, THEME_IDENTITY_OVERRIDES, getSubthemeContextPack } from './storyContextChains.js'
import { getObjectProblemRule, inferObjectStateFromLabel, normalizeStoryObjectKey } from './storyContextObjectRules.js'
import { repairStudentVisibleText, choiceHasUnsafeLabel } from './storyContextReplacementRules.js'
import { validateAuthoritativeStoryContext, validateChoiceForContext } from './storyContextValidation.js'

const slugify = (value = '') =>
  String(value || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

const cleanLabel = (value = '') => repairStudentVisibleText(String(value || '').replace(/\.$/, '').trim())

const iconForBeat = {
  hero: '🧑',
  setting: '📍',
  goal: '🎯',
  problem: '⚠️',
  helper: '🤝',
  attempt: '🔎',
  climaxAction: '🌟',
  solution: '✅',
  endingFeeling: '😊',
}

function option(themeId, beat, label, extra = {}) {
  const safeLabel = cleanLabel(label)
  return {
    id: `${themeId || 'story'}-${beat}-${slugify(safeLabel)}-${extra.contextChainId || extra.problemState || ''}`.replace(/-$/, ''),
    label: safeLabel,
    image: extra.image || iconForBeat[beat] || '✨',
    theme: themeId,
    beat,
    role: beat,
    tags: extra.tags || [],
    generated: true,
    authorityGenerated: true,
    ...extra,
    label: safeLabel,
  }
}

function chainProblemLabel(chain) {
  return cleanLabel(chain.problemSentence || `${chain.problemObject} ${chain.problemState}`)
}

function objectLabelForKey(objectKey = '') {
  return getObjectProblemRule(objectKey)?.label
    || String(objectKey || 'story item').replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase()
}

function isPluralObjectLabel(label = '') {
  const clean = String(label || '').trim().toLowerCase()
  if (!clean) return false
  if (/\b(people|children|teeth|feet|mice|geese)\b/.test(clean)) return true
  if (/\b(glass|grass|class|dress|cross|boss)\b/.test(clean)) return false
  return /\b[a-z]+s\b/.test(clean)
}

function objectWasPhrase(objectLabel = '', adjective = 'ready') {
  const verb = isPluralObjectLabel(objectLabel) ? 'were' : 'was'
  return `the ${objectLabel} ${verb} ${adjective}`
}

function uniqueLabels(labels = []) {
  const seen = new Set()
  return labels.filter((label) => {
    const clean = cleanLabel(label)
    const key = clean.toLowerCase()
    if (!clean || seen.has(key)) return false
    seen.add(key)
    return true
  })
}

function filterProblemChainsForGoal(chains = [], selectedGoal = {}) {
  const goalText = `${selectedGoal?.label || selectedGoal || ''}`.toLowerCase()
  if (!goalText) return chains
  const objectHints = []
  if (/\bradio\b/.test(goalText)) objectHints.push('radio')
  if (/\b(crosswalk|cone|street safe|safely cross|safe)\b/.test(goalText)) objectHints.push('safetyCone')
  if (/\b(hose|truck|station)\b/.test(goalText)) objectHints.push('hose', 'alarm')
  if (/\b(alarm|signal)\b/.test(goalText)) objectHints.push('alarm')
  if (/\b(secret door|door|hidden room|vault)\b/.test(goalText)) objectHints.push('secretDoor', 'vaultDoor', 'hiddenKey')
  if (/\b(secret plan|plan|symbols)\b/.test(goalText)) objectHints.push('secretPlan')
  if (/\b(basketball|ball|game|pass|shot|team)\b/.test(goalText)) objectHints.push('basketball', 'whistle')
  if (/\b(egg|basket|bunny|hunt)\b/.test(goalText)) objectHints.push('egg', 'basket')
  if (/\b(wrapping|gift|present|wrap)\b/.test(goalText)) objectHints.push('wrappingPaper')
  if (!objectHints.length) return chains
  const filtered = chains.filter((chain) => objectHints.includes(chain.problemObject))
  return filtered.length ? filtered : chains
}

function expandProblemChainsForChoices(chains = []) {
  if (chains.length !== 1) return chains
  const [chain] = chains
  const rule = getObjectProblemRule(chain.problemObject)
  const objectLabel = objectLabelForKey(chain.problemObject)
  const alternateSentence = rule?.allowedProblemSentences?.find((sentence) => cleanLabel(sentence) !== chainProblemLabel(chain))
    || (chain.problemState === 'missing'
      ? `The ${objectLabel} would not wake up.`
      : chain.problemState === 'empty'
        ? `The ${objectLabel} needed to be filled.`
        : `The ${objectLabel} needed one clear next step.`)
  return [
    chain,
    {
      ...chain,
      id: `${chain.id}-alternate`,
      problemSentence: alternateSentence,
      problemState: inferObjectStateFromLabel(alternateSentence) || chain.problemState,
    },
  ]
}

function ensureContextLabels(labels = [], beat = '', context = {}) {
  const objectLabel = objectLabelForKey(context.problemObject)
  const rule = getObjectProblemRule(context.problemObject)
  const fallbackByBeat = {
    climaxAction: [
      ...(rule?.allowedClimax || []),
      objectWasPhrase(objectLabel, 'ready'),
      objectWasPhrase(objectLabel, 'safe'),
    ],
    solution: [
      ...(rule?.allowedSolutions || []),
      objectWasPhrase(objectLabel, 'ready'),
      objectWasPhrase(objectLabel, 'safe'),
      objectWasPhrase(objectLabel, 'bright'),
    ],
  }
  const expanded = uniqueLabels([...labels, ...(fallbackByBeat[beat] || [])])
  return expanded.length > 1 ? expanded : uniqueLabels([...expanded, objectWasPhrase(objectLabel, 'ready')])
}

export function resolveThemeIdentity(themeMeta = {}) {
  const themeId = themeMeta.id || themeMeta.theme || themeMeta.label || 'adventure'
  const exact = THEME_IDENTITY_OVERRIDES[themeId]
  if (exact) {
    return {
      themeId,
      themeFamily: exact.themeFamily,
      subThemeId: exact.subThemeId,
      contentPackKey: exact.contentPackKey,
      source: 'exact-subtheme',
      themeTags: themeMeta.tags || [],
    }
  }
  const family = themeMeta.resolvedFamilyKey || themeMeta.themeFamily || themeMeta.theme || themeId
  return {
    themeId,
    themeFamily: family,
    subThemeId: themeId,
    contentPackKey: SUBTHEME_CONTEXT_PACKS[themeId] ? themeId : family,
    source: SUBTHEME_CONTEXT_PACKS[themeId] ? 'subtheme' : 'family',
    themeTags: themeMeta.tags || [],
  }
}

export function getContextPackForIdentity(identity = {}) {
  return getSubthemeContextPack(identity.contentPackKey)
    || getSubthemeContextPack(identity.subThemeId)
    || getSubthemeContextPack(identity.themeFamily)
    || null
}

function inferProblemChain(input = {}, identity = resolveThemeIdentity(input.theme || {})) {
  const pack = getContextPackForIdentity(identity)
  const selectedProblem = input.selectedProblem || input.problem || {}
  const explicitChainId = selectedProblem.contextChainId || selectedProblem.authorityContext?.chainId
  if (pack?.problemChains?.length) {
    if (explicitChainId) {
      const match = pack.problemChains.find((chain) => chain.id === explicitChainId)
      if (match) return match
    }
    const problemText = `${selectedProblem.label || ''} ${selectedProblem.preferredProblemSentence || ''}`.toLowerCase()
    const objectKey = normalizeStoryObjectKey(selectedProblem.problemObject || selectedProblem.objectKey || problemText)
    const state = selectedProblem.problemState || inferObjectStateFromLabel(problemText)
    const exact = pack.problemChains.find((chain) => chain.problemObject === objectKey && (!state || chain.problemState === state))
    if (exact) return exact
    return pack.problemChains[0]
  }
  return null
}

export function buildAuthoritativeStoryContext(input = {}) {
  const identity = resolveThemeIdentity(input.theme || input.selectedTheme || {})
  const pack = getContextPackForIdentity(identity)
  const chain = inferProblemChain(input, identity)
  const selectedProblem = input.selectedProblem || input.problem || {}
  const problemObject = chain?.problemObject || normalizeStoryObjectKey(selectedProblem.problemObject || selectedProblem.label || input.goalObject)
  const problemState = chain?.problemState || selectedProblem.problemState || inferObjectStateFromLabel(selectedProblem.label || '')
  return {
    ...input,
    identity,
    pack,
    chain,
    chainId: chain?.id || null,
    themeId: identity.themeId,
    themeFamily: identity.themeFamily,
    subThemeId: identity.subThemeId,
    problemObject,
    problemState,
    problemSentence: chain?.problemSentence || selectedProblem.preferredProblemSentence || selectedProblem.label || '',
    helperOptions: chain?.helpers || pack?.helpers || [],
    attemptOptions: chain?.attempts || [],
    climaxOptions: chain?.climax || [],
    solutionOptions: chain?.solution || [],
  }
}

export function repairAuthoritativeStoryContext(frame = {}) {
  const next = { ...frame }
  const validation = validateAuthoritativeStoryContext(next)
  if (!validation.ok) {
    const pack = getContextPackForIdentity(next.identity)
    const replacement = pack?.problemChains?.[0]
    if (replacement) {
      next.chain = replacement
      next.chainId = replacement.id
      next.problemObject = replacement.problemObject
      next.problemState = replacement.problemState
      next.problemSentence = replacement.problemSentence
      next.helperOptions = replacement.helpers || pack.helpers || []
      next.attemptOptions = replacement.attempts || []
      next.climaxOptions = replacement.climax || []
      next.solutionOptions = replacement.solution || []
    }
  }
  return { frame: next, validation }
}

export function buildContextThemePack(themeMeta = {}) {
  const identity = resolveThemeIdentity(themeMeta)
  const pack = getContextPackForIdentity(identity)
  if (!pack) return null
  const themeId = identity.themeId
  return {
    display: themeMeta.label || pack.subTheme || themeId,
    authorityPack: true,
    identity,
    beats: {
      hero: (pack.heroes || []).map((label) => option(themeId, 'hero', label, { image: '🧑', themeFamily: identity.themeFamily })),
      setting: (pack.settings || []).map((label) => option(themeId, 'setting', label, { image: '📍', themeFamily: identity.themeFamily })),
      goal: (pack.goals || []).map((label) => option(themeId, 'goal', label, { image: '🎯', themeFamily: identity.themeFamily })),
      problem: getProblemChoicesForGoal({ theme: themeMeta, identity, pack }),
      helper: (pack.helpers || []).map((label) => option(themeId, 'helper', label, { image: '🤝', themeFamily: identity.themeFamily })),
      attempt: [],
      climaxAction: [],
      solution: [],
      endingFeeling: ['proud', 'happy', 'safe', 'excited'].map((label) => option(themeId, 'endingFeeling', label, { image: label === 'proud' ? '🏅' : '😊' })),
    },
  }
}

export function getProblemChoicesForGoal(frame = {}) {
  const identity = frame.identity || resolveThemeIdentity(frame.theme || {})
  const pack = frame.pack || getContextPackForIdentity(identity)
  if (!pack?.problemChains?.length) return []
  return expandProblemChainsForChoices(filterProblemChainsForGoal(pack.problemChains, frame.selectedGoal || frame.goal)).map((chain) => option(identity.themeId, 'problem', chainProblemLabel(chain), {
    image: '⚠️',
    tags: [chain.problemState, chain.problemObject].filter(Boolean),
    problemObject: chain.problemObject,
    problemState: chain.problemState,
    preferredProblemSentence: chain.problemSentence,
    contextChainId: chain.id,
    authorityContext: { chainId: chain.id, identity, chain },
    compatibleWith: { problem: [chain.problemState, chain.problemObject].filter(Boolean) },
  }))
}

export function getHelperChoicesForProblem(frame = {}) {
  const context = frame.chain ? frame : buildAuthoritativeStoryContext(frame)
  const labels = context.chain?.helpers || context.pack?.helpers || context.helperOptions || []
  return labels.map((label) => option(context.identity.themeId, 'helper', label, {
    image: '🤝',
    contextChainId: context.chainId,
    compatibleWith: { problem: [context.problemState, context.problemObject].filter(Boolean) },
    authorityContext: { chainId: context.chainId, identity: context.identity },
  }))
}

export function getAttemptChoicesForProblem(frame = {}) {
  const context = frame.chain ? frame : buildAuthoritativeStoryContext(frame)
  return (context.attemptOptions || []).map((label) => option(context.identity.themeId, 'attempt', label, {
    image: /key|unlock|switch/i.test(label) ? '🗝️' : /pump|fix|valve/i.test(label) ? '🔧' : '🔎',
    contextChainId: context.chainId,
    problemObject: context.problemObject,
    problemState: context.problemState,
    compatibleWith: { problem: [context.problemState, context.problemObject].filter(Boolean) },
    authorityContext: { chainId: context.chainId, identity: context.identity },
  }))
}

export function getClimaxChoicesForProblem(frame = {}) {
  const context = frame.chain ? frame : buildAuthoritativeStoryContext(frame)
  return ensureContextLabels(context.climaxOptions || [], 'climaxAction', context).map((label) => option(context.identity.themeId, 'climaxAction', label, {
    image: '🌟',
    contextChainId: context.chainId,
    problemObject: context.problemObject,
    problemState: context.problemState,
    compatibleWith: { problem: [context.problemState, context.problemObject].filter(Boolean) },
    authorityContext: { chainId: context.chainId, identity: context.identity },
  }))
}

export function getSolutionChoicesForProblem(frame = {}) {
  const context = frame.chain ? frame : buildAuthoritativeStoryContext(frame)
  return ensureContextLabels(context.solutionOptions || [], 'solution', context).map((label) => option(context.identity.themeId, 'solution', label, {
    image: '✅',
    contextChainId: context.chainId,
    problemObject: context.problemObject,
    problemState: context.problemState,
    compatibleWith: { problem: [context.problemState, context.problemObject].filter(Boolean) },
    authorityContext: { chainId: context.chainId, identity: context.identity },
  }))
}

export function getContextChoicesForBeat(beat, frame = {}) {
  if (beat === 'problem') return getProblemChoicesForGoal(frame)
  if (beat === 'helper') return getHelperChoicesForProblem(frame)
  if (beat === 'attempt') return getAttemptChoicesForProblem(frame)
  if (beat === 'climaxAction') return getClimaxChoicesForProblem(frame)
  if (beat === 'solution') return getSolutionChoicesForProblem(frame)
  return []
}

export function mergeContextValidatedBeats(directBeat = [], libraryBeat = [], beat = '', themeMeta = {}) {
  const identity = resolveThemeIdentity(themeMeta)
  const kept = []
  const seen = new Set()
  const append = (option) => {
    if (!option?.label) return
    const repairedLabel = repairStudentVisibleText(option.label, identity)
    const next = { ...option, label: repairedLabel }
    const key = repairedLabel.toLowerCase()
    if (seen.has(key)) return
    if (!validateChoiceForContext(next, beat, { identity }).ok) return
    seen.add(key)
    kept.push(next)
  }
  directBeat.forEach(append)
  libraryBeat.forEach((option) => {
    if (choiceHasUnsafeLabel(option, identity)) return
    append({ ...option, libraryAdded: true })
  })
  return kept
}

export function filterContextSafeOptions(options = [], beat = '', frame = {}) {
  const identity = frame.identity || resolveThemeIdentity(frame.theme || {})
  return options
    .map((item) => ({ ...item, label: repairStudentVisibleText(item.label, identity) }))
    .filter((item) => validateChoiceForContext(item, beat, { ...frame, identity }).ok)
}

export function getAttemptPromptForAuthoritativeContext(frame = {}) {
  const context = frame.chain ? frame : buildAuthoritativeStoryContext(frame)
  const objectLabel = getObjectProblemRule(context.problemObject)?.label || context.problemObject || 'problem part'
  if (['missing', 'lost', 'hidden'].includes(context.problemState)) return `What small action should the child try with the ${objectLabel}?`
  if (['locked', 'closed', 'guarded', 'blocked'].includes(context.problemState) && /door/i.test(objectLabel)) return `How should the child open the ${objectLabel}?`
  if (['confusing', 'unfinished', 'torn', 'smudged'].includes(context.problemState)) return `How should the child fix the ${objectLabel}?`
  if (context.problemState === 'flat') return `How should the child fill the ${objectLabel}?`
  if (context.problemObject === 'safetyCone') return 'How should the child make the crosswalk safe?'
  if (context.problemState === 'broken' || context.problemState === 'jammed') return `How should the child fix the ${objectLabel}?`
  if (['stuck', 'trapped'].includes(context.problemState)) return `How should the child move the ${objectLabel}?`
  return `What small action should the child try with the ${objectLabel}?`
}

import generatedAuthorRules from './generatedAuthorRules.js'

function clean(value = '') {
  return String(value || '').replace(/\s+/g, ' ').trim()
}

function stableHash(value = '') {
  let hash = 2166136261
  const text = String(value || '')
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index)
    hash = Math.imul(hash, 16777619)
  }
  return (hash >>> 0).toString(16).padStart(8, '0')
}

function numberPair(value = [], fallback = [1, 24]) {
  if (!Array.isArray(value) || value.length < 2) return fallback
  const low = Number(value[0])
  const high = Number(value[1])
  if (!Number.isFinite(low) || !Number.isFinite(high)) return fallback
  return [Math.max(1, Math.floor(low)), Math.max(Math.floor(low), Math.floor(high))]
}

function normalizeWordEntries(entries = []) {
  return (Array.isArray(entries) ? entries : [])
    .map((entry) => typeof entry === 'string' ? { value: entry, count: 1 } : entry)
    .map((entry) => ({
      value: clean(entry.value || entry.word || entry.label),
      count: Number(entry.count) || 1,
    }))
    .filter((entry) => entry.value)
}

export function normalizeAuthorRules(profile = generatedAuthorRules) {
  const rhythm = profile.rhythm || {}
  const vocabulary = profile.vocabulary || {}
  return {
    version: profile.version || 1,
    source: profile.source || 'author-rule-profile',
    sourceCount: profile.sourceCount || 0,
    generatedAt: profile.generatedAt || '',
    digest: authorRuleDigest(profile),
    rhythm: {
      averageSentenceWords: Number(rhythm.averageSentenceWords) || 8,
      medianSentenceWords: Number(rhythm.medianSentenceWords) || 8,
      p90SentenceWords: Number(rhythm.p90SentenceWords) || 14,
      targetSentencesPerPage: numberPair(rhythm.targetSentencesPerPage, [1, 2]),
      targetBookPages: numberPair(rhythm.targetBookPages, [10, 12]),
      roleWordBands: rhythm.roleWordBands || generatedAuthorRules.rhythm.roleWordBands,
    },
    authorKnobs: {
      ...generatedAuthorRules.authorKnobs,
      ...(profile.authorKnobs || {}),
    },
    vocabulary: {
      commonSafeWords: normalizeWordEntries(vocabulary.commonSafeWords),
      actionWords: normalizeWordEntries(vocabulary.actionWords),
      sentenceOpeners: normalizeWordEntries(vocabulary.sentenceOpeners),
    },
  }
}

export function authorRuleDigest(profile = generatedAuthorRules) {
  return stableHash(JSON.stringify({
    version: profile.version,
    source: profile.source,
    sourceCount: profile.sourceCount,
    rhythm: profile.rhythm,
    authorKnobs: profile.authorKnobs,
    vocabularySizes: {
      commonSafeWords: profile.vocabulary?.commonSafeWords?.length || 0,
      actionWords: profile.vocabulary?.actionWords?.length || 0,
      sentenceOpeners: profile.vocabulary?.sentenceOpeners?.length || 0,
    },
  }))
}

export function getAuthorRulesForBlueprint(blueprint = {}, storyPlan = {}, options = {}) {
  const profile = options.authorRules || storyPlan.authorRules || storyPlan.meta?.authorRules || generatedAuthorRules
  const normalized = normalizeAuthorRules(profile)
  return {
    ...normalized,
    theme: blueprint.theme || storyPlan.themeIdentity?.themeId || '',
    storyPodId: blueprint.story_pod_id || '',
  }
}

export function pageRhythmForRole(authorRules = {}, role = '') {
  const rules = normalizeAuthorRules(authorRules)
  const roleBand = rules.rhythm.roleWordBands?.[role]
  return {
    sentenceRange: rules.rhythm.targetSentencesPerPage,
    wordRange: numberPair(roleBand, [3, rules.rhythm.p90SentenceWords || 18]),
  }
}

export function validatePageRhythm(page = {}, authorRules = {}) {
  const failures = []
  const warnings = []
  const { sentenceRange, wordRange } = pageRhythmForRole(authorRules, page.role)
  const text = clean(page.text)
  const sentenceCount = text ? text.split(/[.!?]+/).map(clean).filter(Boolean).length || 1 : 0
  const wordCount = text ? text.split(/\s+/).filter(Boolean).length : 0
  if (sentenceCount < sentenceRange[0] || sentenceCount > sentenceRange[1]) {
    failures.push(`Page ${page.pageNumber || ''} has ${sentenceCount} sentences; expected ${sentenceRange[0]}-${sentenceRange[1]}.`)
  }
  if (wordCount > wordRange[1] + 6) {
    warnings.push(`Page ${page.pageNumber || ''} is wordy for ${page.role}: ${wordCount} words.`)
  }
  if (wordCount < Math.max(1, wordRange[0] - 3)) {
    warnings.push(`Page ${page.pageNumber || ''} may be too thin for ${page.role}: ${wordCount} words.`)
  }
  return { pass: failures.length === 0, failures, warnings, sentenceCount, wordCount }
}

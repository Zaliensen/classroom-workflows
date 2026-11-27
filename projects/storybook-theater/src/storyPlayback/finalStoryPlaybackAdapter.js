import { buildStoryFromPlan } from '../storyEngine/storyTextBuilder'

const BEAT_ORDER = [
  'intro',
  'hero',
  'setting',
  'goal',
  'problem',
  'helper',
  'attempt',
  'climaxAction',
  'solution',
  'endingFeeling',
]

function clean(value = '') {
  return String(value || '').replace(/\s+/g, ' ').trim()
}

function asArray(value) {
  if (!value) return []
  return Array.isArray(value) ? value : Object.values(value)
}

function lineText(line) {
  if (typeof line === 'string') return line
  return clean(line?.polishedText || line?.text || line?.sentence || line?.builtSentence || line?.label)
}

function selectedWordFrom(value, fallbackKey = '') {
  if (!value) return null
  if (typeof value === 'string') return { label: value, key: fallbackKey }
  const label = clean(value.label || value.text || value.word || value.value || value.choice || value.name)
  if (!label) return null
  return {
    ...value,
    key: value.key || value.id || value.blankId || fallbackKey || label,
    label,
    partOfSpeech: value.partOfSpeech || value.pos || value.partOfSpeechLabel || value.type || '',
    partOfSpeechLabel: value.partOfSpeechLabel || value.posLabel || '',
  }
}

function selectedWordsFromBlanks(blanks = {}) {
  return Object.entries(blanks)
    .map(([key, value]) => selectedWordFrom(value, key))
    .filter(Boolean)
}

export function selectedWordsFromStoryPlan(storyPlan = {}, storyLines = []) {
  const sources = [
    storyPlan.selectedWords,
    storyPlan.wordChoices,
    storyPlan.words,
    storyPlan.level3Words,
    storyPlan.meta?.selectedWords,
    storyPlan.meta?.wordChoices,
    storyPlan.metadata?.selectedWords,
    storyPlan.metadata?.wordChoices,
    storyPlan.level3?.selectedWords,
    storyPlan.level3?.wordChoices,
  ]

  const words = sources.flatMap((source) => asArray(source).map((item) => selectedWordFrom(item)).filter(Boolean))
  storyLines.forEach((line) => {
    words.push(...selectedWordsFromBlanks(line?.sentenceParts?.blanks))
    words.push(...selectedWordsFromBlanks(line?.madLib?.selections))
    words.push(...selectedWordsFromBlanks(line?.selections))
  })

  const seen = new Set()
  return words.filter((word) => {
    const key = `${word.label.toLowerCase()}::${clean(word.partOfSpeech).toLowerCase()}`
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}

export function normalizeFinalStoryLines({ storyPlan = {}, storyLines, story, lines, studentName } = {}) {
  const sourceLines = storyLines || story || lines
  const normalized = asArray(sourceLines)
    .map((line, index) => {
      const text = lineText(line)
      if (!text) return null
      return {
        ...(typeof line === 'object' ? line : {}),
        id: line?.id || line?.beat || `story-line-${index}`,
        text,
        polishedText: line?.polishedText || text,
        beat: line?.beat || BEAT_ORDER[index] || 'story',
        pageIndex: index,
        storyPlan: line?.storyPlan || storyPlan,
      }
    })
    .filter(Boolean)

  const builtLines = normalized.length
    ? normalized
    : buildStoryFromPlan(studentName || storyPlan.meta?.studentName || storyPlan.studentName || 'Student', storyPlan)

  return builtLines.map((line, index) => ({
    ...line,
    id: line.id || `${line.beat || 'story'}-${index}`,
    pageIndex: index,
    storyPlan: line.storyPlan || storyPlan,
    selectedWords: selectedWordsFromStoryPlan(storyPlan, [line]),
  }))
}

export function finalStoryMetadata(storyPlan = {}) {
  const identity = storyPlan.themeIdentity || {}
  return {
    title: storyPlan.storyBook?.title || '',
    studentName: storyPlan.meta?.studentName || storyPlan.studentName || 'Student',
    theme: identity.label || storyPlan.theme?.label || identity.themeId || 'Story',
    setting: storyPlan.setting?.label || storyPlan.scene?.setting || '',
    hero: storyPlan.hero?.label || storyPlan.hero?.role || '',
    helper: storyPlan.helper?.label || storyPlan.helper?.role || '',
    goal: storyPlan.goal?.sentence || storyPlan.goal?.label || '',
  }
}

export function playbackModeClass(mode = 'touch') {
  const normalized = clean(mode).toLowerCase()
  if (/eye|gaze/.test(normalized)) return 'eye-gaze'
  if (/level\s*-?\s*3|level3|keyboard|switch/.test(normalized)) return 'level-3'
  return 'touch'
}

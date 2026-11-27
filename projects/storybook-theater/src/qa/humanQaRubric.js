import { createQaIssue, QA_CATEGORIES } from './qaIssueTypes.js'

export const HUMAN_QA_RUBRIC = [
  { id: QA_CATEGORIES.clarity, label: 'Clarity', question: 'Can a student understand what to do?' },
  { id: QA_CATEGORIES.accessibility, label: 'Accessibility', question: 'Are targets large enough for Touch and Eye Gaze?' },
  { id: QA_CATEGORIES.engagement, label: 'Engagement', question: 'Does the screen feel exciting and rewarding?' },
  { id: QA_CATEGORIES.storyCoherence, label: 'Story coherence', question: 'Does the story make sense?' },
  { id: QA_CATEGORIES.partsOfSpeech, label: 'Parts of speech learning', question: 'Does the screen teach nouns, verbs, adjectives, feelings, and places?' },
  { id: QA_CATEGORIES.animationSync, label: 'Animation sync', question: 'Does the animation match the story sentence?' },
  { id: QA_CATEGORIES.audioSupport, label: 'Audio support', question: 'Does sound help without overwhelming?' },
  { id: QA_CATEGORIES.visualQuality, label: 'Visual quality', question: 'Does the screen look polished and child friendly?' },
  { id: QA_CATEGORIES.modeConsistency, label: 'Mode consistency', question: 'Do Touch, Eye Gaze, and Level 3 share the right systems?' },
  { id: QA_CATEGORIES.safety, label: 'Safety', question: 'Do random keys, tracking loss, or invalid choices break the app?' },
]

export const HUMAN_QA_PASSING_SCORE = 4

export function scoreToSeverity(score) {
  if (score <= 1) return 'critical'
  if (score <= 3) return 'major'
  return 'minor'
}

export function averageScore(scores = {}) {
  const values = Object.values(scores).filter(Number.isFinite)
  if (!values.length) return 0
  return Number((values.reduce((total, score) => total + score, 0) / values.length).toFixed(2))
}

export function issueForLowScore({ mode, screen, theme, category, score, persona, actual, likelyFiles = [], suggestedFix = '' }) {
  const rubric = HUMAN_QA_RUBRIC.find((entry) => entry.id === category)
  return createQaIssue({
    id: `${mode}:${screen}:${theme || 'all'}:${category}:score-${score}`,
    mode,
    screen,
    theme,
    severity: scoreToSeverity(score),
    category,
    persona,
    description: `${rubric?.label || category} scored ${score}/5.`,
    expected: `${rubric?.question || category} Score should be at least ${HUMAN_QA_PASSING_SCORE}/5.`,
    actual: actual || `${rubric?.label || category} was below the classroom threshold.`,
    likelyFiles,
    suggestedFix,
    autoFixable: false,
  })
}


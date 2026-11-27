export const QA_SEVERITIES = ['critical', 'major', 'minor', 'polish']

export const QA_SEVERITY_RANK = {
  critical: 4,
  major: 3,
  minor: 2,
  polish: 1,
}

export const QA_CATEGORIES = {
  clarity: 'clarity',
  accessibility: 'accessibility',
  engagement: 'engagement',
  storyCoherence: 'storyCoherence',
  partsOfSpeech: 'partsOfSpeech',
  animationSync: 'animationSync',
  audioSupport: 'audioSupport',
  visualQuality: 'visualQuality',
  modeConsistency: 'modeConsistency',
  safety: 'safety',
}

export function normalizeSeverity(severity = 'minor') {
  return QA_SEVERITIES.includes(severity) ? severity : 'minor'
}

export function isBlockingIssue(issue = {}) {
  const severity = normalizeSeverity(issue.severity)
  return severity === 'critical' || severity === 'major'
}

export function createQaIssue({
  id,
  mode = 'all',
  screen = 'app',
  theme = '',
  severity = 'minor',
  category = QA_CATEGORIES.clarity,
  description,
  expected = '',
  actual = '',
  reproductionSteps = [],
  likelyFiles = [],
  suggestedFix = '',
  autoFixable = false,
  persona = '',
  evidence = {},
} = {}) {
  const normalizedSeverity = normalizeSeverity(severity)
  return {
    id: id || `${mode}:${screen}:${category}:${String(description || 'issue').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`,
    mode,
    screen,
    theme,
    severity: normalizedSeverity,
    category,
    description: description || 'QA issue',
    expected,
    actual,
    reproductionSteps,
    likelyFiles,
    suggestedFix,
    autoFixable: Boolean(autoFixable),
    persona,
    evidence,
  }
}

export function sortIssues(issues = []) {
  return [...issues].sort((a, b) => {
    const severityDelta = QA_SEVERITY_RANK[normalizeSeverity(b.severity)] - QA_SEVERITY_RANK[normalizeSeverity(a.severity)]
    if (severityDelta) return severityDelta
    return String(a.id).localeCompare(String(b.id))
  })
}


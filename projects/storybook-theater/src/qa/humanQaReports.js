import { averageScore, HUMAN_QA_RUBRIC } from './humanQaRubric.js'
import { isBlockingIssue, sortIssues } from './qaIssueTypes.js'

function countBy(items = [], key) {
  return items.reduce((counts, item) => {
    const value = item[key] || 'unknown'
    counts[value] = (counts[value] || 0) + 1
    return counts
  }, {})
}

function markdownTable(rows = []) {
  if (!rows.length) return 'No issues found.'
  return [
    '| Severity | Mode | Screen | Category | Description |',
    '| --- | --- | --- | --- | --- |',
    ...rows.map((issue) => `| ${issue.severity} | ${issue.mode} | ${issue.screen} | ${issue.category} | ${String(issue.description).replace(/\|/g, '/')} |`),
  ].join('\n')
}

export function buildHumanQaReport({
  scope = 'humanClassroom',
  scores = [],
  issues = [],
  observations = [],
  fixesApplied = [],
  screenshots = [],
  metadata = {},
} = {}) {
  const sortedIssues = sortIssues(issues)
  const blockingIssues = sortedIssues.filter(isBlockingIssue)
  const modeScores = scores.reduce((map, score) => {
    map[score.mode] ||= []
    map[score.mode].push(score.average)
    return map
  }, {})
  const modeScoreSummary = Object.fromEntries(
    Object.entries(modeScores).map(([mode, values]) => [
      mode,
      Number((values.reduce((total, value) => total + value, 0) / values.length).toFixed(2)),
    ]),
  )
  const categoryScores = HUMAN_QA_RUBRIC.reduce((map, rubric) => {
    const values = scores
      .map((score) => score.scores?.[rubric.id])
      .filter(Number.isFinite)
    map[rubric.id] = values.length ? Number((values.reduce((total, value) => total + value, 0) / values.length).toFixed(2)) : 0
    return map
  }, {})
  const readinessScore = scores.length
    ? Number((scores.reduce((total, entry) => total + entry.average, 0) / scores.length).toFixed(2))
    : 0
  const classroomReady = blockingIssues.length === 0 && readinessScore >= 4

  return {
    generatedAt: new Date().toISOString(),
    scope,
    classroomReady,
    readinessLabel: classroomReady ? 'Classroom Ready' : 'Not Classroom Ready',
    readinessScore,
    modeScores: modeScoreSummary,
    categoryScores,
    issueCounts: countBy(sortedIssues, 'severity'),
    issues: sortedIssues,
    criticalIssues: sortedIssues.filter((issue) => issue.severity === 'critical'),
    majorIssues: sortedIssues.filter((issue) => issue.severity === 'major'),
    observations,
    scores,
    fixesApplied,
    screenshots,
    metadata,
  }
}

export function renderHumanQaMarkdown(report = {}) {
  const issueRows = sortIssues(report.issues || [])
  const scoreLines = Object.entries(report.categoryScores || {})
    .map(([category, score]) => `- ${category}: ${score}/5`)
  const modeLines = Object.entries(report.modeScores || {})
    .map(([mode, score]) => `- ${mode}: ${score}/5`)

  return [
    '# Human Classroom QA Report',
    '',
    `Status: ${report.readinessLabel || 'Unknown'}`,
    `Readiness score: ${report.readinessScore || 0}/5`,
    `Generated: ${report.generatedAt || ''}`,
    '',
    '## Mode Scores',
    ...(modeLines.length ? modeLines : ['- No mode scores recorded.']),
    '',
    '## Category Scores',
    ...(scoreLines.length ? scoreLines : ['- No category scores recorded.']),
    '',
    '## Issue Counts',
    `- Critical: ${report.issueCounts?.critical || 0}`,
    `- Major: ${report.issueCounts?.major || 0}`,
    `- Minor: ${report.issueCounts?.minor || 0}`,
    `- Polish: ${report.issueCounts?.polish || 0}`,
    '',
    '## Issues',
    markdownTable(issueRows),
    '',
    '## Fixes Applied',
    ...(report.fixesApplied?.length ? report.fixesApplied.map((fix) => `- ${fix}`) : ['- None recorded.']),
    '',
    '## Remaining Risks',
    ...(issueRows.filter((issue) => issue.severity === 'minor' || issue.severity === 'polish').map((issue) => `- ${issue.severity}: ${issue.description}`) || []),
    '',
  ].join('\n')
}

export function renderHumanQaHtml(report = {}) {
  const markdown = renderHumanQaMarkdown(report)
  const escaped = markdown
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Human Classroom QA Report</title>
  <style>
    body { font-family: system-ui, sans-serif; margin: 32px; line-height: 1.5; color: #172033; }
    pre { white-space: pre-wrap; background: #f6f8fb; border: 1px solid #dce4ef; border-radius: 12px; padding: 20px; }
  </style>
</head>
<body>
  <pre>${escaped}</pre>
</body>
</html>`
}

export function screenScore({ mode, screen, scores = {}, theme = '', persona = '' } = {}) {
  return {
    mode,
    screen,
    theme,
    persona,
    scores,
    average: averageScore(scores),
  }
}


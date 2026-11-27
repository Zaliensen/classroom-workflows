export function planSafeAutoFixes(issues = []) {
  return issues
    .filter((issue) => issue.autoFixable)
    .map((issue) => ({
      id: issue.id,
      issue,
      status: 'todo',
      description: issue.suggestedFix || `Review ${issue.likelyFiles?.join(', ') || 'likely files'}.`,
    }))
}

export function summarizeAutoFixPlan(plan = []) {
  if (!plan.length) return ['No safe automatic fixes were proposed.']
  return plan.map((fix) => `${fix.id}: ${fix.description}`)
}


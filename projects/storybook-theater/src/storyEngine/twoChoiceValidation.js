function clean(value) {
  return String(value || '').trim().toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
}

function semanticOutcome(option = {}) {
  return clean([
    option.outcome,
    option.result,
    option.solution,
    option.choiceAnimation,
    option.animation,
    option.label,
  ].filter(Boolean).join(' '))
}

function contentWords(label) {
  const stop = new Set(['a', 'an', 'the', 'to', 'and', 'or', 'with', 'for', 'in', 'on', 'at'])
  return clean(label).split(/\s+/).filter((word) => word && !stop.has(word))
}

export function validateTwoChoicePair(left, right) {
  const errors = []
  if (!left || !right) return { ok: true, errors }
  const checks = [
    ['same-label', clean(left.label), clean(right.label)],
    ['same-id', clean(left.id), clean(right.id)],
    ['same-image', clean(left.image), clean(right.image)],
    ['same-outcome', semanticOutcome(left), semanticOutcome(right)],
  ]
  checks.forEach(([type, a, b]) => {
    if (a && b && a === b) errors.push({ type, left: a, right: b })
  })
  const leftRole = clean(left.role || left.semanticRole || left.beat)
  const rightRole = clean(right.role || right.semanticRole || right.beat)
  if (leftRole && leftRole === rightRole) {
    const leftWords = new Set(contentWords(left.label))
    const rightWords = contentWords(right.label)
    const overlap = rightWords.filter((word) => leftWords.has(word)).length
    const union = new Set([...leftWords, ...rightWords]).size || 1
    if (rightWords.length > 1 && overlap / union >= 0.8) {
      errors.push({ type: 'near-identical-role-wording', left: left.label, right: right.label })
    }
  }
  return { ok: errors.length === 0, errors }
}

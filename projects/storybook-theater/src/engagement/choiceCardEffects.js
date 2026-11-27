export function choiceCardClassForState({
  side,
  highlighted = false,
  activeChoiceSide = null,
  selected = false,
  confirmed = false,
  disabled = false,
  shouldCalmMotion = false,
} = {}) {
  return [
    'choice-card-theater',
    side ? `choice-card-theater--${side}` : '',
    highlighted ? 'choice-card-theater--looked-at' : '',
    activeChoiceSide === side ? 'choice-card-theater--being-read' : '',
    selected ? 'choice-card-theater--selected' : '',
    confirmed ? 'choice-card-theater--confirmed' : '',
    disabled ? 'choice-card-theater--disabled' : '',
    shouldCalmMotion ? 'choice-card-theater--calm' : '',
  ].filter(Boolean).join(' ')
}

export function choiceCardEffectForStatus(status = 'idle') {
  if (status === 'confirmed' || status === 'selected') return 'tiny-success-burst'
  if (status === 'beingRead' || status === 'presented') return 'soft-introduce'
  if (status === 'lookedAt') return 'soft-glow'
  return 'none'
}

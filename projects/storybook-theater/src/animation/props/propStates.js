export const PROBLEM_TO_PROP_STATE = {
  lost: 'missing',
  hidden: 'hidden',
  broken: 'broken',
  stuck: 'stuck',
  spilled: 'dirty',
  mess: 'dirty',
  blocked: 'blocked',
  dim: 'dim',
  quiet: 'quiet',
  tangled: 'tangled',
  danger: 'danger',
  problem: 'problem',
  unsolved: 'unsolved',
  missingAnswer: 'missingAnswer',
}

export const RESULT_TO_PROP_STATE = {
  found: 'found',
  fixed: 'fixed',
  wrapped: 'wrapped',
  freed: 'ready',
  cleaned: 'clean',
  cleared: 'clear',
  lit: 'lit',
  loud: 'active',
  safe: 'safe',
  placed: 'placed',
  open: 'open',
  counted: 'countedStars',
  flying: 'flying',
  problem: 'problem',
  solved: 'solved',
  answerRevealed: 'answerRevealed',
}

export function propStateFromScene(prop = {}, frame = {}, fallback = 'ready') {
  if (frame.propState === 'problem') return prop.stateStart || fallback
  if (frame.propState) return frame.propState
  if (prop.stateEnd && prop.stateEnd !== 'ready') return prop.stateEnd
  if (prop.stateStart && prop.stateStart !== 'ready') return prop.stateStart
  return fallback
}

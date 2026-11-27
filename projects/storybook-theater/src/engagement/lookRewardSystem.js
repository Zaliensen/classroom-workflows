export function createLookRewardState() {
  return {
    side: null,
    progress: 0,
    graceUntil: 0,
    lastUpdatedAt: 0,
    rewardCount: 0,
  }
}

export function updateLookReward(state, {
  side = null,
  now = 0,
  deltaSeconds = 0,
  isSelectionActive = false,
  holdSeconds = 1.6,
  holdGraceSeconds = 0.25,
  holdDecayRate = 0.45,
} = {}) {
  const next = { ...state, lastUpdatedAt: now }
  const sameSide = side && side === next.side
  const inGrace = next.graceUntil && now <= next.graceUntil

  if (side && isSelectionActive) {
    next.side = side
    next.graceUntil = now + holdGraceSeconds * 1000
    next.progress = Math.min(1, next.progress + deltaSeconds / holdSeconds)
    if (!sameSide) next.rewardCount += 1
    return next
  }

  if (inGrace) {
    return next
  }

  next.progress = Math.max(0, next.progress - deltaSeconds * holdDecayRate)
  if (next.progress === 0) next.side = null
  return next
}

export function getLookRewardForGaze(gazeDirection, isSelectionActive) {
  if (!gazeDirection || gazeDirection === 'center' || gazeDirection === 'shuffle') {
    return { active: false, side: null }
  }
  return {
    active: Boolean(isSelectionActive),
    side: gazeDirection === 'left' || gazeDirection === 'right' ? gazeDirection : null,
  }
}

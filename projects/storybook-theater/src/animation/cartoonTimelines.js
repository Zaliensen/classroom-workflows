import { actionDescriptorFor } from './cartoonActions'

export const CARTOON_PHASES = [
  'idle',
  'entering',
  'setup',
  'action',
  'change',
  'reaction',
  'payoff',
  'exit',
]

export const CARTOON_TIMING = {
  idle: { start: 0, end: 0 },
  entering: { start: 0, end: 0.5 },
  setup: { start: 0.5, end: 1.1 },
  action: { start: 1.1, end: 2.5 },
  change: { start: 2.5, end: 3.3 },
  reaction: { start: 2.1, end: 3.7 },
  payoff: { start: 3.3, end: 4.5 },
  exit: { start: 4.5, end: 5 },
}

export function timelineForAction(actionType = 'help', { mode = 'finalPlayback', reducedMotion = false } = {}) {
  const action = actionDescriptorFor(actionType)
  const idleOnly = mode === 'eyeGaze'
  const duration = idleOnly ? 0 : mode === 'twoChoice' ? 1.65 : 4.5
  const animationMode = reducedMotion ? 'reduced' : mode

  return {
    actionType,
    mode: animationMode,
    duration,
    phases: idleOnly ? ['idle'] : CARTOON_PHASES,
    layerAnimations: {
      background: reducedMotion ? 'cartoon-fade-in' : 'cartoon-background-breathe',
      studentAvatar: reducedMotion ? 'cartoon-fade-in' : `cartoon-student-${action.studentPose}`,
      supportingCharacter: reducedMotion ? 'cartoon-fade-in' : `cartoon-helper-${action.helperPose}`,
      prop: reducedMotion ? 'cartoon-fade-in' : `cartoon-prop-${action.propMotion}`,
      actionEffect: reducedMotion ? 'cartoon-fade-in' : `cartoon-effect-${actionType}`,
      face: reducedMotion ? 'cartoon-fade-in' : `cartoon-face-${actionType}`,
      rewardEffect: reducedMotion ? 'cartoon-fade-in' : 'cartoon-reward-pop',
    },
    beats: [
      { phase: 'setup', time: CARTOON_TIMING.setup, description: action.setup },
      { phase: 'action', time: CARTOON_TIMING.action, description: action.action },
      { phase: 'change', time: CARTOON_TIMING.change, description: action.objectChange },
      { phase: 'reaction', time: CARTOON_TIMING.reaction, description: action.helperReaction },
      { phase: 'payoff', time: CARTOON_TIMING.payoff, description: action.emotionalPayoff },
    ],
  }
}

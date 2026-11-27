export const FINAL_PLAYBACK_BEAT_ORDER = [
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

export const BEAT_STAGE_RULES = {
  intro: {
    helperVisible: false,
    propOptional: true,
    studentFocus: 'enter',
  },
  hero: {
    helperVisible: false,
    propOptional: true,
    studentFocus: 'role',
  },
  setting: {
    helperVisible: false,
    propOptional: true,
    studentFocus: 'lookAround',
  },
  goal: {
    helperVisible: false,
    propOptional: false,
    studentFocus: 'reachGoal',
  },
  problem: {
    helperVisible: false,
    propOptional: false,
    studentFocus: 'noticeProblem',
  },
  helper: {
    helperVisible: true,
    propOptional: true,
    studentFocus: 'helperEntry',
  },
  attempt: {
    helperVisible: true,
    propOptional: false,
    studentFocus: 'workTogether',
  },
  climaxAction: {
    helperVisible: true,
    propOptional: false,
    studentFocus: 'objectChange',
  },
  solution: {
    helperVisible: true,
    propOptional: false,
    studentFocus: 'payoff',
  },
  endingFeeling: {
    helperVisible: true,
    propOptional: true,
    studentFocus: 'celebrate',
  },
}

export function beatRulesFor(beat = 'story') {
  return BEAT_STAGE_RULES[beat] || {
    helperVisible: beat === 'story',
    propOptional: false,
    studentFocus: 'story',
  }
}

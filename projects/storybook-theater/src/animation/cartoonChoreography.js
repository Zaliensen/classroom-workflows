import { ACTION_FAMILIES } from './cartoonSceneTypes.js'

const sequence = (frames) => {
  const expanded = [...frames]
  const phases = ['setup', 'anticipation', 'actionStart', 'actionPeak', 'objectChange', 'reaction']
  while (expanded.length < 6 && expanded.length > 1) {
    const insertAt = Math.max(1, expanded.length - 1)
    expanded.splice(insertAt, 0, { ...expanded[insertAt - 1], camera: expanded[insertAt - 1].camera || 'medium' })
  }
  return expanded.map((frame, index) => ({ index, phase: frame.phase || phases[Math.min(index, phases.length - 1)], ...frame }))
}

export const CARTOON_CHOREOGRAPHY = {
  intro: sequence([
    { studentPose: 'idle', helperPose: 'offstage', propState: 'ready', camera: 'wide', effect: 'none' },
    { studentPose: 'walk', helperPose: 'offstage', propState: 'ready', camera: 'medium', effect: 'motion' },
    { studentPose: 'curious', helperPose: 'offstage', propState: 'ready', camera: 'reaction', effect: 'none' },
    { studentPose: 'proud', helperPose: 'offstage', propState: 'ready', camera: 'payoff', effect: 'spark' },
  ]),
  setting: sequence([
    { studentPose: 'walk', helperPose: 'offstage', propState: 'ready', camera: 'wide', effect: 'none' },
    { studentPose: 'notice', helperPose: 'offstage', propState: 'ready', camera: 'medium', effect: 'scan' },
    { studentPose: 'point', helperPose: 'offstage', propState: 'ready', camera: 'propFocus', effect: 'none' },
    { studentPose: 'happy', helperPose: 'offstage', propState: 'ready', camera: 'payoff', effect: 'spark' },
  ]),
  goal: sequence([
    { studentPose: 'notice', helperPose: 'offstage', propState: 'ready', camera: 'wide', effect: 'none' },
    { studentPose: 'reach', helperPose: 'offstage', propState: 'ready', camera: 'medium', effect: 'motion' },
    { studentPose: 'point', helperPose: 'offstage', propState: 'ready', camera: 'propFocus', effect: 'idea' },
    { studentPose: 'proud', helperPose: 'offstage', propState: 'ready', camera: 'payoff', effect: 'spark' },
  ]),
  search: sequence([
    { studentPose: 'lookAround', helperPose: 'point', propState: 'hidden', camera: 'wide', effect: 'question' },
    { studentPose: 'searchLeft', helperPose: 'point', propState: 'hidden', camera: 'medium', effect: 'scan' },
    { studentPose: 'searchRight', helperPose: 'assist', propState: 'hidden', camera: 'medium', effect: 'scan' },
    { studentPose: 'crouchReach', helperPose: 'point', propState: 'clueFound', camera: 'propFocus', effect: 'clue' },
    { studentPose: 'holdObject', helperPose: 'clap', propState: 'found', camera: 'propFocus', effect: 'reveal' },
    { studentPose: 'presentObject', helperPose: 'cheer', propState: 'found', camera: 'payoff', effect: 'spark' },
  ]),
  find: sequence([
    { studentPose: 'lookAround', helperPose: 'worried', propState: 'missing', camera: 'wide', effect: 'question' },
    { studentPose: 'searchLeft', helperPose: 'point', propState: 'hidden', camera: 'medium', effect: 'scan' },
    { studentPose: 'searchRight', helperPose: 'point', propState: 'hidden', camera: 'medium', effect: 'scan' },
    { studentPose: 'crouchReach', helperPose: 'assist', propState: 'found', camera: 'propFocus', effect: 'reveal' },
    { studentPose: 'holdObject', helperPose: 'clap', propState: 'held', camera: 'propFocus', effect: 'spark' },
    { studentPose: 'presentObject', helperPose: 'cheer', propState: 'held', camera: 'payoff', effect: 'spark' },
  ]),
  count: sequence([
    { studentPose: 'lookUp', helperPose: 'offstage', propState: 'manyStars', camera: 'wide', effect: 'none' },
    { studentPose: 'pointUp', helperPose: 'offstage', propState: 'manyStars', camera: 'medium', effect: 'scan' },
    { studentPose: 'count', helperPose: 'offstage', propState: 'countingStars', camera: 'propFocus', effect: 'count' },
    { studentPose: 'pointUp', helperPose: 'offstage', propState: 'countedStars', camera: 'propFocus', effect: 'shine' },
    { studentPose: 'proud', helperPose: 'clap', propState: 'sparklingStars', camera: 'payoff', effect: 'spark' },
  ]),
  flyKite: sequence([
    { studentPose: 'holdObject', helperPose: 'offstage', propState: 'held', camera: 'wide', effect: 'wind' },
    { studentPose: 'holdString', helperPose: 'offstage', propState: 'held', camera: 'medium', effect: 'motion' },
    { studentPose: 'pull', helperPose: 'point', propState: 'rising', camera: 'medium', effect: 'wind' },
    { studentPose: 'lookUp', helperPose: 'clap', propState: 'rising', camera: 'propFocus', effect: 'wind' },
    { studentPose: 'pointUp', helperPose: 'cheer', propState: 'flying', camera: 'propFocus', effect: 'shine' },
    { studentPose: 'proud', helperPose: 'cheer', propState: 'flying', camera: 'payoff', effect: 'spark' },
  ]),
  lookUp: sequence([
    { studentPose: 'idle', helperPose: 'offstage', propState: 'visible', camera: 'wide', effect: 'none' },
    { studentPose: 'lookUp', helperPose: 'offstage', propState: 'visible', camera: 'medium', effect: 'scan' },
    { studentPose: 'pointUp', helperPose: 'offstage', propState: 'visible', camera: 'propFocus', effect: 'shine' },
    { studentPose: 'proud', helperPose: 'offstage', propState: 'countedStars', camera: 'payoff', effect: 'spark' },
  ]),
  noticeProblem: sequence([
    { studentPose: 'idle', helperPose: 'offstage', propState: 'ready', camera: 'wide', effect: 'none' },
    { studentPose: 'notice', helperPose: 'offstage', propState: 'problem', camera: 'medium', effect: 'question' },
    { studentPose: 'worried', helperPose: 'offstage', propState: 'problem', camera: 'propFocus', effect: 'question' },
    { studentPose: 'point', helperPose: 'offstage', propState: 'problem', camera: 'propFocus', effect: 'crack' },
    { studentPose: 'thinking', helperPose: 'offstage', propState: 'problem', camera: 'reaction', effect: 'none' },
  ]),
  fix: sequence([
    { studentPose: 'worried', helperPose: 'point', propState: 'broken', camera: 'propFocus', effect: 'crack' },
    { studentPose: 'fixLow', helperPose: 'handTool', propState: 'broken', camera: 'medium', effect: 'tool' },
    { studentPose: 'fixHigh', helperPose: 'assist', propState: 'broken', camera: 'medium', effect: 'tool' },
    { studentPose: 'fixLow', helperPose: 'assist', propState: 'partlyFixed', camera: 'propFocus', effect: 'tool' },
    { studentPose: 'presentObject', helperPose: 'clap', propState: 'fixed', camera: 'propFocus', effect: 'repair' },
    { studentPose: 'proud', helperPose: 'cheer', propState: 'fixed', camera: 'payoff', effect: 'spark' },
  ]),
  give: sequence([
    { studentPose: 'holdObject', helperPose: 'happy', propState: 'held', camera: 'wide', effect: 'none' },
    { studentPose: 'reach', helperPose: 'point', propState: 'held', camera: 'medium', effect: 'motion' },
    { studentPose: 'giveObject', helperPose: 'holdObject', propState: 'transferred', camera: 'medium', effect: 'transfer' },
    { studentPose: 'presentObject', helperPose: 'holdObject', propState: 'shared', camera: 'propFocus', effect: 'heart' },
    { studentPose: 'proud', helperPose: 'clap', propState: 'shared', camera: 'reaction', effect: 'heart' },
    { studentPose: 'celebrate', helperPose: 'cheer', propState: 'shared', camera: 'payoff', effect: 'spark' },
  ]),
  feed: sequence([
    { studentPose: 'hold', helperPose: 'worried', companionPose: 'hungry', propState: 'full', camera: 'wide', effect: 'none' },
    { studentPose: 'feed', helperPose: 'assist', companionPose: 'hungry', propState: 'transferred', camera: 'medium', effect: 'transfer' },
    { studentPose: 'reach', helperPose: 'clap', companionPose: 'happy', propState: 'empty', camera: 'propFocus', effect: 'nibble' },
    { studentPose: 'proud', helperPose: 'cheer', companionPose: 'happy', propState: 'empty', camera: 'payoff', effect: 'heart' },
  ]),
  open: sequence([
    { studentPose: 'notice', helperPose: 'point', propState: 'closed', camera: 'propFocus', effect: 'question' },
    { studentPose: 'open', helperPose: 'assist', propState: 'opening', camera: 'medium', effect: 'motion' },
    { studentPose: 'reach', helperPose: 'surprised', propState: 'open', camera: 'propFocus', effect: 'reveal' },
    { studentPose: 'proud', helperPose: 'clap', propState: 'open', camera: 'payoff', effect: 'spark' },
  ]),
  clean: sequence([
    { studentPose: 'worried', helperPose: 'point', propState: 'dirty', camera: 'propFocus', effect: 'mess' },
    { studentPose: 'clean', helperPose: 'assist', propState: 'dirty', camera: 'medium', effect: 'wipe' },
    { studentPose: 'clean', helperPose: 'clap', propState: 'clean', camera: 'propFocus', effect: 'shine' },
    { studentPose: 'proud', helperPose: 'cheer', propState: 'clean', camera: 'payoff', effect: 'spark' },
  ]),
  build: sequence([
    { studentPose: 'notice', helperPose: 'holdObject', propState: 'pieces', camera: 'wide', effect: 'none' },
    { studentPose: 'build', helperPose: 'handTool', propState: 'halfBuilt', camera: 'medium', effect: 'assemble' },
    { studentPose: 'build', helperPose: 'assist', propState: 'built', camera: 'propFocus', effect: 'assemble' },
    { studentPose: 'proud', helperPose: 'cheer', propState: 'built', camera: 'payoff', effect: 'spark' },
  ]),
  read: sequence([
    { studentPose: 'hold', helperPose: 'idle', propState: 'closed', camera: 'wide', effect: 'none' },
    { studentPose: 'read', helperPose: 'assist', propState: 'open', camera: 'medium', effect: 'page' },
    { studentPose: 'point', helperPose: 'point', propState: 'open', camera: 'propFocus', effect: 'idea' },
    { studentPose: 'proud', helperPose: 'clap', propState: 'open', camera: 'payoff', effect: 'spark' },
  ]),
  carry: sequence([
    { studentPose: 'notice', helperPose: 'point', propState: 'ready', camera: 'wide', effect: 'none' },
    { studentPose: 'carry', helperPose: 'assist', propState: 'held', camera: 'medium', effect: 'motion' },
    { studentPose: 'walk', helperPose: 'point', propState: 'held', camera: 'wide', effect: 'motion' },
    { studentPose: 'proud', helperPose: 'clap', propState: 'placed', camera: 'payoff', effect: 'spark' },
  ]),
  help: sequence([
    { studentPose: 'notice', helperPose: 'worried', companionPose: 'worried', propState: 'ready', camera: 'wide', effect: 'question' },
    { studentPose: 'reach', helperPose: 'assist', companionPose: 'worried', propState: 'ready', camera: 'medium', effect: 'heart' },
    { studentPose: 'help', helperPose: 'clap', companionPose: 'happy', propState: 'ready', camera: 'reaction', effect: 'heart' },
    { studentPose: 'proud', helperPose: 'cheer', companionPose: 'happy', propState: 'ready', camera: 'payoff', effect: 'spark' },
  ]),
  rescue: sequence([
    { studentPose: 'worried', helperPose: 'point', companionPose: 'worried', propState: 'trapped', camera: 'wide', effect: 'danger' },
    { studentPose: 'shield', helperPose: 'assist', companionPose: 'worried', propState: 'trapped', camera: 'medium', effect: 'motion' },
    { studentPose: 'pull', helperPose: 'assist', companionPose: 'relieved', propState: 'free', camera: 'propFocus', effect: 'rescue' },
    { studentPose: 'proud', helperPose: 'cheer', companionPose: 'happy', propState: 'safe', camera: 'payoff', effect: 'spark' },
  ]),
  protect: sequence([
    { studentPose: 'notice', helperPose: 'worried', propState: 'danger', camera: 'wide', effect: 'danger' },
    { studentPose: 'shield', helperPose: 'worried', propState: 'danger', camera: 'medium', effect: 'shield' },
    { studentPose: 'shield', helperPose: 'relieved', propState: 'safe', camera: 'reaction', effect: 'clear' },
    { studentPose: 'proud', helperPose: 'cheer', propState: 'safe', camera: 'payoff', effect: 'spark' },
  ]),
  makeSafe: sequence([
    { studentPose: 'notice', helperPose: 'point', propState: 'problem', camera: 'wide', effect: 'question' },
    { studentPose: 'reach', helperPose: 'assist', propState: 'problem', camera: 'medium', effect: 'motion' },
    { studentPose: 'placeObject', helperPose: 'assist', propState: 'safe', camera: 'propFocus', effect: 'clear' },
    { studentPose: 'point', helperPose: 'clap', propState: 'safe', camera: 'reaction', effect: 'spark' },
    { studentPose: 'proud', helperPose: 'cheer', propState: 'safe', camera: 'payoff', effect: 'spark' },
  ]),
  celebrate: sequence([
    { studentPose: 'happy', helperPose: 'happy', propState: 'ready', camera: 'wide', effect: 'none' },
    { studentPose: 'celebrate', helperPose: 'clap', propState: 'ready', camera: 'medium', effect: 'confetti' },
    { studentPose: 'proud', helperPose: 'cheer', propState: 'ready', camera: 'payoff', effect: 'confetti' },
  ]),
  dance: sequence([
    { studentPose: 'notice', helperPose: 'happy', propState: 'active', camera: 'wide', effect: 'music' },
    { studentPose: 'dance', helperPose: 'cheer', propState: 'active', camera: 'medium', effect: 'music' },
    { studentPose: 'celebrate', helperPose: 'clap', propState: 'active', camera: 'payoff', effect: 'spark' },
  ]),
  score: sequence([
    { studentPose: 'notice', helperPose: 'point', propState: 'ready', camera: 'wide', effect: 'none' },
    { studentPose: 'score', helperPose: 'cheer', propState: 'moving', camera: 'medium', effect: 'motion' },
    { studentPose: 'point', helperPose: 'cheer', propState: 'scored', camera: 'propFocus', effect: 'score' },
    { studentPose: 'proud', helperPose: 'cheer', propState: 'scored', camera: 'payoff', effect: 'confetti' },
  ]),
  pull: sequence([
    { studentPose: 'worried', helperPose: 'point', propState: 'stuck', camera: 'propFocus', effect: 'question' },
    { studentPose: 'pull', helperPose: 'assist', propState: 'stuck', camera: 'medium', effect: 'motion' },
    { studentPose: 'pull', helperPose: 'clap', propState: 'free', camera: 'propFocus', effect: 'clear' },
    { studentPose: 'proud', helperPose: 'cheer', propState: 'free', camera: 'payoff', effect: 'spark' },
  ]),
  push: sequence([
    { studentPose: 'worried', helperPose: 'point', propState: 'blocked', camera: 'wide', effect: 'question' },
    { studentPose: 'push', helperPose: 'assist', propState: 'moving', camera: 'medium', effect: 'motion' },
    { studentPose: 'point', helperPose: 'clap', propState: 'clear', camera: 'propFocus', effect: 'clear' },
    { studentPose: 'proud', helperPose: 'cheer', propState: 'clear', camera: 'payoff', effect: 'spark' },
  ]),
  place: sequence([
    { studentPose: 'hold', helperPose: 'point', propState: 'held', camera: 'wide', effect: 'none' },
    { studentPose: 'reach', helperPose: 'point', propState: 'moving', camera: 'medium', effect: 'motion' },
    { studentPose: 'point', helperPose: 'clap', propState: 'placed', camera: 'propFocus', effect: 'spark' },
    { studentPose: 'proud', helperPose: 'cheer', propState: 'placed', camera: 'payoff', effect: 'spark' },
  ]),
  wrap: sequence([
    { studentPose: 'notice', helperPose: 'offstage', propState: 'unwrapped', camera: 'wide', effect: 'none' },
    { studentPose: 'reach', helperPose: 'point', propState: 'paperReady', camera: 'propFocus', effect: 'motion' },
    { studentPose: 'wrapLeft', helperPose: 'assist', propState: 'partlyWrapped', camera: 'medium', effect: 'motion' },
    { studentPose: 'wrapRight', helperPose: 'assist', propState: 'almostWrapped', camera: 'medium', effect: 'motion' },
    { studentPose: 'presentObject', helperPose: 'clap', propState: 'wrapped', camera: 'propFocus', effect: 'spark' },
    { studentPose: 'proud', helperPose: 'cheer', propState: 'wrapped', camera: 'payoff', effect: 'confetti' },
  ]),
  solve: sequence([
    { studentPose: 'think', helperPose: 'think', propState: 'unsolved', camera: 'wide', effect: 'question' },
    { studentPose: 'point', helperPose: 'point', propState: 'unsolved', camera: 'medium', effect: 'clue' },
    { studentPose: 'placeObject', helperPose: 'assist', propState: 'clueFound', camera: 'propFocus', effect: 'motion' },
    { studentPose: 'placeObject', helperPose: 'clap', propState: 'answerRevealed', camera: 'propFocus', effect: 'reveal' },
    { studentPose: 'presentObject', helperPose: 'cheer', propState: 'solved', camera: 'reaction', effect: 'idea' },
    { studentPose: 'proud', helperPose: 'cheer', propState: 'solved', camera: 'payoff', effect: 'spark' },
  ]),
}

export function choreographyForAction(actionFamily = 'help') {
  return CARTOON_CHOREOGRAPHY[actionFamily] || CARTOON_CHOREOGRAPHY.help
}

export function validateChoreographyCoverage() {
  return ACTION_FAMILIES.filter((family) => !CARTOON_CHOREOGRAPHY[family])
}

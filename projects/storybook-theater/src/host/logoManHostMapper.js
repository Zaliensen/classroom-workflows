import { getHostPhrase } from './hostLanguage.js'

export const LOGOMAN_HOST_STATES = [
  'intro',
  'askQuestion',
  'readLeftChoice',
  'readRightChoice',
  'waitingForChoice',
  'choiceHover',
  'choiceConfirmed',
  'storyTransition',
  'pageReading',
  'celebration',
  'quietMode',
]

export function hostStateForPresentation(step = 'idle', options = {}) {
  const languageMode = options.languageMode || 'simple'

  if (step === 'attentionCue') {
    return {
      hostState: 'intro',
      hostGesture: 'wave',
      hostExpression: 'happy',
      hostMessage: getHostPhrase('lookAndListen', languageMode),
      activeChoiceSide: null,
      shouldCalmMotion: false,
    }
  }

  if (step === 'readQuestion') {
    return {
      hostState: 'askQuestion',
      hostGesture: 'presentChoice',
      hostExpression: 'curious',
      hostMessage: options.prompt || getHostPhrase('lookAndListen', languageMode),
      activeChoiceSide: null,
      shouldCalmMotion: false,
    }
  }

  if (step === 'presentLeft') {
    return {
      hostState: 'readLeftChoice',
      hostGesture: 'pointLeft',
      hostExpression: 'encouraging',
      hostMessage: getHostPhrase('choiceOne', languageMode),
      activeChoiceSide: 'left',
      shouldCalmMotion: false,
    }
  }

  if (step === 'presentRight') {
    return {
      hostState: 'readRightChoice',
      hostGesture: 'pointRight',
      hostExpression: 'encouraging',
      hostMessage: getHostPhrase('choiceTwo', languageMode),
      activeChoiceSide: 'right',
      shouldCalmMotion: false,
    }
  }

  if (step === 'readyToChoose' || step === 'selecting') {
    return {
      hostState: 'waitingForChoice',
      hostGesture: 'listenPose',
      hostExpression: 'listening',
      hostMessage: getHostPhrase('nowChoose', languageMode),
      activeChoiceSide: null,
      shouldCalmMotion: true,
    }
  }

  if (step === 'confirmed') {
    return {
      hostState: 'choiceConfirmed',
      hostGesture: 'clap',
      hostExpression: 'proud',
      hostMessage: getHostPhrase('youChose', languageMode),
      activeChoiceSide: options.confirmedSide || null,
      shouldCalmMotion: false,
    }
  }

  if (step === 'transitioning') {
    return {
      hostState: 'storyTransition',
      hostGesture: 'storyPose',
      hostExpression: 'excited',
      hostMessage: getHostPhrase('addToStory', languageMode),
      activeChoiceSide: null,
      shouldCalmMotion: true,
    }
  }

  return {
    hostState: 'quietMode',
    hostGesture: 'listenPose',
    hostExpression: 'happy',
    hostMessage: '',
    activeChoiceSide: null,
    shouldCalmMotion: true,
  }
}

export function hostStateForStory({ isReading = false, activePage = 0, languageMode = 'simple' } = {}) {
  return {
    hostState: isReading ? 'pageReading' : activePage > 0 ? 'storyTransition' : 'intro',
    hostGesture: isReading ? 'storyPose' : 'wave',
    hostExpression: isReading ? 'listening' : 'proud',
    hostMessage: isReading ? getHostPhrase('nextPage', languageMode) : getHostPhrase('lookAndListen', languageMode),
  }
}

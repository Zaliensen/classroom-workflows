import { getHostPhrase } from './hostLanguage.js'

export function buildChoiceHostScript({ prompt = '', leftLabel = '', rightLabel = '', mode = 'simple' } = {}) {
  return [
    { step: 'attentionCue', text: getHostPhrase('lookAndListen', mode), side: null },
    { step: 'readQuestion', text: prompt || getHostPhrase('lookAndListen', mode), side: null },
    { step: 'presentLeft', text: `${getHostPhrase('choiceOne', mode)} ${leftLabel}`.trim(), side: 'left' },
    { step: 'presentRight', text: `${getHostPhrase('choiceTwo', mode)} ${rightLabel}`.trim(), side: 'right' },
    { step: 'readyToChoose', text: getHostPhrase('nowChoose', mode), side: null },
  ]
}

export function buildLevel3HostScript({ prompt = '', mode = 'simple' } = {}) {
  return [
    { step: 'readQuestion', text: prompt || getHostPhrase('buildSentence', mode), side: null },
    { step: 'readyToChoose', text: getHostPhrase('pickWord', mode), side: null },
  ]
}

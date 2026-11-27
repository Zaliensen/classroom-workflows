export const HOST_LANGUAGE_MODES = {
  simple: {
    lookAndListen: 'Look and listen.',
    choiceOne: 'Choice one.',
    choiceTwo: 'Choice two.',
    nowChoose: 'Now choose.',
    youChose: 'You chose.',
    addToStory: 'Let us add it to the story.',
    nextPage: 'Here comes the next page.',
    buildSentence: 'Build your sentence.',
    pickWord: 'Pick a word.',
    busyFingers: 'Wow, busy fingers.',
  },
  silly: {
    lookAndListen: 'Ooo, look and listen.',
    choiceOne: 'Here comes choice one.',
    choiceTwo: 'Here comes another one.',
    nowChoose: 'Now you pick.',
    youChose: 'You picked it.',
    addToStory: 'Pop it into the story.',
    nextPage: 'Here comes the next page.',
    buildSentence: 'Let us build a sentence.',
    pickWord: 'Tap a story word.',
    busyFingers: 'Busy fingers.',
  },
  calm: {
    lookAndListen: 'First listen.',
    choiceOne: 'Now look left.',
    choiceTwo: 'Now look right.',
    nowChoose: 'Choose when you are ready.',
    youChose: 'You chose.',
    addToStory: 'We will add it.',
    nextPage: 'Next page.',
    buildSentence: 'Make a sentence.',
    pickWord: 'Choose a word.',
    busyFingers: 'Hands are busy.',
  },
}

export function getHostPhrase(key, mode = 'simple') {
  return HOST_LANGUAGE_MODES[mode]?.[key] || HOST_LANGUAGE_MODES.simple[key] || ''
}

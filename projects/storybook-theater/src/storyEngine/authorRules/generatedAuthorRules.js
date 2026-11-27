// Publication replacement: project-authored conservative configuration.
// These values are controls, not measurements from children or a story corpus.
// Rhythm values follow authorRuleEngine's existing fallback settings. Empty
// vocabulary lists keep the composer on its own theme-specific word choices.
// The original corpus-derived profile and source texts are not distributed.
const generatedAuthorRules = {
  version: 1,
  source: 'project-authored-publication-defaults',
  sourceCount: 0,
  rhythm: {
    averageSentenceWords: 8,
    medianSentenceWords: 8,
    p90SentenceWords: 14,
    targetSentencesPerPage: [1, 2],
    targetBookPages: [10, 12],
    roleWordBands: {},
  },
  authorKnobs: {
    maxSentencesPerPage: 2,
    maxSentenceWords: 14,
    maxNewConcreteNounsPerPage: 1,
    requireAllStudentChoices: true,
    helperSolvesStory: false,
    preserveBlueprintMeaning: true,
  },
  vocabulary: {
    commonSafeWords: [],
    actionWords: [],
    sentenceOpeners: [],
  },
}

export default generatedAuthorRules

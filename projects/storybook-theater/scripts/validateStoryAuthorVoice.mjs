// All names and situations in these tests are fictional fixtures.
import assert from 'node:assert/strict'
import { buildStoryBookFromAuthorResponse } from '../src/storyEngine/storyBookComposer.js'
import { validateStoryVoice } from '../src/storyEngine/storyVoiceValidator.js'
import { sampleAuthorResponse, sampleBlueprint, sampleStoryPlan } from './storyAuthorTestFixtures.mjs'

const goodBook = buildStoryBookFromAuthorResponse(sampleAuthorResponse(), sampleBlueprint, {
  storyPlan: sampleStoryPlan,
  provider: 'mock',
  model: 'mock-picture-book',
})

assert.equal(goodBook.qualityReport.voice.pass, true)
assert.equal(goodBook.qualityReport.pass, true)

const badBook = {
  pages: [
    { text: 'This is Reader story.' },
    { text: 'Reader stepped in as the hero.' },
    { text: 'The problem was the bucket.' },
    { text: 'Reader felt proud because Reader fixed it.' },
    { text: 'Reader was ready.' },
    { text: 'Reader was ready again.' },
    { text: 'Reader looked at it.' },
    { text: 'Reader looked at it again.' },
    { text: 'Reader looked at it once more.' },
  ],
}

const badVoice = validateStoryVoice(badBook)
assert.equal(badVoice.pass, false)
assert.ok(badVoice.failures.length >= 4)

console.log('Story author voice validation passed.')

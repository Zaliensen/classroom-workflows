import assert from 'node:assert/strict'
import { buildStoryBookFromAuthorResponse, storyBookToStoryLines } from '../src/storyEngine/storyBookComposer.js'
import { sampleAuthorResponse, sampleBlueprint, sampleStoryPlan } from './storyAuthorTestFixtures.mjs'

function lockedAnimationSnapshot(storyPlan = {}) {
  return JSON.stringify({
    themeIdentity: storyPlan.themeIdentity,
    hero: storyPlan.hero,
    setting: storyPlan.setting,
    helper: storyPlan.helper,
    problem: storyPlan.problem,
    attempt: storyPlan.attempt,
    scene: storyPlan.scene,
    storyBlueprint: storyPlan.storyBlueprint,
  })
}

const before = lockedAnimationSnapshot(sampleStoryPlan)
const storyBook = buildStoryBookFromAuthorResponse(sampleAuthorResponse(), sampleBlueprint, {
  storyPlan: sampleStoryPlan,
  provider: 'mock',
  model: 'mock-picture-book',
})
const lines = storyBookToStoryLines(storyBook, sampleStoryPlan, sampleBlueprint)
const after = lockedAnimationSnapshot(lines[0].storyPlan)

assert.equal(after, before)
assert.ok(lines.every((line) => line.animationCue))
assert.equal(lines[7].animationCue, 'gold-bucket')

console.log('Story author animation lock validation passed.')

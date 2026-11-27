import assert from 'node:assert/strict'
import { generateStoryBookWithHostedLadder } from '../server/storyAuthorBroker.mjs'
import { sampleAuthorResponse, sampleBlueprint } from './storyAuthorTestFixtures.mjs'

function provider(id, behavior) {
  return {
    id,
    env: [],
    endpoint: `mock://${id}`,
    models: [`${id}-model`],
    call: async () => {
      if (behavior instanceof Error) throw behavior
      if (typeof behavior === 'function') return behavior()
      return behavior
    },
  }
}

function rateLimitError() {
  const error = new Error('rate limit')
  error.status = 429
  return error
}

async function validatesFailoverToNextProvider() {
  const result = await generateStoryBookWithHostedLadder({
    blueprint: sampleBlueprint,
    providers: [
      provider('cloudflare', rateLimitError()),
      provider('groq', () => JSON.stringify(sampleAuthorResponse({ provider: 'groq', model: 'groq-model' }))),
    ],
  })
  assert.equal(result.ok, true)
  assert.equal(result.provider, 'groq')
  assert.equal(result.storyBook.qualityReport.pass, true)
  assert.ok(result.diagnostics.some((entry) => entry.provider === 'cloudflare' && entry.code === 'rate_limited'))
  assert.ok(result.diagnostics.some((entry) => entry.provider === 'groq' && entry.status === 'success'))
}

async function validatesBadJsonFailover() {
  const result = await generateStoryBookWithHostedLadder({
    blueprint: sampleBlueprint,
    providers: [
      provider('cloudflare', '{ not json'),
      provider('openrouter', () => JSON.stringify(sampleAuthorResponse({ provider: 'openrouter', model: 'openrouter-model' }))),
    ],
  })
  assert.equal(result.ok, true)
  assert.equal(result.provider, 'openrouter')
  assert.ok(result.diagnostics.some((entry) => entry.provider === 'cloudflare' && entry.code === 'bad_json'))
}

async function validatesOpenAiPaidFallback() {
  const result = await generateStoryBookWithHostedLadder({
    blueprint: sampleBlueprint,
    providers: [
      provider('cloudflare', rateLimitError()),
      provider('openai', () => JSON.stringify(sampleAuthorResponse({ provider: 'openai', model: 'gpt-5.4-nano' }))),
    ],
  })
  assert.equal(result.ok, true)
  assert.equal(result.provider, 'openai')
  assert.equal(result.model, 'openai-model')
  assert.equal(result.storyBook.provider, 'openai')
  assert.ok(result.diagnostics.some((entry) => entry.provider === 'cloudflare' && entry.code === 'rate_limited'))
}

async function validatesOpenAiManifestDefault() {
  const { storyAuthorProviderManifest } = await import('../server/storyAuthorModelManifest.mjs')
  const manifest = storyAuthorProviderManifest()
  const openai = manifest.find((entry) => entry.id === 'openai')
  assert.ok(openai)
  assert.equal(manifest[0].id, 'openai')
  assert.deepEqual(openai.env, ['OPENAI_API_KEY'])
  assert.equal(openai.models[0], process.env.STORY_AUTHOR_OPENAI_MODEL || 'gpt-5.4-nano')
  assert.equal(openai.paid, true)
}

async function validatesProviderOrderOverride() {
  const { storyAuthorProviderManifest } = await import('../server/storyAuthorModelManifest.mjs')
  const previous = process.env.STORY_AUTHOR_PROVIDER_ORDER
  process.env.STORY_AUTHOR_PROVIDER_ORDER = 'groq,openai,openrouter'
  try {
    const manifest = storyAuthorProviderManifest()
    assert.equal(manifest[0].id, 'groq')
    assert.equal(manifest[1].id, 'openai')
    assert.equal(manifest[2].id, 'openrouter')
  } finally {
    if (previous === undefined) {
      delete process.env.STORY_AUTHOR_PROVIDER_ORDER
    } else {
      process.env.STORY_AUTHOR_PROVIDER_ORDER = previous
    }
  }
}

async function validatesNoGenericFallbackWhenAllFail() {
  await assert.rejects(
    () => generateStoryBookWithHostedLadder({
      blueprint: sampleBlueprint,
      providers: [
        provider('cloudflare', rateLimitError()),
        provider('groq', new Error('provider down')),
      ],
    }),
    (error) => {
      assert.match(error.message, /All story author providers failed/)
      assert.ok(Array.isArray(error.diagnostics))
      return true
    },
  )
}

await validatesFailoverToNextProvider()
await validatesBadJsonFailover()
await validatesOpenAiPaidFallback()
await validatesOpenAiManifestDefault()
await validatesProviderOrderOverride()
await validatesNoGenericFallbackWhenAllFail()

console.log('Story author broker validation passed.')

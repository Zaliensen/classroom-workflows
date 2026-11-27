import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { Readable } from 'node:stream'
import { generateAuthoredStoryBook } from '../src/storyEngine/storyAuthorClient.js'
import { generateStoryBookWithHostedLadder } from '../server/storyAuthorBroker.mjs'
import { storyAuthorVitePlugin } from '../server/storyAuthorMiddleware.mjs'
import { sampleBlueprint, sampleStoryPlan } from './storyAuthorTestFixtures.mjs'

let attemptedNetworkCalls = 0
const originalFetch = globalThis.fetch
globalThis.fetch = async () => {
  attemptedNetworkCalls += 1
  throw new Error('Network is forbidden in publication tests')
}
globalThis.LanguageModel = { create: () => { throw new Error('Browser model must not start in local review') } }
globalThis.webllm = { CreateMLCEngine: () => { throw new Error('WebLLM must not start in local review') } }
try {
  const request = { blueprint: { ...sampleBlueprint, student_name: 'Fictional input' }, storyPlan: sampleStoryPlan }
  const result = await generateAuthoredStoryBook(request)
  const repeat = await generateAuthoredStoryBook(request)
  assert.equal(result.provider, 'local-deterministic-review')
  assert.equal(result.model, 'none')
  assert.equal(result.storyBook.source, 'local-story-book-composer')
  assert.equal(result.storyBook.localOnly, true)
  assert.equal(result.storyBook.storyBlueprint.student_name, 'Reader')
  assert.ok(result.storyBook.pages.length >= 10 && result.storyBook.pages.length <= 12)
  assert.ok(result.storyBook.pages.every(page => typeof page.text === 'string' && page.text.length > 0))
  assert.deepEqual(result.storyBook.pages.map(page => page.text), repeat.storyBook.pages.map(page => page.text))
  assert.ok(!result.storyBook.pages.some(page => page.text.includes('Fictional input')))
  const controller = new AbortController()
  controller.abort()
  await assert.rejects(generateAuthoredStoryBook({ ...request, signal: controller.signal }), { name: 'AbortError' })
  const previousFlag = process.env.STORY_AUTHOR_ENABLE_HOSTED
  delete process.env.STORY_AUTHOR_ENABLE_HOSTED
  try {
    await assert.rejects(generateStoryBookWithHostedLadder({ blueprint: sampleBlueprint }), /Hosted author disabled/)
  } finally {
    if (previousFlag !== undefined) process.env.STORY_AUTHOR_ENABLE_HOSTED = previousFlag
  }
  const index = await readFile(new URL('../index.html', import.meta.url), 'utf8')
  assert.ok(!/https?:\/\//.test(index), 'Entry HTML must not load remote scripts')
  const choice = await readFile(new URL('../src/components/ChoiceScreen.jsx', import.meta.url), 'utf8')
  assert.ok(!choice.includes("import('./CameraTracker')"), 'Camera module must not load in review')
  let middleware
  storyAuthorVitePlugin().configureServer({ middlewares: { use: (_path, handler) => { middleware = handler } } })
  async function brokerRequest(address, blueprint) {
    const req = Readable.from([Buffer.from(JSON.stringify({ blueprint }))])
    req.method = 'POST'
    req.socket = { remoteAddress: address }
    const res = { setHeader() {}, end(value) { this.payload = JSON.parse(value) } }
    await middleware(req, res)
    return res
  }
  assert.equal((await brokerRequest('192.0.2.10', { student_name: 'Reader' })).statusCode, 403)
  assert.equal((await brokerRequest('127.0.0.1', { student_name: 'Fictional input' })).statusCode, 400)
  let spoken = 0
  let voices = [{ name: 'Remote test voice', lang: 'en-US', localService: false }]
  globalThis.window = { speechSynthesis: {
    getVoices: () => voices,
    cancel() {},
    speak(utterance) { spoken += 1; assert.equal(utterance.voice.localService, true); utterance.onend() },
  } }
  globalThis.SpeechSynthesisUtterance = class { constructor(text) { this.text = text } }
  const { speakAsync } = await import('../src/utils/speech.js')
  await speakAsync('Fictional review sentence')
  assert.equal(spoken, 0, 'A remote-only voice list must not start narration')
  voices = [{ name: 'Local test voice', lang: 'en-US', localService: true }]
  window.speechSynthesis.onvoiceschanged()
  await speakAsync('Fictional review sentence')
  assert.equal(spoken, 1)
  delete globalThis.window
  delete globalThis.SpeechSynthesisUtterance
  for (const filename of ['validateStoryAuthorBroker.mjs', 'validateStoryAuthorVoice.mjs', 'validateStoryAuthorAnimationLock.mjs']) {
    await import(new URL(filename, import.meta.url))
  }
  assert.equal(attemptedNetworkCalls, 0)
  console.log(JSON.stringify({ localReview: 'passed', pages: result.storyBook.pages.length, localQualityPass: result.storyBook.qualityReport?.pass, networkCalls: attemptedNetworkCalls, mockAuthorChecks: 'passed', brokerGuards: 'passed', localVoiceGuard: 'passed' }))
} finally {
  globalThis.fetch = originalFetch
  delete globalThis.LanguageModel
  delete globalThis.webllm
  delete globalThis.window
  delete globalThis.SpeechSynthesisUtterance
}

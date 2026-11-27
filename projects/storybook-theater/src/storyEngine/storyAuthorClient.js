import { buildStoryBook, buildStoryBookFromAuthorResponse } from './storyBookComposer.js'
import { AUTHOR_MODE, ALLOW_BROWSER_AUTHOR, PUBLICATION_READER } from '../publicationConfig.js'
import { buildStoryAuthorMessages, buildStoryAuthorPrompt } from './storyAuthorPrompt.js'
import { normalizeAuthorBookResponse } from './storyAuthorResponse.js'

async function callHostedAuthor({ blueprint, signal }) {
  const response = await fetch('/api/story-author/book', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ blueprint }),
    signal,
  })
  const payload = await response.json().catch(() => ({}))
  if (!response.ok || !payload.ok || !payload.storyBook) {
    const error = new Error(payload.error || response.statusText || 'Story author unavailable.')
    error.diagnostics = payload.diagnostics || payload.failures || []
    throw error
  }
  return {
    storyBook: payload.storyBook,
    diagnostics: payload.diagnostics || [],
    provider: payload.provider,
    model: payload.model,
  }
}

async function callBrowserPromptAuthor({ blueprint, storyPlan, signal }) {
  const languageModel = globalThis.LanguageModel || globalThis.ai?.languageModel
  if (!languageModel?.create) {
    throw new Error('No browser story author is available on this device.')
  }
  if (signal?.aborted) throw new DOMException('Author request aborted.', 'AbortError')
  const session = await languageModel.create({
    temperature: 0.85,
    topK: 40,
  })
  const text = await session.prompt(buildStoryAuthorPrompt(blueprint, {
    provider: 'browser',
    model: 'browser-prompt-api',
  }))
  const normalized = normalizeAuthorBookResponse(text, {
    provider: 'browser',
    model: 'browser-prompt-api',
    childName: blueprint.student_name,
  })
  const storyBook = buildStoryBookFromAuthorResponse(normalized, blueprint, {
    storyPlan,
    provider: 'browser',
    model: 'browser-prompt-api',
  })
  if (!storyBook.qualityReport?.pass) {
    throw new Error(storyBook.qualityReport?.failures?.join('; ') || 'Browser author story failed quality validation.')
  }
  return {
    storyBook,
    diagnostics: [{ provider: 'browser', model: 'browser-prompt-api', status: 'success' }],
    provider: 'browser',
    model: 'browser-prompt-api',
  }
}

async function callBrowserWebLlmAuthor({ blueprint, storyPlan, signal }) {
  const webllm = globalThis.webllm || globalThis.mlc || globalThis.MLC
  if (!webllm?.CreateMLCEngine) {
    throw new Error('No browser WebLLM author is available on this device.')
  }
  if (signal?.aborted) throw new DOMException('Author request aborted.', 'AbortError')
  const model = globalThis.STORY_AUTHOR_WEBLLM_MODEL || 'Qwen2.5-1.5B-Instruct-q4f16_1-MLC'
  const engine = await webllm.CreateMLCEngine(model, {
    initProgressCallback: () => {},
  })
  const completion = await engine.chat.completions.create({
    messages: buildStoryAuthorMessages(blueprint, {
      provider: 'browser-webllm',
      model,
    }),
    temperature: 0.85,
    max_tokens: 1800,
    response_format: { type: 'json_object' },
  })
  const raw = completion?.choices?.[0]?.message?.content || completion?.choices?.[0]?.text || JSON.stringify(completion)
  const normalized = normalizeAuthorBookResponse(raw, {
    provider: 'browser-webllm',
    model,
    childName: blueprint.student_name,
  })
  const storyBook = buildStoryBookFromAuthorResponse(normalized, blueprint, {
    storyPlan,
    provider: 'browser-webllm',
    model,
  })
  if (!storyBook.qualityReport?.pass) {
    throw new Error(storyBook.qualityReport?.failures?.join('; ') || 'Browser WebLLM story failed quality validation.')
  }
  return {
    storyBook,
    diagnostics: [{ provider: 'browser-webllm', model, status: 'success' }],
    provider: 'browser-webllm',
    model,
  }
}

async function callBrowserLocalAuthor({ blueprint, storyPlan, signal }) {
  try {
    return await callBrowserPromptAuthor({ blueprint, storyPlan, signal })
  } catch (promptError) {
    try {
      const webLlmResult = await callBrowserWebLlmAuthor({ blueprint, storyPlan, signal })
      return {
        ...webLlmResult,
        diagnostics: [
          { provider: 'browser-prompt-api', status: 'failed', error: promptError.message },
          ...(webLlmResult.diagnostics || []),
        ],
      }
    } catch (webLlmError) {
      const error = new Error('No browser local story author is available on this device.')
      error.diagnostics = [
        { provider: 'browser-prompt-api', status: 'failed', error: promptError.message },
        { provider: 'browser-webllm', status: 'failed', error: webLlmError.message },
      ]
      throw error
    }
  }
}

export async function generateAuthoredStoryBook({ blueprint, storyPlan, signal }) {
  if (signal?.aborted) throw new DOMException('Author request aborted.', 'AbortError')
  // New review wiring uses the existing deterministic composer; this is not AI generation.
  blueprint = { ...blueprint, student_name: PUBLICATION_READER }
  if (AUTHOR_MODE === 'local') {
    const storyBook = buildStoryBook(blueprint, { storyPlan })
    return {
      storyBook,
      provider: 'local-deterministic-review',
      model: 'none',
      diagnostics: [{ provider: 'local-deterministic-review', status: 'success', mode: 'template-composer' }],
    }
  }
  try {
    return await callHostedAuthor({ blueprint, signal })
  } catch (hostedError) {
    if (!ALLOW_BROWSER_AUTHOR) {
      const error = new Error('Hosted generation requires the optional local broker and explicit provider configuration. Local review mode needs no broker.')
      error.diagnostics = hostedError.diagnostics || []
      throw error
    }
    try {
      const browserResult = await callBrowserLocalAuthor({ blueprint, storyPlan, signal })
      return {
        ...browserResult,
        diagnostics: [
          ...(hostedError.diagnostics || [{ provider: 'hosted', status: 'failed', error: hostedError.message }]),
          ...(browserResult.diagnostics || []),
        ],
      }
    } catch (browserError) {
      const error = new Error('The story author is busy or unavailable. Please try again in a moment.')
      error.diagnostics = [
        ...(hostedError.diagnostics || [{ provider: 'hosted', status: 'failed', error: hostedError.message }]),
        ...(browserError.diagnostics || [{ provider: 'browser', status: 'failed', error: browserError.message }]),
      ]
      throw error
    }
  }
}

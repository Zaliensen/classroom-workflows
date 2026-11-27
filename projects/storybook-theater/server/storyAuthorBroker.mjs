import { buildStoryBookFromAuthorResponse } from '../src/storyEngine/storyBookComposer.js'
import { buildStoryAuthorMessages } from '../src/storyEngine/storyAuthorPrompt.js'
import { authorFailureCode, normalizeAuthorBookResponse } from '../src/storyEngine/storyAuthorResponse.js'
import { storyAuthorProviderManifest } from './storyAuthorModelManifest.mjs'

const DEFAULT_TIMEOUT_MS = Number(process.env.STORY_AUTHOR_TIMEOUT_MS || 22000)

function providerConfigured(provider = {}) {
  return (provider.env || []).every((name) => Boolean(process.env[name]))
}

function withTimeout(signal, timeoutMs = DEFAULT_TIMEOUT_MS) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  const cleanup = () => clearTimeout(timer)
  if (signal) {
    if (signal.aborted) controller.abort()
    signal.addEventListener('abort', () => controller.abort(), { once: true })
  }
  return { signal: controller.signal, cleanup }
}

async function postJson(url, body, headers = {}, signal) {
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...headers,
    },
    body: JSON.stringify(body),
    signal,
  })
  const text = await response.text()
  let json = null
  try {
    json = text ? JSON.parse(text) : null
  } catch {
    json = null
  }
  if (!response.ok) {
    const error = new Error(json?.error?.message || json?.errors?.[0]?.message || text || response.statusText)
    error.status = response.status
    throw error
  }
  return json
}

async function callCloudflare(provider, model, blueprint, options = {}) {
  const messages = buildStoryAuthorMessages(blueprint, { provider: provider.id, model, repairNotes: options.repairNotes })
  const { signal, cleanup } = withTimeout(options.signal)
  try {
    const accountId = process.env.CF_ACCOUNT_ID
    const token = process.env.CF_WORKERS_AI_TOKEN
    const url = `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/${encodeURIComponent(model)}`
    const data = await postJson(url, { messages, temperature: 0.85, max_tokens: 1800 }, {
      Authorization: `Bearer ${token}`,
    }, signal)
    return data?.result?.response || data?.result?.text || data?.result?.generated_text || JSON.stringify(data?.result || data)
  } finally {
    cleanup()
  }
}

async function callOpenAiCompatible(provider, model, blueprint, options = {}) {
  const messages = buildStoryAuthorMessages(blueprint, { provider: provider.id, model, repairNotes: options.repairNotes })
  const token = provider.id === 'groq'
    ? process.env.GROQ_API_KEY
    : provider.id === 'openrouter'
      ? process.env.OPENROUTER_API_KEY
      : provider.id === 'openai'
        ? process.env.OPENAI_API_KEY
        : process.env.GITHUB_MODELS_TOKEN
  const extraHeaders = provider.id === 'openrouter'
    ? {
        'HTTP-Referer': process.env.STORY_AUTHOR_SITE_URL || 'http://localhost:5173',
        'X-Title': 'Story App Preschool Author',
      }
    : {}
  const { signal, cleanup } = withTimeout(options.signal)
  try {
    const body = {
      model,
      messages,
      response_format: { type: 'json_object' },
    }
    if (provider.id === 'openai') {
      body.max_completion_tokens = 1800
    } else {
      body.temperature = 0.85
      body.max_tokens = 1800
    }
    const data = await postJson(provider.endpoint, body, {
      Authorization: `Bearer ${token}`,
      ...extraHeaders,
    }, signal)
    return data?.choices?.[0]?.message?.content || data?.choices?.[0]?.text || JSON.stringify(data)
  } finally {
    cleanup()
  }
}

async function callProvider(provider, model, blueprint, options = {}) {
  if (typeof provider.call === 'function') return provider.call({ provider, model, blueprint, options })
  if (provider.id === 'cloudflare') return callCloudflare(provider, model, blueprint, options)
  return callOpenAiCompatible(provider, model, blueprint, options)
}

function qualityFailures(storyBook = {}) {
  const report = storyBook.qualityReport || {}
  return [
    ...(report.failures || []),
    ...(report.storyQuality?.hardFails || []).map((fail) => fail.reason || fail.rule).filter(Boolean),
  ].filter(Boolean)
}

function qualitySummary(storyBook = {}) {
  const quality = storyBook.qualityReport?.quality
  if (!quality) return null
  return {
    totalScore: quality.totalScore,
    minCategoryScore: quality.minCategoryScore,
    categoryIssues: quality.categoryIssues || [],
    hardFails: (quality.hardFails || []).map((fail) => ({
      rule: fail.rule,
      message: fail.message,
    })),
  }
}

async function tryProviderModel(provider, model, blueprint, options = {}) {
  const attempts = []
  let repairNotes = []
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const raw = await callProvider(provider, model, blueprint, {
        ...options,
        repairNotes,
      })
      const normalized = normalizeAuthorBookResponse(raw, {
        provider: provider.id,
        model,
        childName: blueprint.student_name,
      })
      const storyBook = buildStoryBookFromAuthorResponse(normalized, blueprint, {
        provider: provider.id,
        model,
      })
      const failures = qualityFailures(storyBook)
      if (storyBook.qualityReport?.pass && failures.length === 0) {
        return {
          ok: true,
          provider: provider.id,
          model,
          storyBook,
          attempts: [
            ...attempts,
            { provider: provider.id, model, status: 'success', attempt: attempt + 1 },
          ],
        }
      }
      repairNotes = failures.slice(0, 8)
      attempts.push({
        provider: provider.id,
        model,
        status: 'failed',
        code: 'failed_quality',
        attempt: attempt + 1,
        failures: repairNotes,
        quality: qualitySummary(storyBook),
      })
    } catch (error) {
      attempts.push({
        provider: provider.id,
        model,
        status: 'failed',
        code: authorFailureCode(error),
        attempt: attempt + 1,
        error: error.message,
      })
      break
    }
  }
  return { ok: false, attempts }
}

export async function generateStoryBookWithHostedLadder({ blueprint, providers, signal } = {}) {
  // Injected providers support offline tests. Live provider discovery is opt-in.
  if (!providers && process.env.STORY_AUTHOR_ENABLE_HOSTED !== '1') {
    throw new Error('Hosted author disabled. Configure the optional local broker explicitly to enable provider calls.')
  }
  providers = providers || storyAuthorProviderManifest()
  if (!blueprint?.student_name || !blueprint?.theme || !blueprint?.fun_goal) {
    throw new Error('Story author requires a locked StoryBlueprint.')
  }
  const diagnostics = []
  for (const provider of providers) {
    if (!providerConfigured(provider)) {
      diagnostics.push({
        provider: provider.id,
        status: 'skipped',
        code: 'missing_secret',
        missing: (provider.env || []).filter((name) => !process.env[name]),
      })
      continue
    }
    for (const model of provider.models || []) {
      const result = await tryProviderModel(provider, model, blueprint, { signal })
      diagnostics.push(...(result.attempts || []))
      if (result.ok) {
        return {
          ok: true,
          provider: result.provider,
          model: result.model,
          storyBook: result.storyBook,
          diagnostics,
        }
      }
    }
  }
  const error = new Error('All story author providers failed or are not configured.')
  error.diagnostics = diagnostics
  throw error
}

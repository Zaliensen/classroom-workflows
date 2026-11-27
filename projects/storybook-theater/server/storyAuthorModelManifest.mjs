function envList(name, fallback = []) {
  const raw = process.env[name]
  if (!raw) return fallback
  return raw.split(',').map((item) => item.trim()).filter(Boolean)
}

function openAiModels() {
  return envList('STORY_AUTHOR_OPENAI_MODELS', [
    process.env.STORY_AUTHOR_OPENAI_MODEL || 'gpt-5.4-nano',
  ])
}

function orderedProviders(providers = []) {
  const order = envList('STORY_AUTHOR_PROVIDER_ORDER', [])
  if (!order.length) return providers
  const indexById = new Map(order.map((id, index) => [id, index]))
  return [...providers].sort((a, b) => {
    const aIndex = indexById.has(a.id) ? indexById.get(a.id) : Number.MAX_SAFE_INTEGER
    const bIndex = indexById.has(b.id) ? indexById.get(b.id) : Number.MAX_SAFE_INTEGER
    return aIndex - bIndex
  })
}

export function storyAuthorProviderManifest() {
  return orderedProviders([
    {
      id: 'openai',
      label: 'OpenAI Paid Reliable Author',
      env: ['OPENAI_API_KEY'],
      paid: true,
      endpoint: process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1/chat/completions',
      models: openAiModels(),
    },
    {
      id: 'cloudflare',
      label: 'Cloudflare Workers AI',
      env: ['CF_ACCOUNT_ID', 'CF_WORKERS_AI_TOKEN'],
      models: envList('STORY_AUTHOR_CLOUDFLARE_MODELS', [
        '@cf/meta/llama-3.1-8b-instruct-fp8-fast',
        '@cf/meta/llama-3.2-3b-instruct',
      ]),
    },
    {
      id: 'groq',
      label: 'Groq Free Open Models',
      env: ['GROQ_API_KEY'],
      endpoint: process.env.GROQ_BASE_URL || 'https://api.groq.com/openai/v1/chat/completions',
      models: envList('STORY_AUTHOR_GROQ_MODELS', [
        'llama-3.1-8b-instant',
        'qwen/qwen3-32b',
        'meta-llama/llama-4-scout-17b-16e-instruct',
      ]),
    },
    {
      id: 'openrouter',
      label: 'OpenRouter Free Models',
      env: ['OPENROUTER_API_KEY'],
      endpoint: process.env.OPENROUTER_BASE_URL || 'https://openrouter.ai/api/v1/chat/completions',
      models: envList('STORY_AUTHOR_OPENROUTER_MODELS', [
        'deepseek/deepseek-chat-v3-0324:free',
        'qwen/qwen3-235b-a22b:free',
        'google/gemma-3-27b-it:free',
      ]),
    },
    {
      id: 'github',
      label: 'GitHub Models Free Quota',
      env: ['GITHUB_MODELS_TOKEN'],
      endpoint: process.env.GITHUB_MODELS_BASE_URL || 'https://models.github.ai/inference/chat/completions',
      models: envList('STORY_AUTHOR_GITHUB_MODELS', [
        'openai/gpt-oss-20b',
      ]),
    },
  ])
}

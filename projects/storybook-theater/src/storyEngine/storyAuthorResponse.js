import { STORY_AUTHOR_RESPONSE_ROLES } from './storyAuthorPrompt.js'

function clean(value = '') {
  return String(value || '').replace(/\s+/g, ' ').trim()
}

function extractJsonText(value = '') {
  const text = String(value || '').trim()
  const fence = /```(?:json)?\s*([\s\S]*?)```/i.exec(text)
  if (fence?.[1]) return fence[1].trim()
  const first = text.indexOf('{')
  const last = text.lastIndexOf('}')
  if (first >= 0 && last > first) return text.slice(first, last + 1)
  return text
}

export function parseAuthorJson(value) {
  if (value && typeof value === 'object') return value
  const jsonText = extractJsonText(value)
  return JSON.parse(jsonText)
}

export function normalizeAuthorBookResponse(value, context = {}) {
  const parsed = parseAuthorJson(value)
  const pages = Array.isArray(parsed.pages) ? parsed.pages : []
  if (pages.length < 10 || pages.length > 12) {
    throw new Error(`Author response must include 10-12 pages; found ${pages.length}.`)
  }
  return {
    title: clean(parsed.title || `${context.childName || 'Student'}'s Story`),
    provider: clean(parsed.provider || context.provider || ''),
    model: clean(parsed.model || context.model || ''),
    qualityNotes: Array.isArray(parsed.qualityNotes) ? parsed.qualityNotes.map(clean).filter(Boolean) : [],
    pages: pages.map((page, index) => {
      const role = STORY_AUTHOR_RESPONSE_ROLES.includes(page.role)
        ? page.role
        : STORY_AUTHOR_RESPONSE_ROLES[index] || 'story'
      const text = clean(page.text || page.narrationText)
      if (!text) throw new Error(`Author response page ${index + 1} is missing text.`)
      return {
        role,
        text,
        narrationText: clean(page.narrationText || text),
        imagePromptSeed: clean(page.imagePromptSeed || page.imagePrompt || ''),
        animationCue: clean(page.animationCue || role),
      }
    }),
  }
}

export function authorFailureCode(error = {}) {
  const text = `${error.message || error.statusText || ''}`.toLowerCase()
  if (error.name === 'AbortError' || /timeout|timed out|aborted/.test(text)) return 'timeout'
  if (error.status === 429 || /rate.?limit|too many requests|quota/.test(text)) return 'rate_limited'
  if (/json|parse|schema|page/.test(text)) return 'bad_json'
  if (/quality|voice|choice|validation|invent/.test(text)) return 'failed_quality'
  return 'provider_down'
}

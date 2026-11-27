function clean(value = '') {
  return String(value || '').replace(/\s+/g, ' ').trim()
}

function normalize(value = '') {
  return clean(value).toLowerCase()
}

function pageTexts(storyBook = {}) {
  return (storyBook.pages || []).map((page) => clean(page.text)).filter(Boolean)
}

function countMatches(text = '', pattern) {
  return (normalize(text).match(pattern) || []).length
}

const DASH_TEXT = /[-\u2010-\u2015]/
const ERRAND_TEXT = /\b(?:find|found|look for|looked for|search|searched|retrieve|retrieved|go get|went to get|bring back)\b/g
const SORTING_TEXT = /\b(?:sort|sorts|sorted|sorting)\b/g
const SUMMARY_TEXT = /\b(?:the problem was|the solution was|the choice was|had to fix|helped fix|made it better)\b/i
const LIBRARY_FLOWER_TEXT = /\b(?:page|book|library|shelf)\s+flowers?\b|\bflowers?\s+(?:grew|grow|growing|drooped|bloomed|sprouted).*\b(?:page|book|library|shelf)\b|\bpage books?\b/i

export function validateStoryVoice(storyBook = {}) {
  const failures = []
  const warnings = []
  const texts = pageTexts(storyBook)
  const fullText = texts.join(' ')
  const themeText = normalize(`${storyBook.storyBlueprint?.theme || ''} ${storyBook.storyBlueprint?.theme_identity?.themeId || ''} ${storyBook.storyBlueprint?.theme_identity?.themeFamily || ''}`)

  const banned = [
    [/stepped in as the hero/i, 'The story sounds like narrator scaffolding: "stepped in as the hero".'],
    [/\bthe problem was\b/i, 'The story explains the problem like a worksheet instead of showing it.'],
    [/\bfelt proud because\b/i, 'The ending tells pride instead of showing the child-made result.'],
    [/\bthis is .* story\b/i, 'The opening is a story label instead of a real picture-book opening.'],
  ]
  banned.forEach(([pattern, message]) => {
    if (pattern.test(fullText)) failures.push(message)
  })

  if (SUMMARY_TEXT.test(fullText)) {
    failures.push('The book summarizes the story logic instead of telling a lively picture-book scene.')
  }

  if (themeText.includes('library') && LIBRARY_FLOWER_TEXT.test(fullText)) {
    failures.push('The library story uses nonsense book or page flower logic instead of a real library scenario.')
  }

  const errandCount = countMatches(fullText, ERRAND_TEXT)
  if (errandCount >= 2) {
    failures.push('The book leans on finding, searching, or retrieving instead of a playful story action.')
  }

  const sortingCount = countMatches(fullText, SORTING_TEXT)
  if (sortingCount >= 3) {
    failures.push('The book repeats sorting too much and feels like an activity direction instead of a story.')
  }

  texts.forEach((text, index) => {
    if (DASH_TEXT.test(text)) {
      failures.push(`Page ${index + 1} uses dash or hyphen punctuation instead of simple sentences.`)
    }
  })

  if (countMatches(fullText, /\bwas ready\b/g) > 1) {
    failures.push('The book repeats "was ready" instead of varying picture-book action.')
  }
  if (countMatches(fullText, /\bnow [a-z]+ could\b/g) > 1) {
    failures.push('The book repeats "now could" summary phrasing.')
  }

  const starts = new Map()
  texts.forEach((text) => {
    const start = normalize(text).split(/\s+/).slice(0, 3).join(' ')
    if (!start) return
    starts.set(start, (starts.get(start) || 0) + 1)
  })
  const repeatedStart = [...starts.entries()].find(([, count]) => count >= 3)
  if (repeatedStart) {
    failures.push(`Too many pages begin the same way: "${repeatedStart[0]}".`)
  }

  const pictureWords = /\b(?:bumped|rolled|wiggled|sparkled|glowed|tapped|clapped|painted|popped|floated|slid|twirled|hummed|swirled|stacked|sorted|guided|tucked|patted|opened|rang|blinked)\b/gi
  if ((fullText.match(pictureWords) || []).length < 4) {
    warnings.push('The book may need more concrete picture-book action words.')
  }

  return {
    pass: failures.length === 0,
    failures,
    warnings,
  }
}

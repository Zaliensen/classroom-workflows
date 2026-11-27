function clean(value = '') {
  return String(value || '').replace(/\s+/g, ' ').trim()
}

function slugify(value = '') {
  return clean(value).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'story-book'
}

function pagePromptFrom(page = {}, storyBook = {}) {
  const prompt = page.imagePrompt?.prompt || ''
  if (prompt) return prompt
  return [
    'Sprite-like preschool picture book page.',
    `Book: ${storyBook.title || 'Student story'}.`,
    `Page ${page.pageNumber || 1}: ${clean(page.text)}`,
    'Consistent child hero, soft classroom-safe shapes, animation-ready poses, no text in the image.',
  ].join(' ')
}

export function buildFinalizeBookManifest(storyBook = {}, options = {}) {
  const title = clean(storyBook.title || options.title || 'Student Story Book')
  const pages = Array.isArray(storyBook.pages) ? storyBook.pages : []
  const manifestId = options.id || `${slugify(title)}-${storyBook.seed ?? 'local'}`
  const voiceRate = options.voiceRate || 0.82
  const pageDurationMs = options.pageDurationMs || 5200
  return {
    version: 1,
    id: manifestId,
    source: 'local-story-book',
    status: 'ready-for-paid-art-generation',
    costMode: 'free-local-story-paid-art-on-finalize',
    requiresPaidArt: true,
    title,
    seed: storyBook.seed,
    storyBlueprintId: storyBook.storyBlueprint?.story_pod_id || storyBook.storyBlueprint?.story_strategy_id || '',
    authorRuleVersion: storyBook.authorRuleVersion || null,
    authorRuleDigest: storyBook.authorRuleDigest || '',
    authorRuleSource: storyBook.authorRuleSource || '',
    pageCount: pages.length,
    estimatedImageCount: pages.length,
    print: {
      format: options.printFormat || 'storybook-pages',
      defaultPageSize: options.defaultPageSize || 'square',
      includesCaptions: true,
      includesNarration: true,
    },
    voice: {
      provider: 'browser-or-export-tts',
      rate: voiceRate,
      pageTimings: pages.map((page, index) => ({
        pageNumber: page.pageNumber || index + 1,
        startMs: index * pageDurationMs,
        durationMs: pageDurationMs,
        narrationText: clean(page.narrationText || page.text),
      })),
    },
    art: {
      generationTiming: 'only-after-finalize-book',
      style: 'sprite-like animated preschool book art',
      pages: pages.map((page, index) => ({
        pageNumber: page.pageNumber || index + 1,
        role: page.role || 'story',
        beat: page.beat || 'story',
        text: clean(page.text),
        imagePrompt: pagePromptFrom(page, storyBook),
        spriteFallback: page.sprites || {},
        animationCue: page.animationCue || 'story',
        rhythm: {
          authorRuleDigest: storyBook.authorRuleDigest || '',
          role: page.role || 'story',
        },
        generatedImage: null,
        generationStatus: 'not-requested',
      })),
    },
  }
}

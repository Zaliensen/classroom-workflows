const themePackCache = new Map()

function entityKey(entity = {}) {
  if (!entity || typeof entity !== 'object') return String(entity || '')
  return entity.id || entity.key || entity.actorKey || entity.label || entity.name || ''
}

function themePackCacheKey(themePlan = {}, options = {}) {
  const storyPlan = themePlan.storyPlan || {}
  const identity = storyPlan.themeIdentity || themePlan.themeIdentity || {}
  return [
    identity.themeId || themePlan.theme?.id || themePlan.themeId || 'theme',
    identity.subThemeId || themePlan.subThemeId || '',
    entityKey(storyPlan.hero),
    entityKey(storyPlan.setting),
    entityKey(storyPlan.goal),
    entityKey(storyPlan.problem),
    entityKey(storyPlan.helper),
    entityKey(storyPlan.attempt),
    entityKey(storyPlan.climax),
    entityKey(storyPlan.solution),
    storyPlan.ending?.feeling || entityKey(storyPlan.ending),
    options.studentName || themePlan.studentName || '',
  ].join('::')
}

export async function getLevel3WordBankLazy(storyPlan, options = {}) {
  const module = await import('./level3WordBankBuilder')
  return module.buildLevel3WordBank(storyPlan, options)
}

export async function getLevel3FramePackLazy(storyPlan, options = {}) {
  const module = await import('./level3FrameBuilder')
  return module.buildLevel3SentenceFrames(storyPlan, options)
}

export async function getLevel3ThemePackLazy(themePlan = {}, options = {}) {
  const cacheKey = themePackCacheKey(themePlan, options)
  if (themePackCache.has(cacheKey)) return themePackCache.get(cacheKey)

  const storyPlan = themePlan.storyPlan || {}
  const request = Promise.all([
    getLevel3WordBankLazy(storyPlan, { theme: themePlan.theme, studentName: themePlan.studentName, ...options }),
    getLevel3FramePackLazy(storyPlan, { theme: themePlan.theme, studentName: themePlan.studentName, ...options }),
  ]).then(([wordBank, frames]) => ({
    wordBank,
    frames,
    lazyLevel3Data: false,
  }))

  themePackCache.set(cacheKey, request)
  return request
}

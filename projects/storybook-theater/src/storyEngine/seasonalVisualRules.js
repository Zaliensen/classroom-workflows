const CHRISTMAS_ALLOWED_THEME_IDS = new Set(['christmas'])
const CHRISTMAS_ALLOWED_SUBTHEMES = new Set(['christmas'])

const DECORATED_TREE_BLOCKED_IDS = new Set([
  'holiday',
  'holidayGeneric',
  'party',
  'birthday',
  'easter',
  'music',
  'band',
  'dance',
  'toy',
  'toyStore',
  'castle',
  'knight',
  'villain',
  'police',
  'fireStation',
  'basketball',
  'soccer',
  'cityStreet',
  'community',
  'sports',
  'school',
  'rescueMission',
  'hospital',
  'construction',
])

const DECORATED_TREE_BLOCKED_FAMILIES = new Set([
  'community',
  'sports',
  'music',
  'toy',
  'castle',
  'villain',
  'school',
])

export function sentenceAllowsChristmasTree(sentence = '') {
  return /\b(christmas tree|decorated tree)\b/i.test(sentence)
}

export function isChristmasTreeAllowed(context = {}) {
  const themeIdentity = context.themeIdentity || context
  const themeId = themeIdentity.themeId || context.themeId || ''
  const subThemeId = themeIdentity.subThemeId || context.subThemeId || ''
  const storyPlan = context.storyPlan || {}
  const chainId = storyPlan.problem?.chainId || context.chainId || ''
  const scenePropKey = storyPlan.scene?.propKey || context.propKey || ''

  const isChristmasTheme = CHRISTMAS_ALLOWED_THEME_IDS.has(themeId) || CHRISTMAS_ALLOWED_SUBTHEMES.has(subThemeId)
  if (!isChristmasTheme) return false
  if (storyPlan.seasonalObjectKey === 'christmasTree') return true
  if (/christmasTree/i.test(chainId)) return true
  if (scenePropKey === 'christmasTree') return true
  if (storyPlan.decoratedTreeAllowed === true && /christmasTree/i.test(chainId)) return true
  return false
}

export function blocksChristmasTree(themeIdentity = {}) {
  if (isChristmasTreeAllowed({ themeIdentity })) return false
  return DECORATED_TREE_BLOCKED_IDS.has(themeIdentity.themeId)
    || DECORATED_TREE_BLOCKED_IDS.has(themeIdentity.subThemeId)
    || DECORATED_TREE_BLOCKED_IDS.has(themeIdentity.themeFamily)
    || DECORATED_TREE_BLOCKED_FAMILIES.has(themeIdentity.themeFamily)
}

export function repairSeasonalBackground(backgroundKey = '', context = {}) {
  if (!/christmasTreeRoom|decoratedTree/i.test(backgroundKey)) return backgroundKey

  const themeIdentity = context.themeIdentity || context
  if (isChristmasTreeAllowed({ ...context, themeIdentity })) return backgroundKey

  const themeId = themeIdentity.themeId || context.themeId || ''
  const subThemeId = themeIdentity.subThemeId || context.subThemeId || ''
  const themeFamily = themeIdentity.themeFamily || context.themeFamily || ''

  const subThemeReplacements = {
    holiday: 'holidayMarket',
    easter: 'easterGarden',
    birthday: 'birthdayRoom',
    party: 'partyRoom',
    music: 'musicStage',
    band: 'musicStage',
    dance: 'danceFloor',
    toy: 'playroom',
    toyStore: 'toyStoreAisle',
    castle: 'castleGate',
    knight: 'castleGate',
    villain: 'villainControlRoom',
    cityStreet: 'cityStreet',
    police: 'policeStation',
    fireStation: 'fireStation',
    basketball: 'basketballCourt',
    soccer: 'sportsField',
    holidayGeneric: 'holidayMarket',
    rescueMission: 'rescueBase',
    hospital: 'hospitalRoom',
  }

  const familyReplacements = {
    holiday: 'holidayMarket',
    party: 'partyRoom',
    music: 'musicStage',
    toy: 'toyShelf',
    castle: 'castleGate',
    villain: 'villainControlRoom',
    sports: 'sportsField',
    community: 'cityStreet',
    school: 'schoolRoom',
  }

  return subThemeReplacements[themeId] || subThemeReplacements[subThemeId] || familyReplacements[themeFamily] || 'holidayMarket'
}

export function validateSeasonalVisual(backgroundKey = '', context = {}) {
  if (!/christmasTreeRoom|decoratedTree/i.test(backgroundKey)) return { ok: true, errors: [] }

  const ok = isChristmasTreeAllowed(context)
  return {
    ok,
    errors: ok ? [] : [`${backgroundKey} is not allowed for ${context.subThemeId || context.themeIdentity?.subThemeId || context.themeFamily || 'theme'}`],
  }
}

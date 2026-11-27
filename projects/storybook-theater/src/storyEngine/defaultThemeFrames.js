import { findProblemChain } from './problemChainRegistry.js'

const DEFAULTS = {
  rescueMission: { setting: 'rescue base', helper: 'rescue worker', background: 'rescueBase', chainId: 'rescueLostGroup', prop: 'group' },
  forest: { setting: 'forest path', helper: 'park ranger', background: 'forestPath', chainId: 'forestMagicSeedHidden', prop: 'magicSeed' },
  magicForest: { setting: 'treehouse', helper: 'park ranger', background: 'magicForestGrove', chainId: 'forestMagicSeedHidden', prop: 'magicSeed' },
  holiday: { setting: 'holiday market', helper: 'market helper', background: 'holidayMarket', chainId: 'holidayGiftMissing', prop: 'gift' },
  holidayGeneric: { setting: 'holiday market', helper: 'market helper', background: 'holidayMarket', chainId: 'holidayGiftMissing', prop: 'gift' },
  christmas: { setting: 'Christmas market', helper: 'gift wrapper', background: 'christmasMarket', chainId: 'christmasGiftMissing', prop: 'gift' },
  city: { setting: 'crosswalk', helper: 'crossing guard', background: 'crosswalkCorner', chainId: 'cityCrosswalkSignMissing', prop: 'crosswalkSign' },
  cityStreet: { setting: 'crosswalk', helper: 'crossing guard', background: 'crosswalkCorner', chainId: 'cityCrosswalkSignMissing', prop: 'crosswalkSign' },
  police: { setting: 'crosswalk', helper: 'police officer', background: 'crosswalkCorner', chainId: 'citySafetyConeFallen', prop: 'safetyCone' },
  fireStation: { setting: 'fire station', helper: 'firefighter', background: 'fireStation', chainId: 'rescueRadioMissing', prop: 'rescueRadio' },
  castle: { setting: 'castle gate', helper: 'castle guard', background: 'castleGate', chainId: 'protectCastleShieldMissing', prop: 'shield' },
  knight: { setting: 'castle gate', helper: 'castle guard', background: 'castleGate', chainId: 'protectCastleShieldMissing', prop: 'shield' },
  basketball: { setting: 'basketball court', helper: 'coach', background: 'basketballCourt', chainId: 'basketballMissingBall', prop: 'basketball' },
  soccer: { setting: 'sports field', helper: 'coach', background: 'sportsField', chainId: 'basketballMissingBall', prop: 'basketball' },
  sports: { setting: 'sports field', helper: 'coach', background: 'sportsField', chainId: 'basketballMissingBall', prop: 'basketball' },
  villain: { setting: 'control room', helper: 'spy', background: 'villainControlRoom', chainId: 'secretPlanConfusing', prop: 'secretPlan' },
  toy: { setting: 'playroom', helper: 'toy maker', background: 'playroom', chainId: 'toyMissing', prop: 'toy' },
  toyStore: { setting: 'toy store aisle', helper: 'shop helper', background: 'toyStoreAisle', chainId: 'toyMissing', prop: 'toy' },
  music: { setting: 'music stage', helper: 'music teacher', background: 'musicStage', chainId: 'musicQuietSpeaker', prop: 'speaker' },
  band: { setting: 'music stage', helper: 'band leader', background: 'musicStage', chainId: 'musicQuietSpeaker', prop: 'speaker' },
  dance: { setting: 'dance floor', helper: 'dance teacher', background: 'danceFloor', chainId: 'danceBeatMissing', prop: 'musicNoteCard' },
  school: { setting: 'classroom', helper: 'classroom teacher', background: 'classroom', chainId: 'schoolBookMissing', prop: 'storyBook' },
}

function keys(identity = {}) {
  return [identity.themeId, identity.subThemeId, identity.themeFamily].filter(Boolean)
}

function defaultsFor(identity = {}) {
  const defaults = keys(identity).map((key) => DEFAULTS[key]).find(Boolean)
  if (!defaults) {
    throw new Error(`Missing default frame for theme "${keys(identity).join('/') || 'unknown'}"; refusing to use generic fallback content.`)
  }
  return defaults
}

export function defaultSettingForTheme(themeIdentity = {}) {
  return defaultsFor(themeIdentity).setting
}

export function defaultHelperForTheme(themeIdentity = {}) {
  return defaultsFor(themeIdentity).helper
}

export function defaultBackgroundForTheme(themeIdentity = {}) {
  return defaultsFor(themeIdentity).background
}

export function defaultPropForTheme(themeIdentity = {}) {
  return defaultsFor(themeIdentity).prop
}

export function defaultSafeProblemChainForTheme(themeIdentity = {}, goal = {}) {
  const preferred = defaultsFor(themeIdentity).chainId
  return findProblemChain({ themeIdentity, goal, problem: { chainId: preferred } })
    || findProblemChain({ themeIdentity, goal, problem: {} })
}

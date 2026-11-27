export const OBJECT_STATE_RULES = {
  shield: {
    allowedThemes: ['castle', 'knight'],
    allowedStates: ['missing', 'lost', 'dented', 'hidden', 'fallen', 'wobbly', 'safe'],
    blockedStates: ['messy', 'hungry', 'thirsty', 'flat'],
    preferredLocations: ['armory', 'castle gate', 'tower room', 'royal hall'],
  },
  castleGate: {
    allowedThemes: ['castle', 'knight'],
    allowedStates: ['blocked', 'open', 'locked'],
    blockedStates: ['missing', 'hungry', 'messy', 'flat'],
    preferredLocations: ['castle gate'],
  },
  snowman: {
    allowedThemes: ['snow', 'christmas', 'arctic'],
    blockedThemes: ['castle', 'villain', 'basketball', 'sports', 'music'],
    allowedStates: ['missing', 'melted', 'unfinished', 'fallen'],
  },
  sign: {
    allowedThemes: ['community', 'police', 'school', 'park', 'construction'],
    blockedThemes: ['castle'],
    allowedStates: ['missing', 'fallen', 'broken', 'hardToRead'],
  },
  clueCard: {
    allowedStates: ['missing', 'hidden', 'confusing', 'found'],
    preferredLocations: ['map table', 'secret shelf', 'puzzle board', 'tower steps'],
  },
  basketball: {
    allowedThemes: ['basketball', 'sports'],
    allowedStates: ['missing', 'flat', 'found', 'bouncy'],
    blockedStates: ['messy', 'dirty', 'broken'],
    preferredLocations: ['team bench', 'gym floor', 'under the bleachers'],
  },
  secretPlan: {
    allowedThemes: ['villain'],
    allowedStates: ['confusing', 'hidden', 'understood'],
    blockedStates: ['broken', 'stuck', 'messy'],
    preferredLocations: ['control room', 'map table'],
  },
  crosswalkSign: {
    allowedThemes: ['community', 'cityStreet', 'police', 'construction'],
    allowedStates: ['missing', 'found', 'safe', 'fallen', 'wobbly'],
    preferredLocations: ['crosswalk', 'traffic corner'],
  },
  safetyCone: {
    allowedThemes: ['community', 'cityStreet', 'police', 'construction'],
    allowedStates: ['fallen', 'missing', 'standing', 'safe'],
    blockedStates: ['broken', 'messy', 'stuck'],
    preferredLocations: ['crosswalk', 'street corner'],
  },
  trafficLight: {
    allowedThemes: ['community', 'cityStreet', 'police', 'construction'],
    allowedStates: ['dark', 'lit', 'safe'],
    preferredLocations: ['traffic corner', 'street corner'],
  },
  crosswalk: {
    allowedThemes: ['community', 'cityStreet', 'police'],
    allowedStates: ['safe', 'blocked', 'ready'],
    preferredLocations: ['crosswalk'],
  },
  magicSeed: {
    allowedThemes: ['forest', 'magicForest', 'magic'],
    allowedStates: ['missing', 'hidden', 'dry', 'notPlanted', 'needsSoil', 'needsWater', 'glowingFaintly', 'found', 'glowing'],
    blockedStates: ['broken', 'stuck', 'messy', 'locked', 'flat'],
    preferredLocations: ['old leaves', 'treehouse garden', 'magic forest grove'],
  },
  berryPail: {
    allowedThemes: ['forest', 'magicForest'],
    allowedStates: ['missing', 'empty', 'spilled', 'tippedOver', 'tooHeavy'],
    blockedStates: ['broken', 'stuck', 'locked', 'hungry'],
    preferredLocations: ['berry patch', 'forest path'],
  },
  mossyLog: {
    allowedThemes: ['forest', 'magicForest'],
    allowedStates: ['blocking', 'slippery', 'tooHeavy', 'inTheWay', 'rolledAcrossTrail', 'clear'],
    blockedStates: ['broken', 'missing', 'messy'],
    preferredLocations: ['forest path'],
  },
  forestLantern: {
    allowedThemes: ['forest', 'magicForest'],
    allowedStates: ['missing', 'dark', 'dim', 'outOfOil', 'lost', 'bright'],
    blockedStates: ['stuck', 'broken', 'messy'],
    preferredLocations: ['treehouse', 'glowing trail'],
  },
  forestMagic: {
    allowedThemes: ['forest', 'magicForest'],
    allowedStates: ['fading', 'hidden', 'quiet', 'lostInGrove', 'needsMagicSeed', 'restored'],
    blockedStates: ['missing', 'broken', 'stuck', 'messy'],
    preferredLocations: ['magic forest grove'],
  },
  group: {
    allowedStates: ['lost', 'waiting', 'stuck', 'needingHelp', 'farFromBase', 'safe'],
    blockedStates: ['missing', 'broken', 'locked', 'wrapped', 'flat'],
  },
}

const GOAL_PHRASE_OBJECTS = /\b(bring back the forest magic|make the crosswalk safe|protect the castle|pass the ball|wrap the gifts|help the group|share the toy|count the stars)\b/i

export function validateThemeObjectCompatibility(objectKey = '', themeIdentity = {}) {
  const rule = OBJECT_STATE_RULES[objectKey]
  if (!rule) return { ok: true, errors: [] }
  const themeKeys = [themeIdentity.themeId, themeIdentity.subThemeId, themeIdentity.themeFamily].filter(Boolean)
  const blocked = rule.blockedThemes?.some((theme) => themeKeys.includes(theme))
  const allowed = !rule.allowedThemes || rule.allowedThemes.some((theme) => themeKeys.includes(theme))
  return {
    ok: !blocked && allowed,
    errors: [
      ...(blocked ? [`${objectKey} blocked for ${themeIdentity.themeId}`] : []),
      ...(!allowed ? [`${objectKey} not allowed for ${themeIdentity.themeId}`] : []),
    ],
  }
}

export function validateObjectStateCompatibility(objectKey = '', state = '') {
  if (GOAL_PHRASE_OBJECTS.test(objectKey)) {
    return { ok: false, errors: [`goal phrase "${objectKey}" cannot be a problem object`] }
  }
  const rule = OBJECT_STATE_RULES[objectKey]
  if (!rule || !state) return { ok: true, errors: [] }
  const blocked = rule.blockedStates?.includes(state)
  const allowed = !rule.allowedStates || rule.allowedStates.includes(state)
  return {
    ok: !blocked && allowed,
    errors: [
      ...(blocked ? [`${state} blocked for ${objectKey}`] : []),
      ...(!allowed ? [`${state} not allowed for ${objectKey}`] : []),
    ],
  }
}

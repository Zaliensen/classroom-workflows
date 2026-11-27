const LOCATION_POOLS = {
  community: ['crosswalk', 'street corner', 'traffic light', 'sidewalk', 'community station'],
  cityStreet: ['crosswalk', 'traffic corner', 'street corner', 'sidewalk'],
  police: ['police station', 'patrol desk', 'crosswalk', 'traffic corner', 'radio desk'],
  fireStation: ['fire truck', 'hose rack', 'ladder wall', 'truck bay', 'alarm panel'],
  castle: ['armory', 'castle gate', 'tower room', 'royal hall', 'stone wall'],
  knight: ['armory', 'castle gate', 'tower room', 'royal hall'],
  basketball: ['team bench', 'gym floor', 'under the bleachers', 'near the hoop', 'score table'],
  rescueMission: ['rescue base', 'rescue trail', 'ambulance bay', 'radio desk', 'supply cart', 'first aid station'],
  hospital: ['hospital room', 'nurse station', 'first aid station', 'supply shelf', 'rescue base'],
  desert: ['desert camp', 'canyon trail', 'sand dune', 'shade tent'],
  arctic: ['sled track', 'icy shore', 'snow camp', 'warming spot'],
  iceWorld: ['polar porch', 'ice cave', 'frozen pond', 'snow yard'],
  iceKingdom: ['sled track', 'ice castle yard', 'frozen pond', 'snow gate'],
  snow: ['snow yard', 'sled track', 'snow fort', 'warming spot'],
  volcano: ['safety path', 'lava bridge', 'volcano lookout', 'ranger tent'],
  lavaLand: ['safety path', 'lava bridge', 'volcano lookout', 'ranger tent'],
  dinosaur: ['fossil dig', 'volcano edge', 'dino trail', 'bone yard'],
  dragon: ['dragon cave', 'castle gate', 'lava bridge', 'sparkle ridge'],
  farm: ['barn yard', 'chicken coop', 'garden rows', 'farm stand'],
  holiday: ['holiday market', 'gift table', 'market stall'],
  holidayGeneric: ['holiday market', 'gift table', 'market stall'],
  christmas: ['gift table', 'under the Christmas tree', 'wrapping table', 'holiday market'],
  easter: ['basket table', 'egg hunt field', 'spring garden', 'bunny trail'],
  toy: ['toy shelf', 'toy bin', 'play mat', 'toy store aisle'],
  toyStore: ['toy store aisle', 'toy shelf', 'play mat'],
  clue: ['map table', 'puzzle board', 'secret shelf', 'classroom table'],
}

function clean(value = '') {
  return String(value || '').replace(/\s+/g, ' ').trim()
}

function phrase(...parts) {
  return parts.join(' ')
}

const GENERIC_LOCATION_RE = new RegExp(`\\b(?:${phrase('story', 'table')}|${phrase('story', 'place')}|meeting spot)\\b`, 'i')

export function getLocationForProblem(themeIdentity = {}, problemObjectKey = '', problemState = '', goalObjectKey = '') {
  const keys = [themeIdentity.subThemeId, themeIdentity.themeId, themeIdentity.themeFamily].filter(Boolean)
  const pool = keys.map((key) => LOCATION_POOLS[key]).find(Boolean)
  if (/group|people|class|team|friend|animal/i.test(`${problemObjectKey} ${goalObjectKey}`)) {
    if (!/group|people|class|team|friend|animal/i.test(problemObjectKey) && pool?.[0]) return pool[0]
    return repairLivingEntityLocation(/group|people|class|team/i.test(`${problemObjectKey} ${goalObjectKey}`) ? 'group' : 'livingThing', problemState, themeIdentity, '')
  }
  if (goalObjectKey === 'crosswalk' || ['crosswalkSign', 'safetyCone', 'trafficLight', 'crosswalk'].includes(problemObjectKey)) {
    return problemObjectKey === 'trafficLight' ? 'traffic corner' : problemObjectKey === 'safetyCone' ? 'street corner' : 'crosswalk'
  }
  if (['clueCard', 'answerCard', 'puzzleBoard', 'mapTable'].includes(problemObjectKey)) return 'map table'
  return pool?.[0] || 'meeting spot'
}

export function repairLocation(label = '', context = {}) {
  const text = clean(label)
  const identityText = `${context.themeIdentity?.themeId || ''} ${context.themeIdentity?.subThemeId || ''} ${context.themeIdentity?.themeFamily || ''}`.toLowerCase()
  const entityType = context.entityType || (/group|people|class|team|friend|animal/i.test(`${context.problemObjectKey || ''} ${context.goalObjectKey || ''}`) ? 'group' : '')
  if (entityType && new RegExp(`^(?:${phrase('story', 'place')}|${phrase('story', 'table')})$`, 'i').test(text)) {
    return repairLivingEntityLocation(entityType, context.problemState, context.themeIdentity || {}, text)
  }
  if (text && /\b(?:lava|volcano)\b/i.test(text) && !/\b(?:volcano|lava|dinosaur|dragon)\b/i.test(identityText)) {
    return getLocationForProblem(context.themeIdentity || {}, context.problemObjectKey, context.problemState, context.goalObjectKey)
  }
  if (text && /\branger station\b/i.test(text) && /\bfarm\b/i.test(identityText)) return 'barn yard'
  if (text && /\bsled track\b/i.test(text) && !/\b(?:arctic|ice|snow|winter)\b/i.test(identityText)) {
    return getLocationForProblem(context.themeIdentity || {}, context.problemObjectKey, context.problemState, context.goalObjectKey)
  }
  if (text && !GENERIC_LOCATION_RE.test(text)) return text
  return getLocationForProblem(
    context.themeIdentity || {},
    context.problemObjectKey,
    context.problemState,
    context.goalObjectKey,
  )
}

export function repairLivingEntityLocation(entityType = '', state = '', themeIdentity = {}, currentLocation = '') {
  const text = clean(currentLocation)
  if (text && !GENERIC_LOCATION_RE.test(text)) return text
  const keys = [themeIdentity.themeId, themeIdentity.subThemeId, themeIdentity.themeFamily].filter(Boolean)
  if (keys.includes('rescueMission')) {
    if (state === 'waiting') return 'rescue base'
    return 'rescue trail'
  }
  if (keys.some((key) => ['police', 'cityStreet', 'community'].includes(key))) return state === 'lost' ? 'crosswalk' : 'community station'
  if (keys.includes('school')) return 'classroom'
  if (keys.some((key) => ['sports', 'basketball', 'soccer'].includes(key))) return 'team bench'
  return 'meeting spot'
}

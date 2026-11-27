const EXACT_THEME_MAP = {
  christmas: ['holiday', 'christmas', 'christmas'],
  easter: ['holiday', 'easter', 'easter'],
  halloween: ['holiday', 'halloween', 'halloween'],
  holiday: ['holiday', 'holidayGeneric', 'holidayGeneric'],
  birthday: ['party', 'birthday', 'birthday'],
  party: ['party', 'party', 'party'],
  music: ['music', 'music', 'music'],
  band: ['music', 'band', 'band'],
  dance: ['music', 'dance', 'dance'],
  toy: ['toy', 'toy', 'toy'],
  toyStore: ['toy', 'toyStore', 'toyStore'],
  rescueMission: ['community', 'rescueMission', 'rescueMission'],
  fireStation: ['community', 'fireStation', 'fireStation'],
  police: ['community', 'police', 'police'],
  city: ['community', 'cityStreet', 'cityStreet'],
  future: ['future', 'futureCity', 'futureCity'],
  basketball: ['sports', 'basketball', 'basketball'],
  soccer: ['sports', 'soccer', 'soccer'],
  castle: ['castle', 'castle', 'castle'],
  knight: ['castle', 'knight', 'knight'],
  villain: ['villain', 'villain', 'villain'],
  explorer: ['adventure', 'explorer', 'explorer'],
  forest: ['forest', 'forest', 'forest'],
  magicForest: ['forest', 'magicForest', 'magicForest'],
}

const TAG_FAMILY_MAP = {
  castle: 'castle',
  cold: 'snow',
  community: 'community',
  fire: 'volcano',
  forest: 'forest',
  food: 'food',
  future: 'future',
  magic: 'castle',
  music: 'music',
  ocean: 'ocean',
  party: 'party',
  pirate: 'pirate',
  school: 'school',
  science: 'science',
  space: 'space',
  sports: 'sports',
}

export function resolveThemeIdentity(themeMeta = {}) {
  if (typeof themeMeta === 'object' && themeMeta?.themeIdentity?.themeId) return themeMeta.themeIdentity
  const themeId = typeof themeMeta === 'string' ? themeMeta : themeMeta?.themeId || themeMeta?.id || themeMeta?.theme || 'story'
  const exact = EXACT_THEME_MAP[themeId]
  if (exact) {
    return {
      themeId,
      themeFamily: exact[0],
      subThemeId: exact[1],
      contentPackKey: exact[2],
      exactThemeWins: true,
    }
  }
  if (typeof themeMeta === 'object' && (themeMeta.themeFamily || themeMeta.resolvedFamilyKey)) {
    const family = themeMeta.themeFamily || themeMeta.resolvedFamilyKey
    return {
      themeId,
      themeFamily: family,
      subThemeId: themeMeta.subThemeId || themeId,
      contentPackKey: themeMeta.contentPackKey || themeMeta.subThemeId || themeId,
      exactThemeWins: false,
    }
  }
  const tags = typeof themeMeta === 'object' ? themeMeta.tags || [] : []
  const family = tags.map((tag) => TAG_FAMILY_MAP[tag]).find(Boolean) || themeId || 'adventure'
  return {
    themeId,
    themeFamily: family,
    subThemeId: themeId,
    contentPackKey: themeId,
    exactThemeWins: false,
  }
}

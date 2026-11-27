export const THEATER_THEME_STYLES = {
  forest: { sky: '#bdebd0', ground: '#5fb878', back: '#2f8f57', accent: '#ffd166' },
  castle: { sky: '#d9ceff', ground: '#8f7fd2', back: '#7467b7', accent: '#ffe36e' },
  space: { sky: '#1d2447', ground: '#5867d8', back: '#111936', accent: '#8ee8ff' },
  party: { sky: '#ffd6e9', ground: '#ff9ec5', back: '#ff6ba9', accent: '#ffe36e' },
  sports: { sky: '#bfe7ff', ground: '#4caf6a', back: '#2e8544', accent: '#ffffff' },
  food: { sky: '#fff0c2', ground: '#f6a65b', back: '#d8743f', accent: '#fff8dc' },
  snow: { sky: '#dff6ff', ground: '#d9f3ff', back: '#8fcce8', accent: '#ffffff' },
  pirate: { sky: '#bdefff', ground: '#f0c36a', back: '#2b7a9b', accent: '#8b5a3c' },
  school: { sky: '#dce9ff', ground: '#ffe39a', back: '#7aa7e8', accent: '#ffffff' },
  animal: { sky: '#d8f6ce', ground: '#9ccf68', back: '#6aa04d', accent: '#fff3b0' },
  community: { sky: '#cde8ff', ground: '#b9c7d6', back: '#668aa8', accent: '#ffd166' },
  desert: { sky: '#ffe3a3', ground: '#e0a24a', back: '#c77b30', accent: '#fff3c4' },
  holiday: { sky: '#dff7ff', ground: '#71bf8a', back: '#d34d4d', accent: '#fff2a8' },
  magic: { sky: '#d8d0ff', ground: '#8f7fd2', back: '#604c9c', accent: '#f8d7ff' },
  city: { sky: '#cde8ff', ground: '#aab4c2', back: '#58677a', accent: '#ffe36e' },
}

export const SUBTHEME_STAGE_MAP = {
  fireStation: { stage: 'fireStation', themeFamily: 'community', costume: 'fireHelmet' },
  police: { stage: 'policeStation', themeFamily: 'community', costume: 'policeBadge' },
  construction: { stage: 'cityStreet', themeFamily: 'community', costume: 'explorerHat' },
  cityStreet: { stage: 'cityStreet', themeFamily: 'city', costume: 'explorerHat' },
  easter: { stage: 'easterGarden', themeFamily: 'holiday', costume: 'easterBunnyBadge' },
  birthday: { stage: 'partyRoom', themeFamily: 'party', costume: 'partyHat' },
  christmas: { stage: 'holidayMarket', themeFamily: 'holiday', costume: 'partyHat' },
  holiday: { stage: 'holidayMarket', themeFamily: 'holiday', costume: 'partyHat' },
  candyLand: { stage: 'candyLand', themeFamily: 'holiday', costume: 'partyHat' },
  winterVillage: { stage: 'winterVillage', themeFamily: 'snow', costume: 'snowCoat' },
  halloween: { stage: 'partyRoom', themeFamily: 'holiday', costume: 'partyHat' },
  music: { stage: 'partyRoom', themeFamily: 'party', costume: 'sportsJersey' },
  pizza: { stage: 'pizzaKitchen', themeFamily: 'food', costume: 'chefApron' },
  zoo: { stage: 'zooArea', themeFamily: 'animal', costume: 'explorerHat' },
  robot: { stage: 'robotFactory', themeFamily: 'space', costume: 'robotTechVisor' },
  robotFactory: { stage: 'robotFactory', themeFamily: 'space', costume: 'robotTechVisor' },
  iceWorld: { stage: 'snowHill', themeFamily: 'snow', costume: 'snowCoat' },
  treasureHunt: { stage: 'treasureBeach', themeFamily: 'pirate', costume: 'captainBadge' },
  library: { stage: 'library', themeFamily: 'school', costume: 'schoolBackpack' },
  classroom: { stage: 'schoolRoom', themeFamily: 'school', costume: 'schoolBackpack' },
  snack: { stage: 'snackTable', themeFamily: 'food', costume: 'chefApron' },
  soccer: { stage: 'sportsField', themeFamily: 'sports', costume: 'sportsJersey' },
  basketball: { stage: 'sportsField', themeFamily: 'sports', costume: 'sportsJersey' },
}

export function themeStyleForTheater(themeFamily = 'community') {
  return THEATER_THEME_STYLES[themeFamily] || THEATER_THEME_STYLES.community
}

export function stageForTheme(themeFamily = 'community', subThemeId = '') {
  if (SUBTHEME_STAGE_MAP[subThemeId]) return SUBTHEME_STAGE_MAP[subThemeId]
  const familyStages = {
    forest: { stage: 'forestPath', costume: 'explorerHat' },
    castle: { stage: 'castleCourtyard', costume: 'knightHelmet' },
    space: { stage: 'spaceStation', costume: 'spaceHelmet' },
    party: { stage: 'partyRoom', costume: 'partyHat' },
    sports: { stage: 'sportsField', costume: 'sportsJersey' },
    food: { stage: 'snackTable', costume: 'chefApron' },
    snow: { stage: 'snowHill', costume: 'snowCoat' },
    pirate: { stage: 'shipDeck', costume: 'pirateHat' },
    school: { stage: 'schoolRoom', costume: 'schoolBackpack' },
    animal: { stage: 'zooArea', costume: 'explorerHat' },
    community: { stage: 'cityStreet', costume: 'explorerHat' },
    desert: { stage: 'desertOasis', costume: 'desertSunHat' },
    holiday: { stage: 'holidayMarket', costume: 'partyHat' },
  }
  return { themeFamily, ...(familyStages[themeFamily] || familyStages.community) }
}

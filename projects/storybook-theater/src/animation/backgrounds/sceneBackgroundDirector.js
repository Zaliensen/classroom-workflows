import { repairSeasonalBackground } from './visualThemeRules.js'

const THEME_POOLS = {
  forest: {
    setting: ['forestPath', 'forestClearing'],
    goal: ['forestBridge', 'forestClearing'],
    problem: ['forestBridge', 'forestPath'],
    helper: ['forestClearing', 'animalRescueGrove'],
    solution: ['forestBridge', 'forestClearing'],
    endingFeeling: ['flowerGarden', 'forestClearing'],
  },
  castle: {
    setting: ['castleCourtyard', 'castleGate'],
    goal: ['royalHall', 'castleCourtyard'],
    problem: ['towerRoom', 'castleGate'],
    helper: ['royalHall', 'castleCourtyard'],
    solution: ['towerRoom', 'royalHall'],
    endingFeeling: ['royalHall', 'castleCourtyard'],
  },
  space: {
    hero: ['astronomyRoom', 'spaceObservationDeck'],
    setting: ['spaceObservationDeck', 'spaceStation'],
    goal: ['starrySky', 'spaceObservationDeck', 'starLab'],
    problem: ['spaceStation', 'moonBase', 'robotFactory'],
    helper: ['spaceStation', 'starLab'],
    attempt: ['spaceObservationDeck', 'starLab'],
    climaxAction: ['starrySky', 'spaceObservationDeck'],
    solution: ['spaceStation', 'starLab'],
    endingFeeling: ['starrySky', 'spaceObservationDeck'],
  },
  party: {
    setting: ['birthdayRoom', 'partyTable'],
    goal: ['partyTable', 'danceFloor'],
    problem: ['partyTable', 'playroom'],
    helper: ['birthdayStage', 'partyRoom'],
    attempt: ['playroom', 'partyTable'],
    solution: ['birthdayStage', 'danceFloor'],
    endingFeeling: ['danceFloor', 'birthdayStage'],
  },
  school: {
    setting: ['schoolRoom', 'library', 'readingCorner'],
    goal: ['classroomPuzzleTable', 'library'],
    problem: ['puzzleRoom', 'classroomPuzzleTable'],
    helper: ['readingCorner', 'schoolRoom'],
    attempt: ['classroomPuzzleTable', 'puzzleRoom'],
    climaxAction: ['puzzleRoom', 'classroomPuzzleTable'],
    solution: ['schoolRoom', 'readingCorner'],
    endingFeeling: ['library', 'schoolRoom'],
  },
  community: {
    setting: ['cityStreet', 'communityCorner', 'cityPark'],
    goal: ['communityCorner', 'busStop'],
    problem: ['crosswalkCorner', 'cityStreet'],
    helper: ['communityCorner', 'cityPark'],
    attempt: ['crosswalkCorner', 'busStop'],
    solution: ['communityCorner', 'cityPark'],
    endingFeeling: ['cityPark', 'communityCorner'],
  },
  food: {
    setting: ['pizzaKitchen', 'snackTable', 'bakeryCounter'],
    goal: ['kitchenCounter', 'snackTable'],
    problem: ['kitchenCounter', 'bakeryCounter'],
    helper: ['bakeryCounter', 'pizzaKitchen'],
    attempt: ['kitchenCounter', 'pizzaKitchen'],
    solution: ['snackTable', 'bakeryCounter'],
    endingFeeling: ['snackTable', 'partyTable'],
  },
  pirate: {
    setting: ['treasureBeach', 'shipDeck'],
    goal: ['pirateMapTable', 'shipDeck'],
    problem: ['treasureCove', 'pirateMapTable'],
    helper: ['shipDeck', 'treasureBeach'],
    attempt: ['pirateMapTable', 'treasureCove'],
    climaxAction: ['treasureCove', 'treasureBeach'],
    solution: ['shipDeck', 'treasureCove'],
    endingFeeling: ['treasureBeach', 'shipDeck'],
  },
  sports: {
    setting: ['sportsField', 'soccerGoal', 'basketballCourt'],
    goal: ['soccerGoal', 'basketballCourt', 'baseballField'],
    problem: ['sportsField', 'baseballField'],
    helper: ['sportsField', 'basketballCourt'],
    attempt: ['soccerGoal', 'basketballCourt', 'baseballField'],
    solution: ['sportsField', 'soccerGoal'],
    endingFeeling: ['sportsField', 'basketballCourt'],
  },
  animal: {
    setting: ['zooArea', 'zooGate', 'safariTrail'],
    goal: ['animalClinic', 'zooArea'],
    problem: ['animalClinic', 'safariTrail'],
    helper: ['zooGate', 'animalClinic'],
    attempt: ['animalClinic', 'zooArea'],
    solution: ['zooArea', 'safariTrail'],
    endingFeeling: ['zooGate', 'zooArea'],
  },
  desert: {
    setting: ['desertOasis', 'canyonTrail'],
    goal: ['desertCamp', 'desertOasis'],
    problem: ['canyonTrail', 'desertCamp'],
    helper: ['desertCamp', 'desertOasis'],
    solution: ['desertOasis', 'desertCamp'],
    endingFeeling: ['desertOasis', 'canyonTrail'],
  },
  snow: {
    setting: ['snowHill', 'winterVillage'],
    goal: ['snowCabin', 'iceRink'],
    problem: ['snowHill', 'snowCabin'],
    helper: ['winterVillage', 'snowCabin'],
    solution: ['iceRink', 'winterVillage'],
    endingFeeling: ['winterVillage', 'iceRink'],
  },
  holiday: {
    intro: ['holidayMarket', 'holidayLanternMarket', 'giftTableRoom'],
    hero: ['holidayMarket', 'holidayLanternMarket'],
    setting: ['holidayMarket', 'holidayLanternMarket', 'giftTableRoom'],
    goal: ['giftTableRoom', 'holidayMarket', 'christmasGiftMarket'],
    problem: ['giftTableRoom', 'holidayMarket'],
    helper: ['holidayMarket', 'holidayLanternMarket'],
    attempt: ['giftTableRoom', 'holidayMarket'],
    climaxAction: ['giftTableRoom', 'holidayMarket'],
    solution: ['giftTableRoom', 'christmasGiftMarket'],
    endingFeeling: ['holidayLanternMarket', 'holidayMarket'],
  },
  rescueMission: {
    intro: ['rescueBase', 'ambulanceBay'],
    hero: ['rescueBase', 'ambulanceBay'],
    setting: ['rescueBase', 'ambulanceBay'],
    goal: ['rescueBase', 'rescueTrail'],
    problem: ['rescueTrail', 'rescueBase', 'ambulanceBay'],
    helper: ['rescueBase', 'rescueTrail'],
    attempt: ['rescueTrail', 'ambulanceBay'],
    climaxAction: ['rescueTrail', 'ambulanceBay'],
    solution: ['rescueBase', 'firstAidStation'],
    endingFeeling: ['rescueBase', 'firstAidStation'],
  },
}

const SUBTHEME_POOLS = {
  christmas: {
    intro: ['christmasMarket', 'christmasGiftMarket', 'giftTableRoom'],
    hero: ['christmasMarket', 'christmasGiftMarket'],
    setting: ['christmasMarket', 'holidayMarket', 'giftTableRoom'],
    goal: ['giftTableRoom', 'christmasMarket'],
    problem: ['giftTableRoom', 'christmasMarket'],
    helper: ['christmasMarket', 'giftTableRoom'],
    attempt: ['giftTableRoom', 'christmasMarket'],
    climaxAction: ['giftTableRoom', 'christmasMarket'],
    solution: ['giftTableRoom', 'christmasGiftMarket'],
    endingFeeling: ['christmasMarket', 'holidayLanternMarket'],
  },
  rescueMission: {
    intro: ['rescueBase', 'ambulanceBay'],
    setting: ['rescueBase', 'ambulanceBay'],
    goal: ['rescueBase', 'rescueTrail'],
    problem: ['rescueTrail', 'rescueBase', 'ambulanceBay'],
    helper: ['rescueBase', 'rescueTrail'],
    attempt: ['rescueTrail', 'ambulanceBay'],
    climaxAction: ['rescueTrail', 'ambulanceBay'],
    solution: ['rescueBase', 'firstAidStation'],
  },
  easter: {
    setting: ['easterGarden', 'springGarden'],
    goal: ['springGarden', 'picnicTable'],
    problem: ['easterGarden', 'springGarden'],
    helper: ['picnicTable', 'springGarden'],
    solution: ['easterGarden', 'picnicTable'],
    endingFeeling: ['springGarden', 'easterGarden'],
  },
  birthday: {
    setting: ['birthdayRoom', 'birthdayStage'],
    goal: ['partyTable', 'birthdayRoom'],
    problem: ['partyTable', 'playroom'],
    helper: ['birthdayStage'],
    solution: ['birthdayStage', 'partyTable'],
    endingFeeling: ['danceFloor', 'birthdayStage'],
  },
  music: {
    setting: ['musicStage', 'musicRoom'],
    goal: ['musicRoom', 'musicStage'],
    problem: ['musicRoom'],
    helper: ['musicStage'],
    solution: ['musicStage'],
    endingFeeling: ['danceFloor', 'musicStage'],
  },
  pizza: {
    setting: ['pizzaKitchen', 'kitchenCounter'],
    goal: ['kitchenCounter', 'pizzaKitchen'],
    problem: ['kitchenCounter'],
    helper: ['pizzaKitchen'],
    solution: ['snackTable', 'pizzaKitchen'],
    endingFeeling: ['snackTable'],
  },
  fireStation: {
    setting: ['fireStation', 'fireTruckBay'],
    goal: ['fireTruckBay', 'fireStation'],
    problem: ['fireTruckBay'],
    helper: ['fireStation'],
    solution: ['fireTruckBay', 'cityStreet'],
  },
  police: {
    setting: ['policeStation', 'policeDesk'],
    goal: ['crosswalkCorner', 'policeStation'],
    problem: ['crosswalkCorner', 'policeDesk'],
    helper: ['policeStation'],
    solution: ['crosswalkCorner', 'communityCorner'],
  },
  robotFactory: {
    setting: ['robotFactory', 'robotAssemblyLine'],
    goal: ['robotControlRoom', 'robotFactory'],
    problem: ['robotAssemblyLine', 'robotControlRoom'],
    helper: ['robotControlRoom'],
    solution: ['robotFactory', 'robotAssemblyLine'],
  },
  treasureHunt: {
    setting: ['treasureBeach', 'shipDeck'],
    goal: ['pirateMapTable'],
    problem: ['treasureCove'],
    helper: ['shipDeck'],
    solution: ['treasureCove'],
  },
  library: {
    setting: ['library', 'readingCorner'],
    goal: ['readingCorner'],
    problem: ['classroomPuzzleTable', 'library'],
    solution: ['library', 'readingCorner'],
  },
  classroom: {
    setting: ['schoolRoom', 'classroomPuzzleTable'],
    goal: ['classroomPuzzleTable'],
    problem: ['puzzleRoom', 'classroomPuzzleTable'],
    solution: ['schoolRoom'],
  },
  soccer: {
    setting: ['sportsField', 'soccerGoal'],
    goal: ['soccerGoal'],
    problem: ['sportsField'],
    solution: ['soccerGoal', 'sportsField'],
  },
  basketball: {
    setting: ['basketballCourt', 'sportsField'],
    goal: ['basketballCourt'],
    problem: ['basketballCourt'],
    solution: ['basketballCourt', 'sportsField'],
  },
}

function hashSeed(value = '') {
  return String(value || 'scene').split('').reduce((total, char) => total + char.charCodeAt(0), 0)
}

function choose(pool = [], seed = '') {
  if (!pool.length) return ''
  return pool[hashSeed(seed) % pool.length]
}

function fromPool(pools = {}, beat = '', seed = '') {
  return choose(pools[beat] || pools.story || pools.setting || [], seed)
}

function explicitBackgroundFromText(text = '', subThemeId = '') {
  const lower = String(text || '').toLowerCase()
  if (/\bholiday market\b/.test(lower)) return 'holidayMarket'
  if (/\bchristmas market\b/.test(lower)) return 'christmasMarket'
  if (/\bchristmas tree\b/.test(lower)) return 'christmasTreeRoom'
  if (/\bdecorated tree\b/.test(lower)) return 'decoratedTreeRoom'
  if (/\bgift table|wrapping table|wrap the gifts?|wrapping paper\b/.test(lower)) return 'giftTableRoom'
  if (/\brescue trail|trail sign\b/.test(lower)) return 'rescueTrail'
  if (/\brescue base|radio desk\b/.test(lower)) return 'rescueBase'
  if (/\bambulance bay|ambulance shelf|ambulance\b/.test(lower)) return 'ambulanceBay'
  if (/\bfirst aid station\b/.test(lower)) return 'firstAidStation'
  if (/\bhospital room\b/.test(lower)) return 'hospitalRoom'
  if (/\bkite|fly a kite|flying kite\b/.test(lower)) return 'cityPark'
  if (/\bdecorated hall\b/.test(lower)) return subThemeId === 'christmas' ? 'christmasMarket' : 'holidayMarket'
  if (/\blantern garden\b/.test(lower)) return 'lanternGarden'
  if (/\bcandy land|candyland\b/.test(lower)) return 'candyLand'
  if (/\bwinter village\b/.test(lower)) return 'winterVillage'
  if (/\bplayroom|toy room|toy\b/.test(lower)) return 'playroom'
  if (/\bastronomer|observatory|astronomy\b/.test(lower)) return 'astronomyRoom'
  if (/\btricky puzzle|puzzle|answers?|clue\b/.test(lower)) return 'puzzleRoom'
  if (/\bnight yard|night\b/.test(lower)) return 'nightYard'
  if (/\bcount\b/.test(lower) && /\bstars?\b/.test(lower)) return 'starrySky'
  if (/\bspace station\b/.test(lower)) return 'spaceStation'
  if (/\brobot factory\b/.test(lower) || subThemeId === 'robotFactory') return 'robotFactory'
  if (/\bfire station\b/.test(lower) || subThemeId === 'fireStation') return 'fireStation'
  if (/\bpolice station\b/.test(lower) || subThemeId === 'police') return 'policeStation'
  if (/\bcrosswalk\b/.test(lower)) return 'crosswalkCorner'
  if (/\bcity street\b/.test(lower)) return 'cityStreet'
  if (/\bcommunity corner\b/.test(lower)) return 'communityCorner'
  if (/\btreasure beach\b/.test(lower)) return 'treasureBeach'
  if (/\bship deck\b/.test(lower)) return 'shipDeck'
  if (/\bcastle courtyard\b/.test(lower)) return 'castleCourtyard'
  if (/\btower room\b/.test(lower)) return 'towerRoom'
  if (/\bpizza kitchen\b/.test(lower) || subThemeId === 'pizza') return 'pizzaKitchen'
  if (/\bsnack table\b/.test(lower) || subThemeId === 'snack') return 'snackTable'
  if (/\bschool room|classroom\b/.test(lower)) return 'schoolRoom'
  if (/\blibrary\b/.test(lower)) return 'library'
  if (/\beaster garden\b/.test(lower) || subThemeId === 'easter') return 'easterGarden'
  if (/\bsports field\b/.test(lower)) return 'sportsField'
  if (/\bsnow hill\b/.test(lower)) return 'snowHill'
  if (/\bdesert oasis\b/.test(lower)) return 'desertOasis'
  if (/\bforest path\b/.test(lower)) return 'forestPath'
  return ''
}

export function directBackgroundForScene({
  sentence = '',
  beat = '',
  setting = '',
  themeFamily = '',
  subThemeId = '',
  themeId = '',
  storyPlan = null,
  actionType = '',
  propKey = '',
  defaultStage = 'cityStreet',
} = {}) {
  const repair = (candidate) => repairSeasonalBackground(candidate || defaultStage, {
    themeIdentity: storyPlan?.themeIdentity || { themeId, themeFamily, subThemeId },
    sentence,
    beat,
    setting,
    storyPlan,
    propKey,
    actionType,
  })
  const text = `${sentence} ${setting}`
  const exact = explicitBackgroundFromText(text, subThemeId)
  if (exact) return repair(exact)

  const lower = String(sentence || '').toLowerCase()
  if (/\bcrosswalk\b/.test(lower) || ['crosswalkSign', 'safetyCone', 'trafficLight', 'crosswalk'].includes(propKey)) return repair('crosswalkCorner')
  if (/\bwrap|wrapping paper|gifts?|presents?\b/.test(lower)) return repair('giftTableRoom')
  if (/\bkite\b/.test(lower) || propKey === 'kite') return repair(choose(['cityPark', 'sportsField', 'forestClearing'], `${sentence}-${beat}`))
  if (/\brope\b/.test(lower) || propKey === 'rope') return repair(choose(['forestBridge', 'shipDeck', 'cityPark'], `${sentence}-${beat}`))
  if (/\btoy\b/.test(lower) || propKey === 'toy') return repair(choose(['playroom', 'toyRoom', 'playroomShelf', 'toyWorkshop'], `${sentence}-${beat}`))
  if (/\banswer|clue|puzzle\b/.test(lower) || ['answerCard', 'clueCard', 'puzzlePiece'].includes(propKey)) return repair(choose(['puzzleRoom', 'classroomPuzzleTable'], `${sentence}-${beat}`))
  if (/\bcount\b/.test(lower) && /\bstars?\b(?!\s+map)\b/.test(lower)) return repair('starrySky')
  if (/\bstars?\b(?!\s+map)\b/.test(lower) || actionType === 'count') return repair(choose(['starrySky', 'spaceObservationDeck', 'starLab'], `${sentence}-${beat}`))
  if (/\btelescope|astronomer\b/.test(lower) || propKey === 'telescope') return repair(choose(['astronomyRoom', 'spaceObservationDeck', 'starLab'], `${sentence}-${beat}`))

  const seed = `${sentence}-${beat}-${actionType}-${propKey}`
  const subThemeChoice = fromPool(SUBTHEME_POOLS[subThemeId] || {}, beat, seed)
  if (subThemeChoice) return repair(subThemeChoice)
  const familyChoice = fromPool(THEME_POOLS[themeFamily] || {}, beat, seed)
  if (familyChoice) return repair(familyChoice)
  return repair(defaultStage)
}

export function backgroundPoolSummary() {
  return {
    themeFamilies: Object.fromEntries(Object.entries(THEME_POOLS).map(([key, pools]) => [key, [...new Set(Object.values(pools).flat())].length])),
    subThemes: Object.fromEntries(Object.entries(SUBTHEME_POOLS).map(([key, pools]) => [key, [...new Set(Object.values(pools).flat())].length])),
  }
}

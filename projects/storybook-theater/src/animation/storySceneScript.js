import { createEmptySceneScript } from './cartoonSceneTypes.js'
import { choreographyForAction } from './cartoonChoreography.js'
import { stageForTheme } from './themeStyles.js'
import { propTypeFromLabel } from './props/propRegistry.js'
import { PROBLEM_TO_PROP_STATE, RESULT_TO_PROP_STATE } from './props/propStates.js'
import { parseSceneIntent, propKeyFromLabel } from './sceneIntentParser.js'
import { normalizeSceneEntity } from './sceneEntityNormalizer.js'
import { extractSceneObjectFromSentence } from './sceneObjectResolver.js'
import { directBackgroundForScene } from './backgrounds/sceneBackgroundDirector.js'
import { costumeKeyForRole } from './costumes/costumeRegistry.js'

function cleanText(value = '') {
  return String(value || '').replace(/\s+/g, ' ').trim()
}

function firstPresent(...values) {
  return values.find((value) => cleanText(value))
}

const phrase = (...parts) => parts.join(' ')
const storyObjectPhrase = phrase('story', 'object')

const SAFE_FALLBACK_OBJECTS = ['book', 'map', 'sign', 'telescope', 'key', 'robot', 'battery', 'basket', 'ball', 'door', 'chest']

const CONCRETE_OBJECT_PATTERNS = [
  ['kite', /\bkites?\b/i],
  ['answer card', /\b(answers?|answer card)\b/i],
  ['question card', /\b(question card|question)\b/i],
  ['puzzle piece', /\b(tricky puzzle|puzzle piece|puzzle)\b/i],
  ['toy', /\btoy\b/i],
  ['clue card', /\b(clue|clue card)\b/i],
  ['wrapping paper', /\b(wrapping paper|gift wrap|wrap paper|paper roll|ribbon)\b/i],
  ['gift', /\b(gifts?|presents?)\b/i],
  ['treat tray', /\b(treat tray|cookie tray)\b/i],
  ['treasure map', /\btreasure map\b/i],
  ['rope', /\b(rescue rope|sail rope|ship rope|rope|string)\b/i],
  ['telescope', /\btelescope\b/i],
  ['stars', /\bstars?\b(?!\s+map)\b/i],
  ['battery', /\bbattery\b/i],
  ['radio', /\bradio\b/i],
  ['hose', /\bhose\b/i],
  ['robot', /\brobot\b/i],
  ['basket', /\bbasket\b/i],
  ['carrot', /\bcarrot\b/i],
  ['book', /\bbook\b/i],
  ['map', /\bmap\b/i],
  ['key', /\bkey\b/i],
  ['sign', /\bsign\b/i],
  ['ball', /\b(ball|basketball|soccer ball)\b/i],
  ['door', /\bdoor|gate\b/i],
  ['chest', /\bchest\b/i],
  ['speaker', /\bspeaker\b/i],
  ['crown', /\bcrown\b/i],
  ['bridge', /\bbridge\b/i],
  ['egg', /\begg\b/i],
  ['rocket', /\brocket\b/i],
  ['pencil', /\bpencil\b/i],
  ['planet', /\bplanet\b/i],
]

function objectPhraseFromAction(label = '') {
  return cleanText(label)
    .replace(/^(?:find|fix|open|clean|build|carry|read|give|feed|wrap|count|share|help|make|reach|bring|return|protect|cross|shoot|score|look for)\s+(?:the|a|an|new|their|his|her|our)?\s*/i, '')
    .replace(/^(?:the|a|an)\s+/i, '')
}

function concreteObjectFromSentence(sentence = '') {
  const match = CONCRETE_OBJECT_PATTERNS.find(([, pattern]) => pattern.test(sentence))
  return match?.[0] || ''
}

function safeObjectLabel(label = '', sentence = '') {
  const clean = objectPhraseFromAction(label)
  const sentenceObject = concreteObjectFromSentence(sentence)
  const unsafe = !clean
    || /^\[object Object\]$/i.test(clean)
    || /^story[-\s]?object$/i.test(clean)
    || /^object[-\s]?prop$/i.test(clean)
    || clean === storyObjectPhrase
    || (sentenceObject && new RegExp(`^(?:book|tool|${storyObjectPhrase}|object|thing|sparkle)$`, 'i').test(clean))
    || clean.split(/\s+/).length > 4
    || /\b(is|are|was|were|be|being|wants?|needed|broken|missing|cannot|can't|then|at last|now)\b/i.test(clean)
    || /[.!?]/.test(clean)
  if (!unsafe) return clean
  return sentenceObject || SAFE_FALLBACK_OBJECTS.find((item) => new RegExp(`\\b${item}\\b`, 'i').test(sentence)) || ''
}

function actionFromSentence(actionFamily = 'help', sentence = '', beat = '') {
  const text = String(sentence || '').toLowerCase()
  if (/\bfly|flies|flying\b/.test(text) && /\bkite\b/.test(text)) return 'flyKite'
  if (/\bcount\b/.test(text) && /\bstars?\b(?!\s+map)\b/.test(text)) return 'count'
  if (/\bshare\b/.test(text) && /\btoy\b/.test(text)) return 'give'
  if (/\b(rescue rope|rope)\b/.test(text) && /\b(rescue|save)\b/.test(text)) return 'rescue'
  if (/\b(rescue rope|rope)\b/.test(text) && /\bpull|use\b/.test(text)) return 'pull'
  if (beat === 'endingFeeling' || /\bfeels? (happy|proud|glad|excited)\b/.test(text)) return 'celebrate'
  if (beat === 'hero' || beat === 'intro' || /\bthis is\b/.test(text)) return 'intro'
  if (beat === 'setting' || /\bis at\b|\bwalked into\b|\bwalked onto\b/.test(text)) return 'setting'
  if (/\btricky puzzle|cannot find the answer|unsolved|solve\b/.test(text)) return beat === 'problem' ? 'noticeProblem' : 'solve'
  if (/\blook for answers?|search for answers?|look for clues?\b/.test(text)) return 'search'
  if (beat === 'problem' || /\b(broken|missing|lost|stuck|spilled|blocked|cannot|can't|job cannot finish)\b/.test(text)) return 'noticeProblem'
  if (/\blook for|search\b/.test(text)) return 'search'
  if (/\bfind|found\b/.test(text)) return 'find'
  if (/\bfix|fixed|repair\b/.test(text)) return 'fix'
  if (/\bwrap|wrapping paper|gift wrap|wrapped\b/.test(text)) return 'wrap'
  if (beat === 'goal' || /\bwants? to\b/.test(text)) return 'goal'
  return actionFamily || 'help'
}

function backgroundKeyFromSetting({ setting = '', sentence = '', themeFamily = '', subThemeId = '', defaultStage = 'cityStreet' } = {}) {
  const text = `${setting} ${sentence} ${subThemeId} ${themeFamily}`.toLowerCase()
  if (/\bchristmas tree|decorated tree\b/.test(`${setting} ${sentence}`.toLowerCase())) return subThemeId === 'christmas' ? 'christmasMarket' : 'holidayMarket'
  if (/\bchristmas market\b/.test(text)) return 'christmasMarket'
  if (/\brescue trail|trail sign\b/.test(text)) return 'rescueTrail'
  if (/\brescue base|radio desk\b/.test(text)) return 'rescueBase'
  if (/\bambulance bay|ambulance shelf|ambulance\b/.test(text)) return 'ambulanceBay'
  if (/\bfirst aid station\b/.test(text)) return 'firstAidStation'
  if (/\bhospital room\b/.test(text)) return 'hospitalRoom'
  if (/\bholiday market|market\b/.test(text)) return 'holidayMarket'
  if (/\bdecorated hall|hall\b/.test(text) && /\bholiday|decorate|decorated\b/.test(text)) return 'holidayMarket'
  if (/\blantern garden|lantern\b/.test(text)) return 'lanternGarden'
  if (/\bcandy land|candyland\b/.test(text)) return 'candyLand'
  if (/\bwinter village\b/.test(text)) return 'winterVillage'
  if (/\bplayroom|toy room|toy\b/.test(text)) return 'playroom'
  if (/\bkite|fly a kite|flying kite\b/.test(text)) return 'cityPark'
  if (/\bastronomer|observatory|astronomy\b/.test(text)) return 'astronomyRoom'
  if (/\btricky puzzle|puzzle|answers?|clue\b/.test(text)) return 'puzzleRoom'
  if (/\bgift table|wrapping table|present table\b/.test(text)) return 'giftTableRoom'
  if (/\bbirthday room\b/.test(text)) return 'birthdayRoom'
  if (/\bdance floor\b/.test(text)) return 'danceFloor'
  if (/\bmusic stage\b/.test(text)) return 'musicStage'
  if (/\bnight\b/.test(text) || /\byard\b/.test(text)) return 'nightYard'
  if (/\bstar deck\b/.test(text) || /\bstars?\b/.test(text) && /\b(count|space|deck)\b/.test(text)) return 'starrySky'
  if (/\bspace station\b/.test(text)) return 'spaceStation'
  if (/\brobot factory\b/.test(text)) return 'robotFactory'
  if (/\bcastle courtyard\b/.test(text)) return 'castleCourtyard'
  if (/\btower room\b/.test(text)) return 'towerRoom'
  if (/\btreasure beach\b/.test(text)) return 'treasureBeach'
  if (/\bship deck\b/.test(text)) return 'shipDeck'
  if (/\bfire station\b/.test(text) || subThemeId === 'fireStation') return 'fireStation'
  if (/\bpolice station\b/.test(text) || subThemeId === 'police') return 'policeStation'
  if (/\bcity street\b/.test(text)) return 'cityStreet'
  if (/\bcommunity corner\b/.test(text)) return 'communityCorner'
  if (/\bpizza kitchen\b/.test(text) || subThemeId === 'pizza') return 'pizzaKitchen'
  if (/\bsnack table\b/.test(text) || subThemeId === 'snack') return 'snackTable'
  if (/\bschool room\b/.test(text) || /\bclassroom\b/.test(text)) return 'schoolRoom'
  if (/\blibrary\b/.test(text)) return 'library'
  if (/\beaster garden\b/.test(text) || subThemeId === 'easter') return 'easterGarden'
  if (/\bparty room\b/.test(text)) return 'partyRoom'
  if (/\bsports field\b/.test(text) || /\bfield\b/.test(text)) return 'sportsField'
  if (/\brope|rescue rope\b/.test(text)) return 'forestBridge'
  if (/\bsnow hill\b/.test(text)) return 'snowHill'
  if (/\bdesert oasis\b/.test(text)) return 'desertOasis'
  if (/\bforest path\b/.test(text)) return 'forestPath'
  return defaultStage
}

function backgroundKeyForScene({ storyScene = {}, resolved = {}, intent = {}, setting = '', stageInfo = {}, subThemeId = '' } = {}) {
  const directed = directBackgroundForScene({
    sentence: storyScene.sentence,
    beat: storyScene.beat,
    setting,
    themeId: storyScene.themeId || storyScene.storyPlan?.themeIdentity?.themeId,
    themeFamily: stageInfo.themeFamily || storyScene.themeFamily,
    subThemeId,
    storyPlan: storyScene.storyPlan,
    actionType: resolved.actionType || intent.actionType || storyScene.actionType,
    propKey: resolved.propKey || intent.objectKey,
    defaultStage: stageInfo.stage,
  })
  return directed || backgroundKeyFromSetting({
    setting,
    sentence: storyScene.sentence,
    themeFamily: stageInfo.themeFamily || storyScene.themeFamily,
    subThemeId,
    defaultStage: stageInfo.stage,
  })
}

function problemKindFromSentence(sentence = '') {
  const text = String(sentence || '').toLowerCase()
  if (/\bbroken|breaks|broke\b/.test(text)) return 'broken'
  if (/\btricky puzzle|unsolved|cannot find the answer\b/.test(text)) return 'unsolved'
  if (/\banswers?|answer\b/.test(text) && /\bmissing|lost|cannot find\b/.test(text)) return 'missingAnswer'
  if (/\bmissing|lost\b/.test(text)) return 'lost'
  if (/\bstuck|tangled\b/.test(text)) return 'stuck'
  if (/\bspilled|messy\b/.test(text)) return 'spilled'
  if (/\bblocked|closed|locked\b/.test(text)) return 'blocked'
  if (/\bdim|dark\b/.test(text)) return 'dim'
  if (/\bquiet|silent\b/.test(text)) return 'quiet'
  return null
}

function helperTypeFromLabel(label = '') {
  const text = String(label || '').toLowerCase()
  if (/\b(robot|bot)\b/.test(text)) return 'robot'
  if (/\b(teacher|coach|chef|captain|guard|officer|firefighter|doctor|ranger)\b/.test(text)) return 'helper'
  if (/\b(deer|penguin|bunny|puppy|dog|bird|dragon|camel|animal)\b/.test(text)) return 'animal'
  return 'friend'
}

function actionStateEnd(actionFamily, resultKind) {
  if (RESULT_TO_PROP_STATE[resultKind]) return RESULT_TO_PROP_STATE[resultKind]
  const byAction = {
    find: 'found',
    count: 'countedStars',
    noticeProblem: 'problem',
    search: 'found',
    fix: 'fixed',
    give: 'transferred',
    feed: 'empty',
    open: 'open',
    clean: 'clean',
    build: 'built',
    read: 'open',
    carry: 'placed',
    help: 'ready',
    rescue: 'safe',
    protect: 'safe',
    celebrate: 'ready',
    dance: 'active',
    score: 'scored',
    flyKite: 'flying',
    pull: 'free',
    push: 'clear',
    place: 'placed',
    wrap: 'wrapped',
    solve: 'solved',
    count: 'countedStars',
    intro: 'ready',
    setting: 'ready',
    goal: 'ready',
    lookUp: 'countedStars',
  }
  return byAction[actionFamily] || 'ready'
}

function emotionStartForBeat(beat = '', actionFamily = 'help') {
  if (beat === 'problem') return 'worried'
  if (['attempt', 'climaxAction'].includes(beat)) return 'focused'
  if (['search', 'find'].includes(actionFamily)) return 'curious'
  return 'curious'
}

function emotionEndForScene(scene = {}) {
  const expressionMap = {
    brave: 'proud',
    calm: 'relieved',
    caring: 'happy',
    creative: 'proud',
    excited: 'excited',
    glad: 'happy',
    happy: 'happy',
    kind: 'happy',
    proud: 'proud',
    safe: 'relieved',
  }
  if (scene.feeling) return expressionMap[scene.feeling] || 'happy'
  if (scene.beat === 'problem') return 'worried'
  if (scene.beat === 'endingFeeling') return 'proud'
  return 'happy'
}

function studentCostumeFromScene(scene = {}, stageInfo = {}) {
  const text = `${scene.sentence || ''} ${scene.studentRole || ''} ${scene.storyMemory?.studentRole || ''}`.toLowerCase()
  if (/\bastronomer|observatory|telescope|stars?\b/.test(text)) return 'astronomerCoat'
  if (/\bbaker|chef|pizza|recipe|spoon\b/.test(text)) return 'chefApron'
  if (/\bfirefighter|fire station|hose\b/.test(text)) return 'fireHelmet'
  if (/\bpolice|officer|traffic|crosswalk\b/.test(text)) return 'policeBadge'
  if (/\btreasure mapper|treasure map|explorer|compass\b/.test(text)) return 'explorerHat'
  if (/\bpirate|ship captain|captain\b/.test(text)) return 'pirateHat'
  if (/\bwizard\b/.test(text)) return 'wizardRobe'
  if (/\bcastle|crown|knight|guard\b/.test(text)) return 'castleCrown'
  if (/\bspace|astronaut|rocket\b/.test(text)) return 'spaceHelmet'
  if (/\brobot|future|tech\b/.test(text)) return 'robotTechVisor'
  if (/\bschool|teacher|reader|library\b/.test(text)) return 'schoolBackpack'
  if (/\bsport|coach|ball|score\b/.test(text)) return 'sportsJersey'
  if (/\beaster|bunny|egg\b/.test(text)) return 'easterBunnyBadge'
  if (/\bparty|birthday|celebration|toy\b/.test(text)) return 'partyHat'
  if (/\bsnow|winter\b/.test(text)) return 'snowCoat'
  if (/\bdesert|oasis\b/.test(text)) return 'desertSunHat'
  if (/\bforest|ranger|animal\b/.test(text)) return 'forestRanger'
  if (/\bmusic|song|drum|microphone\b/.test(text)) return 'musicJacket'
  if (/\bpuzzle|answers?|clue\b/.test(text)) return 'puzzleVest'
  return costumeKeyForRole(text, stageInfo.costume || 'explorerHat')
}

function scenePropFromStoryScene(scene = {}, firstFrame = {}, lastFrame = {}) {
  const intent = parseSceneIntent(scene)
  const resolved = extractSceneObjectFromSentence(scene.sentence, scene.storyMemory)
  const target = scene.targetObject || scene.prop || {}
  const targetEntity = normalizeSceneEntity(target)
  const targetLabel = targetEntity?.label || (typeof target === 'string' ? target : target?.label)
  const label = resolved.propLabel || safeObjectLabel(firstPresent(intent.objectLabel, targetLabel, scene.actionObject, scene.problemObject, scene.goalObject), scene.sentence)
  const problemKind = scene.problemState?.kind || resolved.problemState || intent.problemState || problemKindFromSentence(scene.sentence)
  const resultKind = scene.resultState?.kind
  const labelType = propTypeFromLabel(label)
  const safeTargetKey = label && targetEntity?.key && !/^story[-\s]?object$/i.test(targetEntity.key) && !(targetEntity.key === 'book' && !/\bbook|story|read\b/i.test(label))
  const type = labelType
    || resolved.propKey
    || intent.objectKey
    || (safeTargetKey ? targetEntity.key : '')
    || propKeyFromLabel(label)
  const actionFamily = actionFromSentence(resolved.actionType || scene.actionType || 'help', scene.sentence, scene.beat)
  const stateStart = resolved.propStateStart || (actionFamily === 'wrap'
    ? (/\bmissing|lost\b/i.test(scene.sentence) ? 'missing' : 'unwrapped')
    : PROBLEM_TO_PROP_STATE[problemKind] || firstFrame.propState || 'ready')
  return {
    type,
    label,
    stateStart: PROBLEM_TO_PROP_STATE[problemKind] || stateStart,
    stateEnd: resolved.propStateEnd || actionStateEnd(actionFamily, resultKind) || lastFrame.propState || 'ready',
    location: firstPresent(scene.setting, scene.storyMemory?.placeObject, 'stage'),
    objectClass: target?.objectClass || null,
    secondary: resolved.secondary ? {
      type: resolved.secondaryPropKey,
      label: resolved.secondaryPropLabel,
      stateStart: resolved.secondaryPropKey === 'wrappingPaper' ? 'held' : 'ready',
      stateEnd: resolved.secondaryPropKey === 'wrappingPaper' ? 'used' : 'ready',
    } : null,
  }
}

export function getVisibleCharactersForBeat(sceneScript = {}) {
  const beat = sceneScript.beat || 'story'
  const sentence = String(sceneScript.sentence || '').toLowerCase()
  const helperBeats = ['helper', 'attempt', 'climaxAction', 'solution', 'endingFeeling', 'story']
  const helperIntroduced = helperBeats.includes(beat)
    || /\b(came to help|helper came|came over to help|student and (?:the )?[a-z ]+ (?:look|fix|find|help|try|wrap|clean|build)|with the helper|student and helper)\b/.test(sentence)
  const companionNeeded = Boolean(sceneScript.companion)
    && (['goal', 'solution', 'endingFeeling'].includes(beat) || /\bneeded|felt|hungry|friend|animal|robot|bunny|deer|captain|officer\b/.test(sentence))
  return {
    student: true,
    helper: helperIntroduced,
    companion: companionNeeded,
    targetObject: Boolean(sceneScript.prop?.visible !== false && sceneScript.prop?.type),
  }
}

export function sceneScriptFromStoryScene(storyScene = {}, overrides = {}) {
  if (storyScene.sceneScript) {
    return {
      ...storyScene.sceneScript,
      ...overrides,
    }
  }
  const intent = parseSceneIntent(storyScene)
  const resolved = extractSceneObjectFromSentence(storyScene.sentence, storyScene.storyMemory)
  const actionFamily = actionFromSentence(resolved.actionType || intent.actionType || storyScene.actionType || storyScene.actionFamily || 'help', storyScene.sentence, storyScene.beat)
  const choreography = choreographyForAction(actionFamily)
  const firstFrame = choreography[0] || {}
  const lastFrame = choreography[choreography.length - 1] || firstFrame
  const subThemeId = firstPresent(storyScene.subThemeId, storyScene.storyMemory?.subThemeId, storyScene.theme?.id, storyScene.themeFamily)
  const stageInfo = stageForTheme(storyScene.themeFamily || 'community', subThemeId)
  const studentCostume = studentCostumeFromScene(storyScene, stageInfo)
  const setting = firstPresent(storyScene.setting, storyScene.storyMemory?.mainPlace, storyScene.storyMemory?.placeObject, '')
  const backgroundKey = backgroundKeyForScene({ storyScene, resolved, intent, setting, stageInfo, subThemeId })
  const helperLabel = firstPresent(storyScene.helper?.label, storyScene.helper?.role, storyScene.storyMemory?.helper, 'story helper')
  const helperCostume = costumeKeyForRole(`${helperLabel} ${storyScene.sentence || ''} ${storyScene.themeFamily || ''}`, 'schoolBackpack')
  const companionLabel = firstPresent(storyScene.companion?.label, storyScene.storyMemory?.caredAbout, '')
  const prop = scenePropFromStoryScene(storyScene, firstFrame, lastFrame)
  const targetEntity = prop.label ? normalizeSceneEntity({ label: prop.label, key: prop.type }, prop.label) : null
  const sceneId = [
    storyScene.mode || 'preview',
    storyScene.pageIndex ?? storyScene.activePage ?? 0,
    storyScene.beat || 'story',
    backgroundKey,
    prop.type || 'noProp',
    actionFamily,
    cleanText(storyScene.sentence).slice(0, 48).replace(/[^a-z0-9]+/gi, '-'),
  ].join('__')
  const script = createEmptySceneScript({
    sceneId,
    mode: storyScene.mode || 'preview',
    beat: storyScene.beat || 'story',
    sentence: cleanText(storyScene.sentence),
    themeFamily: stageInfo.themeFamily || storyScene.themeFamily || 'community',
    subThemeId: subThemeId || '',
    pageIndex: storyScene.pageIndex || storyScene.activePage || 0,
    setting,
    stage: backgroundKey,
    backgroundKey,
    studentName: firstPresent(storyScene.studentName, storyScene.storyMemory?.studentName, 'Student'),
    studentRole: firstPresent(storyScene.studentRole, storyScene.storyMemory?.studentRole, 'story helper'),
    studentCostume,
    student: {
      name: firstPresent(storyScene.studentName, storyScene.storyMemory?.studentName, 'Student'),
      role: firstPresent(storyScene.studentRole, storyScene.storyMemory?.studentRole, 'story helper'),
      costume: studentCostume,
      poseStart: firstFrame.studentPose || 'idle',
      poseEnd: lastFrame.studentPose || 'proud',
      emotionStart: emotionStartForBeat(storyScene.beat, actionFamily),
      emotionEnd: emotionEndForScene(storyScene),
    },
    helper: {
      label: helperLabel,
      role: helperLabel,
      type: storyScene.helper?.type || helperTypeFromLabel(helperLabel),
      costume: storyScene.helper?.costume || helperCostume,
      action: firstPresent(firstFrame.helperPose, storyScene.helper?.action, 'point'),
      emotionStart: firstFrame.helperPose === 'worried' ? 'worried' : 'neutral',
      emotionEnd: ['cheer', 'clap', 'happy'].includes(lastFrame.helperPose) ? 'happy' : 'relieved',
    },
    companion: companionLabel ? {
      label: companionLabel,
      type: storyScene.companion?.type || helperTypeFromLabel(companionLabel),
      emotionStart: firstFrame.companionPose || 'worried',
      emotionEnd: lastFrame.companionPose || 'happy',
    } : null,
    prop,
    secondaryProp: prop.secondary || null,
    targetObject: targetEntity,
    targetObjectLabel: prop.label || '',
    targetObjectKey: prop.type || '',
    targetObjectType: prop.type,
    propKey: prop.type,
    propLabel: prop.label || '',
    secondaryPropKey: prop.secondary?.type || resolved.secondaryPropKey || '',
    secondaryPropLabel: prop.secondary?.label || resolved.secondaryPropLabel || '',
    propStateStart: prop.stateStart,
    propStateEnd: prop.stateEnd,
    actionType: actionFamily,
    problemState: prop.stateStart,
    resultState: prop.stateEnd,
    feeling: storyScene.feeling || '',
    choreographyKey: `${actionFamily}MiniScene`,
    action: {
      family: actionFamily,
      choreography: `${actionFamily}MiniScene`,
      verb: firstPresent(storyScene.actionVerb, actionFamily),
    },
    emotion: {
      start: emotionStartForBeat(storyScene.beat, actionFamily),
      end: emotionEndForScene(storyScene),
    },
    camera: {
      sequence: [...new Set(choreography.map((frame) => frame.camera).filter(Boolean))],
    },
    timing: {
      durationMs: storyScene.mode === 'twoChoice' || storyScene.mode === 'eyeGaze' ? 4300 : 5400,
      frameCount: choreography.length,
    },
    framePlan: choreography,
    sourceScene: storyScene,
    validation: storyScene.validation || null,
    ...overrides,
  })
  const isSettingOnly = ['hero', 'setting', 'theme'].includes(script.beat)
    && !concreteObjectFromSentence(script.sentence)
    && !/\b(wants?|needed|broken|missing|find|fix|count|give|feed|open|clean)\b/i.test(script.sentence)
  if (isSettingOnly) {
    script.prop = { ...script.prop, visible: false, type: null, label: '', stateStart: 'ready', stateEnd: 'ready' }
    script.targetObject = null
    script.targetObjectLabel = ''
    script.targetObjectKey = ''
    script.targetObjectType = ''
    script.propKey = ''
    script.propLabel = ''
  }
  const isNoObjectIntroOrHelper = ['intro', 'helper'].includes(script.beat)
    && !concreteObjectFromSentence(script.sentence)
    && !/\b(telescope|stars?|wrapping paper|gift|sign|robot|battery|map|key|basket|ball|door|chest)\b/i.test(script.sentence)
  if (isNoObjectIntroOrHelper) {
    script.prop = { ...script.prop, visible: false, type: null, label: '', stateStart: 'ready', stateEnd: 'ready' }
    script.targetObject = null
    script.targetObjectLabel = ''
    script.targetObjectKey = ''
    script.targetObjectType = ''
    script.propKey = ''
    script.propLabel = ''
    script.propStateStart = 'ready'
    script.propStateEnd = 'ready'
  }
  script.visibleCharacters = getVisibleCharactersForBeat(script)
  script.cameraPlan = script.camera.sequence
  return script
}

export function buildSceneScript(input = {}) {
  if (input.sceneScript) return input.sceneScript
  return sceneScriptFromStoryScene(input.storyScene || {}, input.overrides || {})
}

import { normalizeStoryObjectEntity } from './objectNormalizer.js'
import { repairSeasonalBackground } from './seasonalVisualRules.js'
import { isActionPhrase, normalizeObjectPhrase } from './storyEntityNormalizer.js'
import { repairLocation } from './locationRules.js'

const phrase = (...parts) => parts.join(' ')
const storyTablePhrase = phrase('story', 'table')
const storyPlacePhrase = phrase('story', 'place')

function studentNameForPlan(storyPlan = {}) {
  return storyPlan.meta?.studentName || storyPlan.studentName || 'Student'
}

function normalizedForCompare(value = '') {
  return String(value || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
}

function stripArticle(value = '') {
  return String(value || '').replace(/^(?:the|a|an)\s+/i, '').trim()
}

function escapeRegExp(value = '') {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function replacementActionForState(state = '', actionType = '', objectLabel = 'story part') {
  const object = stripArticle(objectLabel || 'story part')
  const text = normalizedForCompare([state, actionType].join(' '))
  if (/\b(?:clean|messy|spilled|smudged|tidy)\b/.test(text)) return `clean the ${object}`
  if (/\b(?:bright|dark|dim|light|glow|lit)\b/.test(text)) return `tap the ${object}`
  if (/\b(?:flat|full|fill|bouncy)\b/.test(text)) return `fill the ${object}`
  if (/\b(?:open|closed|locked|clear)\b/.test(text)) return `open the ${object}`
  if (/\b(?:free|stuck|blocked|loose|floating)\b/.test(text)) return `free the ${object}`
  if (/\b(?:fallen|wobbly|steady|safe|stand)\b/.test(text)) return `stand the ${object} up`
  if (/\b(?:quiet|loud|sing|sound|music)\b/.test(text)) return `tap the ${object}`
  if (/\b(?:sort|confusing)\b/.test(text)) return `sort the ${object}`
  if (/\b(?:finish|unfinished)\b/.test(text)) return `finish the ${object}`
  if (/\b(?:fix|broken|bent|torn|working|repair)\b/.test(text)) return `fix the ${object}`
  return `tap the ${object}`
}

function replacementClimaxForState(studentName = 'Student', objectLabel = 'story part', state = 'ready', location = '') {
  const object = stripArticle(objectLabel || 'story part')
  const place = location ? ` at the ${stripArticle(location)}` : ''
  const text = normalizedForCompare(state)
  if (/\b(?:clean|tidy|neat)\b/.test(text)) return `At last, ${studentName} cleaned the ${object}${place}.`
  if (/\b(?:bright|lit|glow|glowed)\b/.test(text)) return `At last, ${studentName} lit the ${object}${place}.`
  if (/\b(?:full|filled|bouncy)\b/.test(text)) return `At last, ${studentName} filled the ${object}${place}.`
  if (/\b(?:open|clear)\b/.test(text)) return `At last, ${studentName} opened the ${object}${place}.`
  if (/\b(?:free|loose|moved)\b/.test(text)) return `At last, ${studentName} freed the ${object}${place}.`
  if (/\b(?:loud|sing|singing|sound|music)\b/.test(text)) return `At last, ${studentName} helped the ${object} make a clear sound${place}.`
  if (/\b(?:steady|stood|standing|safe)\b/.test(text)) return `At last, ${studentName} set the ${object} steady${place}.`
  if (/\b(?:fixed|working|worked)\b/.test(text)) return `At last, ${studentName} fixed the ${object}${place}.`
  if (/\b(?:sorted)\b/.test(text)) return `At last, ${studentName} sorted the ${object}${place}.`
  if (/\b(?:finished)\b/.test(text)) return `At last, ${studentName} finished the ${object}${place}.`
  return `At last, ${studentName} made the ${object} ready${place}.`
}

function solvedStateWord(state = '') {
  const text = normalizedForCompare(state)
  if (/\b(?:clean|tidy|neat)\b/.test(text)) return 'clean'
  if (/\b(?:bright|lit|glow|glowed)\b/.test(text)) return 'bright'
  if (/\b(?:full|filled|bouncy)\b/.test(text)) return 'full'
  if (/\b(?:open|clear)\b/.test(text)) return 'open'
  if (/\b(?:free|loose|moved)\b/.test(text)) return 'free'
  if (/\b(?:loud|sing|singing|sound|music)\b/.test(text)) return 'ready'
  if (/\b(?:steady|stood|standing|safe)\b/.test(text)) return 'steady'
  if (/\b(?:fixed|working|worked)\b/.test(text)) return 'fixed'
  if (/\b(?:sorted)\b/.test(text)) return 'sorted'
  if (/\b(?:finished)\b/.test(text)) return 'finished'
  return 'ready'
}

function replaceObjectText(value = '', fromLabel = '', toLabel = '') {
  const cleanFrom = stripArticle(fromLabel)
  const cleanTo = stripArticle(toLabel)
  if (!value || !cleanFrom || !cleanTo || normalizedForCompare(cleanFrom) === normalizedForCompare(cleanTo)) return value
  return String(value).replace(new RegExp(`\\b(?:the\\s+)?${escapeRegExp(cleanFrom)}\\b`, 'gi'), `the ${cleanTo}`)
}

function repairDependentObjectBeats(storyPlan = {}, originalEntity = {}, safeEntity = {}, location = '') {
  const originalLabel = stripArticle(originalEntity.objectLabel || originalEntity.objectKey || '')
  const safeLabel = stripArticle(safeEntity.objectLabel || safeEntity.objectKey || '')
  if (!safeLabel || normalizedForCompare(originalLabel) === normalizedForCompare(safeLabel)) return storyPlan
  const studentName = studentNameForPlan(storyPlan)
  const stateEnd = storyPlan.scene?.stateEnd || storyPlan.problem?.scene?.stateEnd || safeEntity.state || storyPlan.problem?.state || 'ready'
  const action = replacementActionForState(storyPlan.problem?.state || stateEnd, storyPlan.scene?.actionType, safeLabel)
  const replacedAttempt = replaceObjectText(storyPlan.attempt?.sentence || '', originalLabel, safeLabel)
  const attemptSentence = replacedAttempt && new RegExp(`\\b${escapeRegExp(safeLabel)}\\b`, 'i').test(replacedAttempt)
    ? replacedAttempt
    : `${studentName} ${action} while the ${stripArticle(storyPlan.helper?.label || 'helper')} helped.`
  const replacedClimax = replaceObjectText(storyPlan.climax?.sentence || '', originalLabel, safeLabel)
  const climaxSentence = replacedClimax && new RegExp(`\\b${escapeRegExp(safeLabel)}\\b`, 'i').test(replacedClimax)
    ? replacedClimax
    : replacementClimaxForState(studentName, safeLabel, stateEnd, location)
  const goalAction = storyPlan.goal?.actionLabel || storyPlan.goal?.action || 'finish the story'
  const solutionSentence = `The ${safeLabel} was ${solvedStateWord(stateEnd)}. Now ${studentName} could ${goalAction}.`
  return {
    ...storyPlan,
    attempt: {
      ...storyPlan.attempt,
      actionLabel: replaceObjectText(storyPlan.attempt?.actionLabel || storyPlan.attempt?.label || action, originalLabel, safeLabel),
      label: replaceObjectText(storyPlan.attempt?.label || storyPlan.attempt?.actionLabel || action, originalLabel, safeLabel),
      sentence: attemptSentence,
      targetObjectKey: safeEntity.objectKey,
      targetObjectLabel: safeLabel,
      location,
      locationLabel: location,
    },
    climax: {
      ...storyPlan.climax,
      sentence: climaxSentence,
      targetObjectKey: safeEntity.objectKey,
      targetObjectLabel: safeLabel,
      stateEnd,
      location,
      locationLabel: location,
    },
    solution: {
      ...storyPlan.solution,
      sentence: solutionSentence,
      goalCompleted: true,
    },
  }
}

function rewriteActionPhrasePlan(storyPlan = {}) {
  const text = [
    storyPlan.goal?.actionLabel,
    storyPlan.goal?.sentence,
    storyPlan.problem?.objectLabel,
    storyPlan.problem?.sentence,
  ].filter(Boolean).join(' ').toLowerCase()
  const studentName = studentNameForPlan(storyPlan)
  if (/\bmake the crosswalk safe\b/.test(text)) {
    const helperLabel = storyPlan.themeIdentity?.subThemeId === 'police' ? 'police officer' : 'crossing guard'
    const problemConfig = /\bcone|fallen\b/.test(text)
      ? {
        chainId: 'citySafetyConeFallen',
        objectKey: 'safetyCone',
        objectLabel: 'safety cone',
        state: 'fallen',
        location: 'street corner',
        locationLabel: 'street corner',
        sentence: 'The safety cone was tipped into a wobbly hat stack near the crosswalk.',
        stake: 'Student could not finish the safety job yet.',
        attempt: 'stood the cone up',
        climax: 'At last, the safety cone stood by the crosswalk.',
        solution: `The safety cone stood by the crosswalk. Now ${studentName} could make the crosswalk safe.`,
        backgroundKey: 'crosswalkCorner',
        propKey: 'safetyCone',
        stateStart: 'fallen',
        stateEnd: 'safe',
      }
      : /\blight|dark\b/.test(text)
        ? {
          chainId: 'cityTrafficLightDark',
          objectKey: 'trafficLight',
          objectLabel: 'traffic light',
          state: 'dark',
          location: 'traffic corner',
          locationLabel: 'traffic corner',
          sentence: 'The traffic light was dark at the street corner.',
          stake: 'People needed the traffic light before they could cross the street safely.',
          attempt: 'checked the traffic light',
          climax: 'At last, the traffic light turned on.',
          solution: `The traffic light was bright. Now ${studentName} could make the crosswalk safe.`,
          backgroundKey: 'crosswalkCorner',
          propKey: 'trafficLight',
          stateStart: 'dark',
          stateEnd: 'safe',
        }
        : {
          chainId: 'cityCrosswalkSignWobbly',
          objectKey: 'crosswalkSign',
          objectLabel: 'crosswalk sign',
          state: 'fallen',
          location: 'crosswalk',
          locationLabel: 'crosswalk',
          sentence: 'The crosswalk sign was tipped over like a sleepy rectangle by the crosswalk.',
          stake: 'People needed the crosswalk sign before they could cross safely.',
          attempt: 'stood the crosswalk sign up',
          climax: `At last, ${studentName} stood the crosswalk sign by the traffic corner.`,
          solution: `The crosswalk sign stood up. Now ${studentName} could make the crosswalk safe.`,
          backgroundKey: 'crosswalkCorner',
          propKey: 'crosswalkSign',
          stateStart: 'fallen',
          stateEnd: 'safe',
        }
    return {
      ...storyPlan,
      goal: {
        ...storyPlan.goal,
        actionKey: 'makeSafe',
        actionLabel: 'make the crosswalk safe',
        action: 'make the crosswalk safe',
        objectKey: 'crosswalk',
        objectLabel: 'crosswalk',
        sentence: `${studentName} wants to make the crosswalk safe.`,
      },
      problem: {
        ...storyPlan.problem,
        chainId: storyPlan.problem?.chainId || problemConfig.chainId,
        objectKey: problemConfig.objectKey,
        objectLabel: problemConfig.objectLabel,
        state: problemConfig.state,
        location: problemConfig.location,
        locationLabel: problemConfig.locationLabel,
        sentence: problemConfig.sentence,
        stake: problemConfig.stake,
        scene: { backgroundKey: problemConfig.backgroundKey, propKey: problemConfig.propKey, actionType: 'makeSafe', stateStart: problemConfig.stateStart, stateEnd: problemConfig.stateEnd },
      },
      helper: {
        ...storyPlan.helper,
        label: helperLabel,
        role: helperLabel,
        compatibleWithProblem: true,
      },
      attempt: {
        ...storyPlan.attempt,
        actionKey: problemConfig.stateStart === 'dark' ? 'light' : 'stand',
        actionLabel: problemConfig.attempt,
        label: problemConfig.attempt,
        sentence: `${studentName} ${problemConfig.attempt} while the ${helperLabel} helped.`,
        targetObjectKey: problemConfig.objectKey,
        targetObjectLabel: problemConfig.objectLabel,
        location: problemConfig.location,
        locationLabel: problemConfig.locationLabel,
      },
      climax: {
        ...storyPlan.climax,
        actionKey: problemConfig.stateStart === 'dark' ? 'light' : 'stand',
        sentence: problemConfig.climax,
        targetObjectKey: problemConfig.objectKey,
        targetObjectLabel: problemConfig.objectLabel,
        stateStart: problemConfig.stateStart,
        stateEnd: problemConfig.stateEnd,
        location: 'traffic corner',
        locationLabel: 'traffic corner',
      },
      solution: {
        ...storyPlan.solution,
        actionKey: 'makeSafe',
        sentence: problemConfig.solution,
        goalCompleted: true,
      },
      scene: {
        ...storyPlan.scene,
        backgroundKey: problemConfig.backgroundKey,
        propKey: problemConfig.propKey,
        propLabel: problemConfig.objectLabel,
        actionType: 'makeSafe',
        stateStart: problemConfig.stateStart,
        stateEnd: problemConfig.stateEnd,
      },
    }
  }
  if (
    /\bprotect the castle\b/.test(text)
    && storyPlan.themeIdentity?.themeFamily === 'castle'
    && !storyPlan.problem?.chainId
    && !storyPlan.meta?.chain?.generatedFromAdventurePack
    && !/-adventure-/.test(storyPlan.problem?.chainId || '')
  ) {
    const helperLabel = /guard|knight|wizard|scout/i.test(storyPlan.helper?.label || '') ? storyPlan.helper.label : 'castle guard'
    return {
      ...storyPlan,
      goal: {
        ...storyPlan.goal,
        actionKey: 'protect',
        actionLabel: 'protect the castle',
        action: 'protect the castle',
        objectKey: 'castle',
        objectLabel: 'castle',
        sentence: `${studentName} wants to protect the castle.`,
      },
      problem: {
        ...storyPlan.problem,
        chainId: storyPlan.problem?.chainId || 'protectCastleShieldMissing',
        objectKey: 'shield',
        objectLabel: 'shield',
        state: 'fallen',
        location: 'armory',
        locationLabel: 'armory',
        sentence: 'The shield got tipped over in the armory.',
        stake: 'The castle needed protection.',
        scene: { backgroundKey: 'castleArmory', propKey: 'shield', actionType: 'stand', stateStart: 'fallen', stateEnd: 'safe' },
      },
      helper: { ...storyPlan.helper, label: helperLabel, role: helperLabel, compatibleWithProblem: true },
      attempt: {
        ...storyPlan.attempt,
        actionKey: 'stand',
        actionLabel: 'stand the shield up',
        label: 'stand the shield up',
        sentence: `${studentName} stood the shield up while the ${helperLabel} helped.`,
        targetObjectKey: 'shield',
        targetObjectLabel: 'shield',
        location: 'armory',
        locationLabel: 'armory',
      },
      climax: {
        ...storyPlan.climax,
        actionKey: 'stand',
        sentence: `At last, ${studentName} stood the shield in the armory.`,
        targetObjectKey: 'shield',
        targetObjectLabel: 'shield',
        stateStart: 'fallen',
        stateEnd: 'safe',
        location: 'armory',
        locationLabel: 'armory',
      },
      solution: { ...storyPlan.solution, actionKey: 'protect', sentence: `The shield was steady. Now ${studentName} could protect the castle.`, goalCompleted: true },
      scene: { ...storyPlan.scene, backgroundKey: 'castleArmory', propKey: 'shield', propLabel: 'shield', actionType: 'stand', stateStart: 'fallen', stateEnd: 'safe' },
    }
  }
  return storyPlan
}

export function repairStoryPlan(storyPlan = {}) {
  const actionRepairedPlan = rewriteActionPhrasePlan(storyPlan)
  const normalizedObject = normalizeObjectPhrase(actionRepairedPlan.problem?.objectLabel || actionRepairedPlan.problem?.objectKey, {
    fallbackObjectKey: actionRepairedPlan.problem?.objectKey,
    fallbackObjectLabel: actionRepairedPlan.problem?.objectLabel,
  })
  const problemEntity = normalizeStoryObjectEntity(normalizedObject.objectLabel || actionRepairedPlan.problem?.objectLabel || actionRepairedPlan.problem?.objectKey, {
    objectKey: actionRepairedPlan.problem?.objectKey,
    objectLabel: actionRepairedPlan.problem?.objectLabel,
    state: actionRepairedPlan.problem?.state,
  })
  const chainObject = actionRepairedPlan.meta?.chain || {}
  const authoritativeProblemEntity = (chainObject.generatedFromOption || chainObject.generatedFromAdventurePack) && chainObject.problemObjectLabel
    ? {
      objectKey: chainObject.problemObject || actionRepairedPlan.problem?.objectKey,
      objectLabel: chainObject.problemObjectLabel,
      state: chainObject.problemState || actionRepairedPlan.problem?.state,
    }
    : null
  const fallbackProblemEntity = normalizeStoryObjectEntity(
    actionRepairedPlan.scene?.propLabel
      || actionRepairedPlan.problem?.scene?.propLabel
      || actionRepairedPlan.goal?.objectLabel
      || 'story drum',
    {
      objectKey: actionRepairedPlan.scene?.propKey || actionRepairedPlan.problem?.scene?.propKey || actionRepairedPlan.goal?.objectKey || 'storyDrum',
      state: problemEntity.state,
    },
  )
  const safeProblemEntity = authoritativeProblemEntity || (isActionPhrase(problemEntity.objectLabel)
    ? fallbackProblemEntity
    : problemEntity)
  const location = repairLocation(actionRepairedPlan.problem?.locationLabel || actionRepairedPlan.problem?.location, {
    themeIdentity: actionRepairedPlan.themeIdentity,
    problemObjectKey: safeProblemEntity.objectKey,
    problemState: actionRepairedPlan.problem?.state,
    goalObjectKey: actionRepairedPlan.goal?.objectKey,
  })
  const backgroundKey = repairSeasonalBackground(
    actionRepairedPlan.problem?.scene?.backgroundKey || actionRepairedPlan.setting?.backgroundKey,
    { themeIdentity: actionRepairedPlan.themeIdentity, sentence: actionRepairedPlan.problem?.sentence, storyPlan: actionRepairedPlan },
  )
  const problemSentence = String(actionRepairedPlan.problem?.sentence || '')
    .replace(/\bThe missing shield was missing and the job cannot finish yet\./i, 'The shield was missing from the armory.')
    .replace(/\bmissing shield was missing\b/i, 'shield was missing')
    .replace(/\bclue spot\b/gi, 'clue card near the map table')
    .replace(new RegExp(`\\bthe make the crosswalk safe was missing(?: from the ${storyTablePhrase})?\\b`, 'gi'), 'the crosswalk sign got tipped over by the crosswalk')
    .replace(new RegExp(`\\b${storyTablePhrase}\\b`, 'gi'), location)
    .replace(new RegExp(`\\b${storyPlacePhrase}\\b`, 'gi'), location)
    .replace(/\bThe (group|people|class|team) was missing from the [^.]+\./gi, 'The $1 waited near the rescue trail.')
  const repairedPlan = {
    ...actionRepairedPlan,
    problem: {
      ...actionRepairedPlan.problem,
      objectKey: safeProblemEntity.objectKey,
      objectLabel: safeProblemEntity.objectLabel,
      state: safeProblemEntity.state || actionRepairedPlan.problem?.state,
      location,
      locationLabel: location,
      sentence: problemSentence,
      scene: {
        ...actionRepairedPlan.problem?.scene,
        backgroundKey,
        propKey: safeProblemEntity.objectKey || actionRepairedPlan.problem?.scene?.propKey,
      },
    },
    scene: {
      ...actionRepairedPlan.scene,
      backgroundKey,
      propKey: safeProblemEntity.objectKey || actionRepairedPlan.scene?.propKey,
      propLabel: safeProblemEntity.objectLabel || actionRepairedPlan.scene?.propLabel,
    },
  }
  return repairDependentObjectBeats(repairedPlan, problemEntity, safeProblemEntity, location)
}

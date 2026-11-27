import { allProblemChains } from './problemChainRegistry.js'
import { themeRegistry } from './themeRegistry.js'
import { listGeneratedThemeAssetPacks } from '../assets/cartoon/generated/generatedThemeAssetRegistry.js'
import { listStorybookChainIntents, listStorybookChoreographyIntents } from '../animation/storybook/storybookChoreographyRegistry.js'

const RENDERABILITY_MODE = 'warn-and-repair'

const generatedThemePacks = new Set(listGeneratedThemeAssetPacks())
const registryThemeIds = new Set(themeRegistry.map((theme) => theme.themeId))
const chainIntentMap = listStorybookChainIntents()
const choreographyIntents = new Set(listStorybookChoreographyIntents())

const chainAssets = allProblemChains().reduce((memo, chain) => {
  if (chain.scene?.backgroundKey) memo.backgrounds.add(chain.scene.backgroundKey)
  if (chain.scene?.propKey) memo.props.add(chain.scene.propKey)
  if (chain.problemObject) memo.props.add(chain.problemObject)
  if (chain.scene?.actionType) memo.actions.add(chain.scene.actionType)
  for (const helper of chain.helpers || []) memo.helpers.add(helper.toLowerCase())
  for (const theme of chain.themes || []) memo.themes.add(theme)
  return memo
}, {
  themes: new Set(),
  helpers: new Set(),
  backgrounds: new Set(),
  props: new Set(),
  actions: new Set(),
})

export const renderableAssets = {
  themes: new Set([...registryThemeIds, ...generatedThemePacks, ...chainAssets.themes]),
  heroes: new Set(['student', 'fox', 'owl', 'deer', 'bunny', 'dog', 'bird', 'cat', 'robot', 'dragon', 'animal', 'humanRole']),
  helpers: new Set([
    ...chainAssets.helpers,
    'teacher',
    'coach',
    'paramedic',
    'police officer',
    'firefighter',
    'park ranger',
    'wise wizard',
    'chef',
    'rescue dog',
    'crossing guard',
    'story helper',
  ]),
  backgrounds: new Set([
    ...chainAssets.backgrounds,
    'main',
    'detail',
    'action',
    'celebration',
    'cityStreet',
    'crosswalkCorner',
    'castleGate',
    'castleArmory',
    'forestPath',
    'treehouse',
    'treehouseGarden',
    'magicForestGrove',
    'holidayMarket',
    'christmasMarket',
    'christmasTreeRoom',
    'rescueBase',
    'rescueTrail',
    'ambulanceBay',
    'basketballCourt',
    'villainControlRoom',
    'vaultDoorRoom',
    'easterGarden',
    'fireStation',
    'musicStage',
    'danceFloor',
    'toyStoreAisle',
    'playroom',
    'school',
    'library',
    'space',
    'ocean',
    'farm',
    'playground',
    'community',
  ]),
  props: new Set([
    ...chainAssets.props,
    'main',
    'problem',
    'resolved',
    'clueCard',
    'gift',
    'magicSeed',
    'oldLeaves',
    'mossyLog',
    'forestLantern',
    'shield',
    'castleGate',
    'basketball',
    'secretPlan',
    'vaultDoor',
    'group',
    'rescueRadio',
    'firstAidKit',
    'rescuePath',
    'egg',
    'crosswalkSign',
    'safetyCone',
    'trafficLight',
  ]),
  actions: new Set([
    ...chainAssets.actions,
    ...choreographyIntents,
    'intro',
    'setting',
    'goal',
    'noticeProblem',
    'search',
    'find',
    'fix',
    'clean',
    'open',
    'give',
    'feed',
    'protect',
    'makeSafe',
    'rescue',
    'build',
    'read',
    'count',
    'dance',
    'score',
    'pull',
    'push',
    'place',
    'wrap',
    'solve',
    'celebrate',
    'clear',
    'grow',
    'light',
    'restore',
  ]),
}

function hasGeneratedPackForPlan(storyPlan = {}) {
  const identity = storyPlan.themeIdentity || {}
  return [identity.themeId, identity.subThemeId, identity.themeFamily].filter(Boolean).some((key) => generatedThemePacks.has(key))
}

function nearestHero(hero = {}) {
  const actorKey = hero.actorKey || hero.entityType || 'student'
  if (renderableAssets.heroes.has(actorKey) || hero.renderMode === 'animal' || hero.entityType === 'animal') return hero
  if (/fox/i.test(hero.label || '')) return { ...hero, actorKey: 'fox', entityType: 'animal', renderMode: 'animal' }
  if (/dog/i.test(hero.label || '')) return { ...hero, actorKey: 'dog', entityType: 'animal', renderMode: 'animal' }
  if (/cat/i.test(hero.label || '')) return { ...hero, actorKey: 'cat', entityType: 'animal', renderMode: 'animal' }
  if (/robot/i.test(hero.label || '')) return { ...hero, actorKey: 'robot', entityType: 'robot', renderMode: 'robot' }
  return { ...hero, actorKey: 'student', renderMode: 'humanCostume' }
}

function nearestBackground(scene = {}, setting = {}) {
  const key = scene.backgroundKey || setting.backgroundKey
  if (key && renderableAssets.backgrounds.has(key)) return key
  if (/treehouse/i.test(setting.label || '')) return 'treehouse'
  if (/forest|magic/i.test(setting.label || '')) return 'magicForestGrove'
  if (/castle|armory/i.test(setting.label || '')) return 'castleGate'
  if (/crosswalk|street/i.test(setting.label || '')) return 'crosswalkCorner'
  if (/rescue|ambulance/i.test(setting.label || '')) return 'rescueBase'
  return key || 'cityStreet'
}

function nearestProp(plan = {}) {
  const key = plan.scene?.propKey || plan.problem?.objectKey
  if (key && renderableAssets.props.has(key)) return key
  if (/seed/i.test(plan.problem?.objectLabel || '')) return 'magicSeed'
  if (/gift|present/i.test(plan.problem?.objectLabel || '')) return 'gift'
  if (/sign/i.test(plan.problem?.objectLabel || '')) return 'crosswalkSign'
  if (/radio/i.test(plan.problem?.objectLabel || '')) return 'rescueRadio'
  if (/shield/i.test(plan.problem?.objectLabel || '')) return 'shield'
  return key || 'clueCard'
}

function chainHasCustomChoreography(storyPlan = {}) {
  const chainId = storyPlan.problem?.chainId || storyPlan.meta?.chain?.chainId
  return Boolean(chainId && chainIntentMap[chainId])
}

export function validateRenderability(storyPlan = {}, options = {}) {
  const mode = options.mode || RENDERABILITY_MODE
  const generatedPackAvailable = hasGeneratedPackForPlan(storyPlan)
  const repaired = generatedPackAvailable
    ? { ...storyPlan }
    : {
        ...storyPlan,
        hero: nearestHero(storyPlan.hero || {}),
        scene: {
          ...(storyPlan.scene || {}),
          backgroundKey: nearestBackground(storyPlan.scene || {}, storyPlan.setting || {}),
          propKey: nearestProp(storyPlan),
        },
      }
  const gaps = []

  if (!generatedPackAvailable) {
    if (storyPlan.hero?.actorKey && !renderableAssets.heroes.has(storyPlan.hero.actorKey)) {
      gaps.push({ type: 'hero', requested: storyPlan.hero.actorKey, repairedTo: repaired.hero.actorKey })
    }
    if (storyPlan.scene?.backgroundKey && !renderableAssets.backgrounds.has(storyPlan.scene.backgroundKey)) {
      gaps.push({ type: 'background', requested: storyPlan.scene.backgroundKey, repairedTo: repaired.scene.backgroundKey })
    }
    if (storyPlan.scene?.propKey && !renderableAssets.props.has(storyPlan.scene.propKey)) {
      gaps.push({ type: 'prop', requested: storyPlan.scene.propKey, repairedTo: repaired.scene.propKey })
    }
  }

  if (!chainHasCustomChoreography(storyPlan)) {
    gaps.push({
      type: 'choreography',
      requested: storyPlan.problem?.chainId || storyPlan.scene?.actionType || 'story',
      repairedTo: storyPlan.scene?.actionType || 'help',
      warningOnly: true,
    })
  }

  const hardGaps = gaps.filter((gap) => !gap.warningOnly)
  if (mode === 'strict' && hardGaps.length) return { ok: false, mode, repairedPlan: repaired, gaps }
  return { ok: true, mode, repairedPlan: repaired, gaps }
}

export function repairStoryPlanForRenderability(storyPlan = {}, options = {}) {
  return validateRenderability(storyPlan, options).repairedPlan
}

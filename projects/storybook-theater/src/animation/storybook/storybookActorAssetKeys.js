import { propAssetToken } from './storybookPropAssetKeys.js'

function clean(value = '') {
  return String(value || '').replace(/\s+/g, ' ').trim()
}

function pascalAssetToken(value = '') {
  const token = propAssetToken(value)
  return token ? token.charAt(0).toUpperCase() + token.slice(1) : ''
}

const poseAliases = {
  celebrate: ['Celebrate', 'Celebrating'],
  idle: ['Idle'],
  point: ['Point', 'Pointing'],
  surprised: ['Surprised', 'Reveal'],
  think: ['Think', 'Thinking'],
  walk: ['Walk', 'Walking'],
  work: ['Work', 'Helping'],
}

const sameIdentityFallbackPoseSuffixes = ['Idle', 'Walk', 'Point', 'Work', 'Think', 'Surprised', 'Celebrate']

function actorIdentityLabel(actor = {}) {
  return clean(actor.assetLabel || actor.role || actor.actorKey || actor.label || actor.name)
    .replace(/\btoy\s+maker\b/gi, 'toymaker')
}

export function storybookActorAssetBaseKey(actor = {}, kind = 'hero') {
  const prefix = kind === 'helper' ? 'helper' : 'hero'
  const token = pascalAssetToken(actorIdentityLabel(actor))
  return token ? `${prefix}${token}` : prefix
}

export function storybookActorPoseAssetKey(actor = {}, kind = 'hero', pose = 'idle') {
  const poseToken = pascalAssetToken(pose || 'idle')
  return `${storybookActorAssetBaseKey(actor, kind)}${poseToken || 'Idle'}`
}

export function storybookActorAssetCandidates(actor = {}, kind = 'hero', pose = 'idle', fallbackKey = '') {
  const baseKey = storybookActorAssetBaseKey(actor, kind)
  const aliases = poseAliases[pose] || [pascalAssetToken(pose || 'idle')]
  const exactPoseKeys = aliases.map((alias) => `${baseKey}${alias}`).filter(Boolean)
  const sameIdentityPoseKeys = sameIdentityFallbackPoseSuffixes.map((suffix) => `${baseKey}${suffix}`).filter(Boolean)
  return [...new Set([
    actor.assetKeys?.[pose],
    actor.poseAssetKeys?.[pose],
    ...exactPoseKeys,
    ...sameIdentityPoseKeys,
    fallbackKey,
  ].filter(Boolean))]
}

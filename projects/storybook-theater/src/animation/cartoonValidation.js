import { ACTION_FAMILIES, CARTOON_BEATS, FACE_EXPRESSIONS } from './cartoonSceneTypes.js'
import { backgroundForStage } from './backgrounds/backgroundRegistry.js'
import { PROP_REGISTRY } from './props/propRegistry.js'

const EMOJI_RE = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}]/u
const phrase = (...parts) => parts.join(' ')
const genericObjectPhrase = phrase('generic', 'object')
const storyObjectToken = ['story', 'Object'].join('')
const objectPropToken = ['object', 'Prop'].join('')
const genericObjectToken = ['generic', 'Object'].join('')

export function validateCartoonSceneScript(sceneScript = {}) {
  const errors = []
  const fail = (type, message) => errors.push({ type, message })

  if (!sceneScript.student?.name) fail('missing-student', 'Scene has no student actor.')
  if (!ACTION_FAMILIES.includes(sceneScript.action?.family)) fail('missing-action-family', `Invalid action family: ${sceneScript.action?.family}`)
  if (!CARTOON_BEATS.includes(sceneScript.beat) && sceneScript.beat !== 'story') fail('unknown-beat', `Unknown beat: ${sceneScript.beat}`)
  if (!backgroundForStage(sceneScript.stage)) fail('missing-background', `No background for stage ${sceneScript.stage}`)
  if (!sceneScript.backgroundKey) fail('missing-background-key', 'Scene has no backgroundKey.')
  if (!sceneScript.actionType) fail('missing-action-type', 'Scene has no actionType.')
  if (!sceneScript.choreographyKey) fail('missing-choreography-key', 'Scene has no choreographyKey.')
  if (!sceneScript.student?.costume) fail('missing-costume', 'Student has no costume.')
  if (sceneScript.visibleCharacters?.helper && !sceneScript.helper?.action) fail('missing-helper-reaction', 'Helper has no reaction/action.')
  if (sceneScript.visibleCharacters?.helper && !['helper', 'attempt', 'climaxAction', 'solution', 'endingFeeling', 'story'].includes(sceneScript.beat)) {
    fail('helper-too-early', `Helper appears too early on beat ${sceneScript.beat}.`)
  }
  if ([storyObjectToken, objectPropToken, genericObjectToken, 'unknownObject', 'unknown', 'sparkle'].includes(sceneScript.propKey) || [storyObjectToken, objectPropToken, genericObjectToken, 'unknownObject', 'unknown', 'sparkle'].includes(sceneScript.prop?.type)) fail('generic-story-object', `Scene uses generic prop ${sceneScript.propKey || sceneScript.prop?.type}.`)
  const targetLabel = sceneScript.targetObjectLabel || sceneScript.targetObject?.label || sceneScript.targetObject || sceneScript.prop?.label || ''
  if (new RegExp(`^(?:${phrase('story', 'object')}|object prop|objectprop|${genericObjectPhrase}|unknown object|sparkle|\\[object Object\\])$`, 'i').test(targetLabel)) fail('generic-target-object', 'Scene target object is generic.')
  if (sceneScript.prop?.type && !PROP_REGISTRY[sceneScript.prop.type]) fail('missing-prop-asset', `No prop registry entry for ${sceneScript.prop.type}`)
  if (sceneScript.action?.family === 'fix' && sceneScript.prop?.stateStart === sceneScript.prop?.stateEnd) fail('fix-no-state-change', 'Fix scene does not change prop state.')
  if (sceneScript.action?.family === 'find' && !['found', 'held', 'open'].includes(sceneScript.prop?.stateEnd)) fail('find-no-reveal', 'Find scene does not reveal the prop.')
  if (sceneScript.action?.family === 'count' && sceneScript.prop?.type !== 'stars') fail('count-no-stars', 'Count scene does not show stars.')
  if (sceneScript.action?.family === 'flyKite' && sceneScript.prop?.type !== 'kite') fail('fly-kite-no-kite', 'Fly kite scene does not show a kite.')
  if (/night/i.test(`${sceneScript.setting} ${sceneScript.sentence}`) && !['nightYard', 'starrySky', 'astronomyRoom'].includes(sceneScript.backgroundKey)) fail('night-not-night-background', 'Night setting does not use a night background.')
  if (/space/i.test(`${sceneScript.themeFamily} ${sceneScript.subThemeId}`) && sceneScript.backgroundKey === 'forestPath') fail('space-forest-background', 'Space story uses forest background.')
  if (sceneScript.subThemeId === 'fireStation' && sceneScript.backgroundKey !== 'fireStation') fail('firestation-generic-background', 'Fire station does not use fire station background.')
  if (sceneScript.subThemeId === 'police' && sceneScript.backgroundKey !== 'policeStation') fail('police-background-mismatch', 'Police station does not use police station background.')
  if (/broken/i.test(sceneScript.sentence || '') && sceneScript.prop?.stateStart !== 'broken') fail('broken-not-broken-state', 'Broken sentence does not show broken prop state.')
  if (['give', 'feed'].includes(sceneScript.action?.family) && !['transferred', 'received', 'empty', 'held', 'shared', 'given'].includes(sceneScript.prop?.stateEnd)) fail('transfer-missing', 'Give/feed scene does not transfer the prop.')
  if (EMOJI_RE.test(`${sceneScript.stage} ${sceneScript.student?.costume} ${sceneScript.prop?.type}`)) fail('emoji-main-art', 'Scene script uses emoji as main art identifier.')
  if (!FACE_EXPRESSIONS.includes(sceneScript.student?.emotionEnd)) fail('unknown-expression', `Unknown student expression ${sceneScript.student?.emotionEnd}`)

  return { ok: errors.length === 0, errors }
}

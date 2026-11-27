import React, { useEffect, useState } from 'react'
import StorybookEffects from './storybookEffects.jsx'
import { loadThemeAssets } from '../../assets/cartoon/loadThemeAssets.js'
import { REVIEW_ARTWORK_OMITTED } from '../../assets/cartoon/generated/generatedThemeAssetRegistry.js'
import { settingBackgroundAssetKey } from '../../storyEngine/settingBackgroundKey.js'
import { storybookActorAssetCandidates } from './storybookActorAssetKeys.js'
import { storybookPropAssetCandidates } from './storybookPropAssetKeys.js'
import './storybookScene.css'

const completionPhases = new Set(['spark', 'heart', 'resolved', 'reveal', 'celebrate', 'bow'])
const actionPhases = new Set([
  'search',
  'reach',
  'pull',
  'push',
  'work',
  'repair',
  'wipe',
  'carry',
  'focus',
  'change',
  'free',
  'place',
  'score',
  'dance',
  'safe',
  'answer',
  'think',
])

function settingScenePlateKeyFor(scenePlan = {}) {
  return settingBackgroundAssetKey(scenePlan.settingLabel || scenePlan.storyPlan?.setting?.label || '')
}

function settingScenePlateLoader(pack = {}, settingPlateKey = '') {
  if (settingPlateKey && pack.scenePlates?.[settingPlateKey]) return pack.scenePlates[settingPlateKey]
  return null
}

function phaseNameFor(phase = '') {
  return typeof phase === 'object' ? phase.phase : phase
}

function propAssetKeyFor({ beat = '', phase = '', state = '' }) {
  const phasePropAsset = typeof phase === 'object' ? phase.propAsset : ''
  if (phasePropAsset && !['problem', 'resolved'].includes(phasePropAsset)) return phasePropAsset
  const phaseName = typeof phase === 'object' ? phase.phase : phase
  if (beat === 'problem' || ['missing', 'hidden', 'broken', 'dirty', 'problem', 'stuck', 'blocked', 'danger', 'lost', 'dry', 'dim', 'dark', 'fallen', 'flat', 'locked', 'confusing'].includes(state)) return 'main'
  if (beat === 'solution' || beat === 'endingFeeling' || completionPhases.has(phaseName)) return 'main'
  return 'main'
}

async function loadFirstUrl(loaders = {}, keys = []) {
  for (const key of keys) {
    const loader = loaders?.[key]
    const url = await loadUrl(loader)
    if (url) return url
  }
  return null
}

async function loadUrl(loader) {
  if (!loader) return null
  const module = await loader()
  return module?.default || module
}

function useGeneratedSceneAssets(scenePlan = {}, frame = {}) {
  const [assets, setAssets] = useState({ status: 'loading' })
  const phase = frame?.phase || 'open'

  useEffect(() => {
    let active = true
    async function load() {
      setAssets({ status: 'loading' })
      const pack = await loadThemeAssets({
        themeId: scenePlan.themeId,
        themeFamily: scenePlan.themeFamily,
        subThemeId: scenePlan.subThemeId,
      })
      if (!active || !pack?.generated) {
        if (active) setAssets({ status: 'missing-pack', missing: ['generated-theme-pack'] })
        return
      }

      const settingPlateKey = settingScenePlateKeyFor(scenePlan)
      const heroPose = actorPoseFor(frame, 'hero')
      const helperPose = actorPoseFor(frame, 'helper')
      const heroKeys = storybookActorAssetCandidates(scenePlan.student, 'hero', heroPose, '')
      const helperKeys = storybookActorAssetCandidates(scenePlan.helper, 'helper', helperPose, '')
      const propStateKey = propAssetKeyFor({ beat: scenePlan.beat, phase: frame, state: scenePlan.prop?.state })
      const propKeys = storybookPropAssetCandidates(scenePlan.prop, propStateKey)
      const effectKey = frame?.effectAsset || (completionPhases.has(phase) ? 'success' : null)
      const [background, exactHero, exactHelper, prop, successEffect] = await Promise.all([
        loadUrl(settingScenePlateLoader(pack, settingPlateKey)),
        loadFirstUrl(pack.characters, heroKeys),
        loadFirstUrl(pack.characters, helperKeys),
        loadFirstUrl(pack.props, propKeys),
        effectKey ? loadUrl(pack.effects?.[effectKey] || pack.effects?.success) : Promise.resolve(null),
      ])
      if (!active) return
      const missing = []
      if (!background) missing.push(`background:${settingPlateKey || 'setting'}`)
      if (!exactHero) missing.push(`hero:${heroKeys[0] || 'student'}`)
      if (scenePlan.helper?.visible && !exactHelper) missing.push(`helper:${helperKeys[0] || 'helper'}`)
      if (scenePlan.prop?.visible && !prop) missing.push('prop')
      setAssets({ status: 'ready', background, hero: exactHero, helper: exactHelper, prop, successEffect, missing })
    }
    load().catch(() => {
      if (active) setAssets({ status: 'error', missing: ['generated-assets'] })
    })
    return () => {
      active = false
    }
  }, [
    frame,
    phase,
    scenePlan,
  ])

  return assets
}

function actorPoseFor(frame = {}, kind = 'hero') {
  const phaseName = phaseNameFor(frame?.phase || 'open')
  const gesture = frame?.riveInputs?.gesture || ''
  const layerActions = Array.isArray(frame?.spriteMotion?.layerActions) ? frame.spriteMotion.layerActions : []
  const layerMotion = layerActions.find((action) => action.layer === (kind === 'helper' ? 'helper' : 'hero'))?.motion || ''
  const cue = `${phaseName} ${gesture} ${layerMotion}`.toLowerCase()
  if (completionPhases.has(phaseName) || /celebrate|clap|heart|spark|payoff|storypose|bow/.test(cue)) return 'celebrate'
  if (/walk|arrive|enter|follow|search|lookaround/.test(cue)) return 'walk'
  if (/point|reach|place|show|present|find|check|unlock/.test(cue)) return 'point'
  if (/push|pull|work|repair|fix|clean|clear|free|wipe|pump|stand/.test(cue)) return 'work'
  if (/think|inspect|notice|plan|scan|look|worry|concern/.test(cue)) return 'think'
  if (/surpris|reveal|appear/.test(cue)) return 'surprised'
  return 'idle'
}

function actorStageStyle(kind = 'hero', frame = {}, scenePlan = {}, compact = false) {
  const phaseName = phaseNameFor(frame?.phase || 'open')
  const camera = frame?.camera || 'wide'
  const beat = scenePlan?.beat || ''
  const actionCue = `${phaseName} ${frame?.riveInputs?.gesture || ''}`.toLowerCase()
  const isHero = kind === 'hero'
  const preferredWidth = compact ? (isHero ? 94 : 90) : (isHero ? 154 : 148)
  const minWidth = compact ? (isHero ? 72 : 70) : (isHero ? 96 : 92)
  const fluidWidth = compact ? (isHero ? '19vw' : '18vw') : (isHero ? '22vw' : '21vw')
  const width = `clamp(${minWidth}px, ${fluidWidth}, ${preferredWidth}px)`
  const gutter = compact ? 14 : 24
  let left = isHero ? 8 : 73
  let bottom = compact ? 20 : 28

  if (isHero) {
    if (camera === 'propFocus') left = 25
    else if (camera === 'medium') left = 22
    else if (camera === 'reaction') left = 18
    else if (camera === 'payoff') left = 28
    else if (actionPhases.has(phaseName)) left = 26
    else if (completionPhases.has(phaseName) || beat === 'endingFeeling') left = 28
    else if (/arrive|walk|enter/.test(actionCue)) left = 14
  } else {
    if (beat === 'helper') left = 64
    else if (camera === 'propFocus') left = 66
    else if (camera === 'medium') left = 68
    else if (camera === 'payoff' || beat === 'endingFeeling') left = 63
    else if (actionPhases.has(phaseName) || completionPhases.has(phaseName)) left = 65
  }

  if (/jump|celebrate|spark|heart|bow/.test(actionCue) || completionPhases.has(phaseName)) {
    bottom += compact ? 4 : 8
  }

  return {
    position: 'absolute',
    '--storybook-actor-width': width,
    '--storybook-actor-left': `${left}%`,
    '--storybook-actor-gutter': `${gutter}px`,
    left: 'clamp(var(--storybook-actor-gutter), var(--storybook-actor-left), calc(100% - var(--storybook-actor-width) - var(--storybook-actor-gutter)))',
    bottom,
    width: 'var(--storybook-actor-width)',
    maxWidth: 'calc(100% - var(--storybook-actor-gutter) - var(--storybook-actor-gutter))',
    zIndex: 6,
  }
}

function propStageStyle(frame = {}, compact = false) {
  const camera = frame?.camera || 'wide'
  const phaseName = phaseNameFor(frame?.phase || 'open')
  const left = camera === 'propFocus' ? 46 : camera === 'payoff' ? 49 : 42
  const width = compact ? 'clamp(62px, 17vw, 88px)' : 'clamp(86px, 19vw, 142px)'
  const gutter = compact ? 12 : 20
  return {
    position: 'absolute',
    '--storybook-prop-width': width,
    '--storybook-prop-left': `${left}%`,
    '--storybook-prop-gutter': `${gutter}px`,
    left: 'clamp(var(--storybook-prop-gutter), var(--storybook-prop-left), calc(100% - var(--storybook-prop-width) - var(--storybook-prop-gutter)))',
    bottom: compact ? 24 : completionPhases.has(phaseName) ? 40 : 34,
    width: 'var(--storybook-prop-width)',
    maxWidth: 'calc(100% - var(--storybook-prop-gutter) - var(--storybook-prop-gutter))',
    zIndex: 5,
  }
}

function motionForPhase(phase = '') {
  if (completionPhases.has(phase)) return 'translateY(-5px) scale(1.04)'
  if (actionPhases.has(phase)) return 'translateY(-2px) rotate(-2deg)'
  if (['notice', 'worry', 'inspect'].includes(phase)) return 'rotate(2deg)'
  return undefined
}

function shouldUseGeneratedHelperAsset(helper = {}, scenePlan = {}) {
  if (helper.assetBaseKey || helper.assetLabel) return true
  if (scenePlan.storyPlan?.spriteRigPack?.helper) return true
  const label = `${helper.label || ''} ${helper.role || ''}`.toLowerCase()
  return /\bteacher|librarian|reader\b/.test(label)
}

function ImageActor({ src, actor = {}, kind = 'student', mirror = false, pose = 'idle' }) {
  if (!src) return null
  return (
    <div
      className={`storybook-avatar storybook-avatar--${pose}`}
      data-avatar-kind={kind}
      data-avatar-pose={pose}
      style={{
        display: 'grid',
        justifyItems: 'center',
        gap: 2,
        transform: mirror ? 'scaleX(-1)' : undefined,
        padding: 6,
        borderRadius: 18,
        background: 'radial-gradient(ellipse at center, rgba(255,255,255,0.92) 0%, rgba(255,255,255,0.58) 44%, rgba(255,255,255,0) 72%)',
      }}
    >
      <img
        className="storybook-avatar__sprite"
        src={src}
        alt=""
        draggable="false"
        style={{
          width: '100%',
          aspectRatio: '1 / 1',
          objectFit: 'contain',
          filter: 'saturate(1.14) contrast(1.08) drop-shadow(0 0 3px rgba(255,255,255,0.96)) drop-shadow(0 12px 10px rgba(32, 49, 75, 0.34))',
          transition: 'filter 220ms ease',
        }}
      />
      <span style={{ maxWidth: 128, padding: '3px 7px', border: '2px solid #20314b', borderRadius: 999, background: 'rgba(255,255,255,0.92)', fontSize: 11, fontWeight: 800, lineHeight: 1.05, textAlign: 'center', transform: mirror ? 'scaleX(-1)' : undefined }}>
        {actor.label || actor.name || actor.role || kind}
      </span>
    </div>
  )
}

function ImageProp({ src, prop = {}, phase = 'open' }) {
  if (!src || !prop.visible) return null
  return (
    <div
      style={{
        display: 'grid',
        justifyItems: 'center',
        gap: 2,
        transform: motionForPhase(phase),
        padding: 6,
        borderRadius: 18,
        background: 'radial-gradient(ellipse at center, rgba(255,255,255,0.9) 0%, rgba(255,255,255,0.56) 46%, rgba(255,255,255,0) 72%)',
      }}
    >
      <img
        src={src}
        alt=""
        draggable="false"
        style={{
          width: '100%',
          aspectRatio: '1 / 1',
          objectFit: 'contain',
          filter: 'saturate(1.16) contrast(1.1) drop-shadow(0 0 3px rgba(255,255,255,0.96)) drop-shadow(0 12px 10px rgba(32, 49, 75, 0.36))',
          transition: 'transform 220ms ease',
        }}
      />
      <span style={{ maxWidth: 128, padding: '3px 7px', border: '2px solid #20314b', borderRadius: 999, background: 'rgba(255,255,255,0.92)', fontSize: 11, fontWeight: 800, lineHeight: 1.05, textAlign: 'center' }}>
        {prop.label || prop.key}
      </span>
    </div>
  )
}

export default function StorybookScene({ scenePlan, frame, compact = false, fitToFrame = false }) {
  const phase = frame?.phase || 'open'
  const generatedAssets = useGeneratedSceneAssets(scenePlan, frame)
  const heroPose = actorPoseFor(frame, 'hero')
  const helperPose = actorPoseFor(frame, 'helper')
  const settingPlateKey = settingScenePlateKeyFor(scenePlan)
  const missingAssets = generatedAssets?.missing || []
  if (REVIEW_ARTWORK_OMITTED) {
    return (
      <section
        aria-label="Text-only story scene"
        data-storybook-scene-id={scenePlan.sceneId}
        data-storybook-beat={scenePlan.beat}
        data-storybook-generated-assets="false"
        data-storybook-generated-status="omitted-for-review"
        style={{ minHeight: compact ? 210 : 280, height: fitToFrame ? '100%' : undefined, display: 'grid', alignContent: 'center', gap: 16, padding: 24, textAlign: 'center', background: '#f4f7fb', color: '#20314b', overflowWrap: 'anywhere' }}
      >
        <strong>Text-only story scene</strong>
        <p>{scenePlan.sentence || 'The selected story page will appear here.'}</p>
        <small>Original artwork is not included in this review.</small>
      </section>
    )
  }
  return (
    <div
      style={{
        position: 'relative',
        minHeight: fitToFrame ? 0 : compact ? 210 : 360,
        height: fitToFrame ? '100%' : undefined,
        overflow: 'hidden',
        background: '#cbe7ff',
      }}
      data-storybook-scene-id={scenePlan.sceneId}
      data-storybook-beat={scenePlan.beat}
      data-storybook-background={scenePlan.backgroundKey}
      data-storybook-prop={scenePlan.prop?.key || ''}
      data-storybook-action={scenePlan.actionKey}
      data-storybook-setting-plate={settingPlateKey}
      data-storybook-hero-pose={heroPose}
      data-storybook-helper-pose={helperPose}
      data-storybook-generated-assets={generatedAssets?.status === 'ready' && generatedAssets?.background ? 'true' : 'false'}
      data-storybook-generated-status={generatedAssets?.status || 'loading'}
      data-storybook-missing-assets={missingAssets.join(',')}
    >
      {generatedAssets?.background && (
        <img
          src={generatedAssets.background}
          alt=""
          draggable="false"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            zIndex: 1,
          }}
        />
      )}
      {generatedAssets?.hero && (
        <div
          className="storybook-scene__actor-stage storybook-scene__actor-stage--hero"
          style={actorStageStyle('hero', frame, scenePlan, compact)}
          data-avatar-stage="hero"
          data-avatar-pose={heroPose}
          data-avatar-bounds="stage-clamped"
          data-generated-sprite="hero"
        >
          <ImageActor src={generatedAssets.hero} actor={scenePlan.student} pose={heroPose} kind="student" />
        </div>
      )}
      {scenePlan.prop?.visible && generatedAssets?.prop && (
          <div className="storybook-scene__prop-stage" style={propStageStyle(frame, compact)}>
            <ImageProp src={generatedAssets.prop} prop={scenePlan.prop} phase={phase} />
          </div>
      )}
      {scenePlan.helper?.visible && generatedAssets?.helper && shouldUseGeneratedHelperAsset(scenePlan.helper, scenePlan) && (
          <div
            className="storybook-scene__actor-stage storybook-scene__actor-stage--helper"
            style={actorStageStyle('helper', frame, scenePlan, compact)}
            data-avatar-stage="helper"
            data-avatar-pose={helperPose}
            data-avatar-bounds="stage-clamped"
            data-generated-sprite="helper"
          >
            <ImageActor src={generatedAssets.helper} actor={scenePlan.helper} pose={helperPose} kind="helper" mirror />
          </div>
      )}
      {generatedAssets?.successEffect && (
        <img
          src={generatedAssets.successEffect}
          alt=""
          draggable="false"
          style={{
            position: 'absolute',
            right: compact ? 16 : 28,
            top: compact ? 12 : 22,
            width: compact ? 70 : 118,
            height: compact ? 70 : 118,
            objectFit: 'contain',
            zIndex: 7,
            filter: 'drop-shadow(0 8px 8px rgba(32, 49, 75, 0.16))',
          }}
        />
      )}
      <StorybookEffects phase={phase} actionKey={scenePlan.actionKey} frame={frame} />
    </div>
  )
}

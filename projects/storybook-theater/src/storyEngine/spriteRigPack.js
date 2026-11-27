function clean(value = '') {
  return String(value || '').replace(/\s+/g, ' ').trim()
}

function slugify(value = '') {
  return clean(value).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}

export function buildSpriteRigPack(identity = {}, actors = {}) {
  const themeId = identity.themeId || identity.subThemeId || identity.themeFamily || 'story'
  const heroId = actors.heroActorKey || 'student'
  const helperId = slugify(actors.helperLabel || 'story-guide')
  const propId = actors.propKey || 'storyProp'
  return {
    id: `${themeId}-sprite-rig`,
    themeId,
    characterConsistencyKey: `${themeId}:${heroId}:${helperId}`,
    hero: {
      id: heroId,
      label: actors.studentName || 'Student',
      assetKeys: {
        idle: 'hero',
        thinking: 'hero',
        helping: 'heroAction',
        moving: 'heroAction',
        problem: 'heroAction',
        solution: 'heroCelebrate',
        celebrating: 'heroCelebrate',
      },
      anchor: { x: 0.5, y: 0.92 },
      scale: 1,
    },
    helper: {
      id: helperId,
      label: actors.helperLabel || 'classroom teacher',
      assetKeys: {
        idle: 'helper',
        pointing: 'helper',
        helping: 'helperAction',
        moving: 'helperAction',
        problem: 'helperAction',
        solution: 'helperAction',
        celebrating: 'helperAction',
      },
      anchor: { x: 0.5, y: 0.92 },
      scale: 1,
    },
    prop: {
      id: propId,
      label: actors.propLabel || propId,
      assetKeys: {
        normal: 'main',
        problem: 'problem',
        active: 'problem',
        solved: 'resolved',
        resolved: 'resolved',
      },
      anchor: { x: 0.5, y: 0.95 },
      scale: 1,
    },
    layerOrder: ['background', 'prop', 'hero', 'helper', 'effect'],
    animationStates: ['idle', 'thinking', 'helping', 'moving', 'problem', 'solution', 'celebrating'],
  }
}

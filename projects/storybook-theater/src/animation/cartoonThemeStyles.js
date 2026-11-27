const BASE_THEMES = {
  forest: { sky: '#bde7ff', ground: '#68b26b', midground: '#3f8b57', accent: '#f5d96b' },
  castle: { sky: '#d6d4ff', ground: '#9a8cc9', midground: '#6f65a8', accent: '#ffd966' },
  space: { sky: '#1d2355', ground: '#6b6f95', midground: '#353a72', accent: '#8ff3ff' },
  party: { sky: '#ffdcf2', ground: '#8ed1ff', midground: '#f59bd4', accent: '#ffd24d' },
  sports: { sky: '#bfe8ff', ground: '#4fb06a', midground: '#358a53', accent: '#ffffff' },
  food: { sky: '#ffe2b8', ground: '#d9924d', midground: '#f5be74', accent: '#cf4f3d' },
  snow: { sky: '#dff7ff', ground: '#ecfbff', midground: '#a9d9ea', accent: '#6eb6ff' },
  pirate: { sky: '#a6e6ff', ground: '#e4c177', midground: '#217c96', accent: '#d33b2f' },
  school: { sky: '#d6efff', ground: '#e8d18a', midground: '#8dbd77', accent: '#4d78d9' },
  animal: { sky: '#c9f3c1', ground: '#90c86d', midground: '#5f9b4d', accent: '#f6d46b' },
  community: { sky: '#cfeaff', ground: '#b9c2c7', midground: '#6f8fa3', accent: '#ffca4d' },
  desert: { sky: '#ffdba8', ground: '#d9a15f', midground: '#b7793d', accent: '#45a574' },
}

const SUB_THEME_OVERLAYS = {
  halloween: { overlay: 'pumpkins', accent: '#ff8b2b', sky: '#51406f' },
  christmas: { overlay: 'snow-tree', accent: '#d63d3d', ground: '#f4fbff' },
  easter: { overlay: 'eggs-grass', accent: '#f6a6d7', ground: '#b7e889' },
  firestation: { overlay: 'fire-station', accent: '#e7472e', midground: '#9a2f25' },
  fireStation: { overlay: 'fire-station', accent: '#e7472e', midground: '#9a2f25' },
  police: { overlay: 'police-station', accent: '#2454a6', midground: '#637b9e' },
  shadow: { overlay: 'shadow-fog', accent: '#9d8cff', sky: '#252135', ground: '#3b3650' },
}

export function themeStyleForScene(themeFamily = 'forest', subThemeId = '') {
  const base = BASE_THEMES[themeFamily] || BASE_THEMES.forest
  const overlay = SUB_THEME_OVERLAYS[subThemeId] || SUB_THEME_OVERLAYS[String(subThemeId).replace(/[-_]/g, '')]
  return {
    ...base,
    ...(overlay || {}),
    themeFamily,
    subThemeId,
    overlay: overlay?.overlay || 'none',
  }
}

export function layoutForSceneMode(mode = 'finalPlayback') {
  if (mode === 'eyeGaze') return { motion: 'idle', region: 'upper', scale: 0.82 }
  if (mode === 'twoChoice') return { motion: 'short', region: 'overlay', scale: 0.9 }
  if (mode === 'level3') return { motion: 'preview', region: 'inline', scale: 0.78 }
  return { motion: 'full', region: 'story-page', scale: 1 }
}

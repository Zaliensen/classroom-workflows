const clean = (value = '') => String(value || '').replace(/\s+/g, ' ').trim()
const normalizeAssetText = (value = '') => clean(value)
  .normalize('NFKD')
  .replace(/[\u0300-\u036f]/g, '')
  .replace(/\bpiAta\b/g, 'pinata')

export function propAssetToken(value = '') {
  const text = normalizeAssetText(value)
  if (!text) return ''
  const camel = text
    .replace(/['\u2019]/g, '')
    .replace(/[^a-zA-Z0-9]+(.)/g, (_, letter) => letter.toUpperCase())
    .replace(/^[^a-zA-Z_$]+/, '')
  return camel.charAt(0).toLowerCase() + camel.slice(1)
}

function pascalAssetToken(value = '') {
  const token = propAssetToken(value)
  return token ? token.charAt(0).toUpperCase() + token.slice(1) : ''
}

export function storybookObjectAssetKey(sourceKey = '', label = '') {
  const source = propAssetToken(sourceKey)
  const labelToken = pascalAssetToken(label)
  if (source && labelToken) return `${source}Asset${labelToken}`
  return source || propAssetToken(label)
}

export function storybookPropAssetCandidates(prop = {}, stateKey = 'main', options = {}) {
  const sourceKey = clean(prop.sourceKey || prop.objectKey || '')
  const resolvedKey = clean(prop.key || '')
  const label = clean(prop.label || '')
  const safeStateKey = ['problem', 'resolved'].includes(stateKey) ? 'main' : stateKey
  const exactKeys = [
    prop.assetKey,
    storybookObjectAssetKey(sourceKey, label),
    storybookObjectAssetKey(resolvedKey, label),
    propAssetToken(sourceKey),
    propAssetToken(resolvedKey),
    resolvedKey,
    sourceKey,
  ].filter(Boolean)
  const includeThemeMainFallback = options.includeThemeMainFallback !== false
  return [...new Set([
    ...exactKeys,
    ...(includeThemeMainFallback ? [safeStateKey, 'main'] : []),
  ].filter(Boolean))]
}

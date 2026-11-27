// Publication adapter: original illustration packs are not distributed in this
// text-only review edition. Keep the loader contract without importing media.
export const REVIEW_ARTWORK_OMITTED = true

export function hasGeneratedThemeAssetPack() {
  return false
}

export async function loadGeneratedThemeAssetPack() {
  return null
}

export function listGeneratedThemeAssetPacks() {
  return []
}

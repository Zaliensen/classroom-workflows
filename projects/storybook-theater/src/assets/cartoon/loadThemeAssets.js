import { resolveThemeIdentity } from '../../storyEngine/themeIdentity.js'

// The original loader selected generated illustration packs. This release keeps
// theme identity and reports the omission explicitly; it does not fetch images
// or present replacement drawings as the original artwork.
export async function loadThemeAssets(themeMeta = {}) {
  return {
    identity: resolveThemeIdentity(themeMeta),
    generated: false,
    missingGeneratedPack: true,
    publicationMode: 'text-only-review',
  }
}

import { themeChoices } from './themeChoices.js'
import { resolveThemeIdentity } from './themeIdentity.js'

export const themeRegistry = themeChoices.map((theme) => {
  const identity = resolveThemeIdentity(theme)
  return {
    ...theme,
    themeId: theme.id,
    themeFamily: identity.themeFamily,
    subThemeId: identity.subThemeId,
    contentPackKey: identity.contentPackKey,
    exactThemeWins: identity.exactThemeWins,
  }
})

export function listThemeRegistry() {
  return themeRegistry
}

export default themeRegistry

import { GENERATED_EXACT_THEME_STORY_TREES } from './generatedExactThemeStoryTrees.js'

export const EXACT_THEME_STORY_TREES_VERSION = 2

export const CURATED_EXACT_THEME_STORY_TREES = {}

export const EXACT_THEME_STORY_TREES = GENERATED_EXACT_THEME_STORY_TREES

export function getExactThemeStoryTree(themeId = '') {
  return EXACT_THEME_STORY_TREES[themeId] || null
}

export function hasExactThemeStoryTree(themeId = '') {
  return Boolean(getExactThemeStoryTree(themeId))
}

export function exactThemeStoryTreeIds() {
  return Object.keys(EXACT_THEME_STORY_TREES)
}

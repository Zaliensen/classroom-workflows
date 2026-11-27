import { lazy } from 'react'

const LazyStorybookBackground = lazy(() => import('./storybookBackgrounds.jsx'))

export function getLazyStorybookBackground() {
  return LazyStorybookBackground
}

export function preloadStorybookBackground() {
  return import('./storybookBackgrounds.jsx')
}

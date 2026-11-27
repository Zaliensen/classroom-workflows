// Publication-only controls. The original classroom configuration is preserved separately.
export const PUBLICATION_READER = 'Reader'
export const AUTHOR_MODE = import.meta.env?.VITE_STORY_AUTHOR_MODE === 'hosted' ? 'hosted' : 'local'
export const ALLOW_BROWSER_AUTHOR = import.meta.env?.VITE_ALLOW_BROWSER_AUTHOR === '1'
export const CAMERA_ENABLED = false

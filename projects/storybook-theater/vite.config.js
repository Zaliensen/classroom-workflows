import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { storyAuthorVitePlugin } from './server/storyAuthorMiddleware.mjs'

// Publication adaptation: no .env loading or provider plugin by default.
// Hosted mode requires both this server flag and the separate client mode.
export default defineConfig({
  base: './',
  plugins: [react(), ...(process.env.STORY_AUTHOR_ENABLE_HOSTED === '1' ? [storyAuthorVitePlugin()] : [])],
  server: { host: '127.0.0.1' },
  preview: { host: '127.0.0.1' },
})

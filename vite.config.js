import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Mi Hogar is a pure SPA. Cloudflare Pages serves /dist as static assets and
// runs the /functions directory as serverless endpoints (KV + Workers AI).
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // During `vite dev` there is no Pages Functions runtime, so the app falls
    // back to seed data + browser-only voice. Use `npm run pages:dev` to get
    // the real /api/* functions with KV + AI bindings.
  },
  build: {
    outDir: 'dist',
    target: 'es2020',
    sourcemap: false,
    chunkSizeWarningLimit: 1200,
  },
})

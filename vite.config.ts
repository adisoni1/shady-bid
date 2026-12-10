import react from '@vitejs/plugin-react'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { defineConfig, loadEnv, type Plugin } from 'vite'
import { handleChat } from './server/shady.ts'

// Serves POST /api/chat during `vite dev` and `vite preview`, mirroring the Vercel function in api/chat.ts.
function shadyApi(env: Record<string, string | undefined>): Plugin {
  const mw = async (req: IncomingMessage, res: ServerResponse, next: () => void) => {
    if (req.url?.split('?')[0] !== '/api/chat') return next()
    if (req.method !== 'POST') { res.statusCode = 405; return res.end() }
    let raw = ''
    for await (const chunk of req) { raw += chunk; if (raw.length > 200_000) break }
    let body: unknown
    try { body = JSON.parse(raw) } catch { body = undefined }
    const { status, data } = await handleChat(body, env)
    res.statusCode = status
    res.setHeader('content-type', 'application/json')
    res.end(JSON.stringify(data))
  }
  return {
    name: 'shady-api',
    configureServer: (s) => { s.middlewares.use(mw) },
    configurePreviewServer: (s) => { s.middlewares.use(mw) },
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // .env files + the real process environment (GEMINI_KEY never gets a VITE_ prefix, so it stays server-side).
  const env = { ...loadEnv(mode, process.cwd(), ''), ...process.env }
  return { plugins: [react(), shadyApi(env)] }
})

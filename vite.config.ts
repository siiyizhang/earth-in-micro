import fs from 'node:fs'
import path from 'node:path'
import type { IncomingMessage } from 'node:http'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

// Dev-only page comments: the overlay in src/dev/commentLayer.ts posts here,
// and comments are kept in .claude/page-comments.json (git-ignored).
function pageComments(): Plugin {
  return {
    name: 'page-comments',
    apply: 'serve',
    configureServer(server) {
      const file = path.join(server.config.root, '.claude', 'page-comments.json')
      type Comment = { id: string } & Record<string, unknown>
      const load = (): Comment[] => {
        try { return JSON.parse(fs.readFileSync(file, 'utf8')) } catch { return [] }
      }
      const save = (list: Comment[]) => {
        fs.mkdirSync(path.dirname(file), { recursive: true })
        const tmp = `${file}.tmp`
        fs.writeFileSync(tmp, JSON.stringify(list, null, 2))
        fs.renameSync(tmp, file)
      }
      const body = (req: IncomingMessage) => new Promise<Record<string, unknown>>((resolve) => {
        let raw = ''
        req.on('data', (chunk) => { raw += chunk })
        req.on('end', () => { try { resolve(JSON.parse(raw || '{}')) } catch { resolve({}) } })
      })
      server.middlewares.use('/__comments', async (req, res) => {
        const id = decodeURIComponent((req.url || '/').replace(/^\/+/, '').split('?')[0])
        const list = load()
        if (req.method === 'POST' && id.endsWith('/review')) {
          // A person's newer approve/reject replaces their earlier one; feedback accumulates.
          const r = await body(req)
          const c = list.find((x) => x.id === id.slice(0, -'/review'.length))
          if (c && typeof r.by === 'string') {
            const prev = (Array.isArray(c.reviews) ? c.reviews : []) as Record<string, unknown>[]
            c.reviews = r.verdict === 'feedback' ? [...prev, r] : [...prev.filter((x) => !(x.by === r.by && x.verdict !== 'feedback')), r]
            save(list)
          }
        } else if (req.method === 'POST') {
          const c = (await body(req)) as Comment
          list.push(c)
          save(list)
        } else if (req.method === 'PATCH' && id) {
          const patch = await body(req)
          const c = list.find((x) => x.id === id)
          if (c) { Object.assign(c, patch); save(list) }
        } else if (req.method === 'DELETE' && id) {
          save(list.filter((x) => x.id !== id))
        }
        res.setHeader('Content-Type', 'application/json')
        res.setHeader('Cache-Control', 'no-store')
        res.end(JSON.stringify(load()))
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), pageComments()],
  optimizeDeps: { include: ['react-router-dom', 'cookie'] },
  server: {
    proxy: {
      '/api': 'http://localhost:3001',
    },
    watch: {
      ignored: ['**/.claude/**'],
    },
  },
})

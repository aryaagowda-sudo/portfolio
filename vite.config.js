import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

const LOCAL_API_ROUTES = {
  '/api/health': 'api/health.js',
  '/api/telemetry': 'api/telemetry.js',
  '/api/admin/auth': 'api/admin/auth.js',
  '/api/admin/overview': 'api/admin/overview.js',
  '/api/admin/firewall': 'api/admin/firewall.js',
}

function localVercelApiPlugin() {
  return {
    name: 'local-vercel-api-bridge',
    configureServer(server) {
      const env = loadEnv('development', process.cwd(), '')
      for (const [k, v] of Object.entries(env)) {
        if (process.env[k] === undefined) process.env[k] = v
      }

      server.middlewares.use(async (req, res, next) => {
        const cleanPath = (req.url || '').split('?')[0]
        const handlerRel = LOCAL_API_ROUTES[cleanPath]
        if (!handlerRel) return next()

        try {
          const chunks = []
          for await (const chunk of req) chunks.push(chunk)
          const rawBody = chunks.length > 0 ? Buffer.concat(chunks) : undefined

          const origin = `http://${req.headers.host || 'localhost:5173'}`
          const webReq = new Request(`${origin}${req.url}`, {
            method: req.method,
            headers: req.headers,
            body:
              rawBody && !['GET', 'HEAD'].includes((req.method || 'GET').toUpperCase())
                ? rawBody
                : undefined,
          })

          const modUrl = pathToFileURL(path.resolve(process.cwd(), handlerRel)).href
          const mod = await import(`${modUrl}?t=${Date.now()}`)
          const fn = mod[req.method?.toUpperCase() || 'GET']
          if (typeof fn !== 'function') {
            res.statusCode = 405
            res.end(JSON.stringify({ error: 'Method Not Allowed' }))
            return
          }

          const webRes = await fn(webReq)
          res.statusCode = webRes.status
          webRes.headers.forEach((val, key) => {
            res.setHeader(key, val)
          })
          const arrayBuf = await webRes.arrayBuffer()
          res.end(Buffer.from(arrayBuf))
        } catch (err) {
          console.error('Local API bridge error:', err)
          res.statusCode = 500
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ error: err.message || 'Internal dev API error' }))
        }
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), localVercelApiPlugin()],
})

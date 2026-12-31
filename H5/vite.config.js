import { readFileSync } from 'node:fs'
import { Agent } from 'node:https'
import { parseEnv } from 'node:util'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { syncIOS } from './scripts/sync-plugin.js'
import { lookupService, serviceHost } from './scripts/service-host.js'

// 只有本机代理读取对应环境的应用凭据。缺少配置时不回退到另一个数据库。
function serviceProxy(environment) {
  const local = environment === 'local'
  let appId = '83293368'
  let key
  try {
    if (local) {
      const config = parseEnv(readFileSync(new URL('../Service/.local/dev.env', import.meta.url), 'utf8'))
      appId = config.APP_ID
      key = config.APP_KEY
    } else {
      key = readFileSync(new URL('../Service/.local/h5-client.key', import.meta.url), 'utf8').trim()
    }
  } catch {
    console.warn('缺少 ' + environment + ' 服务配置，请检查 Service/.local 并重启预览。')
  }

  return {
    host: '127.0.0.1',
    strictPort: true,
    cors: false,
    proxy: {
      '^/api/v2/': {
        target: local ? 'http://127.0.0.1:3200' : 'https://' + serviceHost,
        agent: local ? undefined : new Agent({ keepAlive: true, maxSockets: 16, lookup: lookupService }),
        secure: true,
        followRedirects: false,
        changeOrigin: true,
        bypass(req, res) {
          const { host, origin } = req.headers
          const site = req.headers['sec-fetch-site']
          // 重启并切换环境后拒绝旧页面提交，避免错发草稿和登录信息。
          const allowed = /^(127\.0\.0\.1|localhost):\d+$/.test(host) &&
            (!origin || origin === 'http://' + host) && (!site || site === 'same-origin') &&
            req.headers['x-doemet-client'] === 'h5' && req.headers['x-doemet-environment'] === environment
          if (!allowed || !appId || !key) {
            const code = allowed ? 'CLIENT_UNCONFIGURED' : 'PROXY_UNAVAILABLE'
            res.writeHead(allowed ? 503 : 403, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' })
            res.end(JSON.stringify({ error: { code } }))
            return false
          }
          // 连接池排队时请求体可能先写入，必须在代理创建上游请求前设置请求头。
          for (const header of ['cookie', 'origin', 'referer', 'x-doemet-client', 'x-doemet-environment',
            'x-forwarded-for', 'x-real-ip', 'forwarded']) {
            delete req.headers[header]
          }
          req.headers['x-app-id'] = appId
          req.headers['x-app-key'] = key
        }
      }
    }
  }
}

export default defineConfig(({ command, isPreview, mode }) => {
  const local = command === 'serve' && !isPreview && mode === 'local-service'
  const environment = local ? 'local' : 'production'
  const config = {
    base: './',
    plugins: [vue(), syncIOS()],
    define: { __DOEMET_BACKEND__: JSON.stringify(environment) },
    build: {
      target: 'safari16',
      assetsInlineLimit: 0,
      sourcemap: false,
      rolldownOptions: {
        output: { minify: { compress: { dropConsole: true, dropDebugger: true } } }
      }
    }
  }
  if (command === 'serve') {
    const service = serviceProxy(environment)
    if (isPreview) config.preview = { ...service, port: 4173 }
    else {
      // 只向布局验收页提供隔离的场景数据，不进入 H5 资源包或业务 API。
      config.plugins.push({
        name: 'doemet-layout',
        configureServer(server) {
          server.middlewares.use('/tests/moment-photos', (req, res, next) => {
            if (!/^\/[a-z-]+\.webp$/.test(req.url)) return next()
            res.setHeader('Content-Type', 'image/webp')
            res.end(readFileSync(new URL('../Service/scripts/moment-photos' + req.url, import.meta.url)))
          })
          server.middlewares.use('/tests/live-covers', (req, res, next) => {
            if (!/^\/(theo|sofia|river)\.webp$/.test(req.url)) return next()
            res.setHeader('Content-Type', 'image/webp')
            res.end(readFileSync(new URL('../Service/scripts/live-covers' + req.url, import.meta.url)))
          })
          server.middlewares.use('/tests/layout-data', async (req, res, next) => {
            try {
              const { layoutData } = await import('../Service/tests/layout.mjs')
              const query = new URL(req.url, 'http://127.0.0.1').searchParams
              res.setHeader('Content-Type', 'application/json; charset=utf-8')
              res.setHeader('Cache-Control', 'no-store')
              res.end(JSON.stringify(layoutData(query)))
            } catch (error) {
              next(error)
            }
          })
        }
      })
      config.server = {
        ...service,
        port: 5173,
        fs: {
          strict: true,
          allow: [fileURLToPath(new URL('.', import.meta.url))],
          deny: ['.env', '.env.*', '*.{crt,pem,key}', '**/.git/**', '**/.local/**']
        }
      }
    }
  }
  return config
})

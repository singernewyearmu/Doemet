import { execFileSync, spawn } from 'node:child_process'
import { relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const cwd = fileURLToPath(new URL('../', import.meta.url))

// 构建、监听构建与开发服务器均使用同一份校验及同步流程。
export function syncIOS() {
  return {
    name: 'doemet-ios',
    enforce: 'post',
    buildStart() {
      // public 下的素材可能没有被源码直接引用，监听构建也要感知它们的变化。
      if (this.meta.watchMode) this.addWatchFile(resolve(cwd, 'public'))
    },
    writeBundle() {
      for (const script of ['check-build.mjs', 'sync-ios.mjs']) {
        execFileSync(process.execPath, ['scripts/' + script], { cwd, stdio: 'inherit' })
      }
    },
    configureServer(server) {
      let timer
      let active = false
      let pending = false
      function build() {
        if (active) {
          pending = true
          return
        }
        active = true
        const child = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'build', '--logLevel', 'warn'], {
          cwd, stdio: 'inherit', env: { ...process.env, NODE_ENV: 'production' }
        })
        child.once('close', code => {
          active = false
          if (code) server.config.logger.error('iOS 同步失败，请修复后重新构建')
          if (pending) {
            pending = false
            build()
          }
        })
      }
      function schedule(event, path) {
        if (!['change', 'add', 'unlink'].includes(event)) return
        if (!/^(src\/|public\/|index\.html$)/.test(relative(cwd, path))) return
        clearTimeout(timer)
        timer = setTimeout(build, 600)
      }
      server.watcher.on('all', schedule)
      // 启动开发服务器时也同步一次，覆盖服务器关闭期间保存的修改。
      timer = setTimeout(build, 600)
      server.httpServer?.once('close', () => {
        clearTimeout(timer)
        server.watcher.off('all', schedule)
      })
    }
  }
}

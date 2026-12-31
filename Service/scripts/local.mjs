import { spawn, execFileSync } from 'node:child_process'
import { closeSync, existsSync, openSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { setTimeout as wait } from 'node:timers/promises'
import { local, root } from '../src/core.mjs'
import { startMysql, stopMysql } from './mysql.mjs'
import { fillPresetProfiles } from './preset-profiles.mjs'

process.umask(0o077)
const base = 'http://127.0.0.1:3200'
const entry = resolve(root, 'src/server.mjs')
const pidFile = resolve(local, 'service.pid')

function ownedPid() {
  if (!existsSync(pidFile)) return null
  const pid = Number(readFileSync(pidFile, 'utf8'))
  if (!Number.isInteger(pid) || pid < 2) return null
  try {
    const command = execFileSync('ps', ['-p', String(pid), '-o', 'command='], { encoding: 'utf8' }).trim()
    if (command.endsWith(' ' + entry)) return pid
  } catch {
    // 服务已退出，保留数据库和原有日志。
  }
  return null
}

async function ready() {
  try {
    const res = await fetch(base + '/health/ready', { signal: AbortSignal.timeout(2000) })
    const payload = await res.json()
    return res.ok && payload.service === 'doemet' && payload.database === 'admin_v2_dev'
  } catch {
    return false
  }
}

async function start() {
  const db = await startMysql()
  try {
    // 补齐开发库表结构并更新已有房间的开放范围。新增内容由独立导入命令写入。
    await db.query('USE admin_v2_dev')
    await db.query(readFileSync(resolve(root, 'scripts/doemet.sql'), 'utf8'))
    await db.query(readFileSync(resolve(root, 'scripts/live-pause.sql'), 'utf8'))
    await db.query(readFileSync(resolve(root, 'scripts/share-community.sql'), 'utf8'))
    await db.query(readFileSync(resolve(root, 'scripts/share-moments.sql'), 'utf8'))
    await db.beginTransaction()
    await fillPresetProfiles(db)
    await db.commit()
  } finally {
    await db.end()
  }
  if (!ownedPid()) {
    const log = openSync(resolve(local, 'service.log'), 'a', 0o600)
    const child = spawn(process.execPath, [entry], { cwd: root, detached: true, stdio: ['ignore', log, log] })
    closeSync(log)
    writeFileSync(pidFile, String(child.pid))
    child.unref()
  }
  for (let i = 0; i < 45; i++) {
    await wait(200)
    if (!ownedPid()) break
    if (await ready()) {
      console.log('Doemet 本机服务已就绪', base + '/admin')
      return
    }
  }
  throw new Error('本机服务未就绪，请查看 .local/service.log 并核对 3200 端口')
}

async function stop() {
  const pid = ownedPid()
  if (pid) {
    process.kill(pid, 'SIGTERM')
    for (let i = 0; i < 100 && ownedPid() === pid; i++) await wait(100)
    if (ownedPid() === pid) throw new Error('服务仍在处理请求，已保留数据库进程')
  }
  if (existsSync(pidFile)) unlinkSync(pidFile)
  await stopMysql()
  console.log('本项目的本机 API 和数据库已停止，数据已保留')
}

const action = process.argv[2]
if (action === 'start') await start()
else if (action === 'stop') await stop()
else if (action === 'status') {
  if (ownedPid() && (await ready())) console.log('Doemet API 与开发库正常', base + '/admin')
  else {
    console.log('本机服务未就绪')
    process.exitCode = 1
  }
} else throw new Error('可用命令为 start、stop、status')

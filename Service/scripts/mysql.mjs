import { existsSync, readFileSync, mkdirSync, writeFileSync, chmodSync, renameSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { resolve } from 'node:path'
import { setTimeout as wait } from 'node:timers/promises'
import mysql from 'mysql2/promise'
import { local, socketPath, token, digest } from '../src/core.mjs'

const base = resolve(local, 'mysql')
const server = resolve(base, 'bin/mysqld')
const data = resolve(local, 'data')
const passwordFile = resolve(local, 'mysql-root')
const log = resolve(local, 'mysql.log')
const archive = resolve(local, 'mysql.tar.gz')
const options = [
  '--no-defaults',
  '--basedir=' + base,
  '--datadir=' + data,
  '--socket=' + socketPath,
  '--pid-file=' + resolve(local, 'mysql.pid'),
  '--log-error=' + log,
  '--skip-networking',
  '--mysqlx=OFF',
  '--default-time-zone=+00:00',
  '--secure-file-priv=NULL',
  '--innodb-buffer-pool-size=64M',
  '--skip-log-bin',
  '--max-connections=45',
  '--performance-schema=OFF'
]

function install() {
  if (existsSync(server)) return
  if (process.platform !== 'darwin' || process.arch !== 'arm64')
    throw new Error('内置数据库安装脚本仅支持 Apple 芯片的 Mac')
  if (!existsSync(archive)) {
    const url = 'https://cdn.mysql.com/Downloads/MySQL-8.4/mysql-8.4.13.1-macos15-arm64.tar.gz'
    execFileSync('curl', ['-fL', '--retry', '2', '--max-time', '900', '-o', archive + '.part', url], {
      stdio: 'inherit'
    })
    renameSync(archive + '.part', archive)
  }
  if (digest(readFileSync(archive)) !== '037e10356421005ad693e62dba823912861f5949facfe7aeca56626d29e01b89')
    throw new Error('本地 MySQL 安装包校验失败')
  mkdirSync(base, { recursive: true })
  execFileSync('tar', ['-xzf', archive, '-C', base, '--strip-components=1'])
}

export async function startMysql(setup = false) {
  process.umask(0o077)
  mkdirSync(local, { recursive: true, mode: 0o700 })
  chmodSync(local, 0o700)
  if (Buffer.byteLength(socketPath) > 98) throw new Error('项目路径过长，无法创建本地 MySQL 套接字')
  if (setup) install()
  if (!existsSync(server)) throw new Error('请先运行 npm run setup')
  if (!existsSync(resolve(data, 'mysql'))) {
    if (!setup) throw new Error('尚未初始化数据库')
    if (!existsSync(passwordFile)) writeFileSync(passwordFile, token(), { flag: 'wx', mode: 0o600 })
    execFileSync(server, [...options, '--initialize-insecure'], { stdio: 'inherit' })
  }
  const password = readFileSync(passwordFile, 'utf8').trim()
  const connection = { user: 'root', password, socketPath, timezone: 'Z', multipleStatements: true }
  try {
    return await mysql.createConnection(connection)
  } catch (error) {
    if (!['ENOENT', 'ECONNREFUSED', 'ER_ACCESS_DENIED_ERROR'].includes(error.code)) throw error
    if (error.code !== 'ER_ACCESS_DENIED_ERROR')
      execFileSync(server, [...options, '--daemonize'], { stdio: 'inherit' })
  }
  // 初次启动只开放当前账号私有目录内的套接字，在建库前设置独立密码。
  try {
    return await mysql.createConnection(connection)
  } catch (error) {
    if (!setup || error.code !== 'ER_ACCESS_DENIED_ERROR') throw error
    const db = await mysql.createConnection({ ...connection, password: '' })
    await db.query("ALTER USER 'root'@'localhost' IDENTIFIED BY ?", [password])
    return db
  }
}

export async function stopMysql() {
  if (!existsSync(socketPath)) return
  const db = await mysql.createConnection({
    user: 'root',
    password: readFileSync(passwordFile, 'utf8').trim(),
    socketPath
  })
  await db.query('SHUTDOWN')
  await db.end()
  for (let i = 0; i < 100 && existsSync(resolve(local, 'mysql.pid')); i++) await wait(100)
}

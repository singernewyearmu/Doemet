// 只允许通过本机反向代理接收公网请求，生产库不能回退到开发配置。
export function productionConfig(env) {
  if (env.PUBLIC_ORIGIN !== 'https://clientbackend.doemetbright.online') {
    throw new Error('请配置 Doemet 正式 HTTPS 域名')
  }
  const port = Number(env.PORT)
  if (!Number.isInteger(port) || port < 1024 || port > 65535) throw new Error('生产监听端口无效')
  if (env.HOST && env.HOST !== '127.0.0.1') throw new Error('服务只允许监听本机')

  let url
  try {
    url = new URL(env.DATABASE_URL)
  } catch {
    // 不向服务日志写入包含密码的连接串。
    throw new Error('请配置生产数据库连接')
  }
  if (
    url.protocol !== 'mysql:' ||
    url.hostname !== '127.0.0.1' ||
    url.pathname !== '/admin_v2_prod' ||
    url.username !== 'admin_v2_prod' ||
    url.password.length < 24 ||
    url.search ||
    url.hash
  ) {
    throw new Error('生产库必须使用独立的 admin_v2_prod 库与账号')
  }
  const database = {
    host: url.hostname,
    port: Number(url.port || 3306),
    user: url.username,
    password: decodeURIComponent(url.password),
    database: 'admin_v2_prod',
    timezone: 'Z',
    charset: 'utf8mb4'
  }
  if (env.DB_SOCKET) database.socketPath = env.DB_SOCKET
  return { port, origin: env.PUBLIC_ORIGIN, database }
}

export const production = process.env.NODE_ENV === 'production' ? productionConfig(process.env) : null

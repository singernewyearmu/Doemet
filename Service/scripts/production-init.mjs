import { checkSchema, connect, digest, one, transaction } from '../src/core.mjs'
import { production } from '../src/production.mjs'
import { createApplication, mainId } from './app-config.mjs'

if (!production) throw new Error('仅允许在正式环境执行初始化')
const env = process.env
if (
  env.APP_ID !== mainId ||
  !/^v2_[a-f0-9]{64}$/.test(env.APP_KEY || '') ||
  !env.ADMIN_EMAIL?.includes('@') ||
  !env.ADMIN_PASSWORD ||
  env.ADMIN_PASSWORD.length < 24
) {
  throw new Error('请检查独立的应用密钥和管理员凭据')
}

const pool = connect()
try {
  await checkSchema(pool, production.database.database)
  const extensions = await one(pool,
    "SELECT COUNT(*) AS total FROM information_schema.tables WHERE table_schema=DATABASE() AND table_name LIKE 'doemet%'"
  )
  if (extensions.total !== 11) throw new Error('请先核对 Doemet 扩展表')
  const created = await transaction(pool, async (db) => {
    const app = await one(db, 'SELECT id FROM App WHERE publicId=?', [mainId])
    if (app) {
      const key = await one(db,
        'SELECT appId FROM AppKey WHERE appId=? AND keyHash=? AND revokedAt IS NULL',
        [app.id, digest(env.APP_KEY)]
      )
      if (!key) throw new Error('应用密钥不匹配，已停止初始化')
      return false
    }
    const records = await one(db,
      'SELECT EXISTS(SELECT 1 FROM App) OR EXISTS(SELECT 1 FROM Admin) OR EXISTS(SELECT 1 FROM User) AS occupied'
    )
    if (records.occupied) throw new Error('库中已有其他应用或账号，请人工核对')
    await createApplication(db, env)
    return true
  })
  console.log(created ? 'Doemet 正式配置已创建' : '已核对现有应用密钥，未改动配置')
} finally {
  await pool.end()
}

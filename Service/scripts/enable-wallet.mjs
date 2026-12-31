import { connect, one, rows, transaction } from '../src/core.mjs'
import { mainId } from './app-config.mjs'

// 只迁移首版启用了钱包但仍写着 off 的 Doemet 配置，不能覆盖管理员后续的停用操作。
export async function enableWallet(db) {
  const app = await one(db,
    'SELECT id,name,locale,navigation,revision FROM App WHERE publicId=? AND active=1 FOR UPDATE',
    [mainId]
  )
  if (!app) throw new Error('未找到启用的 Doemet 应用')
  const wallet = await one(db,
    "SELECT enabled,config FROM AppFeature WHERE appId=? AND `key`='wallet' FOR UPDATE",
    [app.id]
  )
  if (!wallet?.enabled) throw new Error('钱包已停用，保留现有设置')
  if (wallet.config.value === 'on') return app.revision
  if (app.revision !== 1 || wallet.config.value !== 'off') throw new Error('当前配置不属于首版钱包')
  const owners = await rows(db, "SELECT adminId FROM Membership WHERE appId=? AND role='owner'", [app.id])
  if (owners.length !== 1) throw new Error('无法确认配置所属的应用管理员')

  await db.execute(
    "UPDATE AppFeature SET config=JSON_SET(config,'$.value','on') WHERE appId=? AND `key`='wallet'",
    [app.id]
  )
  const features = await rows(db, 'SELECT f.key,f.enabled,f.config FROM AppFeature f WHERE appId=?', [app.id])
  const revision = app.revision + 1
  const snapshot = {
    name: app.name, locale: app.locale, navigation: app.navigation, revision, features,
    source: 'enable-wallet.mjs'
  }
  await db.execute('UPDATE App SET revision=? WHERE id=?', [revision, app.id])
  await db.execute('INSERT INTO AppConfigRevision(appId,revision,snapshot,adminId) VALUES (?,?,?,?)',
    [app.id, revision, JSON.stringify(snapshot), owners[0].adminId])
  return revision
}

if (import.meta.main) {
  if (process.argv[2] !== '--apply') throw new Error('请明确指定 --apply 执行一次性升级')
  const pool = connect()
  try {
    const revision = await transaction(pool, enableWallet)
    console.log('Doemet 钱包已开启，配置版本', revision)
  } finally {
    await pool.end()
  }
}

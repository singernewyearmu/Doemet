import { digest, hashPassword, uid } from '../src/core.mjs'

export const mainId = '83293368'
export const products = [
  ['bariesdvgiixbcao', 135, '0.99'],
  ['wyczjjijnenmllli', 280, '1.99'],
  ['fafzbqzgfopbsudu', 600, '4.99'],
  ['kzpicczppxeostxa', 1350, '9.99'],
  ['qirdtjcqboewoskq', 2800, '19.99'],
  ['hvzhsbarptiwqtfy', 5800, '49.99'],
  ['jyaufhqjcmznrjco', 12000, '99.99']
]

// 在调用方事务中只创建平台配置，不附带用户、好友或会话。
export async function createApplication(db, env) {
  const app = uid()
  const owner = uid()
  const adminPassword = await hashPassword(env.ADMIN_PASSWORD)
  const rules = {
    profile: 'all',
    media: 'image',
    social: 'hybrid',
    direct: 'friends',
    wallet: 'on',
    realtime: 'on',
    moderation: 'off',
    feeds: 'on',
    letters: 'on',
    bottles: 'off'
  }
  const features = Object.entries(rules).map(([key, value]) => ({ key, enabled: true, config: { value } }))
  const navigation = ['discover', 'live', 'letters', 'profile']
  await db.query("INSERT INTO Admin(id,email,passwordHash,role) VALUES (?,?,?,'PLATFORM')", [
    owner,
    env.ADMIN_EMAIL,
    adminPassword
  ])
  await db.query("INSERT INTO App (id,publicId,name,locale,navigation) VALUES (?,?,'Doemet','en',?)", [
    app,
    mainId,
    JSON.stringify(navigation)
  ])
  await db.query('INSERT INTO AppKey(id,appId,keyHash,prefix) VALUES (?,?,?,?)', [
    uid(),
    app,
    digest(env.APP_KEY),
    env.APP_KEY.slice(0, 10)
  ])
  await db.query("INSERT INTO Membership(appId,adminId,role) VALUES (?,?,'owner')", [app, owner])
  for (const f of features)
    await db.query('INSERT INTO AppFeature VALUES (?,?,1,?)', [app, f.key, JSON.stringify(f.config)])
  await db.query('INSERT INTO AppConfigRevision(appId,revision,snapshot,adminId) VALUES (?,1,?,?)', [
    app,
    JSON.stringify({ name: 'Doemet', locale: 'en', features, navigation }),
    owner
  ])
  await db.query(
    "INSERT INTO SignupConfig VALUES (?,1,1,1,JSON_ARRAY('basics','life','interests'),JSON_ARRAY(),1)",
    [app]
  )
  for (const [product, amount, price] of products) {
    await db.query(
      "INSERT INTO store_products(id,app_id,product_id,name,price,price_currency,grant_amount,grant_currency,sort_order,attributes,updated_at) VALUES (?,?,?,?,?,'USD',?,'COIN',?,JSON_OBJECT(),NOW(3))",
      [uid(), app, product, amount + ' Diamonds', price, amount, amount]
    )
  }
  return app
}

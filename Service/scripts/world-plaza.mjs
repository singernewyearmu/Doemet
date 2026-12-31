import { connect, one, rows, transaction, uid } from '../src/core.mjs'
import { messageText } from '../src/rules.mjs'
import { mainId } from './app-config.mjs'

// 前九条来自交接包的营火、夜猫子和咖啡馆。编号固定，已隐藏的消息也不重新发布。
export const plazaHistory = [
  ['fire-1', 'June', 'A little quiet, together.'],
  ['fire-2', 'Elliot', 'First snow. Good coffee.'],
  ['fire-3', 'Luna', 'What made you smile today?'],
  ['night-1', 'Luna', 'Still awake, watching the moon.'],
  ['night-2', 'Sofia', 'One more chapter before bed.'],
  ['night-3', 'June', 'A song for the late hours.'],
  ['cafe-1', 'Elliot', 'Coffee and a slow morning.'],
  ['cafe-2', 'June', 'The little things are enough.'],
  ['cafe-3', 'Luna', 'Saving a seat by the window.'],
  ['mail-1', 'Mia', 'Found a letter in my winter coat.'],
  ['mail-2', 'Theo', 'Who was it from?'],
  ['mail-3', 'Mia', 'Me, last winter. I forgot I wrote it!'],
  ['mail-4', 'Elliot', 'Now I want to try that. ✉️'],
  ['sky-1', 'Luna', 'كيف تبدو السماء عندكم؟ 🌙'],
  ['sky-2', 'Sofia', 'بنفسجية، وفيها نجمة واحدة.'],
  ['sky-3', 'Luna', 'يا ليتني أراها معك ✨'],
  ['trail-1', 'River', 'Room for one more by the fire?'],
  ['trail-2', 'June', 'Yes! I brought extra mugs.'],
  ['trail-3', 'Cleo', 'I’ll bring the cinnamon rolls.'],
  ['trail-4', 'Sofia', 'والشاي بالنعناع عليّ 🍃'],
  ['trail-5', 'Theo', 'Who’s telling the first story? 🔥']
]

// 由调用方提供事务。仅关联没有登录身份的交接角色，不以真实用户身份发送消息。
export async function importPlazaHistory(db) {
  const app = await one(db, 'SELECT id FROM App WHERE publicId=? FOR UPDATE', [mainId])
  if (!app) throw new Error('找不到 Doemet 应用')
  const authors = await rows(db, `SELECT u.id,u.externalId FROM User u
    WHERE u.appId=? AND u.externalId LIKE 'handoff:%' AND u.status='active' AND u.deleted_at IS NULL
      AND u.attributes->>'$.handoff'='true' AND u.attributes->>'$.fixture'='true'
      AND NOT EXISTS (SELECT 1 FROM Identity i WHERE i.appId=u.appId AND i.userId=u.id)
    FOR UPDATE`, [app.id])
  const authorIds = new Map(authors.map(author => [author.externalId, author.id]))
  const existing = await rows(db, `SELECT request_id FROM doemet_plaza
    WHERE app_id=? AND room_id='world' AND request_id LIKE 'handoff:world:%'`, [app.id])
  const imported = new Set(existing.map(row => row.request_id))
  // 历史始终排在用户发言之前，不产生在线心跳、录音、私聊或推送。
  const { cutoff } = await one(db, `SELECT LEAST(COALESCE(MIN(created_at), NOW(3)), NOW(3) - INTERVAL 6 HOUR) AS cutoff
    FROM doemet_plaza WHERE app_id=? AND room_id='world'`, [app.id])
  let added = 0
  for (const [index, [key, name, body]] of plazaHistory.entries()) {
    const request = 'handoff:world:' + key
    if (imported.has(request)) continue
    const author = authorIds.get('handoff:' + name)
    if (!author) throw new Error('缺少可用的交接角色 ' + name)
    const minutes = (plazaHistory.length - index) * 4
    await db.execute(`INSERT INTO doemet_plaza(id,app_id,author_id,room_id,request_id,body,created_at)
      VALUES(?,?,?,'world',?,?,DATE_SUB(?, INTERVAL ? MINUTE))`,
      [uid(), app.id, author, request, messageText(body, 500), cutoff, minutes])
    added++
  }
  return added
}

if (import.meta.main) {
  if (process.argv[2] !== '--apply') throw new Error('请显式指定 --apply 导入广场历史')
  const pool = connect()
  try {
    const added = await transaction(pool, importPlazaHistory)
    console.log('世界广场新增历史消息', added)
  } finally {
    await pool.end()
  }
}

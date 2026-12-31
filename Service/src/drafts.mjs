import { fail, field, lockUsers, one, rows, transaction, uid } from './core.mjs'
import { limits, topics } from './catalog.mjs'

// 草稿只属于登录账号。允许未选收件人、超出发送字数的草稿，投递时另行校验。
export function draftRoutes(api, pool) {
  api('GET', '/drafts', 'letters', async ({ ctx }) => {
    const items = await rows(
      pool,
      'SELECT content FROM doemet_drafts WHERE app_id=? AND user_id=? ORDER BY updated_at DESC,draft_id',
      [ctx.app, ctx.me]
    )
    return items.map((row) => row.content)
  })

  api('PUT', '/drafts', 'letters', ({ ctx, body }) =>
    transaction(pool, async (db) => {
      const { app, me } = ctx
      const id = field(body.id, 128)
      const requestId = field(body.requestId, 128)
      const carrier = field(body.carrier, 16)
      const paper = field(body.paper, 16)
      if (!Object.hasOwn(limits, carrier) || !['classic', 'moonlit', 'ocean', 'winter'].includes(paper))
        fail(422, 'VALIDATION_ERROR', '载体或信纸无效')
      if (typeof body.body !== 'string' || body.body.length > 32000)
        fail(422, 'VALIDATION_ERROR', '草稿长度无效')
      const mediaId = field(body.mediaId, 36, false) || null
      const recipientId = carrier === 'bottle' ? '' : field(body.recipientId, 36, false)
      const topic = carrier === 'bottle' ? field(body.topic || topics[0], 100) : ''
      await lockUsers(db, app, [me])
      if (
        mediaId &&
        !(await one(
          db,
          "SELECT id FROM Media WHERE appId=? AND ownerId=? AND id=? AND deletedAt IS NULL AND status='active'",
          [app, me, mediaId]
        ))
      )
        fail(422, 'INVALID_MEDIA', '图片不可用')

      // 断网重传时，不能让已经发送的版本重新出现在草稿箱。
      const sent = await one(
        db,
        'SELECT id FROM doemet_letters WHERE app_id=? AND sender_id=? AND request_id=? UNION ALL SELECT id FROM doemet_bottles WHERE app_id=? AND user_id=? AND request_id=?',
        [app, me, requestId, app, me, requestId]
      )
      if (sent) return { submitted: true }
      const content = {
        id,
        requestId,
        carrier,
        paper,
        recipientId,
        topic,
        mediaId,
        body: body.body,
        pending: body.pending === true
      }
      const existing = await one(
        db,
        'SELECT draft_id FROM doemet_drafts WHERE app_id=? AND user_id=? AND request_id=?',
        [app, me, requestId]
      )
      if (existing && existing.draft_id !== id) return { requestId }
      const previous = await one(
        db,
        'SELECT request_id FROM doemet_drafts WHERE app_id=? AND user_id=? AND draft_id=?',
        [app, me, id]
      )
      const canUpdate =
        previous && (previous.request_id === body.previousId || previous.request_id === requestId)
      if (previous && !canUpdate) {
        // 两台设备离线编辑同一封信时，把另一版保留为独立草稿，避免后上传的正文覆盖它。
        const copyId = uid()
        await db.execute(
          "UPDATE doemet_drafts SET draft_id=?, content=JSON_SET(content,'$.id',?) WHERE app_id=? AND user_id=? AND draft_id=?",
          [copyId, copyId, app, me, id]
        )
      }
      if (canUpdate) {
        await db.execute(
          'UPDATE doemet_drafts SET request_id=?,content=? WHERE app_id=? AND user_id=? AND draft_id=?',
          [requestId, JSON.stringify(content), app, me, id]
        )
      } else {
        await db.execute(
          'INSERT INTO doemet_drafts(app_id,user_id,draft_id,request_id,content) VALUES(?,?,?,?,?)',
          [app, me, id, requestId, JSON.stringify(content)]
        )
      }
      return { requestId }
    })
  )

  api('DELETE', '/drafts/:id', 'letters', async ({ ctx, params }) => {
    await pool.execute('DELETE FROM doemet_drafts WHERE app_id=? AND user_id=? AND request_id=?', [
      ctx.app,
      ctx.me,
      field(params.id, 128)
    ])
    return { removed: true }
  })
}

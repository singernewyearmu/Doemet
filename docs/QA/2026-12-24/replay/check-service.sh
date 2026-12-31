#!/bin/bash
set -euo pipefail
# 从项目根目录运行。仅使用项目已有的本地随机测试库，结束后由原验收工具回收。
cd Service/tests
test -f doemet.mjs
unset NODE_ENV DATABASE_URL DB_SOCKET
{
  sed '/^async function scenario/,$d' doemet.mjs
  cat <<'JS'
async function scenario(base, env, db) {
  if (!base.startsWith('http://127.0.0.1:')) throw new Error('仅限本机验收')
  const current = await one(db, 'SELECT DATABASE() AS db')
  assert.match(current.db, /^check_[0-9a-f]{8}$/)
  console.log('Doemet | 83293368 | 仅限独立本机数据库 | ' + new Date().toISOString())
  async function call(label, account, method, path, body) {
    const headers = { 'X-App-Id': mainId, 'X-App-Key': env.APP_KEY }
    if (body !== undefined) headers['Content-Type'] = 'application/json'
    if (account) headers.Authorization = 'Bearer ' + account.accessToken
    const response = await fetch(base + '/api/v2/' + path, {
      headers, method, body: JSON.stringify(body), signal: AbortSignal.timeout(8000)
    })
    const value = await response.json()
    console.log(label, response.status, value.error?.code || value.data?.status || '')
    return value.data
  }
  const post = (label, account, path, body) => call(label,account,'POST',path,body)
  const get = (label, account, path) => call(label,account,'GET',path)
  const a = {email:'reviewa@example.test', password:token(), adultConfirmed:true}
  const b = {email:'reviewb@example.test', password:token(), adultConfirmed:true}
  const c = {email:'reviewc@example.test', password:token(), adultConfirmed:true}
  await post('G05 未注册',null,'auth/login',a)
  const A = await post('G03 注册 A',null,'auth/register',a)
  const B = await post('G03 注册 B',null,'auth/register',b)
  const C = await post('G03 注册 C',null,'auth/register',c)
  await post('G03 重复注册',null,'auth/register',a)
  await post('G05 密码错误',null,'auth/login',{...a,password:token()})
  await post('G03 正常登录',null,'auth/login',a)
  await get('G04 未登录使用钱包',null,'wallet')
  const born=new Date()
  born.setUTCFullYear(born.getUTCFullYear()-18)
  const birthday=born.toISOString().slice(0,10)
  const younger=new Date(+born+86400000).toISOString().slice(0,10)
  await post('G01 差一天满18',A,'onboarding/draft',{revision:0,birthday:younger})
  const profile={revision:0,displayName:'Review QA',bio:'A book',interestIds:['books'],timeZone:'Asia/Tokyo',cityId:'tokyo'}
  await post('G01 当天满18',A,'onboarding/complete',{...profile,birthday})
  await post('G01 未填写生日完成资料',B,'onboarding/complete',profile)
  const bp=await get('G01 B 资料读回',B,'users/me')
  console.log('G01 B 完成标记',Boolean(bp?.onboardingCompletedAt),'生日为空',!bp?.birthday)
  await post('G01 成年资料',C,'onboarding/complete',{...profile,birthday:'1995-01-03'})
  const visible=await get('G25 他人视角资料',A,'users/'+C.user.id)
  console.log('G25 生日字段',Object.hasOwn(visible,'birthday'),'年龄字段',Object.hasOwn(visible,'age'))
  const text='QA advertisement, contact qa@example.invalid'
  const postA=await post('G16 测试广告语，仅本机',A,'discover',{requestId:uid(),body:text})
  const view=await get('G16 B 立即读取',B,'discover/'+postA.id)
  console.log('G16 独立账户可读原文',view?.body===text)
  const ticket=await post('G12 B 举报 A 动态',B,'reports',{targetType:'moment',targetId:postA.id,reason:'Spam'})
  const backend=await one(db,"SELECT status FROM Ticket WHERE id=? AND kind='report'",[ticket.id])
  const list=await get('G12 B 举报记录',B,'reports')
  console.log('G12 后台工单',backend.status,'与前台 ID 一致',list.some(r=>r.id===ticket.id))
  await call('G15 A 删除自己的动态',A,'DELETE','discover/'+postA.id)
  await get('G15 B 读取已删动态',B,'discover/'+postA.id)
  const invite=(label,who,target)=>post(label,who,'users/'+target.user.id+'/requests',{requestId:uid(),message:'Hello'})
  await post('G14 陌生人寄信报价',A,'letters/quote',{carrier:'letter',recipientId:B.user.id})
  const first=await invite('G14 A 申请 B',A,B)
  await post('G14 B 拒绝',B,'users/me/requests/'+first.id+'/reject',{})
  await invite('G14 再申请',A,B)
  const request=await invite('G13 A 申请 C',A,C)
  await post('G13 C 接受',C,'users/me/requests/'+request.id+'/accept',{})
  const quote={recipientId:C.user.id,carrier:'letter'}
  await post('G13 成为好友后报价',A,'letters/quote',quote)
  const fly={recipientId:C.user.id,carrier:'bat',body:'Hello',expectedPrice:10,requestId:uid(),paper:'classic'}
  await post('G19 零余额蝙蝠',A,'letters',fly)
  const app=(await one(db,'SELECT id FROM App WHERE publicId=?',[mainId])).id
  // 仅在即将销毁的临时库构造消费前余额，不模拟支付。
  await db.execute("INSERT INTO wallets(id,app_id,user_id,balance,currency,updated_at) VALUES (?,?,?,220,'COIN',NOW(3))",[uid(),app,A.user.id])
  const bat=await post('G19 蝙蝠寄出',A,'letters',{...fly,requestId:uid()})
  const afterBat=await get('G19 蝙蝠余额',A,'wallet')
  if(bat?.id) await post('G19 撤销蝙蝠',A,'letters/'+bat.id+'/cancel',{})
  const afterCancel=await get('G19 撤销后余额',A,'wallet')
  await post('G19 信纸套装',A,'letters/papers/unlock',{expectedPrice:200})
  const loginA=await post('G20 再登录',null,'auth/login',a)
  const paper=await get('G20 登录后读取信纸',loginA,'letters/papers')
  const afterPaper=await get('G19 购买后余额',loginA,'wallet')
  console.log('G19 隔离库余额',220,afterBat.balance,afterCancel.balance,afterPaper.balance,'重登已购',paper.owned)
  await call('G13 C 拉黑 A',C,'PUT','users/'+A.user.id+'/block',{})
  await post('G13 被拉黑后报价',A,'letters/quote',quote)
  await call('G13 解除拉黑',C,'DELETE','users/'+A.user.id+'/block')
  await post('G13 解黑后报价',A,'letters/quote',quote)
  await invite('G13 解黑后重新申请',A,C)
  await get('G13 解黑后资料页',C,'users/'+A.user.id)
  await get('G13 解黑后好友页',C,'users/me/friends')
  const receipt=await post('G24 C 请求销户',C,'users/me/delete',{confirm:true,password:c.password})
  await get('G24 老会话',C,'users/me')
  await post('G24 再次登录',null,'auth/login',c)
  await get('G24 A 读取已注销者资料',A,'users/'+C.user.id)
  const userRow=await one(db,'SELECT status, deleted_at FROM User WHERE id=?',[C.user.id])
  console.log('G24 注销单',receipt?.status,'用户状态',userRow?.status,'记录存在',!!userRow,'删除时间为空',!userRow?.deleted_at)
  const start=Date.parse('2026-03-07T16:00Z')
  for(const [label,actual,expected] of [
    ['D01 纽约夏令时',arrival('letter',start,'America/New_York'),Date.parse('2026-03-08T13:00Z')],
    ['D02 悄悄话',arrival('whisper',start,'UTC'),start+6*3600000],
    ['D04 信鸽同城',arrival('pigeon',start,'UTC','tokyo','tokyo'),start+2*3600000],
    ['D04 信鸽远距',arrival('pigeon',start,'UTC','tokyo','london'),start+12*3600000],
    ['D05 蝙蝠跨白天',arrival('bat',Date.parse('2026-01-01T05:15Z'),'UTC'),Date.parse('2026-01-01T19:15Z')],
    ['D05 蝙蝠日间',arrival('bat',Date.parse('2026-01-01T06:00Z'),'UTC'),Date.parse('2026-01-01T20:00Z')]
  ]) {
    console.log(label,new Date(actual).toISOString(),actual===expected?'符合预期':'偏差')
    assert.equal(actual,expected)
  }
}
await checkDoemet()
console.log('独立数据库已回收')
JS
} | node --input-type=module

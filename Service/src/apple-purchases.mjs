import { fail, field } from './core.mjs'

const productionURL = 'https://buy.itunes.apple.com/verifyReceipt'
const sandboxURL = 'https://sandbox.itunes.apple.com/verifyReceipt'

async function checkReceipt(url, receipt) {
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ 'receipt-data': receipt }),
      redirect: 'error',
      signal: AbortSignal.timeout(5000)
    })
    if (response.ok) return await response.json()
  } catch {
    // 不记录票据。未拿到可核对的结果时由原交易重试。
  }
  fail(503, 'APPLE_VERIFICATION_UNAVAILABLE', '暂时无法向 Apple 核对交易')
}

export async function verifyApplePurchase(body, userId) {
  const transactionId = field(body.transactionId, 64)
  const productId = field(body.productId, 191)
  const receipt = field(body.receipt, 1000000)
  if (!/^\d+$/.test(transactionId) || !/^[a-zA-Z0-9._-]+$/.test(productId) ||
      receipt.length % 4 !== 0 || !/^[a-zA-Z0-9+/]+={0,2}$/.test(receipt)) {
    fail(422, 'INVALID_PURCHASE', '交易数据格式错误')
  }

  // 环境由 Apple 判定。沙盒回执禁止写入正式钱包。
  let response = await checkReceipt(productionURL, receipt)
  const sandbox = response?.status === 21007
  if (sandbox) response = await checkReceipt(sandboxURL, receipt)
  const status = response?.status
  if (!Number.isInteger(status) || status === 21005 || status === 21009 ||
      (status >= 21100 && status <= 21199) || response['is-retryable'] === true || response['is-retryable'] === 1) {
    fail(503, 'APPLE_VERIFICATION_UNAVAILABLE', '稍后重试验单')
  }
  const app = response?.receipt
  if (status !== 0 || response.environment !== (sandbox ? 'Sandbox' : 'Production') ||
      app?.bundle_id !== 'com.doemet.app' || (!sandbox && String(app.app_item_id ?? app.adam_id) !== '6852989426')) {
    fail(422, 'INVALID_RECEIPT', '无法确认当前应用的交易')
  }
  const items = Array.isArray(app.in_app) ? app.in_app : []
  let item = items.find(row => row.transaction_id === transactionId)
  // StoreKit 队列编号有时与收据不同。只接受同一商品、同一购买秒内唯一的记录，仍须核对 Apple 返回的账号。
  if (!item && Number.isSafeInteger(body.purchasedAtMs) && body.purchasedAtMs > 0) {
    const candidates = items.filter(row => row.product_id === productId &&
      Math.floor(Number(row.purchase_date_ms) / 1000) === Math.floor(body.purchasedAtMs / 1000))
    if (candidates.length === 1) item = candidates[0]
  }
  if (!item) fail(422, 'RECEIPT_OUTDATED', '请更新收据后重试')
  const verifiedId = item.transaction_id
  const latest = Array.isArray(response.latest_receipt_info) && response.latest_receipt_info.find(
    row => row.transaction_id === verifiedId && row.product_id === productId
  )
  const token = item.app_account_token ?? latest?.app_account_token
  if (typeof verifiedId !== 'string' || !/^\d{1,64}$/.test(verifiedId) ||
      item.product_id !== productId || item.original_transaction_id !== verifiedId ||
      String(item.quantity) !== '1' || item.cancellation_date || item.cancellation_date_ms ||
      item.cancellation_reason || item.expires_date_ms || item.in_app_ownership_type === 'FAMILY_SHARED' ||
      latest?.cancellation_date || latest?.cancellation_date_ms || latest?.cancellation_reason ||
      (latest?.app_account_token && String(latest.app_account_token).toLowerCase() !== userId.toLowerCase()) ||
      typeof token !== 'string' || token.toLowerCase() !== userId.toLowerCase()) {
    fail(422, 'INVALID_PURCHASE', '交易与当前账号或商品不匹配')
  }
  // 队列编号只用于通知原生层结束对应交易，记账必须以收据交易号为准。
  return { transactionId, verifiedId, productId, userId, sandbox }
}

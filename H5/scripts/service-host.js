import dns from 'node:dns'

export const serviceHost = 'clientbackend.doemetbright.online'

// macOS 偶尔无法从系统缓存解析域名。仅为正式服务再查一次 DNS 的 A 记录。
// 只替换建连地址，HTTPS 和 WSS 仍校验原域名的证书，业务请求不会重复发送。
export function lookupService(host, options, callback) {
  dns.lookup(host, options, (error, address, family) => {
    const retry = error?.code === 'ENOTFOUND' || error?.code === 'EAI_AGAIN'
    if (!retry || host !== serviceHost || options.family === 6) {
      callback(error, address, family)
      return
    }
    dns.resolve4(host, (dnsError, addresses) => {
      if (dnsError || !addresses.length) {
        callback(dnsError || error)
        return
      }
      if (options.all) callback(null, addresses.map(address => ({ address, family: 4 })))
      else callback(null, addresses[0], 4)
    })
  })
}

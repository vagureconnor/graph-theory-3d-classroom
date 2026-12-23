// 投票接口：公网部署（Cloudflare Pages + D1）与局域网服务接口一致。
// 讲台以单文件（file:）在本机打开时，自动连公网后端，学生扫码进公网学生页；
// 从局域网服务或公网域名打开时，用同源接口。
export const PUBLIC_ORIGIN = 'https://graph-theory-3d.pages.dev'
export const API_BASE = location.protocol === 'file:' ? PUBLIC_ORIGIN : ''
export async function rpc(name, args = {}) {
  const r = await fetch(API_BASE + '/api/' + name, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(args),
    signal: AbortSignal.timeout(6500),
  })
  const data = await r.json().catch(() => null)
  if (!r.ok || !data) throw new Error(data?.error || '无法连接课堂服务')
  return data
}

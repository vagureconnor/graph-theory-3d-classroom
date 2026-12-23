import { createServer } from 'node:http'
import { randomInt, randomBytes } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { networkInterfaces } from 'node:os'
import { execFile } from 'node:child_process'
import { question } from './public/content.js'

const read = (path) => readFileSync(new URL(path, import.meta.url))
const deck = read('../graph-theory-3d-ppt.html')
const pages = new Map(
  ['/', '/graph-theory-3d-ppt.html', '/host', '/present', '/board.html', '/office-board.html'].map((k) => [
    k,
    deck,
  ]),
)
for (const f of ['style.css', 'backend.js', 'index.html', 'app.js'])
  pages.set('/' + f, read('./public/' + f))
pages.set('/join', pages.get('/index.html'))
pages.set('/join/', pages.get('/index.html'))
const token = () => randomBytes(24).toString('hex')
const ttl = 12 * 60 * 60 * 1000
const { title, prompt, context, compare, options, answer, analyses } = question
const promptData = { title, prompt, context, compare, options }
function startRound(room) {
  room.round++
  room.phase = 'voting'
  room.counts = options.map(() => 0)
  room.voted = 0
}
function snapshot(r, participant) {
  const info = r.members.get(participant)
  return {
    room: r.room,
    round: r.round,
    phase: r.phase,
    participants: r.members.size,
    voted: r.voted,
    myVote: info?.round === r.round ? info.choice : null,
    joined: !!info,
    question: promptData,
    ...(r.phase === 'results' ? { counts: r.counts, answer, analyses } : {}),
  }
}
function reply(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' })
  res.end(JSON.stringify(data))
}
export function classroom() {
  const rooms = new Map()
  const expiry = setInterval(() => {
    for (const [id, r] of rooms) if (Date.now() - r.created > ttl) rooms.delete(id)
  }, 60000)
  expiry.unref()
  const server = createServer(async (req, res) => {
    res.setHeader('Cache-Control', 'no-store')
    res.setHeader('X-Content-Type-Options', 'nosniff')
    res.setHeader('Referrer-Policy', 'no-referrer')
    const fail = (status, error) => reply(res, status, { error })
    const ok = (data) => reply(res, 200, data)
    const path = req.url.split('?')[0]
    if (req.method === 'GET' || req.method === 'HEAD') {
      if (path === '/health') return ok({ ok: true })
      if (!pages.has(path)) return fail(404, '页面不存在')
      const type = path.endsWith('.js')
        ? 'text/javascript'
        : path.endsWith('.css')
          ? 'text/css'
          : 'text/html'
      res.setHeader('Content-Type', type + '; charset=utf-8')
      return res.end(pages.get(path))
    }
    if (req.method !== 'POST' || !path.startsWith('/api/')) return fail(405, '请求方式不支持')
    if (req.headers['content-type']?.split(';')[0] !== 'application/json') return fail(415, '请使用 JSON')
    let data
    try {
      let raw = ''
      for await (const chunk of req) {
        raw += chunk
        if (raw.length > 4096) return fail(413, '请求过长')
      }
      data = JSON.parse(raw)
      if (!data || typeof data !== 'object') return fail(400, '请求无效')
    } catch {
      return fail(400, '请求无效')
    }
    if (path === '/api/create') {
      if (rooms.size >= 1000) return fail(429, '房间已满')
      let room
      do {
        room = String(randomInt(100000, 1000000))
      } while (rooms.has(room))
      const r = { room, host: token(), created: Date.now(), round: 0, members: new Map() }
      startRound(r)
      rooms.set(room, r)
      return ok({ ...snapshot(r), host: r.host })
    }
    const r = rooms.get(data.room)
    if (!r) return fail(404, '房间不存在或已过期')
    const { participant, choice, round } = data
    const respond = () => ok(snapshot(r, participant))
    if (path === '/api/state') return respond()
    if (path === '/api/join') {
      if (r.members.size >= 1000) return fail(429, '本房间人数已满')
      const id = token()
      r.members.set(id, {})
      return ok({ ...snapshot(r, id), participant: id })
    }
    if (path === '/api/vote') {
      const who = r.members.get(participant)
      if (!who) return fail(403, '请重新加入课堂')
      if (round !== r.round || r.phase !== 'voting') return fail(409, '本轮投票已结束')
      if (!Number.isInteger(choice) || choice < 0 || choice >= options.length) return fail(400, '选项无效')
      if (who.round === r.round) return fail(409, '本轮已投票')
      who.choice = choice
      who.round = round
      r.counts[choice]++
      r.voted++
      return respond()
    }
    if (path === '/api/control') {
      if (data.host !== r.host) return fail(403, '请在创建房间的浏览器中操作')
      if (round !== r.round) return fail(409, '轮次已更新')
      if (data.action === 'end' && r.phase === 'voting') r.phase = 'results'
      else if (data.action === 'restart' && r.phase === 'results') startRound(r)
      else return fail(409, '请确认当前投票阶段')
      return respond()
    }
    return fail(404, '接口不存在')
  })
  server.on('close', () => clearInterval(expiry))
  return server
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const host = process.env.HOST || '127.0.0.1'
  const port = Number(process.env.PORT || 4173)
  classroom().listen(port, host, () => {
    const url = 'http://' + (host === '0.0.0.0' ? '127.0.0.1' : host) + ':' + port + '/'
    console.log('电脑放映  ' + url)
    if (process.platform === 'darwin' && process.argv.includes('--open'))
      execFile('open', [url], (err) => {
        if (err) console.log('请在浏览器手动打开上方地址。')
      })
    if (host === '0.0.0.0')
      for (const item of Object.values(networkInterfaces()).flat()) {
        if (item.family === 'IPv4' && !item.internal)
          console.log('同网段候选地址  http://' + item.address + ':' + port + '/')
      }
  })
}

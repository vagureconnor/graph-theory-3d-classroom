// 公网投票后端：Cloudflare Pages Functions + D1。
// 与 quiz-system/server.mjs（局域网版）接口完全一致，讲台单文件与手机端共用。
import { question } from '../../quiz-system/public/content.js'

const { title, prompt, context, compare, options, answer, analyses } = question
const promptData = { title, prompt, context, compare, options }
const TTL = 12 * 60 * 60 * 1000
const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
}
const reply = (status, data) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...CORS },
  })
const token = () => [...crypto.getRandomValues(new Uint8Array(24))].map((b) => b.toString(16).padStart(2, '0')).join('')

async function snapshot(db, roomRow, participant) {
  const members = await db.prepare('SELECT COUNT(*) AS n FROM members WHERE room=?').bind(roomRow.room).first()
  const votedRow = await db.prepare('SELECT COUNT(*) AS n FROM members WHERE room=? AND round=?').bind(roomRow.room, roomRow.round).first()
  let myVote = null, joined = false
  if (participant) {
    const me = await db.prepare('SELECT round, choice FROM members WHERE room=? AND participant=?').bind(roomRow.room, participant).first()
    if (me) { joined = true; if (me.round === roomRow.round) myVote = me.choice }
  }
  const out = {
    room: roomRow.room, round: roomRow.round, phase: roomRow.phase,
    participants: members.n, voted: votedRow.n, myVote, joined, question: promptData,
  }
  if (roomRow.phase === 'results') {
    const rows = await db.prepare('SELECT choice, COUNT(*) AS n FROM members WHERE room=? AND round=? GROUP BY choice').bind(roomRow.room, roomRow.round).all()
    out.counts = options.map((_, i) => rows.results.find((r) => r.choice === i)?.n || 0)
    out.answer = answer
    out.analyses = analyses
  }
  return out
}

export async function onRequest(context) {
  const { request, env, params } = context
  if (request.method === 'OPTIONS') return new Response(null, { headers: CORS })
  if (request.method !== 'POST') return reply(405, { error: '请求方式不支持' })
  const db = env.DB
  if (!db) return reply(500, { error: '投票数据库未绑定' })
  let data
  try { data = await request.json() } catch { return reply(400, { error: '请求无效' }) }
  if (!data || typeof data !== 'object') return reply(400, { error: '请求无效' })
  const action = params.action
  await db.batch([
    db.prepare('CREATE TABLE IF NOT EXISTS rooms (room TEXT PRIMARY KEY, host TEXT NOT NULL, round INTEGER NOT NULL, phase TEXT NOT NULL, created INTEGER NOT NULL)'),
    db.prepare('CREATE TABLE IF NOT EXISTS members (room TEXT NOT NULL, participant TEXT NOT NULL, round INTEGER, choice INTEGER, PRIMARY KEY (room, participant))'),
  ])

  if (action === 'create') {
    const now = Date.now()
    await db.prepare('DELETE FROM members WHERE room IN (SELECT room FROM rooms WHERE created < ?)').bind(now - TTL).run()
    await db.prepare('DELETE FROM rooms WHERE created < ?').bind(now - TTL).run()
    const cnt = await db.prepare('SELECT COUNT(*) AS n FROM rooms').first()
    if (cnt.n >= 1000) return reply(429, { error: '房间已满' })
    for (let tries = 0; tries < 20; tries++) {
      const room = String(100000 + Math.floor(Math.random() * 900000))
      const host = token()
      try {
        await db.prepare('INSERT INTO rooms (room, host, round, phase, created) VALUES (?,?,1,?,?)').bind(room, host, 'voting', now).run()
        const row = { room, host, round: 1, phase: 'voting', created: now }
        return reply(200, { ...(await snapshot(db, row)), host })
      } catch (e) { if (!String(e).includes('UNIQUE')) throw e }
    }
    return reply(429, { error: '房间已满' })
  }

  const r = await db.prepare('SELECT * FROM rooms WHERE room=?').bind(String(data.room || '')).first()
  if (!r) return reply(404, { error: '房间不存在或已过期' })
  const { participant, choice, round } = data

  if (action === 'state') return reply(200, await snapshot(db, r, participant))

  if (action === 'join') {
    const cnt = await db.prepare('SELECT COUNT(*) AS n FROM members WHERE room=?').bind(r.room).first()
    if (cnt.n >= 1000) return reply(429, { error: '本房间人数已满' })
    const id = token()
    await db.prepare('INSERT INTO members (room, participant, round, choice) VALUES (?,?,NULL,NULL)').bind(r.room, id).run()
    return reply(200, { ...(await snapshot(db, r, id)), participant: id })
  }

  if (action === 'vote') {
    if (round !== r.round || r.phase !== 'voting') return reply(409, { error: '本轮投票已结束' })
    if (!Number.isInteger(choice) || choice < 0 || choice >= options.length) return reply(400, { error: '选项无效' })
    const me = await db.prepare('SELECT round FROM members WHERE room=? AND participant=?').bind(r.room, String(participant || '')).first()
    if (!me) return reply(403, { error: '请重新加入课堂' })
    if (me.round === r.round) return reply(409, { error: '本轮已投票' })
    const res = await db.prepare('UPDATE members SET round=?, choice=? WHERE room=? AND participant=? AND (round IS NULL OR round<>?)')
      .bind(r.round, choice, r.room, participant, r.round).run()
    if (!res.meta.changes) return reply(409, { error: '本轮已投票' })
    return reply(200, await snapshot(db, r, participant))
  }

  if (action === 'control') {
    if (data.host !== r.host) return reply(403, { error: '请在创建房间的浏览器中操作' })
    if (round !== r.round) return reply(409, { error: '轮次已更新' })
    if (data.action === 'end' && r.phase === 'voting') {
      await db.prepare("UPDATE rooms SET phase='results' WHERE room=?").bind(r.room).run()
      r.phase = 'results'
    } else if (data.action === 'restart' && r.phase === 'results') {
      await db.prepare("UPDATE rooms SET phase='voting', round=round+1 WHERE room=?").bind(r.room).run()
      r.phase = 'voting'; r.round++
    } else return reply(409, { error: '请确认当前投票阶段' })
    return reply(200, await snapshot(db, r, participant))
  }

  return reply(404, { error: '接口不存在' })
}

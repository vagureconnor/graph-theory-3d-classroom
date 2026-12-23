import { test } from 'node:test'
import assert from 'node:assert/strict'
import { classroom } from '../server.mjs'

test('讲台、只读看板和手机完成两轮真实投票', async (t) => {
  const server = classroom()
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  t.after(() => server.close())
  const root = 'http://127.0.0.1:' + server.address().port
  async function send(action, body = {}, status = 200) {
    const res = await fetch(root + '/api/' + action, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    assert.equal(res.status, status)
    return res.json()
  }
  for (const path of ['/', '/join', '/board.html', '/host', '/present', '/office-board.html', '/health']) {
    const res = await fetch(root + path)
    assert.equal(res.status, 200)
    await res.text()
  }
  const { room, host, round } = await send('create')
  const state = () => send('state', { room })
  assert.equal((await state()).counts, undefined)
  assert.equal((await state()).answer, undefined)
  assert.equal((await state()).host, undefined)
  const users = await Promise.all(Array.from({ length: 64 }, () => send('join', { room })))
  const vote = (i, choice, status = 200) =>
    send('vote', { room, round, participant: users[i].participant, choice }, status)
  await vote(0, -1, 400)
  await Promise.all(users.map((u, i) => vote(i, i % 4)))
  await vote(0, 3, 409)
  assert.equal((await state()).voted, 64)
  const result = await send('control', { room, round, host, action: 'end' })
  assert.deepEqual(result.counts, [16, 16, 16, 16])
  assert.equal(result.answer, 2)
  assert.equal(result.question.title, '微信好友悖论')
  assert.equal(result.question.compare.length, 2)
  assert.match(result.analyses[result.answer], /500 份好友名单/)
  await vote(1, 1, 409)
  const next = await send('control', { room, round, host, action: 'restart' })
  assert.equal(next.round, round + 1)
  assert.equal(next.voted, 0)
  assert.equal(next.participants, 64)
  await vote(1, 1, 409)
  assert.equal(
    (await send('vote', { room, round: next.round, participant: users[0].participant, choice: 2 })).myVote,
    2,
  )
  const separate = await send('create')
  assert.equal(separate.voted, 0)
})

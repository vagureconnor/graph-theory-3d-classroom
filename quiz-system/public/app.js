import { rpc } from './backend.js'

const room = new URLSearchParams(location.search).get('room')
const app = document.querySelector('#app'),
  notice = document.querySelector('#notice')
const letters = 'ABCD'
let participant,
  selection = null,
  snapshot,
  last = '',
  inflight = false,
  timer

function scanAgain() {
  app.innerHTML = '<h1>请扫描大屏上的二维码</h1><p>老师发起投票后，扫码就能答题。</p>'
  notice.textContent = ''
}
function render(s) {
  const { question: q, myVote, phase, voted } = s
  const revealed = phase === 'results',
    locked = typeof myVote === 'number'
  const desc = revealed ? '全班投票结果' : locked ? '已投票，等待揭晓' : '课堂投票 · 单选'
  app.innerHTML = `<div class="eyebrow">${desc}　/　第 ${s.round} 轮</div>
    <h1>${q.title}</h1><p>${q.context}</p>
    <div class="compare">${q.compare.map((v, i) => `<div><b>${'①②'[i]}</b>${v}</div>`).join('')}</div>
    <h2>${q.prompt}</h2>
    <div class="options">${q.options
      .map((o, i) => {
        const active = locked ? i === myVote : i === selection
        const pct = revealed && voted ? Math.round((s.counts[i] * 100) / voted) : 0
        return `<button class="option ${active ? 'picked' : ''} ${s.answer === i ? 'correct' : ''}" data-choice="${i}" aria-pressed="${active}" ${locked || revealed ? 'disabled' : ''}>
        <b>${letters[i]}</b><span><span>${o.replace('，', '，</span><span>')}</span></span>${revealed ? `<i>${s.counts[i]} 票</i><em style="transform:scaleX(${pct / 100})"></em>` : ''}</button>`
      })
      .join('')}</div>
    ${
      revealed
        ? `<article><strong>答案 ${letters[s.answer]}　·　${locked ? '你选了 ' + letters[myVote] : '本轮未投票'}　·　共 ${voted} 票</strong>
      <p>例如，小王有 3 位好友，他们分别有 3、6、3 位好友。</p>
      <div class="mean">小王 3　＜　好友平均 (3 + 6 + 3) ÷ 3 = 4</div>
      <p>${s.analyses[s.answer]}</p>
      <div class="frequency"><span>500 次</span><i></i><span>5 次</span><i></i></div>
      <p>这是常见趋势，具体到每个人，结果也可能相反。</p>
      ${locked && myVote !== s.answer ? `<p>${s.analyses[myVote]}</p>` : ''}</article>`
        : locked
          ? `<article><strong>已提交 ${letters[myVote]}</strong><p>老师揭晓后，这里会自动显示答案。</p></article>`
          : `<button class="send" id="send" ${selection === null ? 'disabled' : ''}>提交选择</button>`
    }`
  if (locked || revealed) return
  const send = document.querySelector('#send')
  for (const b of app.querySelectorAll('.option'))
    b.onclick = () => {
      selection = Number(b.dataset.choice)
      for (const el of app.querySelectorAll('.option')) {
        el.classList.toggle('picked', el === b)
        el.setAttribute('aria-pressed', el === b)
      }
      send.disabled = false
      send.textContent = '提交选择 ' + letters[selection]
    }
  send.onclick = () => update(true)
}
async function update(submit = false) {
  if (inflight) {
    if (submit) pending = true
    return
  }
  clearTimeout(timer)
  inflight = true
  const send = app.querySelector('#send')
  if (submit && send) {
    send.disabled = true
    send.textContent = '正在提交…'
  }
  let waiting = true
  try {
    let s = await rpc(submit ? 'vote' : 'state', {
      room,
      participant,
      round: snapshot?.round,
      choice: selection,
    })
    if (!s.joined) {
      s = await rpc('join', { room })
      participant = s.participant
      try {
        localStorage.setItem('participant:' + room, participant)
      } catch {}
    }
    if (s.round !== snapshot?.round) selection = null
    const stamp = [s.round, s.phase, s.myVote].join('/')
    if (last !== stamp) {
      render(s)
      last = stamp
    }
    snapshot = s
    notice.textContent = ''
  } catch (e) {
    if (e.message.includes('房间不存在')) {
      waiting = false
      scanAgain()
    } else {
      notice.textContent = '正在重新连接。' + (submit ? '提交状态待确认，请稍候。' : '')
      if (submit) last = ''
    }
  } finally {
    inflight = false
    if (waiting) {
      if (pending && snapshot?.phase === 'voting' && selection !== null) {
        pending = false
        update(true)
      } else {
        pending = false
        timer = setTimeout(update, 1800)
      }
    }
  }
}
let pending = false
if (!/^[1-9]\d{5}$/.test(room || '')) scanAgain()
else {
  try {
    participant = localStorage.getItem('participant:' + room)
  } catch {}
  update()
}

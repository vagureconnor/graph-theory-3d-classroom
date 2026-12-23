// 首次进入题目时创建投票；揭晓后回到投票停点，自动开启新一轮并重新显示二维码。
const liveKeys = new Map()
function poll(s) {
  const letters = 'ABCD'
  let room = new URLSearchParams(location.search).get('room') || ''
  const screenOnly = ['/present', '/board.html', '/office-board.html'].includes(location.pathname)
  const loopback = ['localhost', '0.0.0.0', '[::]', '[::1]'].includes(location.hostname) ||
    /^127\./.test(location.hostname)
  const fromFile = location.protocol === 'file:'
  let local = !room && beat > 0
  let host, state, timer, closed, checking = 0, qr = '', reopening = false
  const reloaded = performance.getEntriesByType?.('navigation')[0]?.type === 'reload'
  if (room && !screenOnly) {
    try { host = liveKeys.get(room) || localStorage.getItem('host:' + room) } catch {}
  }
  s.innerHTML = `<div class="question"><h1>${question.title}</h1><p class="scenario">${question.context}</p>
    <div class="compare">${question.compare.map((q, i) => `<div><b>${'①②'[i]}</b>${q}</div>`).join('')}</div>
    <h2>${question.prompt}</h2>
    <div class="votes">${question.options
      .map(
        (o, i) => `<div class="choice" data-letter="${letters[i]}"><b>${letters[i]}</b>
      <span>${o}</span><i></i><em></em></div>`,
      )
      .join('')}</div>
    <div class="reply" aria-live="polite"></div>
    <div class="stats"></div></div>
    <figure class="viz board"><div class="display">
      <div class="layer diagramLayer">${friendDiagram()}</div>
      <div class="layer qrLayer"><img class="join" alt="手机扫码参与课堂投票"></div>
    </div></figure>`
  const stats = $('.stats', s), display = $('.display', s), reply = $('.reply', s)
  const diagram = $('.diagramLayer', s), qrImg = $('.join', s)
  const url = () => (fromFile ? PUBLIC_ORIGIN : location.origin) + '/join/?room=' + room
  function tally() {
    stats.innerHTML = state ? `第 ${state.round} 轮　·　<b>${state.voted}</b> 已投 / ${state.participants} 已加入` : ''
  }
  function show(i) {
    // 刷新带场次的链接时，先等课堂状态，避免投票期间短暂露出答案。
    if (!local && !state) i = 0
    const results = state?.phase === 'results'
    const scan = !i && !local && (fromFile || !loopback)
    // 揭晓后回到投票停点：自动开启新一轮，二维码随即重新可用（刷新页面不重开，保住结果）。
    if (!i && results && host && !screenOnly && !reopening && !reloaded) {
      reopening = true
      refresh('restart').finally(() => { reopening = false; if (!closed && !beat) show(0) })
    }
    $$('.choice', s).forEach((el, k) => {
      const count = state?.counts?.[k] || 0
      el.classList.toggle('right', i > 0 && k === question.answer)
      el.classList.toggle('wrong', i > 0 && k !== question.answer)
      $('i', el).textContent = i && results ? count + ' 票' : ''
      $('em', el).style.transform = `scaleX(${i && state?.voted ? count / state.voted : 0})`
    })
    tally()
    if (i) {
      reply.innerHTML = `<div class="answer"><b>答案 ${letters[question.answer]}</b>　<span></span></div>`
      display.classList.remove('showQR')
      explainFriends(diagram, $('.answer span', s), i)
      change(reply)
    } else {
      if (scan && qr) {
        if (qrImg.getAttribute('src') !== qr) qrImg.src = qr
        display.classList.add('showQR')
      } else {
        display.classList.remove('showQR')
        if (!$('[data-person]', diagram) || $('.friends', diagram)) diagram.innerHTML = friendDiagram()
      }
      reply.innerHTML = reopening ? '正在开启新一轮投票…' :
        results && !host ? '本轮已结束　·　题目回顾' :
        local ? '先独立判断，再比较这两组数字。' :
        !state ? '正在连接课堂…' :
        loopback ? '本机预览　·　请用局域网地址放映，以便手机扫码。' :
        '<b class="accent">手机扫码投票</b>　选一项，点「提交选择」。'
    }
  }
  async function refresh(action) {
    const request = ++checking
    clearTimeout(timer)
    const prev = state
    try {
      const control = action === 'end' || action === 'restart'
      const data = await rpc(control ? 'control' : action, {
        room, host: control ? host : undefined, action, round: state?.round,
      })
      if (request !== checking || closed) return false
      if (data.host) {
        room = data.room
        host = data.host
        liveKeys.set(room, host)
        try { localStorage.setItem('host:' + room, host) } catch {}
        const here = new URL(location.href)
        here.searchParams.set('room', room)
        try { history.replaceState(null, '', here) } catch {}
      }
      if (!qr && room && (fromFile || !loopback)) qr = await window.generateClassroomQR(url())
      if (closed || request !== checking) return false
      state = data
      if (action === 'end') return true
      if (!prev || prev.phase !== state.phase || prev.round !== state.round) {
        if (state.phase === 'voting' && beat > 0) go(2)
        else if (state.phase === 'results' && !beat && (screenOnly || prev?.phase === 'voting')) go(2, 1)
        else show(beat)
      } else tally()
    } catch (e) {
      if (closed || request !== checking) return false
      if (!state || e.message.includes('不存在')) {
        local = true
        state = null
        show(beat)
        if (!beat) reply.textContent = '投票服务不可用，已切换为离线讲解。'
      } else stats.textContent = '网络中断，正在重连。'
    } finally {
      if (!closed && request === checking && !local && (state?.phase === 'voting' || screenOnly))
        timer = setTimeout(() => refresh('state'), 1500)
    }
    return false
  }
  s.show = show
  s.leave = () => { closed = true; clearTimeout(timer) }
  if (screenOnly && !room) local = true
  if (local) return
  const ready = refresh(room ? 'state' : 'create')
  s.beforeNext = async () => {
    s.locked = true
    if (!state) await ready
    const proceed = !closed && (local || state?.phase === 'results' || (host && await refresh('end')))
    s.locked = false
    return proceed
  }
}

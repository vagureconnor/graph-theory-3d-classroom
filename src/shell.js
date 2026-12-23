const $ = (s, root = document) => root.querySelector(s)
const $$ = (s, root = document) => [...root.querySelectorAll(s)]
const pad = (n) => String(n).padStart(2, '0')
const clamp = (x, a, b) => Math.min(b, Math.max(a, x))
const INK = '#f0f8ff',
  SOFT = '#b4cbd9',
  DIM = '#698ba1',
  TEAL = '#71efdf',
  GOLD = '#ffb369',
  RED = '#ff8f80'
const icons = {
  arrow: 'M3 12H21M14 5L21 12L14 19',
  full: 'M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6',
  shrink: 'M9 3v6H3M15 3v6h6M21 15h-6v6M9 21v-6H3',
}
const icon = (name) =>
  `<svg viewBox="0 0 24 24" aria-hidden="true" class="icon" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[name]}"/></svg>`
const stage = (title, left, art, other = '') =>
  `<div class="spread ${other}"><div class="copy"><h1>${title}</h1>${left}</div><figure class="viz">${art}</figure></div>`
const svg = (w, h, body, label = '') =>
  `<svg viewBox="0 0 ${w} ${h}" class="diagram" role="img" aria-label="${label}">${body}</svg>`
const txt = (x, y, s, color = SOFT, size = 18, weight = 500, anchor = 'middle') =>
  `<text x="${x}" y="${y}" fill="${color}" font-size="${size}" font-weight="${weight}" dominant-baseline="central" text-anchor="${anchor}">${s}</text>`
const circle = (x, y, r, c, attributes = '') =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${attributes}/>`
const line = (d, c = DIM, w = 2, attributes = '') =>
  `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" pathLength="1" ${attributes}/>`
function pathLight(d, c = TEAL, w = 4, delay = 0) {
  return (
    line(d, c, w, `class="draw lit" style="animation-delay:${delay}s;color:${c}"`) +
    line(d, '#fff', w * 0.72, `class="trace" style="animation-delay:${delay}s"`)
  )
}
function point(x, y, r, s, c = TEAL, on = true) {
  const ink = on ? '#061627' : INK
  return (
    '<g class="pin">' + circle(x, y, r * 1.6, 'url(#aura)', `opacity="${on ? '.34' : '.09'}"`) +
    circle(x, y + 2, r + 2, '#071724', `stroke="${c}" stroke-opacity=".3"`) +
    circle(x, y, r, on ? c : 'url(#enamel)', `stroke="${c}" stroke-width="1.8"`) +
    circle(x, y, r - 1, 'url(#facet)', `opacity="${on ? '.67' : '.21'}"`) +
    txt(x, y, s, ink, r * (String(s).length > 1 ? 0.59 : 0.88), 650) + '</g>'
  )
}
// 外圈的短弧与实际度数一一对应。
function degreeRing(x, y, r, count, c) {
  const arc = 2 * Math.PI * r / count
  return circle(x, y, r, 'none', `stroke="${c}" stroke-width="3" stroke-dasharray="${arc - 8} 8" transform="rotate(-90 ${x} ${y})" stroke-linecap="round"`)
}
function arrow(d, col, width = 2, active = false, dash = false) {
  return (
    line(
      d,
      col,
      width,
      `marker-end="url(#head${col.slice(1)})" ${dash ? 'stroke-dasharray=".04 .04"' : ''}`,
    ) + (active ? line(d, INK, width * 0.8, 'class="trace"') : '')
  )
}
function markers() {
  return (
    '<defs>' +
    [TEAL, RED, GOLD, DIM, SOFT]
      .map(
        (c) =>
          `<marker id="head${c.slice(1)}" viewBox="0 0 12 12" refX="10" refY="6" markerWidth="13" markerHeight="13" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path d="M0 0L12 6L0 12L3 6Z" fill="${c}"/></marker>`,
      )
      .join('') +
    '</defs>'
  )
}
function between(a, b, ra = 26, rb = 32) {
  const dx = b[0] - a[0],
    dy = b[1] - a[1],
    dist = Math.hypot(dx, dy)
  return `M${a[0] + (dx / dist) * ra} ${a[1] + (dy / dist) * ra}L${b[0] - (dx / dist) * rb} ${b[1] - (dy / dist) * rb}`
}

const pages = [
  '',
  '从数学到编程',
  question.title,
  '哥尼斯堡七桥',
  '校园图的四种存储',
  '同一张图，三种算法',
  '状态空间与隐式搜索',
  '汇率与负权环',
  '分层图最短路',
  '求职匹配与最大流',
  '图像分割与最小割',
  '矩阵、特征向量与半环',
  'P 与 NP 的边界',
  '多项式时间规约',
  '我们身边的图',
  '建模三问',
  '致谢',
]
const part = (i) =>
  i === 1
    ? ''
    : i <= 3
      ? '01　从好友关系到七座桥'
      : i <= 5
        ? '02　把图写进内存'
        : i <= 10
          ? '03　当图不再是地图'
          : i <= 14
            ? '04　代数与计算的边界'
            : i === 15 ? '05　建模三问' : ''

const deck = $('#deck')
const still = matchMedia('(prefers-reduced-motion: reduce)').matches
// 每个停点只响应一次翻页。停点内的路径推演自动播放，倒退时直接看结果。
const cues = [
  [],
  ['从数学到编程'],
  ['微信好友悖论', '小王的视角', '小林的视角', '重复出现', '抽象成图'],
  ['哥尼斯堡七桥', '只保留连接', '顶点的度'],
  ['邻接矩阵', '带权矩阵', '邻接表', '边数组'],
  ['BFS', 'Dijkstra', 'Kruskal', '隔离宿舍 F'],
  ['水杯量水', '狼羊菜过河'],
  ['汇率连乘', '负对数求和'],
  ['没有免单券', '一张免单券', '两张免单券'],
  ['贪心分配', '寻找增广路', '完成改派'],
  ['原始图像', '像素建图', '执行最小割'],
  ['矩阵幂 · 走到 3', '矩阵幂 · 回到 1', 'PageRank', 'Min-Plus 半环'],
  ['边与点', '两色与三色', '连通与巡回'],
  ['航班排班', '电路可满足性', '扫雷局面判定', '蛋白质格点折叠'],
  ['互联网', '注意力', '神经网络'],
  ['建模三问'],
  ['致谢'],
]
let cur = 0, beat = 0, scene
function change(el) {
  if (!still) el.animate([{ opacity: .15, transform: 'translateY(.45rem)' }, { opacity: 1, transform: 'none' }],
    { duration: 440, easing: 'cubic-bezier(.2,.75,.23,1)' })
}
function sequence(s, last, render, ms, delay = 1250) {
  let i = s.back || still ? last : 0
  function frame() {
    render(i, i === last)
    if (i < last) {
      i++
      s.timer = setTimeout(frame, i === 1 ? delay : ms)
    }
  }
  frame()
}
function position() {
  const count = cues[cur].length
  $('#part').textContent = part(cur)
  $('#pn').innerHTML = `<b>${pad(cur)}</b><span>/</span>${pad(cues.length - 1)}`
  $$('#progress i').forEach((v, i) => {
    v.className = i === cur - 1 ? 'now' : i < cur - 1 ? 'seen' : ''
  })
  const title = $('.phase', scene)
  const label = title ? '' : `<span>${cues[cur][beat]}</span>`
  $('#position').innerHTML = count === 1 ? '' : `${label}${pad(beat + 1)}<i>/</i>${pad(count)}`
  if (title) {
    title.textContent = cues[cur][beat]
    change(title)
  }
  const hash = '#' + cur + (beat ? '.' + (beat + 1) : '')
  if (location.hash !== hash) history.replaceState(null, '', hash)
}
function go(n, step = 0) {
  const prev = cur, old = scene, back = n < cur || (n === cur && step < beat)
  if (n === cur && step === beat) return
  clearTimeout(old?.timer)
  endFlight?.()
  if (prev !== n) {
    old?.leave?.()
    if (old) old.inert = true
    scene = document.createElement('section')
    scene.className = 'slide'
    scene.id = 's' + n
    scene.setAttribute('aria-label', pages[n])
    deck.append(scene)
  }
  cur = n
  beat = step
  scene.back = back
  scene.dataset.cue = step
  const moving = !still && old && prev !== n
  const flight = Math.abs(prev-n) === 1 && flights[Math.min(prev,n)]
  scene.entryDelay = moving ? Math.round((flight?.[8] || 780)*.56) : 0
  scene.classList.toggle('arriving', !!scene.entryDelay)
  if (prev !== n) views[n](scene)
  scene.show?.(step)
  position()
  if (prev !== n) transition(old, scene, prev, n)
}
async function advance(dir) {
  if (scene.locked) return
  if (dir === 1 && scene.beforeNext && !(await scene.beforeNext())) return
  const k = beat + dir
  if (k >= 0 && k < cues[cur].length) go(cur, k)
  else if (k < 0 && cur > 1) go(cur - 1, cues[cur - 1].length - 1)
  else if (k >= cues[cur].length && cur < cues.length - 1) go(cur + 1)
}
function full() {
  const d = document.documentElement
  if (document.fullscreenElement || document.webkitFullscreenElement)
    (document.exitFullscreen || document.webkitExitFullscreen)?.call(document)
  else (d.requestFullscreen || d.webkitRequestFullscreen)?.call(d)?.catch(() => {})
}
function boot() {
  document.body.classList.toggle('still', still)
  const screen = $('#btnFull')
  screen.innerHTML = icon('full')
  screen.onclick = full
  document.addEventListener('fullscreenchange', () => {
    screen.innerHTML = icon(document.fullscreenElement ? 'shrink' : 'full')
    screen.title = screen.ariaLabel = document.fullscreenElement ? '退出全屏' : '全屏'
  })
  $('#progress').innerHTML = '<i></i>'.repeat(cues.length - 1)
  document.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.isComposing) return
    const dir = ['ArrowRight','PageDown','ArrowDown',' '].includes(e.key) ? 1 :
      ['ArrowLeft','PageUp','ArrowUp'].includes(e.key) ? -1 : 0
    if (!dir && e.key.toLowerCase() !== 'f') return
    e.preventDefault()
    if (!e.repeat) dir ? advance(dir) : full()
  })
  function restore() {
    const m = /^#(\d{1,2})(?:\.(\d{1,2}))?$/.exec(location.hash)
    const n = m && cues[+m[1]]?.length ? +m[1] :
      location.pathname === '/host' || new URLSearchParams(location.search).has('room') ? 2 : 1
    go(n, clamp(+(m?.[2] || 1) - 1, 0, cues[n].length - 1))
  }
  window.addEventListener('hashchange', restore)
  restore()
  // 在封面空闲时分批解码微缩地图和建筑，翻到该页时直接复用。
  const warm = Object.values(images)
  const prepare = () => {
    if (!warm.length) return
    const image = new Image()
    image.src = warm.shift()
    image.decode().catch(() => {}).then(() => setTimeout(prepare, 80))
  }
  setTimeout(prepare, 1700)
}

const legend = (...labels) =>
  `<div class="legend">${labels.map(([c, t]) => `<span><i style="color:${c}"></i>${t}</span>`).join('')}</div>`

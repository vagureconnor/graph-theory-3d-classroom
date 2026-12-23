// 用 BFS 搜索两个谜题。key 为杯中水量或四位的左右岸编码。
function puzzle(crossing) {
  const initial = crossing ? '0000' : '0,0'
  const visited = new Map([[initial, null]]),
    queue = [initial]
  function water(state) {
    const [x, y] = state.split(',').map(Number)
    const a = Math.min(x, 5 - y),
      b = Math.min(y, 3 - x)
    return [
      [x, 5, '装满 5 L 杯'],
      [3, y, '装满 3 L 杯'],
      [0, y, '倒空 3 L 杯'],
      [x, 0, '倒空 5 L 杯'],
      [x - a, y + a, '从小杯倒入大杯'],
      [x + b, y - b, '从大杯倒入小杯'],
    ].map(([u, v, d]) => [u + ',' + v, d])
  }
  function cross(state) {
    const out = []
    for (let k = 0; k < 4; k++) {
      if (state[k] !== state[0]) continue
      const bits = [...state].map((b, i) => (i === 0 || i === k ? 1 - Number(b) : Number(b)))
      const [farmer, wolf, sheep, veg] = bits
      if (farmer !== sheep && (wolf === sheep || sheep === veg)) continue
      out.push([bits.join(''), ['农夫独自', '带狼', '带羊', '带菜'][k] + (farmer ? '去右岸' : '回左岸')])
    }
    return out
  }
  while (queue.length) {
    let u = queue.shift()
    if (crossing ? u === '1111' : u.endsWith(',4')) {
      const path = []
      while (u) {
        const prior = visited.get(u)
        path.unshift([u, prior?.[1] || '初始状态'])
        u = prior?.[0]
      }
      return path
    }
    for (const [v, action] of (crossing ? cross : water)(u)) {
      if (!visited.has(v)) {
        visited.set(v, [u, action])
        queue.push(v)
      }
    }
  }
}
function glasses() {
  const defs = `<defs>
    <linearGradient id="glass"><stop stop-color="#bbeffd" stop-opacity=".27"/><stop offset=".12" stop-color="#8eeaff" stop-opacity=".04"/><stop offset=".7" stop-color="#aefff9" stop-opacity=".05"/><stop offset=".9" stop-color="#86cce8" stop-opacity=".24"/><stop offset="1" stop-color="#9ce1ec" stop-opacity=".1"/></linearGradient>
    <linearGradient id="water" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#42ccca"/><stop offset=".27" stop-color="#1497b0"/><stop offset="1" stop-color="#133960"/></linearGradient>
    </defs>`
  return svg(
    630,
    435,
    defs +
      [3, 5]
        .map((v, i) => {
          const y = 350 - v * 51
          return `<g transform="translate(${i ? 451 : 165} 0)">
      ${txt(0, 33, v + ' L 杯', SOFT, 20)}
      <ellipse cy="370" rx="120" ry="25" fill="#040c16" opacity=".52"/>
      <ellipse cy="355" rx="98" ry="21" fill="#48859455" stroke="#80c2cd99" stroke-width="2"/>
      <clipPath id="tank${i}"><path d="M-97 ${y}V350a97 20 0 0 0 194 0V${y}a97 18 0 0 0-194 0Z"/></clipPath>
      <g clip-path="url(#tank${i})"><g class="liquid">
      <rect x="-96" width="192" height="310" fill="url(#water)"/>
      <ellipse rx="96" ry="17" fill="#73eeea" stroke="#adfff4" stroke-width="2"/>
      ${Array.from({ length: 13 }, (_, j) => circle(-85 + ((j * 97) % 174), 26 + ((j * 63) % 215), 1 + (j % 4), '#c5fffd', `class="bubble" style="animation-delay:-${j * 0.534}s"`)).join('')}</g></g>
      <path d="M-98 ${y}V350a98 20 0 0 0 196 0V${y}a98 19 0 0 1 -196 0z" fill="url(#glass)" stroke="#9ad9e2" stroke-width="2"/>
      <ellipse cy="${y}" rx="98" ry="19" fill="#b5f9ff0a" stroke="#ccf7ff" stroke-width="2"/>
      ${line(`M-79 ${y + 21}V330`, '#ddffff66', 4)}
      ${line(`M-88 ${y + 17}V322M84 ${y + 22}V331`, '#bbfaff70', 2)}
      ${line('M-94 351Q0 385 94 351', '#b9fffe99', 2)}
      <g class="litres"></g>
    </g>`
        })
        .join(''),
    '3 升杯和 5 升杯中水量的变化',
  )
}
function river() {
  const art = [
    '<path fill="#45b2ab" d="M-20 20Q-18 6 0 6T20 20Z"/><path d="M-12-9h24V0a12 12 0 0 1-24 0" fill="#f4b77b"/><path d="M-22-6L0-21 22-6Z" fill="#ffcd71"/><path d="M-21-6H21" stroke="#bf702b" stroke-width="4"/>',
    '<path fill="#82a5c0" d="M-20-20-6-12H6L20-20 17 5 0 21-17 5Z"/><path fill="#d5e4ed" d="M-16 5L-9 1L0 9 9 1 16 5 0 21Z"/><path fill="#071829" d="M-6 9H6L0 16Z"/>',
    '<path d="M-11-6Q-32-9-19 3L-10 5M11-6Q32-9 19 3L10 5" fill="#bfa195"/><ellipse cy="3" rx="14" ry="17" fill="#ece8d8"/><path d="M-15-5Q-23-13-11-16Q0-26 9-17Q21-16 15-5Q7 0 0-4Q-8 0-15-5Z" fill="#fff"/><path d="M-4 10H4L0 14Z" fill="#58423e"/>',
    '<path d="M0 18Q-34-5-13-11Q-10-26 1-19Q17-24 15-9Q31-3 0 18" fill="#5dbf6c"/><path d="M-19-6Q1 1 2 19Q-20 16-19-6" fill="#b6e574"/><path d="M0 18Q-2 1 20-5Q22 15 0 18Z" fill="#84d572"/><path d="M0 13L0-11" stroke="#e1f7c0" stroke-width="3"/>',
  ]
  const people = ['农夫', '狼', '羊', '菜'].map((v, i) => {
    const c = i ? TEAL : GOLD
    return `<g class="traveller"><rect x="-61" y="-28" width="122" height="56" rx="17" fill="#061e29ef" stroke="${c}" stroke-width="1.6"/>
      <g transform="translate(-30 0)">${art[i]}${i === 3 ? '' : circle(-6, 1, 2, '#102332') + circle(6, 1, 2, '#102332')}</g>
      ${txt(21, 0, v, c, 23, 600)}</g>`
  }).join('')
  return svg(640, 449,
    `<image y="28" href="${images.river}" width="640" height="420"/>
      ${txt(109, 14, '左岸  0', INK, 21, 570)}${txt(531, 14, '右岸  1', INK, 21, 570)}
      ${[260, 289, 319, 369, 394].map((x,j) => line(`M${x} 58q-22 45 -6 92t-8 81t4 84t-1 77`, '#a0ecefaa', 1.6, `class="river" style="animation-delay:-${j * 1.4}s"`)).join('')}
      <g class="boat">
        <path d="M-39 0Q0-30 39 0Q0 34-39 0" fill="#873e26" stroke="#fdc98a" stroke-width="3"/>
        <path d="M-15-10V11M0-13V14M15-10V11" stroke="#d58e44" stroke-width="6"/>
        <path d="M4-6L-21 26M5 5L-20-27" stroke="#edbc81" stroke-width="3"/>
      </g>${people}`, '用四位状态记录农夫、狼、羊和菜所在的河岸')
}

function crossRiver(s, state) {
  const boat = $('.boat', s)
  const previous = boat.dataset.state
  const animate = !still && previous && previous[0] !== state[0]
  const berth = (bit) => bit === '1' ? 368 : 272
  function move(el, from, to, dy, scale) {
    const at = (x, y, size = 1) => `translate(${x}px,${y}px) scale(${size})`
    el.getAnimations().forEach((a) => a.cancel())
    el.style.transform = to
    if (animate && from !== to)
      el.animate([from, at(berth(previous[0]), dy, scale), at(berth(state[0]), dy, scale), to]
        .map((transform) => ({ transform })), { duration: 1220, easing: 'ease-in-out' })
  }
  const dock = (v) => `translate(${berth(v)}px,230px) scale(1)`
  move(boat, dock(previous?.[0]), dock(state[0]), 230, 1)
  $$('.traveller', s).forEach((g, i) => {
    const bank = (bit) => `translate(${bit === '1' ? 531 : 109}px,${111 + 81 * i}px) scale(1)`
    move(g, bank(previous?.[i]), bank(state[i]), i === 0 ? 191 : 269, .76)
  })
  boat.dataset.state = state
}
function states(s) {
  s.innerHTML = stage(
    '没有路，怎么找路？',
    `<div class="phase"></div><p id="puzzle"></p>
    <div class="explain">把完整局面当作顶点，一次合法操作当作有向边。BFS 只生成当前状态的后继，就能找到最少步数。</div>
    <div class="stages"></div>`,
    '',
  )
  s.show = (mode) => {
    const path = puzzle(mode)
    $('#puzzle', s).innerHTML = mode
      ? '农夫每次至多带一样东西。农夫不在时，狼不能和羊同岸，羊也不能和菜同岸。按<b>人、狼、羊、菜</b>记录四个位置。'
      : '两个无刻度的空杯，容量分别为 3 L 和 5 L。每次只能接满、倒空，或互倒至一杯满或另一杯空。怎样量出 <b>4 L</b>？'
    $('figure', s).innerHTML = (mode ? river() : glasses()) + '<div class="read"></div>'
    if (mode) change($('figure', s))
    const steps = $('.stages', s)
    steps.innerHTML = path.map(([v]) => `<span>${v}</span>`).join('')
    sequence(s, path.length - 1, (k, end) => {
      ;[...steps.children].forEach((el, i) => el.className = i === k ? 'active' : i < k ? 'past' : '')
      const [state, action] = path[k]
      if (mode) {
        crossRiver(s, state)
      } else {
        const amounts = state.split(',').map(Number)
        $$('.liquid', s).forEach(
          (g, i) => (g.style.transform = `translateY(${amounts[i] ? 350 - amounts[i] * 51 : 390}px)`),
        )
        $$('.litres', s).forEach(
          (g, i) => (g.innerHTML = txt(0, 407, amounts[i] + ' L', amounts[i] === 4 ? GOLD : TEAL, 28, 650)),
        )
      }
      $('.read', s).innerHTML =
        `<div class="softIn">${action}　<span class="mono accent">${mode ? state : '(' + state + ')'}</span>${end ? `　<b class="gold">最少 ${k} 步</b>` : ''}</div>`
    }, mode ? 2080 : 1850, 2450)
  }
}

function exchange(s) {
  const currencies = ['CNY', 'USD', 'EUR', 'JPY'],
    rates = [0.14, 0.92, 163, 0.048]
  const product = rates.reduce((a, b) => a * b, 1)
  const xy = [
    [320, 68],
    [546, 231],
    [320, 394],
    [94, 231],
  ]
  s.innerHTML = stage(
    '换一圈，能多出钱吗？',
    `<p>用一组虚构汇率，忽略手续费。拿 1 元出发，按箭头兑换，最后换回人民币。</p>
    <div class="phase"></div><div id="sum"></div>
    <div id="method" class="explain"></div>`,
    '',
  )
  function render(i) {
    $('#method', s).innerHTML = i
      ? '<strong>Bellman–Ford 判负环</strong>把所有距离初始化为 0。松弛 |V| − 1 轮后，如果还有边能让距离变小，就存在负权环。'
      : '<strong>兑换路径的收益相乘</strong>汇率是有向边的权。绕环回到起点，连乘积大于 1 就有收益。怎样把乘法变成最短路算法熟悉的加法？'
    const c = i ? GOLD : TEAL
    $('#sum', s).innerHTML =
      `<div class="formula softIn">${i ? 'Σ (−ln r) ≈ ' + (-Math.log(product)).toFixed(5) + ' &lt; 0' : '∏ r = ' + product.toFixed(7).replace(/0+$/, '') + ' &gt; 1'}</div>`
    const links = xy
      .map((a, k) => {
        const b = xy[(k + 1) % 4]
        return (
          arrow(between(a, b, 52, 58), c, 3.2) +
          txt(
            (a[0] + b[0]) / 2 + (k < 2 ? 50 : -50),
            (a[1] + b[1]) / 2 + (k === 0 || k === 3 ? -28 : 28),
            i ? (-Math.log(rates[k])).toFixed(4) : '× ' + rates[k],
            c,
            22,
            600,
          )
        )
      })
      .join('')
    const ring = `<g class="dial">${Array.from({ length: 80 }, (_, n) => {
      const a = (n * tau) / 80
      const pos = (r) => [320 + r * Math.cos(a), 231 + r * Math.sin(a)]
      return line(
        between(pos(96), pos(n % 5 === 0 ? 110 : 102), 0, 0),
        c,
        n % 5 === 0 ? 2 : 1,
        'opacity=".44"',
      )
    }).join('')}</g>`
    const nodes = xy
      .map(
        ([x, y], k) =>
          circle(x, y + 3, 47, '#031425', `stroke="${c}" stroke-opacity=".6" stroke-width="2"`) +
          circle(x, y, 46, 'url(#enamel)', `class="coin" stroke="${c}" stroke-width="2.3"`) +
          circle(x, y, 41, 'none', `stroke="${c}" stroke-dasharray="1 3" stroke-width="2"`) +
          txt(x, y - 11, ['¥', '$', '€', '円'][k], c, 31, 650) +
          txt(x, y + 18, currencies[k], INK, 18, 650),
      )
      .join('')
    $('figure', s).innerHTML = svg(
      640,
      464,
      markers() +
        circle(320, 231, 119, '#0c2637', `stroke="${c}" stroke-opacity=".25"`) +
        circle(320, 231, 91, 'url(#enamel)', 'opacity=".54"') +
        ring +
        links +
        nodes +
        `<g class="rise">${txt(320, 203, i ? '环上权值和' : '换回人民币', SOFT, 18)}${txt(320, 251, (i ? -Math.log(product) : product).toFixed(5), c, 40, 600)}</g>`,
      '四种货币的兑换环',
    )
    if (!still) {
      const spark = document.createElementNS('http://www.w3.org/2000/svg', 'circle')
      spark.setAttribute('r', '6')
      spark.setAttribute('class', 'flight')
      spark.setAttribute('fill', '#fff')
      $('svg', s).append(spark)
      const delay = s.entryDelay || 0
      spark.animate(xy.flatMap(([x, y], j) => {
        const [u, v] = xy[(j + 1) % xy.length]
        const at = (t, opacity) => ({
          transform: `translate(${x + (u - x) * t}px,${y + (v - y) * t}px)`,
          offset: (j + t) / 4, opacity,
        })
        return [at(0, 0), at(.14, 0), at(.18, 1), at(.8, 1), at(.85, 0), at(1, 0)]
      }), { duration: 5200, delay, iterations: Infinity, fill: 'backwards' })
      $$('.coin', s).forEach((el, j) => el.animate([{ strokeWidth: 8 }, { strokeWidth: 2.3, offset: .3 },
        { strokeWidth: 2.3 }], { duration: 5200, delay: j * 1300 + delay, iterations: Infinity }))
    }
  }
  s.show = render
}

// 拆点后的 Dijkstra。用券时同时改变地点与余券数。
function layered(k) {
  const start = 'A' + k,
    dist = { [start]: 0 },
    prev = {},
    open = new Set([start])
  while (open.size) {
    const u = [...open].reduce((a, b) => (dist[a] <= dist[b] ? a : b))
    open.delete(u)
    if (u[0] === 'F') {
      const path = []
      for (let v = u; v; v = prev[v]) path.unshift([v[0], Number(v[1]), dist[v]])
      return path
    }
    for (const [v, w] of adj[u[0]])
      for (let used = 0; used <= Math.min(+u[1], 1); used++) {
        const next = v + (u[1] - used),
          d = dist[u] + (used ? 0 : w)
        if (d < (dist[next] ?? Infinity)) {
          dist[next] = d
          prev[next] = u
          open.add(next)
        }
      }
  }
}
function coupons(s) {
  s.innerHTML = stage(
    '两张免单券，怎么用？',
    `<p>还是从校门 A 去宿舍 F。每张券可以免去一条边的费用。把顶点扩展为<b>（地点，余券数）</b>，再跑 Dijkstra。</p>
    <div class="phase"></div><div id="spend"></div><div class="stages"></div>`,
    '<div class="orbit" aria-label="按余券数展开的三维分层图"></div>' +
      legend([TEAL, '同层付费'], [GOLD, '跨层免单']),
  )
  const view = $('.orbit', s)
  let path,
    k,
    index = 0,
    angle = -0.13,
    tilt = 0.42,
    previous = -1
  function draw() {
    const xy = { A: [-247, 0], B: [-100, -100], C: [-100, 100], D: [96, -100], E: [96, 100], F: [247, 0] }
    const project = (x, z, l) => {
      const depth = x * Math.sin(angle) + z * Math.cos(angle),
        scale = 1 + depth * 0.00045
      return [
        352 + (x * Math.cos(angle) - z * Math.sin(angle)) * scale,
        270 + ((k / 2 - l) * 166 + depth * tilt) * scale,
      ]
    }
    const loc = (v, l) => project(...xy[v], l)
    function level(l) {
      const plane = [
        [-275, -128],
        [275, -128],
        [275, 128],
        [-275, 128],
      ].map((p) => project(...p, l))
      const surface = `M${plane.join('L')}Z`
      let out = `<g class="level">
        <path d="${surface}" transform="translate(0 7)" stroke="currentColor" stroke-opacity=".38" fill="#040d19a0"/>
        <path d="${surface}" stroke="currentColor" stroke-opacity=".8" fill="url(#patina)" fill-opacity=".21" stroke-width="1.6"/>`
      for (let j = -5; j <= 5; j++)
        out += line(between(project(j * 51, -125, l), project(j * 51, 125, l), 0, 0), '#c9faff22', 1)
      for (const [x, y] of plane) out += circle(x, y, 2.5, 'currentColor')
      out += txt(39, 270 + (k / 2 - l) * 166, 'k=' + l, 'currentColor', 19, 600)
      let prices = ''
      for (const [u, v, w] of edges) {
        const a = loc(u, l),
          b = loc(v, l)
        out += line(between(a, b, 0, 0), '#6fa5b7', 2)
        const x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2
        prices += circle(x, y, 11, '#102836') + txt(x, y, w, SOFT, 16)
      }
      for (let r = -2; r <= 2; r++)
        out += line(between(project(-262, r * 52, l), project(262, r * 52, l), 0, 0), '#b8e8ff22', 1)
      out += `<g class="prices">${prices}</g>`
      for (const u of ids) out += point(...loc(u, l), 16, u, 'currentColor', false)
      return out + '</g>'
    }
    if (previous === -1) {
      const layers = Array.from({ length: k + 1 }, (_, l) => level(l)).join('')
      view.innerHTML = svg(700, 540, layers + '<g class="trip"></g>', '分层校园图，免单路径逐层下降')
    }
    $$('.level', view).forEach((el, i) => el.classList.toggle('current', i === path[index][1]))
    let out = ''
    const seen = path.slice(0, index + 1)
    for (let i = 1; i < seen.length; i++) {
      const [a, m] = seen[i - 1],
        [b, n] = seen[i],
        c = m === n ? TEAL : GOLD,
        d = between(loc(a, m), loc(b, n), 12, 12)
      out += line(d, '#0b1c2b', 8) + (i === index && previous !== index ? pathLight(d, c, 5) : line(d, c, 5))
    }
    seen.forEach(([v, l], j) => (out += point(...loc(v, l), 18, v, j === index ? GOLD : TEAL)))
    $('.trip', view).innerHTML = out
    if (!still && !s.back && previous === -1)
      $$('.level', view).forEach((el, i) =>
        el.animate(
          [
            { opacity: 0, transform: `translateY(${(i - k / 2) * 150}px)` },
            { opacity: i === k ? 1 : .58, transform: 'none' },
          ],
          { duration: 910, delay: (s.entryDelay || 0) + 70 * i, easing: 'cubic-bezier(.16,.76,.2,1)', fill: 'backwards' },
        ),
      )
    if (!still && previous >= 0 && index === previous + 1) {
      const a = loc(...path[previous]),
        b = loc(...path[index])
      const dot = $('svg', view).appendChild(
        document.createElementNS('http://www.w3.org/2000/svg', 'circle'),
      )
      dot.setAttribute('r', 8)
      dot.setAttribute('fill', '#fffaf1')
      dot.setAttribute('class', 'flight')
      const fly = dot.animate(
        [a, b].map(([x, y], i) => ({ opacity: 1, transform: `translate(${x}px,${y}px)` })),
        { duration: 680, easing: 'cubic-bezier(.18,.8,.22,1)' },
      )
      fly.onfinish = () => dot.remove()
    }
    previous = index
  }
  s.show = (i) => {
    previous = -1
    k = i
    path = layered(k)
    angle = [-.2, -.16, -.13][i]
    tilt = [.63, .48, .42][i]
    const steps = $('.stages', s)
    steps.innerHTML = path.map(([v, l]) => `<span>${v}·${l}</span>`).join('')
    sequence(s, path.length - 1, (step, end) => {
      index = step
      ;[...steps.children].forEach((el, j) => el.className = j === step ? 'active' : j < step ? 'past' : '')
      const [v, l, cost] = path[index],
        last = path[index - 1]
      const status = last
        ? `${last[0]} → ${v}　${last[1] === l ? '支付 ' + (cost - last[2]) : '用券减免 ' + weight(last[0], v)}`
        : `从 (A, ${k}) 出发`
      $('#spend', s).innerHTML =
        `<div class="explain softIn"><strong>${status}</strong>还剩 ${l} 张券　·　${end ? '最低花费' : '累计花费'} ${cost}</div>`
      draw()
    }, 1760, 2050)
  }
}

function matching(s) {
  s.innerHTML = `<div class="row heading"><h1>还有一个名额，为什么招不满？</h1><div class="phase"></div></div>
    <div class="split match"><figure class="viz"></figure><div class="matchInfo">
      <div id="flow"></div><p>每人最多入职一次。每个岗位到汇点 T 的容量，就是可录用人数。</p>
      <div class="explain" id="augment"></div></div></div>`
  const a = [
    [65, 199],
    [245, 41],
    [245, 147],
    [245, 251],
    [245, 357],
    [516, 71],
    [516, 199],
    [516, 327],
    [710, 199],
  ]
  const links = [
    [0, 1],
    [0, 2],
    [0, 3],
    [0, 4],
    [1, 5],
    [2, 5],
    [2, 6],
    [3, 6],
    [4, 7],
    [5, 8],
    [6, 8],
    [7, 8],
  ]
  const labels = ['S', '林', '陈', '苏', '周', '算法', '后端', '量化', 'T']
  function render(step) {
    const change = step === 1,
      done = step === 2
    const used = done ? [0, 1, 2, 3, 4, 6, 7, 8, 9, 10, 11] : [1, 2, 3, 5, 7, 8, 9, 10, 11]
    const aug = [0, 4, 5, 6, 10]
    const r = (i) => (i === 0 || i === 8 ? 29 : i < 5 ? 38 : 42)
    let g = markers() + profileArt()
    for (const [k, pair] of links.entries()) {
      const [u, v] = change && k === 5 ? [5, 2] : pair
      const hot = change && aug.includes(k),
        on = used.includes(k),
        c = hot ? (k === 5 ? RED : GOLD) : on ? TEAL : DIM
      const delay = hot ? aug.indexOf(k) * 0.29 : 0
      const d = between(a[u], a[v], r(u) + 4, r(v) + 6)
      g += hot
        ? `<g class="augment" style="animation-delay:${delay}s">${arrow(d, c, 5, true)}</g>`
        : arrow(d, c, on ? 3 : 2, on && !change, !on)
      if (k >= 9) {
        const cap = k === 10 ? 2 : 1
        const x = (a[u][0] + a[v][0]) / 2,
          y = (a[u][1] + a[v][1]) / 2
        g +=
          `<rect x="${x - 24}" y="${y - 13}" width="48" height="26" fill="#102637" rx="5"/>` +
          txt(x, y, `${done ? cap : 1}/${cap}`, hot ? GOLD : SOFT, 18)
      }
    }
    a.forEach(([x, y], i) => {
      if (i > 0 && i < 5) {
        const c = i === 1 && !done ? GOLD : TEAL
        g += `<rect x="${x - 32}" y="${y - 32}" width="64" height="64" rx="16" fill="#0a1c2b" stroke="${c}" stroke-width="2"/>` +
          portrait([6, 2, 4, 1][i - 1], x, y, 56) +
          circle(x + 28, y + 21, 15, c, 'stroke="#0b1e2a" stroke-width="2"') +
          txt(x + 28, y + 21, labels[i], '#091e28', 18, 650)
      } else g += point(x, y, r(i), labels[i], TEAL, i === 0 || i === 8)
    })
    $('figure', s).innerHTML =
      svg(771, 400, g, '学生到合适岗位的流网络') +
      legend([TEAL, '当前分配'], [GOLD, '待增广'], [RED, '反向撤回'])
    $('#flow', s).innerHTML = `<span class="metric">${done ? 4 : 3}<small> / 4</small></span>　人已录用`
    $('#augment', s).innerHTML = `<div class="softIn">${
      [
        '<strong>林只能做算法。</strong>陈先占了算法岗，苏和周各占一岗。后端还缺人，林却进不去。',
        '<strong>让陈换一个岗位。</strong>沿 S → 林 → 算法 → 陈 → 后端 → T 增广。反向走到陈，就能撤回他原来的分配。',
        '<strong>最大流达到 4。</strong>林去算法，陈和苏做后端，周去量化。源点只有四条容量为 1 的出边，这已经是上限。',
      ][step]
    }</div>`
  }
  s.show = render
}

// 像素网格上的增广路。相近的像素难以切开，边界上的像素容易分离。
function pixelGraph() {
  const cols = 27,
    rows = 19,
    n = cols * rows,
    source = 9 * cols + 12,
    sink = 2 * cols + 3
  const pixels = Array.from({ length: n }, (_, i) => {
    const x = (i % cols) - 13,
      y = 8.2 - Math.floor(i / cols)
    const u = x / 6.5,
      v = y / 6
    const warm = (u * u + v * v - 1) ** 3 < u * u * v ** 3
    const light = warm ? 76 + 1.8 * y - 0.65 * x : 23 + y * 0.86 + 3 * Math.cos(0.6 * x + 0.4 * y)
    return {
      x: x + 13,
      y: Math.floor(i / cols),
      light,
      fill: warm ? `hsl(${19 + y * 2} 92% ${light - 12}%)` : `hsl(${200 - y} 58% ${light}%)`,
    }
  })
  const net = pixels.map(() => new Map()),
    pairs = []
  pixels.forEach(({ x, y, light }, a) => {
    const near = []
    if (x < cols - 1) near.push(a + 1)
    if (y < rows - 1) near.push(a + cols)
    for (const b of near) {
      const cap = Math.abs(pixels[b].light - light) < 20 ? 100 : 1
      net[a].set(b, cap)
      net[b].set(a, cap)
      pairs.push([a, b, cap])
    }
  })
  let total = 0
  for (;;) {
    const prev = new Map([[source, null]]),
      queue = [source]
    for (const a of queue) {
      if (prev.has(sink)) break
      for (const [b, v] of net[a])
        if (v > 0 && !prev.has(b)) {
          prev.set(b, a)
          queue.push(b)
        }
    }
    if (!prev.has(sink)) return { pixels, source, sink, pairs, total, side: prev }
    let amount = Infinity
    for (let v = sink; v !== source; v = prev.get(v)) amount = Math.min(amount, net[prev.get(v)].get(v))
    for (let v = sink; v !== source; v = prev.get(v)) {
      const u = prev.get(v)
      net[u].set(v, net[u].get(v) - amount)
      net[v].set(u, net[v].get(u) + amount)
    }
    total += amount
  }
}
function cuts(s) {
  const { pixels, pairs, source, sink, total, side } = pixelGraph()
  const cut = pairs.filter(([a, b]) => side.has(a) !== side.has(b))
  const center = (i) => [pixels[i].x * 20 + 10, pixels[i].y * 20 + 10]
  // 背景与前景各动画一次。网格按容量合并绘制，避免逐边建节点。
  const squares = ['', ''], dots = ['', ''], links = ['', '']
  pixels.forEach(({ x, y, fill }, i) => {
    const group = +side.has(i)
    squares[group] += `<rect class="px" fill="${fill}" x="${x * 20}" y="${y * 20}" width="19" height="19" rx="2"/>`
    dots[group] += `M${center(i)}h.01`
  })
  for (const [a, b, c] of pairs) links[+(c === 1)] += `M${center(a)}L${center(b)}`
  const lattice = line(links[0], '#5da5bd', 3) + line(links[1], '#fff5d7', .8) +
    line(dots[0], '#59c1e1', 7) + line(dots[1], GOLD, 7)
  // 沿本例心形外圈首尾相接，按顺序描出实际切开的 62 段边界。
  const next = new Map()
  for (const [a, b] of cut) {
    const [x, y] = center(a)
    const vertical = b === a + 1
    const u = vertical ? `${x + 10},${y - 10}` : `${x - 10},${y + 10}`
    const v = `${x + 10},${y + 10}`
    if (vertical === side.has(a)) next.set(u, v)
    else next.set(v, u)
  }
  let at = next.keys().next().value
  let outline = 'M' + at
  for (let k = 0; k < cut.length; k++) outline += 'L' + (at = next.get(at))
  const rim = line(outline, GOLD, 3)
  s.innerHTML = stage(
    '沿哪条边切开图像？',
    `<p>把每个像素看成顶点，只连接上下左右的邻居。指定一个前景点 S 和一个背景点 T，找出分开它们代价最低的切法。</p>
    <div class="phase"></div>
    <div id="cutNote" class="explain"></div>`,
    svg(
      540,
      380,
      `<g class="bg">${squares[0]}</g><g class="fg">${squares[1]}</g>` +
        `<g class="lattice">${lattice}</g><g class="rim">${rim}</g><g class="pins">${point(...center(source), 15, 'S', GOLD)}${point(...center(sink), 15, 'T', TEAL)}</g>`,
      '像素网格上的心形前景分割',
    ),
  )
  function run(i) {
    s.dataset.step = i
    $('#cutNote', s).innerHTML = `<div class="softIn">${
      [
        '<strong>相似的像素应该留在一起。</strong>让相似像素之间的边更难切断，切线就更可能沿着明暗分界延伸。',
        '<strong>相近边容量 100，反差边容量 1。</strong>粗线表示容量大。沿增广路求最大流，再从 S 出发检查残量图中还能到达哪些像素。',
        `<strong>最大流 = 最小割容量 = ${total}</strong>切开 ${cut.length} 条边后，S 仍能到达的 ${side.size} 个像素构成前景。其余像素归到 T 侧。`,
      ][i]
    }</div>`
  }
  s.show = run
}

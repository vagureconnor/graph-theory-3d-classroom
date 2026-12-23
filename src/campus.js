// 桥面坐标是微缩城景的正交投影，过渡时每座桥只变为自己对应的边。
function bridges(s) {
  const nodes = [
    [305, 99, '北岸'], [265, 258, '河心岛'], [289, 428, '南岸'], [573, 296, '东岛'],
  ]
  const spans = [
    [0, 1, [211, 167, 212, 236], [111, 123]],
    [0, 1, [360, 164, 338, 232], [431, 218]],
    [2, 1, [180, 352, 199, 286], [94, 408]],
    [2, 1, [324, 363, 317, 295], [422, 365]],
    [1, 3, [393, 279, 493, 296], [435, 254]],
    [0, 3, [551, 197, 557, 269], [559, 59]],
    [2, 3, [511, 386, 532, 311], [509, 495]],
  ]
  const degree = nodes.map((_, i) => spans.filter(([a, b]) => a === i || b === i).length)
  const paths = spans.map(([a, b, [x, y, u, v], q]) => [
    `M${x} ${y} Q${(x + u) / 2} ${(y + v) / 2} ${u} ${v}`,
    `M${nodes[a][0]} ${nodes[a][1]} Q${q} ${nodes[b][0]} ${nodes[b][1]}`,
  ])
  const water = ['M79 198Q122 180 183 198', 'M240 210Q277 186 315 188',
    'M375 194Q428 192 500 222', 'M70 295Q111 335 159 326', 'M350 318Q427 305 481 337']
  const city = `<g class="map"><image href="${images.city}" width="720" height="540"/>
    ${water.map((d) => line(d, '#87edff9c', 1.6, 'class="river"')).join('')}</g>`
  s.innerHTML = stage(
    '欧拉删掉了什么？',
    `<p>1736 年，哥尼斯堡的两岸和两座岛由七座桥相连。能不能走一趟，<b>每座桥恰好经过一次</b>？</p>
    <div class="phase"></div><div id="insight"></div>`,
    svg(720, 540, city + '<g id="crossings"></g><g id="lands"></g>', '七桥连接北岸、南岸和两座岛') +
      '<div class="caption" id="mapCaption"></div>',
  )
  const caption = $('#mapCaption', s)
  function show(i) {
    const mapView = Number(s.dataset.step || 0) === 0
    const map = i === 0
    s.dataset.step = i
    const base = ['北岸与河心岛之间有两座桥，必须分别计数。',
      '4 个顶点　/　7 条边　/　两座桥连接同一对顶点时保留两条边',
      '握手定理　　3 + 5 + 3 + 3 = 14 = 2 × 7'][i]
    caption.textContent = base
    $('#crossings', s).innerHTML = paths.map(([short, long], k) => {
      const d = map ? short : long
      return `<g data-bridge="${k}">` +
        line(d, map ? GOLD : TEAL, map ? 7 : 3.5, 'class="span"') +
        line(d, '#edffff', map ? 4 : 2.6, `class="trace" style="animation-delay:${k * .23 + (mapView !== map ? .85 : 0)}s"`) + '</g>'
    }).join('')
    $('#lands', s).innerHTML = nodes.map(([x, y, name], j) => {
      const r = i === 2 ? 32 : 28
      const w = name.length * 21 + 26
      const label = map
        ? `<rect x="${x - w / 2}" y="${y - 19}" width="${w}" height="38" rx="10" fill="#051722e8" stroke="#89d9d98a"/>` +
          txt(x, y, name, INK, 21, 600)
        : point(x, y, r, i === 1 ? 'ABCD'[j] : degree[j], i === 1 ? TEAL : GOLD) +
          (i === 2 ? degreeRing(x, y, r + 8, degree[j], GOLD) : '') +
          txt(j === 3 ? x + 58 : x - 58, y, name, INK, 22, 550, j === 3 ? 'start' : 'end')
      return `<g class="rise" data-land="${j}" style="animation-delay:${j * .08}s">${label}</g>`
    }).join('')
    if (!still && mapView !== map && !s.inert)
      $$('.span', s).forEach((el, k) => {
        el.animate([
          { d: `path("${paths[k][0]}")`, stroke: GOLD, strokeWidth: 12, opacity: 1 },
          { d: `path("${paths[k][1]}")`, stroke: TEAL, strokeWidth: 3.5, opacity: 1 },
        ], { duration: 850, delay: k * 40, direction: map ? 'reverse' : 'normal', easing: 'cubic-bezier(.18,.78,.2,1)', fill: 'backwards' })
      })
    if (map) {
      for (const id of [0, 1]) {
        $('[data-bridge="' + id + '"]', s).classList.add('litBridge')
        $('[data-land="' + id + '"]', s).classList.add('litLand')
      }
    }
    if (i === 2 && !still && !s.back) {
      const links = $$('.span', s)
      $$('[data-land]', s).forEach((el, j) => {
        const delay = j * 820
        el.animate(
          [{ opacity: .1, scale: '.8' }, { opacity: 1, scale: '1' }],
          { duration: 510, delay, easing: 'ease-out', fill: 'backwards' })
        spans.forEach(([a, b], k) => {
          if (a === j || b === j) links[k].animate(
            [{}, { stroke: GOLD, strokeWidth: 7, offset: .3 }, { stroke: GOLD, strokeWidth: 7, offset: .7 }, {}],
            { duration: 800, delay })
        })
      })
    }
    $('#insight', s).innerHTML = `<div class="explain softIn">${[
      '<strong>好友关系连接两个人，桥连接两片陆地。</strong>把每片陆地看成一个顶点。判断能否走完七座桥，还需要知道河有多宽、桥有多长吗？',
      '<strong>G = (V, E)</strong>每片陆地缩成一个点，每座桥变成一条边。即使两座桥连接相同的陆地，也要分别保留。',
      '<strong>四个奇度点，走不通。</strong>每到达一个中途顶点，都要从另一条边离开。非孤立点连通时，奇度点只有 0 个或 2 个才有欧拉通路。',
    ][i]}</div>`
  }
  s.show = show
}

const places = { A: '校门', B: '教学楼', C: '食堂', D: '图书馆', E: '实验楼', F: '宿舍' }
const ids = Object.keys(places)
const edges = [
  ['A', 'B', 4],
  ['A', 'C', 2],
  ['B', 'C', 1],
  ['B', 'D', 5],
  ['C', 'D', 3],
  ['C', 'E', 6],
  ['D', 'E', 2],
  ['D', 'F', 7],
  ['E', 'F', 4],
]
const key = (a, b) => (a < b ? a + b : b + a)
function neighbors(list) {
  const adj = Object.fromEntries(ids.map((v) => [v, []]))
  for (const [a, b, w] of list) {
    adj[a].push([b, w])
    adj[b].push([a, w])
  }
  return adj
}
const adj = neighbors(edges)
const weight = (a, b) => (a === b ? 0 : (adj[a].find((e) => e[0] === b)?.[1] ?? Infinity))
const cost = (path) => path.slice(1).reduce((sum, v, k) => sum + weight(path[k], v), 0)
function campus(weighted = true) {
  const xy = { A: [64, 248], B: [221, 95], C: [221, 403], D: [479, 95], E: [479, 403], F: [636, 248] }
  let links = '', points = ''
  for (const [u, v, w] of edges) {
    const [x, y] = xy[u], [x2, y2] = xy[v]
    const d = `M${x} ${y}L${x2} ${y2}`
    links += `<g class="road" data-edge="${u + v}">
      ${line(d, '#051322', 12)}${line(d, 'currentColor', 8, 'opacity=".21"')}
      ${line(d, 'currentColor', 2.6, 'class="link"')}${line(d, INK, 2.6, 'class="trace"')}
      <g class="price" transform="translate(${(x + x2) / 2} ${(y + y2) / 2})">
      ${circle(0, 0, 17, '#0b2130', 'stroke="currentColor" stroke-width="1.8"')}${txt(0, 0, w, INK, 21, 600)}</g></g>`
  }
  for (const [u, [x, y]] of Object.entries(xy)) {
    points += `<g transform="translate(${x} ${y})" data-vertex="${u}" class="vertex">
      <ellipse cy="-9" rx="62" ry="24" fill="#0c2937" stroke="currentColor" stroke-opacity=".58"/>
      <ellipse cy="-9" rx="56" ry="19" fill="currentColor" opacity=".22"/>
      <image x="-60" y="-94" width="120" height="91" preserveAspectRatio="xMidYMax meet" href="${images[u]}"/>
      <rect x="-56" y="0" width="112" height="36" rx="13" fill="#071a29" stroke="currentColor" stroke-width="1.5"/>
      ${txt(-34, 18, u, 'currentColor', 23, 700)}${txt(13, 18, places[u], INK, 21, 540)}</g>`
  }
  return svg(700, 452, `<g class="network ${weighted ? '' : 'simple'}">${links + points}</g>`,
    'A 校门至 F 宿舍的六点校园图')
}
function light(s, { nodes = '', active = '', path = [], no = '', hide = [], dim = false }) {
  for (const g of $$('.vertex', s)) {
    const u = g.dataset.vertex
    g.classList.toggle('picked', nodes.includes(u))
    g.classList.toggle('hot', active.includes(u))
    g.classList.toggle('fade', dim && !active.includes(u) && !nodes.includes(u))
  }
  for (const g of $$('.road', s)) {
    const e = g.dataset.edge,
      on = path.includes(e)
    g.classList.toggle('litup', on)
    g.classList.toggle('reject', no === e)
    g.classList.toggle('fade', !on && dim)
    g.classList.toggle('hidden', hide.includes(e))
  }
}
function storage(s) {
  s.innerHTML = stage(
    '把校园图写进内存',
    `<div class="phase"></div>
    <div id="data"></div><div id="memory"></div>`,
    campus(false) + '<div class="read" aria-live="polite"></div>',
    'store',
  )
  const read = $('.read', s)
  function show(i) {
    const table = $('#data', s)
    const from = $('[data-pair="CD"]', s)?.getBoundingClientRect()
    const cell = (a, b, value) => `<span data-pair="${a + b}">${value}</span>`
    $('.network', s).classList.toggle('simple', i === 0)
    if (i < 2) {
      const label = (u) => `<b>${u}</b>`
      table.innerHTML = `<div class="matrix softIn"><span></span>${ids.map(label).join('')}${ids
        .map(
          (a) =>
            label(a) +
            ids
              .map((b) => {
                const w = weight(a, b),
                  ok = Number.isFinite(w) && a !== b
                return cell(a, b, i ? (w === Infinity ? '∞' : w) : +ok)
              })
              .join(''),
        )
        .join('')}</div>`
    } else if (i === 2) {
      table.innerHTML = `<div class="lists softIn">${ids.map((a) => `<div><b>${a}</b>${icon('arrow')}${adj[a].map(([b, w]) => cell(a, b, b + ',' + w)).join('')}</div>`).join('')}</div>`
    } else
      table.innerHTML = `<div class="edges softIn">${edges.map(([a, b, w]) => cell(a, b, `(${a},${b},${w})`)).join('')}</div>`
    $('#memory', s).innerHTML =
      `<div class="explain"><b>${['O(|V|²)', 'O(|V|²)', 'O(|V| + |E|)', 'O(|E|)'][i]}</b>　${
        [
          '用 1 表示相邻。每行之和等于该点的度。',
          '直接查边权。对角线记 0，不相邻记 ∞。',
          '只存邻居和边权。遍历某个点的邻居只需 O(d)。',
          '每条无向边只存一次，便于按权重排序。',
        ][i]
      }</div>`
    const focus = $('[data-pair="CD"]', s)
    focus.classList.add('litCell')
    $('[data-pair="DC"]', s)?.classList.add('litCell')
    if (from && !still) {
      const to = focus.getBoundingClientRect()
      focus.animate([{ transform: `translate(${from.x - to.x}px,${from.y - to.y}px)` }, { transform: 'none' }],
        { duration: 680, easing: 'cubic-bezier(.17,.8,.2,1)' })
    }
    read.textContent = [
      '食堂 C 与图书馆 D 相邻，矩阵中两个对称位置都是 1。',
      '同一条路的权为 3，矩阵中两个位置都变成 3。',
      'C 的邻接表中，(D, 3) 表示到 D 的边权为 3。',
      '无向边 CD 只记录一次，存为 (C, D, 3)。',
    ][i]
    light(s, { active: 'CD', path: ['CD'] })
  }
  s.show = show
}

function treeFrames(list) {
  const parent = Object.fromEntries(ids.map((i) => [i, i]))
  function find(x) {
    while (parent[x] !== x) {
      parent[x] = parent[parent[x]]
      x = parent[x]
    }
    return x
  }
  const tree = [],
    frames = []
  let sum = 0
  function take(desc, code, active = '', no = '') {
    frames.push({
      path: [...tree],
      nodes: tree.join(''),
      active,
      no,
      code,
      desc,
      state: `已选 ${tree.length} 条边　　总权 ${sum}`,
    })
  }
  take('每个点先独立成组，按边权从小到大检查。', 0)
  for (const [u, v, w] of [...list].sort((a, b) => a[2] - b[2])) {
    const a = find(u),
      b = find(v),
      e = u + v
    if (a === b) take(`${e} 会成环，跳过这条边。`, 2, e, e)
    else {
      parent[a] = b
      tree.push(e)
      sum += w
      take(`${e} 的权为 ${w}，合并两个连通分量。`, 3, e)
      if (tree.length === ids.length - 1) break
    }
  }
  take(
    tree.length === ids.length - 1 ? '选满 5 条边，得到最小生成树。' : 'F 孤立，只能得到最小生成森林。',
    4,
  )
  return frames
}
function routeFrames(kind, list) {
  if (kind === 2) return treeFrames(list)
  const g = neighbors(list),
    frames = [],
    parent = {}
  const dist = Object.fromEntries(ids.map((i) => [i, i === 'A' ? 0 : Infinity]))
  const seen = new Set(),
    q = ['A']
  function record(hi, desc, code) {
    frames.push({
      active: hi,
      nodes: [...seen],
      path: Object.keys(parent).map((v) => key(v, parent[v])),
      desc,
      code,
      state: kind
        ? ids.map((u) => u + ' ' + (dist[u] === Infinity ? '∞' : dist[u])).join('  ')
        : '队列　[ ' + q.join(' , ') + ' ]',
    })
  }
  if (!kind) {
    seen.add('A')
    record('A', '从校门出发，先把 A 放入队列。', 0)
    while (q.length) {
      const u = q.shift(),
        newcomers = []
      for (const [v] of g[u])
        if (!seen.has(v)) {
          seen.add(v)
          parent[v] = u
          q.push(v)
          newcomers.push(v)
        }
      record(
        u,
        `${u} 出队，${newcomers.length ? '将 ' + newcomers.join('、') + ' 加入队列。' : '没有新邻居。'}`,
        newcomers.length ? 3 : 1,
      )
      if (seen.has('F')) break
    }
  } else {
    record('A', '起点距离为 0，其余暂记为 ∞。', 0)
    for (;;) {
      let u
      for (const v of ids) if (!seen.has(v) && dist[v] < (u ? dist[u] : Infinity)) u = v
      if (!u) break
      seen.add(u)
      const updates = []
      for (const [v, w] of g[u])
        if (!seen.has(v) && dist[u] + w < dist[v]) {
          dist[v] = dist[u] + w
          parent[v] = u
          updates.push(v)
        }
      record(
        u,
        `确定 ${u} 的距离为 ${dist[u]}${updates.length ? '，更新 ' + updates.join('、') : ''}。`,
        updates.length ? 3 : 1,
      )
    }
  }
  const path = []
  if (seen.has('F')) for (let v = 'F'; v; v = parent[v]) path.unshift(v)
  frames.push({
    nodes: path,
    active: 'F',
    code: 4,
    path: path.slice(1).map((u, i) => key(path[i], u)),
    desc: path.length ? path.join(' → ') : 'F 不可达，无法回溯路径。',
    state: path.length ? `${path.length - 1} 条边　　总权 ${cost(path)}` : kind ? '终点距离　∞' : '队列已空　　未访问 F',
  })
  return frames
}
function algorithms(s) {
  const lines = [
    [
      'Q = deque([A]); seen = {A}',
      'while Q: u = Q.popleft()',
      '  for v in unseen_neighbors(u):',
      '    visit(v, u); Q.append(v)',
      'return path_to(F)',
    ],
    [
      'dist = {A: 0}  # 其余为 ∞',
      'for u in nearest_unsettled():',
      '  for v, w in graph[u]:',
      '    relax(u, v, dist[u] + w)',
      'return path_to(F)',
    ],
    [
      'tree = set()',
      'for u, v, w in by_weight(edges):',
      '  if find(u) != find(v):',
      '    union(u, v); tree.add((u,v))',
      'return tree',
    ],
  ]
  s.innerHTML = stage(
    '同一张图，三种算法',
    `<div class="phase"></div><p id="goal"></p><pre class="code"></pre>
    <div class="track" aria-hidden="true"></div>`,
    campus() + '<div id="runInfo" aria-live="polite"></div>',
    'alg',
  )

  s.show = (k) => {
    const isolated = k === 3
    const list = isolated ? edges.filter((e) => !e.includes('F')) : edges
    // 封路后依次保留各算法的最后一次搜索和终止画面。
    const frames = (isolated ? [0, 1, 2] : [k]).flatMap(kind => {
      const run = routeFrames(kind, list)
      if (!isolated) return run.map(f => ({ ...f, kind }))
      const last = run.at(-1)
      const before = kind === 2 ? run.find(f => f.path.length === 3) : run.at(-2)
      return [{ ...before, kind }, { ...last, kind }]
    })
    $('#goal', s).innerHTML = [
      '从 A 到 F，<b>最少走几条边</b>？队列按层展开，第一次到达就找到了最少边数。',
      '从 A 到 F，<b>哪条路总权最小</b>？每次确定最近的点，再更新邻居。边权须非负。',
      '<b>怎样用最低造价连通全校</b>？从最便宜的边开始，只连接不同的连通分量。',
      '删去 DF、EF 后，<b>宿舍 F 与其他地点断开</b>。BFS 找不到路线，Dijkstra 得到 ∞。',
    ][k]
    const code = $('.code', s)
    let shown
    sequence(s, frames.length - 1, (step, end) => {
      const f = frames[step]
      if (shown !== f.kind) {
        shown = f.kind
        code.innerHTML = lines[f.kind].map((l, j) => `<div><span>${j + 1}</span>${l}</div>`).join('')
        change(code)
      }
      light(s, { ...f, hide: isolated ? ['DF', 'EF'] : [], dim: end && f.path.length > 0 })
      $$('.code div', s).forEach((el, i) => el.classList.toggle('lineOn', i === f.code))
      $('.track', s).style.setProperty('--p', step / (frames.length - 1))
      const label = isolated ? ['BFS', 'Dijkstra', 'Kruskal'][f.kind] + '　' : ''
      $('#runInfo', s).innerHTML =
        `<div class="softIn"><strong>${label}${f.desc}</strong><div class="mono">${f.state}</div></div>`
    }, 1420, isolated ? 1380 : 1800)
  }
}

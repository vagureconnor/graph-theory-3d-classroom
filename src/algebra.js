function algebra(s) {
  s.innerHTML = `<div class="row heading"><h1>图论的另一张脸</h1><div class="phase"></div></div>
    <div class="split algebra"><figure class="viz"></figure><div class="lesson"></div></div>`
  const fig = $('figure', s),
    box = $('.lesson', s)
  const xy = Array.from({ length: 5 }, (_, i) => [
    303 + 202 * Math.sin((i * tau) / 5),
    222 - 177 * Math.cos((i * tau) / 5),
  ])
  const walks = xy.map((_, j) => [1, 4].filter(k => [1, 4].includes((k - j + 5) % 5)))
  function matrix(j) {
    box.innerHTML = `<h2>从 1 出发，走两步</h2>
      <p>邻接矩阵的 k 次幂 Mᵏ 统计恰走 k 步的<b>游走数</b>，允许重复顶点和边。下面一行依次给出走到 1 至 5 的游走数。</p>
      <div class="rowPower"><b>M²[1, · ]</b>${walks.map(({ length: n }, k) => `<span class="${k === j ? 'active' : ''}">${n}</span>`).join('')}</div><div class="explain"></div>`
    const paths = walks[j]
    let g = ''
    for (let i = 0; i < 5; i++) g += line(between(xy[i], xy[(i + 1) % 5], 0, 0), DIM, 2)
    // 走回 1 时，进、出的方向分开画，第二条游走稍后亮起。
    paths.forEach((k, index) => {
      const [x, y] = xy[k], [a, b] = xy[0]
      const mid = (sign) => `${(x+a)/2 + sign*(y-b)*.14} ${(y+b)/2 - sign*(x-a)*.14}`
      const out = j ? between(xy[0], xy[k], 0, 0) : `M${a} ${b}Q${mid(1)} ${x} ${y}`
      const back = j ? between(xy[k], xy[j], 0, 0) : `M${x} ${y}Q${mid(-1)} ${a} ${b}`
      g += pathLight(out, TEAL, 5, index * 1.15) + pathLight(back, GOLD, 4, index * 1.15 + .58)
    })
    g += xy
      .map(([x, y], i) =>
        point(x, y, 30, i + 1, i === j ? GOLD : TEAL, i === j || i === 0 || paths.includes(i)),
      )
      .join('')
    g += txt(303, 202, 'M²[1, ' + (j + 1) + ']', SOFT, 23) + txt(303, 257, paths.length, GOLD, 44, 600)
    fig.innerHTML = svg(606, 416, g, '五点环图上的两步游走')
    $('.explain', s).innerHTML =
      `<div class="softIn"><strong>${paths.length ? paths.map((k) => `1 → ${k + 1} → ${j + 1}`).join('　或　') : '没有这样的两步游走'}</strong>沿第一行逐项乘以第 ${j + 1} 列，再求和。<br>M²[1, ${j + 1}] = ${paths.length}</div>`
  }
  function ranking() {
    const links = [[1, 2], [2], [3], [1, 4], [0, 2]]
    let p = Array(5).fill(0.2),
      count = 0
    box.innerHTML = `<h2>谁更容易被访问？</h2><p>每一步有 85% 的概率沿随机链接前进，15% 的概率均匀跳转。圆的大小表示当前访问概率。</p>
    <div class="explain"><strong>π = 0.85 Mπ + 0.15 u</strong>u 是均匀分布，M 的每一列给出链接转移概率。收敛后的 π 是加入跳转后的转移矩阵对应于特征值 1 的特征向量。</div>
    `
    // 图只建一次，更新节点、边端点和概率时保持沿边流动的光迹。
    const edges = links.flatMap((to, i) => to.map(j => [i, j]))
    const paths = edges.map(([i, j]) => arrow(between(xy[i], xy[j], 38, 40), TEAL, 2.6, true))
    const nodes = xy.map(([x, y], i) =>
      `<g transform="translate(${x} ${y})" style="color:${TEAL};transition:color .2s">` +
      point(0, 0, 35, 'ABCDE'[i], 'currentColor') +
      txt(i === 0 ? 100 : i < 3 ? 81 : -81, 0, '', 'currentColor', 19, 650) + '</g>')
    fig.innerHTML = svg(606, 422, markers() + paths.join('') + nodes.join(''), '五个网页的链接与访问概率') +
      '<div class="caption"></div>'
    const pins = $$('.pin', fig), rays = $$('svg > path', fig), caption = $('.caption', fig)
    for (const pin of pins) pin.style.transition = 'transform .22s ease-out'
    for (const ray of rays) ray.style.transition = 'd .22s ease-out'
    function paint() {
      const radius = p.map(x => 21 + 69 * x)
      edges.forEach(([i, j], k) => {
        const d = between(xy[i], xy[j], radius[i] + 3, radius[j] + 5)
        rays[2*k].setAttribute('d', d)
        rays[2*k+1].setAttribute('d', d)
      })
      const peak = Math.max(...p)
      pins.forEach((pin, i) => {
        pin.style.transform = `scale(${radius[i] / 35})`
        pin.parentNode.style.color = count && p[i] === peak ? GOLD : TEAL
        pin.nextElementSibling.textContent = (p[i] * 100).toFixed(1) + '%'
      })
      caption.textContent = `第 ${count} 次迭代`
    }
    sequence(s, 30, (i) => {
      while (count < i) {
        const next = Array(5).fill(0.15 / 5)
        links.forEach((to, i) => to.forEach((j) => (next[j] += (0.85 * p[i]) / to.length)))
        p = next
        count++
      }
      paint()
    }, 255, 1200)
  }
  function minPlus() {
    box.innerHTML = `<h2>把加法换成取最小值</h2><p>两段的费用先相加，再在所有中间点里挑最小值。用带权矩阵 W 做一次这样的乘法，就能求两段路的最低费用。</p>
    <div class="formula">(W ⊗ W)ᵢⱼ = minₖ (Wᵢₖ + Wₖⱼ)</div>
    <div class="explain"><strong>Floyd–Warshall 的更新</strong>每次允许一个新中转点 k，比较原距离和经 k 中转的距离。<br>dᵢⱼ ← min(dᵢⱼ, dᵢₖ + dₖⱼ)</div>`
    const a = [70, 195],
      b = [526, 195],
      c = [293, 67],
      d = [293, 325]
    let g =
      line(between(a, c, 0, 0), DIM, 3) +
      line(between(c, b, 0, 0), DIM, 3) +
      pathLight(between(a, d, 0, 0)) +
      pathLight(between(d, b, 0, 0), TEAL, 4, 0.35)
    g +=
      point(...a, 30, 'A') + point(...b, 30, 'D') + point(...c, 30, 'B', DIM, false) + point(...d, 30, 'C')
    g +=
      txt(166, 111, 4, INK, 24) +
      txt(419, 111, 5, INK, 24) +
      txt(166, 290, 2, TEAL, 24) +
      txt(419, 290, 3, TEAL, 24)
    g += txt(298, 192, 'min(4 + 5, 2 + 3) = 5', GOLD, 25, 600)
    fig.innerHTML = svg(600, 390, g, '在 A 到 D 的两条路线中选择权值和最小的一条')
  }
  s.show = (i) => {
    if (i < 2) matrix(i ? 0 : 2)
    else if (i === 2) ranking()
    else minPlus()
    change(box)
    change(fig)
  }
}

function complexity(s) {
  const checks = [
    [
      '每条边各走一次',
      '欧拉通路',
      '检查连通性与奇度点数。',
      '每个点各走一次',
      '哈密顿通路',
      '给定路线容易验证，尚无已知的通用多项式时间算法。',
    ],
    [
      '用两种颜色',
      '二分图判定',
      'BFS 逐层交替染色，遇到同色相邻就判失败。',
      '用三种颜色',
      '3-着色判定',
      '相邻点必须异色，新增的选择让局部决定互相牵制。',
    ],
    [
      '限额内连通全图',
      '生成树预算判定',
      '求出最小生成树，再检查总权是否超出预算。',
      '限额内巡回一周',
      '旅行商判定',
      '要求总花费不超预算，经过每个点恰好一次并返回起点。',
    ],
  ]
  s.innerHTML = `<div class="heading row"><h1>P 与 NP 的边界</h1><div class="phase"></div></div>
    <div class="split vs"></div><p class="row conclusion">对 NP 问题的“是”实例，存在可在多项式时间内验证的证书。<b>P ⊆ NP，P 是否等于 NP 仍是开放问题。</b></p>`
  function render(i) {
    const deck = $('.vs', s)
    deck.innerHTML = checks[i].reduce((out, t, k, items) => {
      if (k !== 0 && k !== 3) return out
      const c = k ? GOLD : TEAL
      const xy = [
        [55, 113],
        [152, 36],
        [280, 36],
        [377, 113],
        [280, 190],
        [152, 190],
      ]
      const cycle = [
        [0, 1],
        [1, 2],
        [2, 3],
        [3, 4],
        [4, 5],
        [5, 0],
      ]
      const edges = [...cycle, ...(i === 1 ? (k ? [[1, 3]] : [[1, 4]]) : [[1, 4]])]
      let g = edges.map(([u, v]) => line(between(xy[u], xy[v], 0, 0), DIM, 2)).join('')
      if (i !== 1) {
        const route =
          i === 2
            ? k
              ? cycle
              : cycle.slice(0, 5)
            : k
              ? cycle.slice(0, 5)
              : [...cycle.slice(1), cycle[0], [1, 4]]
        route.forEach(([a, b], j) => (g += pathLight(between(xy[a], xy[b], 0, 0), c, 4, j * 0.092)))
      }
      xy.forEach(([x, y], j) => {
        const color = i === 1 ? (j === 1 && k ? RED : j % 2 ? TEAL : GOLD) : c
        g += `<g class="rise" style="animation-delay:${j * 0.07}s">${point(x, y, 16, 'ABCDEF'[j], color, i !== 0 || !!k)}</g>`
      })
      return (
        out +
        `<div class="case softIn"><div><b style="color:${c}">${k ? 'NP 完全' : 'P'}</b>${t}</div>${svg(432, 226, g, items[k + 1])}
        <h3>${items[k + 1]}</h3><p>${items[k + 2]}</p></div>`
      )
    }, '')
  }
  s.show = render
}

function reduction(s) {
  const tasks = [
    [
      '蛋白质格点折叠',
      '在三维格点模型里，是否存在符合限制且达到指定分数的折叠？',
      '给出格点坐标，可以检查连接、自交和分数。这里讨论的是简化的离散模型。',
    ],
    [
      '航班排班',
      '只考虑两两冲突，有三架飞机能排下全部航班吗？',
      '一个航班对应一个点，冲突对应一条边，三架飞机就是三种颜色。这是直接的图模型。',
    ],
    [
      '电路可满足性',
      '能否找到一组输入，使给定布尔电路输出 1？',
      '给定输入，按顺序求出每个门的值就能验证答案。可先把逻辑门的限制写成布尔公式。',
    ],
    [
      '扫雷局面判定',
      '能否安排地雷位置，同时满足所有已知数字？',
      '给定一组雷的位置，只需逐格核对相邻雷数。这个问题问的是局面是否自洽。',
    ],
  ]
  s.innerHTML = stage(
    '难题之间，如何转化？',
    `<p>若能在多项式时间内把 A 的实例变成 B 的实例，且<b>两者的答案同为“是”或同为“否”</b>，就记作 A ≤ₚ B。</p>
    <div class="explain" id="caseText"></div><p class="caption">如果 3-着色或哈密顿通路有多项式时间算法，所有 NP 问题都能在多项式时间内求解。</p>`,
    `<div class="sources">${tasks.map(([name]) => `<div>${name}</div>`).join('')}</div><div class="reductions"></div><div class="caption">箭头表示多项式时间规约，允许中间步骤</div>`,
  )
  function show(i) {
    const [, q, why] = tasks[i]
    $('#caseText', s).innerHTML = `<div class="softIn"><strong>${q}</strong>${why}</div>`
    $$('.sources > div', s).forEach((b, k) => b.classList.toggle('on', i === k))
    let g = markers()
    for (let k = 0; k < 4; k++) {
      const y = 56 + 98 * k
      const d = `M212 ${y}C270 ${y} 265 203 323 203`
      g += k === i ? pathLight(d) : line(d, DIM, 1.5, 'opacity=".48"')
    }
    g += point(360, 203, 40, 'NP')
    for (const [y, label] of [
      [95, '3-着色'],
      [311, '哈密顿通路'],
    ]) {
      const d = `M400 203C479 203 442 ${y} 505 ${y}`
      g +=
        arrow(d, GOLD, 3, true) +
        circle(575, y, 65, '#ffb36910', `stroke="${GOLD}" stroke-width="2"`) +
        txt(575, y, label, GOLD, 21, 600)
    }
    $('.reductions', s).innerHTML = svg(658, 406, g, '四种判定问题到两个 NP 完全问题的规约关系')
  }
  s.show = (i) => show([1, 2, 3, 0][i])
}
function reflection(s) {
  s.classList.add('hero')
  const lines = [
    '互联网中，路由器是顶点，通信链路是边。',
    '语言模型中，词元之间的注意力权重可以画成有向图。',
    '大脑中，神经元通过突触传递信号。',
  ]
  s.innerHTML = `<canvas class="orb" aria-label="路由网络、注意力和神经网络的空间示意图"></canvas>
    <div class="heroIntro"><h1>你正在用一张图，<br>理解这一页。</h1>
    <div class="lines">${lines.map((l) => `<p>${l}</p>`).join('')}</div></div>`
  const orb = $('canvas', s)
  s.leave = drawSpace(orb, true)
  s.show = (step) => {
    $$('.lines p', s).forEach((el, i) => el.classList.toggle('lit', i <= step))
    orb.focusMesh(step)
  }
}
function closing(s) {
  s.classList.add('hero')
  const recap = [
    ['顶点表示什么？', '一个人、一片陆地，或一个完整的状态。'],
    ['边和权表示什么？', '哪些状态可以互相到达？每一步要付出多少代价？'],
    ['我们到底要求什么？', '步数最少、总费用最低，还是让更多人匹配成功？'],
  ]
  s.innerHTML = `<canvas class="orb" aria-label="回到开场的三维纽结"></canvas>
    <div class="heroIntro"><h1>写代码前，<br>先问<em>三个问题。</em></h1>
    <div class="questions">${recap.map(([q, a], i) => `<div><b>${pad(i + 1)}</b><div><h2>${q}</h2><p>${a}</p></div></div>`).join('')}</div></div>`
  s.leave = drawSpace($('canvas', s))
}

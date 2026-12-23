// 透视投影。顶点、管面上的网格、流光共用同一组空间坐标。
const tau = Math.PI * 2
function randomSource(seed) {
  return () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
}
function mesh(neural) {
  const points = [],
    edges = [],
    random = randomSource(72)
  if (neural) {
    // 两簇有纵向分界的空间网络
    for (let k = 0; k < 2; k++) {
      for (let i = 0; i < 460; i++) {
        const a = random() * tau,
          mu = random() * 2 - 1,
          r = Math.sqrt(1 - mu * mu),
          v = 0.62 + 0.4 * random()
        points.push([
          (k ? 1 : -1) * (1.51 + 1.38 * v * mu),
          2.65 * r * v * Math.cos(a),
          1.82 * r * v * Math.sin(a),
          random(),
        ])
        const n = points.length - 1
        for (let j = k * 460; j < n; j++) {
          const d =
            (points[j][0] - points[n][0]) ** 2 +
            (points[j][1] - points[n][1]) ** 2 +
            (points[j][2] - points[n][2]) ** 2
          if (d < 0.31) edges.push([n, j])
        }
      }
    }
    const middle = points.map((p, i) => [i, ...p]).filter((p) => Math.abs(p[1]) < 0.52)
    for (const [i, x, y, z] of middle)
      for (const [j, u, v, k] of middle)
        if (x < 0 && u > 0 && Math.hypot(y - v, z - k) < 0.65) edges.push([i, j])
    return { points, edges }
  }
  const N = 150,
    M = 18
  const core = (t) => [
    Math.sin(t) + 2 * Math.sin(2 * t),
    Math.cos(t) - 2 * Math.cos(2 * t),
    -1.11 * Math.sin(3 * t),
  ]
  for (let i = 0; i < N; i++) {
    const t = (tau * i) / N,
      center = core(t),
      next = core(t + 0.001)
    const [dx, dy, dz] = next.map((p, j) => p - center[j])
    const h = Math.hypot(dx, dy),
      l = Math.hypot(h, dz)
    const normal = [-dy / h, dx / h, 0],
      binormal = [(-dx * dz) / h / l, (-dy * dz) / h / l, h / l]
    for (let j = 0; j < M; j++) {
      const a = (tau * j) / M + 2 * t + 0.16 * Math.sin(t * 3),
        r = 0.55 + 0.155 * Math.cos(t * 3 + 0.8) + 0.06 * Math.sin(a * 3)
      const key = i * M + j
      points.push([
        ...center.map(
          (x, k) => x + r * (normal[k] * Math.cos(a) + binormal[k] * Math.sin(a)) + (random() - 0.5) * 0.024,
        ),
        random(),
      ])
      edges.push([key, (key + M) % (M * N), j === 1], [key, i * M + ((j + 1) % M)])
      if (random() < 0.68) edges.push([key, ((i + 1) % N) * M + ((j + 1) % M)])
    }
  }
  return { points, edges, N, M }
}
// 同一批三维粒子依次构成路由球面、词元簇、神经网络。
function networkShapes(brain) {
  const nodes = brain.points
  const sphere = [], tokens = [], grid = [], groups = []
  const words = ['我', '用', '图', '表示', '好友', '关系']
  nodes.forEach(([, , , r], i) => {
    const z = 1 - (i + .5) * 2 / nodes.length, a = i * 2.39996323
    const d = Math.sqrt(1 - z*z)
    const unit = [d * Math.cos(a), z, d * Math.sin(a)]
    sphere.push([...unit.map(v => v * 2.85), r])
    for (const stride of [34, 55, 89]) if (i + stride < nodes.length) grid.push([i, i + stride])
    const k = i % words.length, t = k * tau / words.length
    const center = [2.6 * Math.sin(t), -2.5 * Math.cos(t), .68 * Math.cos(2*t)]
    tokens.push([...unit.map((v,j) => center[j] + (i < 6 ? 0 : v * (.39 + .25 * r))), r])
    if (i >= 6) groups.push([i, k], [i, i - 6])
  })
  return [{points: sphere, edges: grid}, {points: tokens, edges: groups, words}, brain]
}
// 只缓存与视口无关的网格，前后翻页时复用。
let knotMesh, networkMeshes, finalMesh
function drawSpace(el, neural = false) {
  const ctx = el.getContext('2d'),
    random = randomSource(37)
  const finale = el.closest('#s16')
  const opening = el.closest('#s1')
  const form = neural ? null : (knotMesh ??= mesh(false))
  const { N, M } = form || {}
  if (finale && !finalMesh) {
    const points = form.points.map((p, k) => {
      const t = tau * Math.floor(k / M) / N
      const u = tau * (k % M) / M + t * 3
      const r = .27 + .14 * Math.cos(5 * t) + .07 * Math.sin(2 * u)
      return [(5.48+r*Math.cos(u))*Math.cos(t), (2.9+r*Math.cos(u))*Math.sin(t),
        .85*Math.sin(3*t) + .42*Math.sin(u), p[3]]
    })
    finalMesh = { points, edges: form.edges }
  }
  const shapes = neural ? (networkMeshes ??= networkShapes(mesh(true))) : [finale ? finalMesh : form]
  const pos = el.projected = shapes[0].points.map(() => [0, 0, 0, 0, 0])
  const blend = neural && shapes[0].points.map(p => p.slice())
  let target = 0, previous = 0, initial = true, started, source, current
  el.focusMesh = (step) => {
    // 若连续按键打断变形，保留按键瞬间的中间形态。
    source = initial || still ? null : current === blend ? blend.map(p => p.slice()) : current
    started = performance.now()
    previous = target
    target = step
    if (still || initial && step !== 0) paint(started)
    initial = false
  }
  const buckets = Array.from({ length: 8 }, () => [])
  const particles = Array.from({ length: 1200 }, () => [
    random() * 10 - 5,
    random() * 9 - 4.5,
    random() * 6 - 3,
    random(),
  ])
  // 同色、相近亮度的粒子共享一次填充，保留独立的光晕。
  const colors = ['#8ae5ff', GOLD, '#d7feff', '#52cacc']
  const dots = Array.from({ length: colors.length * 16 }, () => [])
  const star = [0, 0, 0, 0, 0]
  function enqueue(x, y, radius, color, opacity) {
    const level = Math.round(15 * opacity)
    if (level > 0) dots[color * 16 + level].push(x, y, radius)
  }
  const flares = [TEAL, GOLD, '#defaff'].map((c) => {
    const sprite = document.createElement('canvas')
    sprite.width = sprite.height = 100
    const g = sprite.getContext('2d'),
      grad = g.createRadialGradient(50, 50, 0, 50, 50, 50)
    for (const [at, alpha] of [
      [0, 'ff'],
      [0.08, 'de'],
      [0.19, '79'],
      [0.42, '2a'],
      [1, '00'],
    ])
      grad.addColorStop(at, c + alpha)
    g.fillStyle = grad
    g.fillRect(0, 0, 100, 100)
    return sprite
  })
  const origin = performance.now()
  let raf
  function paint(now) {
    if (!el.isConnected) return
    const w = el.width,
      h = el.height,
      unit = Math.min(w, h) / 8.1
    const age = Math.max(0, now - origin) / 1000,
      t = still ? 0 : age
    const { points, edges, words } = shapes[target]
    const turn = source ? clamp((now - started) / 1460, 0, 1) : 1
    const mixShape = turn * turn * (3 - 2 * turn)
    current = points
    if (turn < 1) {
      const flutter = Math.sin(turn * Math.PI) * .5
      for (let i = 0; i < points.length; i++) {
        const start = source[i], end = points[i], p = blend[i]
        p[0] = start[0] + (end[0]-start[0])*mixShape + flutter*Math.sin(i)
        p[1] = start[1] + (end[1]-start[1])*mixShape
        p[2] = start[2] + (end[2]-start[2])*mixShape + flutter*Math.cos(i)
      }
      current = blend
    }
    const roll = t * .55
    const intro = still || !opening ? 1 : 1 - (1 - clamp(t / 1.62, 0, 1)) ** 4
    const rx = finale ? .09*Math.sin(roll) : 0.12 + 0.2 * Math.sin(roll * 0.78) + 0.8 * (1 - intro),
      ry = finale ? .15*Math.cos(.76*roll) : 0.36 * Math.sin(roll * 0.63 + 0.55) + 0.2
    const rz = finale ? -.1+.06*Math.sin(roll*.43) : (neural ? -.21 + .24 * Math.sin(.52 * roll) : -.47 + roll * .17) + (1 - intro) * .9
    const [cx, cy, cz] = [rx, ry, rz].map(Math.cos),
      [sx, sy, sz] = [rx, ry, rz].map(Math.sin)
    const zoom = unit * (0.54 + 0.46 * intro) * (neural ? .98 : 1)
    const project = ([x, y, z, size], out) => {
      const u = x * cy + z * sy,
        v = y * cx - (z * cy - x * sy) * sx,
        d = y * sx + (z * cy - x * sy) * cx,
        f = 12 / (12 - d)
      out[0] = w * .5 + zoom * f * (u * cz - v * sz)
      out[1] = h * .5 + zoom * f * (u * sz + v * cz)
      out[2] = d
      out[3] = size
      out[4] = f
    }
    ctx.clearRect(0, 0, w, h)
    ctx.globalCompositeOperation = 'lighter'
    ctx.globalAlpha = Math.min(1, intro * 1.7)
    const alpha = ctx.globalAlpha
    const glow = (x, y, s, n) => ctx.drawImage(flares[n], x - s, y - s, 2 * s, 2 * s)
    function dot(x, y, r, c) {
      ctx.fillStyle = c
      ctx.beginPath()
      ctx.arc(x, y, r, 0, tau)
      ctx.fill()
    }
    ctx.save()
    ctx.translate(w / 2, h / 2)
    for (let i = 0; !finale && i < 3; i++) {
      ctx.beginPath()
      ctx.ellipse(
        0,
        0,
        unit * (4.12 - 0.21 * i),
        unit * [1.62, 3.64, 2.2][i],
        [-0.52, 0.5, 0.89][i] + roll * 0.06,
        0,
        tau,
      )
      ctx.setLineDash(i === 1 ? [2, unit * 0.059] : [])
      ctx.strokeStyle = i === 0 ? '#5ba4b759' : '#3b97ac46'
      ctx.lineWidth = unit * 0.006
      ctx.stroke()
    }
    ctx.restore()
    for (const p of particles) {
      project(p, star)
      const x = star[0], y = star[1], r = star[3], dx = x - w / 2, dy = y - h / 2
      if (finale && (dx / 1.8) ** 2 + dy * dy < (unit * 2.13) ** 2) continue
      const d2 = (dx * dx + dy * dy) / (unit * 4.6) ** 2
      const fade = clamp(1.1 - d2 * d2, 0, 1) * (0.14 + 0.55 * r * r)
      if (r > 0.987) {
        ctx.globalAlpha = alpha * fade
        glow(x, y, unit * 0.095, r > 0.995 ? 1 : 0)
      }
      enqueue(x, y, unit * (0.002 + 0.007 * r ** 4), r > 0.96 ? 1 : 0, fade)
    }
    for (let i = 0; i < current.length; i++) project(current[i], pos[i])
    ctx.lineCap = 'round'
    // 远处的边变暗，近处的边保留独立反光
    for (const bucket of buckets) bucket.length = 0
    // 前半程收起上一形态的边，后半程再连成目标拓扑。
    const wire = turn < .5 ? previous : target
    const opacity = (wire === 0 ? 1.62 : .96) * (1 - Math.sin(turn * Math.PI))
    for (const edge of shapes[wire].edges) {
      if (edge[2]) continue
      const z = pos[edge[0]][2] + pos[edge[1]][2]
      buckets[clamp(Math.floor(4 + z * 0.72), 0, 7)].push(edge)
    }
    for (let b = 0; b < 8; b++) {
      ctx.beginPath()
      for (const edge of buckets[b]) {
        const p = pos[edge[0]],
          q = pos[edge[1]]
        ctx.moveTo(p[0], p[1])
        ctx.lineTo(q[0], q[1])
      }
      ctx.globalAlpha = alpha * (0.078 + 0.32 * (b / 7) ** 2) * (neural ? opacity : 1)
      ctx.strokeStyle = b < 4 ? '#4284b0' : '#49dee0'
      ctx.lineWidth = unit * (0.004 + b * 0.00085)
      ctx.stroke()
    }
    for (const [x, y, z, r, f] of pos) {
      const near = clamp(0.5 + z * 0.185, 0.04, 1)
      const opacity = 0.15 + 0.85 * near
      if (r > 0.98) {
        ctx.globalAlpha = alpha * opacity
        glow(x, y, unit * (r > 0.991 ? 0.255 : 0.11) * f, r > 0.995 ? 1 : 0)
      }
      enqueue(x, y, unit * (0.005 + 0.012 * r * r + (r > 0.988 ? 0.016 : 0)) * f,
        r > 0.995 ? 1 : r > 0.84 ? 2 : 3, opacity)
    }
    for (let i = 0; i < dots.length; i++) {
      const batch = dots[i]
      if (!batch.length) continue
      ctx.fillStyle = colors[Math.floor(i / 16)]
      ctx.globalAlpha = alpha * (i % 16) / 15
      ctx.beginPath()
      for (let j = 0; j < batch.length; j += 3) {
        const x = batch[j], y = batch[j + 1], r = batch[j + 2]
        ctx.moveTo(x + r, y)
        ctx.arc(x, y, r, 0, tau)
      }
      ctx.fill()
      batch.length = 0
    }
    if (!neural) {
      for (let i = 0; i < N; i++) {
        const p = pos[i * M + 1],
          q = pos[((i + 1) % N) * M + 1]
        const phase = (1 + i / N - ((t * 0.06) % 1)) % 1
        ctx.globalAlpha = alpha * clamp(0.67 + 0.2 * p[2], 0.19, 1)
        ctx.strokeStyle = phase < 0.09 ? '#ffe2ae' : '#e9883e'
        ctx.lineWidth = unit * 0.019 * p[4]
        ctx.beginPath()
        ctx.moveTo(p[0], p[1])
        ctx.lineTo(q[0], q[1])
        ctx.stroke()
        if (i % 10 === 0) {
          const size = unit * p[4]
          glow(p[0], p[1], size * 0.34, 1)
          dot(p[0], p[1], size * 0.048, '#ffb361')
          ctx.beginPath()
          ctx.arc(p[0], p[1], size * 0.081, 0, tau)
          ctx.strokeStyle = '#ffb464a6'
          ctx.lineWidth = size * 0.009
          ctx.stroke()
        }
      }
    }
    for (let i = 0; i < (neural ? 16 : 4); i++) {
      const l = (t * (neural ? 0.71 : 0.041) + i * 0.25) % 1
      const [a, b] = neural
        ? edges[(Math.floor(t * 0.71 + i * 0.34) + i * 171) % edges.length]
        : [Math.floor(l * N) * M + 1, ((Math.floor(l * N) + 1) % N) * M + 1]
      const mix = neural ? (t * 0.71 + i * 0.34) % 1 : (l * N) % 1,
        p = pos[a],
        q = pos[b],
        x = p[0] + mix * (q[0] - p[0]),
        y = p[1] + mix * (q[1] - p[1])
      ctx.globalAlpha = alpha * (neural ? mixShape * (0.4 + 0.6 * Math.sin(mix * Math.PI)) : 0.95)
      glow(x, y, unit * (neural ? 0.37 : 0.6), 1)
      dot(x, y, unit * 0.046, '#fff9e7')
    }
    if (neural && target === 0) {
      for (let i = 0; i < 10; i++) {
        const [x,y] = pos[67*i+55], [u,v] = pos[(203*i+245)%pos.length]
        const bend = (i % 2 ? 1 : -1) * .19
        const ax = (x+u)/2 + (v-y)*bend, ay = (y+v)/2 - (u-x)*bend
        ctx.globalAlpha = .52 * mixShape
        ctx.strokeStyle = '#ffc07b'
        ctx.lineWidth = .011 * unit
        ctx.beginPath()
        ctx.moveTo(x,y)
        ctx.quadraticCurveTo(ax,ay,u,v)
        ctx.stroke()
        const m = (t * .22 + i * .19) % 1, q = 1-m
        glow(x,y,.24*unit,1)
        glow(x*q*q+2*ax*m*q+u*m*m,y*q*q+2*ay*m*q+v*m*m,.32*unit,1)
      }
    }
    if (words) {
      const [x, y] = pos[5]
      for (let i=0; i<5; i++) {
        const [u, v] = pos[i], weight = [.06,.08,.21,.14,.51][i]
        ctx.globalAlpha = mixShape * (.34 + weight)
        ctx.strokeStyle = i === 4 ? GOLD : TEAL
        ctx.lineWidth = unit * (.005 + weight * .09)
        ctx.beginPath()
        ctx.moveTo(x,y)
        ctx.lineTo(u,v)
        ctx.stroke()
        const angle = Math.atan2(v-y,u-x)
        ctx.save()
        ctx.translate(u, v)
        ctx.rotate(angle)
        ctx.fillStyle = ctx.strokeStyle
        ctx.beginPath()
        ctx.moveTo(-unit*.42,0)
        ctx.lineTo(-unit*.57,-unit*.07)
        ctx.lineTo(-unit*.57,unit*.07)
        ctx.fill()
        ctx.restore()
        const f = (t*.44 + i*.25) % 1
        glow(x+(u-x)*f,y+(v-y)*f,unit*(.17+weight*.46),1)
      }
      ctx.globalCompositeOperation = 'source-over'
      ctx.globalAlpha = mixShape
      ctx.font = '600 '+unit*.28+'px "Lecture Sans","PingFang SC",sans-serif'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      words.forEach((word,i) => {
        const [u,v] = pos[i]
        dot(u,v,unit*.38,'#0e2638')
        ctx.fillStyle = i === 5 ? GOLD : INK
        ctx.fillText(word,u,v)
      })
    }
    ctx.globalAlpha = 1
  }
  let lastPaint = 0
  function loop(t) {
    if (!el.isConnected) return
    // 旋转很慢，限 30fps 绘制，工作量减半，视觉几乎无差（防本机卡顿）
    if (t - lastPaint >= 33) { lastPaint = t; paint(t) }
    raf = requestAnimationFrame(loop)
  }
  function fit() {
    const w = el.clientWidth, h = el.clientHeight
    const d = Math.min(1.5, devicePixelRatio, 1152 / Math.max(w, h))
    const width = Math.round(w * d), height = Math.round(h * d)
    if (current && width === el.width && height === el.height) return
    el.width = width
    el.height = height
    paint(performance.now())
    if (!still && !raf) raf = requestAnimationFrame(loop)
  }
  const obs = new ResizeObserver(fit)
  fit()
  obs.observe(el)
  return () => {
    obs.disconnect()
    cancelAnimationFrame(raf)
  }
}

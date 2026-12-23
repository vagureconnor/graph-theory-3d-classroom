// x、y 按画幅，z 按焦距。后三个角依次为偏航、俯仰、滚转。
// 相邻两页固定在空间中，移动的是同一台相机。倒放沿原轨迹返回。
const flights = [
  null,
  // 目标位置       目标朝向        拉远   弧高    时长
  [ .23, .04,-.74,  20, -8, -8,  -.06, -.06, 1250], // 穿过纽结
  [ .06, .98,-.24,  -7, 48,  4,   .13,  .00, 1190], // 俯降到桥面
  [1.03,-.08, .18,  32, -5,  0,   .31, -.14, 1140], // 沿河横移
  null,                                             // 同一张校园图
  [-.66,-.91,-.21, -25,-31, -6,   .16, -.17, 1160],
  [-1.1, .05, .00, -40,  8, 13,   .08,  .22, 1140],
  [-.02,1.05, .08,   0, 51, -8,   .23, -.05, 1220], // 汇率盘下方的三层路网
  [1.08, .13,-.18,  38,  0,  2,   .17,  .13, 1110],
  [-.42, .08,-.57, -23,  6,  7,  -.04, -.12, 1220], // 招聘网络展开成像素
  [ .54,-.19, .45,  21,-12,-15,   .21,  .16, 1280],
  [ .04,-1.1, .08,   7,-37,  1,   .29,  .05, 1120],
  [ .97, .62,-.24,  26, 18,-10,   .16, -.20, 1100],
  [ .30, .02,-.69, -12,  6, 12,  -.07,  .09, 1300], // 进入规约图的节点
  [-.13,-.14, .19, -29,  3,-16,   .27, -.08, 1240],
  [ .28, .00,-.38,   0,  0, 11,   .16,  .06, 1560], // 纽结舒展为圆环
]
const glide = t => t * t * (3 - 2 * t)
const lens = $('#lens'), warp = $('#warp')
let endFlight

function cameraPath(shot, width, height) {
  const [x,y,z,yaw,pitch,roll,pull,bend] = shot
  // 每一段使用起始页的局部坐标系，避免经过多页后坐标误差累积。
  function pose(u) {
    const arch = 4 * u * (1 - u)
    return new DOMMatrix()
      .translateSelf(width * (x*u - y*bend*arch*.52), height * (y*u + x*bend*arch), width * z*u)
      .rotateAxisAngleSelf(0, 1, 0, yaw*u)
      .rotateAxisAngleSelf(1, 0, 0, pitch*u)
      .rotateAxisAngleSelf(0, 0, 1, roll*u + 18*bend*arch)
  }
  const end = pose(1)
  function view(t) {
    const u = glide(t)
    return new DOMMatrix().translateSelf(0, 0, -width*pull*4*u*(1-u)).multiplySelf(pose(u).inverse())
  }
  return { end, view }
}

function landmarks(s, page, cut) {
  const panel = $('.orb,.viz,.vs', s)
  const center = (x,y) => [x-innerWidth/2, y-innerHeight/2]
  if (panel.projected) {
    const rect = panel.getBoundingClientRect()
    return panel.projected.map(([x,y]) => center(rect.x+x*rect.width/panel.width, rect.y+y*rect.height/panel.height))
  }
  if (page === 10) {
    // 一次读取整个像素平面的投影，避免为 513 个像素逐一查询布局。
    const m = $('.diagram', panel).getScreenCTM()
    if (m) return Array.from({length: 513}, (_, i) => {
      const x = i%27*20+10, y = Math.floor(i/27)*20+10
      return center(m.a*x+m.c*y+m.e, m.b*x+m.d*y+m.f)
    })
  }
  const query = {2:'[data-person] use',3:cut === 2 ? '.span' : '[data-land] .pin',
    4:'.vertex', 9:'.pin, use', 13:'.pin, circle[r="65"]'}[page] || '.pin'
  const anchors = $$(query, panel)
  if (!anchors.length) anchors.push(panel)
  return anchors.map(el => {
    const r = el.getBoundingClientRect()
    return center(r.x+r.width/2,r.y+r.height/2)
  })
}

// 粒子与课件共用世界坐标和透视。远处的星点固定，近处的点在两幅图之间迁移。
function flightLights(a, b, cut, path, focus, duration, reverse, time) {
  const w = innerWidth, h = innerHeight, random = randomSource(891+cut)
  const ratio = Math.min(devicePixelRatio, 1.5, 1600/w)
  if (warp.width !== Math.round(w*ratio) || warp.height !== Math.round(h*ratio)) {
    warp.width = Math.round(w*ratio)
    warp.height = Math.round(h*ratio)
  }
  const ctx = warp.getContext('2d')
  ctx.setTransform(ratio,0,0,ratio,0,0)
  ctx.globalCompositeOperation = 'lighter'
  const pixels = cut === 9 || cut === 10
  const count = pixels ? 513 : [1,13,14,15].includes(cut) ? 720 : cut === 2 ? 7 : cut === 3 ? 6 : 0
  const from = count && landmarks(a, cut, cut), to = count && landmarks(b, cut+1, cut)
  const sample = (array,i) => array[array.length > count ? Math.floor(i*array.length/count) : i%array.length]
  const dots = []
  for (let i=0; i<count+225; i++) {
    const floating = i >= count
    const [x,y] = floating ? [focus*(random()-.5)*2.5,h*(random()-.5)*2.7] : sample(from,i)
    const z = floating ? focus*(random()*1.3-.94) : 0
    const end = floating ? {x,y,z} : path.end.transformPoint(new DOMPoint(...sample(to,i)))
    dots.push({x,y,z, dx:end.x-x, dy:end.y-y, dz:end.z-z,
      rise:floating ? 0 : (random()-.5)*h*.46, depth:floating ? 0 : random()*focus*.28,
      size:(floating ? .45+random()*.94 : count<10 ? 4.5 : .85+random()*1.25)*h/850,
      color:i%6 === 0 || cut === 2 && !floating ? GOLD : TEAL,
      lag:random()*.14, floating})
  }
  let frame
  function paint() {
    const t = clamp(time()/duration,0,1), u = reverse ? 1-t : t
    const {m11,m12,m13,m21,m22,m23,m31,m32,m33,m41,m42,m43} = path.view(u)
    const alpha = Math.sin(Math.PI*t)**1.6
    ctx.clearRect(0,0,w,h)
    let px, py
    for (const p of dots) {
      const q = p.floating ? 0 : glide(clamp((u-p.lag)/.86,0,1)), arc = 4*q*(1-q)
      const x = p.x+p.dx*q, y = p.y+p.dy*q+p.rise*arc, z = p.z+p.dz*q+p.depth*arc
      const depth = m13*x+m23*y+m33*z+m43
      if (depth > .92*focus) continue
      const k = focus/(focus-depth)
      const sx = w/2+k*(m11*x+m21*y+m31*z+m41)
      const sy = h/2+k*(m12*x+m22*y+m32*z+m42)
      if (sx<0 || sx>w || sy<0 || sy>h) continue
      const r = Math.min(k,3)*p.size
      ctx.globalAlpha = alpha*(p.floating ? .38 : .84)
      ctx.fillStyle = p.color
      if (pixels || p.floating) ctx.fillRect(sx-r,sy-r,r*2,r*2)
      else {
        ctx.beginPath()
        ctx.arc(sx,sy,r,0,tau)
        ctx.fill()
      }
      if (p.floating || count < 10) {
        if (px !== undefined && (!p.floating || (sx-px)**2+(sy-py)**2 < (focus*.15)**2)) {
          ctx.globalAlpha = alpha*(p.floating ? .12 : .58)
          ctx.strokeStyle = p.color
          ctx.lineWidth = p.floating ? 1 : 2
          ctx.beginPath()
          ctx.moveTo(px,py)
          ctx.lineTo(sx,sy)
          ctx.stroke()
        }
        px = sx
        py = sy
      }
    }
    if (t < 1) frame = requestAnimationFrame(paint)
  }
  frame = requestAnimationFrame(paint)
  return () => {
    cancelAnimationFrame(frame)
    ctx.clearRect(0,0,w,h)
  }
}

function transition(old, s, before, next) {
  if (still) { old?.remove(); return }
  const cut = Math.min(before,next), reverse = before > next
  const adjacent = Math.abs(before-next) === 1
  const shot = adjacent ? flights[cut] : null
  const duration = shot ? shot[8] : 780
  if (next === 16 || !old && next === 1) {
    const rows = next === 16 ? '.tag, h1 span, p' : '.heroIntro > *'
    $$(rows,s).forEach((el,i) => el.animate([
      {opacity:0, transform:'translateY(1.15rem) scale(.94)'}, {opacity:1, transform:'none'}
    ], {duration:760,delay:(old ? duration*.60 : 80)+i*105,easing:'cubic-bezier(.2,.78,.18,1)',fill:'backwards'}))
  }
  if (!old) return
  const animations = []
  function play(el, frames, ms = duration, delay = 0) {
    const animation = el.animate(frames,{duration:ms,delay,fill:'both'})
    animations.push(animation)
    return animation
  }
  let clearLights, clock
  if (shot) {
    const [a,b] = reverse ? [s,old] : [old,s]
    const focus = Math.min(innerWidth,innerHeight*1.85)
    const path = cameraPath(shot,focus,innerHeight)
    // 相机关键帧一次算好，交给合成器。像素、头像和画布坐标只在移动前读取。
    const frames = Array.from({length:33},(_,i) => ({transform:path.view(i/32).toString()}))
    if (reverse) frames.reverse()
    lens.style.perspective = focus+'px'
    clearLights = flightLights(a,b,cut,path,focus,duration,reverse,() => clock.currentTime)
    clock = play(deck,frames)
    b.style.transform = path.end.toString()
    const far = Math.hypot(shot[0],shot[1]) > .86
    const start = far ? .38 : .29, finish = far ? .76 : .66
    play(old,[{opacity:1},{opacity:1,offset:start},{opacity:0,offset:finish},{opacity:0}])
    play(s,[{opacity:0},{opacity:0,offset:1-finish},{opacity:1,offset:1-start},{opacity:1}])
    if (!far) {
      // 前后页靠得较近时先收走文字，保留图形在同一视野中的交接。
      for (const el of $$('.copy,.question,.heading,.matchInfo,.lesson,.heroIntro',old))
        play(el,[{opacity:1},{opacity:0}],duration*.34)
      for (const el of $$('.copy,.question,.heading,.matchInfo,.lesson,.heroIntro',s))
        play(el,[{opacity:0},{opacity:1}],duration*.29,duration*.55)
    }
    const dx = -Math.round(shot[0]*4)*4.2, dy = -Math.round(shot[1]*3)*4.2
    const drift = [0,.5,1].map(t => ({transform:
      `translate(${dx*t}rem,${dy*t}rem) rotate(${t===.5 ? -shot[5]*.37 : 0}deg) scale(${t===.5 ? 1-shot[2]*.32 : 1})`}))
    if (reverse) drift.reverse()
    drift[0].easing = 'ease-in'
    drift[1].easing = 'ease-out'
    play($('#grid'),drift)
  } else if (cut === 4 && adjacent) {
    // 这两页共用同一张地图。镜头锁住校园，让边数组从景深中换成代码。
    const graph = $('.diagram',s)
    const start = $('.diagram',old).getBoundingClientRect(), end = graph.getBoundingClientRect()
    $('.viz',old).style.visibility = 'hidden'
    const move = `translate(${start.x-end.x}px,${start.y-end.y}px) scale(${start.width/end.width})`
    graph.style.transformOrigin = 'left top'
    clock = play(graph,[{transform:move,easing:'ease-in-out'},{transform:'none'}])
    const side = reverse ? -1 : 1
    const folded = `perspective(78rem) translateZ(-12rem) rotateY(${side*42}deg) translateX(-27%)`
    play($('.copy',old),[{opacity:1,transform:'none'},{opacity:0,transform:folded}],duration*.48)
    play($('.copy',s),[{opacity:0,transform:folded,easing:'ease-out'},{opacity:1,transform:'none'}],duration*.66,duration*.34)
    change($('.viz',s).lastElementChild)
  } else {
    play(old,[{opacity:1},{opacity:0}],duration*.46)
    clock = play(s,[{opacity:0},{opacity:1}],duration*.64,duration*.36)
  }
  const release = () => s.classList.remove('arriving')
  const reveal = setTimeout(release,s.entryDelay)
  endFlight = clock.onfinish = () => {
    clock.onfinish = null
    clearTimeout(reveal)
    release()
    clearLights?.()
    old.remove()
    s.style.removeProperty('transform')
    for (const animation of animations) animation.cancel()
    endFlight = null
  }
}

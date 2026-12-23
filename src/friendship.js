// 外圈每人和左右两位同学、中心的小林互为好友。
const classmates = ['小王', '小周', '小陈', '小杨', '小赵', '小李', '小林']
const friendPairs = Array.from({ length: 6 }, (_, i) => [[i, (i + 1) % 6], [i, 6]]).flat()
const contacts = classmates.map((_, i) =>
  friendPairs.filter((pair) => pair.includes(i)).map(([a, b]) => (a === i ? b : a)),
)
function friendStats(i) {
  const counts = contacts[i].map((j) => contacts[j].length)
  const own = counts.length
  return { own, counts, mean: counts.reduce((sum, n) => sum + n, 0) / own }
}

function friendDiagram(selected = -1, abstract = false) {
  const xy = [[67, 190], [179, 54], [433, 54], [553, 190], [441, 324], [171, 324], [310, 190]]
  const focus = contacts[selected] || []
  const preview = selected < 0 && !abstract
  let g = profileArt()
  g += '<g class="socialOrbit"><ellipse cx="310" cy="193" rx="292" ry="184" stroke="#82efe236" fill="none" stroke-dasharray="2 7"/><ellipse cx="310" cy="193" rx="278" ry="171" stroke="#82efe216" fill="none"/></g>'
  for (const [a, b] of friendPairs) {
    const lit = abstract || a === selected || b === selected
    const [x, y] = xy[a], [u, v] = xy[b]
    const d = b === 6 ? between(xy[a], xy[b], 33, 33)
      : `M${x} ${y} Q${(x + u) * .61 - 68} ${(y + v) * .585 - 32} ${u} ${v}`
    const color = abstract || preview ? TEAL : GOLD
    g += line(d, '#051427', 6) + line(d, lit ? color : preview ? '#5999a8' : '#34576c', 2.1)
    if (lit || preview) g += pathLight(d, color, lit ? 3.2 : 1.5, .063 * a)
  }
  xy.forEach(([x, y], i) => {
    const active = i === selected
    const c = abstract ? i === 6 ? GOLD : TEAL : active || preview ? TEAL : focus.includes(i) ? GOLD : DIM
    const n = contacts[i].length
    g += `<g transform="translate(${x} ${y})" data-person="${i}">`
    if (abstract) {
      g += point(0, 0, 32, n, c) + degreeRing(0, 0, 41, n, c)
    }
    const faded = !preview && !abstract && !active && !focus.includes(i)
    if (faded) g += '<rect x="-43" y="-43" width="86" height="86" rx="22" fill="#0a1b2b"/>'
    g += `<g class="${abstract ? 'dissolve' : 'face'}" opacity="${faded ? '.54' : 1}">`
    if (!faded) g += circle(0, 0, 71, c, 'class="halo" opacity=".12"')
    g += `<rect x="-43" y="-43" width="86" height="86" rx="22" fill="#0a1b2b" stroke="${c}" stroke-width="${active ? 3 : 1.9}"/>`
    g += portrait(i, 0, 0, 77)
    if (!preview && !abstract)
      g += circle(37, -32, 18, c, 'stroke="#0d2131" stroke-width="3"') + txt(37, -32, n, '#081724', 22, 700)
    g += txt(i === 0 ? -8 : i === 3 ? 8 : 0, 61, classmates[i], active ? TEAL : INK, 20, active ? 650 : 530)
    g += '</g></g>'
  })
  return `<svg class="diagram" viewBox="0 -6 620 414" role="group" aria-label="七位同学的微信好友关系">${g}</svg>`
}

function frequencyDiagram() {
  let g = profileArt() + txt(310, 19, '小林在这 6 份好友名单里都出现了', INK, 24, 600)
  g += '<rect x="18" y="142" width="584" height="44" rx="10" fill="#ffac5619" stroke="#ffac5644"/>'
  contacts[6].forEach((i, j) => {
    const x = 65 + j * 98
    g += txt(x, 63, classmates[i], TEAL, 21, 600)
    contacts[i].filter((k) => k !== 6).forEach((k, row) => {
      g += txt(x, 94 + row * 28, classmates[k], SOFT, 19)
    })
    g += `<g class="rise" style="animation-delay:${j * .09}s">` + portrait(6, x - 21, 164, 31) +
      txt(x + 19, 164, classmates[6], GOLD, 19, 600) + '</g>'
  })
  const label = (y, n, c) => txt(23, y, n + ' 位好友', INK, 22, 550, 'start') +
    txt(597, y, '出现 ' + n + ' 次', c, 23, 650, 'end')
  g += label(222, 500, GOLD) + label(368, 5, TEAL)
  for (let x = 0; x < 50; x++) {
    let column = ''
    for (let y = 0; y < 10; y++) column += circle(28 + x * 11.5, 251 + y * 9.1, 3.3, GOLD)
    g += `<g class="rise" style="animation-delay:${.38 + x * .015}s">${column}</g>`
  }
  for (let i = 0; i < 5; i++) g += circle(28 + i * 11.5, 397, 3.3, TEAL, 'class="rise"')
  return svg(620, 414, g, '小林出现在六份名单中。500 位好友和 5 位好友分别对应 500 和 5 次出现。')
}

function explainFriends(display, answer, step) {
  const selected = step === 2 ? 6 : 0
  const old = $('.friendScene', display)
  if (!old) display.innerHTML = `<div class="friends softIn">
    <div class="friendScene"></div><div class="friendReadout" aria-live="polite"></div>
  </div>`
  const scene = $('.friendScene', display)
  const readout = $('.friendReadout', display)
  const higher = classmates.filter((_, i) => friendStats(i).mean > contacts[i].length).length
  if (step <= 2) {
    const peers = contacts[selected].filter((i) => i !== 6).map((i) => classmates[i]).join('和')
    answer.textContent = selected === 6
      ? '小林有 6 位好友，但他们每人只有 3 位好友。C 描述的是常见趋势，具体比例取决于网络结构。'
      : `${classmates[selected]}的好友中，${peers}各有 3 位好友，小林有 6 位。三人平均有 4 位，比${classmates[selected]}多 1 位。`
    const { own, counts, mean } = friendStats(selected)
    const expression = selected === 6 ? '6 位好友各有 3 位好友' : '(' + counts.join(' + ') + ') ÷ ' + own + ' = ' + mean
    scene.innerHTML = friendDiagram(selected)
    readout.innerHTML = `<div class="caption">青色为观察者　·　橘色为好友　·　数字为好友数</div>
      <strong><b>${classmates[selected]} ${own}</b>　${mean > own ? '＜' : '＞'}　<em>好友平均 ${mean}</em></strong>
      <div>${expression}　·　${selected === 6 ? '小林是例外' : '图中 7 人有 ' + higher + ' 人符合 C'}</div>`
  } else if (step === 3) {
    answer.textContent = question.analyses[question.answer]
    scene.innerHTML = frequencyDiagram()
    readout.innerHTML = '<strong>前者出现的次数是后者的 <em>100 倍</em></strong><div>每个点代表一份包含这位同学的好友名单。</div>'
  } else {
    answer.textContent = '好友越多，出现在别人名单里的次数就越多。C 是常见趋势，具体比例取决于网络结构。'
    scene.innerHTML = friendDiagram(-1, true)
    readout.innerHTML = `<strong><b>同学是顶点</b>，好友关系是边。</strong>
      <div>小林有 6 位好友，连着 6 条边，顶点的度就是 6。</div>
      <span class="toBridges">如果把桥看作边，顶点是什么？</span>`
  }
  change(readout)
  if (old && step > 2) change(scene)
}

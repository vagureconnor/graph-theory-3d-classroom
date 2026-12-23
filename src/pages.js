function cover(s) {
  s.classList.add('hero')
  s.innerHTML = `<canvas class="orb" aria-label="由顶点与边构成的三维纽结"></canvas>
    <div class="heroIntro">
      <div class="tag">GRAPH THEORY</div>
      <h1>从数学到编程</h1>
      <h2>如何用代码解决图论问题</h2>
    </div>`
  s.leave = drawSpace($('canvas', s))
}

function thanks(s) {
  s.classList.add('hero')
  s.innerHTML = `<canvas class="orb" aria-label="纽结舒展为环绕文字的点与边"></canvas>
    <div class="heroIntro">
      <div class="tag">致　谢</div>
      <h1>${[...'谢谢大家'].map(c => `<span>${c}</span>`).join('')}</h1>
      <p>感谢各位老师的指导，感谢同学们的参与。</p>
    </div>`
  s.leave = drawSpace($('canvas', s))
}

const views = [
  null,
  cover,
  poll,
  bridges,
  storage,
  algorithms,
  states,
  exchange,
  coupons,
  matching,
  cuts,
  algebra,
  complexity,
  reduction,
  reflection,
  closing,
  thanks,
]
boot()

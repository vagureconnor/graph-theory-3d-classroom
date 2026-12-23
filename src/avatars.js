// 矢量齐胸像。关系图与名单按同一个编号引用同一人。
function profileArt() {
  // 背景、肤色、发色、外套、内衬。
  const colors = [
    ['93e0d5','efb284','18283e','12766e','ecfaf1'],
    ['f4b9ab','fcc6a0','41253a','faf2db','bf655a'],
    ['96bbd8','c38460','222343','375791','eef4ff'],
    ['efc08a','e3a57b','563434','903e39','ffdaac'],
    ['b2b9ed','f1b482','192342','4b4587','e1ddff'],
    ['acd2ba','f4bd90','663529','28635b','fff1d7'],
    ['ffbf76','eaae7d','182435','243850','ff8c3f'],
  ]
  const rear = [
    'M34 46Q22 14 48 12Q76-2 87 26L84 50Z',
    'M24 98Q30 77 30 49Q24 9 59 8Q88 5 90 42Q90 68 102 91L75 104Z',
    'M32 49Q26 31 35 20Q44 8 67 10Q93 12 87 49Z',
    'M32 51Q25 29 35 20Q40 11 59 13Q89 9 87 48Z',
    'M29 73Q17 7 59 10Q99 5 90 73Q73 85 29 73Z',
    'M32 52Q17 23 45 12Q73 3 86 24L86 50Z',
    'M33 46Q17 16 45 12Q78 0 88 27L86 48Z',
  ]
  const fringe = [
    'M33 49Q21 26 33 14L31 23Q44 3 73 9L83 6L78 14Q95 20 84 49L78 31L71 24Q61 34 46 35L53 28Q37 31 33 49',
    'M30 44Q21 9 59 8Q95 5 88 57L78 36Q69 32 58 20Q56 32 39 40L31 63Z',
    'M31 47Q20 23 34 18Q37 6 48 10Q54 0 67 8Q82 4 83 17Q99 25 85 46L80 31Q70 37 66 29Q55 39 49 30Q39 38 38 31Z',
    'M31 43Q23 24 39 15Q54 4 82 15Q96 24 84 50Q79 30 66 26Q46 37 38 32Z',
    'M31 58Q16 12 57 10Q92 5 88 48L81 55L77 36L75 27L73 36H52L50 29L48 36H38L36 54Z',
    'M31 46Q19 17 54 10Q92 4 86 50L80 37Q62 33 49 20Q49 29 38 37L34 57Z',
    'M30 45Q16 22 38 14L35 8L48 11Q66-1 85 15L93 16L88 22Q94 34 84 47L79 31L65 22Q57 32 39 34Z',
  ]
  const jackets = [
    'M29 84Q21 65 48 72L60 91L72 72Q98 67 91 86L79 90L73 113H47L40 90Z',
    'M28 87L48 72L60 89L72 72L92 87L78 97L64 91L58 120L53 91L39 97Z',
    'M38 75L46 71L61 90L74 71L84 77L72 99L61 91L50 99Z',
    'M40 84L38 72Q59 68 82 72L80 86Q60 96 40 84Z',
    'M28 89L49 70L60 87L72 70L92 89L77 91L66 120H54L46 91Z',
    'M38 81Q59 99 82 81L75 69L60 82L45 69Z',
    'M20 87L36 69L49 73L60 93L72 73L83 69L100 87L81 94L73 120H47L39 94Z',
  ]
  return '<defs><clipPath id="tileClip"><rect width="120" height="120" rx="26"/></clipPath>' +
    colors.map(([bg, skin, hair, coat, shirt], i) => {
      const glasses = i === 4 || i === 6
      const round = i === 4
      const female = [1, 4, 5].includes(i)
      return `<symbol id="picture${i}" viewBox="0 0 120 120">
      <g clip-path="url(#tileClip)">
        <rect width="120" height="120" fill="#${bg}"/>
        <path d="M0 0H112L0 93Z" fill="#fff" opacity=".14"/>
        <path d="${rear[i]}" fill="#${hair}"/>
        ${i === 5 ? circle(84, 18, 14, '#' + hair) : ''}
        <path d="M5 120L9 99Q11 89 24 84L49 73H71L96 84Q109 89 111 99L115 120Z" fill="#${coat}"/>
        <path d="M31 120L27 98L18 120M93 120L96 99L105 120" fill="#16243e" opacity=".32"/>
        <path d="M37 78L60 71L82 78L74 120H46Z" fill="#${shirt}"/>
        <path d="M50 55H70L72 76Q62 93 48 76Z" fill="#${skin}"/>
        <path d="M50 56L70 62L71 69L50 77Z" fill="#a14732" opacity=".58"/>
        <path d="${jackets[i]}" fill="#${coat}"/>
        <path d="${jackets[i]}" fill="#fff" opacity=".15"/>
        ${i === 0 ? '<path d="M44 90l2 22M76 90l-2 22" stroke="#dcfff5" stroke-width="2.5"/>' : ''}
        ${i === 6 ? '<path d="M35 77L43 91L47 120M85 77L77 91L73 120" fill="none" stroke="#648094" stroke-width="2"/>' : ''}
        <g transform="rotate(${[-4,3,3,-4,-2,4,-3][i]} 60 47)">
          <g fill="#${skin}">
            <ellipse cx="36" cy="48" rx="6" ry="8"/><ellipse cx="84" cy="48" rx="6" ry="8"/>
            <path d="M36 35Q35 14 60 14Q85 14 84 35L81 54Q79 63 66 69Q60 72 54 69Q41 63 39 54Z"/>
          </g>
          <path d="M84 33Q79 57 72 61L61 70Q79 67 82 54Z" fill="#b04b31" opacity=".26"/>
          <path d="${fringe[i]}" fill="#${hair}"/>
          <path d="M36 25Q46 7 68 14Q50 15 36 25" fill="#fff" opacity=".16"/>
          <path d="M43 39Q49 36 54 38M66 38Q71 36 77 39" stroke="#${hair}" stroke-width="2.3" stroke-linecap="round" fill="none"/>
          <g fill="#142037">
            <ellipse cx="49" cy="46" rx="2.1" ry="2.6"/><ellipse cx="71" cy="46" rx="2.1" ry="2.6"/>
          </g>
          <path d="M60 45L57 54L62 54" fill="#aa4837" opacity=".48"/>
          <path d="M54 59Q60 ${i % 3 ? 64 : 65} 67 58" fill="none" stroke="#8a3d34" stroke-width="2" stroke-linecap="round"/>
          ${glasses ? `<g stroke="#162437" stroke-width="2.5" fill="none">
            <rect x="38" y="40" width="20" height="14" rx="${round ? 8 : 5}"/>
            <rect x="62" y="40" width="20" height="14" rx="${round ? 8 : 5}"/>
            <path d="M58 44H62M33 40L38 43M82 43L87 40"/></g>` : ''}
          ${female ? circle(34, 55, 2.35, '#fff5c7') + circle(86, 55, 2.35, '#fff5c7') : ''}
        </g>
      </g></symbol>`
    }).join('') + '</defs>'
}
const portrait = (i, x, y, size) =>
  `<use href="#picture${i}" x="${x - size / 2}" y="${y - size / 2}" width="${size}" height="${size}"/>`

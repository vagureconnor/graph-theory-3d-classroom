import { readFileSync, readdirSync, writeFileSync, copyFileSync, mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const read = (name) => readFileSync(new URL(name, import.meta.url), 'utf8')
const scripts = [
  'quiz-system/public/content.js',
  'quiz-system/public/backend.js',
  ...['shell', 'space', 'cinema', 'avatars', 'friendship', 'poll', 'campus', 'models', 'algebra', 'pages'].map((name) => 'src/' + name + '.js'),
]
const css = ['src/deck.css', 'src/lessons.css'].map(read).join('\n')
const js = scripts.map((file) => read(file).replace(/^export /gm, '')).join('\n')
const art = new URL('src/art/', import.meta.url)
const images = Object.fromEntries(readdirSync(art).filter((f) => f.endsWith('.webp')).sort().map((file) =>
  [file.slice(0, -5), 'data:image/webp;base64,' + readFileSync(new URL(file, art)).toString('base64')],
))
const html = read('src/main.html')
  .replace('/* IMAGES */', () => 'const images = ' + JSON.stringify(images))
  .replace('/* STYLES */', () => css)
  .replace('/* QR */', () => read('quiz-system/public/qr.bundle.js'))
  .replace('/* LESSON */', () => js)
writeFileSync(fileURLToPath(new URL('graph-theory-3d-ppt.html', import.meta.url)), html)

// 公网部署文件（Cloudflare Pages 根目录）：讲台首页 + 学生页
const out = (name) => fileURLToPath(new URL(name, import.meta.url))
copyFileSync(out('graph-theory-3d-ppt.html'), out('index.html'))
for (const d of ['join', 'host', 'present']) mkdirSync(out(d), { recursive: true })
copyFileSync(out('quiz-system/public/index.html'), out('join/index.html'))
copyFileSync(out('graph-theory-3d-ppt.html'), out('host/index.html'))
copyFileSync(out('graph-theory-3d-ppt.html'), out('present/index.html'))
for (const f of ['app.js', 'backend.js', 'style.css']) copyFileSync(out('quiz-system/public/' + f), out(f))

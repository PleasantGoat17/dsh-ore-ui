// 在同一浏览器内重复测量长对话的滚动、侧栏展开、按钮悬停和菜单切换。
// 这是合成负载，rAF 采样反映主线程的帧间隔，不代表显示器实际呈现的帧数。
import { chromium } from 'playwright-core'
import { readFileSync } from 'node:fs'
import { buildCss, htmlAttributes } from '../lib/theme.js'

const baseline = process.argv.find(arg => arg.startsWith('--baseline='))
const host = process.argv.find(arg => arg.startsWith('--host-css='))
const sheets = { current: buildCss({}) }
if (baseline) sheets.baseline = readFileSync(baseline.slice(11), 'utf8')
const attrs = Object.entries(htmlAttributes({})).map(([k,v]) => k + '="' + v + '"').join(' ')
const browser = await chromium.launch({
  channel: process.env.ORE_BROWSER || (process.platform === 'win32' ? 'msedge' : 'chrome'),
  headless: true,
})
const page = await browser.newPage({viewport:{width:1366,height:768}})
const cdp = await page.context().newCDPSession(page)
const round = n => Math.round(n * 10) / 10

async function metrics() {
  return Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(m => [m.name, m.value]))
}

async function measure(name) {
  const css = sheets[name].replace(/@font-face\{[^}]*\}/g, '')
  await page.setContent(`<!doctype html><html ${attrs}><head><meta charset="utf-8"><style>${css}</style>
    <style>${host ? readFileSync(host.slice(11),'utf8') : ''}</style>
    <style>
    :root{--ds-transition-duration-slow:240ms;--ds-ease-in-out:ease-in-out}
    *{box-sizing:border-box}body{margin:0;font:14px/1.5 Arial,sans-serif}
    .JmCSvq_frame{display:grid;height:100vh;grid-template-columns:240px minmax(0px,1fr) minmax(0px,0px);overflow:hidden}
    .JmCSvq_frame[data-animating]{transition:grid-template-columns 240ms ease-in-out}
    .JmCSvq_centerCol,.JmCSvq_sidebarCol,.JmCSvq_rightbarCol{min-width:0;overflow:hidden}
    .JmCSvq_sidebarCol{padding:10px}.GgXflG_panelRow{width:212px;height:36px;margin-bottom:6px}
    .feed{height:100vh;overflow:auto;padding:12px 32px}
    .turn{padding:6px 10px;margin:8px auto}
    .turn p{margin:8px 0}
    .turn table{width:100%}
    .turn td{padding:4px 8px}
    .MMNJpq_menu{position:fixed;left:260px;bottom:18px;width:256px;padding:10px}
    .MMNJpq_option{width:100%;height:32px}
    </style></head><body>
    <div class="JmCSvq_frame" data-rightbar-collapsed>
      <aside class="JmCSvq_sidebarCol">${'<button class="GgXflG_panelRow">Workspace</button>'.repeat(17)}</aside>
      <main class="JmCSvq_centerCol"><div class="feed">${('<div class="turn"><p>' +
        'Preview results for this change. '.repeat(10) + '</p><table><tbody>' +
        '<tr><td>src/palette.css</td><td>Update foreground and contrast</td><td>OK</td></tr>'.repeat(3) +
        '</tbody></table></div>').repeat(120)}</div></main>
      <aside class="JmCSvq_rightbarCol">Files</aside>
    </div>
    <div class="MMNJpq_menu" role="listbox" hidden>${'<button class="MMNJpq_option" role="option">Model</button>'.repeat(6)}</div>
    </body></html>`)
  await page.waitForTimeout(350)
  const before = await metrics()
  const [samples] = await Promise.all([
    page.evaluate(async () => {
      const frame = document.querySelector('.JmCSvq_frame')
      const feed = document.querySelector('.feed')
      const menu = document.querySelector('.MMNJpq_menu')
      let settled = 0
      frame.addEventListener('transitionend', e => {
        if (e.target === frame && e.propertyName === 'grid-template-columns') {
          frame.removeAttribute('data-animating')
          settled++
        }
      })
      const intervals = []
      const raf = () => new Promise(resolve => requestAnimationFrame(resolve))
      const start = await raf()
      let last = start, step = -1
      while (last - start < 4200) {
        const now = await raf()
        const elapsed = now - start
        intervals.push(now - last)
        last = now
        feed.scrollTop = Math.floor(elapsed * 1.5)
        const index = Math.floor(elapsed / 400)
        if (step === index || index >= 10) continue
        step = index
        const open = index % 2 === 0
        frame.setAttribute('data-animating','')
        frame.toggleAttribute('data-rightbar-collapsed', !open)
        frame.style.gridTemplateColumns = open
          ? '240px minmax(400px,1fr) minmax(0px,360px)'
          : '240px minmax(0px,1fr) minmax(0px,0px)'
        menu.hidden = !open
      }
      return {intervals, settled}
    }),
    (async () => {
      for (let i = 0; i < 60; i++) {
        await page.mouse.move(85, 24 + (i % 16) * 42)
        await page.waitForTimeout(50)
      }
    })(),
  ])
  const after = await metrics()
  const sorted = samples.intervals.sort((a,b) => a - b)
  const fps = 1000 * sorted.length / sorted.reduce((a,b) => a+b)
  return {name, rafPerSec:round(fps), medianMs:round(sorted[Math.floor(sorted.length*.5)]),
    p95Ms:round(sorted[Math.floor(sorted.length*.95)]), over25ms:sorted.filter(ms => ms>25).length,
    layouts:after.LayoutCount - before.LayoutCount, layoutMs:round((after.LayoutDuration-before.LayoutDuration)*1000),
    settled:samples.settled}
}

try {
  await cdp.send('Performance.enable')
  await page.route('**/*',route=>route.abort())
  const runs = baseline ? ['baseline','current','current','baseline'] : ['current']
  for (const name of runs) console.log(JSON.stringify(await measure(name)))
} finally {
  await browser.close()
}

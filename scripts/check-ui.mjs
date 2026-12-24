// 本地预览与插件客户端的浏览器回归测试。配置接口、React 插槽和宿主页面均为本地模拟。
import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { DEFAULTS, buildCss, htmlAttributes, transformIndex } from '../lib/theme.js'

const project = new URL('../', import.meta.url)
const path = file => fileURLToPath(new URL(file, project))
const browser = await chromium.launch({
  channel: process.env.ORE_BROWSER || (process.platform === 'win32' ? 'msedge' : 'chrome'),
  headless: true,
})
const errors = []
const page = await browser.newPage({ viewport: { width: 1200, height: 744 } })
page.setDefaultTimeout(4500)
page.on('pageerror', e => errors.push(e.message))
page.on('requestfailed', r => errors.push(r.url()))
const style = (selector, prop) => page.locator(selector).first().evaluate((el, p) => getComputedStyle(el)[p], prop)
const waitFrames = () => page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))))

// 可选的宿主样式清点。一个子包可有多段同名样式，按文件名合并后统计精确类名。
// 这只反映选择器与当前构建的匹配情况，实际显示仍需看浏览器中的计算样式。
function reportHostStyles(styles) {
  const theme = buildCss({}).replace(/\/\*[\s\S]*?\*\//g, '')
  const classes = css => [...css.matchAll(/\.([_a-zA-Z][-\w]*_[-\w]+)/g)].map(match => match[1])
  const targets = new Set(classes(theme))
  const files = new Map()
  const variables = new Set()
  for (const css of styles) {
    for (const name of css.match(/--dsw-(?:alias|specific)-[\w-]+/g) || []) variables.add(name)
    const parts = css.split(/\/\* ==== ([^\r\n]+?) ==== \*\//)
    for (let i = 1; i < parts.length; i += 2) {
      files.set(parts[i], files.get(parts[i]) || classes(parts[i + 1]).some(name => targets.has(name)))
    }
  }
  const missingVars = [...variables].filter(name => !theme.includes(name + ':'))
  const missingFiles = [...files.keys()].filter(name => !files.get(name))
  console.log('Host CSS', {
    moduleMatches: files.size - missingFiles.length, totalModules: files.size, missingFiles,
    mappedVariables: variables.size - missingVars.length, totalVariables: variables.size, missingVars,
  })
}

async function preview() {
  await page.goto(new URL('docs/preview.html', project).href)
  await page.evaluate(() => document.fonts.ready)
  const approval = '[data-decision="allow"]'
  const menu = '#model-picker'
  assert.equal(await style(approval, 'backgroundColor'), 'rgb(60, 133, 39)')
  assert.equal(await style('[data-decision="skip"]', 'backgroundColor'), 'rgb(202, 54, 54)')
  await page.locator(approval).hover()
  await page.waitForFunction(() => getComputedStyle(document.querySelector('[data-decision="allow"]')).translate === '0px -1px')
  assert.equal(await style(approval, 'backgroundColor'), 'rgb(82, 165, 53)')
  await page.mouse.down()
  await page.waitForTimeout(125)
  assert.equal(await style(approval, 'translate'), '0px 1px')
  await page.mouse.up()
  assert.ok(await page.locator('#decision-result').isVisible())
  await page.click('#again')
  await page.click('[aria-controls="changed"]')
  assert.ok(await page.locator('#changed').isHidden())
  await page.click('[aria-controls="changed"]')
  await page.click('[aria-controls="model-picker"]')
  assert.equal(await style(menu, 'animationName'), 'ore-rise')
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('Enter')
  assert.equal(await page.textContent('[aria-controls="model-picker"] span'), '深度思考')
  await page.click('[aria-controls="model-picker"]')
  await page.keyboard.press('Escape')
  assert.ok(await page.locator(menu).isHidden())
  await page.click('[data-trace="summary"]')
  assert.ok(await page.locator('#summary').isVisible())
  await page.click('[data-file="controls"]')
  assert.ok(await page.locator('#controls').isVisible())
  await page.click('#tasks [role="switch"]')
  const thumb = '#tasks .sw-thumb'
  assert.equal(await style(thumb, 'transitionProperty'), 'transform')
  await page.waitForTimeout(200)
  assert.equal(await style(thumb, 'transform'), 'matrix(1, 0, 0, 1, 0, 0)')
  await page.click('#tasks [role="switch"]')
  await page.waitForTimeout(200)
  assert.equal(await style(thumb, 'transform'), 'matrix(1, 0, 0, 1, 16, 0)')
  assert.equal(await style('.VbUmra_progressBar', 'animationName'), 'ore-scan')
  for (const condition of ['off','reduce']) {
    await page.locator('#c-motion').setChecked(condition !== 'off')
    await page.emulateMedia({ reducedMotion: condition === 'reduce' ? 'reduce' : 'no-preference' })
    await page.locator(approval).hover()
    assert.equal(await style(approval,'translate'), 'none')
    assert.equal(await style(approval,'transitionDuration'), '0s')
    assert.equal(await style('.VbUmra_progressBar','animationName'), 'none')
  }
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.mouse.move(2,2)
  await page.locator('#c-system').check()
  for (const accent of ['green','blue','amber']) {
    await page.selectOption('#c-accent',accent)
    for (const theme of ['auto','dark','light']) {
      await page.selectOption('#c-theme',theme)
      for (const intensity of ['subtle','standard','full']) {
        await page.selectOption('#c-intensity',intensity)
        const config = { accent, theme, intensity }
        const result = await page.evaluate(() => {
          const rules = getComputedStyle(document.body)
          return [
            rules.getPropertyValue('--ore-bg-base'),
            rules.getPropertyValue('--ore-accent'),
            getComputedStyle(document.querySelector('.MGqFRq_card')).borderTopWidth,
          ]
        })
        assert.deepEqual(result, [theme === 'light' ? '#f4f6f9' : '#1e1e1f',
          {green:'#3c8527',blue:'#2e6be5',amber:'#a65b11'}[accent], intensity === 'subtle' ? '1px' : '2px'], JSON.stringify(config))
      }
    }
  }
  await page.locator('#c-enabled').uncheck()
  assert.equal(await style('.MGqFRq_card', 'borderTopWidth'), '1px')
  await page.locator('#c-enabled').check()
  await page.click('#panelcheck [data-theme="dark"]')
  await page.click('#difficulty button:last-child')
  await page.click('#panelcheck .ore-btn')
  assert.equal(await page.inputValue('#c-theme'), 'auto')
  assert.equal(await page.inputValue('#c-accent'), 'green')
  assert.equal(await page.textContent('#difficulty [data-on="on"]'), '一般')
  for (const width of [390,768,1440]) {
    await page.setViewportSize({width,height:800})
    const overflow = await page.evaluate(() => ['body','.chat','.composer','#workspacecheck'].filter(sel => {
      const el = document.querySelector(sel)
      return el.scrollWidth - el.clientWidth > 2
    }))
    assert.deepEqual(overflow, [], 'horizontal overflow at ' + width + ': ' + overflow.join(','))
  }
  console.log('PASS preview, 27 variants, popups, tabs, switch, reduced motion and narrow viewports')
}

async function client() {
  let config = { ...DEFAULTS, theme: 'dark', radius: 5 }
  let writes = 0
  let failNext = false
  // 也可追加 --host-css=路径，让本机 DSH 样式在主题之后加载。
  const sheets = process.argv.filter(arg => arg.startsWith('--host-css=')).map(arg => readFileSync(arg.slice(11),'utf8'))
  if (sheets.length) reportHostStyles(sheets)
  const hostStyles = sheets.map(css => '<style>' + css + '</style>').join('')
  await page.route('**/*', async route => {
    const req = route.request()
    const url = new URL(req.url())
    if (url.hostname !== '127.0.0.1') return route.abort()
    if (url.pathname === '/') return route.fulfill({
      contentType: 'text/html', body: transformIndex(`<!doctype html><html lang="zh"><head></head><body>
        <div class="GgXflG_newSessionLabel">新会话</div><div id="dsh-ore-ui-settings"></div>
        <div class="JmCSvq_frame" data-animating style="display:grid;grid-template-columns:240px 1fr 80px;transition-property:grid-template-columns">
          <aside class="JmCSvq_sidebarCol"></aside><main></main><aside class="JmCSvq_rightbarCol"></aside>
        </div>
        <div class="_surface_6nhg2_125"></div>
        <div class="R0btCG_screen"><textarea class="xterm-helper-textarea"></textarea></div>
        <div class="R0btCG_status"></div><div class="_4Jjgea_notice"></div>
        <div class="_35Ka-G_surface"><div class="_35Ka-G_text"><span style="color:transparent">PDF</span></div></div>
        <div class="cHfXhG_frontmatter"><dl class="XBgmba_fields"><dt class="XBgmba_key">title</dt><dd class="XBgmba_value">report</dd></dl></div>
        <label class="_checkbox_1wz3s_1"><input type="checkbox">显示</label>
        <button class="_button_1rv3m_2 _primary_1rv3m_36" disabled>正在保存</button>
        <div class="VbUmra_progressBar" style="width:65%"></div>
        <div class="AQtoKW_dialog"></div><div class="fOd4YG_detailTab fOd4YG_detailTabActive"></div>
        <div class="VToOva_ioCard"></div><div class="MMNJpq_menu"></div>
        <div class="Jf22aW_toggle"></div><div class="JiZ3gq_header"></div>
        <div class="_toast_l6cvn_6" style="animation-name:enter,exit;animation-delay:0s,3s">测试</div>
      </body></html>`, config).replace('</head>',hostStyles + '</head>'),
    })
    if (url.pathname === '/api/dsh-ore-ui/config') {
      if (req.method() === 'POST') {
        writes++
        if (writes === 1) await new Promise(resolve => setTimeout(resolve, 320))
        if (failNext) {
          failNext = false
          return route.fulfill({status:503,json:{ok:false,message:'test rollback'}})
        }
        config = { ...config, ...req.postDataJSON().config }
      }
      return route.fulfill({json:{ok:true,config,css:buildCss(config),attributes:htmlAttributes(config)}})
    }
    if (/^\/api\/dsh-ore-ui\/assets\/(tex|fonts)\/[\w.-]+$/.test(url.pathname)) {
      return route.fulfill({path:path(url.pathname.slice('/api/dsh-ore-ui/'.length))})
    }
    return route.fulfill({status:404})
  })
  await page.setViewportSize({width:960,height:600})
  await page.goto('http://127.0.0.1/')
  await page.evaluate(() => {
    let mount
    const react = {
      useRef: () => ({current:document.querySelector('#dsh-ore-ui-settings')}),
      useEffect: fn => { window.cleanSettings = fn() },
      createElement: () => null,
    }
    window.__ModuleLoader__ = {load({factory}) {
      window.cleanup = factory(() => react).apply({ slots: {
        inject: (_, fn) => fn(),
        register: (_, view) => { mount = view; return () => window.cleanSettings() },
      }})
      mount({})
    }}
  })
  await page.addScriptTag({path:path('lib/client.js')})
  const ball = '#dsh-ore-ui-ball'
  const panel = '#dsh-ore-ui-panel'
  await page.waitForFunction(() => document.querySelector('#dsh-ore-ui-ball'))
  await waitFrames()
  assert.equal(await style('.JmCSvq_frame','transitionDuration'),'0.001s')
  assert.equal(await style('.JmCSvq_sidebarCol','animationName'),'ore-enter-left')
  assert.equal(await style('.JmCSvq_rightbarCol','animationName'),'ore-enter-right')
  assert.equal(await style('._surface_6nhg2_125','boxShadow'),'none')
  assert.equal(await style('.xterm-helper-textarea','boxShadow'),'none')
  assert.notEqual(await style('.R0btCG_screen','boxShadow'),'none')
  assert.equal(await style('.R0btCG_status','animationName'),'ore-fade-in')
  assert.equal(await style('._4Jjgea_notice','animationName'),'ore-rise')
  assert.notEqual(await style('._35Ka-G_surface','boxShadow'),'none')
  assert.equal(await style('._35Ka-G_text span','color'),'rgba(0, 0, 0, 0)')
  assert.equal(await style('.XBgmba_fields','overflowWrap'),'anywhere')
  assert.equal(await style('.cHfXhG_frontmatter','borderTopWidth'),'2px')
  assert.equal(await style('._checkbox_1wz3s_1','boxShadow'),'none')
  assert.equal(await style('._button_1rv3m_2','backgroundColor'),'rgb(208, 209, 212)')
  assert.equal(await style('.VbUmra_progressBar','animationName'),'none')
  assert.equal(await style('.AQtoKW_dialog','animationName'),'ore-pop-in')
  assert.equal(await style('.MMNJpq_menu','animationName'),'ore-rise')
  assert.equal(await style('.VToOva_ioCard','borderTopWidth'),'2px')
  assert.equal(await style('._toast_l6cvn_6','animationName'),'enter, exit')
  assert.equal(await style('._toast_l6cvn_6','animationDelay'),'0s, 3s')
  await page.evaluate(() => {
    window.styleChanges = 0
    new MutationObserver(() => window.styleChanges++).observe(document.getElementById('dsh-ore-ui-style'),{childList:true})
  })
  await page.click(ball)
  await page.keyboard.press('Escape')
  assert.equal(await page.getAttribute(ball,'aria-expanded'),'false')
  assert.equal(await page.evaluate(() => document.activeElement.id),'dsh-ore-ui-ball')
  await page.click(ball)
  await page.locator(panel + ' [data-v="blue"]').click()
  await page.waitForTimeout(210)
  await page.locator(panel + ' [data-v="amber"]').click()
  await page.locator(panel + ' [data-v="full"]').click()
  await page.waitForFunction(() => document.documentElement.dataset.oreAccent === 'amber')
  assert.equal(config.accent,'amber')
  assert.equal(config.radius,5)
  assert.equal(config.intensity,'full')
  assert.equal(await page.getAttribute('#dsh-ore-ui-settings [data-v="amber"]','aria-pressed'),'true')
  assert.equal(await page.evaluate(() => window.styleChanges),1)
  await page.locator(panel + ' input[data-field="motion"]').uncheck()
  await page.waitForFunction(() => document.documentElement.dataset.oreMotion === 'off')
  assert.equal(await page.evaluate(() => window.styleChanges),1)
  assert.equal(await style('._toast_l6cvn_6','animationName'),'enter, exit')
  assert.equal(await style('.JmCSvq_sidebarCol','animationName'),'none')
  assert.equal(await style('.JmCSvq_rightbarCol','animationName'),'none')
  await waitFrames()
  await page.evaluate(() => {
    const frame = document.querySelector('.JmCSvq_frame')
    frame.addEventListener('transitionend', event => {
      if (event.target === frame && event.propertyName === 'grid-template-columns') frame.removeAttribute('data-animating')
    })
    frame.style.gridTemplateColumns = '0px 1fr 80px'
  })
  await page.waitForSelector('.JmCSvq_frame:not([data-animating])',{state:'attached'})
  failNext = true
  await page.locator(panel + ' [data-v="blue"]').click()
  await page.waitForSelector(panel + ' .ore-msg[data-err="on"]')
  assert.equal(await page.getAttribute(panel + ' [data-v="amber"]','aria-pressed'),'true')
  assert.equal(config.accent,'amber')
  await page.setViewportSize({width:320,height:420})
  const rect = await page.locator(panel).boundingBox()
  assert.ok(rect.x >= 0 && rect.y >= 0 && rect.x + rect.width <= 320 && rect.y + rect.height <= 420)
  assert.ok(await page.locator(panel).evaluate(el => el.scrollWidth <= el.clientWidth + 1))
  await page.locator(panel + ' input[data-field="quickPanel"]').uncheck()
  assert.ok(await page.locator(ball).isHidden())
  assert.ok(await page.locator(panel).isHidden())
  await page.locator('#dsh-ore-ui-settings input[data-field="quickPanel"]').check()
  assert.ok(await page.locator(ball).isVisible())
  await page.evaluate(() => window.cleanup())
  assert.equal(await page.locator('#dsh-ore-ui-ball,#dsh-ore-ui-panel,#dsh-ore-ui-style').count(),0)
  console.log('PASS client, host selectors, keyboard access, rapid updates, shared state, CSS reuse and disposal')
}

async function screenshots() {
  await page.setViewportSize({width:1200,height:744})
  await page.goto(new URL('docs/preview.html?motion=off',project).href)
  await page.evaluate(() => document.fonts.ready)
  const shot = async (name, target = page) => {
    await page.mouse.move(0,0)
    await page.evaluate(() => document.activeElement.blur())
    await waitFrames()
    await target.screenshot({path:path('docs/preview-' + name + '.png'), animations:'disabled'})
  }
  await page.check('#c-motion')
  await shot('hero')
  for (const theme of ['light','dark']) {
    await page.setViewportSize({width:1440,height:1410})
    await page.locator('#c-system').setChecked(theme === 'dark')
    await page.locator('.chat').evaluate(el => { el.scrollTop = 0 })
    await shot(theme)
    await page.setViewportSize({width:1400,height:1060})
    if (theme === 'light') await shot('icons',page.locator('#iconcheck'))
    await shot('componentcheck' + (theme === 'dark' ? '-dark' : ''),page.locator('#componentcheck'))
    if (theme === 'light') await shot('subpage',page.locator('#subpagecheck'))
  }
  console.log('PASS screenshots')
}

try {
  await preview()
  if (process.argv.includes('--screenshots')) await screenshots()
  await client()
  assert.deepEqual(errors,[])
} finally {
  await browser.close()
}

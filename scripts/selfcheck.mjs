import { readFileSync, existsSync, readdirSync } from 'node:fs'
import { join, dirname, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { icons, columns, rows, position } from '../lib/icons.js'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const theme = await import(pathToFileURL(join(root, 'lib', 'theme.js')).href)
let failures = 0

function check(label, condition, detail) {
  if (condition) console.log('PASS', label)
  else {
    console.log('FAIL', label, detail === undefined ? '' : detail)
    failures++
  }
}

for (const file of ['package.json', 'cordis.patch.yml', 'index.js', 'lib/theme.js', 'lib/ore-ui.css', 'lib/client.js', 'locale/zh.json', 'locale/en.json', 'icon.svg', 'README.md', 'LICENSE', '.gitignore', 'screenshots.json', 'assets/icon-180.png', 'assets/fonts/mojangles.otf', 'assets/fonts/unifont.otf', 'assets/tex/brand.png', 'assets/tex/ball.png', 'assets/tex/close.png', 'assets/tex/check.png', 'assets/tex/chevron.png', 'market/entry.yml', 'market/PR-body.md', 'market/README.md', 'scripts/submit-market.mjs']) {
  check('file ' + file, existsSync(join(root, file)))
}

const css = theme.buildCss(theme.DEFAULTS)
const names = Object.keys(icons)
const selectors = Object.values(icons).flat()
const routes = readFileSync(join(root, 'index.js'), 'utf8')
for (const [file, width, height] of [
  ['icons', columns * 16, rows * 16], ['brand', 24, 18], ['wordmark', 156, 24], ['favicon', 32, 32],
]) {
  const png = readFileSync(join(root, 'assets', 'tex', file + '.png'))
  check(file + ' PNG dimensions and route', png.readUInt32BE(16) === width &&
    png.readUInt32BE(20) === height && routes.includes("['/tex/" + file + ".png'"))
}
check('distinct SVG selectors and sprite cells', new Set(selectors).size === selectors.length &&
  new Set(names.map((_, index) => position(index))).size === names.length)
check('all pixel icons wired to theme', css.includes('tex/icons.png') &&
  selectors.every(selector => css.includes('svg' + selector)))
check('active states have distinct icons', ['like', 'liked', 'dislike', 'disliked', 'pin', 'pinned',
  'eye', 'eyeOff', 'shieldOk', 'shieldWarn', 'shieldWrite', 'shieldAuto'].every(name => names.includes(name)))
check('brand toggle covers whale and wordmark', theme.htmlAttributes({ brandMark: false })['data-ore-brand'] === 'off' &&
  css.includes('0 0 23.16 17.04') && css.includes('26 0 156 24') && css.includes('tex/wordmark.png'))
check('css non-empty', css.length > 10000, css.length)

/* 预览页会直接截图发到公开仓库 文案必须是中性占位 不能出现真实项目/会话/路径 */
const previewSource = readFileSync(join(root, 'scripts/gen-preview.mjs'), 'utf8')
const leakPatterns = [
  ['windows user path', /C:[\\/]Users[\\/]/],
  ['repo owner handle', /PleasantGoat/i],
  ['private svn host', /192\.168\./],
  ['private repo name', /BRZB|\bBRBlade\b|\bBRAni\b|BRMite/],
  ['private session titles', /拔刀剑|刀光系统适配|弓附魔机制排查/],
]
for (const [name, re] of leakPatterns) {
  check('preview copy leaks no ' + name, !re.test(previewSource))
}
check('runtime css carries component matrix', css.includes('tex/check.png') && css.includes('::-webkit-scrollbar-thumb') && css.includes('background: #8c8d90'))
check('fonts declared with Mojangles before Unifont', css.includes('@font-face') && css.includes('fonts/mojangles.otf') && css.includes('fonts/unifont.otf') && theme.FONT_STACK.startsWith('"Ore Mojangles", "Ore Unifont"'))
check('font tokens overridden', css.includes('--dsh-font-family-text:') && css.includes('--dsh-font-family-code:') && css.includes('--dsh-font-family-terminal:') && css.includes('--dsw-font-family-brand:'))
const clientAssetSource = readFileSync(join(root, 'lib', 'client.js'), 'utf8')
check('vanilla textures wired', ['brand.png', 'chevron.png', 'check.png'].every(name => css.includes('tex/' + name)) && ['ball.png', 'close.png'].every(name => clientAssetSource.includes('tex/' + name)))
check('css has token override', css.includes('--dsw-alias-bg-base:var(--ore-bg-base)'))
check('css has dark block', css.includes('body[data-ds-dark-theme]{--ore-bg-base'))
check('css has forced dark', css.includes('[data-ore-theme="dark"] body{--ore-bg-base'))
check('css has forced light', css.includes('[data-ore-theme="light"] body[data-ds-dark-theme]'))
check('css has structural rules', css.includes('[data-slot="conversation.composer"]'))
check('disabled returns empty', theme.buildCss({ enabled: false }) === '')
check('radius respected', theme.buildCss({ radius: 0 }).includes('--ore-radius:0px'))

const variants = []
for (const accent of ['green', 'blue', 'amber']) {
  for (const intensity of ['subtle', 'standard', 'full']) {
    for (const themeName of ['auto', 'dark', 'light']) {
      variants.push(theme.buildCss({ accent, intensity, theme: themeName }))
    }
  }
}
check('all variants build', variants.every(text => typeof text === 'string' && text.length > 10000))
check('accent changes css', new Set(variants.map((_, i) => variants[i].slice(0, 1200))).size > 1)

const boxed = { enabled: { get: () => false }, radius: { get: () => 7 }, accent: { get: () => 'amber' } }
const normalized = theme.normalizeConfig(boxed)
check('unwrap schemastery values', normalized.enabled === false && normalized.radius === 7 && normalized.accent === 'amber', JSON.stringify(normalized))
check('invalid values rejected', theme.normalizeConfig({ theme: 'nope', accent: 'nope', intensity: 'nope' }).theme === 'auto')

const sample = '<html lang="en"><head><link rel="stylesheet" href="a.css"></head><body><div id="root"></div></body></html>'
const transformed = theme.transformIndex(sample, theme.DEFAULTS)
check('html attrs injected', transformed.includes('data-ore-ui="on"') && transformed.includes('data-ore-quick="on"'))
check('style before head close', transformed.indexOf('<style id="dsh-ore-ui-style"') < transformed.indexOf('</head>'))
check('original html preserved', transformed.includes('<div id="root"></div>') && transformed.includes('a.css'))
const twice = theme.transformIndex(transformed, theme.DEFAULTS)
const htmlTag = twice.match(/<html[^>]*>/i)[0]
check('no duplicate attrs', (htmlTag.match(/data-ore-ui=/g) || []).length === 1 && (htmlTag.match(/data-ore-theme=/g) || []).length === 1)
check('transform is idempotent', (twice.match(/<style id="dsh-ore-ui-style"/g) || []).length === 1)
/* 明确主题同步给 DSH 的 body[data-ds-dark-theme] 否则 deliveries 卡片白底白字 */
check('theme sync script injected', transformed.includes('id="dsh-ore-ui-theme-sync"') && transformed.includes('data-ds-dark-theme') && transformed.includes('data-ds-theme-source'))
check('theme sync script is idempotent', (twice.match(/id="dsh-ore-ui-theme-sync"/g) || []).length === 1)
check('theme sync script before body close', transformed.indexOf('dsh-ore-ui-theme-sync') > transformed.indexOf('<div id="root"></div>'))
check('forced theme sets color-scheme', css.includes('html[data-ore-ui="on"][data-ore-theme="dark"]{color-scheme:dark}') && css.includes('html[data-ore-ui="on"][data-ore-theme="light"]{color-scheme:light}'))

const layers = ['ore-ui.css','surfaces.css','motion.css'].map(name => {
  const content = readFileSync(join(root, 'lib', name), 'utf8')
  check('runtime includes ' + name, css.includes(content))
  return content
})
const [baseRules, surfaceRules, motionRules] = layers
const styleCss = layers.join('\n')
const open = (styleCss.match(/\{/g) || []).length
const close = (styleCss.match(/\}/g) || []).length
check('css braces balanced', open === close, open + ' / ' + close)
check('css has no style close tag', !styleCss.includes('</style'))

const moduleClasses = ['_bubble_', '_card_', '_dialog_', '_button_', '_tabActive_', '_tooltip_', '_toast_', '_input_', '_checkbox_', '_pill_', '_menu_']
check('css covers real css modules classes', moduleClasses.every(s => styleCss.includes('[class*="' + s + '"]')), moduleClasses.filter(s => !styleCss.includes('[class*="' + s + '"]')).join(','))
check('css covers camelCase button classes', styleCss.includes('[class*="Button_"]'))
check('css covers native ui semantic classes', ['.bg-card', '.border-input', '.shadow-md', '[data-slot="dialog-content"]', '[data-slot="radio-group-item"]'].every(s => styleCss.includes(s)))
check('component strokes respect intensity', styleCss.includes('[data-ore-intensity="standard"],[data-ore-intensity="full"]'))
check('component strokes respect borders switch', styleCss.includes(':not([data-ore-borders="off"])'))
check('no global focus ring override', !/html\[data-ore-ui="on"\] :focus-visible\s*\{[^}]*outline/.test(styleCss))
check('native focus ring tokens kept', css.includes('--dsw-focus-ring-width:2px') && css.includes('--dsw-focus-ring-color:var(--ore-accent-ink)'))
const selectedStart = styleCss.indexOf('选中态只作用于列表菜单侧栏')
const selectedEnd = styleCss.indexOf('/* 完整强度', selectedStart)
const selectedRule = selectedStart >= 0 && selectedEnd > selectedStart ? styleCss.slice(selectedStart, selectedEnd) : ''
check('selection rule block present', selectedRule.length > 0)
check('selected state excludes tabs', selectedRule.length > 0
  && !selectedRule.includes('_tabActive_')
  && !selectedRule.includes('[class*="_tab_"]')
  && !selectedRule.includes('[class*="_selected_"]')
  && !/^\s*\[aria-selected="true"\]/m.test(selectedRule)
  && !/^\s*\[data-selected="true"\]/m.test(selectedRule)
  && selectedRule.includes('[role="option"][aria-selected="true"]'))
check('no overly broad module selectors', ['_root_', '_item_', '_body_', '_header_', '_content_', '_row_', '_block_', '_container_'].every(s => !styleCss.includes('[class*="' + s + '"]')))
/* _surface_ 等既是浮层类名也是 dockkit 整块布局容器类名 命中后者会让面板顶边多出一条灰线 */
const layoutContainers = ['_surface_', '_pane_', '_paneBody_', '_floatBody_', '_wrap_', '_field_', '_answer_', '_list_']
check('broad selectors exclude layout containers', layoutContainers.every(s => !styleCss.includes('[class*="' + s + '"]')), layoutContainers.filter(s => styleCss.includes('[class*="' + s + '"]')).join(','))
check('scrollbar thumb has no colored border', !/::-webkit-scrollbar-thumb\s*\{[^}]*border:\s*[1-9]/.test(styleCss))
check('scrollbar thumb has no inset black shadow', !/::-webkit-scrollbar-thumb\s*\{[^}]*box-shadow\s*:\s*inset/.test(styleCss))
check('scrollbar uses native width', /::-webkit-scrollbar\s*\{\s*width:\s*5px/.test(styleCss))
check('no stroke on full screen overlays', !styleCss.includes('[class*="_backdrop_"]') && !styleCss.includes('[class*="_mask_"]'))

check('inverted tokens use light text', [
  '--dsw-alias-brand-primary-invert:var(--ore-on-dark)',
  '--dsw-alias-label-primary-inverted:var(--ore-on-dark)',
  '--dsw-alias-label-primary-foreground:var(--ore-on-dark)',
].every(s => css.includes(s)))
check('no dark text on inverted tokens', !css.includes('label-primary-inverted:var(--ore-t1)') && !css.includes('brand-primary-invert:var(--ore-t1)'))
check('ore ui palette aligned', ['#48494a', '#58585a', '#d0d1d4', '#3c8527', '#1e1e1f', '#e6e8eb', '#f4f6f9'].every(s => css.includes(s)))
check('ore ui bevel tokens', ['--ore-bevel-hi', '--ore-bevel-lo', '--ore-border', '--ore-on-dark', '--ore-unit', '--ore-accent-bevel-lo'].every(s => css.includes(s)))
check('ore ui bevel shadows in css', styleCss.includes('inset 0 2px 0 var(--ore-bevel-hi)') && styleCss.includes('inset 0 -4px 0 var(--ore-bevel-lo)'))
check('dark surface text fallback', styleCss.includes('_wordmark_') && styleCss.includes('color: var(--ore-on-dark) !important'))
const darkTextStart = styleCss.indexOf('仅深色容器文字统一白色')
const darkTextEnd = styleCss.indexOf('底部输入区 真实 InputBar 结构', darkTextStart)
const darkTextRule = styleCss.slice(darkTextStart, darkTextEnd > darkTextStart ? darkTextEnd : styleCss.length)
check('white text only on dark containers', darkTextRule.includes('_wordmark_') && !darkTextRule.includes('sidebar.brand.name') && !darkTextRule.includes('_confirmation_'))
check('code block text stays readable', css.includes('--dsw-alias-markdown-code-block:var(--ore-bg-l2)') && css.includes('--dsw-alias-markdown-code-block-banner:var(--ore-bg-l1)'))
check('no dark fill behind dark label', !css.includes('--dsw-alias-markdown-code-block:var(--ore-code)'))
check('toolbar buttons keep readable text', css.includes('--dsw-alias-button-tool-bar-fill:var(--ore-bg-l2)'))
check('icon buttons excluded from bevel', styleCss.includes(':not([class*="_iconButton_"])') && styleCss.includes(':not([aria-haspopup])'))

const composerStart = styleCss.indexOf('底部输入区 真实 InputBar 结构')
const composerEnd = styleCss.indexOf('侧栏 OREUI 化', composerStart)
const composerRules = styleCss.slice(Math.max(0, composerStart), composerEnd > composerStart ? composerEnd : styleCss.length)
check('composer rules target real data attribute', composerRules.includes('[data-composer-card]') && composerRules.includes('cardWorkspaceTrigger'))
check('composer card has hard outline and bevel', composerRules.includes('box-shadow: 0 0 0 2px var(--ore-border)') && composerRules.includes('inset 0 -3px 0 var(--ore-bevel-lo)'))
check('composer card uses pixel radius', composerRules.includes('border-radius: var(--ore-radius) !important'))
check('composer add and send buttons squared', composerRules.includes('button[class*="_add"]') && composerRules.includes('button[class*="_primary"]'))
check('composer send uses accent bevel', composerRules.includes('inset 0 2px 0 var(--ore-accent-hi)') && composerRules.includes('inset 0 -4px 0 var(--ore-accent-bevel-lo)'))
check('composer disabled send is opaque grey', composerRules.includes('button[class*="_primary"]:disabled') && composerRules.includes('opacity: 1 !important'))
check('composer disabled send keeps dark text on light grey', composerRules.includes('color: var(--ore-on-light) !important'))
check('composer dropdowns use aria-haspopup not trigger class', composerRules.includes('button[aria-haspopup]:not([class*="_add"])') && !composerRules.includes('[class*="_trigger"]'))
check('composer rules gated by intensity and borders', composerRules.includes(':is([data-ore-intensity="standard"],[data-ore-intensity="full"])') && composerRules.includes(':not([data-ore-borders="off"])'))
check('composer does not rely on elevation-soft token', !composerRules.includes('--dsw-elevation-soft'))

const sidebarRules = styleCss.slice(Math.max(0, styleCss.indexOf('侧栏 OREUI 化')))
check('sidebar rules target real module class', sidebarRules.includes('GgXflG_root') && sidebarRules.includes('button[class*="GgXflG_newSession"]'))
check('new session button has white text fallback', sidebarRules.includes('color: var(--ore-on-dark) !important') && sidebarRules.includes('button[class*="GgXflG_newSession"] :is'))
const fixStart = sidebarRules.indexOf('新会话：Ore UI 五层斜面主按钮')
const fixEnd = sidebarRules.indexOf('导航行', fixStart)
const sessionTextFix = sidebarRules.slice(fixStart, fixEnd > fixStart ? fixEnd : sidebarRules.length)
check('new session text fix is unconditional', sessionTextFix.includes('GgXflG_newSession') && !sessionTextFix.includes('[data-ore-intensity'))
check('new session button has ore bevel', sidebarRules.includes('inset 0 2px 0 var(--ore-bevel-hi)') && sidebarRules.includes('0 2px 0 var(--ore-bevel-lo)'))
check('sidebar nav selected uses accent bar', sidebarRules.includes('inset 3px 0 0 var(--ore-accent)'))
check('sidebar rows use pixel radius', sidebarRules.includes('border-radius: var(--ore-radius) !important'))
check('sidebar avoids slot-only selectors', !sidebarRules.includes('[data-slot="sidebar.brand'))
/* 侧栏渐隐层要让到滚动条外 否则 8px 条会在 12px 让位边缘截出硬边 */
check('sidebar fade extends past scrollbar', sidebarRules.includes('[class*="_9dHiBa_fade"]') && sidebarRules.includes('right: 0 !important'))
/* role=treeitem 与 _sessionRow selected 会命中同一行 绿条叠两层 */
check('selected state has no duplicate treeitem fallback', !sidebarRules.includes('[role="treeitem"][aria-selected="true"]'))
check('sidebar rows are square so accent bar keeps corners', sidebarRules.includes('Xp9Tqq_sessionRow') && sidebarRules.includes('border-radius: 0 !important'))
check('sidebar nav rows are ore bevel buttons', sidebarRules.includes('button[class*="GgXflG_panelRow"]') && sidebarRules.includes('background: var(--ore-btn) !important') && sidebarRules.includes('--ore-accent-lo'))
check('sidebar section icon buttons are ore bevels', sidebarRules.includes('_9dHiBa_iconButton') && sidebarRules.includes('_9dHiBa_searchButton'))
check('sidebar search expansion uses recessed field', sidebarRules.includes('_9dHiBa_searchExpanded'))
check('sidebar rules avoid global focus ring override', !/html\[data-ore-ui="on"\] :focus-visible\s*\{[^}]*outline/.test(sidebarRules))

/* DSH 原生全局 scrollbar-width:none 隐藏滚动条 插件不能再改回 auto
   否则浅色容器上所有隐藏滚动条复活 深色轨道直接变成大块黑条 */
check('scrollbar runtime stays hidden by default', !/html\[data-ore-ui="on"\]\s*\{[^}]*scrollbar-width:\s*auto/.test(styleCss))
/* 5px 与 DSH 原生 --dsh-scrollbar-width 对齐 8px 会溢出列表右侧 5px 让位区 */
check('webkit scrollbar keeps native width', /::-webkit-scrollbar\s*\{\s*width:\s*5px !important/.test(styleCss) && !styleCss.includes('width: 10px !important'))
// 只查全局滚动条，设置页单独的滚动条不能掩盖全局样式缺失。
const globalScroll = baseRules.slice(0, baseRules.indexOf('[data-slot="sidebar"]'))
check('scrollbar track is transparent', /::-webkit-scrollbar-track\s*\{[^}]*background: transparent/.test(globalScroll))
check('scrollbar track is not painted dark', !/::-webkit-scrollbar-track\s*\{[^}]*background: var\(--ore-deep\)/.test(styleCss))
/* 暗色下 --ore-border 是 #1e1e1f 近黑 1px 边框会把 5px 条吃掉 只剩黑杠 */
check('scrollbar thumb has no border ring', /::-webkit-scrollbar-thumb\s*\{[^}]*border: 0 !important/.test(globalScroll))
check('scrollbar thumb has no highlight bevel', /::-webkit-scrollbar-thumb\s*\{[^}]*box-shadow: none !important/.test(globalScroll))
check('scrollbar thumb uses ore scroll token', /::-webkit-scrollbar-thumb\s*\{[^}]*background: var\(--ore-scroll\) !important/.test(globalScroll))
/* 滚动条贴在侧栏底上 同色就等于没有 暗色旧值 #58585a 只有 2.18:1
   生成结果同时含浅色与暗色两段 必须按选择器切出暗色块再取值 */
const lum = h => { const c = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2] }
const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05) }
const darkBlock = (() => {
  const at = css.indexOf('body[data-ds-dark-theme]{--ore-bg-base')
  const cut = css.indexOf('}', at)
  return at >= 0 ? css.slice(at, cut) : ''
})()
const grab = (text, key) => { const m = text.match(new RegExp('--ore-' + key + ':(#[0-9a-f]{6})')); return m ? m[1] : '#000000' }
for (const accent of ['green', 'blue', 'amber']) {
  const sheet = theme.buildCss({ accent })
  const palettes = sheet.match(/\{--ore-bg-base:[^}]+/g)
  for (const [i, palette] of palettes.slice(0, 2).entries()) {
    for (const [text, surface] of [['on-dark','accent'],['on-light','accent-hover'],['on-dark','accent-pressed'],
      ['accent-ink','panel'],['t3','panel'],['success','diff-add'],['error','diff-del']]) {
      const ratio = contrast(grab(palette,text), grab(palette,surface))
      check(`${accent} ${i ? 'dark' : 'light'} contrast ${text} / ${surface}`, ratio >= 4.5, ratio.toFixed(2))
    }
  }
}
check('invalid accent falls back to green', ['__proto__', 'toString', ['blue']].every(accent => theme.normalizeConfig({accent}).accent === 'green'))
for (const family of [
  ['.b-_WQa_bubble','.MGqFRq_card','.VbUmra_progressBar','.hL3a9q_option','.RS3yMq_card'],
  ['.v8hdeq_card','.xjY9uG_file','.WAilCa_add','.FOsnZG_card','.VToOva_ioCard','.AJ45Na_sourcePanel'],
  ['.j93nOq_row','.MMNJpq_option','.U1ciVq_item','.aWcXWa_row','.b3poVW_menu'],
  ['.JtEIHq_card','.kwAWSa_card','.TbdBHq_keyBadge','._794aKa_filterTab','.UWx8ra_panel'],
  ['.EtRmWa_toolbar','.Ph2Yyq_menu','.JiZ3gq_row','.MK6wfW_zoomMenu','.AQtoKW_dialog','.fOd4YG_detailTab'],
]) check('DSH surfaces ' + family[0], family.every(cls => css.includes(cls)))
check('scrollbar thumb readable on dark sidebar', contrast(grab(darkBlock, 'scroll'), grab(darkBlock, 'sidebar')) >= 2.8, contrast(grab(darkBlock, 'scroll'), grab(darkBlock, 'sidebar')).toFixed(2))
check('scrollbar thumb readable on light sidebar', contrast(grab(css, 'scroll'), grab(css, 'sidebar')) >= 2.4, contrast(grab(css, 'scroll'), grab(css, 'sidebar')).toFixed(2))
check('sidebar foot area drops the black border', /\[class\*="_footArea"\]\s*\{[^}]*border-top: 0/.test(styleCss))
check('dsh scrollbar vars aligned', css.includes('--dsh-scrollbar-width:10px') && css.includes('--dsh-scrollbar-thumb-border:2px'))
check('harness badge fixed for dark theme', styleCss.includes('svg rect[fill="currentColor"][x="129.348"]') && styleCss.includes('svg path[fill="var(--dsw-alias-label-primary-inverted)"]'))

/* 动效层：悬停/按压/弹层过渡 关闭开关与系统减少动效都必须能彻底停掉 */
const motionProps = [...motionRules.matchAll(/transition-property:\s*([^;]+);/g)].flatMap((m) => m[1].split(',').map((p) => p.trim()))
const compositorProps = ['transform', 'opacity', 'translate', 'scale', 'rotate']
check('motion layer exists and is switched', motionRules.length > 1000 && motionRules.includes('[data-ore-motion="on"]') && styleCss.includes('[data-ore-motion="off"]'))
check('motion layer defines easing tokens', motionRules.includes('--ore-ease-spring') && motionRules.includes('--ore-dur-fast') && motionRules.includes('--ore-dur-slow'))
check('motion off stops transitions and animations', /\[data-ore-motion="off"\]\s*\*::after\s*\{[^}]*transition: none !important[^}]*animation: none !important/.test(styleCss))
check('buttons lift on hover and press back', motionRules.includes('translate: 0 -1px') && /translate: 0 1px;\s+scale: .98/.test(motionRules))
check('motion transitions avoid layout and paint-heavy properties', motionProps.length > 0 && motionProps.every((p) => compositorProps.includes(p)), motionProps.filter((p) => !compositorProps.includes(p)).join(','))
check('list rows nudge on hover', motionRules.includes('translate: 2px 0'))
check('cards lift on hover and settle on click', /\.xjY9uG_file[^{}]+\{[^}]+transition-duration: var\(--ore-dur\)/.test(motionRules) && motionRules.includes('scale: .995'))
check('movement honors reduced motion', motionRules.includes('@media (prefers-reduced-motion: no-preference)'))
check('toast retains host dismissal', !/\._toast_l6cvn_6\s*\{[^}]*animation:/.test(motionRules))
check('short transitions also use compositor properties', [...motionRules.matchAll(/\btransition:\s*([\w-]+)/g)].every(m => [...compositorProps,'none'].includes(m[1])))
check('overlays animate in', /@keyframes ore-pop-in/.test(motionRules) && /animation: ore-pop-in var\(--ore-dur-slow\)/.test(motionRules))
check('switch thumb slides with spring easing', /\[class\*="_thumb_"\]\s*\{[^}]*transition-timing-function: var\(--ore-ease-spring\)/.test(motionRules))
check('no stepped motion left', !styleCss.includes('steps('))
check('reduced motion turns animation off', /@media \(prefers-reduced-motion: reduce\)/.test(styleCss) && motionRules.includes('animation-duration: .01ms !important'))
check('motion defaults on and is injected', theme.DEFAULTS.motion === true && transformed.includes('data-ore-motion="on"'))
check('motion layer only animates graphic properties', !/transition-property:[^;]*(?:width|height|top|left|right|bottom|margin|padding|box-shadow|filter|background-image)/.test(motionRules))
check('no paint-heavy filter or shadow tweens', !motionRules.includes('filter: brightness') && !/transition-property:[^;]*(?:box-shadow|filter)/.test(motionRules))
check('additional surfaces respect strength and borders', surfaceRules.includes('[data-ore-intensity="standard"],[data-ore-intensity="full"])[data-ore-borders="on"]'))
check('layout avoids animating full grid while dragging', motionRules.includes('.JmCSvq_frame[data-animating]:not([data-dragging],[data-rightbar-instant],[data-rightbar-fullscreen])'))
check('only indeterminate uploads scan', motionRules.includes('.VbUmra_progressBar:not([style])'))

const installer = readFileSync(join(root, 'scripts/install.mjs'), 'utf8')
const uninstaller = readFileSync(join(root, 'scripts/uninstall.mjs'), 'utf8')
check('installer uses official pnpm', installer.includes('plugin-cli.js') && installer.includes("'add'"))
check('installer backs up lockfile', installer.includes("'pnpm-lock.yaml'") || installer.includes('lockPath'))
check('uninstaller restores lockfile', uninstaller.includes('lockPath') && uninstaller.includes('.bak-ore-ui'))
check('uninstaller removes tarball', uninstaller.includes('dsh-ore-ui-.*\\.tgz'))
check('installer verifies four-way state', installer.includes('installState') && installer.includes('INCOMPLETE'))
check('installer preserves other enabled bundles', installer.includes('preBundles') && installer.includes('restored bundles'))

const host = readFileSync(join(root, 'index.js'), 'utf8')
const client = readFileSync(join(root, 'lib', 'client.js'), 'utf8')
check('quick panel detects Chinese UI', client.includes('[\\u4e00-\\u9fff]') && client.includes('function relabel'))
check('quick panel relabels on open', client.includes('quickForm.relabel()'))
// 组件状态矩阵：用语义化正则而不是精确子串，CSS 用 :is() 组合选择器时子串会假阴性
// 同时逐项验证虚线勾 / 白外框 / Pressed / Disabled 灰勾，删任一条规则都会 FAIL
const componentRules = styleCss.slice(Math.max(0, styleCss.indexOf('Ore UI 官方组件规范')))
check('ore ui checkbox states',
  /input\[type="checkbox"\]:checked\s*\{[^}]*background-image:\s*url\("\/api\/dsh-ore-ui\/assets\/tex\/check\.png"\)/.test(componentRules) &&
  /image-rendering:\s*pixelated/.test(componentRules) &&
  /:focus-visible\s*\{[^}]*outline:\s*2px solid var\(--ore-on-dark\)/.test(componentRules) &&
  /:active:not\(:disabled\)/.test(componentRules) &&
  /:disabled:checked\s*\{[^}]*background-blend-mode:\s*difference/.test(componentRules))
check('ore ui switch thumb squared',
  /\[class\*="_switch_"\],\[role="switch"\]\)\s*\[class\*="_thumb_"\]/.test(componentRules) &&
  /\[class\*="_thumb_"\]\s*\{[^}]*border-radius: 0 !important/.test(componentRules))
// 开关加边框必须同步归零 padding 并让 thumb 走 border-box 否则内容区被吃 22px 推不到 16px 会溢出
check('switch keeps 36x20 content box',
  /\[class\*="_switch_"\],\[role="switch"\]\)\s*\{[^}]*box-sizing: border-box !important[^}]*padding: 0 !important/.test(componentRules) &&
  /\[class\*="_thumb_"\]\s*\{[^}]*box-sizing: border-box !important/.test(componentRules))
check('switch thumb travel stays 16px',
  /\[class\*="_switch_"\],\[role="switch"\]\):is\(\[aria-checked="true"\][^{]*\[class\*="_thumb_"\]\s*\{[^}]*translateX\(16px\)/.test(componentRules))
// thumb 必须脱离开行内基线 否则 inline-block 基线会让它往下溢 2px
check('switch thumb is absolutely positioned',
  /\[class\*="_thumb_"\]\s*\{[^}]*position: absolute !important[^}]*top: 0 !important; left: 0 !important/.test(componentRules))

// 二级页面类名是 前缀_名称 格式 与 web frontend 的 _名称_哈希 不同 必须按真实前缀写
const subPageRules = baseRules.slice(Math.max(0, baseRules.indexOf('二级页面 真实类名是')))
check('sub page rules exist', subPageRules.length > 500)
check('settings dialog targets real prefix', subPageRules.includes('.Vn-AbG_panel') && subPageRules.includes('.Vn-AbG_navCell'))
check('plugin page targets real prefix', subPageRules.includes('.ksE2Aa_card') && subPageRules.includes('.ksE2Aa_rowIcon'))
check('plugin market targets real prefix', subPageRules.includes('.rUtOgW_card') && subPageRules.includes('.rUtOgW_marketButton'))
check('models page targets real prefix', subPageRules.includes('.WbUi7W_input') && subPageRules.includes('.WbUi7W_primaryButton'))
check('plugin inventory targets real prefix', subPageRules.includes('.bLki0W_card'))
check('segmented tabs use _tabs_ not _control_', subPageRules.includes('[class*="_tabs_"]') && subPageRules.includes('[class*="_control_"]'))
check('segmented indicator hidden to avoid double paint', /\[class\*="_indicator_"\].*display: none !important/.test(subPageRules))
check('fixed-size icon boxes keep their size', subPageRules.includes('.ksE2Aa_rowIcon') && subPageRules.includes('box-sizing: border-box !important'))
check('sub page strokes respect intensity', subPageRules.includes(':is([data-ore-intensity="standard"],[data-ore-intensity="full"])'))
check('sub page strokes respect borders switch', subPageRules.includes(':not([data-ore-borders="off"])'))
check('sub page rules avoid invented tokens', !/var\(--ore-line\)/.test(styleCss))

/* 会话主界面 header 页签 真实前缀 _8YkAhG_ */
const viewTabRules = baseRules.slice(Math.max(0, baseRules.indexOf('会话主界面 header 页签')))
check('view tabs target real prefix', viewTabRules.includes('._8YkAhG_tab') && viewTabRules.includes('._8YkAhG_viewTabs'))
check('view tab underline is removed', /\._8YkAhG_tabActive::after\s*\{\s*display: none !important/.test(viewTabRules))
check('view tab active uses ore accent face', /\._8YkAhG_tabActive\s*\{[^}]*background: var\(--ore-accent\) !important/.test(viewTabRules))
check('view tab active has ore bevel', /\._8YkAhG_tabActive\s*\{[^}]*inset 0 2px 0 var\(--ore-accent-hi\)/.test(viewTabRules))

/* 滚动到底部按钮 原生 corner-shape round 纯圆 */
const toBottomRules = styleCss.slice(Math.max(0, styleCss.indexOf('滚动到底部的浮动按钮')))
check('to bottom button targets real prefix', toBottomRules.includes('._2XswEq_toBottom'))
check('to bottom button drops the pill radius', /\._2XswEq_toBottom\s*\{[^}]*corner-shape: square !important/.test(toBottomRules))
check('to bottom button is squared', /\._2XswEq_toBottom\s*\{[^}]*border-radius: var\(--ore-radius\) !important/.test(toBottomRules))
check('ore ui checkbox off is solid gray',
  /background: #8c8d90 !important/.test(componentRules) && /2px 2px 0 var\(--ore-deep\)/.test(componentRules))
check('ore ui range slider', styleCss.includes('::-webkit-slider-runnable-track') && styleCss.includes('linear-gradient(90deg, var(--ore-accent)') && styleCss.includes('::-webkit-slider-thumb'))
check('range unfilled track is light gray', /linear-gradient\(90deg, var\(--ore-accent\) 0 var\(--ore-range,50%\), var\(--ore-btn-disabled\)/.test(styleCss))
check('range fill driven by css variable', client.includes("setProperty('--ore-range'") && client.includes('syncRange(el)') && client.includes('syncRange(range)'))
check('ore ui select styled', styleCss.includes('select {') && styleCss.includes('background-position: right 4px center'))
check('select uses light face and dark text', /select\s*\{[^}]*background: var\(--ore-btn-disabled\) !important; color: var\(--ore-on-light\)/.test(styleCss))
check('scrollbar track stays light behind thumb',
  /::-webkit-scrollbar-thumb\s*\{[^}]*background: var\(--ore-scroll\) !important/.test(styleCss) &&
  /::-webkit-scrollbar-track\s*\{[^}]*background: transparent/.test(styleCss))
/* thumb 不能有描边与高光 暗色下 1px 黑边会让 5px 条只剩黑杠 */
check('scrollbar thumb is flat neutral grey', /::-webkit-scrollbar-thumb\s*\{[^}]*border: 0 !important/.test(styleCss) && !styleCss.includes('inset 0 1px 0 #ffffff'))
check('slider track is segmented into 10 cells', /repeating-linear-gradient\(90deg, transparent 0 calc\(10% - 2px\)/.test(styleCss))
check('slider focus rings thumb only', styleCss.includes('input[type="range"]:focus-visible::-webkit-slider-thumb') && styleCss.includes('outline: none !important'))
check('slider disabled track is all grey', styleCss.includes('input[type="range"]:disabled::-webkit-slider-runnable-track') && styleCss.includes('#8c8d90 calc(10% - 2px) 10%'))
check('segmented active face is flat green', client.includes('.ore-seg button[data-on="on"]{background:var(--ore-accent,#3c8527)') && client.includes('box-shadow:none'))
check('segmented inactive face is light with hard border', client.includes('background:var(--ore-btn-disabled,#d0d1d4)') && client.includes('border:2px solid var(--ore-border,#1e1e1f)'))
const previewGen = readFileSync(join(root, 'scripts', 'gen-preview.mjs'), 'utf8')
check('preview has component state matrix', previewGen.includes('id="componentcheck"') && previewGen.includes('cm-rowlabel') && previewGen.includes('sim-focus') && previewGen.includes('sim-press') && previewGen.includes('checked disabled'))
check('preview covers dashboard widgets', previewGen.includes('cm-widget') && previewGen.includes('type="range"') && previewGen.includes('cm-scroll'))
check('preview has five slider states', previewGen.includes('cm-sliders') && previewGen.includes('sim-focus-range') && previewGen.includes('sim-press-range') && previewGen.includes('value="3"'))
check('preview has four-way segmented control', previewGen.includes('data-on="on">一般') && previewGen.includes('data-on="off">困难'))

/* 仓库里只允许存在当前预览页能产出的截图 旧迭代残留图会带着过期文案一起进公开仓库 */
const SHOT_MANIFEST = [
  'preview-icons.png',
  'preview-hero.png',
  'preview-light.png',
  'preview-dark.png',
  'preview-componentcheck.png',
  'preview-componentcheck-dark.png',
  'preview-subpage.png',
]
const docsShots = readdirSync(join(root, 'docs')).filter(f => f.endsWith('.png')).sort()
check('docs holds only manifest screenshots', JSON.stringify(docsShots) === JSON.stringify(SHOT_MANIFEST.slice().sort()), docsShots.join(','))
for (const shot of SHOT_MANIFEST) {
  check('screenshot present ' + shot, docsShots.includes(shot))
}
/* README 只引用清单内的图 防止引用到已删除或未重生图的文件 */
const readmeText = readFileSync(join(root, 'README.md'), 'utf8')
const readmeShots = [...readmeText.matchAll(/docs\/([A-Za-z0-9-]+\.png)/g)].map(m => m[1])
check('readme only cites manifest screenshots', readmeShots.every(s => SHOT_MANIFEST.includes(s)), readmeShots.join(','))

/* README 里的 shields 徽章必须指向本仓库 且许可徽章不能靠 github/license 自动识别 */
const badgeUrls = [...readmeText.matchAll(/https:\/\/img\.shields\.io\/[^\s"')]+/g)].map(m => m[0])
check('readme has shields badges', badgeUrls.length >= 8, String(badgeUrls.length))
check('badges point at this repo', badgeUrls.filter(u => u.includes('/github/')).every(u => u.includes('PleasantGoat17/dsh-ore-ui')))
check('no auto license badge that reads unknown', !badgeUrls.some(u => /\/github\/license\//.test(u)))
check('no release badge without tags', !badgeUrls.some(u => /\/github\/v\/release\//.test(u)))
check('readme warns about license terms', /二次开发或商用必须事先通知作者/.test(readmeText))
const formBlock = client.match(/var FORM_RULES = \[([\s\S]*?)\]\.join\(''\)/)
const formRules = formBlock ? eval('[' + formBlock[1] + ']').join('') : ''
check('form rules use bare placeholder', formRules.includes('{S}') && !formRules.includes('#{S}'))
const resolvedForm = formRules.split('{S}').join('#dsh-ore-ui-panel')
check('form css has valid single-hash selectors', !resolvedForm.includes('##') && resolvedForm.includes('#dsh-ore-ui-panel{'))
check('panel css keeps its skin', resolvedForm.includes('background:var(--ore-bg-l1') && resolvedForm.includes('border:2px solid var(--ore-border'))
check('ensureStyle refreshes stale css', client.includes('if (style.textContent !== css) style.textContent = css'))
check('host taps index', host.includes('web.tapIndex'))
check('host saves config', host.includes('editor.edit'))
check('client registers module', client.includes('window.__ModuleLoader__.load'))
check('client exports apply', client.includes('exports.apply = apply'))
check('client has loopback api', client.includes('/api/dsh-ore-ui/config'))
check('client registers settings slot', client.includes('plugins.bundle.config') && client.includes('slots.register'))
check('settings slot key matches bundle', client.includes("key: 'dsh-ore-ui'"))
check('settings form is embedded', client.includes('embedded: true'))
check('slots resolved without hard inject', client.includes("ctx.get('slots')") && client.includes('var inject = []'))
check('quick panel no longer gates all config', !client.includes("root.getAttribute('data-ore-quick') === 'off'"))
check('quick panel can be remounted', client.includes('function mountQuick') && client.includes('onQuickPanelOn'))

const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'))
check('package and ping versions match', host.includes("const PLUGIN_VERSION = '" + pkg.version + "'"))
check('exports resolve', Object.values(pkg.exports).every(p => p.includes('*') || existsSync(join(root, p))))
check('bundle patch declared', pkg.dsh.bundle.patch === './cordis.patch.yml')
check('client declared', pkg.dsh.client.platform === 'web')
check('repository declared for catalog linking', !!(pkg.repository && pkg.repository.url && pkg.repository.url.includes('PleasantGoat17/dsh-ore-ui')))
check('dsh-plugin keyword present', (pkg.keywords || []).includes('dsh-plugin'))
check('package ships assets', Array.isArray(pkg.files) && pkg.files.includes('assets'), pkg.files)

const submitter = readFileSync(join(root, 'scripts', 'submit-market.mjs'), 'utf8')
const entry = readFileSync(join(root, 'market', 'entry.yml'), 'utf8')
check('market entry targets this repo', entry.includes('https://github.com/PleasantGoat17/dsh-ore-ui') && entry.includes('name: PleasantGoat17/dsh-ore-ui') && entry.includes('category: ui'))
check('market entry has no hand-written npm key', !/^\s*npm\s*:/m.test(entry))
check('submission script reads token only from env', submitter.includes('process.env.DSH_GITHUB_TOKEN') && !submitter.includes('github-token.txt') && !submitter.includes('console.log(TOKEN)') && !/gh[pousr]_[A-Za-z0-9]{20,}/.test(submitter))
check('submission script has publish mode', submitter.includes("'--publish'") && submitter.includes("'git', ['push'") && submitter.includes('set-upstream-to'))
check('submission script supports token file', submitter.includes('DSH_GITHUB_TOKEN_FILE') && !submitter.includes('ghp_') && !submitter.includes('github_pat_'))
check('push output is scrubbed of token', submitter.includes('split(TOKEN).join') && !submitter.includes('console.log(pushUrl)'))
check('precheck never passes with skipped remote checks', submitter.includes('PRECHECK INCOMPLETE') && submitter.includes('skipped++') && /if \(failures \|\| skipped\)/.test(submitter))

if (failures) {
  console.log('\nSELFCHECK FAILED', failures)
  process.exit(1)
}
console.log('\nSELFCHECK OK')

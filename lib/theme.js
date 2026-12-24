import { readFileSync } from 'node:fs'
import { iconCss } from './icons.js'

const STATIC_CSS = ['ore-ui.css', 'surfaces.css', 'motion.css']
  .map(file => readFileSync(new URL(file, import.meta.url), 'utf8')).join('\n')

// 插件静态资源由 index.js 的 prefix 路由提供：字体与 vanilla 贴图都不内联进 CSS
export const ASSET_ROUTE = '/api/dsh-ore-ui/assets'
const ICON_CSS = iconCss(ASSET_ROUTE)
// Mojangles 只含 65 个 ASCII 字形，Unifont 兜底中文与其余符号；CSS 逐字符回落
export const FONT_STACK = '"Ore Mojangles", "Ore Unifont", "Segoe UI", "Microsoft YaHei", sans-serif'
const FONT_FACES = [
  `@font-face{font-family:"Ore Mojangles";src:url("${ASSET_ROUTE}/fonts/mojangles.otf") format("opentype");font-weight:400;font-style:normal;font-display:swap}`,
  `@font-face{font-family:"Ore Unifont";src:url("${ASSET_ROUTE}/fonts/unifont.otf") format("opentype");font-weight:400;font-style:normal;font-display:swap}`,
].join('\n')

export const DEFAULTS = {
  enabled: true,
  theme: 'auto',
  accent: 'green',
  intensity: 'standard',
  radius: 2,
  borders: true,
  flatShadows: true,
  compact: false,
  brandMark: true,
  motion: true,
  quickPanel: true,
}

export const CONFIG_FIELDS = Object.keys(DEFAULTS)

// Katorly OreUI /colors。白字按钮在明暗模式下共用实色面；文字和选中标记单独调亮。
const ACCENTS = {
  green: {
    main: '#3c8527', hover: '#52a535', pressed: '#2a641c', lo: '#1d4d13',
    ink: '#2a641c', bright: '#6cc349',
  },
  blue: {
    main: '#2e6be5', hover: '#8cb3ff', pressed: '#1452cc', lo: '#103c93',
    ink: '#1452cc', bright: '#8cb3ff',
  },
  amber: {
    main: '#a65b11', hover: '#d3791f', pressed: '#80430c', lo: '#643509',
    ink: '#894909', bright: '#ffb366',
  },
}

// gray-10 #f4f6f9 20 #e6e8eb 30 #d0d1d4 40 #b1b2b5 50 #8c8d90 60 #58585a 70 #48494a 80 #313233 90 #242425 100 #1e1e1f
const LIGHT = {
  base: '#f4f6f9', l1: '#e6e8eb', l2: '#e6e8eb', l3: '#f4f6f9',
  panel: '#e6e8eb', hi: '#ffffff', lo: '#8c8d90', deep: '#1e1e1f',
  t1: '#1e1e1f', t2: '#48494a', t3: '#58585a',
  btn: '#48494a', btnHover: '#58585a', btnDisabled: '#d0d1d4', btnText: '#ffffff',
  code: '#1e1e1f', codeEdge: '#58585a', codeText: '#e6e8eb',
  overlay: '#00000080', skeleton: '#1e1e1f0a',
  b1: '#1e1e1f1a', b2: '#1e1e1f29', b3: '#1e1e1f3d', b4: '#1e1e1f52',
  bubble: '#e6e8eb', input: '#f4f6f9',
  sidebar: '#e7e8ec', sidebarHover: '#d0d1d4', sidebarActive: '#b1b2b5',
  /* 浅色侧栏 #e7e8ec 上 #a1a2a4 只有 2.09:1 压到 2.8:1 */
  scroll: '#909194', scrollHover: '#75767a',
  toast: '#1e1e1f', toastText: '#ffffff', tooltip: '#313233',
  success: '#2a641c', warn: '#80430c', error: '#ad1d1d',
  diffAdd: '#def2d6', diffDel: '#ffe1e1',
  onDark: '#ffffff', onLight: '#1e1e1f', border: '#1e1e1f',
  bevelHi: '#a1a2a4', bevelLo: '#313233', surface: '#48494a',
}

const DARK = {
  base: '#1e1e1f', l1: '#242425', l2: '#313233', l3: '#48494a',
  panel: '#313233', hi: '#8c8d90', lo: '#1e1e1f', deep: '#000000',
  t1: '#ffffff', t2: '#d0d1d4', t3: '#b1b2b5',
  btn: '#48494a', btnHover: '#58585a', btnDisabled: '#d0d1d4', btnText: '#ffffff',
  code: '#1e1e1f', codeEdge: '#58585a', codeText: '#e6e8eb',
  overlay: '#000000cc', skeleton: '#ffffff14',
  b1: '#ffffff14', b2: '#ffffff1f', b3: '#ffffff29', b4: '#ffffff3d',
  bubble: '#313233', input: '#242425',
  sidebar: '#242425', sidebarHover: '#313233', sidebarActive: '#48494a',
  /* 侧栏底 #242425 上 #58585a 只有 2.18:1 等于看不见 提到 3.1:1 */
  scroll: '#6c7175', scrollHover: '#8c8d90',
  toast: '#1e1e1f', toastText: '#ffffff', tooltip: '#313233',
  success: '#86d562', warn: '#ffb366', error: '#ff9494',
  diffAdd: '#153a0e', diffDel: '#4b2326',
  onDark: '#ffffff', onLight: '#1e1e1f', border: '#1e1e1f',
  bevelHi: '#8c8d90', bevelLo: '#000000', surface: '#313233',
}

function unwrap(value) {
  if (value !== null && typeof value === 'object' && typeof value.get === 'function') return value.get()
  return value
}

export function normalizeConfig(input) {
  const source = input && typeof input === 'object' ? input : {}
  const out = { ...DEFAULTS }
  for (const key of CONFIG_FIELDS) {
    if (!(key in source)) continue
    const value = unwrap(source[key])
    const fallback = DEFAULTS[key]
    if (typeof fallback === 'boolean') {
      if (typeof value === 'boolean') out[key] = value
    } else if (typeof fallback === 'number') {
      const num = Number(value)
      if (Number.isFinite(num)) out[key] = Math.max(0, Math.min(8, Math.round(num)))
    } else if (key === 'theme' && ['auto', 'dark', 'light'].includes(value)) {
      out[key] = value
    } else if (key === 'accent' && typeof value === 'string' && Object.hasOwn(ACCENTS, value)) {
      out[key] = value
    } else if (key === 'intensity' && ['subtle', 'standard', 'full'].includes(value)) {
      out[key] = value
    }
  }
  return out
}

function paletteVars(p, accent, config) {
  const radius = config.radius
  return [
    `--ore-bg-base:${p.base}`,
    `--ore-bg-l1:${p.l1}`,
    `--ore-bg-l2:${p.l2}`,
    `--ore-bg-l3:${p.l3}`,
    `--ore-panel:${p.panel}`,
    `--ore-hi:${p.hi}`,
    `--ore-lo:${p.lo}`,
    `--ore-deep:${p.deep}`,
    `--ore-t1:${p.t1}`,
    `--ore-t2:${p.t2}`,
    `--ore-t3:${p.t3}`,
    `--ore-btn:${p.btn}`,
    `--ore-btn-hover:${p.btnHover}`,
    `--ore-btn-disabled:${p.btnDisabled}`,
    `--ore-btn-text:${p.btnText}`,
    `--ore-code:${p.code}`,
    `--ore-code-edge:${p.codeEdge}`,
    `--ore-code-text:${p.codeText}`,
    `--ore-overlay:${p.overlay}`,
    `--ore-skeleton:${p.skeleton}`,
    `--ore-b1:${p.b1}`,
    `--ore-b2:${p.b2}`,
    `--ore-b3:${p.b3}`,
    `--ore-b4:${p.b4}`,
    `--ore-bubble:${p.bubble}`,
    `--ore-input:${p.input}`,
    `--ore-sidebar:${p.sidebar}`,
    `--ore-sidebar-hover:${p.sidebarHover}`,
    `--ore-sidebar-active:${p.sidebarActive}`,
    `--ore-scroll:${p.scroll}`,
    `--ore-scroll-hover:${p.scrollHover}`,
    `--ore-toast:${p.toast}`,
    `--ore-toast-text:${p.toastText}`,
    `--ore-tooltip:${p.tooltip}`,
    `--ore-success:${p.success}`,
    `--ore-warn:${p.warn}`,
    `--ore-error:${p.error}`,
    `--ore-diff-add:${p.diffAdd}`,
    `--ore-diff-del:${p.diffDel}`,
    `--ore-accent:${accent.main}`,
    `--ore-accent-hover:${accent.hover}`,
    `--ore-accent-pressed:${accent.pressed}`,
    `--ore-accent-ink:${p === DARK ? accent.bright : accent.ink}`,
    `--ore-mark:${p === DARK ? accent.bright : accent.main}`,
    `--ore-tint:color-mix(in srgb,var(--ore-mark) 15%,${p.base})`,
    `--ore-accent-hi:color-mix(in srgb,${accent.main},white 20%)`,
    `--ore-accent-lo:${accent.lo}`,
    `--ore-on-dark:${p.onDark}`,
    `--ore-on-light:${p.onLight}`,
    `--ore-unit:2px`,
    `--ore-border:${p.border}`,
    `--ore-bevel-hi:${p.bevelHi}`,
    `--ore-bevel-lo:${p.bevelLo}`,
    `--ore-accent-bevel-lo:${accent.lo}`,
    `--ore-surface:${p.surface}`,
    `--ore-radius:${radius}px`,
    `--ore-radius-lg:${radius + 2}px`,
    `--ore-radius-xl:${radius + 4}px`,
    `--ore-stroke-inner:inset 0 2px 0 ${p.bevelHi}`,
    `--ore-stroke-outer:0 0 0 2px ${p.border}`,
    `--ore-stroke-hard:0 0 0 2px ${p.border}, inset 0 2px 0 ${p.bevelHi}, inset 0 -3px 0 ${p.bevelLo}`,
    `--ore-font-family:${FONT_STACK}`,
  ].join(';')
}

const ALIAS_OVERRIDES = [
  '--dsw-alias-bg-base:var(--ore-bg-base)',
  '--dsw-alias-bg-l1:var(--ore-bg-l1)',
  '--dsw-alias-bg-l2:var(--ore-bg-l2)',
  '--dsw-alias-bg-layer-4:var(--ore-panel)',
  '--dsw-alias-bg-document-selection:var(--ore-tint)',
  '--dsw-alias-fill-l1:var(--ore-bg-l1)',
  '--dsw-alias-fill-l2:var(--ore-bg-l2)',
  '--dsw-alias-fill-tertiary:var(--ore-b2)',
  '--dsw-alias-fill-tsp-secondary:var(--ore-b2)',
  '--dsw-alias-separator-primary:var(--ore-b3)',
  '--dsw-alias-label-quaternary:var(--ore-t3)',
  '--dsw-alias-label-deep-diving:var(--ore-accent-ink)',
  '--dsw-alias-label-deep-diving-shimmer:var(--ore-mark)',
  '--dsw-alias-label-shimmer:var(--ore-t2)',
  '--dsw-alias-onboarding-accent:var(--ore-accent)',
  '--dsw-alias-onboarding-card-fill:var(--ore-panel)',
  '--dsw-alias-onboarding-checkbox-border:var(--ore-border)',
  '--dsw-alias-onboarding-secondary-fill:var(--ore-bg-l1)',
  '--dsw-alias-bg-document-preview:var(--ore-bg-l2)',
  '--dsw-alias-label-document-preview:var(--ore-t2)',
  '--dsw-alias-bg-layer-1:var(--ore-bg-l1)',
  '--dsw-alias-bg-layer-2:var(--ore-bg-l2)',
  '--dsw-alias-bg-layer-3:var(--ore-bg-l3)',
  '--dsw-alias-bg-mask-1:var(--ore-overlay)',
  '--dsw-alias-bg-mask-2:var(--ore-b2)',
  '--dsw-alias-bg-mask-3:var(--ore-overlay)',
  '--dsw-alias-bg-mask-drop:var(--ore-overlay)',
  '--dsw-alias-bg-module-platform:var(--ore-bg-l2)',
  '--dsw-alias-bg-multi-select:var(--ore-sidebar-active)',
  '--dsw-alias-bg-overlay:var(--ore-bg-l2)',
  '--dsw-alias-bg-skeleton:var(--ore-skeleton)',
  '--dsw-alias-border-inverted:var(--ore-b1)',
  '--dsw-alias-border-inverted2:var(--ore-b1)',
  '--dsw-alias-border-l1:var(--ore-b1)',
  '--dsw-alias-border-l2:var(--ore-b2)',
  '--dsw-alias-border-l2-darkmode-thin:var(--ore-b1)',
  '--dsw-alias-border-l3:var(--ore-b3)',
  '--dsw-alias-border-l4:var(--ore-b4)',
  '--dsw-alias-brand-primary:var(--ore-accent)',
  '--dsw-alias-brand-primary-invert:var(--ore-on-dark)',
  '--dsw-alias-brand-primary-new-colorprimary-new-color:var(--ore-accent)',
  '--dsw-alias-brand-text:var(--ore-t1)',
  '--dsw-alias-button-contrast-fill:var(--ore-btn)',
  '--dsw-alias-button-elevated-fill:var(--ore-btn)',
  '--dsw-alias-button-floating-fill:var(--ore-btn)',
  '--dsw-alias-button-floating-hover:var(--ore-btn-hover)',
  '--dsw-alias-button-ghost-active-border:var(--ore-lo)',
  '--dsw-alias-button-ghost-active-fill:var(--ore-sidebar-active)',
  '--dsw-alias-button-ghost-active-hover:var(--ore-sidebar-hover)',
  '--dsw-alias-button-info-fill:var(--ore-accent)',
  '--dsw-alias-button-info-hover:var(--ore-accent-lo)',
  '--dsw-alias-button-primary-dimmed:var(--ore-btn-disabled)',
  '--dsw-alias-button-primary-fill:var(--ore-btn)',
  '--dsw-alias-button-primary-hover:var(--ore-btn-hover)',
  '--dsw-alias-button-tool-bar-fill:var(--ore-bg-l2)',
  '--dsw-alias-button-tool-bar-hover:var(--ore-bg-l3)',
  '--dsw-alias-button-tool-bar-fill-invisible:transparent',
  '--dsw-alias-interactive-bg-active:var(--ore-sidebar-active)',
  '--dsw-alias-interactive-bg-hover:var(--ore-sidebar-hover)',
  '--dsw-alias-interactive-bg-hover-accent:var(--ore-sidebar-active)',
  '--dsw-alias-interactive-bg-hover-solid:var(--ore-sidebar-hover)',
  '--dsw-alias-interactive-bg-hover-danger:var(--ore-diff-del)',
  '--dsw-alias-label-caption:var(--ore-t3)',
  '--dsw-alias-label-dimmed:var(--ore-t3)',
  '--dsw-alias-label-primary:var(--ore-t1)',
  '--dsw-alias-label-primary-bluish:var(--ore-t1)',
  '--dsw-alias-label-primary-dimmed:var(--ore-t2)',
  '--dsw-alias-label-primary-foreground:var(--ore-on-dark)',
  '--dsw-alias-label-primary-inverted:var(--ore-on-dark)',
  '--dsw-alias-label-secondary:var(--ore-t2)',
  '--dsw-alias-label-tertiary:var(--ore-t3)',
  '--dsw-alias-label-error:var(--ore-error)',
  '--dsw-alias-menu-icon:var(--ore-t2)',
  '--dsw-alias-link:var(--ore-accent-ink)',
  '--dsw-alias-markdown-citation:var(--ore-sidebar-active)',
  '--dsw-alias-markdown-code-block:var(--ore-bg-l2)',
  '--dsw-alias-markdown-code-block-banner:var(--ore-bg-l1)',
  '--dsw-alias-markdown-inline-code:var(--ore-bg-l2)',
  '--dsw-alias-markdown-placeholder:var(--ore-t3)',
  '--dsw-alias-markdown-tag:var(--ore-bg-l2)',
  '--dsw-alias-markdown-code-segment-selected:var(--ore-bg-l2)',
  '--dsw-alias-markdown-code-segment-unselected:var(--ore-bg-l1)',
  '--dsw-alias-scrollbar-bg-l1:var(--ore-scroll)',
  '--dsw-alias-scrollbar-bg-l2:var(--ore-scroll)',
  '--dsw-alias-scrollbar-hover-l1:var(--ore-scroll-hover)',
  '--dsw-alias-scrollbar-hover-l2:var(--ore-scroll-hover)',
  '--dsw-alias-state-business-primary:var(--ore-accent-ink)',
  '--dsw-alias-state-business-tertiary:var(--ore-sidebar-active)',
  '--dsw-alias-state-success-primary:var(--ore-success)',
  '--dsw-alias-state-success-secondary:var(--ore-success)',
  '--dsw-alias-state-success-tertiary:var(--ore-diff-add)',
  '--dsw-alias-state-error-primary:var(--ore-error)',
  '--dsw-alias-state-error-secondary:var(--ore-error)',
  '--dsw-alias-state-warn-primary:var(--ore-warn)',
  '--dsw-alias-state-warn-label:var(--ore-warn)',
  '--dsw-alias-state-warn-secondary:var(--ore-warn)',
  '--dsw-alias-state-warn-tertiary:var(--ore-bg-l2)',
  '--dsw-alias-state-idle-primary:var(--ore-t3)',
  '--dsw-alias-code-diff-added:var(--ore-diff-add)',
  '--dsw-alias-code-diff-deleted:var(--ore-diff-del)',
  '--dsw-alias-file-diff-added-bg:var(--ore-diff-add)',
  '--dsw-alias-file-diff-deleted-bg:var(--ore-diff-del)',
  '--dsw-alias-file-diff-added-marker:var(--ore-success)',
  '--dsw-alias-file-diff-deleted-marker:var(--ore-error)',
  '--dsw-alias-file-diff-added-gutter:color-mix(in srgb,var(--ore-diff-add),var(--ore-success) 8%)',
  '--dsw-alias-file-diff-deleted-gutter:color-mix(in srgb,var(--ore-diff-del),var(--ore-error) 8%)',
  '--dsw-alias-switch-thumb:var(--ore-hi)',
  '--dsw-alias-toast-bg:var(--ore-toast)',
  '--dsw-alias-toast-label:var(--ore-toast-text)',
  '--dsw-alias-tooltip-bg:var(--ore-tooltip)',
  '--dsw-alias-tooltip-key-bg:var(--ore-btn)',
  '--dsw-alias-turn-trigger-bg:var(--ore-bg-l2)',
  '--dsw-alias-turn-trigger-bg-hover:var(--ore-sidebar-hover)',
  '--dsw-alias-menu-group-header-fill:var(--ore-bg-l2)',
  '--dsw-alias-settings-card-fill:var(--ore-bg-l2)',
  '--dsw-alias-settings-card-stroke:var(--ore-lo)',
  '--dsw-specific-bubble:var(--ore-bubble)',
  '--dsw-specific-bubble-highlight:var(--ore-sidebar-active)',
  '--dsw-specific-input-major:var(--ore-input)',
  '--dsw-specific-login-input:var(--ore-input)',
  '--dsw-specific-menu:var(--ore-bg-l2)',
  '--dsw-menu-surface-fill:var(--ore-bg-l2)',
  '--dsw-specific-selector:var(--ore-sidebar-active)',
  '--dsw-specific-sidebar-fill:var(--ore-sidebar)',
  '--dsw-specific-sidebar-nav-item-active:var(--ore-sidebar-active)',
  '--dsw-specific-sidebar-nav-item-active-accent:var(--ore-tint)',
  '--dsw-specific-sidebar-nav-item-hover:var(--ore-sidebar-hover)',
  '--dsw-specific-tip:var(--ore-bg-l2)',
  '--dsw-radius-xs:var(--ore-radius)',
  '--dsw-radius-sm:var(--ore-radius)',
  '--dsw-radius-md:var(--ore-radius-lg)',
  '--dsw-radius-lg:var(--ore-radius-lg)',
  '--dsw-radius-xl:var(--ore-radius-xl)',
  '--dsw-radius-panel:var(--ore-radius-xl)',
  '--dsw-corner-shape:round',
  '--dsw-focus-ring-width:2px',
  '--dsw-focus-ring-color:var(--ore-accent-ink)',
  '--dsl-code-block-background:var(--ore-code)',
  '--dsl-code-block-banner-background-color:var(--ore-code)',
  '--dsl-code-block-border-radius:var(--ore-radius)',
  '--dsl-search-radius:var(--ore-radius)',
  '--dsl-terminal-radius:var(--ore-radius)',
  '--dsl-web-radius:var(--ore-radius)',
  '--dsh-scrollbar-thumb:var(--ore-scroll)',
  '--dsh-scrollbar-thumb-hover:var(--ore-scroll-hover)',
  '--dsh-scrollbar-width:10px',
  '--dsh-scrollbar-thumb-border:2px',
  '--dsh-scrollbar-track-margin:0px',
  '--dsw-hovercard-bg:var(--ore-tooltip)',
  '--dsw-elevation-stroke-color:var(--ore-lo)',
].join(';')

const FLAT_SHADOW_OVERRIDES = [
  '--dsw-shadow-lv1:0 0 0 2px var(--ore-border)',
  '--dsw-shadow-lv1-blur:none',
  '--dsw-shadow-lv2:0 0 0 2px var(--ore-border)',
  '--dsw-shadow-lv3:0 0 0 2px var(--ore-border), inset 0 2px 0 var(--ore-bevel-hi), inset 0 -3px 0 var(--ore-bevel-lo)',
  '--dsw-elevation-stroke:0 0 0 2px var(--ore-border)',
  '--dsw-elevation-panel:0 0 0 2px var(--ore-border), inset 0 2px 0 var(--ore-bevel-hi), inset 0 -3px 0 var(--ore-bevel-lo)',
  '--dsw-elevation-prominent:0 0 0 2px var(--ore-border), inset 0 2px 0 var(--ore-bevel-hi), inset 0 -3px 0 var(--ore-bevel-lo)',
  '--dsw-elevation-soft:0 0 0 2px var(--ore-border)',
].join(';')

export function buildCss(config) {
  const c = normalizeConfig(config)
  if (!c.enabled) return ''
  const accents = ACCENTS[c.accent]
  const lightVars = paletteVars(LIGHT, accents, c)
  const darkVars = paletteVars(DARK, accents, c)
  const shadows = c.flatShadows ? FLAT_SHADOW_OVERRIDES : ''
  return [
    FONT_FACES,
    `html[data-ore-ui="on"]{${lightVars}}`,
    /* 在 html 上覆盖 DSH 字体 token：用户若在原生设置里自定义字体，body 内联值仍优先 */
    `html[data-ore-ui="on"]{--dsh-font-family-text:${FONT_STACK};--dsh-font-family-code:${FONT_STACK};--dsh-font-family-terminal:${FONT_STACK};--dsw-font-family-brand:${FONT_STACK}}`,
    `html[data-ore-ui="on"] body[data-ds-dark-theme]{${darkVars}}`,
    `html[data-ore-ui="on"][data-ore-theme="dark"] body{${darkVars}}`,
    `html[data-ore-ui="on"][data-ore-theme="light"] body[data-ds-dark-theme]{${lightVars}}`,
    /* 明确主题时同步原生 color-scheme 让表单控件/滚动条与 Ore 面一致 自动主题交给系统 */
    `html[data-ore-ui="on"][data-ore-theme="dark"]{color-scheme:dark}`,
    `html[data-ore-ui="on"][data-ore-theme="light"]{color-scheme:light}`,
    `html[data-ore-ui="on"] body{${ALIAS_OVERRIDES};${shadows}}`,
    STATIC_CSS,
    ICON_CSS,
  ].join('\n')
}

export function htmlAttributes(config) {
  const c = normalizeConfig(config)
  return {
    'data-ore-ui': c.enabled ? 'on' : 'off',
    'data-ore-theme': c.theme,
    'data-ore-accent': c.accent,
    'data-ore-intensity': c.intensity,
    'data-ore-borders': c.borders ? 'on' : 'off',
    'data-ore-shadows': c.flatShadows ? 'off' : 'on',
    'data-ore-compact': c.compact ? 'on' : 'off',
    'data-ore-brand': c.brandMark ? 'on' : 'off',
    'data-ore-motion': c.motion ? 'on' : 'off',
    'data-ore-quick': c.quickPanel ? 'on' : 'off',
  }
}

export function styleTag(config) {
  return `<style id="dsh-ore-ui-style" data-dsh-ore-ui="1">${buildCss(config)}</style>`
}

/* 插件主题强制为 dark/light 时 DSH 自己的 body[data-ds-dark-theme] 还停在偏好上
   deliverables / plan 卡等组件按该属性读静态中性色 不同步就会白底白字
   明确主题时同步该属性 自动主题/关闭时交还给 DSH 自己 并跟随 DSH 的运行时切换 */
const THEME_SYNC_SCRIPT = `<script id="dsh-ore-ui-theme-sync" data-dsh-ore-ui="1">(function(){var root=document.documentElement;if(!root)return;var forced=null;function oreMode(){if(root.getAttribute('data-ore-ui')!=='on')return null;var t=root.getAttribute('data-ore-theme');return t==='dark'||t==='light'?t:null}function dshDark(){var src=root.getAttribute('data-ds-theme-source');if(src==='dark')return true;if(src==='light')return false;try{return !!(window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches)}catch(e){return false}}function setDark(want){if(!document.body)return;if(document.body.hasAttribute('data-ds-dark-theme')!==want)document.body.toggleAttribute('data-ds-dark-theme',want)}function sync(){var mode=oreMode();if(mode){setDark(mode==='dark');forced=mode}else if(forced){setDark(dshDark());forced=null}}if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',sync,{once:true});else sync();function watch(){if(!document.body)return;new MutationObserver(function(){var mode=oreMode();if(mode&&document.body.hasAttribute('data-ds-dark-theme')!==(mode==='dark'))setDark(mode==='dark')}).observe(document.body,{attributes:true,attributeFilter:['data-ds-dark-theme']});sync()}if(document.body)watch();else document.addEventListener('DOMContentLoaded',watch,{once:true});new MutationObserver(sync).observe(root,{attributes:true,attributeFilter:['data-ore-ui','data-ore-theme']});})();</script>`

export function transformIndex(html, config) {
  if (typeof html !== 'string' || !html.includes('</head>')) return html
  const attributes = htmlAttributes(config)
  const patched = html.replace(/<html\b([^>]*)>/i, (match, attrs) => {
    let next = attrs
    for (const key of Object.keys(attributes)) {
      next = next.replace(new RegExp(`\\s${key}="[^"]*"`, 'i'), '')
      next += ` ${key}="${attributes[key]}"`
    }
    return `<html${next}>`
  })
  const cleaned = patched
    .replace(/<style id="dsh-ore-ui-style"[^>]*>[\s\S]*?<\/style>/i, '')
    .replace(/<script id="dsh-ore-ui-theme-sync"[^>]*>[\s\S]*?<\/script>/i, '')
  const withStyle = cleaned.replace('</head>', `${styleTag(config)}</head>`)
  return withStyle.includes('</body>')
    ? withStyle.replace('</body>', `${THEME_SYNC_SCRIPT}</body>`)
    : withStyle.replace('</head>', `${THEME_SYNC_SCRIPT}</head>`)
}

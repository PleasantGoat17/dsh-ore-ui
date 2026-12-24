import { writeFileSync, readFileSync } from 'node:fs'
import { join, dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { icons, columns, rows, position } from '../lib/icons.js'
import { buildCss } from '../lib/theme.js'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
// 主题、强度和动效由根属性切换，三种强调色共享同一个静态样式段。
const variants = {}
const initial = buildCss({})
const staticStart = initial.indexOf('/* Ore UI 结构层')
if (staticStart < 0) throw Error('Missing static theme rules')
const shared = initial.slice(staticStart)
for (const accent of ['green', 'blue', 'amber']) {
  const css = buildCss({ accent })
  if (!css.endsWith(shared)) throw Error('Unexpected accent-specific structural rules')
  variants[accent] = css.slice(0, -shared.length)
}
const payload = JSON.stringify(variants).replace(/<\//g, '<\\/')

// 预览页同步验证 client.js 的面板样式，避免只测 theme.js 留下盲区
const clientSrc = readFileSync(join(root, 'lib', 'client.js'), 'utf8')
function clientArr(name) {
  const m = clientSrc.match(new RegExp('var ' + name + ' = \\[([\\s\\S]*?)\\]\\.join\\('))
  return m ? eval('[' + m[1] + ']').join('') : ''
}
const BALL_CSS = clientArr('BALL_CSS')
const FORM_RULES = clientArr('FORM_RULES')
const PANEL_CSS = BALL_CSS + FORM_RULES.split('{S}').join('#dsh-ore-ui-panel')

// 预览沿用运行时图集坐标。
function glyph(name, size = 16) {
  const index = Object.keys(icons).indexOf(name)
  if (index < 0) throw Error('Unknown icon ' + name)
  return '<i class="pixel" title="' + name + '" aria-hidden="true" style="width:' + size +
    'px;height:' + size + 'px;background-position:' + position(index) + '"></i>'
}
const identity = '<svg width="24" height="18" viewBox="0 0 23.16 17.04" aria-hidden="true"></svg>' +
  '<svg width="156" height="24" viewBox="26 0 156 24" aria-label="DeepSeek Harness"><text x="26" y="17" fill="currentColor">DeepSeek Harness</text></svg>'
const html = `<!doctype html>
<html lang="zh" data-ore-ui="on" data-ore-theme="auto" data-ore-accent="green" data-ore-intensity="standard" data-ore-borders="on" data-ore-shadows="off" data-ore-compact="off" data-ore-brand="on" data-ore-motion="on">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>dsh-ore-ui 预览</title>
<style id="ore-css">${variants.green}</style>
<style>${shared}</style>
<style>
:root{font-family:"Segoe UI","Microsoft YaHei",sans-serif;--dsw-alias-bg-base:#fff;--dsw-alias-bg-layer-1:#f9fafb;--dsw-alias-bg-layer-2:#fff;--dsw-alias-bg-layer-3:#fff;--dsw-alias-label-primary:#0f1115;--dsw-alias-label-secondary:#61666b;--dsw-alias-label-tertiary:#81858c;--dsw-alias-border-l2:#0000001a;--dsw-alias-border-l4:#00000029;--dsw-alias-brand-primary:#4176e6;--dsw-alias-state-business-primary:#4176e6;--dsw-alias-markdown-code-block:#f1f3f5;--dsw-alias-markdown-code-block-banner:#ebeef2;--dsw-alias-button-primary-fill:#4176e6;--dsw-alias-label-primary-foreground:#fff;--dsw-alias-toast-bg:#2c2c2e;--dsw-alias-toast-label:#fff;--dsw-specific-bubble:#edf3fe;--dsw-radius-sm:8px;--dsw-radius-md:12px;--dsw-radius-lg:16px;--dsw-elevation-prominent:0 4px 16px #0000001a}
*{box-sizing:border-box}
html,body{height:100%;margin:0}
button,input,textarea,select{font:inherit}
button{background:none;color:inherit;border:0;cursor:pointer}
button:disabled{cursor:default}
[hidden]{display:none!important}
body{background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);font-size:14px;line-height:1.6}
.app{display:flex;height:100dvh;padding-top:44px}
.sidebar{width:236px;flex:none;display:flex;flex-direction:column;background:var(--dsw-alias-bg-layer-1);border-right:1px solid var(--dsw-alias-border-l2);padding:14px 10px;overflow:auto}
.brand{display:flex;align-items:center;gap:10px;padding:6px 8px 16px;font-weight:600;letter-spacing:.02em}
.pixel{display:none;vertical-align:middle;flex:none;image-rendering:pixelated;background-image:url("../assets/tex/icons.png");background-size:${columns * 100}% ${rows * 100}%;background-repeat:no-repeat}
html[data-ore-ui="on"] .pixel{display:inline-block}
.acts span,.composer-bar .chip,.composer-bar .send{display:inline-flex;align-items:center;gap:6px}
#iconcheck{margin:20px auto;padding:20px 22px 22px;background:#313233;border:3px solid #1e1e1f;box-shadow:inset 0 3px #58585a,inset 0 -4px #242426;color:white}
#iconcheck header{display:flex;align-items:center;gap:10px;margin:0 0 16px}
#iconcheck header b{margin-left:auto;letter-spacing:1px;font-size:14px;color:#d0d1d4}
#iconcheck .shelf{display:grid;grid-template-columns:repeat(15,1fr);gap:3px}
#iconcheck .shelf span{display:grid;place-items:center;background:#58585a;aspect-ratio:1;box-shadow:inset 2px 2px #77787b,inset -2px -2px #393a3c}
#iconcheck .shelf span:hover{background:#3c8527}
html[data-ore-ui="off"] #iconcheck{display:none}
@media(max-width:1250px){#iconcheck .shelf{grid-template-columns:repeat(auto-fill,minmax(40px,1fr))}}
.side-label{padding:8px 8px 4px;font-size:11px;color:var(--dsw-alias-label-tertiary);letter-spacing:.08em}
.side-item{display:flex;align-items:center;gap:8px;padding:7px 9px;margin:2px 0;border-radius:var(--dsw-radius-sm);color:var(--dsw-alias-label-secondary);cursor:default}
.side-item:hover{background:var(--dsw-alias-interactive-bg-hover,#0000000a)}
.side-item.active{background:var(--dsw-alias-bg-layer-2,#eee);color:var(--dsw-alias-label-primary)}
.side-dot{width:8px;height:8px;border-radius:2px;background:var(--dsw-alias-brand-primary)}
.side-footer{margin-top:auto;padding-top:12px;border-top:1px solid var(--dsw-alias-border-l2)}
.main{flex:1;min-width:0;display:flex;flex-direction:column}
.header{height:52px;flex:none;display:flex;align-items:center;justify-content:space-between;padding:0 22px;border-bottom:1px solid var(--dsw-alias-border-l2)}
.header b{font-size:14px}
.header .acts{display:flex;gap:8px;color:var(--dsw-alias-label-tertiary);font-size:12px}
.chat{flex:1;overflow:auto;padding:18px clamp(14px,4vw,60px) 48px;max-width:960px;width:100%;margin:0 auto}
.msg{margin:14px 0;display:flex}
.msg.user{justify-content:flex-end}
.bubble{max-width:78%;padding:10px 14px;border-radius:var(--dsw-radius-lg);background:var(--dsw-specific-bubble);box-shadow:var(--dsw-elevation-prominent,0 2px 8px #00000010)}
.msg.assistant .bubble{background:transparent;box-shadow:none;padding-left:0}
.bubble p{margin:0 0 8px}
.bubble p:last-child{margin:0}
pre{margin:12px 0;padding:12px 14px;overflow:auto;background:var(--dsw-alias-markdown-code-block);border-radius:var(--dsw-radius-md);font:12px/1.6 Consolas,monospace}
code{font-family:Consolas,monospace}
table{margin:12px 0;border:1px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-md);font-size:13px}
th,td{padding:6px 12px}
blockquote{margin:12px 0;padding:8px 14px;border-radius:var(--dsw-radius-md);background:var(--dsw-alias-bg-layer-2)}
.composer{margin:8px auto 18px;max-width:840px;width:calc(100% - clamp(28px,8vw,120px));padding:10px 12px;border-radius:var(--dsw-radius-lg);background:var(--dsw-alias-bg-layer-2);box-shadow:var(--dsw-elevation-prominent,0 2px 12px #00000014);position:relative}
.composer .fake-input{padding:8px 10px;color:var(--dsw-alias-label-tertiary);font-size:13px}
.composer-bar{display:flex;align-items:center;justify-content:space-between;padding-top:8px}
.chip{display:inline-block;padding:3px 9px;margin-right:6px;border-radius:var(--dsw-radius-sm);background:var(--dsw-alias-bg-layer-3);font-size:11px;color:var(--dsw-alias-label-secondary)}
.send{padding:6px 16px;border:0;border-radius:var(--dsw-radius-sm);background:var(--dsw-alias-button-primary-fill);color:var(--dsw-alias-label-primary-foreground);font-weight:600;cursor:default}
.controls{position:fixed;top:0;left:0;right:0;height:44px;z-index:50;display:flex;align-items:center;gap:16px;padding:0 16px;background:#1e1e1f;color:#e8eaed;font:13px/1 "Segoe UI","Microsoft YaHei",sans-serif;box-shadow:0 2px 0 #000;overflow-x:auto;white-space:nowrap}
.controls b{letter-spacing:.12em;color:#6cc349}
.controls label{display:flex;align-items:center;gap:5px;white-space:nowrap}
.controls select,.controls button{background:#48494a;color:#fff;border:1px solid #6d6d6e;border-radius:2px;padding:3px 6px;font:inherit}
.controls button{cursor:pointer}
.controls button:hover{background:#58585a}
.controls .spacer{flex:1}
/* 真实组件演示区 模拟 DSH 原生外观 */
.realc{margin:18px 0;padding:14px;border:1px dashed var(--dsw-alias-border-l2);border-radius:8px}
.realc h4{margin:0 0 10px;font-size:11px;color:var(--dsw-alias-label-tertiary);letter-spacing:.1em;font-weight:600}
.rc-row{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-bottom:10px}
.rc-row:last-child{margin-bottom:0}
.rc-card,.rc-dialog,.rc-menu,.rc-tooltip{padding:10px 12px;background:var(--dsw-alias-bg-layer-2);border-radius:var(--dsw-radius-md);box-shadow:var(--dsw-elevation-prominent,0 2px 8px #0001);font-size:12px}
.rc-tabs{display:flex;gap:4px}
.rc-tab{padding:5px 12px;border-radius:var(--dsw-radius-sm);background:var(--dsw-alias-bg-layer-2);font-size:12px}
.rc-btn{padding:5px 12px;border:0;border-radius:var(--dsw-radius-sm);background:var(--dsw-alias-button-primary-fill);color:var(--dsw-alias-label-primary-foreground);font-size:12px}
.rc-btn.ghost{background:transparent;color:var(--dsw-alias-label-primary)}
.rc-pill{padding:3px 10px;border-radius:999px;background:var(--dsw-alias-bg-layer-3);font-size:11px}
.rc-input{padding:6px 10px;border:1px solid var(--dsw-alias-border-l4);border-radius:var(--dsw-radius-sm);background:var(--dsw-alias-bg-layer-1);font-size:12px}
.rc-check{width:16px;height:16px;border:1px solid var(--dsw-alias-border-l4);border-radius:4px;background:var(--dsw-alias-bg-layer-1)}
.rc-switch{width:30px;height:16px;border-radius:999px;background:var(--dsw-alias-bg-layer-3);position:relative}
.rc-switch i{position:absolute;top:2px;left:2px;width:12px;height:12px;border-radius:999px;background:var(--dsw-alias-label-primary-foreground)}
.rc-label{font-size:11px;color:var(--dsw-alias-label-tertiary)}
/* 反色表面白字验证 故意给深字深底 由插件兜底规则改白 */
.darkc{margin:18px 0;padding:14px;border:1px dashed var(--dsw-alias-border-l2);border-radius:8px}
.darkc h4{margin:0 0 10px;font-size:11px;color:var(--dsw-alias-label-tertiary);letter-spacing:.1em;font-weight:600}
.dk-row{display:flex;flex-wrap:wrap;gap:10px;align-items:center}
.dk-block{padding:10px 14px;background:#1e1e1f;border:2px solid #000;border-radius:2px;font-size:12px;color:#1e1e1f}
.dk-block span{display:block;font-size:11px;opacity:.85}
/* 代码块 banner 深字 代码区白字 */
.cb{border:2px solid var(--ore-border);border-radius:2px;overflow:hidden;margin-top:8px}
.cb-banner{display:flex;justify-content:space-between;padding:6px 10px;background:var(--dsw-alias-markdown-code-block-banner);color:var(--dsw-alias-label-primary);font-size:12px}
.cb-info{font-family:Consolas,monospace}
#panelcheck #dsh-ore-ui-panel{position:static;width:min(100%,332px);margin:8px 0}
/* 对话 tab 验证 选中态不产绿左条 焦点环内缩不被裁成 L 形 */
.tabc{margin:18px 0;padding:14px;border:1px dashed var(--dsw-alias-border-l2);border-radius:8px}
.tabc h4{margin:0 0 10px;font-size:11px;color:var(--dsw-alias-label-tertiary);letter-spacing:.1em;font-weight:600}
.tc-strip{display:inline-flex;gap:4px;padding:6px;background:var(--dsw-alias-bg-layer-1);border:1px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-sm)}
.tc-tab{position:relative;padding:6px 16px;border-radius:var(--dsw-radius-sm);background:var(--dsw-alias-bg-layer-2);font-size:12px;color:var(--dsw-alias-label-primary)}
.tc-tab.simfocus{outline:var(--dsw-focus-ring-width,2px) solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary));outline-offset:-2px}
.tc-note{margin-top:8px;font-size:11px;color:var(--dsw-alias-label-tertiary)}
/* 底部输入区验证 复刻 DSH InputBar 原生 CSS Modules 形状 由插件规则覆盖 */
.cc{margin:18px 0;padding:14px;border:1px dashed var(--dsw-alias-border-l2);border-radius:8px}
.cc h4{margin:0 0 10px;font-size:11px;color:var(--dsw-alias-label-tertiary);letter-spacing:.1em;font-weight:600}
.cc-root{padding:0 4px 4px;display:flex;flex-direction:column;align-items:center}
.CHtLlW_card{box-sizing:border-box;width:100%;max-width:820px;border-radius:12px;background:var(--dsw-specific-input-major);box-shadow:0 0 0 .5px var(--dsw-alias-border-l4),0 4px 16px #00000008;border:0;display:flex;flex-direction:column;gap:12px;padding-top:8px;position:relative;font-size:14px;line-height:24px;color:var(--dsw-alias-label-primary)}
.CHtLlW_grow{position:relative}
.CHtLlW_input{min-height:36px;outline:none;padding:4px 8px 0 14px;color:var(--dsw-alias-label-primary)}
.CHtLlW_placeholder{position:absolute;inset:4px 8px auto 14px;color:var(--dsw-alias-label-caption);pointer-events:none;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:13px}
.CHtLlW_row{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;padding:2px 8px 6px}
.CHtLlW_tools,.CHtLlW_modes,.CHtLlW_trailing{display:flex;align-items:center;gap:12px;min-width:0}
.CHtLlW_trailing{margin-left:auto}
.CHtLlW_add{width:28px;height:28px;border:none;border-radius:999px;background:var(--dsw-specific-selector);color:var(--dsw-alias-label-primary);display:grid;place-items:center;cursor:pointer;font-size:16px;line-height:1}
.CHtLlW_primary{width:34px;height:34px;border:none;border-radius:999px;background:var(--dsw-alias-button-info-fill);color:#fff;display:grid;place-items:center;cursor:pointer;transform:translateY(-2px);font-size:16px;line-height:1}
.CHtLlW_primary:disabled{opacity:.4;cursor:default}
.MMNJpq_trigger,.ciNVKW_trigger{height:28px;border:none;border-radius:var(--dsw-radius-sm);background:0 0;color:var(--dsw-alias-label-secondary);display:inline-flex;align-items:center;gap:4px;padding:0 4px 0 8px;font-size:13px;cursor:pointer}
.cc-note{margin-top:8px;font-size:11px;color:var(--dsw-alias-label-tertiary)}
/* 侧栏验证 复刻 Sidebar / Rows CSS Modules 原生外观 修复前深底深字 */
.sc{margin:18px 0;padding:14px;border:1px dashed var(--dsw-alias-border-l2);border-radius:8px}
.sc h4{margin:0 0 10px;font-size:11px;color:var(--dsw-alias-label-tertiary);letter-spacing:.1em;font-weight:600}
.sc-side{width:260px;background:var(--ore-sidebar);padding:12px 10px}
.sc-brand{display:flex;align-items:center;gap:8px;font-size:18px;font-weight:600;padding:4px 6px 12px;color:var(--dsw-alias-label-primary)}
.sc-brandmark{width:22px;height:22px;border-radius:6px;background:var(--ore-accent);display:inline-block}
.sc-badge{font-size:10px;letter-spacing:.08em;background:#1e1e1f;color:#fff;padding:2px 5px}
.GgXflG_newSession{box-sizing:border-box;border:.5px solid var(--dsw-alias-border-l3);border-radius:var(--dsw-radius-md);background:var(--dsw-alias-button-elevated-fill);height:38px;color:var(--dsw-alias-label-primary);display:flex;justify-content:center;align-items:center;gap:6px;margin:0 2px 12px;padding:8px 12px;font-size:14px;font-weight:500;cursor:pointer;width:calc(100% - 4px)}
.GgXflG_panelRow{box-sizing:border-box;border-radius:var(--dsw-radius-md);min-height:36px;color:var(--dsw-alias-label-primary);background:0 0;border:none;display:flex;align-items:center;gap:8px;margin:0 2px;padding:7px 8px;font:inherit;font-size:13px;text-align:left;cursor:pointer;width:calc(100% - 4px)}
.GgXflG_panelRow.GgXflG_panelActive{background:var(--dsw-alias-interactive-bg-hover)}
.sc-label{padding:8px 8px 4px;font-size:11px;color:var(--ore-t3);letter-spacing:.08em}
.Xp9Tqq_projectRow,.Xp9Tqq_sessionRow{border-radius:var(--dsw-radius-md);padding:0 8px;display:flex;align-items:center;gap:6px;height:32px;color:var(--dsw-alias-label-primary);font-size:13px}
.Xp9Tqq_sessionRow.Xp9Tqq_selected{background:var(--dsw-alias-interactive-bg-hover)}
.sc-foot{border-top:1px solid var(--dsw-alias-border-l2);margin-top:10px;padding-top:8px}
.sc-note{margin-top:8px;font-size:11px;color:var(--dsw-alias-label-tertiary)}
/* 宽泛选择器回归区 用真实 dockkit 类名承载整块布局容器
   这类容器是 flex:1 的全尺寸面板 一旦被斜面规则命中 顶部会多出一条 2px 高光横线 */
.lc{margin:18px 0;padding:14px;border:1px dashed var(--dsw-alias-border-l2);border-radius:8px}
.lc h4{margin:0 0 10px;font-size:11px;color:var(--dsw-alias-label-tertiary);letter-spacing:.1em;font-weight:600}
.lc-stack{display:flex;flex-direction:column;gap:10px}
._surface_6nhg2_125{display:flex;flex:1 1 auto;min-width:0;min-height:0;background:var(--ore-bg-l2);color:var(--dsw-alias-label-primary);padding:14px 16px;font-size:12px}
._pane_6nhg2_130{display:flex;flex:1 1 auto;min-width:0;background:var(--ore-bg-l1);color:var(--dsw-alias-label-primary);padding:14px 16px;font-size:12px}
.lc-note{margin-top:8px;font-size:11px;color:var(--dsw-alias-label-tertiary)}
/* HARNESS 徽标与滚动条验证 复刻 BrandWordmark 的 currentColor / inverted 双色结构 */
.bc{margin:18px 0;padding:14px;border:1px dashed var(--dsw-alias-border-l2);border-radius:8px}
.bc h4{margin:0 0 10px;font-size:11px;color:var(--dsw-alias-label-tertiary);letter-spacing:.1em;font-weight:600}
.bc-row{display:flex;flex-wrap:wrap;gap:16px;align-items:flex-start}
.bc-brand{display:flex;align-items:center;gap:8px;padding:10px 12px;background:var(--ore-sidebar);color:var(--dsw-alias-label-primary)}
.bc-box{width:230px;height:110px;overflow-y:auto;overflow-x:hidden;background:var(--ore-bg-l2);border:2px solid var(--ore-border);padding:8px;font-size:12px;color:var(--dsw-alias-label-primary)}
.bc-box i{display:block;height:360px;background:repeating-linear-gradient(var(--ore-b1) 0 1px,transparent 1px 18px)}
.bc-note{margin-top:8px;font-size:11px;color:var(--dsw-alias-label-tertiary)}
/* Ore UI 组件状态矩阵验证 复刻官方规范图深灰面板 + LIVE WORLD DASHBOARD 控件 */
.compc{margin:18px 0;padding:14px;border:1px dashed var(--dsw-alias-border-l2);border-radius:8px}
.compc h4{margin:0 0 10px;font-size:11px;color:var(--dsw-alias-label-tertiary);letter-spacing:.1em;font-weight:600}
.cm-panel{display:block;background:#313233;border:2px solid #1e1e1f;border-radius:2px;padding:14px 18px}
.cm-grid{display:grid;grid-template-columns:52px repeat(5,minmax(84px,1fr));gap:10px 6px;align-items:center}
.cm-head{color:#fff;font-size:12px;font-weight:600;text-align:center}
.cm-rowlabel{color:#fff;font-size:12px;font-weight:600}
.cm-cell{display:flex;justify-content:center;align-items:center;height:26px}
.cm-cell input[type="checkbox"]{margin:0}
/* 仅预览：模拟瞬时状态，取值与插件 :hover/:focus-visible/:active 一致 */
.compc .sim-hover{filter:brightness(1.12)}
.compc .sim-focus{outline:2px solid #ffffff;outline-offset:2px}
.compc .sim-press{filter:brightness(.8)}
.cm-dash{display:flex;flex-wrap:wrap;gap:12px;align-items:flex-start;margin-top:12px}
.cm-widget{flex:1 1 240px;background:#313233;border:2px solid #1e1e1f;box-shadow:inset 0 0 0 2px #58585a;border-radius:2px;padding:12px}
.cm-widget.cm-states{flex-basis:310px}
.cm-label{background:#4a4a4a;color:#e8eaed;font-size:11px;padding:4px 8px;margin:0 0 8px}
.cm-widget select,.cm-widget input[type="range"]{width:100%;margin-bottom:10px}
.cm-scroll{width:168px;height:150px;overflow-y:auto;overflow-x:hidden;background:#242425;border:2px solid #1e1e1f;padding:8px;color:#e8eaed;font-size:13px}
.cm-scroll i{display:block;height:420px;background:repeating-linear-gradient(#ffffff14 0 1px,transparent 1px 18px)}
.cm-note{margin-top:8px;font-size:11px;color:var(--dsw-alias-label-tertiary)}
/* 二级页面验证区 用真实类名承载结构 让插件规则能命中 */
.sp-row{display:flex;gap:16px;align-items:flex-start;flex-wrap:wrap}
.hv-row{display:flex;gap:24px;align-items:flex-start;flex-wrap:wrap}
.hv-head{width:420px;background:#f4f6f9;color:#1e1e1f;padding:8px 10px 0;font-size:12px}
._8YkAhG_headerLeading{margin-bottom:6px}
._2XswEq_toBottom{display:inline-flex;align-items:center;justify-content:center;cursor:pointer;font:inherit}
.sp-vn{width:100%;background:var(--dsw-alias-bg-layer-2);border:2px solid #1e1e1f;display:flex;flex-direction:column;overflow:hidden}
.sp-head{display:flex;justify-content:space-between;align-items:center;padding:8px 10px;color:#fff;font-size:12px}
.sp-head button{background:#48494a;color:#fff;border:2px solid #1e1e1f;padding:2px 8px;cursor:pointer;font:inherit;font-size:11px;border-radius:0}
.sp-body{display:flex;min-height:0}
.sp-nav{width:132px;flex:none;padding:6px}
.sp-navlist{display:flex;flex-direction:column;gap:4px}
.Vn-AbG_navCell{height:30px;display:flex;align-items:center;padding:0 10px;background:transparent;border:0;color:#e8eaed;font:inherit;font-size:12px;text-align:left;cursor:pointer}
.sp-opt{flex:1;min-width:0;padding:6px 10px}
.sp-opt .v-LRYa_row{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:8px 0}
.v-LRYa_title{color:#fff;font-size:12px}
.v-LRYa_description{color:#8c8d90;font-size:10px;margin-top:2px}
.Vn-AbG_triggerRow{display:flex;align-items:center;gap:8px;flex:none}
.Vn-AbG_trigger{background:transparent;border:0;color:#fff;font:inherit;font-size:12px;cursor:pointer;padding:2px 4px}
.sw{display:inline-block;position:relative;width:36px;height:20px;padding:0;box-sizing:border-box;background:#8c8d90}
.sw-thumb{display:block;width:16px;height:16px;background:#fff}
.sp-ks{width:100%;background:var(--dsw-alias-bg-layer-1);border:2px solid var(--dsw-alias-border-l4);padding:14px;display:flex;flex-direction:column;gap:10px}
.ksE2Aa_cards{display:flex;flex-direction:column;gap:4px}
.ksE2Aa_card{background:#242425}
.ksE2Aa_cardHead{display:flex;align-items:center;gap:12px;padding:6px}
.ksE2Aa_rowIcon{width:40px;height:40px;flex:none;display:inline-flex;justify-content:center;align-items:center;color:#8c8d90;border:.5px solid #58585a;border-radius:8px}
.ksE2Aa_rowMain{display:flex;flex-direction:column;gap:2px;flex:1;min-width:0}
.ksE2Aa_rowId{color:#fff;font-size:12px}
.ksE2Aa_cardDesc{color:#8c8d90;font-size:10px}
.ksE2Aa_statusTag{color:#b1b2b5;font-size:10px;padding:1px 6px;background:#313233}
.rUtOgW_card{display:flex;align-items:center;gap:10px;padding:8px;background:#242425}
.rUtOgW_marketButton{background:#313233;color:#fff;border:0;padding:4px 10px;font:inherit;font-size:11px;cursor:pointer}
.cm-sliders{padding:4px 0}
.cm-srow{display:flex;align-items:center;gap:10px;margin:7px 0}
.cm-srow>span{width:64px;flex:none;color:#fff;font-size:11px}
.cm-srow input[type="range"]{flex:1;min-width:0;margin-bottom:0 !important}
.compc .sim-hover-range::-webkit-slider-thumb{filter:brightness(1.06)}
.compc .sim-focus-range::-webkit-slider-thumb{box-shadow:0 0 0 2px #ffffff,2px 2px 0 var(--ore-deep) !important}
.compc .sim-press-range::-webkit-slider-thumb{filter:brightness(.9)}
.demo-nav{display:grid;gap:6px;margin:0 0 10px}
.sidebar .side-label{font-size:13px;font-weight:600;padding-block:12px 6px}
.sidebar .side-item{width:100%;cursor:pointer}
.sidebar .side-footer{display:grid;gap:6px}
.header .acts,._8YkAhG_viewTabs,._8YkAhG_tabs,.demo-line,.demo-title,.demo-tools,.demo-button,.MGqFRq_strip,.MGqFRq_actionRow{display:flex;align-items:center;gap:8px}
.header .acts{align-items:center}
.header .title{display:flex;align-items:center;gap:10px}
.demo-line{min-height:34px;padding:4px 10px;width:100%;text-align:left}
.demo-tools{gap:6px}
.demo-line small,.demo-title small,.demo-dim{color:var(--dsw-alias-label-tertiary);font-size:13px}
.push{margin-left:auto}
.demo-block{margin:16px 0}
.demo-actions{flex-wrap:wrap;gap:10px}
.demo-actions button{flex:1;white-space:nowrap}
.demo-input,.bubble{overflow-wrap:anywhere}
.demo-title{font-weight:bold;padding:12px 14px;min-height:42px}
.demo-title small{font-weight:normal}
.demo-button{justify-content:center;min-height:34px;padding:3px 15px;font-size:14px;background:var(--dsw-alias-bg-layer-1)}
.demo-box{background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);border:1px solid var(--dsw-alias-border-l4);border-radius:var(--dsw-radius-md);overflow:hidden}
.demo-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;align-items:start}
.demo-inset{padding:10px 12px}
.demo-plus{color:var(--ore-success,#007133)}
.demo-minus{color:var(--ore-error,#bd2c22)}
.demo-head{margin:26px 0 12px;display:flex;align-items:center;gap:8px;font-size:16px}
.demo-link{font-size:13px;color:var(--ore-accent-ink,#1254cc);padding:3px}
.demo-file{padding:10px 14px;gap:12px;display:flex;align-items:center;min-height:64px;text-align:left;width:100%}
.demo-file small{display:block;font-size:13px;color:var(--dsw-alias-label-tertiary)}
.demo-file .v8hdeq_tile,.demo-file .xjY9uG_cardPreview{min-width:38px;height:38px;display:grid;place-items:center}
.demo-count{font:13px/1.5 Consolas,monospace;display:flex;align-items:center;gap:10px}
.demo-count b{font-weight:500}
.demo-diff{font:13px/22px Consolas,monospace;padding:8px 0}
.demo-diff div{display:flex;gap:12px}
.WAilCa_number{display:inline-block;min-width:46px;text-align:right;padding-right:10px}
.WAilCa_add .WAilCa_number{background:var(--dsw-alias-file-diff-added-gutter);color:var(--ore-success)}
.WAilCa_del .WAilCa_number{background:var(--dsw-alias-file-diff-deleted-gutter);color:var(--ore-error)}
.v8hdeq_list{padding:6px 4px 8px;border-top:1px solid var(--dsw-alias-border-l4)}
.v8hdeq_row{min-height:28px;font-size:13px}
.MGqFRq_strip{padding:8px 14px;font-weight:600}
.MGqFRq_body{padding:12px 16px 4px}
.MGqFRq_command{font-family:Consolas,monospace;font-size:14px;overflow-wrap:anywhere}
.MGqFRq_actionRow{justify-content:flex-end;padding:6px 14px 14px}
.hL3a9q_option{padding:6px 10px}
.TbdBHq_keyBadge{min-width:28px;display:inline-block;text-align:center;padding:3px 7px;font-size:12px}
.VbUmra_progressTrack{overflow:hidden;margin:4px 12px 12px}
.VbUmra_progressBar{width:35%;height:100%}
.demo-menu{position:absolute;bottom:50px;left:10px;width:min(270px,95%);padding:8px;z-index:2;background:var(--dsw-alias-bg-layer-2)}
.demo-menu .demo-line{min-height:38px}
.demo-tag{padding:1px 7px;font-size:12px}
.composer .demo-input{display:block;width:100%;height:38px;padding:4px 6px;background:transparent;color:inherit;border:none;resize:none;outline:0}
.composer .demo-input::placeholder{color:var(--dsw-alias-label-tertiary)}
.composer .send{height:34px;min-width:84px;cursor:pointer}
.composer .composer-bar{padding-top:4px}
.composer .MMNJpq_trigger{min-width:116px;justify-content:space-between;padding-inline:8px}
.sp-row .sp-vn{max-width:100%!important}
.sp-body .sp-opt{padding-inline:14px!important}
.sp-ks .ksE2Aa_cards{gap:10px}
.sp-ks .ksE2Aa_cardHead{padding:10px}
.sp-ks .ksE2Aa_rowId,.sp-ks .ksE2Aa_cardDesc,.sp-ks .ksE2Aa_statusTag,.compc .cm-note,.compc h4{font-size:13px}
.sp-vn .sw{flex:none}
.compc{scroll-margin-top:16px}
.sp-head,.hv-head,.sp-vn .Vn-AbG_trigger,.sp-ks .ksE2Aa_rowId{color:var(--dsw-alias-label-primary)}
.hv-head{background:var(--dsw-alias-bg-layer-1)}
.compc .cm-panel{max-width:100%;overflow:auto}
@media(max-width:900px){
  .sidebar{width:206px}
  .brand{padding-inline:0;gap:4px}
  .header{padding-inline:12px}
  .demo-grid{grid-template-columns:1fr}
  .controls>span,.header .title .demo-dim{display:none}
}
@media(max-width:720px){
  .sidebar{display:none}
  .header .acts{display:none}
  .composer .ciNVKW_trigger{display:none}
  .demo-file .demo-count{gap:4px}
  .demo-file{padding-inline:8px;gap:7px}
  .demo-file small{overflow-wrap:anywhere}
  .sp-body,.sp-opt .v-LRYa_row{flex-wrap:wrap}
  .sp-nav{width:100%!important}
  .sp-navlist{flex-direction:row;flex-wrap:wrap}
  .sp-row .sp-nav.Vn-AbG_nav{width:100%!important}
  .cm-widget,.cm-scroll,.cm-srow,.sp-ks,.hv-head,.compc,.realc,.bc,.darkc,.lc,.sc,.tabc,.cc{max-width:100%;overflow:auto}
}
${PANEL_CSS}
</style>
</head>
<body>
<div class="controls">
  <b>ORE UI</b>
  <label>启用 <input type="checkbox" id="c-enabled" checked></label>
  <label>主题 <select id="c-theme"><option value="auto">跟随</option><option value="dark">暗色</option><option value="light">浅色</option></select></label>
  <label>系统暗色 <input type="checkbox" id="c-system"></label>
  <label>强调 <select id="c-accent"><option value="green">绿</option><option value="blue">蓝</option><option value="amber">橙</option></select></label>
  <label>强度 <select id="c-intensity"><option value="subtle">轻</option><option value="standard" selected>标准</option><option value="full">完整</option></select></label>
  <label>动效 <input type="checkbox" id="c-motion" checked></label>
  <span class="spacer"></span>
  <span>DSH 本地交互预览</span>
</div>
<div class="app">
  <aside class="sidebar GgXflG_root" data-slot="sidebar">
    <div class="brand">${identity}</div>
    <button class="GgXflG_newSession" data-jump="conversation">${glyph('newChat')}<span class="GgXflG_newSessionLabel">对话预览</span></button>
    <div class="demo-nav">
      <button class="GgXflG_panelRow" data-jump="tasks">${glyph('alarm')}自动化任务</button>
      <button class="GgXflG_panelRow" data-jump="subpagecheck">${glyph('plugin')}插件与设置</button>
    </div>
    <div class="side-label" data-slot="sidebar.workspaces">工作区</div>
    <button class="side-item Xp9Tqq_projectRow" data-jump="files">${glyph('open')}demo-workspace</button>
    <button class="side-item Xp9Tqq_sessionRow Xp9Tqq_selected" data-jump="conversation">${glyph('chat')}发布前检查</button>
    <button class="side-item Xp9Tqq_sessionRow" data-jump="workspacecheck">${glyph('tasks')}运行轨迹</button>
    <button class="side-item Xp9Tqq_sessionRow" data-jump="codecheck">${glyph('terminal')}代码与输出</button>
    <div class="side-label">主题预览</div>
    <button class="side-item Xp9Tqq_sessionRow" data-jump="componentcheck">${glyph('sliders')}组件状态</button>
    <button class="side-item Xp9Tqq_sessionRow" data-jump="iconcheck">${glyph('palette')}像素图标</button>
    <div class="side-footer">
      <button class="GgXflG_panelRow" data-jump="panelcheck">${glyph('settings')}主题设置</button>
    </div>
  </aside>
  <main class="main">
    <div class="header _8YkAhG_header" data-slot="conversation.session.header">
      <div class="title"><b>发布前检查</b><span class="demo-dim">/ demo-workspace</span></div>
      <div class="_8YkAhG_viewTabs">
        <button class="_8YkAhG_tab _8YkAhG_tabActive" data-jump="conversation">对话</button>
        <button class="_8YkAhG_tab" data-jump="workspacecheck">轨迹</button>
        <button class="_8YkAhG_tab" data-jump="files">文件</button>
      </div>
      <div class="acts">
        <button class="jtFJTa_trigger" data-jump="tasks" aria-label="任务">${glyph('calendar')}</button>
        <button class="_5QYUka_button" data-jump="subpagecheck" aria-label="设置">${glyph('settings')}</button>
      </div>
    </div>
    <div class="chat">
      <section id="conversation">
        <div class="msg user"><div class="bubble b-_WQa_bubble"><p>检查一下发布包，把改动和测试结果发给我。</p></div></div>
        <div class="demo-line"><svg width="24" height="18" viewBox="0 0 23.16 17.04" aria-hidden="true"></svg><b>DeepSeek</b><small>已检查 2 个文件</small></div>
        <p>修复了深色模式下的文字对比度，并为键盘操作补上了焦点提示。</p>
        <div class="v8hdeq_card demo-box demo-block">
          <button class="v8hdeq_header demo-file" aria-expanded="true" aria-controls="changed">
            <span class="v8hdeq_tile">${glyph('branch',24)}</span>
            <span><b>文件变更</b><small>2 个文件</small></span>
            <span class="push demo-count"><b class="demo-plus">+24</b><b class="demo-minus">−8</b></span>${glyph('down')}
          </button>
          <div class="v8hdeq_list" id="changed">
            <button class="v8hdeq_row demo-line" data-jump="files">${glyph('file')}src/palette.css<span class="push demo-count"><b class="demo-plus">+16</b><b class="demo-minus">−6</b></span></button>
            <button class="v8hdeq_row demo-line" data-jump="files">${glyph('file')}src/controls.css<span class="push demo-count"><b class="demo-plus">+8</b><b class="demo-minus">−2</b></span></button>
          </div>
        </div>
        <div class="MGqFRq_card demo-box demo-block" id="approval">
          <div class="MGqFRq_strip">${glyph('shieldWarn')}请求执行命令<span class="push">本地演示</span></div>
          <div class="MGqFRq_body"><div class="MGqFRq_command">npm run test:ui</div></div>
          <div class="MGqFRq_actionRow">
            <button class="demo-button _button_1rv3m_2 _outline_1rv3m_54 MGqFRq_reject" data-decision="skip">拒绝</button>
            <button class="demo-button _button_1rv3m_2 _primary_1rv3m_36" data-decision="allow">${glyph('check')}允许一次</button>
          </div>
        </div>
        <div id="decision-result" class="demo-block demo-line" role="status" hidden>
          <span></span><button class="demo-link push" id="again">重新演示</button>
        </div>
        <div class="demo-dim">这里的命令和消息仅用于预览，不会执行或发送。</div>
        <div id="preview-messages"></div>
      </section>
      <section id="workspacecheck">
        <h3 class="demo-head">${glyph('tasks',20)}运行轨迹</h3>
        <div class="demo-grid">
          <div class="demo-box">
            <div class="fOd4YG_detailsHeader demo-title">工作流 <small class="push">2 / 3</small></div>
            <div class="fOd4YG_detailTabs demo-tools">
              <button class="fOd4YG_detailTab fOd4YG_detailTabActive demo-line" data-trace="actions">调用</button>
              <button class="fOd4YG_detailTab demo-line" data-trace="summary">摘要</button>
            </div>
            <div class="fOd4YG_detailBody" id="actions">
              <div class="demo-line">${glyph('success')}读取项目配置<small class="push">12 ms</small></div>
              <div class="demo-line">${glyph('success')}检查代码差异<small class="push">54 ms</small></div>
              <div class="demo-line">${glyph('clock')}等待确认</div>
            </div>
            <div class="fOd4YG_detailBody demo-inset" id="summary" hidden>已读取项目配置并核对 2 个文件的改动。测试等待确认。</div>
          </div>
          <div id="tasks" class="WYhKkG_card demo-box">
            <div class="demo-title">${glyph('calendar')}自动化任务<span class="ciNVKW_badge demo-tag push">已启用</span></div>
            <div class="demo-line">检查依赖更新<small class="push">每周一 09:00</small></div>
            <div class="demo-line">完成时通知我
              <button class="push sw _switch_1ik0f_5" role="switch" aria-label="完成时通知我" aria-checked="true"><span class="sw-thumb _thumb_1ik0f_33"></span></button>
            </div>
            <div class="TbdBHq_row demo-line">打开命令菜单<span class="TbdBHq_keyBadge push">Ctrl</span><span class="TbdBHq_keyBadge">K</span></div>
          </div>
        </div>
        <h3 class="demo-head" id="files">${glyph('folder',20)}文件与差异</h3>
        <div class="demo-grid">
          <div class="demo-box">
            <div class="JiZ3gq_header demo-title">${glyph('open')}src</div>
            <button class="AQtoKW_row AQtoKW_rowSelected demo-line" data-file="palette">${glyph('file')}palette.css</button>
            <button class="AQtoKW_row demo-line" data-file="controls">${glyph('file')}controls.css</button>
          </div>
          <div class="demo-box">
            <div class="WAilCa_header demo-title">${glyph('branch')}统一差异</div>
            <div class="demo-diff" id="palette">
              <div class="WAilCa_del"><span class="WAilCa_number">18</span>− color: #8c8d90</div>
              <div class="WAilCa_add"><span class="WAilCa_number">18</span>+ color: #d0d1d4</div>
            </div>
            <div class="demo-diff" id="controls" hidden>
              <div class="WAilCa_del"><span class="WAilCa_number">32</span>− outline: none</div>
              <div class="WAilCa_add"><span class="WAilCa_number">32</span>+ outline: 2px solid</div>
            </div>
          </div>
          <button class="demo-box demo-file xjY9uG_file" data-jump="codecheck">
            <span class="xjY9uG_cardPreview">${glyph('file',24)}</span>
            <span><b>检查报告.md</b><small>交付物 · 4 KB</small></span><span class="push">${glyph('right')}</span>
          </button>
          <div class="VbUmra_card demo-box">
            <div class="demo-line">${glyph('clip')}preview.zip<small class="push">正在上传</small></div>
            <div class="VbUmra_progressTrack"><div class="VbUmra_progressBar"></div></div>
          </div>
        </div>
        <h3 class="demo-head">${glyph('agent',20)}选择处理方式</h3>
        <div class="hL3a9q_card demo-box demo-inset">
          <button class="hL3a9q_option hL3a9q_optionSelected demo-line" aria-pressed="true">仅本次使用<span class="hL3a9q_badge demo-tag push">推荐</span></button>
          <button class="hL3a9q_option demo-line" aria-pressed="false">记住当前选择</button>
        </div>
      </section>
      <div class="msg assistant"><div class="bubble" data-slot="markdown">
        <h3 class="demo-head">Markdown 与代码</h3>
        <pre><code>body {
  --dsw-alias-bg-base: var(--ore-bg-base);
  --dsw-alias-brand-primary: var(--ore-accent);
}</code></pre>
        <table><tr><th>组件</th><th>状态</th><th>表现</th></tr><tr><td>主按钮</td><td>按下</td><td>面板下沉</td></tr><tr><td>列表</td><td>选中</td><td>左侧标记</td></tr></table>
        <blockquote>顶部「启用」可切换预览样式。「动效」单独控制过渡效果。</blockquote>
      </div></div>
      <div class="realc">
        <h4>真实 DSH 组件 CSS Modules 与原生 UI 语义类</h4>
        <div class="rc-row">
          <div class="rc-card _card_1pq26_1">卡片 _card_</div>
          <div class="rc-dialog _dialog_o6lrb_1">对话框 _dialog_</div>
          <div class="rc-menu _menu_6nhg2_1">菜单 _menu_</div>
          <div class="rc-tooltip _tooltip_38b9q_1" style="background:#1e1e1f">提示 _tooltip_</div>
          <div class="rc-card bg-card border-input">原生 .bg-card</div>
          <div class="rc-card" data-slot="dialog-content">原生 dialog-content</div>
        </div>
        <div class="rc-row rc-tabs">
          <div class="rc-tab _tab_6nhg2_1">标签一</div>
          <div class="rc-tab _tabActive_6nhg2_1" aria-selected="true">选中标签 _tabActive_</div>
          <div class="rc-tab _tab_d62eq_1">标签三</div>
        </div>
        <div class="rc-row">
          <button class="rc-btn _button_1rv3m_2 _primary_1rv3m_36">主按钮 _button_</button>
          <button class="rc-btn ghost _actionButton_1alm6_264">操作 Button_</button>
          <button class="rc-btn ghost _iconButton_6nhg2_1">图标 Button_</button>
          <button class="rc-btn ghost" data-slot="button">原生 data-slot=button</button>
          <span class="rc-pill _pill_1bqmh_1">胶囊 _pill_</span>
          <span class="rc-pill _tag_brmue_1">标签 _tag_</span>
          <span class="rc-pill _refChip_fbulu_1">引用 Chip_</span>
        </div>
        <div class="rc-row">
          <input class="rc-input _input_14sgc_1" placeholder="输入框 _input_">
          <input class="rc-input _field_bjqpo_1" placeholder="字段 _field_">
          <span class="rc-check _checkbox_1wz3s_1"></span><span class="rc-label">_checkbox_</span>
          <span class="rc-switch _switch_1ik0f_1"><i class="_thumb_1ik0f_1"></i></span><span class="rc-label">_switch_ / _thumb_</span>
          <span class="rc-card _toast_l6cvn_1" style="background:#1e1e1f">提示条 _toast_</span>
        </div>
      </div>
      <div class="darkc" id="darkcheck">
        <h4>反色表面白字验证 深底上的文字应清晰可读</h4>
        <div class="dk-row">
          <div class="dk-block _wordmark_u7vgf_31"><b>HARNESS</b><span>wordmark 深色块</span></div>
          <div class="dk-block _badges_bjqpo_82"><b>BETA</b><span>badges 徽标</span></div>
          <div class="dk-block _toast_l6cvn_1"><b>已保存</b><span>toast 通知</span></div>
          <div class="dk-block _tooltip_38b9q_1"><b>提示</b><span>tooltip 提示</span></div>
        </div>
      </div>
      <div class="darkc" id="codecheck">
        <h4>代码块文字可读性 banner 深字 代码区白字</h4>
        <div class="cb">
          <div class="cb-banner"><span class="cb-info">python</span><span>复制代码</span></div>
          <pre><code>print("Preview ready")</code></pre>
        </div>
      </div>
      <div class="tabc" id="tabcheck">
        <h4>对话 tab 验证 不应出现 L 形绿框或左侧绿条</h4>
        <div class="tc-strip" role="tablist">
          <div class="tc-tab _tab_6nhg2_1" role="tab" aria-selected="false">文件</div>
          <div class="tc-tab _tabActive_6nhg2_1" role="tab" aria-selected="true">对话</div>
          <div class="tc-tab _tab_6nhg2_1 simfocus" role="tab" aria-selected="false">终端</div>
        </div>
        <div class="tc-note">中间「对话」为选中态 右侧「终端」模拟原生内缩焦点环 两者都应是完整轮廓 无残缺 L 形</div>
      </div>
      <div class="darkc" id="panelcheck">
        <h4>快捷面板控件示例</h4>
        <div id="dsh-ore-ui-panel">
          <div class="ore-hd"><span>ORE UI</span><button type="button" class="ore-x" data-jump="conversation" aria-label="返回对话">x</button></div>
          <label class="ore-row"><span>启用</span><input type="checkbox" class="ore-chk" checked></label>
          <div class="ore-row"><span>主题</span><div class="ore-seg"><button type="button" data-theme="auto" data-on="on">跟随</button><button type="button" data-theme="dark" data-on="off">暗色</button><button type="button" data-theme="light" data-on="off">浅色</button></div></div>
          <div class="ore-row"><span>难度</span><div class="ore-seg" id="difficulty"><button type="button" data-on="off">和平</button><button type="button" data-on="off">简单</button><button type="button" data-on="on">一般</button><button type="button" data-on="off">困难</button></div></div>
          <div class="ore-row"><span>圆角</span><input type="range" min="0" max="8" value="2"><span class="ore-num">2</span></div>
          <button type="button" class="ore-btn">恢复默认</button>
          <div class="ore-note">这里只切换预览，刷新页面即可重置。</div>
        </div>
      </div>
      <div class="cc" id="composercheck">
        <h4>底部输入区验证 方角硬描边 灰加号 绿发送 扁平下拉</h4>
        <div class="cc-root">
          <div class="CHtLlW_card" data-composer-card="true">
            <div class="CHtLlW_grow"><div class="CHtLlW_input" data-lexical-editor="true"></div><div class="CHtLlW_placeholder">发消息或创建任务, / 调用指令, @ 文件或对话</div></div>
            <div class="CHtLlW_row">
              <div class="CHtLlW_tools">
                <button type="button" class="CHtLlW_add" aria-label="添加文件或调用指令" aria-haspopup="listbox">+</button>
                <div class="CHtLlW_modes"><button type="button" class="ciNVKW_trigger" aria-haspopup="menu">工作区内修改 ⌄</button></div>
              </div>
              <div class="CHtLlW_trailing">
                <button type="button" class="MMNJpq_trigger" aria-haspopup="menu">v4.1-Flash-1017 ⌄</button>
                <button type="button" class="CHtLlW_primary" aria-label="发送">↑</button>
                <button type="button" class="CHtLlW_primary" aria-label="发送禁用态" disabled>↑</button>
              </div>
            </div>
          </div>
        </div>
        <div class="cc-note">卡片是 2px 圆角 + 黑硬描边 + 内斜面；加号灰方块；发送绿方块与灰禁用方块；两个下拉灰方块描边；占位文字仍为浅灰</div>
      </div>
      <div class="sc" id="sidebarcheck">
        <h4>侧栏验证 新会话白字可读 导航绿条 行像素圆角</h4>
        <div class="sc-side GgXflG_root">
          <div class="sc-brand">${identity}</div>
          <button type="button" class="GgXflG_newSession">${glyph('newChat')} <span>新会话</span></button>
          <div>
            <button type="button" class="GgXflG_panelRow GgXflG_panelActive" aria-current="page">${glyph('plugin')} 插件</button>
            <button type="button" class="GgXflG_panelRow">${glyph('clock')} 自动化任务</button>
            <button type="button" class="GgXflG_panelRow">${glyph('apps')} 更多</button>
          </div>
          <div class="sc-label">工作区</div>
          <div class="Xp9Tqq_projectRow" role="treeitem">${glyph('folder')} 示例项目 B</div>
          <div class="Xp9Tqq_sessionRow Xp9Tqq_selected" role="treeitem" aria-selected="true">界面样式调整的会话...</div>
          <div class="Xp9Tqq_sessionRow" role="treeitem">组件状态梳理会话</div>
          <div class="Xp9Tqq_projectRow" role="treeitem">${glyph('folder')} 示例项目 A</div>
          <div class="sc-foot GgXflG_footArea"><button type="button" class="GgXflG_panelRow">${glyph('more')} 更多</button></div>
        </div>
        <div class="sc-note">当前会话有左侧标记，导航按钮采用深色斜面。</div>
      </div>
      <div class="lc" id="layoutcheck">
        <h4>宽泛选择器回归 整块面板容器不应出现顶部高光横线</h4>
        <div class="lc-stack">
          <div class="_surface_6nhg2_125">_surface_ 全尺寸面板容器 顶边不应有 2px 高光</div>
          <div class="_pane_6nhg2_130">_pane_ 全尺寸面板容器 不应出现圆角与描边</div>
        </div>
        <div class="lc-note">这两块用真实 dockkit 布局类名承载，插件不应给它们加斜面、描边或圆角；一旦命中就会在顶上出现一条贯穿的灰线</div>
      </div>
      <section id="iconcheck">
        <header>${identity}<b>ORE UI　/　${Object.keys(icons).length} 枚像素图标</b></header>
        <div class="shelf">${Object.keys(icons).map(name => '<span>' + glyph(name, 32) + '</span>').join('')}</div>
      </section>
      <div class="bc" id="brandcheck">
        <h4>HARNESS 徽标与滚动条验证 暗色下徽标白字清晰 滚动条方块灰阶</h4>
        <div class="bc-row">
          <div class="bc-brand">
            <svg width="156" height="24" viewBox="26 0 156 24" fill="none" aria-hidden="true">
              <text x="26" y="17" font-size="16" font-weight="600" fill="currentColor">deepseek</text>
              <rect x="129.348" y="5.5" width="52" height="14" rx="2" fill="currentColor"></rect>
              <g clip-path="url(#dsh-wordmark-badge-clip)">
                <path d="M133 9h2v7h-2z M137 9h2v7h-2z M141 9h2v7h-2z M145 9h2v7h-2z M149 9h2v7h-2z M153 9h2v7h-2z M157 9h2v7h-2z M161 9h2v7h-2z M165 9h2v7h-2z M169 9h2v7h-2z M173 9h2v7h-2z" fill="var(--dsw-alias-label-primary-inverted)"></path>
              </g>
              <defs><clipPath id="dsh-wordmark-badge-clip"><rect width="46" height="14" fill="white" transform="translate(132.348 5.5)"></rect></clipPath></defs>
            </svg>
          </div>
          <div class="bc-box"><i></i>可滚动内容</div>
        </div>
        <div class="bc-note">徽标采用绿底白色像素字；右侧容器滚动条应是 5px 灰阶方块，无描边无高光</div>
      </div>
      <div class="compc" id="componentcheck">
        <h4>控件状态</h4>
        <div class="demo-tools demo-actions demo-block">
          <button class="demo-button _button_1rv3m_2 _primary_1rv3m_36">确认</button>
          <button class="demo-button _button_1rv3m_2 _outline_1rv3m_54">取消</button>
          <button class="demo-button ksE2Aa_dangerButton">卸载</button>
          <button class="demo-button _button_1rv3m_2 _primary_1rv3m_36" disabled>已禁用</button>
        </div>
        <div class="cm-panel">
          <div class="cm-grid">
            <div class="cm-cell"></div>
            <div class="cm-head">Normal</div>
            <div class="cm-head">Hovered</div>
            <div class="cm-head">Focused</div>
            <div class="cm-head">Pressed</div>
            <div class="cm-head">Disabled</div>
            <div class="cm-rowlabel">On</div>
            <div class="cm-cell"><input type="checkbox" checked></div>
            <div class="cm-cell"><input type="checkbox" checked class="sim-hover"></div>
            <div class="cm-cell"><input type="checkbox" checked class="sim-focus"></div>
            <div class="cm-cell"><input type="checkbox" checked class="sim-press"></div>
            <div class="cm-cell"><input type="checkbox" checked disabled></div>
            <div class="cm-rowlabel">Off</div>
            <div class="cm-cell"><input type="checkbox"></div>
            <div class="cm-cell"><input type="checkbox" class="sim-hover"></div>
            <div class="cm-cell"><input type="checkbox" class="sim-focus"></div>
            <div class="cm-cell"><input type="checkbox" class="sim-press"></div>
            <div class="cm-cell"><input type="checkbox" disabled></div>
          </div>
        </div>
        <div class="cm-dash">
          <div class="cm-widget">
            <label><div class="cm-label">任务频率</div>
            <select><option>每天</option><option>每周</option><option>每月</option></select></label>
            <label><div class="cm-label">开始时间</div>
            <input type="range" id="hour" min="0" max="23" value="12" style="--ore-range:52%"></label>
            <div class="cm-label" id="hour-value">12:00</div>
          </div>
          <div class="cm-widget cm-states">
            <div class="cm-label">滑块状态</div>
            <div class="cm-sliders">
              <div class="cm-srow"><span>Normal</span><input type="range" min="0" max="10" value="3" style="--ore-range:30%"></div>
              <div class="cm-srow"><span>Hovered</span><input type="range" min="0" max="10" value="3" style="--ore-range:30%" class="sim-hover-range"></div>
              <div class="cm-srow"><span>Focused</span><input type="range" min="0" max="10" value="3" style="--ore-range:30%" class="sim-focus-range"></div>
              <div class="cm-srow"><span>Pressed</span><input type="range" min="0" max="10" value="3" style="--ore-range:30%" class="sim-press-range"></div>
              <div class="cm-srow"><span>Disabled</span><input type="range" min="0" max="10" value="3" style="--ore-range:30%" disabled></div>
            </div>
          </div>
          <div class="cm-scroll">滚动查看<i></i>列表末尾</div>
        </div>
        <div class="cm-note">从左到右依次为默认、悬停、键盘焦点、按下和禁用。可拖动时间滑块或按 Tab 检查焦点。</div>
      </div>

      <div class="compc" id="subpagecheck">
        <h4>设置与插件</h4>
        <div class="sp-row">
          <div class="sp-vn Vn-AbG_panel">
            <div class="sp-head Vn-AbG_header">
              <span>设置</span>
              <div class="Vn-AbG_actions"><button type="button" data-jump="panelcheck">主题设置</button><button type="button" class="Vn-AbG_close" data-jump="conversation" aria-label="返回对话">x</button></div>
            </div>
            <div class="sp-body">
              <div class="sp-nav Vn-AbG_nav"><div class="sp-navlist Vn-AbG_navList">
                <button type="button" class="Vn-AbG_navCell Vn-AbG_active">通用设置</button>
                <button type="button" class="Vn-AbG_navCell">模型</button>
                <button type="button" class="Vn-AbG_navCell">内置插件</button>
              </div></div>
              <div class="sp-opt Vn-AbG_options">
                <div class="v-LRYa_row"><div><div class="v-LRYa_title">显示代码工作视图</div><div class="v-LRYa_description">开启后显示轨迹与本轮代码差异</div></div><div class="Vn-AbG_triggerRow"><button type="button" class="Vn-AbG_trigger"><span class="Vn-AbG_triggerLabel">标准</span></button><button type="button" class="sw _switch_1ik0f_5" role="switch" aria-label="显示代码工作视图" aria-checked="true"><span class="sw-thumb _thumb_1ik0f_33"></span></button></div></div>
                <div class="v-LRYa_row"><div><div class="v-LRYa_title">上传会话日志</div></div><div class="Vn-AbG_triggerRow"><button type="button" class="sw _switch_1ik0f_5" role="switch" aria-label="上传会话日志" aria-checked="false"><span class="sw-thumb _thumb_1ik0f_33"></span></button></div></div>
              </div>
            </div>
          </div>
          <div class="sp-ks ksE2Aa_page">
            <div class="ksE2Aa_pageTabs"><div class="_tabs_1p79o_1" style="position:relative;display:inline-grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:2px;padding:4px;border-radius:var(--dsw-radius-lg);background:var(--dsw-alias-bg-module-platform)"><span class="_indicator_1p79o_9" style="position:absolute;inset:4px auto 4px 4px;width:60px;border:.5px solid #d0d1d4;border-radius:8px;background:#48494a"></span><button type="button" class="_tab_1p79o_1" aria-selected="true" style="position:relative;justify-content:center;height:34px;padding:0 12px;border:0;background:transparent">已安装</button><button type="button" class="_tab_1p79o_1" aria-selected="false" style="position:relative;justify-content:center;height:34px;padding:0 12px;border:0;background:transparent">插件市场</button></div></div>
            <div class="ksE2Aa_cards">
              <div class="ksE2Aa_card"><div class="ksE2Aa_cardHead">
                <span class="ksE2Aa_rowIcon">${glyph('globe', 24)}</span>
                <div class="ksE2Aa_rowMain"><div class="ksE2Aa_rowId">远程控制</div><div class="ksE2Aa_cardDesc">通过 Agents Anywhere 从手机控制设备</div></div>
                <span class="ksE2Aa_statusTag">已启用</span>
              </div></div>
              <div class="ksE2Aa_card"><div class="ksE2Aa_cardHead">
                <span class="ksE2Aa_rowIcon">${glyph('monitor', 24)}</span>
                <div class="ksE2Aa_rowMain"><div class="ksE2Aa_rowId">Computer Use</div><div class="ksE2Aa_cardDesc">让 AI 查看屏幕、操作鼠标和键盘</div></div>
                <span class="ksE2Aa_statusTag">未启用</span>
              </div></div>
            </div>
            <div class="rUtOgW_card"><div class="ksE2Aa_rowMain"><div class="ksE2Aa_rowId">dsh-market</div><div class="ksE2Aa_cardDesc">社区热门的插件市场</div></div><button type="button" class="rUtOgW_marketButton">启用</button></div>
          </div>
        </div>
        <div class="cm-note">试试切换设置开关或插件页签，检查明暗模式下的标题、说明和状态标签。</div>
      </div>

      <div class="compc" id="headerviewcheck">
        <h4>会话页签与滚动按钮</h4>
        <div class="hv-row">
          <div class="hv-head _8YkAhG_header">
            <div class="_8YkAhG_headerLeading">会话标题示例文本</div>
            <div class="_8YkAhG_tabs">
              <div class="_8YkAhG_viewTabs">
                <button type="button" class="_8YkAhG_tab _8YkAhG_tabActive"><span class="_8YkAhG_tabLabel">对话</span></button>
                <button type="button" class="_8YkAhG_tab"><span class="_8YkAhG_tabLabel">轨迹</span></button>
                <button type="button" class="_8YkAhG_tab"><span class="_8YkAhG_tabLabel">上下文</span></button>
              </div>
              <button type="button" class="_8YkAhG_viewsMore">…</button>
            </div>
          </div>
          <button type="button" class="_2XswEq_toBottom" aria-label="滚动到底部">${glyph('down')}</button>
        </div>
        <div class="cm-note">当前页签使用强调色，右侧为滚动到底部按钮。</div>
      </div>
    </div>
    <form class="composer" data-composer-card data-slot="conversation.composer">
      <textarea class="demo-input CHtLlW_input" aria-label="预览消息" placeholder="输入一条预览消息…" maxlength="500"></textarea>
      <div class="composer-bar" data-slot="conversation.composer.bar">
        <div class="demo-tools">
          <button type="button" class="CHtLlW_add" aria-label="查看附件预览" data-jump="files">${glyph('plus')}</button>
          <button type="button" class="MMNJpq_trigger" aria-haspopup="listbox" aria-controls="model-picker" aria-expanded="false"><span>DeepSeek</span>${glyph('down')}</button>
          <button type="button" class="ciNVKW_trigger" data-jump="approval">${glyph('shield')}权限</button>
        </div>
        <div data-slot="input.send"><button class="send" type="submit">${glyph('send')}发送</button></div>
      </div>
      <div class="MMNJpq_menu demo-menu" id="model-picker" role="listbox" aria-label="预览模型" hidden>
        <button class="MMNJpq_option demo-line" role="option" type="button" aria-selected="true">${glyph('agent')}DeepSeek</button>
        <button class="MMNJpq_option demo-line" role="option" type="button" aria-selected="false">${glyph('think')}深度思考</button>
      </div>
    </form>
  </main>
</div>
<script>
const palettes = ${payload};
const get = id => document.getElementById(id);
const style = get('ore-css');
const root = document.documentElement;
const enabled = get('c-enabled'), theme = get('c-theme'), systemDark = get('c-system');
const accent = get('c-accent'), intensity = get('c-intensity'), motion = get('c-motion');
const params = new URLSearchParams(location.search);
systemDark.checked = params.get('dark') === '1';
motion.checked = params.get('motion') !== 'off';
enabled.checked = params.get('off') !== '1';
for (const select of [theme, accent, intensity]) {
  const value = params.get(select.id.slice(2));
  if (Array.from(select.options).some(option => option.value === value)) select.value = value;
}
function render() {
  const css = palettes[accent.value];
  if (style.textContent !== css) style.textContent = css;
  root.dataset.oreUi = enabled.checked ? 'on' : 'off';
  root.dataset.oreTheme = theme.value;
  root.dataset.oreAccent = accent.value;
  root.dataset.oreIntensity = intensity.value;
  root.dataset.oreMotion = motion.checked ? 'on' : 'off';
  document.querySelector('#panelcheck .ore-chk').checked = enabled.checked;
  document.querySelectorAll('#panelcheck [data-theme]').forEach(button => {
    button.dataset.on = button.dataset.theme === theme.value ? 'on' : 'off';
  });
  document.body.toggleAttribute('data-ds-dark-theme', theme.value === 'dark' || (theme.value === 'auto' && systemDark.checked));
}
document.querySelector('.controls').addEventListener('change', render);
render();

function jump(id) {
  if (id === 'approval' && get('approval').hidden) id = 'decision-result';
  const section = get(id);
  if (!section) return;
  section.scrollIntoView({block:'start'});
  document.querySelectorAll('.header [data-jump]').forEach(button => {
    button.classList.toggle('_8YkAhG_tabActive', button.classList.contains('_8YkAhG_tab') && button.dataset.jump === id);
  });
  document.querySelectorAll('.sidebar .Xp9Tqq_sessionRow').forEach(button => {
    button.classList.toggle('Xp9Tqq_selected', button.dataset.jump === id);
  });
}
document.querySelectorAll('[data-jump]').forEach(el => el.onclick = () => jump(el.dataset.jump));
const disclosure = document.querySelector('[aria-controls="changed"]');
disclosure.onclick = () => {
  get('changed').hidden = !get('changed').hidden;
  disclosure.setAttribute('aria-expanded', String(!get('changed').hidden));
};
document.querySelectorAll('[data-decision]').forEach(button => button.onclick = () => {
  get('approval').hidden = true;
  get('decision-result').hidden = false;
  get('decision-result').querySelector('span').textContent = button.dataset.decision === 'allow' ? '已允许本次模拟操作' : '已拒绝本次模拟操作';
});
get('again').onclick = () => {
  get('approval').hidden = false;
  get('decision-result').hidden = true;
};
for (const [key, name] of [['file','AQtoKW_rowSelected'],['trace','fOd4YG_detailTabActive']]) {
  const buttons = document.querySelectorAll('[data-' + key + ']');
  buttons.forEach(button => button.onclick = () => buttons.forEach(other => {
    other.classList.toggle(name, other === button);
    get(other.dataset[key]).hidden = other !== button;
  }));
}
document.querySelectorAll('.hL3a9q_option').forEach(button => button.onclick = () => {
  document.querySelectorAll('.hL3a9q_option').forEach(other => {
    other.classList.toggle('hL3a9q_optionSelected', other === button);
    other.setAttribute('aria-pressed', String(other === button));
  });
});
document.querySelectorAll('.sw').forEach(button => button.onclick = () => {
  button.setAttribute('aria-checked', String(button.getAttribute('aria-checked') !== 'true'));
});
document.querySelectorAll('.ore-seg,._tabs_1p79o_1,.sp-navlist').forEach(group => {
  const buttons = group.querySelectorAll('button');
  buttons.forEach(button => button.onclick = () => {
    buttons.forEach(other => {
      if (other.hasAttribute('data-on')) other.dataset.on = other === button ? 'on' : 'off';
      else if (other.classList.contains('Vn-AbG_navCell')) other.classList.toggle('Vn-AbG_active', other === button);
      else other.setAttribute('aria-selected', String(other === button));
    });
    if (button.dataset.theme) { theme.value = button.dataset.theme; render() }
  });
});
document.querySelector('#panelcheck .ore-chk').onchange = event => { enabled.checked = event.target.checked; render() };
document.querySelector('#panelcheck .ore-btn').onclick = () => {
  enabled.checked = motion.checked = true;
  systemDark.checked = false;
  theme.value = 'auto'; intensity.value = 'standard'; accent.value = 'green';
  document.querySelector('#panelcheck input[type="range"]').value = '2';
  document.querySelector('#panelcheck input[type="range"]').oninput();
  document.querySelector('#difficulty button:nth-child(3)').click();
  render();
};
document.querySelectorAll('input[type="range"]').forEach(input => {
  input.oninput = () => {
    const min = Number(input.min || 0), max = Number(input.max || 100);
    input.style.setProperty('--ore-range', 100 * (Number(input.value) - min) / (max - min) + '%');
    const num = input.parentElement.querySelector('.ore-num');
    if (num) num.textContent = input.value;
    if (input.id === 'hour') get('hour-value').textContent = input.value.padStart(2, '0') + ':00';
    if (input.closest('#panelcheck')) get('dsh-ore-ui-panel').style.setProperty('--ore-radius',input.value + 'px');
  };
  input.oninput();
});
const menu = get('model-picker'), trigger = document.querySelector('[aria-controls="model-picker"]');
const options = Array.from(menu.querySelectorAll('button'));
function showMenu(open) {
  menu.hidden = !open;
  trigger.setAttribute('aria-expanded', String(open));
  if (open) menu.querySelector('[aria-selected="true"]').focus();
}
trigger.onclick = () => showMenu(menu.hidden);
options.forEach(button => button.onclick = () => {
  options.forEach(other => other.setAttribute('aria-selected', String(other === button)));
  trigger.querySelector('span').textContent = button.textContent;
  showMenu(false);
  trigger.focus();
});
menu.onkeydown = event => {
  if (event.key === 'Escape') { showMenu(false); trigger.focus() }
  if (['ArrowUp','ArrowDown'].includes(event.key)) {
    event.preventDefault();
    const step = event.key === 'ArrowDown' ? 1 : -1;
    options[(options.indexOf(event.target) + options.length + step) % options.length].focus();
  }
};
document.addEventListener('pointerdown', event => {
  if (!menu.hidden && !menu.contains(event.target) && !trigger.contains(event.target)) showMenu(false);
});
const input = document.querySelector('.demo-input');
document.querySelector('.composer').onsubmit = event => {
  event.preventDefault();
  if (!input.value.trim()) return input.focus();
  const row = document.createElement('div');
  row.className = 'msg user';
  const bubble = document.createElement('div');
  bubble.className = 'bubble b-_WQa_bubble';
  bubble.textContent = input.value.trim();
  row.appendChild(bubble);
  get('preview-messages').appendChild(row);
  input.value = '';
  row.scrollIntoView({block:'nearest'});
};
</script>
</body>
</html>
`

const out = join(root, 'docs', 'preview.html')
writeFileSync(out, html.replaceAll('/api/dsh-ore-ui/assets/', '../assets/'), 'utf8')
console.log('wrote', out, html.length, 'bytes')

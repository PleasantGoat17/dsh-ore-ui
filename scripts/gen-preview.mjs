import { writeFileSync, readFileSync } from 'node:fs'
import { join, dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { icons, columns, rows, position } from '../lib/icons.js'
import { buildCss } from '../lib/theme.js'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const variants = {}
for (const accent of ['green', 'blue', 'amber']) {
  for (const theme of ['auto', 'dark', 'light']) {
    for (const intensity of ['subtle', 'standard', 'full']) {
      variants[`${accent}|${theme}|${intensity}`] = buildCss({ accent, theme, intensity })
    }
  }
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
<title>dsh-ore-ui 预览</title>
<style id="ore-css">${variants['green|auto|standard']}</style>
<style>
:root{font-family:"Segoe UI","Microsoft YaHei",sans-serif;--dsw-alias-bg-base:#fff;--dsw-alias-bg-layer-1:#f9fafb;--dsw-alias-bg-layer-2:#fff;--dsw-alias-bg-layer-3:#fff;--dsw-alias-label-primary:#0f1115;--dsw-alias-label-secondary:#61666b;--dsw-alias-label-tertiary:#81858c;--dsw-alias-border-l2:#0000001a;--dsw-alias-border-l4:#00000029;--dsw-alias-brand-primary:#4176e6;--dsw-alias-state-business-primary:#4176e6;--dsw-alias-markdown-code-block:#f1f3f5;--dsw-alias-markdown-code-block-banner:#ebeef2;--dsw-alias-button-primary-fill:#4176e6;--dsw-alias-label-primary-foreground:#fff;--dsw-alias-toast-bg:#2c2c2e;--dsw-alias-toast-label:#fff;--dsw-specific-bubble:#edf3fe;--dsw-radius-sm:8px;--dsw-radius-md:12px;--dsw-radius-lg:16px;--dsw-elevation-prominent:0 4px 16px #0000001a}
*{box-sizing:border-box}
html,body{height:100%;margin:0}
body{background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);font-size:14px;line-height:1.6}
.app{display:flex;height:100vh;padding-top:38px}
.sidebar{width:236px;flex:none;display:flex;flex-direction:column;background:var(--dsw-alias-bg-layer-1);border-right:1px solid var(--dsw-alias-border-l2);padding:14px 10px}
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
.chat{flex:1;overflow:auto;padding:24px 8vw 40px;max-width:900px;width:100%;margin:0 auto}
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
.composer{margin:0 8vw 20px;max-width:900px;width:calc(100% - 16vw);padding:12px;border-radius:var(--dsw-radius-lg);background:var(--dsw-alias-bg-layer-2);box-shadow:var(--dsw-elevation-prominent,0 2px 12px #00000014)}
.composer .fake-input{padding:8px 10px;color:var(--dsw-alias-label-tertiary);font-size:13px}
.composer-bar{display:flex;align-items:center;justify-content:space-between;padding-top:8px}
.chip{display:inline-block;padding:3px 9px;margin-right:6px;border-radius:var(--dsw-radius-sm);background:var(--dsw-alias-bg-layer-3);font-size:11px;color:var(--dsw-alias-label-secondary)}
.send{padding:6px 16px;border:0;border-radius:var(--dsw-radius-sm);background:var(--dsw-alias-button-primary-fill);color:var(--dsw-alias-label-primary-foreground);font-weight:600;cursor:default}
.controls{position:fixed;top:0;left:0;right:0;height:38px;z-index:50;display:flex;align-items:center;gap:14px;padding:0 14px;background:#1e1e1f;color:#e8eaed;font:12px/1 "Segoe UI","Microsoft YaHei",sans-serif;box-shadow:0 2px 0 #000}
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
#panelcheck #dsh-ore-ui-panel{position:static;width:272px;margin:8px 0}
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
.cm-panel{display:inline-block;background:#2e2e2e;border:2px solid #1e1e1f;border-radius:2px;padding:14px 18px}
.cm-grid{display:grid;grid-template-columns:52px repeat(5,88px);gap:10px 6px;align-items:center}
.cm-head{color:#fff;font-size:12px;font-weight:600;text-align:center}
.cm-rowlabel{color:#fff;font-size:12px;font-weight:600}
.cm-cell{display:flex;justify-content:center;align-items:center;height:26px}
.cm-cell input[type="checkbox"]{margin:0}
/* 仅预览：模拟瞬时状态，取值与插件 :hover/:focus-visible/:active 一致 */
.compc .sim-hover{filter:brightness(1.12)}
.compc .sim-focus{outline:2px solid #ffffff;outline-offset:2px}
.compc .sim-press{filter:brightness(.8)}
.cm-dash{display:flex;flex-wrap:wrap;gap:16px;align-items:flex-start;margin-top:12px}
.cm-widget{width:250px;background:#3a3a3a;border:2px solid #1e1e1f;box-shadow:inset 0 0 0 2px #6d6d6e;border-radius:2px;padding:12px}
.cm-label{background:#4a4a4a;color:#e8eaed;font-size:11px;padding:4px 8px;margin:0 0 8px}
.cm-widget select,.cm-widget input[type="range"]{width:100%;margin-bottom:10px}
.cm-scroll{width:210px;height:150px;overflow-y:auto;overflow-x:hidden;background:#242425;border:2px solid #1e1e1f;padding:8px;color:#e8eaed;font-size:11px}
.cm-scroll i{display:block;height:420px;background:repeating-linear-gradient(#ffffff14 0 1px,transparent 1px 18px)}
.cm-note{margin-top:8px;font-size:11px;color:var(--dsw-alias-label-tertiary)}
/* 二级页面验证区 用真实类名承载结构 让插件规则能命中 */
.sp-row{display:flex;gap:16px;align-items:flex-start;flex-wrap:wrap}
.hv-row{display:flex;gap:24px;align-items:flex-start;flex-wrap:wrap}
.hv-head{width:420px;background:#f4f6f9;color:#1e1e1f;padding:8px 10px 0;font-size:12px}
._8YkAhG_headerLeading{margin-bottom:6px}
._2XswEq_toBottom{display:inline-flex;align-items:center;justify-content:center;cursor:pointer;font:inherit}
.sp-vn{width:420px;background:#242425;border:2px solid #1e1e1f;display:flex;flex-direction:column;overflow:hidden}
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
.sp-ks{width:420px;background:#1a1a1a;border:2px solid #1e1e1f;padding:10px;display:flex;flex-direction:column;gap:10px}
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
  <span class="spacer"></span>
  <span>预览页，非 DSH 实际界面</span>
</div>
<div class="app">
  <aside class="sidebar" data-slot="sidebar">
    <div class="brand">${identity}</div>
    <div class="side-label" data-slot="sidebar.workspaces">工作区</div>
    <div class="side-item active" data-slot="sidebar.workspaces">${glyph('open')}demo-workspace</div>
    <div class="side-item">${glyph('folder')}示例项目 A</div>
    <div class="side-item">${glyph('folder')}示例项目 B</div>
    <div class="side-label">会话</div>
    <div class="side-item">${glyph('chat')}界面样式调整</div>
    <div class="side-item active">${glyph('chat')}Ore UI 风格讨论</div>
    <div class="side-item">${glyph('chat')}组件状态梳理</div>
    <div class="side-footer" data-slot="sidebar.footer.action"><div class="side-item">${glyph('settings')}设置</div><div class="side-item">${glyph('plugin')}插件</div></div>
  </aside>
  <main class="main">
    <div class="header" data-slot="conversation.session.header"><b>Ore UI 界面增强</b><div class="acts"><span>${glyph('agent')}模型</span><span>${glyph('share')}分享</span><span>${glyph('more')}更多</span></div></div>
    <div class="chat">
      <div class="msg user" data-slot="conversation.chat.node"><div class="bubble" data-slot="conversation.chat.user.content"><p>参考这个 Java 版 UI 美化包，把 Harness 的界面也换成这种形式。</p></div></div>
      <div class="msg assistant" data-slot="conversation.chat.node"><div class="bubble" data-slot="markdown"><p>已提炼 Ore UI 的设计语言：中性灰阶、双层硬描边、像素小圆角、绿色强调。</p>
      <pre><code>body {
  --dsw-alias-bg-base: var(--ore-bg-base);
  --dsw-alias-brand-primary: var(--ore-accent);
}</code></pre>
      <p>关键映射如下，<code>--dsw-alias-*</code> 是 DSH 官方设计 token。</p>
      <table><tr><th>Ore UI 纹理</th><th>色值</th><th>用途</th></tr><tr><td>button.png</td><td>#48494a</td><td>按钮底</td></tr><tr><td>button_disabled</td><td>#d0d1d4</td><td>禁用态</td></tr><tr><td>inventory 高光边</td><td>#ffffff</td><td>内描边</td></tr></table>
      <blockquote>扁平、无渐变阴影，靠外深内浅两层描边建立层次。</blockquote></div></div>
      <div class="msg user" data-slot="conversation.chat.node"><div class="bubble" data-slot="conversation.chat.user.content"><p>关掉开关能对比原生界面吗？</p></div></div>
      <div class="msg assistant" data-slot="conversation.chat.node"><div class="bubble" data-slot="markdown"><p>能。顶部「启用」取消勾选即恢复 DSH 原生浅色蓝调样式；插件内 <code>enabled</code> 也是同一个总开关。</p></div></div>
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
          <pre><code>print("attack_animation -&gt; first_person")</code></pre>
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
        <h4>快捷面板表单皮肤验证 中文文案 浅灰底硬描边无衬线字体</h4>
        <div id="dsh-ore-ui-panel">
          <div class="ore-hd"><span>ORE UI</span><button type="button" class="ore-x">x</button></div>
          <div class="ore-row"><span>启用</span><input type="checkbox" class="ore-chk" checked></div>
          <div class="ore-row"><span>主题</span><div class="ore-seg"><button type="button" data-on="on">跟随</button><button type="button" data-on="off">暗色</button><button type="button" data-on="off">浅色</button></div></div>
          <div class="ore-row"><span>难度</span><div class="ore-seg"><button type="button" data-on="off">和平</button><button type="button" data-on="off">简单</button><button type="button" data-on="on">一般</button><button type="button" data-on="off">困难</button></div></div>
          <div class="ore-row"><span>圆角</span><input type="range" min="0" max="8" value="2"><span class="ore-num">2</span></div>
          <button type="button" class="ore-btn">恢复默认</button>
          <div class="ore-note">改动自动保存；关掉快捷面板后仍可在本页重新开启。</div>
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
        <div class="sc-note">「新会话」应是深灰底白字清晰可读；「插件」选中项灰底加绿左条；分组与会话行 2px 圆角；底部分区有硬分隔线</div>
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
        <h4>Ore UI 组件状态矩阵 On 绿底白虚线勾 / Off 实心灰方块 / Focused 白外框 / Pressed 压暗 / Disabled 浅灰灰勾</h4>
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
            <div class="cm-label">Select weather type to apply instantly</div>
            <select><option>Select weather...</option><option>Clear</option><option>Rain</option></select>
            <div class="cm-label">Hour of Day (0-23)</div>
            <input type="range" min="0" max="23" value="12" style="--ore-range:52%">
            <div class="cm-label">Time set to 12:00 via slider</div>
          </div>
          <div class="cm-widget" style="width:330px">
            <div class="cm-label">States demonstration</div>
            <div class="cm-sliders">
              <div class="cm-srow"><span>Normal</span><input type="range" min="0" max="10" value="3" style="--ore-range:30%"></div>
              <div class="cm-srow"><span>Hovered</span><input type="range" min="0" max="10" value="3" style="--ore-range:30%" class="sim-hover-range"></div>
              <div class="cm-srow"><span>Focused</span><input type="range" min="0" max="10" value="3" style="--ore-range:30%" class="sim-focus-range"></div>
              <div class="cm-srow"><span>Pressed</span><input type="range" min="0" max="10" value="3" style="--ore-range:30%" class="sim-press-range"></div>
              <div class="cm-srow"><span>Disabled</span><input type="range" min="0" max="10" value="3" style="--ore-range:30%" disabled></div>
            </div>
          </div>
          <div class="cm-scroll">滚动条：深色轨道 + 浅灰方块 thumb + 黑硬描边<i></i></div>
        </div>
        <div class="cm-note">On 绿底白虚线点状勾；Off 实心灰方块带右下硬投影；Focused 白外框；Pressed 压暗；Disabled 浅灰底灰虚线勾。滑块轨道是 10 格分段方块，绿填充 + 浅灰未填充，Focused 白框只包手柄，Disabled 整条全灰；下拉框浅灰面深字；右侧滚动条是浅灰方块 thumb。面板内「难度」四档与「主题」分段控件的选中项是纯绿填充、未选中浅灰、2px 黑硬边紧贴。</div>
      </div>

      <div class="compc" id="subpagecheck">
        <h4>二级页面 真实类名前缀 Vn-AbG / ksE2Aa / rUtOgW / WbUi7W</h4>
        <div class="sp-row">
          <div class="sp-vn Vn-AbG_panel">
            <div class="sp-head Vn-AbG_header">
              <span>设置</span>
              <div class="Vn-AbG_actions"><button type="button">打开配置文件</button><button type="button" class="Vn-AbG_close">x</button></div>
            </div>
            <div class="sp-body">
              <div class="sp-nav Vn-AbG_nav"><div class="sp-navlist Vn-AbG_navList">
                <button type="button" class="Vn-AbG_navCell Vn-AbG_active">通用设置</button>
                <button type="button" class="Vn-AbG_navCell">模型</button>
                <button type="button" class="Vn-AbG_navCell">内置插件</button>
              </div></div>
              <div class="sp-opt Vn-AbG_options">
                <div class="v-LRYa_row"><div><div class="v-LRYa_title">显示代码工作视图</div><div class="v-LRYa_description">开启后显示轨迹与本轮代码差异</div></div><div class="Vn-AbG_triggerRow"><button type="button" class="Vn-AbG_trigger"><span class="Vn-AbG_triggerLabel">标准</span></button><span class="sw _switch_1ik0f_5" aria-checked="true"><span class="sw-thumb _thumb_1ik0f_33"></span></span></div></div>
                <div class="v-LRYa_row"><div><div class="v-LRYa_title">在使用官方模型 API 时上传 Session Log</div></div><div class="Vn-AbG_triggerRow"><span class="sw _switch_1ik0f_5" aria-checked="false"><span class="sw-thumb _thumb_1ik0f_33"></span></span></div></div>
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
        <div class="cm-note">设置弹窗应是硬描边方角面板、左侧导航选中项带绿色左条、顶部按钮是深灰斜面；插件页两个页签应是分段选择器（容器灰底 + 选中项纯绿白字，不应出现白色药丸指示器双影）；插件图标容器保持 40x40 不涨尺寸，图标在容器里水平垂直都居中。</div>
      </div>

      <div class="compc" id="headerviewcheck">
        <h4>会话 header 页签 _8YkAhG_ / 滚动到底部 _2XswEq_</h4>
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
        <div class="cm-note">页签应是方块胶囊：选中项为纯绿底白字带斜面，未选中为透明底灰字，hover 出灰底；原生那条绿色下划线（_8YkAhG_tabActive::after）必须消失，不能和方块叠成两层。右侧更多按钮同样是方角。滚动到底部按钮应为方角斜面深灰块，不能是原生纯圆形（corner-shape round + border-radius 100px）。</div>
      </div>
    </div>
    <div class="composer" data-slot="conversation.composer">
      <div class="fake-input">输入消息…</div>
      <div class="composer-bar" data-slot="conversation.composer.bar"><div><span class="chip">DeepSeek</span><span class="chip">${glyph('clip')}附件</span></div><div data-slot="input.send"><button class="send">${glyph('send')}发送</button></div></div>
    </div>
  </main>
</div>
<script>
var VARIANTS = ${payload};
var style = document.getElementById('ore-css');
var root = document.documentElement;
var enabled = document.getElementById('c-enabled');
var theme = document.getElementById('c-theme');
var systemDark = document.getElementById('c-system');
var accent = document.getElementById('c-accent');
var intensity = document.getElementById('c-intensity');
var params = new URLSearchParams(location.search);
if (params.get('dark') === '1') systemDark.checked = true;
if (params.get('theme')) theme.value = params.get('theme');
if (params.get('accent')) accent.value = params.get('accent');
if (params.get('intensity')) intensity.value = params.get('intensity');
if (params.get('off') === '1') enabled.checked = false;
function render() {
  var key = accent.value + '|' + theme.value + '|' + intensity.value;
  style.textContent = enabled.checked ? (VARIANTS[key] || '') : '';
  root.setAttribute('data-ore-ui', enabled.checked ? 'on' : 'off');
  root.setAttribute('data-ore-theme', theme.value);
  root.setAttribute('data-ore-accent', accent.value);
  root.setAttribute('data-ore-intensity', intensity.value);
  document.body.toggleAttribute('data-ds-dark-theme', systemDark.checked);
}
[enabled, theme, systemDark, accent, intensity].forEach(function (el) {
  el.addEventListener('change', render);
  el.addEventListener('input', render);
});
render();
</script>
</body>
</html>
`

const out = join(root, 'docs', 'preview.html')
writeFileSync(out, html.replaceAll('/api/dsh-ore-ui/assets/', '../assets/'), 'utf8')
console.log('wrote', out, html.length, 'bytes')

import fs from 'node:fs'
import { spawnSync } from 'node:child_process'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const cssPath = join(root, 'lib/ore-ui.css')
const original = fs.readFileSync(cssPath, 'utf8')

function runCheck() {
  const r = spawnSync('node', ['scripts/selfcheck.mjs'], { cwd: root, encoding: 'utf8' })
  const rows = []
  for (const l of String(r.stdout || '').split('\n')) {
    const m = l.match(/^(PASS|FAIL)\s+(.*)$/)
    if (m) rows.push({ pass: m[1] === 'PASS', text: m[2].trim() })
  }
  return rows
}
/* FAIL 行会在断言名后拼 detail 所以只能按前缀找 */
function find(rows, name) {
  const hit = rows.find(r => r.text === name || r.text.startsWith(name + ' '))
  return hit ? hit.pass : undefined
}

/* 这些片段既是浮层组件类名 也是 dockkit 整块布局容器类名
   命中后者会让右面板整体多出一条 2px 高光顶边 就是用户看到的莫名其妙那条边
   每条用例反向把片段加回选择器 断言必须由 PASS 变 FAIL */
const fragments = ['_surface_', '_pane_', '_paneBody_', '_floatBody_', '_wrap_', '_field_', '_answer_', '_list_']

const cases = fragments.map(f => ({
  name: 'broad selectors exclude layout containers',
  inject: `html[data-ore-ui="on"]:not([data-ore-borders="off"]) :is([class*="${f}"]) { box-shadow: inset 0 2px 0 var(--ore-bevel-hi) !important }\n`,
}))

const before = runCheck()
if (before.length === 0) {
  console.error('selfcheck 没有输出断言 无法反证')
  process.exit(1)
}
let ok = 0
for (const c of cases) {
  fs.writeFileSync(cssPath, original + '\n' + c.inject)
  const after = runCheck()
  fs.writeFileSync(cssPath, original)
  const b = find(before, c.name)
  const a = find(after, c.name)
  const effective = b === true && a === false
  if (effective) ok++
  const frag = (c.inject.match(/class\*="([^"]+)"/) || [])[1]
  console.log(`${effective ? 'OK  ' : 'MISS'} ${frag}  before=${b} after=${a}`)
}
fs.writeFileSync(cssPath, original)
console.log(`\nantifp broadsel ${ok}/${cases.length}`)
if (ok !== cases.length) process.exit(1)

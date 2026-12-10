import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'

const root = process.argv[2] || '.'
const cssPath = path.join(root, 'lib', 'ore-ui.css')
const original = fs.readFileSync(cssPath, 'utf8')

// 每组：删掉真实前缀 -> 对应断言必须由 PASS 变 FAIL，证明断言真的盯着源码
const cases = [
  { name: 'settings dialog targets real prefix', cut: '.Vn-AbG_panel', label: 'Vn-AbG_panel' },
  { name: 'plugin page targets real prefix', cut: '.ksE2Aa_rowIcon', label: 'ksE2Aa_rowIcon' },
  { name: 'plugin market targets real prefix', cut: '.rUtOgW_marketButton', label: 'rUtOgW_marketButton' },
  { name: 'models page targets real prefix', cut: '.WbUi7W_primaryButton', label: 'WbUi7W_primaryButton' },
  { name: 'plugin inventory targets real prefix', cut: '.bLki0W_card', label: 'bLki0W_card' },
  { name: 'segmented tabs use _tabs_ not _control_', cut: '[class*="_tabs_"]', label: '_tabs_ 选择器' },
  { name: 'sub page rules avoid invented tokens', cut: '', label: '注入伪造 token', inject: true },
]

function runCheck() {
  const r = spawnSync('node', ['scripts/selfcheck.mjs'], { cwd: root, encoding: 'utf8' })
  const map = new Map()
  for (const l of String(r.stdout || '').split('\n')) {
    const m = l.match(/^(PASS|FAIL)\s+(.*)$/)
    if (m) map.set(m[2].trim(), m[1] === 'PASS')
  }
  return map
}

const before = runCheck()
let ok = 0
let bad = 0
try {
  for (const c of cases) {
    if (c.inject) {
      // 反向注入一个不存在的 token，断言必须变 FAIL
      fs.writeFileSync(cssPath, original + '\nhtml[data-ore-ui="on"] .__x { border-bottom: 2px solid var(--ore-line) }\n')
      const after = runCheck()
      const b = before.get(c.name)
      const a = after.get(c.name)
      const effective = b === true && a === false
      console.log(`${effective ? 'OK  ' : 'MISS'}  ${c.label}  before=${b} after=${a}`)
      if (effective) ok++
      else bad++
      fs.writeFileSync(cssPath, original)
      continue
    }
    if (!original.includes(c.cut)) {
      console.log(`SKIP  ${c.label}: 源里找不到`)
      bad++
      continue
    }
    // 全删会让 CSS 结构崩 只把该前缀替换成无害的占位
    fs.writeFileSync(cssPath, original.split(c.cut).join('.__gone__x'))
    const after = runCheck()
    const b = before.get(c.name)
    const a = after.get(c.name)
    const effective = c.invert ? (b === true && a === false) : (b === true && a === false)
    console.log(`${effective ? 'OK  ' : 'MISS'}  ${c.label}  before=${b} after=${a}`)
    if (effective) ok++
    else bad++
    fs.writeFileSync(cssPath, original)
  }
} finally {
  fs.writeFileSync(cssPath, original)
}
console.log(`\n有效 ${ok} / 无效 ${bad}`)
process.exitCode = bad ? 1 : 0

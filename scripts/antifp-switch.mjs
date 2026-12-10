import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'

const root = process.argv[2] || '.'
const cssPath = path.join(root, 'lib', 'ore-ui.css')
const original = fs.readFileSync(cssPath, 'utf8')

// 每条用例：从源码里删掉一段独一无二的内容，断言必须由 PASS 变 FAIL
const cases = [
  {
    name: 'switch keeps 36x20 content box',
    cut: 'padding: 0 !important;\n  background: #8c8d90 !important;\n  box-shadow: inset 0 2px 0 #ffffff, inset 0 -2px 0 #58585a !important;',
    replace: 'background: #8c8d90 !important;\n  box-shadow: inset 0 2px 0 #ffffff, inset 0 -2px 0 #58585a !important;',
    label: 'padding 归零',
  },
  {
    name: 'switch thumb travel stays 16px',
    cut: '  transform: translateX(16px) !important;',
    replace: '',
    label: '开启位移',
  },
  {
    name: 'switch keeps 36x20 content box',
    cut: 'box-sizing: border-box !important;\n  display: block !important;\n  width: 16px !important; height: 16px !important;',
    replace: 'display: block !important;\n  width: 16px !important; height: 16px !important;',
    label: 'thumb border-box',
  },
  {
    name: 'switch thumb is absolutely positioned',
    cut: '  position: absolute !important;\n  top: 0 !important; left: 0 !important;',
    replace: '',
    label: 'thumb 绝对定位',
  },
]

function runCheck() {
  const r = spawnSync('node', ['scripts/selfcheck.mjs'], { cwd: root, encoding: 'utf8' })
  const out = String(r.stdout || '')
  const lines = out.split('\n').filter(l => /^(PASS|FAIL)/.test(l))
  const map = new Map()
  for (const l of lines) {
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
    if (!original.includes(c.cut)) {
      console.log(`SKIP  ${c.label}: 找不到要删除的源片段`)
      bad++
      continue
    }
    fs.writeFileSync(cssPath, original.replace(c.cut, c.replace))
    const after = runCheck()
    const b = before.get(c.name)
    const a = after.get(c.name)
    const effective = b === true && a === false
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

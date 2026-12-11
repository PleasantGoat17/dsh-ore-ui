import fs from 'node:fs'
import { spawnSync } from 'node:child_process'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const cssPath = join(root, 'lib/ore-ui.css')
const original = fs.readFileSync(cssPath, 'utf8')

function runCheck() {
  const r = spawnSync('node', ['scripts/selfcheck.mjs'], { cwd: root, encoding: 'utf8' })
  const map = new Map()
  for (const l of String(r.stdout || '').split('\n')) {
    const m = l.match(/^(PASS|FAIL)\s+(.*)$/)
    if (m) map.set(m[2].trim(), m[1] === 'PASS')
  }
  return map
}

/* 每条用例给出要整块删除的规则文本 删掉后断言必须 FAIL
   inject 形式用于"反向加回错误规则"的用例 */
const cases = [
  {
    name: 'scrollbar runtime stays hidden by default',
    inject: 'html[data-ore-ui="on"] { scrollbar-width: auto; scrollbar-color: auto }\n',
  },
  {
    name: 'webkit scrollbar keeps native width',
    remove: 'html[data-ore-ui="on"] ::-webkit-scrollbar { width: 8px !important; height: 8px !important; background: transparent !important }\n',
  },
  {
    name: 'scrollbar track is not painted dark',
    inject: 'html[data-ore-ui="on"] ::-webkit-scrollbar-track { background: var(--ore-deep) !important }\n',
  },
  {
    name: 'scrollbar track uses translucent token',
    remove: 'html[data-ore-ui="on"] ::-webkit-scrollbar-track { margin-block: 2px !important; background: var(--ore-b2) !important }\n',
  },
  {
    name: 'scrollbar thumb uses ore scroll token',
    remove: '  background: var(--ore-scroll) !important; background-clip: padding-box !important;\n',
  },
  {
    name: 'scrollbar thumb keeps ore bevel',
    remove: '  box-shadow: inset 0 1px 0 #ffffff, inset 0 -1px 0 var(--ore-lo) !important;\n',
  },
  {
    name: 'sidebar foot area drops the black border',
    remove: '  border-top: 0;\n',
  },
]

const before = runCheck()
let ok = 0
for (const c of cases) {
  let mutated
  if (c.inject) mutated = original + '\n' + c.inject
  else {
    if (!original.includes(c.remove)) {
      console.log(`MISS ${c.name}  cut string not found`)
      continue
    }
    mutated = original.split(c.remove).join('__REMOVED__\n')
  }
  fs.writeFileSync(cssPath, mutated)
  const after = runCheck()
  fs.writeFileSync(cssPath, original)
  const b = before.get(c.name)
  const a = after.get(c.name)
  const effective = b === true && a === false
  if (effective) ok++
  console.log(`${effective ? 'OK  ' : 'MISS'} ${c.name}  before=${b} after=${a}`)
}
fs.writeFileSync(cssPath, original)
console.log(`\nantifp scrollbar ${ok}/${cases.length}`)
if (ok !== cases.length) process.exit(1)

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

const cases = [
  { name: 'view tab underline is removed', remove: 'html[data-ore-ui="on"] ._8YkAhG_tabActive::after { display: none !important }\n' },
  { name: 'view tab active uses ore accent face', remove: '  background: var(--ore-accent) !important;\n  color: var(--ore-on-dark) !important;\n  box-shadow: inset 0 2px 0 var(--ore-accent-hi), inset 0 -3px 0 var(--ore-accent-bevel-lo) !important;\n' },
  {
    name: 'view tab active has ore bevel',
    remove: 'html[data-ore-ui="on"] ._8YkAhG_tabActive {\n',
    inject: 'html[data-ore-ui="on"] ._8YkAhG_tabActive { color: red }\n',
  },
  {
    name: 'to bottom button drops the pill radius',
    remove: '  corner-shape: square !important;\n',
  },
  {
    name: 'to bottom button is squared',
    remove: 'html[data-ore-ui="on"] ._2XswEq_toBottom {\n',
    inject: 'html[data-ore-ui="on"] ._2XswEq_toBottom { color: red }\n',
  },
  { name: 'view tabs target real prefix', remove: 'html[data-ore-ui="on"] ._8YkAhG_viewTabs { gap: 4px !important; min-height: 26px !important }\n' },
]

const before = runCheck()
let ok = 0
for (const c of cases) {
  let mutated = original
  if (c.remove) {
    if (!original.includes(c.remove)) { console.log(`MISS ${c.name}  cut not found`); continue }
    mutated = mutated.split(c.remove).join('')
  }
  if (c.inject) mutated = mutated + '\n' + c.inject
  fs.writeFileSync(cssPath, mutated)
  const after = runCheck()
  fs.writeFileSync(cssPath, original)
  const b = before.get(c.name), a = after.get(c.name)
  const effective = b === true && a === false
  if (effective) ok++
  console.log(`${effective ? 'OK  ' : 'MISS'} ${c.name}  before=${b} after=${a}`)
}
fs.writeFileSync(cssPath, original)
console.log(`\nantifp header ${ok}/${cases.length}`)
if (ok !== cases.length) process.exit(1)

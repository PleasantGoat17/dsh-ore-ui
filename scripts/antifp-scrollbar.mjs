import fs from 'node:fs'
import { spawnSync } from 'node:child_process'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const cssPath = join(root, 'lib/ore-ui.css')
const themePath = join(root, 'lib', 'theme.js')
const original = fs.readFileSync(cssPath, 'utf8')
const themeOriginal = fs.readFileSync(themePath, 'utf8')

function runCheck() {
  const r = spawnSync('node', ['scripts/selfcheck.mjs'], { cwd: root, encoding: 'utf8' })
  const rows = []
  for (const l of String(r.stdout || '').split('\n')) {
    const m = l.match(/^(PASS|FAIL)\s+(.*)$/)
    if (m) rows.push({ pass: m[1] === 'PASS', text: m[2].trim() })
  }
  return rows
}
/* FAIL 行会在断言名后拼 detail 只能按前缀找 */
function find(rows, name) {
  const hit = rows.find(r => r.text === name || r.text.startsWith(name + ' '))
  return hit ? hit.pass : undefined
}

/* remove 整块删除规则文本 inject 反向加回错误规则
   只有 before===true && after===false 才算反证有效 */
const cases = [
  {
    name: 'scrollbar runtime stays hidden by default',
    inject: 'html[data-ore-ui="on"] { scrollbar-width: auto; scrollbar-color: auto }\n',
  },
  {
    name: 'webkit scrollbar keeps native width',
    remove: 'html[data-ore-ui="on"] ::-webkit-scrollbar { width: 5px !important; height: 5px !important; background: transparent !important }\n',
  },
  {
    name: 'scrollbar track is transparent',
    remove: 'html[data-ore-ui="on"] ::-webkit-scrollbar-track { margin-block: 2px !important; background: transparent !important }\n',
  },
  {
    name: 'scrollbar track is not painted dark',
    inject: 'html[data-ore-ui="on"] ::-webkit-scrollbar-track { background: var(--ore-deep) !important }\n',
  },
  {
    name: 'scrollbar thumb has no colored border',
    inject: 'html[data-ore-ui="on"] ::-webkit-scrollbar-thumb { border: 1px solid var(--ore-border) !important }\n',
  },
  {
    name: 'scrollbar thumb has no border ring',
    remove: '  border: 0 !important; border-radius: 0 !important;\n',
  },
  {
    name: 'scrollbar thumb has no highlight bevel',
    remove: '  box-shadow: none !important;\n',
  },
  {
    name: 'scrollbar thumb is flat neutral grey',
    inject: 'html[data-ore-ui="on"] ::-webkit-scrollbar-thumb { box-shadow: inset 0 1px 0 #ffffff !important }\n',
  },
  {
    name: 'scrollbar thumb uses ore scroll token',
    remove: '  background: var(--ore-scroll) !important; background-clip: padding-box !important;\n',
  },
  {
    name: 'sidebar foot area drops the black border',
    remove: '  border-top: 0;\n',
  },
  {
    name: 'scrollbar thumb readable on dark sidebar',
    themeSwap: { from: "scroll: '#6c7175'", to: "scroll: '#58585a'" },
  },
]

const before = runCheck()
if (before.length === 0) {
  console.error('selfcheck 没有输出断言 无法反证')
  process.exit(1)
}
let ok = 0
for (const c of cases) {
  let mutated
  if (c.themeSwap) {
    /* theme 侧的用例改的是 token 取值 要写 theme.js */
    if (!themeOriginal.includes(c.themeSwap.from)) {
      console.log(`MISS ${c.name}  theme token not found`)
      continue
    }
    fs.writeFileSync(themePath, themeOriginal.split(c.themeSwap.from).join(c.themeSwap.to))
    const after = runCheck()
    fs.writeFileSync(themePath, themeOriginal)
    const b = find(before, c.name)
    const a = find(after, c.name)
    const effective = b === true && a === false
    if (effective) ok++
    console.log(`${effective ? 'OK  ' : 'MISS'} ${c.name}  before=${b} after=${a}`)
    continue
  }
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
  const b = find(before, c.name)
  const a = find(after, c.name)
  const effective = b === true && a === false
  if (effective) ok++
  console.log(`${effective ? 'OK  ' : 'MISS'} ${c.name}  before=${b} after=${a}`)
}
fs.writeFileSync(cssPath, original)
fs.writeFileSync(themePath, themeOriginal)
console.log(`\nantifp scrollbar ${ok}/${cases.length}`)
if (ok !== cases.length) process.exit(1)

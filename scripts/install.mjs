import { readFileSync, writeFileSync, existsSync, mkdirSync, cpSync, rmSync, copyFileSync } from 'node:fs'
import { join, dirname, resolve, basename } from 'node:path'
import { homedir } from 'node:os'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const source = resolve(here, '..')
const profile = process.argv[2] ? resolve(process.argv[2]) : join(homedir(), '.dsh', 'profiles', 'desktop')
const pkgPath = join(profile, 'package.json')
const patchPath = join(profile, 'cordis.patch.yml')
const lockPath = join(profile, 'pnpm-lock.yaml')
const target = join(profile, 'node_modules', 'dsh-ore-ui')

if (!existsSync(pkgPath) || !existsSync(patchPath)) {
  console.error('profile not found:', profile)
  process.exit(1)
}

for (const path of [pkgPath, patchPath, lockPath]) {
  if (!existsSync(path)) continue
  const backup = path + '.bak-ore-ui'
  if (!existsSync(backup)) {
    copyFileSync(path, backup)
    console.log('backup', backup)
  }
}

// 官方 add 会按自己认识的已装包重建 bundles，先记下原有条目
const preBundles = (((JSON.parse(readFileSync(pkgPath, 'utf8')).dsh || {}).profile || {}).bundles) || []

const version = JSON.parse(readFileSync(join(source, 'package.json'), 'utf8')).version
const tgzName = `dsh-ore-ui-${version}.tgz`
const pack = spawnSync('npm', ['pack', '--silent'], {
  cwd: source, encoding: 'utf8', shell: process.platform === 'win32',
})
if (pack.status !== 0) {
  console.error('npm pack failed:', (pack.stderr || '').trim())
  process.exit(1)
}
const tgzSrc = join(source, tgzName)
if (!existsSync(tgzSrc)) {
  console.error('tarball not found:', tgzSrc)
  process.exit(1)
}
copyFileSync(tgzSrc, join(profile, tgzName))
console.log('packed', tgzName)

rmSync(target, { recursive: true, force: true })
mkdirSync(dirname(target), { recursive: true })
cpSync(source, target, {
  recursive: true,
  filter: src => !src.includes('node_modules') && !src.endsWith('.tgz') && !src.includes('.bak-'),
})
console.log('copied', target)

// 走 DSH 自带 pnpm 登记依赖与锁文件，避免手写 manifest 造成 lock 不一致
const appExe = process.env.DSH_DESKTOP_APP_EXECUTABLE ||
  join(process.env.LOCALAPPDATA || join(homedir(), 'AppData', 'Local'), 'Programs', 'DSH NEXT', 'DSH NEXT.exe')
const asar = join(dirname(appExe), 'resources', 'app.asar')
const boot = join(asar, 'lib', 'plugin-cli.js')
const dshHome = resolve(profile, '..', '..')
const profileName = basename(profile)
let cliOk = false
if (existsSync(appExe) && existsSync(asar)) {
  const res = spawnSync(appExe, ['--expose-internals', boot, profileName, 'add', './' + tgzName, '--offline'], {
    cwd: profile, encoding: 'utf8', timeout: 180000,
    env: { ...process.env, ELECTRON_RUN_AS_NODE: '1', DSH_HOME: dshHome },
  })
  cliOk = res.status === 0
  if (cliOk) console.log('pnpm add ok')
  else console.warn('pnpm add failed:', (res.stderr || res.stdout || '').trim().slice(0, 600))
} else {
  console.warn('DSH CLI not found:', appExe)
}

const pkg = JSON.parse(readFileSync(pkgPath, 'utf8'))
if (!cliOk) {
  pkg.dependencies = pkg.dependencies || {}
  pkg.dependencies['dsh-ore-ui'] = 'file:' + join(profile, tgzName).replace(/\\/g, '/')
  console.warn('manual dependency written, trying lockfile-only repair')
}
pkg.dsh = pkg.dsh || {}
pkg.dsh.profile = pkg.dsh.profile || {}
const bundles = pkg.dsh.profile.bundles || []
if (!bundles.includes('dsh-ore-ui')) bundles.push('dsh-ore-ui')
// 只补回依赖仍在的条目，用户主动禁用的包不会被强行加回
const deps = pkg.dependencies || {}
const restored = preBundles.filter(name => name !== 'dsh-ore-ui' && !bundles.includes(name) && !!deps[name])
if (restored.length) {
  bundles.push(...restored)
  console.log('restored bundles', restored.join(', '))
}
pkg.dsh.profile.bundles = bundles
writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + '\n')
console.log('bundles', bundles.join(', '))

// 锁文件没落稳会被 DSH 的 toggle 重建清掉，补写后复核四处
function installState() {
  const current = JSON.parse(readFileSync(pkgPath, 'utf8'))
  const lock = existsSync(lockPath) ? readFileSync(lockPath, 'utf8') : ''
  return {
    dep: !!(current.dependencies && current.dependencies['dsh-ore-ui']),
    bundle: ((current.dsh && current.dsh.profile && current.dsh.profile.bundles) || []).includes('dsh-ore-ui'),
    lock: lock.includes('dsh-ore-ui'),
    dir: existsSync(join(target, 'lib', 'theme.js')),
  }
}
let state = installState()
if (!state.lock && existsSync(appExe) && existsSync(asar)) {
  spawnSync(appExe, ['--expose-internals', boot, profileName, 'install', '--lockfile-only', '--offline'], {
    cwd: profile, encoding: 'utf8', timeout: 180000,
    env: { ...process.env, ELECTRON_RUN_AS_NODE: '1', DSH_HOME: dshHome },
  })
  state = installState()
}

let patch = readFileSync(patchPath, 'utf8')
if (!patch.includes('id: dsh-ore-ui')) {
  if (!patch.endsWith('\n')) patch += '\n'
  patch += '- id: dsh-ore-ui\n  name: dsh-ore-ui\n'
  writeFileSync(patchPath, patch)
  console.log('cordis patch entry added')
}

console.log('install state', JSON.stringify(state))
if (!state.dep || !state.bundle || !state.lock || !state.dir) {
  console.error('INCOMPLETE: dependency, bundle, lockfile or installed dir missing')
  process.exit(1)
}
console.log('done, restart DSH NEXT to apply')

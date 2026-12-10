import { readFileSync, writeFileSync, existsSync, rmSync, copyFileSync, readdirSync } from 'node:fs'
import { join, resolve, basename } from 'node:path'
import { homedir } from 'node:os'

const profile = process.argv[2] ? resolve(process.argv[2]) : join(homedir(), '.dsh', 'profiles', 'desktop')
const pkgPath = join(profile, 'package.json')
const patchPath = join(profile, 'cordis.patch.yml')
const lockPath = join(profile, 'pnpm-lock.yaml')
const target = join(profile, 'node_modules', 'dsh-ore-ui')

let restored = false
for (const path of [pkgPath, patchPath, lockPath]) {
  const backup = path + '.bak-ore-ui'
  if (existsSync(backup)) {
    copyFileSync(backup, path)
    console.log('restored', path)
    restored = true
  }
}

if (!restored) {
  if (existsSync(pkgPath)) {
    const pkg = JSON.parse(readFileSync(pkgPath, 'utf8'))
    const bundles = pkg.dsh?.profile?.bundles
    if (Array.isArray(bundles)) {
      pkg.dsh.profile.bundles = bundles.filter(name => name !== 'dsh-ore-ui')
    }
    if (pkg.dependencies) delete pkg.dependencies['dsh-ore-ui']
    writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + '\n')
    console.log('removed from bundles and dependencies')
  }
  if (existsSync(patchPath)) {
    const lines = readFileSync(patchPath, 'utf8').split('\n')
    const kept = []
    for (let i = 0; i < lines.length; i++) {
      if (lines[i].includes('id: dsh-ore-ui')) {
        if (i + 1 < lines.length && lines[i + 1].includes('name: dsh-ore-ui')) i++
        continue
      }
      kept.push(lines[i])
    }
    writeFileSync(patchPath, kept.join('\n'))
    console.log('removed from cordis patch')
  }
}

if (existsSync(target)) {
  rmSync(target, { recursive: true, force: true })
  console.log('removed', target)
}

// 清掉 profile 内残留的安装 tarball
for (const name of readdirSync(profile)) {
  if (/^dsh-ore-ui-.*\.tgz$/.test(name)) {
    rmSync(join(profile, name), { force: true })
    console.log('removed', name)
  }
}

console.log('done, restart DSH NEXT to finish rollback')
console.log('if lockfile was not restored, run dsh plugin --profile ' + basename(profile) + ' install')

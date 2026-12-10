/**
 * 向 awesome-dsh-plugin 提交收录 PR。
 *
 *   node scripts/submit-market.mjs --check    匿名预检，不需要 token
 *   DSH_GITHUB_TOKEN=<classic PAT> node scripts/submit-market.mjs
 *
 * token 只从环境变量读取：不写文件、不写 remote URL、不打印、不进日志。
 * GitHub 自 2021-08 起禁用账号密码认证，classic PAT 需 public_repo（私有仓库需 repo）。
 */
import { readFileSync, existsSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { join, dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const OWNER = 'PleasantGoat17'
const REPO = 'dsh-ore-ui'
const CATALOG_OWNER = 'awesome-dsh-plugin'
const CATALOG_REPO = 'awesome-dsh-plugin'
const ENTRY_NAME = `${OWNER}__${REPO}.yml`
const ENTRY_PATH = `data/plugins/${ENTRY_NAME}`
const BRANCH = 'add/dsh-ore-ui'
const API = 'https://api.github.com'
const CHECK_ONLY = process.argv.includes('--check')
const PUBLISH_ONLY = process.argv.includes('--publish')
const TOKEN_FILE = process.env.DSH_GITHUB_TOKEN_FILE || ''
const TOKEN = process.env.DSH_GITHUB_TOKEN || (TOKEN_FILE && existsSync(TOKEN_FILE) ? readFileSync(TOKEN_FILE, 'utf8').trim() : '')

let failures = 0
let skipped = 0
function check(label, ok, detail) {
  console.log(ok ? 'PASS' : 'FAIL', label, detail === undefined ? '' : detail)
  if (!ok) failures++
}
function note(label, value) { console.log('INFO', label, value) }

async function gh(path, options = {}) {
  const headers = {
    accept: 'application/vnd.github+json',
    'user-agent': 'dsh-ore-ui-submit',
    'x-github-api-version': '2022-11-28',
    ...(options.headers || {}),
  }
  if (TOKEN) headers.authorization = `Bearer ${TOKEN}`
  if (options.body && typeof options.body !== 'string') {
    headers['content-type'] = 'application/json'
    options = { ...options, body: JSON.stringify(options.body) }
  }
  const res = await fetch(`${API}${path}`, { ...options, headers })
  let data = null
  const text = await res.text()
  try { data = text ? JSON.parse(text) : null } catch { data = text }
  return { ok: res.ok, status: res.status, data }
}

/* ---------- 本地条目校验（对应 contributing.md 的 CI 规则） ---------- */
function localChecks() {
  const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'))
  check('package.json declares dsh.bundle', !!(pkg.dsh && pkg.dsh.bundle && pkg.dsh.bundle.patch), JSON.stringify(pkg.dsh && pkg.dsh.bundle))
  check('cordis.patch.yml at repo root', existsSync(join(root, 'cordis.patch.yml')))
  check('repository points back at this repo', !!(pkg.repository && pkg.repository.url && pkg.repository.url.includes(`${OWNER}/${REPO}`)), pkg.repository && pkg.repository.url)
  check('keywords include dsh-plugin', (pkg.keywords || []).includes('dsh-plugin'))

  const entryPath = join(root, 'market', 'entry.yml')
  check('market/entry.yml exists', existsSync(entryPath))
  if (!existsSync(entryPath)) return
  const yml = readFileSync(entryPath, 'utf8')
  const lines = yml.split(/\r?\n/)
  const get = key => {
    const m = yml.match(new RegExp(`^${key}:[ \\t]*(.+)$`, 'm'))
    return m ? m[1].trim() : null
  }
  check('entry filename matches url slug', ENTRY_NAME === `${OWNER}__${REPO}.yml`)
  check('entry url is a github repo', get('url') === `https://github.com/${OWNER}/${REPO}`, get('url'))
  check('entry name is owner/repo', get('name') === `${OWNER}/${REPO}`, get('name'))
  const categories = ['agi', 'ui', 'usage', 'theme', 'model', 'identity', 'session', 'memory', 'tools', 'wsl', 'browser', 'vision', 'voice', 'docs', 'skill', 'workflow', 'git', 'notify', 'dev', 'security', 'remote', 'market', 'fun']
  check('entry category is valid', categories.includes(get('category')), get('category'))
  check('entry has no hand-written npm key', !/^\s*npm\s*:/m.test(yml))
  check('entry has no comments', !lines.some(l => /^\s*#/.test(l)))
  check('entry description.en present', /^\s{2}en:\s*\S/m.test(yml))
  const en = (yml.match(/^\s{2}en:\s*(.+)$/m) || [])[1]
  check('description.en is one line ending with a period', !!en && en.trim().endsWith('.') && !en.includes(': '), en)
  check('entry icon is a GitHub raw raster image', /^https:\/\/raw\.githubusercontent\.com\/.+\.(png|jpe?g|webp)$/.test(get('icon') || ''), get('icon'))
  const iconPath = join(root, 'assets', 'icon-180.png')
  if (existsSync(iconPath)) {
    const b = readFileSync(iconPath)
    check('icon PNG is 180x180', b.readUInt32BE(16) === 180 && b.readUInt32BE(20) === 180, `${b.readUInt32BE(16)}x${b.readUInt32BE(20)}`)
  } else check('assets/icon-180.png exists', false)
  const shots = JSON.parse(readFileSync(join(root, 'screenshots.json'), 'utf8'))
  const list = Array.isArray(shots) ? shots : shots.screenshots
  check('screenshots.json lists 1-8 repo-relative images', Array.isArray(list) && list.length >= 1 && list.length <= 8 && list.every(p => typeof p === 'string' && !p.startsWith('http') && existsSync(join(root, p))), JSON.stringify(list))
  check('market/PR-body.md exists', existsSync(join(root, 'market', 'PR-body.md')))
  return yml
}

/* ---------- 匿名远程预检 ---------- */
async function remoteChecks() {
  let repo
  try {
    const r = await gh(`/repos/${OWNER}/${REPO}`)
    if (r.status === 404) {
      note('repository', 'not created yet (expected before push)')
      check('catalog entry is still free', (await gh(`/repos/${CATALOG_OWNER}/${CATALOG_REPO}/contents/${ENTRY_PATH}`)).status === 404)
      return
    }
    if (!r.ok) { note('repository lookup', `HTTP ${r.status} (network or rate limit)`); skipped++; return }
    repo = r.data
  } catch (error) {
    note('repository lookup', 'network unavailable, remote checks skipped'); skipped++; return
  }
  check('repository is public', repo.private === false, String(repo.private))
  const hours = (Date.now() - Date.parse(repo.created_at)) / 3_600_000
  check('repository is at least 1 day old (CI)', hours >= 24, `${hours.toFixed(1)}h old`)
  check('repository has dsh-plugin topic', (repo.topics || []).includes('dsh-plugin'), (repo.topics || []).join(','))
  const existing = await gh(`/repos/${CATALOG_OWNER}/${CATALOG_REPO}/contents/${ENTRY_PATH}`)
  check('catalog entry is free (HTTP 404)', existing.status === 404, `HTTP ${existing.status}`)
}

/* ---------- 发布主仓库（今天做，不需要仓库年龄） ---------- */
async function publish() {
  if (!TOKEN) {
    console.error('\n需要 DSH_GITHUB_TOKEN 或 DSH_GITHUB_TOKEN_FILE（classic PAT，public_repo 权限）。密码不能用于 GitHub API。')
    process.exit(1)
  }
  const me = (await gh('/user')).data?.login
  if (!me) { console.error('token 无效或权限不足'); process.exit(1) }
  note('authenticated as', me)
  if (me.toLowerCase() !== OWNER.toLowerCase()) {
    console.error(`token 属于 ${me}，不是 ${OWNER}，拒绝推送`)
    process.exit(1)
  }

  const existing = await gh(`/repos/${OWNER}/${REPO}`)
  if (existing.status === 404) {
    const created = await gh('/user/repos', {
      method: 'POST',
      body: {
        name: REPO,
        description: 'Ore UI style theme plugin for DeepSeek Harness (DSH NEXT).',
        homepage: `https://github.com/${OWNER}/${REPO}#readme`,
        private: false, has_issues: true, has_wiki: false, has_projects: false, auto_init: false,
      },
    })
    check('repository created', created.ok, `HTTP ${created.status}`)
    if (!created.ok) { console.error(JSON.stringify(created.data).slice(0, 400)); process.exit(1) }
  } else {
    note('repository', 'already exists, skip creation')
  }

  // token 只在运行时拼进一次性 push URL：不写 remote、不落盘、不进调用方命令文本
  // 成功/失败输出都先脱敏，避免 git 的 "To https://..." 行把 token 打出来
  const pushUrl = `https://x-access-token:${TOKEN}@github.com/${OWNER}/${REPO}.git`
  const scrub = text => String(text || '').split(TOKEN).join('***').slice(0, 300)
  try {
    execFileSync('git', ['push', pushUrl, 'main'], {
      cwd: root, encoding: 'utf8', timeout: 180000, stdio: ['ignore', 'pipe', 'pipe'],
      env: { ...process.env, GIT_TERMINAL_PROMPT: '0', GCM_INTERACTIVE: 'Never' },
    })
    check('git push main', true)
  } catch (error) {
    check('git push main', false, scrub(error.stderr || error.message))
    process.exit(1)
  }
  try {
    execFileSync('git', ['branch', '--set-upstream-to=origin/main', 'main'], { cwd: root, stdio: 'ignore' })
  } catch { /* upstream is cosmetic, ignore */ }

  const topics = await gh(`/repos/${OWNER}/${REPO}/topics`, {
    method: 'PUT',
    body: { names: ['dsh-plugin', 'dsh', 'deepseek-harness', 'ore-ui', 'minecraft', 'theme'] },
  })
  check('topics set', topics.ok, `HTTP ${topics.status}`)
  console.log('\nrepository:', `https://github.com/${OWNER}/${REPO}`)
  console.log('next: after 24h, run  DSH_GITHUB_TOKEN_FILE=<file> node scripts/submit-market.mjs')
}

/* ---------- 正式投稿（满 24h 后做） ---------- */
async function submit(yml) {
  if (!TOKEN) {
    console.error('\n需要 DSH_GITHUB_TOKEN（classic PAT，public_repo 权限）。密码不能用于 GitHub API。')
    process.exit(1)
  }
  const me = (await gh('/user')).data?.login
  if (!me) { console.error('token 无效或权限不足'); process.exit(1) }
  note('authenticated as', me)

  const topics = await gh(`/repos/${OWNER}/${REPO}/topics`, {
    method: 'PUT',
    body: { names: ['dsh-plugin', 'dsh', 'deepseek-harness', 'ore-ui', 'minecraft', 'theme'] },
  })
  check('topics set', topics.ok, `HTTP ${topics.status}`)

  const fork = await gh(`/repos/${CATALOG_OWNER}/${CATALOG_REPO}/forks`, { method: 'POST', body: { default_branch_only: true } })
  note('fork request', `HTTP ${fork.status}`)
  let ready = false
  for (let i = 0; i < 12; i++) {
    const r = await gh(`/repos/${me}/${CATALOG_REPO}`)
    if (r.ok) { ready = true; break }
    await new Promise(r => setTimeout(r, 2500))
  }
  check('fork is ready', ready)
  if (!ready) process.exit(1)

  const ref = await gh(`/repos/${me}/${CATALOG_REPO}/git/ref/heads/main`)
  check('catalog main ref readable', ref.ok, `HTTP ${ref.status}`)
  if (!ref.ok) process.exit(1)
  const sha = ref.data.object.sha

  const created = await gh(`/repos/${me}/${CATALOG_REPO}/git/refs`, {
    method: 'POST', body: { ref: `refs/heads/${BRANCH}`, sha },
  })
  check('branch created (or already present)', created.ok || created.status === 422, `HTTP ${created.status}`)

  const written = await gh(`/repos/${me}/${CATALOG_REPO}/contents/${ENTRY_PATH}`, {
    method: 'PUT',
    body: {
      message: `Add ${OWNER}/${REPO} (ui)`,
      content: Buffer.from(yml, 'utf8').toString('base64'),
      branch: BRANCH,
    },
  })
  check('entry YAML written to fork', written.ok, `HTTP ${written.status}`)
  if (!written.ok) { console.error(JSON.stringify(written.data)); process.exit(1) }

  const body = readFileSync(join(root, 'market', 'PR-body.md'), 'utf8')
  const pr = await gh(`/repos/${CATALOG_OWNER}/${CATALOG_REPO}/pulls`, {
    method: 'POST',
    body: {
      title: `Add ${OWNER}/${REPO} (ui)`,
      head: `${me}:${BRANCH}`,
      base: 'main',
      body,
      maintainer_can_modify: true,
    },
  })
  if (pr.ok) {
    console.log('\npull request:', pr.data.html_url)
  } else if (pr.status === 422) {
    console.log('\nPR already open (HTTP 422):', JSON.stringify(pr.data && pr.data.errors ? pr.data.errors : pr.data).slice(0, 400))
  } else {
    console.error('\nPR failed:', pr.status, JSON.stringify(pr.data).slice(0, 400))
    process.exit(1)
  }
}

const yml = localChecks()
if (!PUBLISH_ONLY) await remoteChecks()
if (CHECK_ONLY) {
  if (skipped) {
    console.log('\nPRECHECK INCOMPLETE (' + skipped + ' remote check group skipped; age / topic / public unverified)')
    process.exitCode = 1
  } else {
    console.log('\n' + (failures ? `PRECHECK FAILED ${failures}` : 'PRECHECK OK (local + anonymous remote)'))
    if (failures) process.exit(1)
  }
} else if (PUBLISH_ONLY) {
  await publish()
} else {
  if (failures || skipped) {
    console.error(`\n预检未通过（${failures} 项失败，${skipped} 组远程检查未完成），先修复再投稿。`)
    process.exit(1)
  }
  await submit(yml)
}

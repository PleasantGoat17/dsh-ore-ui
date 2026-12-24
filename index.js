import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import Schema from '@deepseek-ai/schemastery'
import {
  ASSET_ROUTE, CONFIG_FIELDS, DEFAULTS, normalizeConfig, buildCss, htmlAttributes, transformIndex,
} from './lib/theme.js'

export const name = 'dsh-ore-ui'
export const inject = ['webServer', 'configEditor']

const ROUTE_CONFIG = '/api/dsh-ore-ui/config'
const ROUTE_PING = '/api/dsh-ore-ui/ping'
const PLUGIN_VERSION = '1.3.0'

const ASSET_DIR = join(dirname(fileURLToPath(import.meta.url)), 'assets')
// 只暴露白名单文件，路径完全由插件决定，不接受请求方可变路径
const ASSET_FILES = new Map([
  ['/fonts/mojangles.otf', ['fonts/mojangles.otf', 'font/otf']],
  ['/fonts/unifont.otf', ['fonts/unifont.otf', 'font/otf']],
  ['/tex/brand.png', ['tex/brand.png', 'image/png']],
  ['/tex/wordmark.png', ['tex/wordmark.png', 'image/png']],
  ['/tex/icons.png', ['tex/icons.png', 'image/png']],
  ['/tex/favicon.png', ['tex/favicon.png', 'image/png']],
  ['/tex/ball.png', ['tex/ball.png', 'image/png']],
  ['/tex/close.png', ['tex/close.png', 'image/png']],
  ['/tex/check.png', ['tex/check.png', 'image/png']],
  ['/tex/chevron.png', ['tex/chevron.png', 'image/png']],
])
const assetBodies = new Map()

function live(field) {
  const volatile = field.volatile
  return typeof volatile === 'function' ? volatile.call(field) : field
}

export const Config = Schema.object({
  enabled: live(Schema.boolean().default(true).description('总开关，关闭后完全恢复 DSH 原生界面')),
  theme: live(Schema.union([Schema.const('auto'), Schema.const('dark'), Schema.const('light')]).default('auto').description('明暗主题，auto 跟随 DSH 当前主题')),
  accent: live(Schema.union([Schema.const('green'), Schema.const('blue'), Schema.const('amber')]).default('green').description('强调色：绿、蓝、橙棕')),
  intensity: live(Schema.union([Schema.const('subtle'), Schema.const('standard'), Schema.const('full')]).default('standard').description('美化强度：只换色、标准、完整')),
  radius: live(Schema.number().default(2).description('圆角像素，0 为纯直角')),
  borders: live(Schema.boolean().default(true).description('双层硬描边')),
  flatShadows: live(Schema.boolean().default(true).description('用描边替代柔和阴影')),
  compact: live(Schema.boolean().default(false).description('紧凑间距')),
  brandMark: live(Schema.boolean().default(true).description('品牌像素角标')),
  motion: live(Schema.boolean().default(true).description('悬停、按压、切换和弹层动效，遵循系统减少动态效果设置')),
  quickPanel: live(Schema.boolean().default(true).description('右下角快捷面板')),
})

function sendJson(res, code, value) {
  const body = JSON.stringify(value)
  res.statusCode = code
  res.setHeader('content-type', 'application/json; charset=utf-8')
  res.setHeader('cache-control', 'no-store')
  res.end(body)
}

async function readBody(req, limit = 64 * 1024) {
  const chunks = []
  let size = 0
  for await (const chunk of req) {
    size += chunk.length
    if (size > limit) throw new Error('body too large')
    chunks.push(chunk)
  }
  return Buffer.concat(chunks).toString('utf8')
}

function isLoopback(req) {
  const address = (req.socket && req.socket.remoteAddress) || ''
  const lower = address.toLowerCase()
  if (lower === '::1') return true
  if (lower.startsWith('::ffff:')) return lower.slice(7).startsWith('127.')
  return lower.startsWith('127.')
}

export function apply(ctx, config) {
  const entry = ctx.fiber?.entry
  const editor = ctx.get('configEditor')
  const web = ctx.get('webServer')
  const connection = ctx.get('connection')

  const current = () => normalizeConfig(config)

  if (web === undefined || typeof web.tapIndex !== 'function') {
    ctx.logger?.warn?.('dsh-ore-ui: no webServer.tapIndex carrier, styles will not be injected')
    return
  }

  ctx.effect(() => web.tapIndex(html => transformIndex(html, current())), 'dsh-ore-ui: pre-paint Ore UI styles')

  const rejected = (req, res) => {
    if (connection === undefined) return false
    const rejection = connection.requestRejection?.(req)
    if (rejection === undefined) return false
    sendJson(res, rejection, { ok: false, code: 'unauthenticated', message: 'reopen the URL printed by dsh web' })
    return true
  }

  ctx.effect(() => web.register({
    kind: 'exact',
    path: ROUTE_PING,
    handler: async (req, res) => {
      sendJson(res, 200, {
        ok: true,
        plugin: name,
        version: PLUGIN_VERSION,
        routes: [ROUTE_CONFIG, ASSET_ROUTE],
        configEditor: editor !== undefined,
        active: current(),
      })
    },
  }), `dsh-ore-ui: GET ${ROUTE_PING}`)

  ctx.effect(() => web.register({
    kind: 'prefix',
    path: ASSET_ROUTE,
    handler: async (req, res) => {
      if (req.method !== 'GET' && req.method !== 'HEAD') {
        res.statusCode = 405
        res.setHeader('allow', 'GET, HEAD')
        res.end()
        return
      }
      const pathname = new URL(req.url ?? '/', 'http://localhost').pathname
      const spec = ASSET_FILES.get(pathname.slice(ASSET_ROUTE.length))
      if (spec === undefined) {
        res.statusCode = 404
        res.end()
        return
      }
      let body = assetBodies.get(spec[0])
      if (body === undefined) {
        try {
          body = readFileSync(join(ASSET_DIR, spec[0]))
        } catch {
          res.statusCode = 404
          res.end()
          return
        }
        assetBodies.set(spec[0], body)
      }
      res.statusCode = 200
      res.setHeader('content-type', spec[1])
      res.setHeader('content-length', String(body.length))
      res.setHeader('cache-control', 'private, max-age=86400')
      res.setHeader('x-content-type-options', 'nosniff')
      res.end(req.method === 'HEAD' ? undefined : body)
    },
  }), `dsh-ore-ui: static ${ASSET_ROUTE}`)

  ctx.effect(() => web.register({
    kind: 'exact',
    path: ROUTE_CONFIG,
    handler: async (req, res) => {
      if (rejected(req, res)) return
      if (req.method === 'GET') {
        const cfg = current()
        sendJson(res, 200, { ok: true, config: cfg, css: buildCss(cfg), attributes: htmlAttributes(cfg), fields: CONFIG_FIELDS, defaults: DEFAULTS })
        return
      }
      if (req.method !== 'POST') {
        sendJson(res, 405, { ok: false, code: 'method-not-allowed', message: 'GET or POST' })
        return
      }
      if (!isLoopback(req)) {
        sendJson(res, 403, { ok: false, code: 'loopback-only', message: 'config writes are loopback only' })
        return
      }
      if (editor === undefined || entry === undefined) {
        sendJson(res, 503, { ok: false, code: 'config-unavailable', message: 'this profile exposes no configEditor' })
        return
      }
      let parsed
      try {
        parsed = JSON.parse(await readBody(req))
      } catch {
        sendJson(res, 400, { ok: false, code: 'bad-request', message: 'body is not readable JSON' })
        return
      }
      const incoming = parsed && typeof parsed === 'object' ? (parsed.config && typeof parsed.config === 'object' ? parsed.config : parsed) : {}
      const merged = normalizeConfig({ ...current(), ...incoming })
      try {
        await editor.edit(entry, stored => ({ ...(stored && typeof stored === 'object' ? stored : {}), ...merged }))
      } catch (error) {
        sendJson(res, 500, { ok: false, code: 'save-failed', message: String(error?.message ?? error) })
        return
      }
      sendJson(res, 200, { ok: true, config: merged, css: buildCss(merged), attributes: htmlAttributes(merged) })
    },
  }), `dsh-ore-ui: ${ROUTE_CONFIG}`)
}

window.__ModuleLoader__.load({
  id: 'dsh-ore-ui',
  factory: function (require) {
    var module = { exports: {} }
    var exports = module.exports

    var React = null
    try { React = require('react') } catch (error) { React = null }

    var API = '/api/dsh-ore-ui/config'
    var DEFAULTS = {
      enabled: true, theme: 'auto', accent: 'green', intensity: 'standard', radius: 2,
      borders: true, flatShadows: true, compact: false, brandMark: true, motion: true, quickPanel: true,
    }
    var ATTR_KEYS = [
      'data-ore-ui', 'data-ore-theme', 'data-ore-accent', 'data-ore-intensity',
      'data-ore-borders', 'data-ore-shadows', 'data-ore-compact', 'data-ore-brand',
      'data-ore-motion', 'data-ore-quick',
    ]
    var DICT = {
      zh: {
        title: 'ORE UI', enabled: '启用', theme: '主题', accent: '强调色', intensity: '强度',
        radius: '圆角', borders: '硬描边', flatShadows: '扁平阴影', compact: '紧凑',
        brandMark: '品牌角标', motion: '动效', quickPanel: '快捷面板',
        auto: '跟随', dark: '暗色', light: '浅色',
        green: '绿', blue: '蓝', amber: '橙',
        subtle: '轻', standard: '标准', full: '完整',
        reset: '恢复默认', saving: '保存中', saved: '已保存并实时生效',
        saveFailed: '保存失败', offline: '读取配置失败', tip: 'Ore UI 设置',
        close: '关闭', note: '自动保存。可在插件设置中重新开启快捷面板。',
      },
      en: {
        title: 'ORE UI', enabled: 'Enabled', theme: 'Theme', accent: 'Accent', intensity: 'Intensity',
        radius: 'Corners', borders: 'Hard outlines', flatShadows: 'Flat shadows', compact: 'Compact',
        brandMark: 'Brand mark', motion: 'Motion', quickPanel: 'Quick panel',
        auto: 'Auto', dark: 'Dark', light: 'Light',
        green: 'Green', blue: 'Blue', amber: 'Amber',
        subtle: 'Soft', standard: 'Std', full: 'Full',
        reset: 'Reset defaults', saving: 'Saving', saved: 'Saved and applied',
        saveFailed: 'Save failed', offline: 'Config unavailable', tip: 'Ore UI settings',
        close: 'Close', note: 'Changes save automatically. Re-enable the quick panel in plugin settings.',
      },
    }

    var BALL_CSS = [
      '#dsh-ore-ui-ball{position:fixed;right:18px;bottom:18px;z-index:2147483000;width:28px;height:28px;padding:0;cursor:pointer;',
      'background:var(--ore-btn,#48494a) url("/api/dsh-ore-ui/assets/tex/ball.png") center/16px 16px no-repeat;color:var(--ore-on-dark,#fff);border:2px solid var(--ore-border,#1e1e1f);',
      'box-shadow:inset 0 2px 0 var(--ore-bevel-hi,#a1a2a4),inset 0 -4px 0 var(--ore-bevel-lo,#313233),0 2px 0 var(--ore-bevel-lo,#313233);',
      'border-radius:var(--ore-radius,2px);font:0/0 sans-serif;text-align:center;image-rendering:pixelated}',
      '#dsh-ore-ui-ball:hover{background-color:var(--ore-btn-hover,#58585a)}',
      '#dsh-ore-ui-ball[data-open="on"]{background-color:var(--ore-accent,#3c8527)}',
      '#dsh-ore-ui-ball[hidden]{display:none}',
    ].join('')

    var FORM_RULES = [
      '{S}{box-sizing:border-box;padding:12px;background:var(--ore-bg-l1,#e6e8eb);color:var(--ore-t1,#1e1e1f);',
      'border:2px solid var(--ore-border,#1e1e1f);border-radius:var(--ore-radius,2px);',
      'box-shadow:inset 0 2px var(--ore-hi,#fff),inset 0 -3px var(--ore-lo,#8c8d90);font-size:14px;line-height:1.5;font-family:var(--ore-font-family,"Segoe UI","Microsoft YaHei",sans-serif)}',
      '{S}[hidden]{display:none}',
      '{S} .ore-hd{display:flex;align-items:center;gap:8px;margin:-12px -12px 8px;padding:9px 12px;color:#fff;background:#48494a;border-bottom:2px solid #1e1e1f;box-shadow:inset 0 2px #ffffff38,inset 0 -3px #313233;font-weight:700;letter-spacing:.1em}',
      '{S} .ore-hd::before{content:"";width:12px;height:12px;background:var(--ore-mark,#6cc349);border:2px solid #1e1e1f;box-shadow:inset 2px 2px #ffffff55,inset -2px -2px #0004}',
      '{S} .ore-hd span{flex:1}',
      '{S} .ore-x{width:20px;height:20px;padding:0;background:var(--ore-btn,#48494a) url("/api/dsh-ore-ui/assets/tex/close.png") center/15px 15px no-repeat;image-rendering:pixelated;color:transparent;font-size:0;line-height:0;border:2px solid var(--ore-border,#1e1e1f);cursor:pointer;border-radius:var(--ore-radius,2px)}',
      '{S} .ore-row{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:5px 0;margin:0;min-height:22px;box-shadow:inset 0 -1px var(--ore-b1,#1e1e1f1a)}',
      '{S} label.ore-row{cursor:pointer}',
      '{S} .ore-row>span{flex:none}',
      '{S} .ore-seg{display:flex;gap:0;flex:1;justify-content:flex-end;max-width:210px}',
      '{S} .ore-seg button{padding:3px 4px;flex:1;min-width:0;background:var(--ore-btn-disabled,#d0d1d4);color:var(--ore-on-light,#1e1e1f);border:2px solid var(--ore-border,#1e1e1f);cursor:pointer;font:inherit;border-radius:0}',
      '{S} .ore-seg button+button{border-left:0}',
      '{S} .ore-seg button[data-on="on"]{background:var(--ore-accent,#3c8527);color:var(--ore-on-dark,#fff);box-shadow:none}',
      '{S} .ore-seg button[data-on="off"]:hover{background:#f4f6f9}',
      '{S} .ore-seg button:focus-visible{position:relative;z-index:1}',
      '{S} input[type="range"]{flex:1;min-width:0;accent-color:var(--ore-accent,#3c8527)}',
      '{S} .ore-num{width:22px;text-align:right;font-variant-numeric:tabular-nums}',
      '{S} .ore-chk{width:16px;height:16px;accent-color:var(--ore-accent,#3c8527);border-radius:0}',
      '{S} .ore-note{margin-top:8px;color:var(--ore-t2,#48494a);font-size:12px}',
      '{S} .ore-btn{width:100%;margin-top:10px;padding:6px;background:var(--ore-accent,#3c8527);color:var(--ore-on-dark,#fff);',
      'border:2px solid var(--ore-border,#1e1e1f);box-shadow:inset 0 2px 0 var(--ore-accent-hi,#6cc349),inset 0 -4px 0 var(--ore-accent-bevel-lo,#1d4d13);cursor:pointer;',
      'font-size:12px;font-weight:700;font-family:var(--ore-font-family,"Segoe UI",sans-serif);border-radius:var(--ore-radius,2px)}',
      '{S} .ore-btn:hover{background:var(--ore-accent-pressed,#2a641c)}',
      '{S} .ore-msg{margin-top:6px;min-height:18px;overflow-wrap:anywhere;color:var(--ore-accent-ink,#1d4d13);font-size:12px}',
      '{S} .ore-msg[data-err="on"]{color:var(--ore-error,#ca3636)}',
    ].join('')

    function formCss(sel) {
      return FORM_RULES.split('{S}').join(sel)
    }
    var PANEL_CSS = BALL_CSS + formCss('#dsh-ore-ui-panel') +
      '#dsh-ore-ui-panel{position:fixed;right:12px;bottom:56px;z-index:2147483000;width:min(332px,100vw - 24px);max-height:calc(100dvh - 68px);overflow:auto;overscroll-behavior:contain;box-shadow:0 4px var(--ore-deep,#1e1e1f)}'
    var SETTINGS_CSS = formCss('#dsh-ore-ui-settings') +
      '#dsh-ore-ui-settings{position:static;width:100%;max-width:560px;margin:0}'

    function isZh() {
      var lang = (document.documentElement.lang || '').toLowerCase()
      if (/^zh/i.test(lang)) return true
      var nav = (navigator.language || '').toLowerCase()
      if (/^zh/i.test(nav)) return true
      // 部分版本的中文界面仍标 en，只查看固定的界面标签，避免遍历会话。
      var label = document.querySelector('.GgXflG_newSessionLabel,.Vn-AbG_navTitle')
      var text = label ? label.textContent : ''
      if (/[\u4e00-\u9fff]/.test(text)) return true
      return !/^en/i.test(lang) && !/^en/i.test(nav)
    }
    function t(key) {
      return DICT[isZh() ? 'zh' : 'en'][key] || key
    }
    function esc(text) {
      return String(text).replace(/[&<>"]/g, function (ch) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]
      })
    }
    function seg(field, values) {
      var buttons = values.map(function (value) {
        return '<button type="button" data-v="' + value + '">' + esc(t(value)) + '</button>'
      }).join('')
      return '<div class="ore-seg" role="group" aria-label="' + esc(t(field)) + '" data-field="' + field + '">' + buttons + '</div>'
    }
    function check(field) {
      return '<input type="checkbox" class="ore-chk" data-field="' + field + '">'
    }
    function row(label, control) {
      var tag = control.startsWith('<input') ? 'label' : 'div'
      return '<' + tag + ' class="ore-row"><span>' + esc(label) + '</span>' + control + '</' + tag + '>'
    }
    function markup(embedded) {
      return [
        '<div class="ore-hd"><span>' + esc(t('title')) + '</span>' +
          (embedded ? '' : '<button type="button" class="ore-x" aria-label="' + esc(t('close')) + '" data-act="close">x</button>') + '</div>',
        row(t('enabled'), check('enabled')),
        row(t('theme'), seg('theme', ['auto', 'dark', 'light'])),
        row(t('accent'), seg('accent', ['green', 'blue', 'amber'])),
        row(t('intensity'), seg('intensity', ['subtle', 'standard', 'full'])),
        row(t('radius'), '<input type="range" aria-label="' + esc(t('radius')) + '" min="0" max="8" step="1" data-field="radius"><span class="ore-num" data-num="radius">2</span>'),
        row(t('borders'), check('borders')),
        row(t('flatShadows'), check('flatShadows')),
        row(t('compact'), check('compact')),
        row(t('brandMark'), check('brandMark')),
        row(t('motion'), check('motion')),
        row(t('quickPanel'), check('quickPanel')),
        '<button type="button" class="ore-btn" data-act="reset">' + esc(t('reset')) + '</button>',
        '<div class="ore-msg" role="status" data-err="off"></div>',
        '<div class="ore-note">' + esc(t('note')) + '</div>',
      ].join('')
    }

    function ensureStyle(id, css) {
      var style = document.getElementById(id)
      if (style) {
        if (style.textContent !== css) style.textContent = css
        return
      }
      style = document.createElement('style')
      style.id = id
      style.textContent = css
      document.head.appendChild(style)
    }
    function setAttributes(attrs) {
      var root = document.documentElement
      for (var key in attrs) {
        if (root.getAttribute(key) !== attrs[key]) root.setAttribute(key, attrs[key])
      }
    }
    function setCss(css) {
      var style = document.getElementById('dsh-ore-ui-style')
      if (!style) {
        style = document.createElement('style')
        style.id = 'dsh-ore-ui-style'
        document.head.appendChild(style)
      }
      // 仅切换动效、强度或打开面板时，避免重新解析整张样式表和重启动画。
      if (style.textContent !== css) style.textContent = css
    }
    function applyPayload(payload) {
      if (typeof payload.css === 'string') setCss(payload.css)
      if (payload.attributes) setAttributes(payload.attributes)
    }
    function draftFromAttributes() {
      var root = document.documentElement
      var attr = function (key) { return root.getAttribute(key) }
      return {
        enabled: attr('data-ore-ui') !== 'off',
        theme: attr('data-ore-theme') || 'auto',
        accent: attr('data-ore-accent') || 'green',
        intensity: attr('data-ore-intensity') || 'standard',
        radius: DEFAULTS.radius,
        borders: attr('data-ore-borders') !== 'off',
        flatShadows: attr('data-ore-shadows') !== 'on',
        compact: attr('data-ore-compact') === 'on',
        brandMark: attr('data-ore-brand') !== 'off',
        motion: attr('data-ore-motion') !== 'off',
        quickPanel: attr('data-ore-quick') !== 'off',
      }
    }
    function syncSeg(container, value) {
      var buttons = container.querySelectorAll('button[data-v]')
      for (var i = 0; i < buttons.length; i++) {
        var selected = buttons[i].getAttribute('data-v') === value
        if (buttons[i].getAttribute('aria-pressed') !== String(selected)) {
          buttons[i].setAttribute('data-on', selected ? 'on' : 'off')
          buttons[i].setAttribute('aria-pressed', String(selected))
        }
      }
    }
    // 轨道绿色填充长度由 CSS 变量驱动，避免依赖浏览器原生 accent 绘制
    function syncRange(el) {
      var min = Number(el.min || 0)
      var max = Number(el.max || 100)
      var value = Number(el.value)
      var pct = max > min ? ((value - min) / (max - min)) * 100 : 0
      if (el.style && el.style.setProperty) el.style.setProperty('--ore-range', pct + '%')
    }

    // 两个入口共用草稿，合并滑块的连续输入。写入串行执行，过期响应不能回滚新选择。
    function createStore() {
      var listeners = new Set()
      var draft = draftFromAttributes()
      var confirmed = { config: Object.assign({}, draft) }
      var changes = {}
      var revision = 0
      var timer = null
      var saving = false
      var disposed = false
      function notify(text, err, fields) {
        listeners.forEach(function (fn) { fn(draft, text, err, fields) })
      }
      async function request(write) {
        if (disposed || saving || (!write && timer)) return
        var current = ++revision
        if (write) {
          saving = true
          timer = null
          notify(t('saving'), false)
        }
        try {
          var res = await fetch(API, write ? {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            // 只提交改过的字段，首次 GET 尚未返回时也不会覆盖宿主保存的圆角值。
            body: JSON.stringify({ config: changes }),
          } : { headers: { accept: 'application/json' } })
          var data = await res.json()
          if (disposed) return
          if (!data.ok) throw new Error(data.message || data.code || 'failed')
          if (current !== revision) {
            if (write) confirmed = data
            return
          }
          confirmed = data
          changes = {}
          draft = Object.assign({}, DEFAULTS, data.config)
          applyPayload(data)
          notify(write ? t('saved') : '', false)
        } catch (error) {
          if (!disposed && current === revision) {
            if (write) {
              changes = {}
              draft = Object.assign({}, confirmed.config)
              applyPayload(confirmed)
            }
            notify(t(write ? 'saveFailed' : 'offline') + ' ' + String(error && error.message ? error.message : error), true)
          }
        } finally {
          if (write) {
            saving = false
            if (!disposed && timer) schedule()
          }
        }
      }
      function schedule() {
        clearTimeout(timer)
        timer = setTimeout(function () { request(true) }, 160)
      }
      return {
        subscribe: function (fn) {
          listeners.add(fn)
          fn(draft, '', false)
          return function () { listeners.delete(fn) }
        },
        update: function (values) {
          if (Object.keys(values).every(function (k) { return draft[k] === values[k] })) return
          revision++
          Object.assign(draft, values)
          Object.assign(changes, values)
          notify('', false, Object.keys(values))
          schedule()
        },
        refresh: function () { return request(false) },
        dispose: function () { disposed = true; clearTimeout(timer); listeners.clear() },
      }
    }

    // 同一份表单挂到浮动面板或插件设置页
    function createForm(container, options) {
      var opts = options || {}
      container.innerHTML = markup(!!opts.embedded)
      var draft
      var langKey = isZh() ? 'zh' : 'en'

      // 界面语言晚于插件挂载时，重新渲染文案（事件委托绑在 container 上，不受影响）
      function relabel() {
        var next = isZh() ? 'zh' : 'en'
        if (next === langKey) return
        langKey = next
        container.innerHTML = markup(!!opts.embedded)
        sync(draft)
      }

      function msg(text, err) {
        var node = container.querySelector('.ore-msg')
        if (!node) return
        node.textContent = text
        node.setAttribute('data-err', err ? 'on' : 'off')
      }
      function syncRadius(cfg) {
        var range = container.querySelector('input[type="range"][data-field="radius"]')
        if (range) {
          if (range.value !== String(cfg.radius)) range.value = String(cfg.radius)
          syncRange(range)
        }
        var num = container.querySelector('[data-num="radius"]')
        if (num && num.textContent !== String(cfg.radius)) num.textContent = String(cfg.radius)
      }
      function sync(cfg) {
        var checks = container.querySelectorAll('input[type="checkbox"][data-field]')
        for (var i = 0; i < checks.length; i++) {
          checks[i].checked = !!cfg[checks[i].getAttribute('data-field')]
        }
        var segs = container.querySelectorAll('.ore-seg[data-field]')
        for (var j = 0; j < segs.length; j++) {
          syncSeg(segs[j], cfg[segs[j].getAttribute('data-field')])
        }
        syncRadius(cfg)
        if (opts.onSync) opts.onSync(cfg)
      }
      function onField(event) {
        var el = event.target
        var field = el && el.getAttribute && el.getAttribute('data-field')
        if (!field) return
        if (el.type === 'checkbox') opts.store.update({ [field]: el.checked })
        else if (el.type === 'range') opts.store.update({ [field]: Number(el.value) })
      }
      function onClick(event) {
        var target = event.target
        if (!target || !target.closest) return
        var action = target.closest('[data-act]')
        if (action) {
          var act = action.getAttribute('data-act')
          if (act === 'close' && opts.onClose) opts.onClose()
          else if (act === 'reset') opts.store.update(DEFAULTS)
          return
        }
        var button = target.closest('.ore-seg button[data-v]')
        if (!button) return
        var containerSeg = button.parentElement
        var field = containerSeg.getAttribute('data-field')
        opts.store.update({ [field]: button.getAttribute('data-v') })
      }

      container.addEventListener('change', onField)
      container.addEventListener('input', onField)
      container.addEventListener('click', onClick)
      var unsubscribe = opts.store.subscribe(function (cfg, text, err, fields) {
        draft = cfg
        if (fields && fields.length === 1 && fields[0] === 'radius') return syncRadius(cfg)
        sync(cfg)
        msg(text, err)
        if (cfg.quickPanel && opts.onQuickPanelOn) opts.onQuickPanelOn()
      })

      return {
        refresh: opts.store.refresh,
        relabel: relabel,
        dispose: function () {
          unsubscribe()
          container.removeEventListener('change', onField)
          container.removeEventListener('input', onField)
          container.removeEventListener('click', onClick)
          container.innerHTML = ''
        },
      }
    }

    function apply(ctx, config) {
      var root = document.documentElement
      var store = createStore()
      // 只追加一个优先级更高的图标，关闭时保留宿主原有的深浅色链接。
      var favicon = document.createElement('link')
      favicon.rel = 'icon'
      favicon.type = 'image/png'
      favicon.href = '/api/dsh-ore-ui/assets/tex/favicon.png'
      function syncIcon() {
        if (root.getAttribute('data-ore-ui') === 'on' && root.getAttribute('data-ore-brand') === 'on') {
          if (!favicon.isConnected) document.head.appendChild(favicon)
        } else favicon.remove()
      }
      var iconObserver = new MutationObserver(syncIcon)
      iconObserver.observe(root, { attributes: true, attributeFilter: ['data-ore-ui', 'data-ore-brand'] })
      syncIcon()
      var slots = null
      if (ctx) {
        try {
          slots = ctx.slots || (typeof ctx.get === 'function' ? ctx.get('slots') : null)
        } catch (error) { slots = null }
      }
      var disposeSlot = null
      var ball = null
      var panel = null
      var quickForm = null
      var disposed = false

      function mountQuick() {
        if (ball) return
        ensureStyle('dsh-ore-ui-panel-style', PANEL_CSS)
        ball = document.createElement('button')
        ball.id = 'dsh-ore-ui-ball'
        ball.type = 'button'
        ball.textContent = 'O'
        ball.title = t('tip')
        ball.setAttribute('aria-label', t('tip'))
        ball.setAttribute('aria-haspopup', 'dialog')
        ball.setAttribute('aria-controls', 'dsh-ore-ui-panel')
        ball.setAttribute('aria-expanded', 'false')
        panel = document.createElement('div')
        panel.id = 'dsh-ore-ui-panel'
        panel.setAttribute('role', 'dialog')
        panel.setAttribute('aria-label', t('tip'))
        panel.hidden = true
        function setOpen(open) {
          panel.hidden = !open
          ball.setAttribute('aria-expanded', String(open))
          ball.setAttribute('data-open', open ? 'on' : 'off')
          if (open) {
            quickForm.relabel()
            quickForm.refresh()
            panel.scrollTop = 0
            panel.querySelector('.ore-x').focus({ preventScroll: true })
          } else if (!ball.hidden) ball.focus({ preventScroll: true })
        }
        function attach() {
          if (disposed || ball.parentNode) return
          document.body.appendChild(ball)
          document.body.appendChild(panel)
          quickForm = createForm(panel, {
            store: store,
            onSync: function (cfg) {
              ball.hidden = !cfg.quickPanel
              if (ball.hidden && !panel.hidden) setOpen(false)
            },
            onClose: function () { setOpen(false) },
          })
          ball.addEventListener('click', function () { setOpen(panel.hidden) })
          panel.addEventListener('keydown', function (event) {
            if (event.key !== 'Escape') return
            event.stopPropagation()
            setOpen(false)
          })
          store.refresh()
        }
        if (document.body) attach()
        else document.addEventListener('DOMContentLoaded', attach, { once: true })
      }

      // 插件设置页入口，关掉快捷面板也始终可用
      if (slots && typeof slots.inject === 'function' && typeof slots.register === 'function' &&
          React && React.createElement && React.useRef && React.useEffect) {
        function SettingsView(props) {
          if (props && props.view === 'summary') return null
          var ref = React.useRef(null)
          React.useEffect(function () {
            var host = ref.current
            if (!host) return
            ensureStyle('dsh-ore-ui-settings-style', SETTINGS_CSS)
            var ui = createForm(host, { store: store, embedded: true, onQuickPanelOn: mountQuick })
            ui.refresh()
            return function () { ui.dispose() }
          }, [])
          return React.createElement('div', { ref: ref, id: 'dsh-ore-ui-settings' })
        }
        disposeSlot = slots.inject('plugins.bundle.config', function () {
          return slots.register({ name: 'plugins.bundle.config', key: 'dsh-ore-ui' }, SettingsView)
        })
      }

      if (root.getAttribute('data-ore-quick') !== 'off') mountQuick()

      return function dispose() {
        disposed = true
        store.dispose()
        iconObserver.disconnect()
        favicon.remove()
        if (disposeSlot) { try { disposeSlot() } catch (error) { /* ignore */ } }
        if (quickForm) quickForm.dispose()
        if (ball) ball.remove()
        if (panel) panel.remove()
        var style = document.getElementById('dsh-ore-ui-style')
        if (style) style.remove()
        var panelStyle = document.getElementById('dsh-ore-ui-panel-style')
        if (panelStyle) panelStyle.remove()
        var settingsStyle = document.getElementById('dsh-ore-ui-settings-style')
        if (settingsStyle) settingsStyle.remove()
        for (var i = 0; i < ATTR_KEYS.length; i++) root.removeAttribute(ATTR_KEYS[i])
      }
    }

    var inject = []
    exports.apply = apply
    exports.inject = inject
    return module.exports
  },
})

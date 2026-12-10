# dsh-ore-ui

![Ore UI 亮色预览](docs/preview-hero.png)

把 DeepSeek Harness（DSH NEXT）的界面换成 Minecraft 基岩版 Ore UI 风格：中性灰阶面板、双层硬描边、像素小圆角、绿色强调。参考 `Ore_UI-ify_v1.1` 资源包与 [katorlys/OreUI](https://katorly.dev/OreUI/zh-CN/docs/) 的官方 token 表，通过 DSH 设计 token 落地，不改动应用本体。

**English:** Restyles DeepSeek Harness after Minecraft Bedrock's Ore UI — neutral grey panels, double hard outlines, pixel corners and a green accent — applied through DSH design tokens without patching the application itself.

- 仓库：<https://github.com/PleasantGoat17/dsh-ore-ui> · 许可：MIT · 目录分类：`ui` (UI Enhancements)
- 暗色预览：[docs/preview-dark.png](docs/preview-dark.png)

## 视觉映射

| Ore UI 特征 | 官方 token / 纹理 | 插件落地 |
| --- | --- | --- |
| 中性灰阶 | gray-10 `#f4f6f9` ~ gray-100 `#1e1e1f` | `--ore-*` 色板覆盖 `--dsw-alias-*` |
| 按钮底 | gray-70 `#48494a` / hover `#58585a` / disabled `#d0d1d4` | `--dsw-alias-button-*` |
| 五层斜面 | border / highlight / shadow / face / foreground | 2px 外框 + `inset 0 2px 0` 高光 + `inset 0 -4px 0` 底部阴影 |
| 深色表面文字 | `--ore-color-foreground: #ffffff` | `--ore-on-dark` 统一白字 |
| 绿色强调 | green-50 `#3c8527` / hover green-40 / shadow green-70 `#1d4d13` | 主按钮、焦点环、选中条、品牌角标 |
| 蓝 / 橙 | blue-20 `#2e6be5` / orange-20 `#d3791f` | `blue` / `amber` 方案 |
| 深色浮层 | neutral-surface-deep `#1e1e1f` / raised `#313233` | 代码块、tooltip、toast |
| 直角无渐变 | `--ore-size-unit: 2px` | `--dsw-radius-*` 统一 2px（可配 0-8），柔和阴影换硬描边 |
| 方块滚动条与槽位 | `scroller_background` / `slot` | 10px 直角滚动条、表格硬分隔线 |

色值全部取自 `oreui-web` 的 `dist/styles.css`：gray / green / blue / red / orange 系列与 `--ore-color-*` 语义 token；按钮参照其 `ore-button` 的 background / highlight / shadow / border / face-offset 五层结构，用 box-shadow 等价还原。

样式分三层：覆盖 `--dsw-alias-*` 设计 token 换色，用 `data-slot` / ARIA 选择器处理插槽，再按真实组件类名补硬描边与斜面。真实界面有两套类名：web frontend 的 CSS Modules（`_bubble_哈希_行号`）与 native-ui 的 Tailwind 语义类（`.bg-card` / `.border-input`），都已覆盖。

## 安装

### 方式一：DSH 插件市场（目录收录后可见）

在 DSH「设置 → 插件 → 发现 / 插件市场」搜索 `dsh-ore-ui` 一键安装。此项需等 [awesome-dsh-plugin](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin) 的收录 PR 合并后才生效；投稿材料与门槛见 [`market/README.md`](market/README.md)。

### 方式二：DSH CLI 从 GitHub 安装

```bash
dsh plugin --profile desktop add github:PleasantGoat17/dsh-ore-ui
```

### 方式三：克隆后本地安装

```bash
git clone https://github.com/PleasantGoat17/dsh-ore-ui.git
cd dsh-ore-ui
node scripts/install.mjs                 # 默认操作 ~/.dsh/profiles/desktop
node scripts/install.mjs <profile 目录>  # 或显式指定其它 profile
```

脚本流程，全部可回滚：

- 备份 `package.json`、`cordis.patch.yml`、`pnpm-lock.yaml` 为 `*.bak-ore-ui`
- `npm pack` 生成 tarball 放进 profile 目录
- 调用 DSH 自带 pnpm 执行 `add ./dsh-ore-ui-<version>.tgz --offline`，由它写 `dependencies` 与锁文件
- 复制插件到 `profiles/<name>/node_modules/dsh-ore-ui` 作为兜底
- 在 `dsh.profile.bundles` 与 `cordis.patch.yml` 末尾追加激活条目
- 复核 `dependencies` / `bundles` / `pnpm-lock.yaml` / `node_modules` 四处；锁文件缺项时补跑 `install --lockfile-only --offline`，仍不一致就报错退出

必须走官方 pnpm：插件管理器 `listBundles()` 用 `dependencies.includes(name)` 判定 installed，只写 `bundles` 会让插件在列表里不可见；手写 manifest 不更新锁文件，DSH 下次启动或切换其它插件时会按自己认识的已装包重建 manifest，把这个依赖清掉。这是「插件列表里看不到」和「装完又消失」的同一个根因。

重启 DSH NEXT 生效。

## 权限与隐私

- **不访问外部网络**：没有任何请求发往第三方服务，样式全部在本地生成。
- **不读取对话内容、用户文件、浏览器会话或凭据**：只在页面 `</head>` 前注入一段 CSS，并挂一张配置表单。
- **只读 / 写插件自身配置**：经 `configEditor.edit` 保存 `cordis.patch.yml` 里 `dsh-ore-ui` 条目的字段。
- **本地 loopback API**：`/api/dsh-ore-ui/ping` 与 `/api/dsh-ore-ui/config` 仅供本机调用，写操作拒绝非 loopback 请求。
- **会修改 profile manifest**：安装脚本写 `package.json` / `pnpm-lock.yaml` / `cordis.patch.yml`，并复制到 `node_modules/dsh-ore-ui`；`scripts/uninstall.mjs` 可完整回滚。不写入 DSH 应用安装目录，不改动任何内置文件。

## 配置

两个入口，同一份配置，改动自动保存并即时生效：

1. 右下角绿色像素方块「O」：全部字段，点开即改。
2. DSH「设置 → 插件 → Ore UI 界面增强」详情页里的配置卡片：同样字段，通过 `plugins.bundle.config` 插槽注册。

关掉「快捷面板」只隐藏右下角的「O」，**不会**让设置页消失。在插件详情页把「快捷面板」重新勾上即可恢复；若一时找不到入口，直接改 profile 的 `cordis.patch.yml` 也能救回来：

```yaml
- id: dsh-ore-ui
  config:
    quickPanel: true
```

改完重启 DSH NEXT。

| 字段 | 默认 | 含义 |
| --- | --- | --- |
| `enabled` | `true` | 总开关，关闭后所有 Ore 规则失效 |
| `theme` | `auto` | `auto` 跟随 DSH 明暗，`dark`/`light` 强制 |
| `accent` | `green` | `green` / `blue` / `amber` |
| `intensity` | `standard` | `subtle` 只换配色，`standard` 给主容器与真实组件加描边，`full` 再加按钮斜面与像素网格 |
| `radius` | `2` | 圆角像素，0 为纯直角 |
| `borders` | `true` | 双层硬描边 |
| `flatShadows` | `true` | 用描边替代柔和阴影 |
| `compact` / `brandMark` / `motion` | `false` / `true` / `true` | 紧凑、品牌角标、悬停过渡 |
| `quickPanel` | `true` | 右下角快捷面板 |

## 已修复

- 左上角深色块文字不可见：反色表面 token 曾被写成深色字，现统一 `--ore-on-dark` 白字，并对 wordmark / badges / toast / tooltip 加白字兜底。
- 关掉快捷面板后打不开设置页：`quickPanel` 现在只控制右下角「O」，`plugins.bundle.config` 始终注册。
- 插件列表不可见 / 装完又消失：改为官方 pnpm 安装并校验四处一致。
- 代码块 banner 里 `python` 等深色字看不见：banner / toolbar 底色曾取深色 `--ore-code`，与 `--dsw-alias-label-primary` 深字同色；现改用 `--ore-bg-l1/l2/l3` 浅底，`pre` 代码区仍保持 Ore UI 深底白字。
- 右下角快捷面板整体掉皮（白底、衬线字、无定位）：`FORM_RULES` 里写 `#{S}`，而 `formCss()` 传入的已带 `#`，拼出 `##dsh-ore-ui-panel` 无效选择器，浏览器丢掉整段表单 CSS；现改为裸 `{S}`，并让 `ensureStyle` 在已存在时校验 `textContent`，热重载残留旧样式可自愈。
- 「对话」tab 出现 L 形残缺绿框：两个原因叠加——插件用全局 `:focus-visible` 外扩 `outline-offset: 1px` 覆盖了 DSH 原生 `outline-offset: -2px` 内缩焦点环，被父容器裁切后只剩左 / 下；同时「选中态」规则含裸 `[aria-selected="true"]`，给选中的 tab 加了 3px 绿色左条。现删掉全局伪类覆盖，焦点环交回 DSH 原生内缩环（`--dsw-focus-ring-color` 仍跟随强调色）；选中态收窄到列表 / 菜单 / 侧栏，不再碰 tab。

## 工作原理

`index.js`（host 半部）用 `webServer.tapIndex` 在 `</head>` 前注入 `<style id="dsh-ore-ui-style">`，同时把配置写到 `<html>` 的 `data-ore-*` 属性。样式在任何应用脚本运行前就位，无闪烁。

`lib/client.js`（client 半部）通过 `window.__ModuleLoader__` 注册。除了右下角快捷面板，还用 `ctx.get('slots')` 往 `plugins.bundle.config` 注册一张设置卡片，key 为包名 `dsh-ore-ui`；两者复用同一份表单逻辑。快捷面板的开关只控制那个「O」是否显示，不控制设置页，所以关掉后仍能改回来。设置卡片把快捷面板重新打开时会即时挂回按钮，无需刷新。

`/api/dsh-ore-ui/ping` 返回版本与 `configEditor` 可用性，用于诊断。写操作仅接受 loopback 请求。

## 验证

```bash
node scripts/selfcheck.mjs
node --check index.js
node --check lib/theme.js
node --check lib/client.js
node -e "import('./lib/theme.js').then(m=>console.log(m.buildCss({}).length, m.transformIndex('<html lang=\"en\"><head></head><body></body></html>',{}).includes('data-ore-ui')))"
```

安装后可在浏览器打开 `http://127.0.0.1:<port>/api/dsh-ore-ui/ping` 检查宿主半部是否激活。`docs/preview.html` 是 27 种配置组合的交互预览，内含四个定点验证区：`#darkcheck`（深色表面白字）、`#codecheck`（代码 banner 深字 / 代码区白字）、`#panelcheck`（快捷面板皮肤）、`#tabcheck`（对话 tab 选中态与内缩焦点环，不应出现 L 形绿框）。`docs/preview-light.png` / `docs/preview-dark.png` 是亮暗全页截图，`docs/preview-tabcheck.png` / `docs/preview-tabcheck-dark.png` 是「对话」tab 修复的亮暗定点复核图。

## 回滚

```bash
node scripts/uninstall.mjs
```

脚本优先还原 `*.bak-ore-ui` 备份（含锁文件）；无备份时清理 `bundles`、`dependencies` 与 patch 条目，删除 `node_modules/dsh-ore-ui` 和 profile 内的 tarball。若锁文件未能还原，按提示补跑一次 `dsh plugin --profile desktop install`。

重启 DSH NEXT 即恢复。插件不写入应用安装目录，不改动任何 DSH 内置文件。

## 目录收录

`market/` 存放向 [awesome-dsh-plugin](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin) 投稿的单文件 YAML、PR 正文与门槛自检表。收录后本插件才会出现在 DSH 插件市场的搜索结果里；仓库需为公开、带 `dsh-plugin` topic、且创建满 1 天。

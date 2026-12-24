# dsh-ore-ui

<p align="center">
  <img src="assets/icon-180.png" width="96" height="96" alt="dsh-ore-ui">
</p>

<p align="center">
  <b>把 DeepSeek Harness 换成 Minecraft 基岩版 Ore UI 风格</b><br>
  中性灰阶 · 双层硬描边 · 像素小圆角 · 绿色强调
</p>

<p align="center">
  <a href="https://github.com/PleasantGoat17/dsh-ore-ui/stargazers"><img alt="stars" src="https://img.shields.io/github/stars/PleasantGoat17/dsh-ore-ui?style=flat-square&label=stars&color=3c8527&labelColor=48494a"></a>
  <a href="https://github.com/PleasantGoat17/dsh-ore-ui/commits/main"><img alt="last commit" src="https://img.shields.io/github/last-commit/PleasantGoat17/dsh-ore-ui?style=flat-square&label=last%20commit&color=3c8527&labelColor=48494a"></a>
  <a href="https://github.com/PleasantGoat17/dsh-ore-ui/issues"><img alt="issues" src="https://img.shields.io/github/issues/PleasantGoat17/dsh-ore-ui?style=flat-square&label=issues&color=3c8527&labelColor=48494a"></a>
  <img alt="version" src="https://img.shields.io/badge/version-1.2.0-3c8527?style=flat-square&labelColor=48494a">
</p>

<p align="center">
  <img alt="license" src="https://img.shields.io/badge/license-custom%20source--available-3c8527?style=flat-square&labelColor=48494a">
  <img alt="notify" src="https://img.shields.io/badge/license-derivative%20%26%20commercial%20must%20notify-1d4d13?style=flat-square">
  <img alt="platform" src="https://img.shields.io/badge/platform-DSH%20NEXT-4a7c59?style=flat-square">
  <img alt="node" src="https://img.shields.io/badge/node-%E2%89%A522.19-339933?style=flat-square&logo=nodedotjs&logoColor=white">
</p>

<p align="center">
  <img alt="style" src="https://img.shields.io/badge/style-Ore%20UI-3c8527?style=flat-square&labelColor=48494a">
  <img alt="screenshots" src="https://img.shields.io/badge/screenshots-6-3c8527?style=flat-square&labelColor=48494a">
  <img alt="selfcheck" src="https://img.shields.io/badge/selfcheck-212%20checks-3c8527?style=flat-square&labelColor=48494a">
  <img alt="category" src="https://img.shields.io/badge/category-ui-3c8527?style=flat-square&labelColor=48494a">
</p>

![Ore UI 亮色预览](docs/preview-hero.png)

把 DeepSeek Harness（DSH NEXT）的界面换成 Minecraft 基岩版 Ore UI 风格：中性灰阶面板、双层硬描边、像素小圆角、绿色强调。参考 `Ore_UI-ify_v1.1` 资源包与 [katorlys/OreUI](https://katorly.dev/OreUI/zh-CN/docs/) 的官方 token 表，通过 DSH 设计 token 落地，不改动应用本体。

**English:** Restyles DeepSeek Harness after Minecraft Bedrock's Ore UI — neutral grey panels, double hard outlines, pixel corners and a green accent — applied through DSH design tokens without patching the application itself.

> **许可提醒**：本项目为自定义源码可见协议，**二次开发或商用必须事先通知作者并取得确认**，详见 [LICENSE](LICENSE)。

<table>
<tr><td width="50%"><b>亮色</b><br><img src="docs/preview-light.png" alt="亮色全页"></td><td width="50%"><b>暗色</b><br><img src="docs/preview-dark.png" alt="暗色全页"></td></tr>
<tr><td><b>组件规范</b><br><img src="docs/preview-componentcheck.png" alt="组件状态矩阵"></td><td><b>二级页面</b><br><img src="docs/preview-subpage.png" alt="设置弹窗与插件页"></td></tr>
</table>

## 目录

- [视觉映射](#视觉映射)
- [安装](#安装)
- [配置](#配置)
- [权限与隐私](#权限与隐私)
- [工作原理](#工作原理)
- [验证](#验证)
- [回滚](#回滚)
- [目录收录](#目录收录)
- [许可](#许可)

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
| 方块滚动条 | `scroller_background` | 深色轨道 + gray-30 `#d0d1d4` 浅灰方块 thumb、10px 直角硬描边 |
| 分段选择器 | 创建新世界 游戏模式 / 难度 | 选中纯绿填充白字、未选中浅灰深字、2px 黑硬边紧贴、无斜面 |
| 组件状态矩阵 | 官方 checkbox / slider / select 规范图 | checkbox 五态；slider 10 格分段轨道、白色方块手柄、Focused 手柄白框、Disabled 全灰 |
| 开关 | 官方 Switch 36×20 | 方角轨道 + 白色方块 thumb，位移 16px，thumb 绝对定位不溢出 |
| 二级页面 | 设置弹窗 / 插件页 / 插件市场 / 模型页 | 硬描边面板、绿左条导航、分段页签、方角卡片与状态标签 |
| 丝滑动效 | 按钮按下与弹层出现 | hover 抬升、按下回弹、列表横移、卡片抬起、弹层 pop-in、开关弹性缓动；位移动画只走 transform / opacity，颜色补间仅限小型控件，60fps 不卡顿；`motion:false` 或系统减少动效时全部关闭 |

色值全部取自 `oreui-web` 的 `dist/styles.css`：gray / green / blue / red / orange 系列与 `--ore-color-*` 语义 token；按钮参照其 `ore-button` 的 background / highlight / shadow / border / face-offset 五层结构，用 box-shadow 等价还原。

样式分三层：覆盖 `--dsw-alias-*` 设计 token 换色，用 `data-slot` / ARIA 选择器处理插槽，再按真实组件类名补硬描边与斜面。真实界面有两套类名：web frontend 的 CSS Modules（`_bubble_哈希_行号`）与 native-ui 的 Tailwind 语义类（`.bg-card` / `.border-input`）——语义工具类只做去装饰，不画描边与斜面，因为这类类名常挂在透明布局容器上，描边会凭空长出多余的边。底部输入区另有内联 CSS Modules，按 `[data-composer-card]` 与 `button[aria-haspopup]` 定位，直接补方角与五层斜面。侧栏按 `GgXflG_*`（骨架 / 新会话 / 导航行 / 品牌行）、`_9dHiBa_*`（工作区头部 / 搜索 / 列表）、`Xp9Tqq_*`（项目行 / 会话行 / 时间）三组真实类名定位——`data-slot="sidebar"` 是插槽注册名，不是 DOM 属性。

二级页面（设置弹窗、插件页、插件市场、模型页、插件清单）的类名是第三种格式：`前缀_名称`，例如 `Vn-AbG_panel`、`ksE2Aa_card`、`rUtOgW_marketButton`、`WbUi7W_input`、`bLki0W_card`。它们由各子包自己在运行时注入 `<style data-plugin-css>`，因此必须按真实前缀逐类命中，不能用 `[class*="_card_"]` 这类通配去猜——通配只匹配 web frontend 的 `_名称_哈希` 形态，对 `前缀_名称` 完全失效。

加硬描边的规则一律配 `box-sizing: border-box`：组件原始尺寸多为固定宽高（如插件图标容器 40×40、开关轨道 36×20），只加边框不改盒模型会让外尺寸涨 4px，把内部图标与分段指示器挤偏。

原生控件另按官方状态矩阵落地：`input[type="checkbox"]` / `radio` 的 Normal / Hovered / Focused / Pressed / Disabled 五态，`select` 固定浅灰面深字，`range` 10 格分段轨道、绿色已填充配浅灰未填充、白色方块手柄、Focused 手柄白框、Disabled 全灰，滚动条伪元素统一深轨浅块。滑块填充长度由 `--ore-range` 变量驱动，不依赖浏览器原生 accent 绘制。面板与设置页的分段控件按「创建新世界」规范改为纯绿选中态。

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

安装走 DSH 自带 pnpm，以同步 `dependencies` 与锁文件，保证插件在插件列表中可见。

重启 DSH NEXT 生效。

## 权限与隐私

- **不访问外部网络**：没有任何请求发往第三方服务，样式与字体全部在本地加载。
- **不读取对话内容、用户文件、浏览器会话或凭据**：只在页面 `</head>` 前注入一段 CSS，并挂一张配置表单。
- **只读 / 写插件自身配置**：经 `configEditor.edit` 保存 `cordis.patch.yml` 里 `dsh-ore-ui` 条目的字段。
- **本地静态资源**：字体与 vanilla 贴图随插件打包在 `assets/`，由 `/api/dsh-ore-ui/assets/*` 白名单路由读取插件自己的文件，不接收请求方指定的路径，也不读取用户目录。
- **本地 loopback API**：`/api/dsh-ore-ui/ping` 与 `/api/dsh-ore-ui/config` 仅供本机调用，写操作拒绝非 loopback 请求。
- **会修改 profile manifest**：安装脚本写 `package.json` / `pnpm-lock.yaml` / `cordis.patch.yml`，并复制到 `node_modules/dsh-ore-ui`；`scripts/uninstall.mjs` 可完整回滚。不写入 DSH 应用安装目录，不改动任何内置文件。

## 字体与图标

插件开启后默认替换界面字体：

- 英文、数字优先使用 **Mojangles**（`assets/fonts/mojangles.otf`）；Mojangles 只有 65 个 ASCII 字形，凡是它支持的就用它。
- 其余字符（中文、标点、符号等）由 **Unifont**（`assets/fonts/unifont.otf`）兜底。CSS 的逐字符回落顺序即 `Mojangles → Unifont → 系统字体`。
- 字体在 `<html>` 上覆盖 DSH 的 `--dsh-font-family-*` 默认值；若你在 DSH 原生设置里自定义过字体，仍以你的自定义为准。

侧栏、新会话页、聊天运行状态和浏览器标签页使用蓝色像素鲸鱼，品牌字标保留 DeepSeek HARNESS。关闭「品牌角标」可恢复原标志，功能图标仍按像素风格显示。关闭「启用」可恢复 DSH 原生界面。

![像素鲸鱼、字标与功能图标](docs/preview-icons.png)

105 枚图标覆盖会话、工作区、工具、权限、设置和插件等界面。齿轮、放大镜、书等取自本机基岩版 vanilla 的 `textures/ui` 和 `textures/items`，其余图形按 16 × 16 网格补绘。图标打包在 `assets/tex/icons.png`，使用时无需安装游戏。

插件通过 `lib/icons.js` 匹配 DSH 内置 SVG。文件类型保留原标识，第三方插件自带图片、用户头像、聊天内容和动态用量图不会被整批替换。DSH 升级后，图形路径有变化的图标会显示原样。

重新生成图集时先安装开发依赖 `pngjs`，再运行 `node scripts/gen-icons.mjs "<vanilla/textures 目录>"` 和 `node scripts/gen-preview.mjs`。

## 配置

两个入口，同一份配置，改动自动保存并即时生效：

1. 右下角像素齿轮按钮：全部字段，点开即改。
2. DSH「设置 → 插件 → Ore UI 界面增强」详情页里的配置卡片：同样字段，通过 `plugins.bundle.config` 插槽注册。

关掉「快捷面板」只隐藏右下角的图标按钮，**不会**让设置页消失。在插件详情页把「快捷面板」重新勾上即可恢复；若一时找不到入口，直接改 profile 的 `cordis.patch.yml` 也能救回来：

```yaml
- id: dsh-ore-ui
  config:
    quickPanel: true
```

改完重启 DSH NEXT。

| 字段 | 默认 | 含义 |
| --- | --- | --- |
| `enabled` | `true` | 总开关，关闭后所有 Ore 规则失效 |
| `theme` | `auto` | `auto` 跟随 DSH 明暗，`dark`/`light` 强制；强制时同步 DSH 的 `body[data-ds-dark-theme]`，避免交付物卡片等按静态色渲染的组件取错底色 |
| `accent` | `green` | `green` / `blue` / `amber` |
| `intensity` | `standard` | `subtle` 只换配色，`standard` 给主容器与真实组件加描边，`full` 再加按钮斜面与像素网格 |
| `radius` | `2` | 圆角像素，0 为纯直角 |
| `borders` | `true` | 双层硬描边 |
| `flatShadows` | `true` | 用描边替代柔和阴影 |
| `compact` / `brandMark` / `motion` | `false` / `true` / `true` | 紧凑、像素鲸鱼与字标（关闭后恢复原标志）、悬停/按压/弹层 60fps 过渡动画 |
| `quickPanel` | `true` | 右下角快捷面板 |

## 工作原理

`index.js`（host 半部）用 `webServer.tapIndex` 在 `</head>` 前注入 `<style id="dsh-ore-ui-style">`，同时把配置写到 `<html>` 的 `data-ore-*` 属性。样式在任何应用脚本运行前就位，无闪烁。

强制 `dark`/`light` 主题时，`index.js` 还会在 `</body>` 前注入 `<script id="dsh-ore-ui-theme-sync">`：把插件主题同步到 DSH 自己的 `body[data-ds-dark-theme]`，让交付物卡片等按该属性读取静态中性色的组件拿到正确的底色与文字对比；DSH 运行时切主题或插件改回 `auto` 时，脚本会跟随或把属性交还给 DSH。

`lib/client.js`（client 半部）通过 `window.__ModuleLoader__` 注册。除了右下角快捷面板，还用 `ctx.get('slots')` 往 `plugins.bundle.config` 注册一张设置卡片，key 为包名 `dsh-ore-ui`；两者复用同一份表单逻辑。快捷面板的开关只控制那个图标按钮是否显示，不控制设置页，所以关掉后仍能改回来。设置卡片把快捷面板重新打开时会即时挂回按钮，无需刷新。

`/api/dsh-ore-ui/ping` 返回版本与 `configEditor` 可用性，用于诊断。`/api/dsh-ore-ui/assets/*` 以 GET/HEAD 返回 `assets/` 白名单内的字体与图片。写操作仅接受 loopback 请求。

## 验证

```bash
node scripts/selfcheck.mjs
node --check index.js
node --check lib/theme.js
node --check lib/client.js
node -e "import('./lib/theme.js').then(m=>console.log(m.buildCss({}).length, m.transformIndex('<html lang=\"en\"><head></head><body></body></html>',{}).includes('data-ore-ui')))"
```

安装后可在浏览器打开 `http://127.0.0.1:<port>/api/dsh-ore-ui/ping` 检查宿主半部是否激活。`docs/preview.html` 是 27 种配置组合的交互预览，内含 `#componentcheck` 组件状态矩阵与滑块五态验证区、`#subpagecheck` 二级页面验证区、`#headerviewcheck` 会话页签与滚动按钮验证区、`#panelcheck` 分段选择器验证区。

仓库保留 7 张预览截图，`docs/preview-icons.png` 展示像素图标、`docs/preview-hero.png` 首屏、`docs/preview-light.png` / `docs/preview-dark.png` 亮暗全页、`docs/preview-componentcheck.png` / `docs/preview-componentcheck-dark.png` 组件规范亮暗定点、`docs/preview-subpage.png` 二级页面定点。所有侧栏、标题与气泡文案均为中性占位（`demo-workspace`、示例项目 A/B），不含任何真实项目或会话信息。

## 回滚

```bash
node scripts/uninstall.mjs
```

脚本优先还原 `*.bak-ore-ui` 备份（含锁文件）；无备份时清理 `bundles`、`dependencies` 与 patch 条目，删除 `node_modules/dsh-ore-ui` 和 profile 内的 tarball。若锁文件未能还原，按提示补跑一次 `dsh plugin --profile desktop install`。

重启 DSH NEXT 即恢复。插件不写入应用安装目录，不改动任何 DSH 内置文件。

## 目录收录

`market/` 存放向 [awesome-dsh-plugin](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin) 投稿的单文件 YAML、PR 正文与门槛核对表。收录后本插件才会出现在 DSH 插件市场的搜索结果里；仓库需为公开、带 `dsh-plugin` topic、且创建满 1 天。

## 许可

本项目采用**自定义源码可见协议**（非 MIT）。个人非商业使用、复制、修改与分发均免费；但以下两种情形**必须事先通知作者并取得书面确认**（GitHub Issue 回复或邮件均可作为记录）：

1. **二次开发** —— 基于本项目源码做修改、衍生、重写、拆分或合并，形成新作品或新发行版本，无论是否公开发布；
2. **商业使用** —— 将本项目或其衍生版本用于任何直接或间接获取经济利益的场景，包括随付费产品分发、作为付费服务的一部分、商业外包交付、在应用商店或插件市场以付费形式上架、作为商业产品依赖引入。

通知内容至少包含使用方名称、联系方式、使用场景、是否分发及分发渠道。衍生作品需保留协议原文并注明来源仓库；协议不授予商标或品牌使用权。

完整条款见 [LICENSE](LICENSE)。

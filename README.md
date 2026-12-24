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
  <img alt="version" src="https://img.shields.io/badge/version-1.3.0-3c8527?style=flat-square&labelColor=48494a">
</p>

<p align="center">
  <img alt="license" src="https://img.shields.io/badge/license-custom%20source--available-3c8527?style=flat-square&labelColor=48494a">
  <img alt="notify" src="https://img.shields.io/badge/license-derivative%20%26%20commercial%20must%20notify-1d4d13?style=flat-square">
  <img alt="platform" src="https://img.shields.io/badge/platform-DSH%20NEXT-4a7c59?style=flat-square">
  <img alt="node" src="https://img.shields.io/badge/node-%E2%89%A522.19-339933?style=flat-square&logo=nodedotjs&logoColor=white">
</p>

<p align="center">
  <img alt="style" src="https://img.shields.io/badge/style-Ore%20UI-3c8527?style=flat-square&labelColor=48494a">
  <img alt="screenshots" src="https://img.shields.io/badge/screenshots-7-3c8527?style=flat-square&labelColor=48494a">
  <img alt="UI variants" src="https://img.shields.io/badge/UI-27%20variants-3c8527?style=flat-square&labelColor=48494a">
  <img alt="category" src="https://img.shields.io/badge/category-ui-3c8527?style=flat-square&labelColor=48494a">
</p>

![Ore UI 亮色预览](docs/preview-hero.png)

为 DeepSeek Harness（DSH NEXT）提供 Ore UI 主题。设计参考 `Ore_UI-ify_v1.1` 资源包与 [Katorly 的 OreUI 组件库](https://katorly.dev/OreUI/zh-CN/docs/overview/)。插件使用 DSH 的主题变量和界面插槽，无需修改应用本体。

在本地打开[交互预览](docs/preview.html)，可切换亮暗主题、强调色和样式强度，体验模型菜单、文件变更、命令审批和任务开关。预览使用模拟数据，输入的消息和命令只在当前页面展示。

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

参照 OreUI 的[灰阶与强调色](https://katorly.dev/OreUI/zh-CN/docs/colors/)、[按钮](https://katorly.dev/OreUI/zh-CN/docs/buttons/button/)、[图标按钮](https://katorly.dev/OreUI/zh-CN/docs/buttons/icon-button/)和[滑块](https://katorly.dev/OreUI/zh-CN/docs/controls/slider/)调整各个状态。文字、实色按钮和浅色选区各有自己的配色，亮暗模式下分别检查对比度。

| 界面 | 样式与反馈 |
| --- | --- |
| 工作区与侧栏 | 灰阶面板、选中标记、搜索展开、会话行悬停与键盘焦点 |
| 对话与输入 | 用户气泡、代码块、附件、发送按钮、模型与权限菜单、上传进度 |
| 工具与审批 | 区分允许、拒绝和禁用状态，展开工具详情和问题选项时提供反馈 |
| 轨迹与文件 | 文件树、变更统计、增删行底色、轨迹页签、详情和右侧栏 |
| 文档与终端 | PDF 页边和缩放工具、表格公式警告、文档属性、终端焦点和错误状态 |
| 设置与扩展 | 统一设置导航、账号、模型预设、智能体、自动化任务、插件清单与市场 |
| 浮层与表单 | 分段选择、开关、复选框、单选框、滑块、弹窗、提示和通知 |

默认绿色按钮用 `#3c8527`，悬停时变为 `#52a535` 并切换为深色文字，按下时使用 `#2a641c`。蓝色和琥珀色也分别设置常态、悬停和按下配色。开关采用 36 × 20 像素轨道，滑块有分段刻度和方形手柄。

[主题变量](lib/theme.js)覆盖 DSH 的 `--dsw-alias-*` 与 `--dsw-specific-*`。[基础样式](lib/ore-ui.css)处理通用控件和工作区，[组件样式](lib/surfaces.css)按插槽、ARIA 角色和 DSH 的实际类名添加细节。DSH 更新后，类名变化的组件可能只继承基础配色。第三方插件独立渲染的页面也可能保留原样。

[动效](lib/motion.css)以位移、缩放和透明度为主，按压、切换、弹层入场的时长分别为 90、160 和 220 毫秒。展开右侧栏时先确定最终列宽，再让内容滑入，减少长对话和表格反复换行。拖动分隔条时跟随鼠标，通知沿用 DSH 的停留和关闭逻辑。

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
| `intensity` | `standard` | `subtle` 以配色、字体和基础控件为主，`standard` 增加面板、卡片和操作按钮的描边，`full` 进一步强化侧栏和按钮 |
| `radius` | `2` | 圆角像素，0 为纯直角 |
| `borders` | `true` | 双层硬描边 |
| `flatShadows` | `true` | 用描边替代柔和阴影 |
| `compact` / `brandMark` | `false` / `true` | 紧凑布局、像素鲸鱼与字标（关闭后恢复原标志） |
| `motion` | `true` | 悬停、按压、切换、展开和弹层动效。遵循系统的减少动态效果设置 |
| `quickPanel` | `true` | 右下角快捷面板 |

## 工作原理

`index.js`（host 半部）用 `webServer.tapIndex` 在 `</head>` 前注入 `<style id="dsh-ore-ui-style">`，同时把配置写到 `<html>` 的 `data-ore-*` 属性。样式在任何应用脚本运行前就位，无闪烁。

强制 `dark`/`light` 主题时，`index.js` 还会在 `</body>` 前注入 `<script id="dsh-ore-ui-theme-sync">`：把插件主题同步到 DSH 自己的 `body[data-ds-dark-theme]`，让交付物卡片等按该属性读取静态中性色的组件拿到正确的底色与文字对比；DSH 运行时切主题或插件改回 `auto` 时，脚本会跟随或把属性交还给 DSH。

`lib/client.js`（client 半部）通过 `window.__ModuleLoader__` 注册。除了右下角快捷面板，还用 `ctx.get('slots')` 往 `plugins.bundle.config` 注册一张设置卡片，key 为包名 `dsh-ore-ui`；两者复用同一份表单逻辑。快捷面板的开关只控制那个图标按钮是否显示，不控制设置页，所以关掉后仍能改回来。设置卡片把快捷面板重新打开时会即时挂回按钮，无需刷新。

`/api/dsh-ore-ui/ping` 返回版本与 `configEditor` 可用性，用于诊断。`/api/dsh-ore-ui/assets/*` 以 GET/HEAD 返回 `assets/` 白名单内的字体与图片。写操作仅接受 loopback 请求。

## 验证

使用 Node.js 22.19 或更高版本。在仓库根目录运行 `npm test` 检查样式、对比度、配置、注入和资源文件。修改主题或示例后，运行 `npm run preview` 更新 [docs/preview.html](docs/preview.html)。

浏览器回归测试使用本机浏览器，Windows 默认使用 Edge，其他平台默认使用 Chrome。可用环境变量 `ORE_BROWSER` 指定 Playwright 的浏览器通道，例如 `msedge` 或 `chrome`。

```bash
npm install --ignore-scripts --legacy-peer-deps --no-package-lock
npm run test:ui
node scripts/check-ui.mjs --screenshots
node scripts/bench-motion.mjs
```

- `test:ui` 检查 27 种主题组合、键盘操作、弹层、开关、窄窗口和减少动效模式。通过模拟宿主插槽和配置接口验证两份表单同步、连续修改、保存失败恢复和卸载清理。
- `--screenshots` 额外更新 7 张预览图。可重复传入 `--host-css=路径`，在客户端回归测试中加载本机 DSH 样式。
- 动效测试在包含 120 轮对话和 360 行表格的页面上滚动、开合侧栏并切换菜单。传入 `--baseline=旧版主题.css` 可交替测量新旧样式，`--host-css=路径` 可选。输出包括每秒动画回调次数、帧间隔的第 95 百分位和布局耗时。该测试衡量浏览器在模拟负载下的表现，实际显示帧率还受设备、桌面客户端和会话内容影响。

安装后可在本机打开 `http://127.0.0.1:<port>/api/dsh-ore-ui/ping` 检查插件版本和配置服务。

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

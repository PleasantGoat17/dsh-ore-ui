# 提交到 DSH 插件市场

本目录是**投稿材料**，不是插件本体。

## 为什么需要这一步

DSH 插件市场读的是 [awesome-dsh-plugin](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin) 维护的目录清单 `plugins.json`，不是实时 npm 搜索。收录方式只有一个：向该仓库提一个 PR，**只加一个 YAML 文件**。所以「在市场搜到」取决于该 PR 是否被合并。

发布到 npm 是可选的，不影响收录；本插件为 GitHub-only，不需要 npm 账号。

## 文件

| 文件 | 用途 |
| --- | --- |
| `entry.yml` | 投稿的唯一 YAML 内容，提交时落到 `data/plugins/PleasantGoat17__dsh-ore-ui.yml` |
| `PR-body.md` | PR 正文，含门槛核对表 |
| 本文件 | 运行手册 |

文件名规则：`owner__repo.yml`，本仓库即 `PleasantGoat17__dsh-ore-ui.yml`（CI 会校验 slug 必须由 `url` 推导出来）。

## 门槛（对照官方 `contributing.md`）

| 要求 | 说明 |
| --- | --- |
| `package.json` 声明 `dsh.bundle`，根目录有 `cordis.patch.yml` | 只声明 `dsh.client` 会被拒 |
| 仓库公开、有真实代码 | |
| 仓库创建满 1 天 | CI 检查 `created_at` |
| 仓库带 `dsh-plugin` topic | 在仓库 Settings 或 API 设置 |
| `url` 为 `https://github.com/owner/repo` | |
| `category` 属于允许值 | 本条目用 `ui` |
| `description.en` 必填、单行、以句号结尾 | |
| `icon` / `tarball` 必须在 GitHub 托管 | `icon` 用 `assets/icon-180.png`（180×180 PNG） |
| 一个 PR 最多 3 条、只加一个文件 | 不改生成的 README |
| 描述属实、分类贴切 | |
| 非纯依赖清单聚合包 | 自带真实 UI 行为 |
| 依赖指向原作者 | 仅 `@deepseek-ai/*` peerDependencies |
| 不在 YAML 里手写 `npm:` 字段 | 映射由 registry 自动采集 |

`description` 里若出现半角 `: ` 必须加引号，否则 YAML 会当成嵌套键；YAML 里不要写注释。

## 时间线

1. 仓库推到 GitHub、设为 public、加 `dsh-plugin` topic。
2. 创建满 24 小时后：提收录 PR。
3. 维护者人工审核：核对描述与代码、分类、是否与现有条目重复。
4. 合并后：目录重新生成 `plugins.json`，DSH 市场下次拉取即可搜到。

## Token 安全

- GitHub 已禁用账号密码做 git / API 认证，需要 classic PAT（权限 `repo`，用于创建仓库、设置 topic、推送、提 PR）。
- 通过 `DSH_GITHUB_TOKEN_FILE` 指向本地文件读取；token 不进对话、不进命令参数、不进日志、不写 remote。
- 用完到 <https://github.com/settings/tokens> 手动作废，并删除本地文件。
- `.gitignore` 已排除 `.github-token*` 与 `*.log`。

## 命令

```bash
# 1) 匿名预检（不需要 token，检查本地文件与仓库年龄/topic）
node scripts/submit-market.mjs --check

# 2) 创建公开仓库 + push + 设置 topic（不要求仓库年龄）
DSH_GITHUB_TOKEN_FILE=<本地 token 文件> node scripts/submit-market.mjs --publish

# 3) 仓库创建满 24h 后：提收录 PR
DSH_GITHUB_TOKEN_FILE=<本地 token 文件> node scripts/submit-market.mjs
```

token 也支持 `DSH_GITHUB_TOKEN` 环境变量，但**推荐用 `DSH_GITHUB_TOKEN_FILE` 指向本地文件**：token 不进对话、不进命令参数、不进日志、不写 remote。脚本在运行时把 token 拼进一次性 push URL（`x-access-token` Basic 认证），并对 git 输出脱敏，`origin` 始终保持无凭据的干净 URL。

`--publish` 会创建公开仓库（若尚不存在）、推送 `main`、设置 topic；正式投稿模式会设置 topic → fork 目录仓库 → 在分支 `add/dsh-ore-ui` 上写那一个 YAML → 开 PR → 打印 PR 链接。

## 如果被拒

- 分类被维护者改掉：不用改，官方说明「不会有人因为分类被打回」。
- 描述不准确被打回：改 `market/entry.yml` 的 `description` 后重提。
- 仓库未满 1 天：等 `created_at + 24h` 再跑 `--check` 与投稿。
- 需要 npm 下载量或进入 Discover 索引：另发 npm 包，并保证 `package.json.repository` 指回本仓库（已配置）。

Adds `PleasantGoat17/dsh-ore-ui` to UI Enhancements.

Single file added: `data/plugins/PleasantGoat17__dsh-ore-ui.yml`.

## Checklist / 门槛核对

- `package.json` declares `dsh.bundle` with `patch: ./cordis.patch.yml`, and `cordis.patch.yml` sits at the repository root. It is installable via `dsh plugin add`; it does not declare only `dsh.client`.
- The repository is public, has real code, and carries the `dsh-plugin` topic.
- The repository is at least 1 day old (CI checks `created_at`).
- Not a meta-package: the plugin ships its own generated theme CSS, a config schema, a host half, a client half and two loopback API endpoints rather than a list of other plugins.
- Dependencies point at their original authors: the only declared dependencies are `@deepseek-ai/*` peer dependencies.
- The description is factual and the `ui` category matches an interface restyle.
- One PR, at most 3 entries, one file. The two READMEs are generated, so they are not edited here.
- `screenshots.json` and `assets/icon-180.png` are declared in the plugin repository itself, as the current convention asks.

## What it does / 插件做什么

Restyles DeepSeek Harness after Minecraft Bedrock's Ore UI: neutral grey panels, double hard outlines, 2px pixel corners, and a green / blue / amber accent. Everything is tunable live from a bottom-right quick panel or from the plugin settings card registered on `plugins.bundle.config`.

It does not call any external service, does not read conversation content, local files, browser sessions or credentials, and does not exfiltrate anything. It injects one `<style>` before `</head>` and stores only its own configuration through `configEditor.edit`.

## Install / 安装

```bash
dsh plugin --profile desktop add github:PleasantGoat17/dsh-ore-ui
```

## Verification / 验证

`node scripts/selfcheck.mjs` covers 72 checks including CSS generation, config normalization, index injection idempotency, real DSH component selectors, client panel CSS, and market entry shape (`node scripts/submit-market.mjs --check`).

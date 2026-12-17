# Web 适配层定制清单（迁移期上游资产）

> **权威文件**：[`docs/web-customizations.json`](web-customizations.json)（`scripts/validate-customizations.mjs` 唯一读取源）。本页是生成视图，**只读**；修改请改 JSON 后跑 `node scripts/render-customizations-md.mjs`。
>
> **适用范围**：只记录迁移期 web/ UI/交互资产与 agegr/pi-web 上游之间的差异。不定义终局 AgentClient、AgentHost、gateway、worker 或 Agent Runtime 架构；终局以 [ADR-0011](adr/0011-poweri-web-agent-surface.md) 为准。
>
> **纪律**：定制优先新增独立文件（上游不存在的文件 → subtree pull 零冲突）；必须侵入上游文件的改动登记在 `intrusions`。

## 上游基线与落后量

| 项 | 值 |
|---|---|
| 上游仓库 | https://github.com/agegr/pi-web.git |
| 引入版本 | **v0.22.2**（发布 2026-08-12） |
| subtree squash / split | `a2d252698c34…` / `a2d252698c34…` |
| 上游最新（观测 2026-10-21） | **0.12.2**（发布 2026-10-15） |
| 落后量 | 0.8.9 → 0.12.2 共 21 个版本（含 4 个 minor：0.9/0.10/0.11/0.12） |
| 已执行升级演练 | 无（ticket 09 待执行） |

> **历史包袱**：2026-09-07 mirror（c852ee7）把一整代自研改动带入 web/ 但未登记：子代理体系、i18n（zh-TW）、设置面板重构、Web Push + PWA、模型选择器拆分、WSL/代理安全修正。本次补齐 88 条侵入登记 + 174 条独立新增登记。

## 侵入上游文件（14 条）

### PowerI 产品能力（3）：PowerI 产品能力：在上游共享文件里实现的产品功能（本应在 poweri/ 下，属待收敛项）

风险分布：高 0 / 中 3 / 低 0

| 文件 | 改动 | 风险 |
|---|---|---|
| `web/components/AppShell.tsx` | 应用更新 UI：侧栏设置按钮增加更新圆点与 title，挂载 useAppUpdate 守护实例（4s 空闲首查） | 中 |
| `web/components/ChatWindow.tsx` | 移除上游 NewSessionUpdateLink（查询 @agegr/pi-web，PowerI 下数据不对）；新会话首页版本号旁挂载 NewSessionUpdateBadge（有新版显示 ↑ vX，点击走与设置页相同的 upgrade 状态机），版本更新统一收敛到 设置 → 通用 →「版本与… | 中 |
| `web/components/SettingsPanel.tsx` | 常规设置末尾挂载 VersionUpdateSection（版本与更新）；常规 tab 增加应用更新圆点与 title | 中 |

### 品牌/PWA（11）：品牌与 PWA 形态：图标、离线页、视口变量

风险分布：高 0 / 中 0 / 低 11

| 文件 | 改动 | 风险 |
|---|---|---|
| `web/app/favicon.ico` | 由 branding/app/favicon.ico 覆盖为 PowerI 品牌图标（scripts/apply-branding.mjs 自动同步） | 低 |
| `web/app/globals.css` | 末尾追加 @import "./poweri-brand.css"; 引入居中 PowerI 首页 hero 品牌样式 | 低 |
| `web/app/layout.tsx` | 站点 title 与 appleWebApp.title 由 Pi Web 替换为 PowerI | 低 |
| `web/app/login/page.tsx` | 登录页 logo 换成动态 SVG 品牌图标 | 低 |
| `web/components/AppShell.tsx` | 应用壳顶栏与侧栏标题由 Pi Web 替换为 PowerI；顶栏背景改用 var(--bg) 与内容区同色 | 低 |
| `web/components/ChatWindow.tsx` | 首页 hero 标题由 Pi Web 替换为 PowerI，logo 换成动态 SVG 品牌图标（128x128 居中展示） | 低 |
| `web/package.json` | 包名由 @agegr/pi-web 替换为 @poweri/poweri-web，供 Tauri 壳更新检查与安装；test 脚本纳入 poweri/**/*.test.mjs | 低 |
| `web/public/icons/apple-touch-icon.png` | 由 branding/public/icons/apple-touch-icon.png 覆盖为 PowerI 品牌图标 | 低 |
| `web/public/icons/icon-192.png` | 由 branding/public/icons/icon-192.png 覆盖为 PowerI 品牌图标 | 低 |
| `web/public/icons/icon-512.png` | 由 branding/public/icons/icon-512.png 覆盖为 PowerI 品牌图标 | 低 |
| `web/public/offline.html` | 由 branding/public/offline.html 覆盖为 PowerI 离线页 | 低 |

## 独立新增文件（12 条，零冲突）

- **poweri/ 产品层**（9）：`poweri/components/AppUpdateDot.tsx`、`poweri/components/NewSessionUpdateBadge.tsx`、`poweri/components/VersionUpdateSection.tsx`、`poweri/hooks/useAppUpdate.ts`、`poweri/hooks/useAppUpdateBadge.ts`、`poweri/lib/app-update-badge.test.mjs`、`poweri/lib/app-update-badge.ts`、`poweri/lib/i18n.ts` …（完整列表见 JSON）
- **app/api/ 新增 API**（1）：`app/api/web-update/route.ts`
- **其它**（2）：`app/poweri-brand.css`、`public/icons/power-bot-brand-default.svg`

## 已知缺口（升级前必须先处理）

- intrusions 中 poweri-product 类（36 个文件，含 6 个 high）尚未收敛进 poweri/ 替换件机制，subtree pull 时仍需逐个人工合并
- bin/pi-web.js、bin/pi-web-options.js 属上游文件却已被产品能力侵入，与『不改上游 bin/』的约定冲突，待决策（迁移进 poweri/bin/ 或纳入可控侵入面）
- 上游 0.8.9→0.12.2 从未 pull，dry-run 预测尚未对真实上游 ref 运行过（需 fetch 上游对象）

## gateway/ 内改动（源仓库已冻结归档，无 pull 冲突面；仅记录）

上游：`https://gitlab.litta.cn/litta-power/poweri-gateway.git` dev f3a9406

| 文件 | 改动理由 |
|---|---|
| `gateway/pods.mjs` | fake provider 的 message_update 事件补 assistantMessageEvent（对齐真实 pi 事件形状）——v0.8.8 web 端 toClientAgentEvent 依赖该字段（本地 fake 验证链路） |
| `gateway/server.mjs` | fake 模式 /v1/chat 落盘会话 JSONL（sessionFileHost，首行 session header，SDK 导出/校验路径可用）；修复 localSessions 缺 import sessionListEntry 的隐藏 bug；localFiles/localFile 路径语义对齐 bridge（/workspace 前缀映射、未初始化目录返回空、递归输出对齐 /workspace/... 形状）——fake 是主测试缝 |

<!-- 生成命令：node scripts/render-customizations-md.mjs（源：docs/web-customizations.json） -->

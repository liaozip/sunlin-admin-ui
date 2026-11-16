<h1 align="center">sunlin-admin-ui · 燊霖数智前端项目</h1>

<p align="center">
 <img src="https://img.shields.io/badge/Vue-3.5.34-blue.svg" alt="Vue 3.5.34">
 <img src="https://img.shields.io/badge/Vite-8.1.4-purple.svg" alt="Vite 8.1.4">
 <img src="https://img.shields.io/badge/Element--Plus-2.13.7-green.svg" alt="Element Plus 2.13.7">
 <img src="https://img.shields.io/badge/TypeScript-6.0.3-blue.svg" alt="TypeScript 6.0.3">
 <img src="https://img.shields.io/badge/License-MIT-yellow.svg" alt="MIT">
</p>

**燊霖数智 · SunLin-DIT** 企业级单体开发底座的前端，配套后端 [sunlin-admin](https://github.com/liaozip/sunlin-admin)。基于开源项目 [yudao-ui-admin-vue3](https://github.com/yudaocode/yudao-ui-admin-vue3)（`v2026.10`，MIT 协议）二次开发，按月度 tag 长期跟版治理。

> **治理权威在后端仓**：账号体系、接口契约、通用治理规范（提交规范 / 上游跟随 SOP）以后端 `sunlin-admin/docs/governance/` 为准；本仓 `docs/governance/` 只记载前端特化项。

## 新手必读

- **环境**：Node.js 22+、pnpm 12+（强制 pnpm，勿用 npm/yarn；`pnpm` 裸命令在 workspace 下会报 `RECURSIVE`，一律用 `pnpm run <script>`）。
- **后端依赖**：需先启动 `sunlin-server`（默认 `http://127.0.0.1:48080`），前端只负责界面与路由。
- **本地开发地址**：`http://localhost:5173`（端口见 `.env` 的 `VITE_PORT`；局域网用 `http://10.126.126.2:5173`）。
- **默认账号**：`SunLin / SunLin@888`，租户「燊霖数智」（与后端初始数据一致，配置在 `.env`）。
- **服务化**：开发服务由用户级 systemd `sunlin-ui-dev` 托管，已 enable（开机自启 + `linger` 保活）。管理命令：`systemctl --user {status,restart,stop} sunlin-ui-dev`。

## 平台简介

本项目是**燊霖数智单体底座**的管理后台前端，采用 Vue 3 + Vite + Element Plus 技术栈，提供完整的 RBAC 权限体系、多租户、动态路由与常用中后台能力。

- **来源与裁剪**：基线锚定上游 `v2026.10`（commit `283486d`，tag `baseline/ui-1.0.0`）；按底座决策保留 system / infra / bpm / report / pay / ai（含 ai1）/ mp / im 共 8 个模块，移除 mall / member / erp / wms / crm / mes / hrm / fms / pms / oa / iot 等 11 个模块的上游代码与依赖残留。
- **品牌与合规**：界面标题统一为「燊霖数智 · SunLin-DIT」，工程名 / 配置前缀 / 包名统一为 `sunlin-*` / `sunlin.*` / `com.sunlin.dit`；MIT 协议要求的上游署名（`Created by 芋道源码`、第三方组件版权头）原样保留。
- **长期治理**：跟版走「临时分支 revert 品牌映射 → merge 上游 tag → apply 映射 → 残留扫描 → 验证 → 合入 main」流程，配套脚本与检查清单见「治理规范」。

## 技术栈（实测版本）

| 分类 | 组件 | 版本 |
|---|---|---|
| 框架 | Vue | 3.5.34（Composition API） |
| 构建 | Vite | 8.1.4（pnpm workspace） |
| UI | Element Plus | 2.13.7 |
| 语言 | TypeScript | 6.0.3 |
| 状态 / 路由 | Pinia / Vue Router | 3.0.4 / 5.0.6 |
| 国际化 | vue-i18n | 11.4.0 |
| HTTP | axios | 1.16.0 |
| 样式 | UnoCSS / Sass | 66.6.8 / 1.99.0 |
| 权限 / 表单 | 动态路由 + 指令鉴权 / form-create | — |

完整依赖见 `package.json`；版本与上游映射见 `docs/governance/version-map.md`。

## 开发工具

推荐 VS Code，配合以下插件（与上游工程约定一致）：

| 插件 | 作用 |
|---|---|
| Vue - Official | Vue + TypeScript 语言支持 |
| unocss / Iconify IntelliSense | 原子 CSS 与图标预览 |
| ESLint / Stylelint / Prettier | 代码检查与格式化（配置在仓库根目录） |
| i18n Ally | 国际化文案辅助 |
| DotENV | `.env` 文件高亮 |

## 内置功能

以下为本底座保留的能力（按模块目录归纳，仅列界面已实现的分组）：

### 系统功能（system）

用户、角色、菜单、部门、岗位管理；租户与租户套餐（SaaS）；字典、地区管理；短信 / 邮件的渠道、模板与日志；站内信（通知公告 / 模板 / 我的消息）；OAuth2 客户端与令牌、第三方社交登录绑定；登录日志、操作日志。

### 基础设施（infra）

代码生成（单表 / 主子表 / 树表）、表单构建、系统接口（Swagger）、参数配置、定时任务与日志、文件管理与文件配置、数据源配置；Druid / Redis / Java 应用 / SkyWalking 监控；WebSocket 示例；API 访问与错误日志。

### 工作流程（bpm）

流程模型与定义、流程表单、流程分类与用户分组；我的流程 / 待办 / 已办 / 抄送；流程实例管理与报告；流程表达式、流程监听器；OA 请假示例与简易流程设计器。

### 支付管理（pay）

商户与应用配置、支付订单、退款订单、回调通知、转账订单、钱包与收银台（支付渠道接入示例）。

### 数据报表（report）

报表设计器（基于 JimuReport）、大屏设计器（基于 GoView）。

### AI 大模型（ai / ai1）

AI 对话、AI 写作、AI 绘图、AI 音乐、思维导图、知识库、模型与 API Key 管理、AI 工作流；ai1 为 Spring AI 版（智能体 / 会话 / 技能 / MCP / 记忆）。

### 微信公众号（mp）

公众号账号、粉丝与标签管理、消息与模板消息、自动回复、菜单与素材、图文草稿与发表记录、数据统计。

### IM 即时通讯（im）

会话入口、好友 / 群组管理与即时通讯相关配置。

## 快速开始

```bash
# 环境：Node 22+ / pnpm 12+，并已启动后端 sunlin-server（48080）
git clone git@github.com:liaozip/sunlin-admin-ui.git && cd sunlin-admin-ui
pnpm install --registry=https://registry.npmmirror.com

pnpm run dev-server     # 开发服务（vite --mode dev，端口见 .env VITE_PORT）
pnpm run ts:check       # 类型检查（先删 node_modules/.cache/vue-tsc 避免增量缓存假阴性）
pnpm run build:dev      # 构建到 dist（大仓内存峰值高，先 rm -rf dist 规避安全删除拦截）
```

浏览器打开 `http://localhost:5173`，用默认账号登录。开发模式由 systemd 托管时，`pnpm run dev-server` 的端口以实际启动日志为准。

## 与后端的契约联动（必读）

1. **API 地址**：`.env.dev` 的 `VITE_BASE_URL` 指向后端 `sunlin-server`；跨机联调必须写**服务器 IP**（如 `http://10.126.126.2:48080`），写 `127.0.0.1` 会解析到客户端自身导致页面一直转圈。
2. **配置键硬联动**：`sunlin.im.*` 等前后端同名配置键由品牌脚本同步维护，跟版时前后端**必须同期合入同名上游 tag**，避免接口契约漂移。
3. **版本配对**：本仓 `baseline/ui-1.0.0` ↔ 上游 `v2026.10` ↔ 后端 `baseline/1.0.0`（上游 `v2026.10(jdk25)`）；详见 `docs/governance/version-map.md`。

## 目录结构

```
src/api/          接口封装（按模块）
src/views/        页面（按模块；Error/Home/Login/Profile 为通用页）
src/components/   通用组件；src/layout/ 布局；src/router/ 路由
src/store/        状态管理；src/locales/ 国际化；src/plugins/ 插件
src/config/       请求与全局配置；src/utils/ 工具；src/hooks/ 钩子
scripts/          brand-ui-core.py 品牌桥接脚本
docs/governance/  前端治理文档（初始化清单 / 版本映射 / 提交规范 / 补丁登记）
.claude/skills/   项目级代理技能（跟版 / 引入上游模块 / 品牌替换 / 死引用清理 / 残留扫描）
deploy/           部署产物（服务单元）
```

## 治理规范

1. **提交**：Conventional Commits + sign-off，详见 `docs/governance/commit-convention.md`。
2. **推送**：双仓同步 —— `origin`（GitHub 主仓）+ `origin-gitee`（Gitee 镜像），须在本仓目录显式执行（后端 `git-push-all.sh` 不可跨仓复用）。
3. **品牌桥接**：`scripts/brand-ui-core.py`（apply / revert 双向幂等，跟版 merge 后重放；作者署名与治理文档受保护机制豁免）。
4. **跟版 / 引入模块**：优先使用 `.claude/skills/` 中的 `upstream-sync` / `upstream-module-import`，约定与硬约束见各 `SKILL.md` 与根目录 `AGENTS.md`。
5. **补丁登记**：对上游缺陷的修复先登记 `docs/governance/patch-registry.md`（与后端补丁表联动，如字典接口 P-001）。
6. **残留扫描**：`promo-scrub` 确保无上游演示数据与推广信息回流；`dead-code-cleanup` 保证模块裁剪无死引用。

## 上游项目与许可

- 本项目基于 [yudao-ui-admin-vue3](https://github.com/yudaocode/yudao-ui-admin-vue3)（芋道源码，MIT License）构建，页面与组件体系沿用其成果，在此致谢。
- 本仓库沿用 [MIT License](LICENSE)，协议文件保持上游原样；上游署名与第三方版权头属于合规保留，不在清理范围。

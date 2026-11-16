<div align="center">
  <img src="docs/assets/banner.svg" alt="SunLin-Admin UI · 燊霖数智中后台管理端" width="100%">
</div>

<p align="center">
  <img height="20" alt="Vue 3.5.34" src="https://img.shields.io/badge/Vue-3.5.34-42B883?style=flat-square&amp;labelColor=0B1220&amp;logo=vuedotjs&amp;logoColor=white">
  <img height="20" alt="Vite 8.1.4" src="https://img.shields.io/badge/Vite-8.1.4-646CFF?style=flat-square&amp;labelColor=0B1220&amp;logo=vite&amp;logoColor=white">
  <img height="20" alt="Element Plus 2.13.7" src="https://img.shields.io/badge/Element%20Plus-2.13.7-409EFF?style=flat-square&amp;labelColor=0B1220">
  <img height="20" alt="TypeScript 6.0.3" src="https://img.shields.io/badge/TypeScript-6.0.3-3178C6?style=flat-square&amp;labelColor=0B1220&amp;logo=typescript&amp;logoColor=white">
  <img height="20" alt="Pinia 3" src="https://img.shields.io/badge/Pinia-3-FFD859?style=flat-square&amp;labelColor=0B1220">
  <img height="20" alt="License MIT" src="https://img.shields.io/badge/License-MIT-EAB308?style=flat-square&amp;labelColor=0B1220">
</p>

<p align="center">
  <b>Vue 3 + Vite + Element Plus · 权限、多租户与动态路由开箱即用</b><br>
  <sub>基线 <code>baseline/ui-1.0.0</code> ← yudao-ui-admin-vue3 <code>v2026.10</code> @ <code>283486d</code> · 开发端口 <code>:5173</code> · 后端 <code>sunlin-server:48080</code></sub>
</p>

---

## ▍ 01 · 项目定位

**SunLin-Admin UI** 是燊霖数智单体底座的管理后台前端，与后端 [sunlin-admin](https://github.com/liaozip/sunlin-admin) 配套。采用 Vue 3 + Vite + Element Plus 技术栈，提供 RBAC 权限、多租户、动态路由、字典与国际化等中后台基础能力，按月度上游 tag 长期跟版治理。

- **契约优先** —— 接口地址、配置键、版本号与后端硬联动；前后端必须同期合入同名上游 tag。
- **工程优先** —— 类型检查 0 错误是删除 / 重构的唯一提交门槛；构建、开发、检查全部走具名脚本。
- **合规优先** —— 上游 MIT 署名与第三方版权头原样保留；演示数据与推广信息由扫描技能常态化拦截。

> **治理权威在后端仓**：账号体系、API 契约、提交规范与跟版 SOP 以 `sunlin-admin/docs/governance/` 与后端 `AGENTS.md` 为准；本仓 `docs/governance/` 只记载前端特化项。

## ▍ 02 · 核心能力

| 业务域 | 关键页面与能力 |
|---|---|
| `system` | 用户 / 角色 / 菜单 / 部门 / 岗位 / 字典 / 地区；租户与租户套餐；短信与邮件渠道、模板、日志；站内信；OAuth2 客户端与令牌、社交登录绑定；登录与操作日志 |
| `infra` | 代码生成（单表 / 主子表 / 树表）、表单构建、系统接口、参数配置、定时任务、文件管理与文件配置、数据源配置；Druid / Redis / Java / SkyWalking 监控；WebSocket 示例；API 访问与错误日志 |
| `bpm` | 流程模型与定义、流程表单、分类与用户分组；我的流程 / 待办 / 已办 / 抄送；实例管理与报告；表达式、监听器；OA 请假示例与简易设计器 |
| `report` | 报表设计器（JimuReport）、大屏设计器（GoView） |
| `pay` | 商户与应用配置、支付 / 退款 / 转账订单、回调通知、钱包与收银台 |
| `mp` | 公众号账号、粉丝与标签、消息与模板消息、自动回复、菜单与素材、图文草稿与发表记录、数据统计 |
| `im` | 会话入口、好友 / 群组管理与即时通讯配置 |
| `ai` · `ai1` | AI 对话 / 写作 / 绘图 / 音乐 / 思维导图 / 知识库 / 模型与 API Key / 工作流；`ai1` 为 Spring AI 版（智能体 / 会话 / 技能 / MCP / 记忆） |

## ▍ 03 · 技术架构

```text
┌─ BROWSER        Vue 3.5.34 · Vite 8.1.4 · Element Plus 2.13.7
│
├─ ROUTER         动态路由 · 指令鉴权 · 菜单与权限驱动
│
├─ VIEWS          8 个业务域页面 · layout · 通用组件
│
├─ STORE / HOOKS  pinia · 字典缓存 · 主题 · i18n
│
└─ API            axios 封装 · Token / 租户注入 → :48080
```

请求链路自上而下：页面只调用 `src/api` 的封装函数，Token 与租户信息由请求层统一注入；路由与菜单由后端下发的权限数据驱动，不在前端硬编码。

## ▍ 04 · 技术栈

**运行环境**：Node.js 22+（`package.json` 要求 `>= 20.19.0`）、pnpm 8.6+（强制 pnpm，禁用 npm / yarn）。

| 组件 | 版本 | 组件 | 版本 |
|---|---|---|---|
| Vue | 3.5.34 | Vite | 8.1.4 |
| Element Plus | 2.13.7 | TypeScript | 6.0.3 |
| Pinia | 3.0.4 | Vue Router | 5.0.6 |
| vue-i18n | 11.4.0 | axios | 1.16.0 |
| UnoCSS | 66.6.8 | Sass | 1.99.0 |

权限走「动态路由 + 指令鉴权」，表单由 form-create 驱动。完整依赖见 `package.json`；版本与上游映射见 `docs/governance/version-map.md`。

**开发工具（VS Code）**：Vue - Official · unocss / Iconify IntelliSense · ESLint / Stylelint / Prettier · i18n Ally · DotENV。配置随仓库提供，无需额外设置。

## ▍ 05 · 快速开始

```bash
# 0 · 前置：Node 22+ / pnpm 8.6+，后端 sunlin-server 已监听 :48080
git clone git@github.com:liaozip/sunlin-admin-ui.git && cd sunlin-admin-ui
pnpm install --registry=https://registry.npmmirror.com

# 1 · 开发服务（vite --mode dev）
pnpm run dev-server        # http://localhost:5173，端口取 .env 的 VITE_PORT
# systemd 托管时：systemctl --user restart sunlin-ui-dev

# 2 · 类型检查（唯一提交门槛，先清增量缓存）
rm -rf node_modules/.cache/vue-tsc
pnpm run ts:check

# 3 · 构建
pnpm run build:dev         # 产物 dist/；内存峰值高，可先停 sunlin-ui-dev
```

> `pnpm` 裸命令在 workspace 下会报 `RECURSIVE` 错误，**一律使用 `pnpm run <script>`**。
> `src/types/auto-imports.d.ts` 与 `auto-components.d.ts` 由 vite 运行时生成且未提交；fresh clone 首次类型检查前需先跑一次 `pnpm run dev-server`。

浏览器打开 `http://localhost:5173`，使用默认账号 `SunLin / SunLin@888`（租户「燊霖数智」，与后端初始数据一致）。

## ▍ 06 · 目录结构

```text
sunlin-admin-ui/
├── src/api/             接口封装（按模块）
├── src/views/           页面（system / infra / bpm / report / pay / mp / im / ai / ai1）
├── src/components/      通用组件
├── src/layout/          布局与导航
├── src/router/          动态路由与路由守卫
├── src/store/           pinia 状态
├── src/locales/         国际化文案
├── src/plugins/         插件注册
├── src/config/          请求与全局配置
├── src/utils/           工具函数
├── src/hooks/           组合式钩子
├── src/directives/      权限指令
├── scripts/             brand-ui-core.py 品牌桥接唯一入口
├── docs/governance/     前端治理文档（初始化清单 / 版本映射 / 提交规范 / 补丁登记）
├── docs/assets/         README 品牌头图
├── .claude/skills/      5 个项目级代理技能
└── AGENTS.md            前端技术栈与禁令
```

## ▍ 07 · 工程治理

| 约束 | 事实与强制手段 |
|---|---|
| 提交 | Conventional Commits + `-s` sign-off |
| 类型 | 0 错误才可提交；先清 `vue-tsc` 缓存再 `ts:check` |
| 包管理 | 强制 pnpm 具名脚本，禁用裸 `pnpm dev` |
| 品牌 | `brand-ui-core.py` apply / revert 双向幂等 |
| 推送 | `origin` + `origin-gitee` 双推，本仓目录显式执行 |
| 扫描 | `promo-scrub` / `dead-code-cleanup` 常态化拦截 |
| 补丁 | 上游缺陷修复先登记 `patch-registry.md` |

> **已裁模块不得回归**：mall / member / erp / wms / crm / mes / hrm / fms / pms / oa / iot，及其 `api`、枚举、路由、组件。
> **保护项**：文件头 `Created by 芋道源码`、`update by 芋艿`、joolun 版权头、MIT 出处引用，任何替换不得触碰。

**代理技能**（`.claude/skills/`）：`upstream-sync` · `upstream-module-import` · `brand-replace` · `dead-code-cleanup` · `promo-scrub`。

## ▍ 08 · 生态与版本

**版本配对**

| 层 | 本仓版本 | 上游基线 | 锚点 tag |
|---|---|---|---|
| 前端 | `sunlin-ui-v1.0.0` | yudao-ui-admin-vue3 `v2026.10` @ `283486d` | `baseline/ui-1.0.0` |
| 后端 | `sunlin-v1.0.0` | ruoyi-vue-pro `v2026.10(jdk25)` @ `67be917c` | `baseline/1.0.0` |

**与后端的契约联动（必读）**

| 契约 | 事实与风险 |
|---|---|
| API | `.env.dev` 的 `VITE_BASE_URL` 指向后端；跨机必须写**服务器 IP**，写 `127.0.0.1` 会解析到客户端自身，页面一直转圈 |
| 配置 | `sunlin.im.*` 等键前后端同名；跟版不同期合入 → 接口契约漂移（IM、字典结构硬联动） |
| 端口 | 前端 `5173`（`.env` `VITE_PORT`）· 后端 `48080`，变更须同步文档与环境变量 |

仓库：GitHub 主仓 `git@github.com:liaozip/sunlin-admin-ui.git`；Gitee 镜像 `origin-gitee`。后端仓 [sunlin-admin](https://github.com/liaozip/sunlin-admin)（私有仓，同时镜像 Gitee）。

## ▍ 09 · 致谢与许可

本项目基于 [yudao-ui-admin-vue3](https://github.com/yudaocode/yudao-ui-admin-vue3)（芋道源码，MIT License）构建，页面与组件体系沿用其成果，在此致谢；上游演示数据、推广信息与外链已按 MIT 合规边界清理。

本仓库沿用 [MIT License](LICENSE)，协议文件保持上游原样；上游署名与第三方版权头属于合规保留，不在清理范围。

<h1 align="center">sunlin-admin-ui · 燊霖数智前端项目</h1>

<p align="center">
 <img src="https://img.shields.io/badge/Vue-3.5.34-blue.svg" alt="Vue 3.5.34">
 <img src="https://img.shields.io/badge/Vite-8.1.4-purple.svg" alt="Vite 8.1.4">
 <img src="https://img.shields.io/badge/Element--Plus-2.13.7-green.svg" alt="Element Plus 2.13.7">
 <img src="https://img.shields.io/badge/License-MIT-yellow.svg" alt="MIT">
</p>

**燊霖数智 · SunLin-DIT** 后端项目 [sunlin-admin](https://github.com/liaozip/sunlin-admin) 的配套管理后台前端，基于开源项目 [yudao-ui-admin-vue3](https://github.com/yudaocode/yudao-ui-admin-vue3)（`v2026.10`，MIT 协议）二次开发与长期治理。

> **后端仓库（API 来源与治理权威）**：[sunlin-admin](https://github.com/liaozip/sunlin-admin) —— 账号体系、接口契约、通用治理规范（提交规范/上游跟随 SOP）以该仓 `docs/governance/` 为准；本仓 `docs/governance/` 只记载前端特化项。

## 技术栈（实测基线）

| 层 | 组件 | 版本 |
|---|---|---|
| 框架 | Vue | 3.5.34（CompositionAPI + TypeScript 6.0.3） |
| 构建 | Vite | 8.1.4（pnpm workspace） |
| UI | Element Plus | 2.13.7 |
| 状态/路由 | Pinia 3.0.4 / Vue Router 5.0.6 | |
| HTTP | axios | 1.16.0 |

## 与后端的契约联动（必读）

1. **API 地址**：`.env.dev` 的 `VITE_BASE_URL` 指向后端 `sunlin-server`（本地 `http://127.0.0.1:48080`，跨机联调写**服务器 IP**——127.0.0.1 会解析到客户端自身）。
2. **配置键硬联动**：`sunlin.im.*` 等前后端同名配置键由品牌替换脚本（`scripts/brand-ui-core.py`）同步维护，跟版时前后端**必须同期合入同名上游 tag**，否则接口契约漂移。
3. **默认账号**：`SunLin / SunLin@888`，租户「燊霖数智」（与后端 `system_users`/`system_tenant` 初始数据一致）。

## 快速开始

前置：Node 22+、pnpm 12+、后端 sunlin-server 已运行（48080）。

```bash
pnpm install --registry=https://registry.npmmirror.com   # 安装依赖
pnpm run dev-server        # 启动开发服务（vite --mode dev，端口见 .env VITE_PORT）
pnpm run build:dev         # 生产构建（大仓构建内存峰值高，参考 docs/governance/init-checklist.md 第 4 节）
```

## 治理规范

1. 提交遵循 Conventional Commits + sign-off（`docs/governance/commit-convention.md`）。
2. 推送双仓同步：`origin`（GitHub 主仓）+ `origin-gitee`（镜像）。
3. 品牌桥接：`scripts/brand-ui-core.py`（apply/revert 双向幂等，跟版 merge 后重放；作者署名注释受保护机制豁免）。
4. 对上游缺陷的修复必须先登记 `docs/governance/patch-registry.md`（与后端补丁表联动，如字典接口 P-001）。

## 上游项目与许可

- 本项目基于 [yudao-ui-admin-vue3](https://github.com/yudaocode/yudao-ui-admin-vue3)（芋道源码，MIT License）构建，组件与页面体系沿用其成果，在此致谢。
- 本仓库沿用 [MIT License](LICENSE)，协议文件保持上游原样。

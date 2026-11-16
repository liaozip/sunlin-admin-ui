# AGENTS.md — sunlin-admin-ui 代理协作约定

> 适用底座：sunlin-ui v1.0.0（基线 tag `baseline/ui-1.0.0` = 上游 v2026.10 @ 283486d，月度跟版）
> 最后校验：2026-11-16　责任人：liaozip
> 治理权威在后端仓 `sunlin-admin/docs/governance/`；前端特化项在本仓 `docs/governance/`（init-checklist / version-map / commit-convention / patch-registry）

## 技术栈（实测口径，勿凭上游文档想象）

Vue 3.5.34 · Vite 8.1.4 · Element Plus 2.13.7 · TypeScript 6.0.3 · pinia 3 · vue-router 5 · UnoCSS · pnpm(node 22)

## 目录约定

- 业务模块目录：`src/views/<模块>` + `src/api/<模块>`，成对存在；保留模块 8 个：system / infra / bpm / report / pay / ai / mp / im
- 共享层：`src/components`、`src/utils`、`src/layout`、`src/router`、`src/store`、`src/locales`
- `src/router/modules/remaining.ts`：上游 detail 页路由集中地（静态 import，删 views 前必查，断裂会卡加载页）
- `scripts/brand-ui-core.py`：品牌桥接唯一入口；`.claude/skills/`：代理技能；治理文档在 `docs/governance/`
- `src/types/auto-imports.d.ts`、`auto-components.d.ts`：vite/unplugin 运行时生成且**未提交**；fresh clone 首次 ts:check 前须跑一次 `pnpm run dev-server` 生成，否则满屏 TS2304

## 标识符映射（唯一一套，与后端仓一致）

| 上游 | 本仓 |
|---|---|
| `yudao-*`（工程/镜像名） | `sunlin-*` |
| `yudao.*`（配置键，如 im 段） | `sunlin.*` |
| `cn.iocoder.yudao`（后端包名引用） | `com.sunlin.dit` |
| 界面标题/正式文档署名 | 燊霖数智 · SunLin-DIT |
| 默认账号 | SunLin / SunLin@888（只存 `.env`，禁止硬编码进组件） |
| 数据库表前缀 / Token Header | 不替换 |

保护项（任何替换/清理不得触碰）：文件头 `Created by 芋道源码`、`update by 芋艿`、joolun 版权头、Pagination 出处注释、MIT 出处引用（README/docs/LICENSE）、`docs/governance/`。

## 禁止事项（均为已发生过的事故，勿再犯）

1. 禁止上游推广物进仓：doc-alert 标签、iocoder.cn 域名、第三方统计上报、硬编码演示账号、上游演示页（infra/demo、pay/demo）。跟版/引入模块后必跑 promo-scrub
2. 禁止回归已删模块（mall/member/erp/wms/crm/mes/hrm/fms/pms/oa/iot）及其 api、枚举、路由、组件
3. pnpm 必须具名命令：`pnpm run dev-server` / `pnpm run build:dev` / `pnpm run ts:check`（裸 `pnpm dev` 在 workspace 下报 RECURSIVE 错）
4. ts:check 前先 `rm -rf node_modules/.cache/vue-tsc`：增量缓存对"删文件后"场景是假阴性
5. 类型检查 0 错误是删除/重构的唯一提交门槛；禁止 `;` 串联"检查+提交"（会带病提交）
6. 严禁对已推送提交 `--amend`；双推在本仓目录显式执行（不可复用后端 `git-push-all.sh`，它内部会 cd 回后端仓）
7. build:dev 内存大（9000+ 模块）：可先 `systemctl --user stop sunlin-ui-dev`，结束再 start

## 命令速查

```bash
pnpm run dev-server          # 本地开发（.env VITE_PORT=5273）
pnpm run ts:check            # 类型检查（先清缓存）
pnpm run build:dev           # 构建
git push origin main && git push origin-gitee main   # 双推（tags 另需 --tags）
```

## 代理技能索引（.claude/skills/，每个 SKILL.md 自含触发词与不适用边界）

- upstream-sync：跟版合并上游月度 tag（revert→merge→apply 一键链）
- upstream-module-import：按需引入上游模块/子目录
- brand-replace：品牌映射重放与规则维护
- dead-code-cleanup：模块裁剪与死引用扫描
- promo-scrub：演示数据与推广信息残留扫描

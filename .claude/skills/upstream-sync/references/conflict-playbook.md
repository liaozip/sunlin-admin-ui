# 跟版合并冲突处理手册（上游 yudao-ui-admin-vue3 → sunlin-admin-ui）

> 供 upstream-sync SKILL.md 的冲突退出分支引用。原则：先解冲突再 apply，冲突一律解到"结构保留、命名回到上游态"（apply 步骤随后统一换成 sunlin 命名）。

## 常见冲突模式与解法

1. `src/views/**` 新页/改页（最大头）
   - 上游新增页面：保留上游原样（apply/promo-scrub 之后统一治理），禁止此时手工改命名或删 doc-alert（重复劳动且破坏 apply 幂等）
   - 双方同改一行：结构取上游、命名取上游，我方特化逻辑（如有）手工并回
2. `src/router/modules/remaining.ts`
   - 上游加路由：先原样并入，收尾用 `dead-code-cleanup` 检查其 import 的 views 是否要一并引入或裁剪
   - 我方已删路由块 vs 上游改动：以我方删除为准（已删模块不复活），删干净整个路由块
3. `src/locales/zh-CN.ts` / `en.ts`
   - 纯新增键直接并入；同键冲突取上游键名+我方品牌文案
4. `.env` / `.env.*`
   - 上游新变量：先原样并入，收尾由 promo-scrub/brand 检查（`.env*` 在品牌脚本覆盖面内）
5. `package.json` / lockfile
   - 依赖冲突以上游版本为准（跟版语义），lockfile 冲突直接 checkout theirs 后 `pnpm install` 重生成
6. `src/types/auto-components.d.ts` 等自动生成文件
   - 任意侧都行，收尾让 dev/build 重新生成或手动对齐

## 冲突态操作速查

- 放弃重来：`git merge --abort && git switch main && git branch -D sync/<tag>`
- 解完继续：`git add -A && git commit` → 跑脚本输出里的续跑命令
- 何时登记 patch-registry：若我方对上游文件做了**结构性**特化（非命名/非删推广），在 `docs/governance/patch-registry.md` 登记，跟版时人工重放

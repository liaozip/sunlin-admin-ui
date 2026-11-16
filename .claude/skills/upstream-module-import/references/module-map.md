# 模块清单与引入检查（upstream-module-import 参考）

> 适用底座：sunlin-ui v1.0.0　最后校验：2026-11-16　责任人：liaozip
> 决策权威：后端仓 `sunlin-admin/docs/governance/init-checklist.md`（模块治理）；本文件只做前端映射速查

## 保留模块（8 个，views/api 成对）

system / infra / bpm / report / pay / ai / mp / im
- ai 含 ai1-springai 子域（`src/views/ai`、`src/api/ai` 内 ai1 相关目录）
- pay 的 `MockChannelForm.vue` 是模拟支付渠道功能组件，保留

## 已删模块（11 个，禁止整目录回归）

mall / member / erp / wms / crm / mes / hrm / fms / pms / oa / iot
- 已同步删除：同名 `src/api/*`、`store/modules/mall`、`components/DiyEditor` 生态、`AppLinkInput`、Home/Index2.vue、member/iot/diy 图片、`utils/dict.ts` 与 `utils/constants.ts` 中对应枚举段
- 需要其中能力 → 走"按需引入子目录"流程，不是目录回归

## 引入检查清单（顺序执行）

1. 后端模块存在？（保留 8 个之外先停，对齐后端决策）
2. `import-module.sh` 提取的是**子目录**而非模块全集？
3. brand apply → promo-scrub --strict → scan-dead-refs.py → ts:check（清缓存）四步全绿
4. 菜单/权限：后端仓 `sql/` 增 menu 行（含 component 路径与 perms），前端无需手改路由表（动态路由）
5. 静态路由（remaining.ts）只在 detail 页需要直链时才加
6. 字典：新 DICT_TYPE 只补对应段，后端 `sql/` 需同步 system_dict_type/data

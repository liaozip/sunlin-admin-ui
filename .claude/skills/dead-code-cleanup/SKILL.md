---
name: dead-code-cleanup
description: 删除模块/组件/枚举后的死引用扫描与裁剪收尾；触发词：删除模块、清理死引用、裁剪裁剪收尾。不适用于业务功能改造与上游推广信息清理（用 promo-scrub）。
---

> 适用底座：sunlin-ui v1.0.0　最后校验：2026-11-16　责任人：liaozip
> 引用扫描必须全 src：只扫 views 会漏 layout/router/store/components（P-UI 系列已发生两次）

## 判定树

1) 删除目标按序裁剪：`src/views/<x>` → `src/api/<x>` → 路由（`router/modules/*`，尤其 remaining.ts 的静态 import 块）→ 枚举段（`utils/dict.ts`、`utils/constants.ts`）→ 独占组件目录
2) 每删一批即扫描（词边界，报告定义/引用文件清单）：

```bash
python3 .claude/skills/dead-code-cleanup/scripts/scan-dead-refs.py <标识符...> [--strict]
# 例: scan-dead-refs.py DiyEditor AppLinkInput member_point --strict
```

3) 命中清零后全量类型检查（增量缓存在删文件场景是假阴性）：

```bash
rm -rf node_modules/.cache/vue-tsc && pnpm run ts:check
```

4) `src/types/auto-components.d.ts` 残留已删组件声明 → 手动清对应行（或让 dev server 重生成）

## 硬约束

- 扫描一律词边界，禁止裸子串：`mes` 误配 message、`oa` 误配 load（已发生）
- ts:check 全量 0 错误是唯一提交裁判；禁止 `;` 串联"检查+提交"（曾带病提交一次）
- 生态型组件（如 DiyEditor）删除前先用扫描器确认引用闭包，牵连文件同批处理并在 commit body 记录决策

## 事故分支（仅列会出事的）

1. 删后页面卡加载页/循环刷新 → 九成是 remaining.ts 静态 import 断裂（vite 模块图断裂）：修掉对应路由块
2. ts:check 报 0 但运行时异常 → 缓存假阴性：确认 rm 了 `node_modules/.cache/vue-tsc` 再跑
3. 误删保留模块共享组件 → `git restore <file>` 回滚，用扫描器区分独占/共享引用后再决策
4. 枚举段删除后个别保留页用 DICT_TYPE 报 undefined → 该枚举被保留模块使用，回补该段而非整段保留

---
name: promo-scrub
description: 扫描并清理上游演示数据与推广信息残留；触发词：上游残留、推广清理、演示数据清理。不适用于 MIT 合规署名与治理文档（它们在白名单内）、也不适用于死引用裁剪（用 dead-code-cleanup）。
---

> 适用底座：sunlin-ui v1.0.0　最后校验：2026-11-16　责任人：liaozip
> 保留边界见根 `AGENTS.md`「保护项」；本 skill 不决定删什么业务代码，只管推广/演示物

## 判定树

1) 扫描（收尾闸门，跟版/引入模块后必跑）：

```bash
bash .claude/skills/promo-scrub/scripts/scan-promo.sh --strict
```

2) 对每条命中按类别处理：
   - doc-alert 标签/DocAlert 组件 → 删标签（含多行 `/>` 形态），组件目录存在则整删
   - iocoder.cn / YunaiV 域名与链接 → 注释改中性 example.com 或删句；功能 URL 改配置驱动（如 skywalking 页只从 `url.skywalking` 配置读）
   - 统计上报（hm.baidu/tongji）→ 删插件目录 + 引入行 + `.env` 键
   - 演示账号/演示页（admin123、infra/demo、pay/demo）→ 删演示页与 api；账号改读 `.env` 默认值
   - 占位符/上游作者字段（package.json author 等）→ 改为本仓信息
3) 清理后重跑扫描至 0 命中 → `rm -rf node_modules/.cache/vue-tsc && pnpm run ts:check` → 提交

## 硬约束

- 白名单不可清理：`Created by 芋道源码`、`update by 芋艿`、joolun 版权头、Pagination 出处注释、README/docs/LICENSE 的 MIT 出处、`docs/governance/`
- 功能性保留不算残留：Qrcode 扫码登录组件、MockChannelForm、Map 组件与 `VITE_BAIDU_MAP_KEY`（建议换自有 key 但不属推广）
- 删标签是物理删除：`.env` 的 DOCALERT 开关隐藏方案已废弃，跟版带回的新标签必须删而非配置隐藏

## 事故分支（仅列会出事的）

1. `<doc-alert` 多行形态（title/url 各占一行）没删净 → 扫描器已按跨行匹配报告，删时到 `/>` 止
2. 删 DocAlert 后 ts:check 报错 → `src/types/auto-components.d.ts` 里还有声明，同步删两处
3. 误清署名/版权头 → `git restore <file>` 立即回滚，该行在白名单
4. 枚举/字典段当作"推广"误删 → 枚举残留归 dead-code-cleanup 管，先跑引用扫描再删

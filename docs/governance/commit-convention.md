# 提交信息规范与签名规则（前端仓）

> 适用版本：自 sunlin-ui v1.0.0 起
> 权威来源：与后端仓 `sunlin-admin/docs/governance/commit-convention.md` **同一规范**（Conventional Commits + sign-off + 双推），本文仅列前端特化项
> 最后校验日期：2026-11-16
> 责任人：liaozip

## 前端特化规则

1. **type/scope 与后端一致**：`feat/fix/refactor/docs/chore/test/upstream`；scope 用前端领域名：`ui`（全局）、`login`、`layout`、`dict`、`router`、`build`、`brand` 等。
2. **双推**：与后端不同仓，推送必须在前端目录显式执行（后端 `scripts/git-push-all.sh` 内部 `cd` 回后端仓目录，**不可跨仓复用**）：

```bash
cd /home/liaozip/development/SunLin-Admin-UI
git push origin main && git push origin-gitee main
```

3. **脚本类改动**（`scripts/brand-ui-core.py`）随品牌相关提交一同提交，保持桥接脚本与实际替换状态一致。
4. 环境文件提交纪律：`.env`（品牌/端口等稳定值）提交；`.env.local`（个人覆盖）不提交。

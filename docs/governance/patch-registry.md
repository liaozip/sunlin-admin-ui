# 前端补丁登记表

> 适用版本：随 main 演进持续维护
> 字段定义：与后端仓 `sunlin-admin/docs/governance/patch-registry.md` 一致
> 最后校验日期：2026-11-16
> 责任人：liaozip

## 前端补丁的界定

- **品牌自有化**（工程名/标题/预填/LOGO/加载页）属于 fork 初始自有化，**不算补丁**，记录在 git 历史与 init-checklist。
- **补丁**=对上游缺陷的修复、对上游行为的适配性改动（如与后端联调必需的调整）。凡此类必须先登记本表。

## 与后端补丁的联动

| 前端补丁 | 依赖的后端补丁 | 说明 |
|---|---|---|
| （暂无） | 后端 P-001（dict simple-list 匿名放行） | 后端不修则前端启动拉字典 401 循环——**该问题由后端补丁解决**，前端无需改动 |

## 登记表

| 编号 | 涉及文件 | 改动原因 | 是否阻塞上游合并 | 替代方案 | 撤销条件 | 责任人 | 最后复核日期 | patch 文件 |
|---|---|---|---|---|---|---|---|---|
| P-UI-001 | tsconfig.json | 上游使用 TS6 已弃用配置（moduleResolution=node10、baseUrl）并依赖 ignoreDeprecations: "6.0" 压制——旧版 IDE 的 TS 服务不识别该值导致 tsconfig 报错。升级为 TS6 现代写法：moduleResolution=bundler、删 baseUrl（paths 值加 ./ 前缀）、删 ignoreDeprecations。ts:check 全量 0 错误 | 否（上游 tsconfig 变动时手工合并，单文件低频） | 保留上游旧写法 + 忽略 IDE 误报（但每次 IDE 打开均报错） | 上游自行升级 TS6 配置后撤销 | liaozip | 2026-11-16 | 内联 |

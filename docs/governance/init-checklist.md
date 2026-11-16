# 前端仓库初始化操作清单

> 适用版本：sunlin-ui v1.0.0（baseline/ui-1.0.0）
> 对照上游：yudao-ui-admin-vue3 `v2026.10`（commit `283486d`）
> 本地差异：品牌替换（43 文件）+ 加载页/LOGO/预填（见 git log）；结构与构建配置未动
> 最后校验日期：2026-11-16
> 责任人：liaozip

## 1. 与后端仓库的关系（必读）

- 后端主仓：`liaozip/sunlin-admin`（GitHub 私有，基线 `baseline/1.0.0` = 上游 ruoyi-vue-pro `v2026.10(jdk25)`）——**治理规范的权威文档在后端仓 `docs/governance/`**，本文档只记载前端特化内容，通用规则（提交规范/双推/跟版节奏）与后端保持一致。
- 来源澄清：上游**后端主仓的 `yudao-ui/` 目录只是占位 README**，完整前端代码在上游独立仓库 `yudaocode/yudao-ui-admin-vue3`；前端基线取该仓库 `v2026.10` tag——与后端基线同期月度发版，**版本严格配对**。
- 跟版节奏与后端同步：每季度取上游前端同期 tag，走「临时分支 `brand-ui-core.py revert` → merge 上游 tag → `apply` → 验证 → 合入 main」流程（同后端 SOP）。

## 2. 基线锚定与 remote 结构

```bash
# clone（Gitee 直连，HTTPS 到 github.com 主站本机不通）
git clone https://gitee.com/yudaocode/yudao-ui-admin-vue3.git SunLin-Admin-UI
cd SunLin-Admin-UI

# main 锚定上游 v2026.10 tag（注意：对 tag 打 tag 需解引用 commit）
git checkout -b main 'v2026.10^{}'
git -c user.name='liaozip' -c user.email='liaozip@users.noreply.github.com' \
  tag -f baseline/ui-1.0.0 'v2026.10^{}' -m '前端基线冻结：yudao-ui-admin-vue3 v2026.10'

# remote 结构（同后端）
git remote rename origin upstream-gitee
git remote add upstream-github https://github.com/yudaocode/yudao-ui-admin-vue3.git
git remote add origin git@github.com:liaozip/sunlin-admin-ui.git
git remote add origin-gitee git@gitee.com:liaozip/sunlin-admin-ui.git
```

## 3. 品牌替换（已执行批次 `7bc0136` + `d832d7d`）

- 执行器：`scripts/brand-ui-core.py`（apply/revert 双向、幂等、**作者注释保护串机制**）
- 范围：工程名 `yudao-ui-admin-vue3`→`sunlin-admin-ui`、`VITE_APP_TITLE`→燊霖数智 · SunLin-DIT、默认租户/账号对齐后端、`yudao.im.*`→`sunlin.im.*`（**与后端配置键硬联动**）、API 地址本地化
- **保留项**（MIT 出处引用，不替换）：`yudaocode` 组织链接、Home 页上游项目卡片、README 架构图、`Created by 芋道源码` 作者注释

## 4. 构建环境（本机实测）

| 项 | 值 | 坑 |
|---|---|---|
| Node | 22.22.1 | |
| pnpm | 12.21.0（sudo npm i -g pnpm --registry=npmmirror） | `corepack enable` 因 /usr/bin 权限失败 |
| 依赖安装 | `pnpm install --registry=https://registry.npmmirror.com` | 8s（store 缓存） |
| 构建 | `pnpm run build:dev`（39s / 9317 模块） | **内存 OOM（exit 137）**：需停本机 Java 服务 + 临时 swap（`sudo fallocate -l 8G /swapfile-8g; sudo chmod 600; sudo mkswap; sudo swapon`） |
| dev server | `pnpm run dev-server`（vite --mode dev） | **必须 `pnpm run <script>`**——裸 `pnpm dev-server` 在 workspace 下报 RECURSIVE not found |
| 端口 | `VITE_PORT`（.env） | 5173 被本机其他项目占用时 vite 自动 +1（实测落 5174），端口以启动日志为准 |

## 5. 跨机联调（关键）

`VITE_BASE_URL` 是**浏览器端直连后端**的地址：跨机访问时必须写**服务器 IP**（`http://10.126.126.2:48080`），写 127.0.0.1 会解析到客户端自身导致所有 API 打空（页面可开但一直转圈）。后端侧 CORS 已放行（预检 200）。

## 6. 已知问题与排查路径

| 现象 | 根因 | 处置 |
|---|---|---|
| 页面无限转圈 | 前端启动拉字典接口 401 → axios 拦截器清 token reload 循环 | 后端补丁 P-001（见后端仓 patch-registry），已修复 |
| dev 端口漂移 | 5173 被本机其他 vite 占用 | 改 .env `VITE_PORT` 或接受自动递增，以启动日志为准 |
| build 被杀 | 9317 模块内存峰值 | 扩 swap / 停占内存服务 |

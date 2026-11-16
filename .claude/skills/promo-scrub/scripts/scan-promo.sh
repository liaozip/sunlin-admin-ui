#!/usr/bin/env bash
# 上游推广/演示残留扫描（MIT 合规署名已排除）
# 用法: scan-promo.sh [--strict]     --strict: 任一命中即退出码 1
set -uo pipefail
ROOT="$(cd "$(dirname "$0")/../../../.." && pwd)"; cd "$ROOT"   # .claude/skills/promo-scrub/scripts → 仓库根（4 级上级）
STRICT=0; [ "${1:-}" = "--strict" ] && STRICT=1

TARGETS=(src .env index.html package.json web-types.json)
# 行级白名单：MIT 合规出处
WHITELIST='Created by 芋道源码|update by 芋艿|joolun|基于 ruoyi-vue3 的 Pagination 重构'

declare -A RULES=(
  ['iocoder.cn 域名/链接']='iocoder\.cn|YunaiV'
  ['doc-alert 标签/组件']='<doc-alert|<DocAlert|DocAlert:'
  ['百度统计上报']='hm\.baidu\.com|VITE_APP_BAIDU_CODE|plugins/tongji'
  ['DOCALERT 开关']='VITE_APP_DOCALERT_ENABLE'
  ['上游演示页路径']='views/infra/demo|views/pay/demo|api/infra/demo|api/pay/demo'
  ['上游作者名']='xingyu'
  ['演示账号硬编码']='admin123'
  ['模板占位符']='name written in package.json|version written in package.json'
)

total=0
for name in "${!RULES[@]}"; do
  hits=$(grep -rnE "${RULES[$name]}" "${TARGETS[@]}" 2>/dev/null | grep -vE "$WHITELIST" | grep -v '^\.env\.local' || true)
  count=$(printf '%s\n' "$hits" | grep -c . || true)
  total=$((total + count))
  if [ "$count" -gt 0 ]; then
    echo "== $name: $count 处 =="
    printf '%s\n' "$hits" | head -20
  fi
done

echo "---- 命中合计: $total"
[ "$STRICT" -eq 1 ] && [ "$total" -gt 0 ] && exit 1
exit 0

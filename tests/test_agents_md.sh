#!/usr/bin/env bash
# 校验 AGENTS.md 已写入约定的注意事项
set -e

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
AGENTS="$ROOT/AGENTS.md"

[ -f "$AGENTS" ] || { echo "FAIL: 未找到 AGENTS.md" >&2; exit 1; }

grep -q "每次改动完成后，都必须创建一个对应的Git commit" "$AGENTS" || {
  echo "FAIL: 缺少 Git commit 注意事项" >&2; exit 1;
}
grep -q "每次改动后，都必须编写或更新相关测试" "$AGENTS" || {
  echo "FAIL: 缺少测试注意事项" >&2; exit 1;
}

echo "PASS: AGENTS.md 内容校验通过"

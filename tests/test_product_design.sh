#!/usr/bin/env bash
# 校验产品设计文档覆盖既定方向与主要功能
set -e

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
DOC="$ROOT/PRODUCT_DESIGN.md"

[ -f "$DOC" ] || { echo "FAIL: 未找到 PRODUCT_DESIGN.md" >&2; exit 1; }

for kw in "产品定位" "核心链路" "导入" "书架" "阅读器" "目录" "进度记忆" "明确不做" "技术方案" "验收标准"; do
  grep -q "$kw" "$DOC" || { echo "FAIL: 缺少章节「$kw」" >&2; exit 1; }
done

grep -q "TXT" "$DOC" || { echo "FAIL: 未明确 TXT 定位" >&2; exit 1; }
grep -q "Electron" "$DOC" || { echo "FAIL: 未写明技术方案" >&2; exit 1; }

echo "PASS: 产品设计文档结构校验通过"

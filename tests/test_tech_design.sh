#!/usr/bin/env bash
# 校验技术方案文档覆盖架构、模块与实施步骤
set -e

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
DOC="$ROOT/TECH_DESIGN.md"

[ -f "$DOC" ] || { echo "FAIL: 未找到 TECH_DESIGN.md" >&2; exit 1; }

for kw in "技术选型" "整体架构" "项目目录结构" "数据模型" "核心模块设计" "关键技术点与风险" "IPC 接口约定" "开发阶段" "测试策略"; do
  grep -q "$kw" "$DOC" || { echo "FAIL: 缺少章节「$kw」" >&2; exit 1; }
done

grep -q "Electron" "$DOC" || { echo "FAIL: 未写明框架" >&2; exit 1; }
grep -q "iconv-lite" "$DOC" || { echo "FAIL: 未写明编码方案" >&2; exit 1; }

echo "PASS: 技术方案文档结构校验通过"

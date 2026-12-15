#!/usr/bin/env bash
# 一键 git 提交脚本
# 用法:
#   ./quick-commit.sh "提交说明"   提交并指定说明
#   ./quick-commit.sh              提交，说明自动生成（带时间戳）
#   ./quick-commit.sh --push       提交后推送到当前分支的远程（若已配置）

set -e

PUSH_AFTER=0
MESSAGE=""

for arg in "$@"; do
  case "$arg" in
    --push|-p) PUSH_AFTER=1 ;;
    *) MESSAGE="$MESSAGE $arg" ;;
  esac
done

MESSAGE="$(echo "$MESSAGE" | sed 's/^ *//; s/ *$//')"
if [ -z "$MESSAGE" ]; then
  MESSAGE="chore: auto commit $(date '+%Y-%m-%d %H:%M:%S')"
fi

# 有改动才提交
if [ -z "$(git status --porcelain)" ]; then
  echo "[quick-commit] 没有需要提交的改动。"
else
  git add -A
  git commit -m "$MESSAGE"
  echo "[quick-commit] 已提交: $MESSAGE"
fi

if [ "$PUSH_AFTER" -eq 1 ]; then
  if git remote get-url origin >/dev/null 2>&1; then
    BRANCH="$(git branch --show-current)"
    git push -u origin "$BRANCH"
    echo "[quick-commit] 已推送到 origin/$BRANCH"
  else
    echo "[quick-commit] 未配置 origin 远程，跳过推送。" >&2
  fi
fi

#!/usr/bin/env bash
# 输出页脚 title 文案：v1/v2 答卷 CSV 各自的最后一次提交时间（UTC+8）
set -euo pipefail

API=https://api.github.com/repos/CollegesChat/university-information/commits

REPO_DIR=""
trap '[[ -z "$REPO_DIR" ]] || rm -rf "$REPO_DIR"' EXIT

last_commit() {
  local ts

  # 优先使用 GitHub REST API
  if ! ts=$(curl -fsS "${API}?path=data/$1&sha=v2&per_page=1" 2>/dev/null |
    jq -er '.[0].commit.committer.date' 2>/dev/null); then

    # API 失败时回退到 Git 历史（仅克隆一次）
    if [[ -z "$REPO_DIR" ]]; then
      REPO_DIR=$(mktemp -d)
      git clone --filter=blob:none --no-checkout \
        --single-branch --branch v2 \
        https://github.com/CollegesChat/university-information.git \
        "$REPO_DIR"
    fi

    ts=$(git -C "$REPO_DIR" log -1 --format='%cI' -- "data/$1") || return 1
  fi

  LAST_COMMIT=$(TZ=Asia/Shanghai date -d "$ts" +'%Y-%m-%d %H:%M:%S')
}

last_commit v1.csv
v1=$LAST_COMMIT

last_commit v2.csv
v2=$LAST_COMMIT

printf '数据最后提交 v1: %s / v2: %s (UTC+8)\n' "$v1" "$v2"
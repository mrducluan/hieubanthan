#!/usr/bin/env bash
# HARNESS đợt 2 — hook PreToolUse (Bash) của Claude Code, khai ở .claude/settings.json.
# Lệnh Bash có "git push" → chạy scripts/harness/truoc-khi-day.sh; đỏ → thoát mã 2 = Claude Code CHẶN lượt đẩy và
# đưa lý do (stderr) lại cho phiên. Lệnh không có "git push" → thoát 0 ngay, không tốn gì.
# Bỏ qua có chủ ý (ghi lý do trong mô tả PR mục "Chưa kiểm được"): thêm BO_QUA_HARNESS=1 vào chính lệnh đẩy.
set -uo pipefail
LENH="$(python3 -c 'import json,sys
try: print(json.load(sys.stdin).get("tool_input",{}).get("command",""))
except Exception: print("")')"
grep -qE '(^|[^[:alnum:]_-])git([[:space:]]+-[^[:space:]]+)*[[:space:]]+push([[:space:]]|$)' <<<"$LENH" || exit 0
if grep -q 'BO_QUA_HARNESS=1' <<<"$LENH"; then
  echo "harness: bỏ qua truoc-khi-day.sh theo BO_QUA_HARNESS=1 — ghi lý do ở mục \"Chưa kiểm được\" của PR." >&2
  exit 0
fi
GOC="$(cd "$(dirname "$0")/../.." && pwd)"
KQ="$(bash "$GOC/scripts/harness/truoc-khi-day.sh" 2>&1)"
if [ $? -ne 0 ]; then
  { echo "harness: chặn git push — truoc-khi-day.sh đỏ. Sửa rồi đẩy lại (đỏ vì thiếu môi trường thì cài, hoặc"
    echo "thêm BO_QUA_HARNESS=1 vào lệnh và ghi lý do ở PR)."; echo; tail -n 40 <<<"$KQ"; } >&2
  exit 2
fi
exit 0

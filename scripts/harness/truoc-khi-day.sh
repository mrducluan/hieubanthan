#!/usr/bin/env bash
# HARNESS đợt 1 — chạy ĐÚNG các cửa CI của vùng mà nhánh hiện tại đã đụng, trước khi đẩy / mở PR (dùng chung cho Claude Code
# và AICoworker; CI chạy cùng các lệnh này nên hai bên không lệch nhau). Chi tiết: docs/harness/HARNESS.md.
#   bash scripts/harness/truoc-khi-day.sh              cửa nhanh (vài phút)
#   bash scripts/harness/truoc-khi-day.sh --build      thêm build web + cửa ngân sách
#   bash scripts/harness/truoc-khi-day.sh --e2e        thêm cửa bố cục / vùng chạm / tooltip (cần engine + web chạy được)
#   MO_TA=duong/mo_ta.md bash scripts/harness/truoc-khi-day.sh   thêm kiểm mô tả PR
set -uo pipefail
GOC="$(cd "$(dirname "$0")/../.." && pwd)"
cd "$GOC"
BASE="${BASE:-origin/main}"
git fetch -q origin main 2>/dev/null || true
DOI="$(git diff --name-only "$BASE"...HEAD; git diff --name-only; git ls-files --others --exclude-standard)"
co() { grep -qE "$1" <<<"$DOI"; }
PY="engine/.venv/bin/python"; [ -x "$PY" ] || PY="$(command -v python3)"
PYE="$PY"; [ "${PY:0:1}" = / ] || PYE="../$PY"   # đường python khi đã cd engine (python3 hệ thống là đường tuyệt đối)
DO=0; SAI=()
chay() { local ten="$1"; shift; echo "▶ $ten"; if "$@"; then echo "  ✓ $ten"; else echo "  ✗ $ten"; SAI+=("$ten"); fi; DO=$((DO+1)); }

if co '^engine/'; then
  chay "engine: kiem_pr_kb --diff" bash -c "cd engine && PYTHONPATH=. $PYE scripts/kiem_pr_kb.py --diff $BASE"
  chay "engine: test harness" bash -c "cd engine && $PYE -m pytest -q tests/test_harness_migration.py tests/test_harness_mo_ta_pr.py tests/test_harness_dong_ho.py tests/test_harness_co_pr.py tests/test_kiem_pr_kb.py"
fi
if co '^(supabase/|web/lib/migration-qt\.ts|docs/VIEC-CUA-ANH\.md)'; then
  chay "supabase: sổ đăng ký migration" python3 supabase/kiem_thu/kiem_dang_ky.py
fi
if co '^web/'; then
  chay "web: luật tĩnh" node web/scripts/kiem-luat-web.mjs
  chay "web: typecheck" bash -c "cd web && npm run -s typecheck"
  chay "web: test đơn vị" bash -c "cd web && npm test --silent -- --test-reporter=dot"
  if [[ " $* " == *" --build "* ]]; then
    chay "web: build" bash -c "cd web && npm run -s build >/dev/null"
    chay "web: ngân sách" node web/scripts/kiem-ngan-sach.mjs
  fi
  if [[ " $* " == *" --e2e "* ]]; then
    chay "web: cửa bố cục" bash -c "cd web && npx playwright test e2e/cong-bo-cuc.spec.ts"
  fi
fi
if [ -n "${MO_TA:-}" ]; then
  chay "mô tả PR" env BODY="$(cat "$MO_TA")" python3 scripts/harness/kiem_mo_ta_pr.py
fi
if co '^engine/app/kb/data/'; then
  chay "cỡ PR lời" env BODY="$([ -n "${MO_TA:-}" ] && cat "$MO_TA")" python3 scripts/harness/kiem_co_pr.py "$BASE"
fi

echo
if [ "$DO" -eq 0 ]; then echo "Không có vùng nào cần kiểm (diff không đụng engine / web / supabase)."; exit 0; fi
if [ "${#SAI[@]}" -gt 0 ]; then printf 'ĐỎ %d/%d cửa:\n' "${#SAI[@]}" "$DO"; printf '  - %s\n' "${SAI[@]}"; exit 1; fi
echo "Đạt $DO/$DO cửa."

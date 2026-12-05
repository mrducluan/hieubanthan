#!/usr/bin/env python3
"""HARNESS đợt 1 — cửa "tuyên bố ↔ bằng chứng" cho mô tả PR (workflow .github/workflows/mo-ta-pr.yml).

Lỗi lọt ở PR #449: mô tả hứa "kiểm chứng 390px … sẽ được xác nhận trên job e2e" nhưng không thêm test nào; CI xanh và
người đọc tưởng đã kiểm. Cửa này không kiểm được bằng chứng ĐÚNG (việc của người soát), chỉ bắt mô tả phải:
  1. có đủ mục của mẫu .github/pull_request_template.md: Vì sao · Thay đổi · Bằng chứng · Chưa kiểm được · Deploy;
  2. mục "Bằng chứng" là bảng `| Tuyên bố | Bằng chứng |` có ít nhất một dòng, MỖI dòng chỉ ra được bằng chứng:
     một đường dẫn (trong `…`) có trong diff của PR hoặc là tệp test có sẵn, hoặc một số đo ghi "đo: <số>";
  3. không hứa kiểm sau ("sẽ được xác nhận", "will be verified"…) ngoài mục "Chưa kiểm được" — chưa kiểm thì ghi thẳng
     vào mục đó, kèm lý do.
Dùng:  BODY="$(cat mo_ta.md)" python3 scripts/harness/kiem_mo_ta_pr.py [tệp đổi …]
       (không đưa danh sách tệp → lấy `git diff --name-only origin/main...HEAD`)
"""
from __future__ import annotations

import os
import re
import subprocess
import sys
from pathlib import Path

GOC = Path(__file__).resolve().parents[2]
MUC = ["Vì sao", "Thay đổi", "Bằng chứng", "Chưa kiểm được", "Deploy"]
_HUA = re.compile(
    r"sẽ\s+(được\s+)?(xác\s+nhận|kiểm|chạy\s+thử|đối\s+chiếu)|chờ\s+CI\s+xác\s+nhận|"
    r"will\s+be\s+(verified|confirmed|checked|tested)|to\s+be\s+verified", re.I)
# Câu trích lại (trong "…", “…”, «…», `…`) là dẫn lời người khác, không phải lời hứa của PR này.
_TRICH = re.compile(r'"[^"\n]*"|“[^”\n]*”|«[^»\n]*»|`[^`\n]*`')
_TEST = re.compile(r"(^|/)(tests?|e2e|e2e-that|e2e-cms|kiem_thu)/|\.test\.(mjs|ts|tsx)$|(^|/)test_[^/]+\.py$")


def tach_muc(body: str) -> dict[str, str]:
    """Tiêu đề `## X` → thân mục (giữ thứ tự)."""
    out: dict[str, str] = {}
    ten = None
    for dong in body.splitlines():
        m = re.match(r"^##\s+(.+?)\s*$", dong)
        if m:
            ten = m.group(1).strip()
            out[ten] = ""
        elif ten is not None:
            out[ten] += dong + "\n"
    return out


def _muc(muc: dict[str, str], ten: str) -> str | None:
    for k, v in muc.items():
        if k.lower().startswith(ten.lower()):
            return v
    return None


def dong_bang(than: str) -> list[tuple[str, str]]:
    """Dòng dữ liệu của bảng hai cột đầu tiên (bỏ dòng tiêu đề và dòng ---)."""
    rows = []
    for d in than.splitlines():
        d = d.strip()
        if not (d.startswith("|") and d.endswith("|")):
            continue
        o = [x.strip() for x in d.strip("|").split("|")]
        if len(o) < 2 or set("".join(o)) <= set("-: "):
            continue
        if o[0].lower() in {"tuyên bố", "claim"}:
            continue
        rows.append((o[0], o[1]))
    return rows


def co_bang_chung(o: str, doi: set[str]) -> bool:
    if re.search(r"đo:\s*[-+]?\d", o, re.I):
        return True
    for p in re.findall(r"`([^`]+)`", o):
        p = p.strip().split("::")[0].split(":")[0].lstrip("./")
        if not p or " " in p:
            continue
        if p in doi or any(x.endswith("/" + p) or x == p for x in doi):
            return True
        if _TEST.search(p) and (GOC / p).exists():
            return True
    return False


def kiem(body: str, doi: set[str]) -> list[str]:
    loi: list[str] = []
    muc = tach_muc(body or "")
    for m in MUC:
        if _muc(muc, m) is None:
            loi.append(f"thiếu mục `## {m}` (theo mẫu .github/pull_request_template.md)")
    bc = _muc(muc, "Bằng chứng")
    if bc is not None:
        rows = dong_bang(bc)
        if not rows:
            loi.append("mục Bằng chứng chưa có bảng `| Tuyên bố | Bằng chứng |` nào")
        for tb, o in rows:
            if not co_bang_chung(o, doi):
                loi.append(f"tuyên bố «{tb[:80]}» chưa chỉ ra bằng chứng: cần `đường/dẫn` có trong diff hoặc tệp test có "
                           "sẵn, hoặc số đo dạng «đo: <số>»")
    cho_phep = _muc(muc, "Chưa kiểm được") or ""
    for ten, than in muc.items():
        if than is cho_phep:
            continue
        m = _HUA.search(_TRICH.sub(" ", than))
        if m:
            loi.append(f"mục «{ten}» hứa kiểm sau («{m.group(0)}») — chưa kiểm thì ghi vào mục «Chưa kiểm được»")
    return loi


def _doi_tu_git() -> set[str]:
    base = os.environ.get("BASE_SHA") or "origin/main"
    head = os.environ.get("HEAD_SHA") or "HEAD"
    out = subprocess.run(["git", "diff", "--name-only", f"{base}...{head}"], cwd=GOC, capture_output=True, text=True, check=True)
    return {x for x in out.stdout.splitlines() if x}


if __name__ == "__main__":
    doi = set(sys.argv[1:]) or _doi_tu_git()
    ds = kiem(os.environ.get("BODY", ""), doi)
    if ds:
        print("Cửa mô tả PR ĐỎ:", file=sys.stderr)
        for d in ds:
            print("  - " + d, file=sys.stderr)
        sys.exit(1)
    print("Cửa mô tả PR: đạt.")

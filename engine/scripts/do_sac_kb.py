#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""NL-1 — Bộ đo độ sắc & ranh giới an toàn KB (`scripts/do_sac_kb.py`, report-only).

Dùng để đo baseline trước khi sửa và đối chiếu sau khi sửa ở Đợt 2b / Đợt 3:
1. Tỉ lệ `trung_tinh` ở các kho có trường `huong` (Trung Châu 60, Trung Châu Cung, Lương 672) và `sat` ở Tam Yếu / Huyền Không.
2. Độ dài `tom_tat` (số từ trung bình, tối đa, số câu vượt ngưỡng 35 từ trên mobile 375px) ở Bát Tự, Tử Vi, Phong Thuỷ (VI & EN).
3. Kiểm ranh giới NL-1 (Tầng 1 + "phá sản" + giọng AI Tầng 3) trên các tệp KB thuộc phạm vi.
"""
from __future__ import annotations

import argparse
import collections
import datetime as dt
import json
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from app import ngon_ngu
from app.luangiai import battu_doi_song as bt
from app.luangiai import doi_song_khuon as kh
from app.luangiai import phongthuy_doi_song as pt
from app.luangiai import tuvi_doi_song as tv

DATA_DIR = ROOT / "app" / "kb" / "data"
MAX_TOM_TAT_WORDS = 35

KB_DOT_2B = [
    "tuvi_doi_song_kb.json",
    "tuvi_cach_cuc.json",
    "tuvi_sao_luu_kb.json",
    "battu_doi_song_kb.json",
    "battu_ban_do_kb.json",
    "phongthuy_doi_song.json",
    "tuvi_trung_chau_60_tinh_he.json",
    "tuvi_trung_chau_cung.json",
    "tuvi_phi_hoa_luong_672.json",
    "phongthuy_tam_yeu.json",
    "phongthuy_huyen_khong.json",
]


def _walk_strings(obj, skip_keys=("cum_cam", "cum_giong_ai", "cam_an_toan", "cum_chung_chung")):
    if isinstance(obj, dict):
        for k, v in obj.items():
            if k in skip_keys:
                continue
            yield from _walk_strings(v, skip_keys)
    elif isinstance(obj, list):
        for v in obj:
            yield from _walk_strings(v, skip_keys)
    elif isinstance(obj, str):
        yield obj


def _audit_kb_file(path: pathlib.Path) -> dict:
    raw = json.loads(path.read_text(encoding="utf-8"))
    huong = collections.Counter()
    sat_true = sat_false = 0

    def walk(x):
        nonlocal sat_true, sat_false
        if isinstance(x, dict):
            if "huong" in x and isinstance(x["huong"], str) and x["huong"] in ("thuan", "trung_tinh", "can_chu_y"):
                huong[x["huong"]] += 1
            if "sat" in x and isinstance(x["sat"], bool):
                if x["sat"]:
                    sat_true += 1
                else:
                    sat_false += 1
            for v in x.values():
                walk(v)
        elif isinstance(x, list):
            for v in x:
                walk(v)

    walk(raw)
    giong_ai = kh.cum_cam_chung()
    ai_hits = 0
    pha_san_hits = 0
    for s in _walk_strings(raw):
        low = s.lower()
        if "phá sản" in low:
            pha_san_hits += 1
        if any(c in low for c in giong_ai):
            ai_hits += 1

    tot_h = sum(huong.values())
    pct_tt = round(100.0 * huong["trung_tinh"] / tot_h, 1) if tot_h else None
    return {
        "file": path.name,
        "huong_total": tot_h,
        "trung_tinh": huong["trung_tinh"],
        "pct_trung_tinh": pct_tt,
        "sat_true": sat_true,
        "sat_false": sat_false,
        "pha_san_hits": pha_san_hits,
        "ai_fluff_hits": ai_hits,
    }


def _audit_live_tom_tat(lang: str = "vi") -> list[dict]:
    out = []
    with ngon_ngu.dung(lang):
        # 1. Bát Tự người lớn & trẻ <16
        bc_bt = bt.lap({"lich": dt.datetime(1990, 5, 17, 12, 30), "gioi_tinh": "nam"}, ngay_xem=dt.date(2026, 12, 5))
        bc_bt_nho = bt.lap({"lich": dt.datetime(2016, 5, 10, 9, 0), "gioi_tinh": "nam"}, ngay_xem=dt.date(2026, 12, 5))
        # 2. Tử Vi người lớn & trẻ <16
        bc_tv = tv.lap({"ngay": dt.date(1990, 5, 17), "ti": 6, "gioi_tinh": "nam"}, ngay_xem=dt.date(2026, 12, 5))
        bc_tv_nho = tv.lap({"ngay": dt.date(2016, 5, 10), "ti": 5, "gioi_tinh": "nam"}, ngay_xem=dt.date(2026, 12, 5))
        # 3. Phong Thuỷ
        bc_pt = pt.luan_giai({"nam": 1990, "gioi_tinh": "nam"}, {"huong": "Nam"}, ngay_xem=dt.date(2026, 12, 5))

        samples = [
            ("battu_nguoi_lon", bc_bt),
            ("battu_duoi_16", bc_bt_nho),
            ("tuvi_nguoi_lon", bc_tv),
            ("tuvi_duoi_16", bc_tv_nho),
            ("phongthuy", bc_pt),
        ]
        for label, bc in samples:
            words = [len((c.get("tom_tat") or "").split()) for c in bc.get("chuong", []) if c.get("tom_tat")]
            over = [
                (c["ma"], len((c.get("tom_tat") or "").split()))
                for c in bc.get("chuong", [])
                if len((c.get("tom_tat") or "").split()) > MAX_TOM_TAT_WORDS
            ]
            out.append({
                "sample": f"{label} ({lang})",
                "vai_doc": bc.get("vai_doc"),
                "chapters": len(words),
                "avg_words": round(sum(words) / len(words), 1) if words else 0.0,
                "max_words": max(words) if words else 0,
                "over_35": over,
            })
    return out


def main() -> int:
    ap = argparse.ArgumentParser(description="NL-1 report-only sharpness & guardrail meter")
    ap.add_argument("--json", action="store_true", help="In JSON thay vì bảng")
    args = ap.parse_args()

    kb_rows = [_audit_kb_file(DATA_DIR / f) for f in KB_DOT_2B if (DATA_DIR / f).exists()]
    live_vi = _audit_live_tom_tat("vi")
    live_en = _audit_live_tom_tat("en")

    if args.json:
        print(json.dumps({"kb": kb_rows, "live_vi": live_vi, "live_en": live_en}, ensure_ascii=False, indent=2))
        return 0

    print("=== NL-1 KB SHARPNESS & GUARDRAIL BASELINE ===")
    for r in kb_rows:
        tt = f"{r['trung_tinh']}/{r['huong_total']} ({r['pct_trung_tinh']}%)" if r["huong_total"] else "-"
        sat = f"T={r['sat_true']}/F={r['sat_false']}" if (r["sat_true"] or r["sat_false"]) else "-"
        print(f"  {r['file']:34s} | trung_tinh={tt:16s} | sat={sat:11s} | pha_san={r['pha_san_hits']} | ai_fluff={r['ai_fluff_hits']}")

    print("\n=== LIVE TOM_TAT LENGTH AUDIT (ngưỡng mobile <= 35 từ) ===")
    for r in live_vi + live_en:
        print(f"  {r['sample']:24s} | vai={str(r['vai_doc']):8s} | ch={r['chapters']:2d} | avg={r['avg_words']:4.1f}w | max={r['max_words']:2d}w | >35w={r['over_35']}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

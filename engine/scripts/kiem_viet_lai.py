# -*- coding: utf-8 -*-
"""Chế độ 1 — đo độ trùng giữa lời viết lại trong KB công khai và NGUYÊN VĂN sách hiện đại (để ngoài repo).

    KB_RIENG_DIR=/đường/dẫn/kho/riêng PYTHONPATH=. python scripts/kiem_viet_lai.py [--chi-loi]

Đọc `<KB_RIENG_DIR>/nguyen_van/<source_id>.json` (khuôn ở `app/kb/ban_quyen.py`), so từng mục với `y_chinh` của KB tương
ứng bằng `ban_quyen.do_trung`. In mục vượt ngưỡng (chép liền ≥ 8 đơn vị hoặc ≥ 35 % cụm 4 đơn vị trùng) — các mục đó phải
viết lại theo quy trình "rút ý trước, viết sau" (docs/YEU-CAU-NAP-SACH-CACH-DOC.md mục 2b) trước khi gộp. Không in nguyên văn.
Thoát mã 1 khi có mục vượt ngưỡng (dùng được trong CI riêng có kho nguồn)."""
from __future__ import annotations

import json
import sys
from pathlib import Path

from app.kb import ban_quyen
from app.kb.nap import doc


def muc_kb() -> dict[str, dict[str, str]]:
    """source_id → {khoá: lời viết lại}."""
    luong = doc("tuvi_phi_hoa_luong_672.json")["tuong"]
    tc = doc("tuvi_trung_chau_60_tinh_he.json")["tinh_he"]
    tcc = doc("tuvi_trung_chau_cung.json")["tinh_he_cung"]
    return {"tuvi_phi_hoa_luong_672": {k: v["y_chinh"] for k, v in luong.items()},
            "tuvi_trung_chau_60_tinh_he": {x["ma"]: x["y_chinh"] for x in tc},
            "tuvi_trung_chau_cung": {x["ma"]: x["y_chinh"] for x in tcc}}


def main() -> int:
    d = ban_quyen._thu_muc()
    if not d:
        print("Chưa đặt KB_RIENG_DIR (thư mục kho riêng có nguyen_van/<source_id>.json) — không có gì để so.")
        return 0
    loi = 0
    for sid, kb in muc_kb().items():
        goc = ban_quyen._doc(d / "nguyen_van" / f"{sid}.json")
        so = 0
        for k, viet in kb.items():
            g = (goc.get(k) or {}).get("van_ban") if isinstance(goc.get(k), dict) else None
            if not g:
                continue
            so += 1
            r = ban_quyen.do_trung(viet, g)
            if not r["dat"]:
                loi += 1
                print(f"VƯỢT  {sid} {k}: chuỗi liền {r['chuoi_dai_nhat']}, cụm trùng {r['ty_le_cum']:.0%}")
            elif "--chi-loi" not in sys.argv:
                print(f"đạt   {sid} {k}: chuỗi liền {r['chuoi_dai_nhat']}, cụm trùng {r['ty_le_cum']:.0%}")
        print(f"{sid}: đã so {so}/{len(kb)} mục")
    print(json.dumps({"vuot_nguong": loi}, ensure_ascii=False))
    return 1 if loi else 0


if __name__ == "__main__":
    sys.exit(main())

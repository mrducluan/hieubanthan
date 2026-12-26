# -*- coding: utf-8 -*-
"""NN-1 — sổ khoá dịch của kho tri thức (nguyên tắc: `app/chuyen_ngu/khoa.py`).

    cd engine
    PYTHONPATH=. python scripts/khoa_dich.py                      # soát: câu dịch nào đã cũ, mục nào lệch chỗ
    PYTHONPATH=. python scripts/khoa_dich.py --dong-bo            # sau khi sửa: dời bản dịch theo nội dung + ghi khoá
    PYTHONPATH=. python scripts/khoa_dich.py --xac-nhan tuvi_kb.json[:đường.dẫn]   # đã ĐỌC, câu dịch cũ vẫn đúng ý
    … --nn zh-hant                                                # ngôn ngữ khác (mặc định en)

`--dong-bo` không bao giờ tự nhận một câu cũ là đúng: câu Việt đổi mà câu dịch chưa đổi thì vẫn báo cho tới khi dịch lại
hoặc có người đọc rồi `--xac-nhan`.
"""
from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

from app.chuyen_ngu import khoa as K
from app.kb import nap

KHOA = Path(__file__).resolve().parents[1] / "fixtures" / "khoa_dich"


def doc(p: Path):
    return json.loads(p.read_text(encoding="utf-8")) if p.exists() else {}


def ghi(p: Path, d, goc: Path | None = None) -> None:
    """Ghi JSON giữ kiểu thụt lề của tệp đang có (diff chỉ gồm chỗ đổi)."""
    thut = 1
    if goc and goc.exists():
        dong = goc.read_text(encoding="utf-8").split("\n", 2)
        thut = (len(dong[1]) - len(dong[1].lstrip(" "))) or None if len(dong) > 1 else None
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(json.dumps(d, ensure_ascii=False, indent=thut) + "\n", encoding="utf-8")


def cac_tep(nn: str) -> list[str]:
    return sorted(p.name for p in (nap.DATA / nn).glob("*.json") if (nap.DATA / p.name).exists())


def soat_tep(ten: str, nn: str) -> dict:
    """{"cu", "chua_ghi", "thua", "lech": [(đường danh sách, {cũ: mới})]} của một tệp."""
    vi, phu, kh = nap._doc_tho(nap.DATA / ten), nap._doc_tho(nap.DATA / nn / ten), doc(KHOA / nn / ten)
    lech: list = []
    K.doi_cho(vi, phu, kh, nhat_ky=lech)
    return {**K.soat(vi, phu, kh), "lech": lech}


def chuoi(d: tuple) -> str:
    return ".".join(map(str, d))


def dong_bo(ten: str, nn: str, xac_nhan: str | None = None) -> tuple[int, int]:
    """→ (số danh sách đã dời, số câu cũ còn phải đọc). `xac_nhan` = tiền tố đường ("" = cả tệp) coi là đã đọc."""
    p_phu, p_khoa = nap.DATA / nn / ten, KHOA / nn / ten
    vi, phu, kh = nap._doc_tho(nap.DATA / ten), nap._doc_tho(p_phu), doc(p_khoa)
    lech: list = []
    phu2, kh2 = K.doi_cho(vi, phu, kh, nhat_ky=lech)
    if lech:
        ghi(p_phu, phu2, p_phu)
    cu = [d for d in K.soat(vi, phu2, kh2)["cu"]
          if xac_nhan is None or not (xac_nhan == "" or chuoi(d) == xac_nhan or chuoi(d).startswith(xac_nhan + "."))]
    ghi(p_khoa, K.dung(vi, phu2, kh2, set(cu)))
    return len(lech), len(cu)


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--nn", default="en")
    ap.add_argument("--dong-bo", action="store_true")
    ap.add_argument("--xac-nhan", nargs="+", default=[], metavar="TỆP[:ĐƯỜNG]")
    a = ap.parse_args()
    if a.dong_bo:
        for ten in cac_tep(a.nn):
            dong_bo(ten, a.nn)
    for x in a.xac_nhan:
        ten, _, duong = x.partition(":")
        dong_bo(ten, a.nn, xac_nhan=duong)
    hong = 0
    for ten in cac_tep(a.nn):
        r = soat_tep(ten, a.nn)
        vi, phu = nap._doc_tho(nap.DATA / ten), nap._doc_tho(nap.DATA / a.nn / ten)
        for d, di in r["lech"]:
            print(f"LỆCH CHỖ  {ten}:{chuoi(d)} — mục đã dời {di or '(có mục bị xoá)'} → chạy --dong-bo")
        for d in [] if r["lech"] else r["cu"]:
            print(f"CŨ        {ten}:{chuoi(d)}\n          Việt : {K._lay(vi, d)}\n          dịch : {K._lay(phu, d)}")
        if r["chua_ghi"] or r["thua"]:
            print(f"CHƯA GHI  {ten}: {len(r['chua_ghi']) + len(r['thua'])} câu → chạy --dong-bo")
        hong += sum(map(len, r.values()))
    print("Khoá dịch: đạt." if not hong else f"Còn {hong} chỗ.")
    return 1 if hong else 0


if __name__ == "__main__":
    sys.exit(main())

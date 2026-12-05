#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""NL-1 — bộ đo "độ sắc" của lớp lời đời thường (CHỈ báo cáo, không chặn, không sửa gì).

NL-1 chốt "sắc bằng CHÍNH lá số, không bằng tính từ" và "đo trước khi nhân rộng". Bộ đo này trả lời bằng số, trên
NHIỀU lá số (mặc định 40 lá đầu của `fixtures/golden/lasotuvi_60.json` + 4 hồ sơ trẻ dưới 16 tuổi), không phải một lá mẫu:

1. **Riêng theo lá số** — mỗi chương, bao nhiêu câu tóm tắt KHÁC NHAU trên số lá đã đo. 3 câu / 40 lá = câu theo mức
   (ai cùng mức cũng nhận y hệt); gần 40 / 40 = câu dựng từ lá số. Đây là thước đo chính.
2. **Gọn trên điện thoại** — số từ của câu tóm tắt (trung bình, dài nhất, số câu vượt ngưỡng).
3. **Ranh giới** — số chỗ từ Tầng 2 nằm sai vị trí (`doi_song_khuon.kiem_tang_2`) và số lỗi giọng văn
   (`kiem_giong_van`) — đúng bộ kiểm của test, đếm trên cả bộ lá.

    cd engine && PYTHONPATH=. .venv/bin/python scripts/do_sac_kb.py            # bảng
    PYTHONPATH=. .venv/bin/python scripts/do_sac_kb.py --json --so-la 60       # JSON, 60 lá
"""
from __future__ import annotations

import argparse
import collections
import datetime as dt
import json
import pathlib
import sys

GOC = pathlib.Path(__file__).resolve().parents[1]
if str(GOC) not in sys.path:
    sys.path.insert(0, str(GOC))

from app import ngon_ngu  # noqa: E402
from app.luangiai import battu_doi_song as bt  # noqa: E402
from app.luangiai import doi_song_khuon as kh  # noqa: E402
from app.luangiai import tuvi_doi_song as tv  # noqa: E402

NGAY_XEM = dt.date(2026, 12, 5)          # cố định để hai lần đo so được với nhau
NGUONG_TU = 35                           # câu tóm tắt dài hơn mức này tràn quá ba dòng ở màn 375px
TRE = [("2016-05-10", 5, "nam"), ("2014-11-02", 3, "nu"), ("2019-01-20", 9, "nam"), ("2012-08-15", 7, "nu")]


def ho_so(so_la: int) -> list[tuple[str, int, str]]:
    ca = json.loads((GOC / "fixtures" / "golden" / "lasotuvi_60.json").read_text("utf-8"))["cases"][:so_la]
    return [(c["ngay"], c["ti"], c["gioi_tinh"]) for c in ca]


def _gio(ti: int) -> int:
    """Chỉ số canh giờ của lá golden (0 = Tý sớm … 12 = Tý muộn) → giờ đồng hồ giữa canh."""
    return 23 if ti == 12 else (2 * ti) % 24


def _lap(mon: str, ngay: str, ti: int, gt: str, kieu: str) -> dict:
    d = dt.date.fromisoformat(ngay)
    if mon == "tuvi":
        return tv.lap({"ngay": d, "ti": ti, "gioi_tinh": gt}, NGAY_XEM)
    return bt.lap({"lich": dt.datetime(d.year, d.month, d.day, _gio(ti), 0), "gioi_tinh": gt}, ngay_xem=NGAY_XEM, tom_tat_kieu=kieu)


def do(mon: str, hs: list[tuple[str, int, str]], kieu: str = "kb", ngon_ngu_ma: str = "vi") -> dict:
    """→ {so_la, chuong: {mã: {so_la, cau_khac_nhau, tb_tu, max_tu, vuot}}, tang_2_sai, giong_van_sai}."""
    cau: dict[str, list[str]] = collections.defaultdict(list)
    t2 = gv = 0
    with ngon_ngu.dung(ngon_ngu_ma):
        for ngay, ti, gt in hs:
            bc = _lap(mon, ngay, ti, gt, kieu)
            t2 += len(kh.kiem_tang_2(bc))
            gv += len(kh.kiem_giong_van({**bc, "mo_dun": mon}, mo_dun=mon))
            for c in bc.get("chuong") or []:
                if c.get("tom_tat"):
                    cau[c["ma"]].append(c["tom_tat"])
    chuong = {}
    for ma, ds in cau.items():
        tu = [len(s.split()) for s in ds]
        chuong[ma] = {"so_la": len(ds), "cau_khac_nhau": len(set(ds)), "tb_tu": round(sum(tu) / len(tu), 1),
                      "max_tu": max(tu), "vuot": sum(1 for n in tu if n > NGUONG_TU)}
    return {"so_la": len(hs), "chuong": chuong, "tang_2_sai": t2, "giong_van_sai": gv}


def tat_ca(so_la: int = 40) -> dict:
    lon = ho_so(so_la)
    return {"tuvi": do("tuvi", lon), "tuvi_tre": do("tuvi", TRE),
            "battu_kb": do("battu", lon, "kb"), "battu_hop": do("battu", lon, "hop"), "battu_tre": do("battu", TRE, "hop"),
            "battu_kb_en": do("battu", lon, "kb", "en")}


def _in(ten: str, r: dict) -> None:
    ch = r["chuong"]
    khac = sum(x["cau_khac_nhau"] for x in ch.values())
    tong = sum(x["so_la"] for x in ch.values()) or 1
    print(f"\n== {ten} — {r['so_la']} lá · câu tóm tắt riêng {khac}/{tong} ({100 * khac // tong}%) · "
          f"Tầng 2 sai chỗ {r['tang_2_sai']} · lỗi giọng văn {r['giong_van_sai']}")
    for ma, x in ch.items():
        print(f"   {ma:14s} khác nhau {x['cau_khac_nhau']:3d}/{x['so_la']:<3d} | tb {x['tb_tu']:5.1f} từ | dài nhất {x['max_tu']:3d} | > {NGUONG_TU} từ: {x['vuot']}")


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description="NL-1: đo độ riêng / độ gọn / ranh giới của câu tóm tắt chương (chỉ báo cáo)")
    ap.add_argument("--json", action="store_true", help="in JSON thay vì bảng")
    ap.add_argument("--so-la", type=int, default=40, help="số lá golden người lớn (tối đa 60)")
    a = ap.parse_args(argv)
    kq = tat_ca(max(1, min(a.so_la, 60)))
    if a.json:
        print(json.dumps(kq, ensure_ascii=False, indent=1))
        return 0
    for ten, r in kq.items():
        _in(ten, r)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

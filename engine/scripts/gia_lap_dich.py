# -*- coding: utf-8 -*-
"""UI-6 — dịch GIẢ LẬP: tìm chữ còn viết cứng trong mã trước khi mở một mảng cho ngôn ngữ mới.

Dựng một bản phủ giả cho ngôn ngữ thử (mọi câu của bản phủ tiếng Anh đổi thành ký hiệu 〇, giữ `{biến}` và con số), chạy
đúng bộ lượt gọi của `tests/_dau_ra.py`, rồi liệt kê mọi chữ Việt / Latin còn trong đầu ra. Còn chữ nào nghĩa là chữ ấy
không đi qua kho lời: dịch xong trọn kho nó vẫn lộ ra. Sửa hết ở đây rồi mới dịch.

    PYTHONPATH=. python scripts/gia_lap_dich.py --nhom tuvi,battu,lich [--nn zh-hant] [--so 60] [--that]
`--that` = chạy trên bản phủ THẬT của ngôn ngữ (không giả lập) — nghiệm thu sau khi dịch.
"""
from __future__ import annotations

import argparse
import json
import re
import shutil
import sys
import tempfile
from collections import Counter
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from app import ngon_ngu  # noqa: E402
from app.kb import loi, nap  # noqa: E402
from tests import _dau_ra as D  # noqa: E402

_GIU = re.compile(r"(\{[^{}]*\}|\d+(?:[.,:/–-]\d+)*)")
_CHU = re.compile(r"[^\W\d_]+(?:['’][^\W\d_]+)*", re.U)
LATIN = re.compile(r"[A-Za-zÀ-ỹĐđ]")


def gia(x):
    if isinstance(x, dict):
        return {k: v if k.startswith("_") else gia(v) for k, v in x.items()}
    if isinstance(x, list):
        return [gia(v) for v in x]
    if isinstance(x, str):
        return "".join(p if i % 2 else _CHU.sub("〇", p) for i, p in enumerate(_GIU.split(x)))
    return x


def dung_gia(nn: str) -> Path:
    goc, dich = nap.DATA, Path(tempfile.mkdtemp(prefix="gia_lap_")) / "data"
    shutil.copytree(goc, dich)
    shutil.rmtree(dich / nn, ignore_errors=True)
    for p in (goc / "en").rglob("*.json"):
        q = dich / nn / p.relative_to(goc / "en")
        q.parent.mkdir(parents=True, exist_ok=True)
        q.write_text(json.dumps(gia(json.loads(p.read_text(encoding="utf-8"))), ensure_ascii=False), encoding="utf-8")
    return dich


def quet(d, vao: list[str], ra: list, duong: str = "", khoa: str = "", cha: str = "", ong: str = "") -> None:
    if isinstance(d, dict):
        for k, v in d.items():
            if k in D.KHOA_DUOC_PHEP or (k == "ten_hien" and not duong):
                continue
            quet(v, vao, ra, f"{duong}.{k}", k, khoa, cha)
    elif isinstance(d, list):
        for v in d:
            quet(v, vao, ra, duong + "[]", khoa, cha, ong)
    elif isinstance(d, str) and not D._co_ten(D._nhom_gia_tri(khoa, cha, ong), d):
        s = d
        for v in vao:
            s = s.replace(v, "")
        if LATIN.search(s) and not re.fullmatch(r"[\w./:#?=&%+-]*", s, re.A) and not s.startswith(("/", "http")):
            ra.append((duong, d))


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--nhom", required=True)
    ap.add_argument("--nn", default="zh-hant")
    ap.add_argument("--so", type=int, default=60)
    ap.add_argument("--that", action="store_true")
    ap.add_argument("--buoc", type=int, default=1, help="lấy 1 trên N lượt gọi")
    a = ap.parse_args()
    import os
    os.environ["NGON_NGU_THU"] = a.nn
    if not a.that:
        nap.DATA = dung_gia(a.nn)
        nap.xoa_nho(), loi.xoa_nho()
    kh, nhom, dem, tong = D.may_khach(), set(a.nhom.split(",")), Counter(), 0
    vd: dict = {}
    with D.dong_bang():
        ds = [x for x in D.luot_goi(kh) if D.nhom(x[0]) in nhom][::a.buoc]
        for x in ds:
            ma, nd = D.goi(kh, x, a.nn)
            tong += 1
            if ma != 200:
                print("HTTP", ma, x[0], nd[:160])
                continue
            ra: list = []
            quet(json.loads(nd), sorted(D._chuoi_vao(x[3], set()), key=len, reverse=True), ra)
            for d, s in ra:
                k = (re.sub(r"\[\]", "", d), re.sub(r"\d+", "#", s)[:150])
                dem[k] += 1
                vd.setdefault(k, x[0])
    print(f"{tong} lượt, {len(dem)} câu khác nhau còn chữ Latin / Việt")
    for (d, s), n in dem.most_common(a.so):
        print(f"{n:5} {vd[(d, s)][:40]:40} {d[:50]:50} {s}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

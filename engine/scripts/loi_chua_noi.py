# -*- coding: utf-8 -*-
"""Ý 4 (2026-12-23) — lời nào trong kho KHÔNG đoạn mã nào đọc khi phục vụ người dùng.

Cửa 3 của `cua_kb.py` so CHỮ trong bài với chữ trong kho nên báo thừa nhiều: trường ghi chú, câu bị cắt gọn, nơi hiện chưa có bộ
đo. Thước này ghi lại từng chuỗi KB mà engine THẬT SỰ lấy ra trong ~10.700 lượt gọi API của golden đầu ra, rồi gộp theo (tệp, trường):
trường có lời mà 0 lần được đọc = kho viết xong chưa nối, hoặc trường chỉ dành cho người biên tập (`KHONG_PHAI_LOI`).

    cd engine && PYTHONPATH=. python scripts/loi_chua_noi.py        → docs/LOI-CHUA-NOI.md   (~2 phút, 4 tiến trình)
"""
from __future__ import annotations

import collections
import json
import multiprocessing as mp
import os
import sys
from pathlib import Path

GOC = Path(__file__).resolve().parents[1]
sys.path[:0] = [str(GOC), str(GOC / "scripts"), str(GOC / "tests")]
RA = GOC.parent / "docs" / "LOI-CHUA-NOI.md"
AM_TIET = 6
# Trường chỉ cho người biên tập / bộ kiểm: không phải lời người đọc cần thấy.
KHONG_PHAI_LOI = {"ghi_chu", "ly_do", "nguon", "sach_goc", "nguyen_tac", "y_goc_tom_tat", "ban_doi_chieu", "quy_tac_lien_quan", "dieu_kien",
                  "han", "am", "trich", "tu_khoa", "ten_en", "doi_chieu", "can_doi_chieu", "khi", "phien_am", "nguyen_van", "bo"}
_DOC: set[tuple] = set()


def _ghi(p: tuple, v) -> None:
    """Ghi chỗ vừa lấy; danh sách chuỗi (kể cả bảng) thường đi thẳng vào phản hồi, bộ mã hoá JSON không gọi __iter__ → tính là đọc cả."""
    _DOC.add(p)
    if isinstance(v, _L):
        for j, x in enumerate(list.__iter__(v)):
            if isinstance(x, (str, _L)):
                _ghi((*p, str(j)), x)


class _D(dict):
    """dict ghi lại khoá nào được lấy giá trị (lặp qua `items` / `values` cũng tính là đọc)."""
    _p: tuple = ()

    def __getitem__(self, k):
        v = dict.__getitem__(self, k)
        _ghi((*self._p, str(k)), v)
        return v

    def get(self, k, m=None):
        return self[k] if k in self else m

    def items(self):
        return [(k, self[k]) for k in dict.keys(self)]

    def values(self):
        return [self[k] for k in dict.keys(self)]

    def __iter__(self):                      # có __iter__ riêng thì {**d}, dict(d) đi qua __getitem__
        return dict.__iter__(self)


class _L(list):
    _p: tuple = ()

    def __getitem__(self, i):
        for j in (range(len(self))[i] if isinstance(i, slice) else [i % len(self) if self else 0]):
            _DOC.add((*self._p, str(j)))
        return list.__getitem__(self, i)

    def __iter__(self):
        for j, v in enumerate(list.__iter__(self)):
            _DOC.add((*self._p, str(j)))
            yield v


def _boc(o, p: tuple):
    if isinstance(o, dict):
        d = _D({k: _boc(v, (*p, k)) for k, v in o.items()})
        d._p = p
        return d
    if isinstance(o, list):
        d = _L(_boc(v, (*p, str(i))) for i, v in enumerate(o))
        d._p = p
        return d
    return o


def _chay(i_n: tuple[int, int]) -> set[tuple]:
    i, n = i_n
    from app.kb import nap  # noqa: PLC0415
    goc = nap._doc_tho
    nap._doc_tho = lambda p: _boc(goc(p), (p.name,)) if p.parent == nap.DATA else goc(p)
    import _dau_ra as d  # noqa: PLC0415
    c = d.may_khach()
    with d.dong_bang():
        for luot in d.luot_goi(c)[i::n]:
            d.goi(c, luot)
    return set(_DOC)


def _la(o, p: tuple):
    if isinstance(o, dict):
        for k, v in o.items():
            if not k.startswith("_"):
                yield from _la(v, (*p, k))
    elif isinstance(o, list):
        for i, v in enumerate(o):
            yield from _la(v, (*p, str(i)))
    elif isinstance(o, str) and len(o.split()) >= AM_TIET:
        yield p, o


def truong(p: tuple) -> str:
    return next((x for x in reversed(p[1:]) if not x.isdigit()), "")


def tong_ket(doc: set[tuple]) -> list[dict]:
    from app.kb import do_tin, nap  # noqa: PLC0415
    g: dict[tuple, list[int]] = collections.defaultdict(lambda: [0, 0])
    vd: dict[tuple, str] = {}
    for f in sorted(nap.DATA.glob("*.json")):
        if do_tin.SO.get(f.name, {}).get("muc") == "he_thong":
            continue
        for p, s in _la(json.loads(f.read_text("utf-8")), (f.name,)):
            t = truong(p)
            if t in KHONG_PHAI_LOI or p[1] in KHONG_PHAI_LOI:
                continue
            k = (f.name, p[1], t)
            g[k][0] += p not in doc
            g[k][1] += 1
            if p not in doc:
                vd.setdefault(k, s)
    return [{"tep": k[0], "muc": k[1], "truong": k[2], "chua": a, "tong": b, "vi_du": vd.get(k, "")} for k, (a, b) in g.items()]


def viet(ds: list[dict]) -> str:
    tron = sorted((x for x in ds if x["chua"] == x["tong"] and x["chua"] >= 3), key=lambda x: (-x["chua"], x["tep"], x["muc"], x["truong"]))
    phan = sorted((x for x in ds if 0 < x["chua"] < x["tong"]), key=lambda x: (-x["chua"], x["tep"], x["muc"], x["truong"]))[:40]
    ra = ["# Lời trong kho chưa nối ra người đọc", "",
          "Dựng bằng `engine/scripts/loi_chua_noi.py`: ghi lại từng chuỗi KB engine thật sự lấy ra trong các lượt gọi của golden đầu ra. Đây là số ĐO, không phải lệnh xoá:",
          "một trường \"chưa đọc lần nào\" có thể vì chưa nối, hoặc vì golden chưa có lượt gọi tới nơi hiện nó (vd vận hạn chiêm tinh, hỏi đáp Nhân tướng). Xem mã trước khi quyết.", "",
          f"- Câu có lời cho người đọc: **{sum(x['tong'] for x in ds)}**; chưa lượt nào đọc: **{sum(x['chua'] for x in ds)}**.",
          f"- Trong đó nằm ở trường không lượt nào chạm tới: **{sum(x['chua'] for x in tron)}** câu, {len(tron)} trường.", "",
          "## Trường chưa lượt nào chạm tới", "", "| Tệp | Mục | Trường | Số câu | Ví dụ |", "|---|---|---|---:|---|"]
    ra += [f"| `{x['tep']}` | {x['muc']} | {x['truong']} | {x['chua']} | {x['vi_du'][:90].replace('|', '/')} |" for x in tron]
    ra += ["", "## Trường đọc một phần (40 trường còn nhiều câu nhất)", "", "| Tệp | Mục | Trường | Chưa đọc / tổng |", "|---|---|---|---:|"]
    ra += [f"| `{x['tep']}` | {x['muc']} | {x['truong']} | {x['chua']} / {x['tong']} |" for x in phan]
    return "\n".join(ra) + "\n"


if __name__ == "__main__":
    os.environ.pop("OPENROUTER_API_KEY", None)
    with mp.get_context("spawn").Pool(4) as po:
        doc = set().union(*po.map(_chay, [(i, 4) for i in range(4)]))
    ds = tong_ket(doc)
    RA.write_text(viet(ds), "utf-8")
    print("câu:", sum(x["tong"] for x in ds), "chưa đọc:", sum(x["chua"] for x in ds), "→", RA)

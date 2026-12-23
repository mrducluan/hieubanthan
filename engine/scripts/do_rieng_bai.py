# -*- coding: utf-8 -*-
"""RIÊNG-1 — đo ĐỘ RIÊNG của bài Luận giải: người khác nhau nhận bao nhiêu lời giống nhau.

Chỉ đếm LỜI LUẬN người đọc thật sự thấy (đúng cách web vẽ: hộp, tóm tắt, đoạn, trả lời thẳng, hoá giải, thẻ người, dòng
"Cần lưu ý"). Không đếm câu hỏi mở đầu, câu ranh giới (bác sĩ, luật sư), mục "Dân gian thường làm", căn cứ, tên nguồn —
những phần ấy giống nhau là đúng.

Con số được thay bằng "#" trước khi so: "Năm 2031 nên chú ý…" và "Năm 2034 nên chú ý…" là cùng một câu, đổi năm không làm
nó riêng hơn.

    cd engine && python scripts/do_rieng_bai.py            # in bảng + câu chung nhất
    python scripts/do_rieng_bai.py --bo tuvi --top 60

Cửa CI: `tests/test_do_rieng_bai.py` (trần chỉ giảm)."""
from __future__ import annotations

import argparse
import collections
import datetime as dt
import random
import re
import sys
from pathlib import Path

GOC = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(GOC))
sys.path.insert(0, str(GOC / "scripts"))

NGAY_XEM = dt.date(2026, 11, 10)
CHUNG = 0.5      # câu mà ≥ một nửa số người cùng nhận
RIENG = 0.1      # câu mà < 1/10 số người nhận
NGAN = 5         # câu ngắn hơn ngần này chữ là nhãn, không phải lời


def la_mau(so: int, tuoi: tuple[int, int] = (20, 64), hat: int = 7) -> list[tuple[dt.date, int, str]]:
    """Người mẫu tất định: ngày sinh rải đều trong khoảng tuổi, đủ canh giờ, nam nữ xen kẽ."""
    rd = random.Random(hat)
    dau, cuoi = NGAY_XEM.replace(year=NGAY_XEM.year - tuoi[1]), NGAY_XEM.replace(year=NGAY_XEM.year - tuoi[0])
    return [(dau + dt.timedelta(days=rd.randrange((cuoi - dau).days)), rd.randrange(12), "nam" if i % 2 else "nu")
            for i in range(so)]


def _cau(s) -> list[str]:
    if not isinstance(s, str):
        return []
    s = re.sub(r"\d+", "#", s)
    ra = [c.strip(" .;:,–—") for c in re.split(r"(?<=[.!?…])\s+|\n+", s)]
    return [c for c in ra if len(c.split()) >= NGAN and not c.endswith("?")]


def loi_thay(bc: dict) -> list[tuple[str, str]]:
    """[(mã chương, câu)] — lời luận hiện trên trang, mỗi câu một lần mỗi chương."""
    ra: list[tuple[str, str]] = []

    def them(ma, *chuoi):
        for s in chuoi:
            ra.extend((ma, c) for c in _cau(s))

    for d in bc.get("luu_y_mang") or []:
        them("luu_y_mang", d.get("luu_y"), d.get("viec"))
    for c in bc.get("chuong") or []:
        ma = c.get("ma") or ""
        them(ma, c.get("tom_tat"))
        for h in c.get("hop") or []:
            if h.get("it_lien_quan"):
                continue
            them(ma, h.get("tieu_de"), h.get("noi_dung"))
            if h.get("huong_xu_ly") and h["huong_xu_ly"] not in (h.get("noi_dung") or ""):
                them(ma, h["huong_xu_ly"])
        mt = c.get("mien_tru")
        them(ma, *[d for d in c.get("doan") or [] if isinstance(d, str) and d != mt and d != c.get("tom_tat")])
        hc = c.get("loi_hoan_canh") or {}
        them(ma, hc.get("tieu_de"), hc.get("noi_dung"))
        lh = c.get("luan_hoi") or {}
        for t in lh.get("tra_loi") or []:
            if not t.get("it_lien_quan"):
                them(ma, t.get("tra_loi"), t.get("giai_thich"))
        for n in lh.get("nguoi") or []:
            for v in n.values():
                them(ma, *(v if isinstance(v, list) else [v]))
        hg = lh.get("hoa_giai") or {}
        for k in ("phat_huy", "can_sua", "canh_bao"):
            them(ma, *[x.get("loi") if isinstance(x, dict) else x for x in hg.get(k) or []])
    return list(dict.fromkeys(ra))


def bai(bo: str, d: dt.date, ti: int, gt: str) -> dict:
    import do_phoi_kb as dp
    return (dp.chay_tuvi if bo == "tuvi" else dp.chay_battu)(d, ti, gt)


def do(bo: str, la: list) -> dict:
    return tinh(bo, [loi_thay(bai(bo, *x)) for x in la])


def tinh(bo: str, ds: list) -> dict:
    n = len(ds)
    dem = collections.Counter(c for r in ds for c in {c for _, c in r})
    noi: dict[str, set] = collections.defaultdict(set)
    chung = rieng = tong = 0
    theo: dict[str, list[int]] = collections.defaultdict(lambda: [0, 0, 0])
    for r in ds:
        for ma, c in r:
            noi[c].add(ma)
            tl, dai = dem[c] / n, len(c)
            tong += dai
            theo[ma][2] += dai
            if tl >= CHUNG:
                chung += dai
                theo[ma][0] += dai
            elif tl < RIENG:
                rieng += dai
                theo[ma][1] += dai
    return {"bo": bo, "so_nguoi": n, "chung": chung / tong, "rieng": rieng / tong, "ky_tu": tong // n,
            "cau_chung": sorted(((dem[c], c, sorted(noi[c])) for c in dem if dem[c] / n >= CHUNG), reverse=True),
            "theo_chuong": {k: (a / t, b / t, t // n) for k, (a, b, t) in theo.items()}}


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--bo", choices=["tuvi", "battu"], action="append")
    ap.add_argument("--so", type=int, default=80)
    ap.add_argument("--top", type=int, default=40)
    a = ap.parse_args()
    for bo in a.bo or ["tuvi", "battu"]:
        k = do(bo, la_mau(a.so))
        print(f"\n== {bo}: {k['so_nguoi']} người, {k['ky_tu']} ký tự lời / bài — chung {k['chung']:.1%}, riêng {k['rieng']:.1%}")
        for ma, (c, r, t) in k["theo_chuong"].items():
            print(f"   {ma:16} chung {c:5.0%}  riêng {r:5.0%}  {t} ký tự")
        print(f"   {len(k['cau_chung'])} câu ≥ {CHUNG:.0%} người cùng nhận:")
        for so, c, o in k["cau_chung"][:a.top]:
            print(f"   {so:3} [{','.join(o)}] {c}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

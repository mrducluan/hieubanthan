# -*- coding: utf-8 -*-
"""EN ↔ VI liên thông (chủ dự án 2026-12-10: "KB các mảng huyền học bản EN ⇔ VI phải update như nhau").

Cửa SỔ CHỈ GIẢM cho bản phủ KB tiếng Anh (`kb/data/en/<tệp>.json`), cùng khuôn với `web/e2e/lech-vi-en.json`:
với mỗi tệp KB có bản phủ, đếm chuỗi TIẾNG VIỆT của bản gốc mà bản phủ HOÀN TOÀN không có khoá tương ứng (khoá đặt `null` =
cố ý tắt, không tính). Con số ghi ở `fixtures/golden/kb_en_vang.json`:
  * VI thêm chuỗi mà bản Anh không thêm  → đỏ ("thêm bản Anh vào kb/data/en/…");
  * bản Anh bù thêm khoá                  → đỏ ("sổ chỉ giảm — chạy lại để ghi sổ mới", tránh để sổ cũ che hồi quy sau này).
Không tính: mã định danh (giá trị chỉ gồm tên riêng của `ten_en.json`: cung / sao / hành…) và danh sách nhận diện câu hỏi GÕ BẰNG TIẾNG VIỆT (`bien_the`, `cum_cam`, `cum_giong_ai`, …) — cố ý chỉ có bản Việt,
bản Anh có danh sách riêng ở `thuat_ngu_en.json` / `cum_cam_en`.

Ghi lại sổ sau khi bù bản Anh:  GHI_SO_KB_EN=1 python -m pytest tests/test_kb_en_phu.py
"""
from __future__ import annotations

import json
import os
import re
import unicodedata
from pathlib import Path

DATA = Path(__file__).resolve().parents[1] / "app" / "kb" / "data"
SO = Path(__file__).resolve().parents[1] / "fixtures" / "golden" / "kb_en_vang.json"
CO_DAU = re.compile(r"[ăâđêôơưáàảãạấầẩẫậắằẳẵặéèẻẽẹếềểễệíìỉĩịóòỏõọốồổỗộớờởỡợúùủũụứừửữựýỳỷỹỵ]", re.I)
# Khoá chứa danh sách nhận diện / so khớp văn bản người dùng gõ bằng tiếng Việt — không có nghĩa dịch.
KHOA_NHAN_DIEN = {"bien_the", "cum_cam", "cum_giong_ai", "cam_an_toan", "tang_2", "cum_chung_chung", "tu_khoa"}
_VANG = object()


def _gon(t: str) -> str:
    """Bỏ dấu + chữ thường (Thuỷ = Thủy) để so tên riêng."""
    d = unicodedata.normalize("NFD", t.replace("đ", "d").replace("Đ", "D"))
    return "".join(c for c in d if unicodedata.category(c) != "Mn").lower().strip()


def _ten_rieng() -> set[str]:
    """Tên riêng (cung, sao, hành, chi, tỉnh…) của `ten_en.json`: giá trị chỉ gồm những tên này là MÃ ĐỊNH DANH để tra cứu
    trong code (vd `cung_tv: "Phu Thê"`) — phải giữ chữ Việt, dịch đi là hỏng tra cứu; hiển thị đã đi qua `kb.ten`."""
    kq: set[str] = set()

    def duyet(o):
        if isinstance(o, dict):
            for k, v in o.items():
                kq.add(_gon(k))
                duyet(v)
    duyet(json.loads((DATA / "ten_en.json").read_text("utf-8")))
    return kq


_TEN = _ten_rieng()
_TACH = re.compile(r"\s*(?:[-–,/·&]|\bvà\b)\s*")


def _la_ma_dinh_danh(v: str) -> bool:
    phan = [p for p in _TACH.split(v) if p]
    return bool(phan) and all(_gon(p) in _TEN for p in phan)


def _lay(goc, duong):
    for k in duong:
        if goc is None:
            return None            # cha đặt null = cố ý tắt
        try:
            goc = goc[k]
        except (KeyError, IndexError, TypeError):
            return _VANG
    return goc


def _la(o, duong=()):
    if isinstance(o, dict):
        for k, v in o.items():
            if k.startswith("_") or k in KHOA_NHAN_DIEN:
                continue
            yield from _la(v, duong + (k,))
    elif isinstance(o, list):
        for i, v in enumerate(o):
            yield from _la(v, duong + (i,))
    elif isinstance(o, str) and len(o) > 3 and CO_DAU.search(o) and not _la_ma_dinh_danh(o):
        yield duong


def do_vang() -> dict[str, int]:
    kq: dict[str, int] = {}
    for f in sorted((DATA / "en").glob("*.json")):
        goc = DATA / f.name
        if not goc.exists():
            continue
        vi, en = json.loads(goc.read_text("utf-8")), json.loads(f.read_text("utf-8"))
        # "" = mục mới do `scripts/khoa_dich.py --dong-bo` chừa chỗ (NN-1): chưa dịch, `nap.gop` hiện chữ Việt
        n = sum(1 for d in _la(vi) if (x := _lay(en, d)) is _VANG or x == "")
        if n:
            kq[f.name] = n
    return kq


def tep_chua_co_ban_en() -> list[str]:
    """Tệp KB gốc có chuỗi tiếng Việt cần dịch mà CHƯA có tệp `en/` nào (tệp chỉ có số liệu / chữ Hán / danh mục kỹ thuật bỏ qua)."""
    kq = []
    for f in sorted(DATA.glob("*.json")):
        if (DATA / "en" / f.name).exists():
            continue
        try:
            vi = json.loads(f.read_text("utf-8"))
        except ValueError:
            continue
        if next(_la(vi), None) is not None:
            kq.append(f.name)
    return kq


def test_so_vang_ban_phu_en_chi_giam():
    thuc = do_vang()
    chua = tep_chua_co_ban_en()
    if os.environ.get("GHI_SO_KB_EN") == "1":
        SO.write_text(json.dumps({"_ghi_chu": __doc__.split("\n")[0], "_chua_co_tep_en": chua, **thuc}, ensure_ascii=False, indent=1) + "\n", "utf-8")
        return
    sach = json.loads(SO.read_text("utf-8"))
    moi = sorted(set(chua) - set(sach.get("_chua_co_tep_en", [])))
    het = sorted(set(sach.get("_chua_co_tep_en", [])) - set(chua))
    assert not moi, f"Tệp KB mới có chữ Việt mà chưa có bản en/: {moi} — thêm kb/data/en/<tệp>.json (hoặc ghi lý do ở docs/EN-TIEN-DO.md rồi GHI_SO_KB_EN=1)."
    assert not het, f"Đã có bản en/ cho {het} — sổ chỉ giảm, ghi lại bằng GHI_SO_KB_EN=1."
    so = {k: v for k, v in sach.items() if not k.startswith("_")}
    tang = {k: (so.get(k, 0), v) for k, v in thuc.items() if v > so.get(k, 0)}
    giam = {k: (v, thuc.get(k, 0)) for k, v in so.items() if thuc.get(k, 0) < v}
    assert not tang, ("Bản gốc tiếng Việt có chuỗi mới mà bản phủ en/ chưa có (sổ → hiện): "
                      + "; ".join(f"{k} {a}→{b}" for k, (a, b) in tang.items())
                      + " — thêm bản Anh vào kb/data/en/<tệp>.json (khoá đặt null nếu CỐ Ý chỉ bản Việt, kèm lý do ở docs/EN-TIEN-DO.md).")
    assert not giam, ("Bản Anh đã bù thêm — sổ chỉ giảm, ghi lại bằng GHI_SO_KB_EN=1: "
                      + "; ".join(f"{k} {a}→{b}" for k, (a, b) in giam.items()))

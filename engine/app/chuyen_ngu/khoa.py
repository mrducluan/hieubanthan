# -*- coding: utf-8 -*-
"""NN-1 — KHOÁ DỊCH: mỗi câu của bản phủ ngôn ngữ nhớ DẤU VÂN TAY của câu Việt mà nó dịch.

Vì sao cần: `kb/nap.gop` ghép bản phủ vào bản gốc theo ĐƯỜNG DẪN (khoá, số thứ tự). Hai lỗi vì thế im lặng:
1. **Bản dịch cũ** — câu Việt được viết lại, câu Anh vẫn nói ý cũ (đo 26/12/2026: 307 câu, ~40 câu nói khác hẳn);
2. **Lệch chỗ** — chèn / xoá một mục giữa danh sách Việt thì mọi câu dịch phía sau nhảy sang mục khác.
Cửa `test_kb_en_phu` chỉ thấy câu THIẾU nên không bắt được cả hai.

Khoá là tệp `fixtures/khoa_dich/<ngôn ngữ>/<tệp>.json` cùng khung với bản phủ; lá = 8 ký tự dấu câu Việt + 6 ký tự dấu câu dịch.
Nhớ cả hai nên biết "câu Việt đổi mà câu dịch chưa đổi" (cũ) khác với "cả hai cùng đổi" (đã dịch lại) mà không cần tra git.
Chỉ dùng lúc soạn và trong CI — engine lúc chạy không đọc, bản phủ không đổi khuôn. Mọi hàm ở đây thuần dữ liệu → dùng cho mọi ngôn ngữ.
"""
from __future__ import annotations

import hashlib
import re
import unicodedata
from collections.abc import Iterator
from typing import Any

# Danh sách nhận diện chữ người dùng gõ: mỗi ngôn ngữ một danh sách riêng, không phải bản dịch từng mục.
KHOA_NHAN_DIEN = {"bien_the", "cum_cam", "cum_giong_ai", "cam_an_toan", "tang_2", "cum_chung_chung", "tu_khoa", "tu_hien_dai"}
_VANG = object()
_BO_DAU = {ord(c): None for c in "\u0300\u0301\u0303\u0309\u0323"}      # năm dấu thanh; giữ mũ, móc, trăng (â ≠ a)
_THANH = re.compile("[\u0300\u0301\u0303\u0309\u0323]")


def van_tay(cau: str) -> str:
    """8 ký tự hex. Bỏ qua khác biệt KHÔNG đổi nghĩa: khoảng trắng, dạng Unicode, chỗ đặt dấu thanh (hoá / hóa, thuỷ / thủy)."""
    tu = []
    for t in unicodedata.normalize("NFD", cau).split():
        tu.append(t.translate(_BO_DAU) + "".join(sorted(_THANH.findall(t))))     # dấu thanh dời về cuối từ
    return hashlib.sha256(" ".join(tu).encode()).hexdigest()[:8]


def la(cau_viet: str, cau_dich: str) -> str:
    return van_tay(cau_viet) + van_tay(cau_dich)[:6]


def _la_danh_sach_rieng(vi: Any, phu: Any) -> bool:
    """Danh sách chuỗi mà bản phủ DÀI HƠN gốc = từ khoá nhận diện của ngôn ngữ kia (luật nối thêm của `nap.gop`)."""
    return (isinstance(vi, list) and isinstance(phu, list) and len(phu) > len(vi)
            and all(isinstance(x, str) for x in vi) and all(isinstance(x, str) for x in phu))


def cap(vi: Any, phu: Any, duong: tuple = ()) -> Iterator[tuple[tuple, str, str]]:
    """Mọi cặp (đường, câu Việt, câu dịch) mà lúc chạy `nap.gop` THAY chữ Việt bằng chữ bản phủ."""
    if isinstance(vi, dict) and isinstance(phu, dict):
        for k, v in vi.items():
            if k in phu and not k.startswith("_") and k not in KHOA_NHAN_DIEN:
                yield from cap(v, phu[k], duong + (k,))
    elif isinstance(vi, list) and isinstance(phu, list):
        if not _la_danh_sach_rieng(vi, phu):
            for i, (a, b) in enumerate(zip(vi, phu)):
                yield from cap(a, b, duong + (i,))
    elif isinstance(vi, str) and vi.strip() and isinstance(phu, str) and phu.strip():
        yield duong, vi, phu


def _lay(o: Any, duong: tuple) -> Any:
    for k in duong:
        try:
            o = o[k]
        except (KeyError, IndexError, TypeError):
            return _VANG
    return o


def dung(vi: Any, phu: Any, cu: Any = None, giu_cu: set[tuple] = frozenset()) -> Any:
    """Dựng khoá cho hiện trạng (mọi cặp coi là khớp). `giu_cu`: đường giữ dấu cũ trong khoá `cu` — câu vẫn chờ dịch lại."""
    if isinstance(vi, dict) and isinstance(phu, dict):
        ra = {}
        for k in phu:
            if k in vi and not k.startswith("_") and k not in KHOA_NHAN_DIEN:
                x = dung(vi[k], phu[k], cu.get(k) if isinstance(cu, dict) else None, {d[1:] for d in giu_cu if d[:1] == (k,)})
                if x not in (None, {}, []):
                    ra[k] = x
        return ra
    if isinstance(vi, list) and isinstance(phu, list):
        if _la_danh_sach_rieng(vi, phu):
            return None
        ra = [dung(a, b, cu[i] if isinstance(cu, list) and i < len(cu) else None, {d[1:] for d in giu_cu if d[:1] == (i,)})
              for i, (a, b) in enumerate(zip(vi, phu))]
        return ra if any(x not in (None, {}, []) for x in ra) else None
    if isinstance(vi, str) and vi.strip() and isinstance(phu, str) and phu.strip():
        return cu if () in giu_cu and isinstance(cu, str) else la(vi, phu)
    return None


def soat(vi: Any, phu: Any, khoa: Any) -> dict[str, list[tuple]]:
    """→ {"cu": câu Việt đã đổi mà câu dịch chưa đổi (PHẢI đọc lại), "chua_ghi": khoá chưa theo kịp câu dịch mới / vừa dịch lại
    (chạy --dong-bo là xong), "thua": dấu không còn câu}."""
    cu, chua, co = [], [], set()
    for d, v, p in cap(vi, phu):
        co.add(d)
        k = _lay(khoa, d)
        if k == la(v, p):
            continue
        if isinstance(k, str) and k[8:] == van_tay(p)[:6]:
            cu.append(d)
        else:
            chua.append(d)

    def cac_la(o: Any, d: tuple = ()) -> Iterator[tuple]:
        if isinstance(o, str):
            yield d
        elif isinstance(o, (dict, list)):
            for k, v in (o.items() if isinstance(o, dict) else enumerate(o)):
                yield from cac_la(v, d + (k,))
    return {"cu": cu, "chua_ghi": chua, "thua": [d for d in cac_la(khoa or {}) if d not in co]}


# ------------------------------------------------------------------ dời bản dịch theo nội dung khi danh sách gốc đổi chỗ
def _dau(o: Any) -> set[str]:
    """Tập dấu câu VIỆT trong một mục khoá."""
    if isinstance(o, str):
        return {o[:8]}
    if isinstance(o, dict):
        return set().union(*(_dau(v) for v in o.values())) if o else set()
    return set().union(*(_dau(v) for v in o)) if isinstance(o, list) and o else set()


def _dau_viet(o: Any) -> set[str]:
    if isinstance(o, str):
        return {van_tay(o)} if o.strip() else set()
    if isinstance(o, dict):
        return set().union(*(_dau_viet(v) for k, v in o.items() if not k.startswith("_"))) if o else set()
    return set().union(*(_dau_viet(v) for v in o)) if isinstance(o, list) and o else set()


def _ghep(khoa: list, vi: list) -> dict[int, int] | None:
    """Mục cũ i → mục mới j của một danh sách; None khi danh sách KHÔNG đổi chỗ (mọi mục vẫn đúng vị trí hoặc chỉ sửa tại chỗ)."""
    cu, moi = [_dau(x) for x in khoa], [_dau_viet(x) for x in vi]
    ung = sorted(((len(a & b) / len(a), -abs(i - j), i, j) for i, a in enumerate(cu) if a for j, b in enumerate(moi) if a & b),
                 reverse=True)
    di: dict[int, int] = {}
    den: set[int] = set()
    for ti_le, _, i, j in ung:
        if ti_le >= 0.5 and i not in di and j not in den:
            di[i] = j
            den.add(j)
    if all(i == j for i, j in di.items()) and len(vi) >= len(khoa):
        return None
    # Mục cũ không tìm thấy nội dung ở đâu: sửa hẳn tại chỗ → theo mục đứng liền trước; chỗ đó đã có chủ → coi như bị xoá.
    for i in range(len(khoa)):
        if i not in di and cu[i]:
            j = di[i - 1] + 1 if i and i - 1 in di else i
            if j < len(vi) and j not in den:
                di[i] = j
                den.add(j)
    return di


def doi_cho(vi: Any, phu: Any, khoa: Any, duong: tuple = (), nhat_ky: list | None = None) -> tuple[Any, Any]:
    """→ (bản phủ, khoá) đã dời theo NỘI DUNG câu Việt. Mục mới của danh sách nhận chỗ trống ({} / "") → hiện là "chưa dịch"
    thay vì mang nhầm câu của mục khác. Dữ liệu không đổi chỗ → trả y nguyên. `nhat_ky` nhận (đường, {cũ: mới})."""
    if isinstance(vi, dict) and isinstance(phu, dict) and isinstance(khoa, dict):
        p2, k2 = dict(phu), dict(khoa)
        for k in khoa:
            if k in vi and k in phu:
                p2[k], k2[k] = doi_cho(vi[k], phu[k], khoa[k], duong + (k,), nhat_ky)
        return p2, k2
    if isinstance(vi, list) and isinstance(phu, list) and isinstance(khoa, list):
        di = _ghep(khoa, vi)
        if di is not None:
            if nhat_ky is not None:
                nhat_ky.append((duong, {i: j for i, j in sorted(di.items()) if i != j}))
            n = max(di.values(), default=-1) + 1
            trong: Any = "" if all(isinstance(x, str) for x in vi) else {}
            p2, k2 = [trong] * n, [None] * n
            for i, j in di.items():
                p2[j], k2[j] = phu[i] if i < len(phu) else trong, khoa[i]
            phu, khoa = p2, k2
        p3, k3 = list(phu), list(khoa)
        for i, x in enumerate(khoa):
            if x is not None and i < len(vi) and i < len(phu):
                p3[i], k3[i] = doi_cho(vi[i], phu[i], x, duong + (i,), nhat_ky)
        return p3, k3
    return phu, khoa

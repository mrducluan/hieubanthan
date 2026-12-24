# -*- coding: utf-8 -*-
"""HN-HOI — ô "Hôm nay bạn đang thắc mắc gì?" (RULES, tất định, không LLM).

Câu gõ ở trang Hôm nay, khi là một CÂU HỎI, được dẫn tới nơi có lời giải: chỉ GHÉP ba thứ đã có —
  1. bộ hiểu câu của Cố vấn (`co_van_hieu`: việc cụ thể, kiểu câu) và của hỏi đáp (`mo_dau.dieu_hoi`: điều được hỏi),
     dự phòng bằng ý định Hôm nay;
  2. sổ ý định chung KC-3 (`y_dinh_chung`): mã chung → link + nhãn ĐÃ CÓ của từng môn;
  3. câu quyết định ("có nên", "khi nào", "A hay B") → lối "Hỏi một quyết định" (/co-van) đứng đầu, web tự điền câu
     từ máy người dùng (engine không trả lại câu gõ).
Không lời luận mới, không mức, không điểm. Câu đặc biệt (khủng hoảng, từ chối…) không có lối — lời hỗ trợ đi đường cũ.
Người chưa đủ 16 tuổi tròn: không lối việc người lớn (công việc, tiền, tình cảm), không lối Cố vấn."""
from __future__ import annotations

import re

from app import config
from app.hoidap import chung, mo_dau
from app.kb import y_dinh_chung
from app.kb.loi import L
from app.luangiai import co_van_hieu

TOI_DA_LOI = 4
KIEU_QUYET_DINH = frozenset({"co_nen", "khi_nao", "so_sanh"})
BO_DUOI_16 = frozenset({"cong_viec", "kinh_doanh_tien", "tinh_cam"})

_HOI_VI = re.compile(r"(the nao|ra sao|vi sao|tai sao|lam sao|sao vay|bao gio|hay khong|duoc khong|co .{1,60} khong\b|"
                     r"\b(gi|sao|nao|khong|chua|nhi|ha|a)$)")
_HOI_EN = re.compile(r"^(should|what|why|how|when|will|is|am|are|can|could|do|does|would|where|who)\b")

_NHA = [r"huong nha", r"huong cua", r"phong thuy", r"huong (bep|giuong|ban)", r"nha (toi|minh|em) huong"]
_NHOM_SANG_CHUNG = {"nha_cua": "nha_cua", "dau_tu": "kinh_doanh_tien", "ban_hang": "kinh_doanh_tien",
                    "viec_lam": "cong_viec", "cuoi_hoi": "tinh_cam"}


def _la_cau_hoi(t: str, raw: str, kieu: str) -> bool:
    return "?" in raw or kieu in KIEU_QUYET_DINH or bool(_HOI_VI.search(t)) or bool(_HOI_EN.search(t))


def _ma_chung(t: str, raw: str) -> tuple[str | None, bool]:
    """→ (mã ý định chung, có phải việc cụ thể của Cố vấn)."""
    v = co_van_hieu.viec(t)
    if v:
        ma = y_dinh_chung.tu_ma_rieng("co_van", v.ma)
        if ma:
            return ma, True
    d = mo_dau.dieu_hoi(t, raw)
    if d:
        ma = y_dinh_chung.tu_ma_rieng("hoi_dap", d.get("mang"))
        if ma:
            return ma, False
    from app.luangiai import hom_nay  # noqa: PLC0415 — hom_nay gọi lại module này
    for yd in hom_nay.nhan_dien_y_dinh(raw):
        ma = y_dinh_chung.tu_ma_rieng("hom_nay", yd)
        if ma:
            return ma, False
    if chung.co(t, _NHA):
        return "nha_cua", False
    for nhom in hom_nay.nhom_chua_ho_tro(raw):          # nhóm việc Hôm nay chưa có ý định riêng → mã chung gần nhất
        if nhom in _NHOM_SANG_CHUNG:
            return _NHOM_SANG_CHUNG[nhom], False
    return None, False


def loi_giai(cau: str | None, tuoi: int | None = None) -> dict | None:
    """Câu gõ → {"ma", "ten", "loi": [{mo_dun, ten_mo_dun, duong, nhan, dien_cau}]} hoặc None (không phải câu hỏi,
    câu đặc biệt, chưa rõ chủ đề). `tuoi` = tuổi tròn của người xem (None = coi như người lớn)."""
    raw = (cau or "").strip()
    if not raw:
        return None
    t = chung.chuan_hoa_cau(raw)
    if chung.dac_biet(t, raw) is not None:
        return None
    kieu = co_van_hieu.kieu(t)
    if kieu == "kien_thuc" or not _la_cau_hoi(t, raw, kieu):
        return None
    nho = tuoi is not None and tuoi < config.TUOI_NGUOI_LON
    ma, viec_cv = _ma_chung(t, raw)
    if ma is None or (nho and ma in BO_DUOI_16):
        return None                       # chưa rõ chủ đề → không đoán lối (Cố vấn cũng cần biết việc gì)
    loi: list[dict] = []
    if not nho and kieu in KIEU_QUYET_DINH:
        loi.append({"mo_dun": "co_van", "ten_mo_dun": y_dinh_chung.ten_mo_dun("co_van"), "duong": "/co-van",
                    "nhan": L("thac_mac.co_van", "Xem câu này theo ba cách: con người, thời điểm, không gian"),
                    "dien_cau": True})
    g = y_dinh_chung.goi_mo(ma, "hom_nay", TOI_DA_LOI - len(loi)) or {}
    loi += [{"mo_dun": x["mo_dun"], "ten_mo_dun": x["ten_mo_dun"], "duong": x["duong"], "nhan": x["nhan"],
             "dien_cau": False} for x in g.get("lien_ket", [])]
    return {"ma": ma, "ten": g.get("ten"), "loi": loi} if loi else None

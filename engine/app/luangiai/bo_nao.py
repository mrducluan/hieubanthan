# -*- coding: utf-8 -*-
"""BN-2 — trọng tài của "bộ não tự cải tiến" (docs/BO-NAO-TU-CAI-TIEN.md mục 3.2 – 3.3).

Từ CON SỐ TỔNG web máy chủ đọc ở Supabase (engine không chạm DB), xếp một HÀNG ĐỢI ngắn cho người duyệt: chỗ nào trong
kho tri thức đang bị nhiều người bấm "Chưa đúng", loại câu hỏi nào kho chưa trả lời được. Tất định, không AI.

Vì sao gộp theo NHÓM mã chứ không theo từng mã: luật cũ (LG-ĐS) cần ≥ 30 phiếu cho MỘT mã; phiếu rải trên hàng trăm mã
nên ở lượng truy cập thấp không mã nào chạm ngưỡng. Ở đây mã được gộp theo tiền tố (`ds.bt.van_han.ty_kien.x` →
`ds.bt.van_han.ty_kien` → `ds.bt.van_han`), đếm theo NGƯỜI (một người bấm nhiều hộp chỉ tính một lần — SQL
`bn_phieu_theo_nhom`, migration 0047), và dùng cận dưới Wilson thay ngưỡng cứng: nhóm vào hàng đợi khi CHẮC CHẮN (90 %)
có ít nhất `NGUONG_CAN_DUOI` số người không đồng ý.

Ranh giới tầng HỌC giữ nguyên: trọng tài chỉ xếp hàng đợi. Không sinh câu luận, không gợi ý lời thay thế, không đổi mức,
không hạ hộp (luật hạ hộp ≥ 100 phiếu & < 40 % và con số công khai ≥ 30 phiếu của LG-ĐS không đổi)."""
from __future__ import annotations

import math
import re

Z_90 = 1.645                 # Wilson hai phía 90 %
TOI_THIEU_NGUOI = 5          # ít người hơn thì chưa xét
NGUONG_CAN_DUOI = 0.20       # chắc chắn ≥ 1/5 số người không đồng ý (rõ ràng cao hơn mức chung của site)
HOI_TOI_THIEU = 5            # loại câu hỏi không phủ lặp lại ≥ 5 lượt trong kỳ
TOI_DA = 5                   # hàng đợi mỗi tuần ≤ 5 mục — người duyệt đọc trong ~30 phút
TRONG_SO_HOI = 0.2           # một lượt hỏi không phủ nhẹ hơn một người bấm "chưa đúng" đã qua cận dưới

# Đoạn thứ hai của mã `ds.<đoạn>.…` là TÊN MẢNG (không phải chương) → nhóm hai đoạn là cả mảng, quá rộng để sửa.
# Cùng danh sách với `mangCuaMa` của web (lib/kiem-chung.ts) + các nhóm liên mảng.
MANG_DAU = frozenset({"bt", "phongthuy", "kinhdich", "thanso", "nhantuong", "chan_dung", "tarot", "giao_thoa", "tgt",
                      "tam_tai", "chiem_tinh", "hn", "tro_luc", "kymon", "chitay"})
_MA = re.compile(r"^[a-z0-9_]+(\.[a-z0-9_+-]+){1,8}$")
_TEN = re.compile(r"^[a-z0-9_]{1,40}$")


def wilson(k: int, n: int, z: float = Z_90) -> tuple[float, float]:
    """Khoảng Wilson cho tỉ lệ k / n. n ≤ 0 → (0, 1) (không biết gì). Kết quả làm tròn 4 chữ số."""
    if n <= 0:
        return 0.0, 1.0
    k = min(max(k, 0), n)
    p = k / n
    mau = 1.0 + z * z / n
    tam = (p + z * z / (2 * n)) / mau
    nua = z * math.sqrt(p * (1.0 - p) / n + z * z / (4.0 * n * n)) / mau
    return round(max(0.0, tam - nua), 4), round(min(1.0, tam + nua), 4)


def _so(x) -> int | None:
    return x if isinstance(x, int) and not isinstance(x, bool) and x >= 0 else None


def _la_ca_mang(nhom: str) -> bool:
    d = nhom.split(".")
    return len(d) < 2 or (len(d) == 2 and d[1] in MANG_DAU)


def _xet_nhom(nhom: list[dict]) -> tuple[list[dict], int]:
    """→ (mục `kb_viet_lai` đã bỏ nhóm cha, số nhóm chưa đủ người)."""
    dat: dict[tuple[str, str], dict] = {}
    chua_du = 0
    for d in nhom:
        if not isinstance(d, dict):
            continue
        ma, loai = d.get("nhom"), d.get("loai")
        nguoi, kd = _so(d.get("nguoi")), _so(d.get("nguoi_khong_dong"))
        if not isinstance(ma, str) or not isinstance(loai, str) or not _MA.match(ma) or not _TEN.match(loai):
            continue
        if nguoi is None or kd is None or kd > nguoi or _la_ca_mang(ma):
            continue
        if nguoi < TOI_THIEU_NGUOI:
            chua_du += 1
            continue
        duoi, _ = wilson(kd, nguoi)
        if duoi < NGUONG_CAN_DUOI:
            continue
        dat[(loai, ma)] = {
            "loai": "kb_viet_lai", "khoa": ma, "loai_phieu": loai, "nguoi": nguoi, "khong_dong": kd,
            "ti_le": round(kd / nguoi, 4), "can_duoi": duoi, "diem": round(kd * duoi, 4),
            "ly_do": f"{kd} / {nguoi} người bấm phần lớn là «Chưa đúng» ở nhóm này; chắc chắn 90 % rằng ít nhất "
                     f"{round(duoi * 100)} % không đồng ý.",
        }
    # Sửa đúng chỗ: nhóm cha bị bỏ khi MỘT nhóm con đã vào hàng đợi gánh từ nửa số người không đồng ý của cha trở lên
    # (cha lệch vì con). Con chỉ gánh phần nhỏ → giữ cả cha (vấn đề rải khắp chương, không chỉ ở hộp ấy).
    giu = [m for (loai, ma), m in dat.items()
           if not any(l2 == loai and m2 != ma and m2.startswith(ma + ".") and c["khong_dong"] * 2 >= m["khong_dong"]
                      for (l2, m2), c in dat.items())]
    return giu, chua_du


def _xet_hoi(hoi: list[dict]) -> list[dict]:
    gop: dict[str, int] = {}
    for d in hoi:
        if not isinstance(d, dict):
            continue
        mo, loai, so = d.get("mo_dun"), d.get("loai"), _so(d.get("so"))
        if not isinstance(mo, str) or not _TEN.match(mo) or not isinstance(loai, str) or so is None:
            continue
        loai = re.sub(r"[^a-z0-9_/+-]", "", loai.lower())[:60] or "khac"   # loại là mã phân loại của engine, không phải chữ người dùng
        gop[f"{mo}/{loai}"] = gop.get(f"{mo}/{loai}", 0) + so
    return [{"loai": "dinh_tuyen", "khoa": k, "so": n, "diem": round(n * TRONG_SO_HOI, 4),
             "ly_do": f"{n} lượt hỏi thuộc loại này kho chưa trả lời đầy đủ trong kỳ."}
            for k, n in gop.items() if n >= HOI_TOI_THIEU]


def xep_hang(nhom: list[dict], hoi: list[dict], *, toi_da: int = TOI_DA) -> dict:
    """`nhom` = dòng của `bn_phieu_theo_nhom` [{loai, nhom, do_sau, phieu, phieu_cd, nguoi, nguoi_khong_dong}];
    `hoi` = [{mo_dun, loai, so}] loại câu hỏi KHÔNG phủ đầy đủ trong kỳ (`thong_ke_hoi.loai_khong_phu`).
    → {hang_doi: ≤ toi_da mục xếp theo điểm, con_lai, xet, nguong}. Dòng hỏng bị bỏ qua."""
    kb, chua_du = _xet_nhom(nhom or [])
    tat_ca = sorted(kb + _xet_hoi(hoi or []), key=lambda m: (-m["diem"], m["khoa"]))
    toi_da = min(max(int(toi_da), 1), 20)
    return {
        "hang_doi": tat_ca[:toi_da],
        "con_lai": max(0, len(tat_ca) - toi_da),
        "xet": {"nhom": len(nhom or []), "nhom_chua_du_nguoi": chua_du, "loai_hoi": len(hoi or [])},
        "nguong": {"toi_thieu_nguoi": TOI_THIEU_NGUOI, "can_duoi": NGUONG_CAN_DUOI, "hoi_toi_thieu": HOI_TOI_THIEU,
                   "toi_da": TOI_DA},
    }


# ------------------------------------------------------------------ BN-4: chấm một thay đổi sau ngày kiểm (sổ kết quả)
KQ_TOI_THIEU = 8             # mỗi phía (trước / sau) cần ít nhất 8 người đã bấm phiếu trong nhóm
Z_MOT_PHIA = 1.282           # một phía, tin cậy 90 %


def cham_ket_qua(truoc_nguoi: int, truoc_kd: int, sau_nguoi: int, sau_kd: int) -> dict:
    """So tỉ lệ NGƯỜI không đồng ý trước ↔ sau một thay đổi (hai tỉ lệ, kiểm một phía, gộp phương sai).
    → {ket_luan: dat | khong_doi | xau_di | chua_du_mau, truoc, sau, z}. "Đạt" = tỉ lệ không đồng ý GIẢM vượt nhiễu;
    "xấu đi" = TĂNG vượt nhiễu; còn lại "không đổi" (chưa thấy khác biệt — không phải bằng chứng là vô ích)."""
    so = [_so(x) for x in (truoc_nguoi, truoc_kd, sau_nguoi, sau_kd)]
    if any(x is None for x in so) or so[1] > so[0] or so[3] > so[2]:
        raise ValueError("số đầu vào không hợp lệ")
    n1, k1, n2, k2 = so
    ra = {"truoc": round(k1 / n1, 4) if n1 else None, "sau": round(k2 / n2, 4) if n2 else None, "z": None}
    if n1 < KQ_TOI_THIEU or n2 < KQ_TOI_THIEU:
        return {"ket_luan": "chua_du_mau", **ra}
    p1, p2, p = k1 / n1, k2 / n2, (k1 + k2) / (n1 + n2)
    sai = (p * (1 - p) * (1 / n1 + 1 / n2)) ** 0.5
    if sai == 0:
        return {"ket_luan": "khong_doi", **ra, "z": 0.0}
    z = (p1 - p2) / sai
    return {"ket_luan": "dat" if z >= Z_MOT_PHIA else "xau_di" if z <= -Z_MOT_PHIA else "khong_doi", **ra, "z": round(z, 3)}

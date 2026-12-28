# -*- coding: utf-8 -*-
"""Tầng LUẬN GIẢI — Thẩm Thị Huyền Không Học (1933) & Trạch Vận Tân Án (1928): căn cứ theo sách cho "Nhà của bạn".

Khuôn chung `can_cu_sach.py` + Kỷ luật Thép mục 2:
- Bản Đời sống chỉ nhận hai điều KHÔNG trùng `han_nam` / hộp SK-1: (a) sao năm 5 hoặc 2 bay vào cung có CỬA CHÍNH mà
  cặp sao gốc của CHÍNH cung ấy đã có 2 hoặc 5 (trùng điệp, tr. 390); (b) sao tháng 5 hoặc 2 vào cung đặt bếp (tr. 390).
  Cung cửa lấy từ `bo_cuc` (vị trí cửa đã khai), chưa khai mới dùng phía hướng nhà.
- Phần đọc cấu trúc trạch bàn (thế quái, Hợp Thập / Tam Ban, Thành Môn, bốn cục) chỉ ở chế độ Học thuật
  (`ung_dung_co_dien.diem_hoc_thuat`), kèm nguyên tắc tương ứng của bản 1933 (`phongthuy_huyen_khong.nguyen_tac_tham_thi_1933`).
- Năm theo Lập xuân (`hk.nam_theo_lap_xuan`); lời theo ngôn ngữ qua KB + `kb.loi.L`."""
from __future__ import annotations

import datetime as dt

from app import ngon_ngu
from app.calc import huyen_khong as hk
from app.kb import dinh_dang, phongthuy_kb as kbp, phongthuy_tham_thi_kb as pt_kb
from app.kb.loi import L
from app.kb.ten import ten
from app.luangiai import can_cu_sach as ccs

_HUONG_CUNG = {
    "Bắc": "Khảm", "Nam": "Ly", "Đông": "Chấn", "Tây": "Đoài",
    "Đông Bắc": "Cấn", "Đông Nam": "Tốn", "Tây Nam": "Khôn", "Tây Bắc": "Càn",
}
_CUC = ("vuong_son_vuong_huong", "thuong_son_ha_thuy", "song_tinh_dao_huong", "song_tinh_dao_toa")
# mã `huyen_khong._to_hop` → tên (không có trường "ten" trong kết quả CALC)
_TO_HOP = {"son_tinh_hop_thap": "Sơn tinh hợp thập", "huong_tinh_hop_thap": "Hướng tinh hợp thập",
           "phu_mau_tam_ban": "Phụ mẫu tam ban", "lien_chau_tam_ban": "Liên châu tam ban"}


def _gan_ranh_son(do: float | None) -> bool:
    """Độ hướng cách ranh hai sơn ≤ 2,5° (ranh sơn tại 7,5° + 15°·k)."""
    if do is None:
        return False
    lech = (do - 7.5) % 15.0
    return lech <= 2.5 or lech >= 12.5


def _phuong_phong(bo_cuc_in: dict | None, bc_luan: dict | None, ten_phong: str) -> str | None:
    """Phương của một phòng: kết quả luận bố cục (đã gộp sơ đồ / lời khai) trước, rồi đầu vào `bo_cuc.vi_tri`."""
    for vt in (((bc_luan or {}).get("da_tinh") or {}).get("vi_tri"), (bo_cuc_in or {}).get("vi_tri")):
        if isinstance(vt, dict) and isinstance(vt.get(ten_phong), str):
            return vt[ten_phong]
        if isinstance(vt, list):
            for x in vt:
                # `phongthuy_bo_cuc.luan().da_tinh.vi_tri` để phương ở khoá "cung" (đã gộp sơ đồ / mặt bằng + lời khai)
                if isinstance(x, dict) and x.get("phong") == ten_phong and (x.get("phuong") or x.get("cung")):
                    return x.get("phuong") or x["cung"]
    return None


def _cap_cung(b: dict | None, phuong: str) -> set[int]:
    """Cặp sao gốc (sơn, hướng) của đúng cung nằm ở `phuong`."""
    for c in (b or {}).get("cung") or []:
        if c.get("phuong") == phuong:
            return {c["son"], c["huong"]}
    return set()


def _muc(ma: str, su_kien: str, mat: tuple[str, ...], muc_chuong: str | None, kem_nghia: bool = False) -> dict | None:
    q = pt_kb.quy_tac(ma)
    if not q:
        return None
    nguon, ngan = pt_kb.ten_sach(q.get("sach", ""))
    return ccs.muc_can_cu(nguon, ngan, q, su_kien, mat, muc_tham_chieu=muc_chuong, trang=q.get("trang"), kem_nghia=kem_nghia)


_TEN_SAO = {2: "Nhị Hắc (2)", 5: "Ngũ Hoàng (5)"}


def _sao(n: int) -> str:
    return L(f"ccs.pt.sao.{n}", _TEN_SAO[n])


# ---------------------------------------------------------------- chế độ Học thuật
def phat_hien_ngoi_nha(b: dict | None, do: float | None) -> tuple[str | None, dict | None]:
    """(mã nguyên tắc 1933, mục căn cứ) — thứ tự: thế quái / sát ranh → Hợp Thập · Tam Ban → Thành Môn → bốn cục."""
    if not b:
        return None, None
    van, cuc = b.get("van"), b.get("cuc")
    toa = b.get("toa")
    toa_son = toa.get("son") if isinstance(toa, dict) else toa if isinstance(toa, str) else None

    if b.get("phep") == "the_quai" or b.get("the_quai") or _gan_ranh_son(do):
        su = (L("ccs.pt.sat_ranh", "Độ hướng đo được ({do}°) cách ranh hai sơn không quá 2,5°", do=f"{do:.1f}")
              if do is not None else L("ccs.pt.the_quai", "Trạch bàn đang lập theo phép thế quái"))
        return "the_quai", _muc("kiem_huong_the_quai", su, ("tieu_cuc",), None, kem_nghia=True)

    co = [x["ma"] for x in b.get("to_hop") or [] if x.get("ma") in _TO_HOP]
    if co:
        su = L("ccs.pt.tam_ban", "Trạch bàn vận {van} thành cách {ds}", van=van,
               ds=dinh_dang.ke(L(f"ccs.pt.th.{m}", _TO_HOP[m]) for m in co))
        return ("hop_thap" if any(m.endswith("hop_thap") for m in co) else "tam_ban_quai"), \
            _muc("hop_thap_tam_ban_quai", su, ("tich_cuc",), None, kem_nghia=True)

    if toa_son and van and cuc != "vuong_son_vuong_huong":
        van_tm = b.get("van_nay") or van      # GHÉP-LỜI (như CN-BV): Thành Môn lấy sao đương vận → đọc theo vận đang đi
        tm = hk.thanh_mon(van_tm, toa_son)
        ok = [p for p in (tm.get("chinh"), tm.get("phu")) if p and p.get("dung_duoc")]
        if ok:
            su = L("ccs.pt.thanh_mon", "Cung {cung} kề cung hướng là Thành Môn dùng được trong vận {van}",
                   cung=ten("quai", ok[0]["cung"]), van=van_tm)
            return "thanh_mon", _muc("thanh_mon_cuu_tro", su, ("tich_cuc",), None, kem_nghia=True)

    if cuc in _CUC:
        su = L("ccs.pt.bon_cuc", "Trạch bàn vận {van} thuộc cục {cuc}", van=van, cuc=L(f"ccs.pt.cuc.{cuc}", b.get("cuc_ten") or cuc))
        mat = ("tich_cuc",) if cuc == "vuong_son_vuong_huong" else ("tieu_cuc",)
        # Bốn cục là chuyện "sao vượng ở chỗ đất thực / chỗ nước" — đúng nguyên tắc Linh – Chính thần của bản 1933.
        return "linh_chinh", _muc("bon_cuc_son_huong", su, mat, None, kem_nghia=True)
    return None, None


def diem_hoc_thuat_huyen_khong(b: dict | None, huong: str | None, do: float | None) -> list[dict]:  # noqa: ARG001
    """Một mục cho `ung_dung_co_dien.diem_hoc_thuat` (cùng khung VI ↔ EN)."""
    ma_1933, m = phat_hien_ngoi_nha(b, do)
    if not m:
        return []
    noi_dung = ccs.chuoi(m)
    nt = (kbp.huyen_khong().get("nguyen_tac_tham_thi_1933") or {}).get(ma_1933 or "")
    if nt and ngon_ngu.la_viet() and nt.get("y_doi_thuong"):
        # GHÉP-LỜI: `y_doi_thuong` là lời diễn giải hiện đại của ban biên tập, không phải nguyên văn — nhãn nói rõ "tóm ý".
        noi_dung += " " + L("ccs.pt.ban_1933", "Theo nguyên tắc của bản 1933, tóm ý: {y}", y=nt["y_doi_thuong"])
    return [{"nhan": m["nguon"], "noi_dung": noi_dung}]


# ---------------------------------------------------------------- bản Đời sống
def phat_hien_trung_diep_2_5(b: dict | None, huong: str | None, ngay_xem: dt.date, bo_cuc_in: dict | None = None,
                             bc_luan: dict | None = None, muc_chuong: str | None = None) -> dict | None:
    phuong = _phuong_phong(bo_cuc_in, bc_luan, "cua_chinh") or huong
    cung_cua = _HUONG_CUNG.get(phuong or "")
    if not cung_cua or not b:
        return None
    nam_ln = hk.nam_theo_lap_xuan(dt.datetime(ngay_xem.year, ngay_xem.month, ngay_xem.day, 12) - dt.timedelta(hours=7))
    sao = (hk.luu_nien(nam_ln).get("cung") or {}).get(cung_cua)
    goc = _cap_cung(b, phuong)
    if sao not in (2, 5) or not ({2, 5} & goc):
        return None
    su = L("ccs.pt.trung_diep", "Năm {nam}, sao {sao} bay vào phía cửa chính ({phuong}), nơi bàn sao gốc đã có sao {goc}",
           nam=nam_ln, sao=_sao(sao), phuong=ten("huong", phuong),
           goc=" · ".join(_sao(x) for x in sorted({2, 5} & goc)))
    return _muc("song_tinh_2_5_trung_diep", su, ("tieu_cuc",), muc_chuong)


def phat_hien_bep_thang(bo_cuc_in: dict | None, bc_luan: dict | None, ngay_xem: dt.date,
                        muc_chuong: str | None = None) -> dict | None:
    phuong = _phuong_phong(bo_cuc_in, bc_luan, "bep")
    cung_bep = _HUONG_CUNG.get(phuong or "")
    if not cung_bep:
        return None
    ln = hk.luu_nguyet_tai(ngay_xem)
    sao = (ln.get("cung") or {}).get(cung_bep)
    if sao not in (2, 5):
        return None
    su = L("ccs.pt.bep_thang", "Tháng {chi} (tính theo tiết khí), sao {sao} bay vào phía đặt bếp ({phuong})",
           chi=ten("chi", ln.get("chi_thang") or ""), sao=_sao(sao), phuong=ten("huong", phuong))
    return _muc("nguyet_hoang_tao_bep", su, ("tieu_cuc",), muc_chuong)


def ap_phongthuy(c_nha: dict, c_nam: dict, b: dict | None, huong: str | None, do: float | None,  # noqa: ARG001
                 ngay_xem: dt.date, c_phong: dict | None = None, bo_cuc_in: dict | None = None,
                 bc_luan: dict | None = None) -> None:
    """Bản Đời sống: gắn `can_cu_sach` cho chương Từng phòng (bếp) và Năm nay (cửa) — không đổi mức / hộp / mã."""
    if c_phong is not None:
        m = phat_hien_bep_thang(bo_cuc_in, bc_luan, ngay_xem, muc_chuong=c_phong.get("muc"))
        if m:
            c_phong["can_cu_sach"] = list(c_phong.get("can_cu_sach") or []) + [m]
    m = phat_hien_trung_diep_2_5(b, huong, ngay_xem, bo_cuc_in=bo_cuc_in, bc_luan=bc_luan, muc_chuong=c_nam.get("muc"))
    if m:
        c_nam["can_cu_sach"] = list(c_nam.get("can_cu_sach") or []) + [m]

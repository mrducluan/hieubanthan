# -*- coding: utf-8 -*-
"""EN-2 mục 5 — lời theo tuổi và hoàn cảnh (RULES, tất định, không LLM).

Một hộp "với bạn lúc này" (loại `loi_khuyen`) ở 5 chương đời sống hay hỏi — công việc, tiền bạc, tình yêu, gia đình, sức
khoẻ — chọn theo: MỨC chương đã chấm (không đổi mức) × nhóm tuổi tròn (18–24 · 25–44 · 45–59 · từ 60) × tình trạng
(độc thân / có đôi) mà NGƯỜI DÙNG TỰ CHỌN trên hồ sơ (chỉ chương tình yêu + gia đình đọc; không chọn → lời chung
"chua_noi"; không bao giờ suy đoán). Dưới 18 tuổi: không thêm hộp (lời cho trẻ đã có ở chương vận hạn).
Tình trạng chỉ đi qua lượt gọi để chọn câu, engine không lưu và KHÔNG ghi ra bất kỳ trường nào của đầu ra: mã kiểm chứng
`<tiền tố>.<chương>.hoan_canh.<mức>.<nhóm tuổi>` (chỉ dữ kiện ĐÃ TÍNH — quy tắc riêng tư (d) CLAUDE.md; phiếu "Đúng với
mình" ghi DB + đo lường không được mang tình trạng — review 2026-11-02 C1), qua regex `doi_song` của 0017.
Lời ở KB `kb/data/hoan_canh_kb.json` (source_id + school_id). Hộp sức khoẻ luôn kèm câu không thay lời bác sĩ.
Đặt ở TRƯỜNG RIÊNG của chương `loi_hoan_canh` (web hiện thành dòng "Với bạn lúc này" dưới các hộp) — không chen vào `hop`:
không tranh trần 6 hộp, không bao giờ xoá / thay hộp gắn lá số + phiếu của người dùng (review C2: chen vào `hop` thì chương
Gia đình Tử vi luôn đầy, lời không bao giờ hiện). Chương khoá SAO-2 bị web cắt còn tiêu đề → trường này không lộ. Không vào
"Điều quan trọng nhất", không đi vào lời nhắc AI diễn đạt (AI chỉ nhận đoạn + hộp).
"""
from __future__ import annotations

from app.kb.loi import L

import datetime as dt
import itertools
from pathlib import Path

from app.luangiai import doi_song_khuon as kh
from app.kb import nap

CHUONG = ("su_nghiep", "tien_bac", "tinh_cam", "gia_dinh", "suc_khoe")
CHUONG_THEO_TINH_TRANG = ("tinh_cam", "gia_dinh")
MUC = ("thuan", "can_bang", "can_chu_dong")
NHOM = ("t18_24", "t25_44", "t45_59", "t60")
TINH_TRANG = ("doc_than", "co_doi", "chua_noi")       # khoá của bảng lời theo tuổi (EN-2 mục 5)
# HC-2 (2026-12-03): người dùng TỰ khai thêm (không suy đoán) — chỉ đi qua lượt gọi, không ghi ra đầu ra.
TINH_TRANG_KHAI = ("doc_than", "hen_ho", "ket_hon", "tung_ket_hon", "co_doi")   # co_doi: giá trị cũ của máy người dùng
CON_CAI = ("chua_co", "con_nho", "con_lon")
CONG_VIEC = ("di_hoc", "lam_cong", "kinh_doanh", "tim_viec", "nghi_huu")
_KHAI = {"tinh_trang": TINH_TRANG_KHAI, "con_cai": CON_CAI, "cong_viec": CONG_VIEC}
TUOI_TOI_THIEU = __import__("app.config", fromlist=["x"]).TUOI_NGUOI_LON   # TUOI-16
BAC_SI = "Đây là lời nhắc chăm sóc, không thay lời bác sĩ."

_KB = Path(__file__).resolve().parents[1] / "kb" / "data" / "hoan_canh_kb.json"


@nap.nho
def _kb() -> dict:
    return nap.doc(_KB.name)


def meta() -> dict:
    return _kb()["_meta"]


def tuoi_tron(ngay_sinh: dt.date, ngay_xem: dt.date) -> int:
    return ngay_xem.year - ngay_sinh.year - ((ngay_xem.month, ngay_xem.day) < (ngay_sinh.month, ngay_sinh.day))


def nhom_tuoi(tuoi: int) -> str | None:
    if tuoi < TUOI_TOI_THIEU:
        return None
    if tuoi < 25:
        return "t18_24"
    if tuoi < 45:
        return "t25_44"
    if tuoi < 60:
        return "t45_59"
    return "t60"


def khai(nguon: dict | str | None) -> dict:
    """Điều người dùng tự khai, đã lọc giá trị lạ: {tinh_trang, con_cai, cong_viec} (thiếu → không có khoá).
    Nhận `sinh` (dict) hoặc chuỗi tình trạng (cách gọi cũ)."""
    if isinstance(nguon, str):
        nguon = {"tinh_trang": nguon}
    if not isinstance(nguon, dict):
        return {}
    return {k: nguon[k] for k, ds in _KHAI.items() if nguon.get(k) in ds}


def yeu_to(chuong: str, k: dict) -> str | None:
    """Giá trị tự khai quyết định lời của chương (một chương một yếu tố): tình yêu ← tình trạng; gia đình ← con cái, không
    khai thì tình trạng; công việc, tiền bạc ← công việc hiện tại; sức khoẻ ← không."""
    if chuong == "tinh_cam":
        return k.get("tinh_trang")
    if chuong == "gia_dinh":
        return k.get("con_cai") or k.get("tinh_trang")
    if chuong in ("su_nghiep", "tien_bac"):
        return k.get("cong_viec")
    return None


def loi_khai(chuong: str, muc: str, nhom: str, k: dict) -> tuple[dict | None, bool]:
    """→ (lời, có_theo_khai). Giá trị có lời riêng ở `theo_khai` (không theo tuổi) thắng bảng theo tuổi; còn lại dùng bảng
    cũ (độc thân / có đôi / chưa nói)."""
    v = yeu_to(chuong, k)
    rieng = (_kb().get("theo_khai") or {}).get(chuong, {}).get(v or "", {}).get(muc)
    if rieng:
        return rieng, True
    tt = k.get("tinh_trang") if chuong in CHUONG_THEO_TINH_TRANG else None
    return loi(chuong, muc, nhom, tt), _tt(chuong, tt) not in (None, "chua_noi")


def _tt(chuong: str, tinh_trang: str | None) -> str | None:
    if chuong not in CHUONG_THEO_TINH_TRANG:
        return None
    return tinh_trang if tinh_trang in ("doc_than", "co_doi") else "chua_noi"


def loi(chuong: str, muc: str, nhom: str, tinh_trang: str | None = None) -> dict | None:
    o = _kb()["chuong"].get(chuong, {}).get(muc, {}).get(nhom)
    tt = _tt(chuong, tinh_trang)
    if o is not None and tt:
        o = o.get(tt)
    return o


def moi_to_hop():
    """Mọi (chương, mức, nhóm, tình trạng) phải có lời — dùng cho test."""
    for ch, muc, nhom in itertools.product(CHUONG, MUC, NHOM):
        for tt in (TINH_TRANG if ch in CHUONG_THEO_TINH_TRANG else ("chua_noi",)):
            yield ch, muc, nhom, tt


def hop(chuong: str, muc: str | None, ngay_sinh: dt.date, ngay_xem: dt.date, tinh_trang: dict | str | None,
        tien_to: str) -> dict | None:
    """Hộp hoàn cảnh cho một chương, hoặc None (chương không thuộc 5 chương, chương không mang mức, dưới 16 tuổi).
    `tinh_trang`: điều tự khai (dict `khai`) hoặc chuỗi tình trạng (cách gọi cũ)."""
    nhom = nhom_tuoi(tuoi_tron(ngay_sinh, ngay_xem))
    if chuong not in CHUONG or muc not in MUC or nhom is None:
        return None
    o, theo_khai = loi_khai(chuong, muc, nhom, khai(tinh_trang))
    if not o:
        return None
    noi = o["noi_dung"]
    bac_si = L("hoan_canh.bac_si", BAC_SI)
    if chuong == "suc_khoe" and bac_si not in noi:
        noi = f"{noi} {bac_si}"
    h = {"loai": "loi_khuyen", "tieu_de": o["tieu_de"], "noi_dung": noi,
         "can_cu": [L("hoan_canh.can_cu", "Lời chọn theo mức của chương và giai đoạn tuổi — không đổi mức, không suy đoán.")],
         "_w": 0.0, "_ch": chuong}
    # Mã kiểm chứng chỉ khi MỘT mã ↔ MỘT lời (review lần 2): chương tình yêu / gia đình có ba lời theo tình trạng mà mã không
    # được mang tình trạng → chỉ lời chung ("chua_noi") nhận phiếu; hai lời kia không có nút kiểm chứng, không gộp tỉ lệ.
    if not theo_khai:
        h["ma_mau"] = ".".join([tien_to, chuong, "hoan_canh", muc, nhom])
    return h


def ap(chuong_ds: list[dict], ngay_sinh: dt.date, ngay_xem: dt.date, tinh_trang: dict | str | None, tien_to: str,
       hoc: tuple = (None, None)) -> None:
    """Gắn `loi_hoan_canh` cho 5 chương (sửa tại chỗ). Luật HỌC dùng chung (`kh.danh_gia_phieu`): ≥ 30 phiếu → gắn tỉ lệ
    đúng; ≥ 100 phiếu & < 40 % đúng → không hiện, ghi một dòng "Đang xem lại" vào `can_cu` như mọi hộp khác. Phiếu của
    chính người xem "chưa đúng" → không hiện với người đó (dòng đơn lẻ, không có chỗ "xếp cuối")."""
    trong_so, ca_nhan = hoc[0] or {}, hoc[1] or {}
    for c in chuong_ds:
        h = hop(c.get("ma", ""), c.get("muc"), ngay_sinh, ngay_xem, tinh_trang, tien_to)
        if not h:
            continue
        h.pop("_w", None)
        h.pop("_ch", None)
        if ca_nhan.get(h.get("ma_mau", "")) == "chua_dung":    # chính người xem đã bấm "chưa đúng" → không hiện lại với họ
            continue
        dg = kh.danh_gia_phieu(trong_so.get(h.get("ma_mau", "")))
        if dg:
            h["ty_le_dung"], h["so_phieu"] = dg[0], dg[1]
            if dg[2]:
                c.setdefault("can_cu", []).append(L("hop.dang_xem_lai_dong", f"Đang xem lại: {h['tieu_de']}", tieu_de=h["tieu_de"]))
                continue
        c["loi_hoan_canh"] = h


# ------------------------------------------------------------------ HC-2: lớp "Luận theo câu hỏi" theo điều tự khai
_YEU_TO_CAU = {"tinh_cam": "tinh_trang", "gia_dinh": "con_cai", "su_nghiep": "cong_viec", "tien_bac": "cong_viec"}


def sap_cau(chuong_ds: list[dict], k: dict) -> None:
    """Sắp lại câu hỏi của lớp LH-1 / LH-2 theo điều người dùng tự khai (sửa tại chỗ): đưa câu hợp hoàn cảnh lên trước,
    ẩn câu không hợp (đã cưới thì không hỏi "nên cưới sớm hay muộn"), đổi cách hỏi, thêm MỘT câu "với bạn" (KB
    `cau_theo_khai`). Không đổi nhãn, mức, câu trả lời; không có điều tự khai thì không làm gì (đầu ra như cũ)."""
    luat_kb = _kb().get("cau_theo_khai") or {}
    if not k or not luat_kb:
        return
    doi = False
    for c in chuong_ds:
        lh = c.get("luan_hoi") or {}
        if not lh.get("tra_loi"):
            continue
        luat = (luat_kb.get(c["ma"]) or {}).get(k.get(_YEU_TO_CAU.get(c["ma"], "")) or "")
        if not luat:
            continue
        bo, truoc = set(luat.get("bo") or ()), list(luat.get("truoc") or ())
        ds = [dict(t) for t in lh["tra_loi"] if t["ma"] not in bo]
        if not ds:
            continue
        ds.sort(key=lambda t: truoc.index(t["ma"]) if t["ma"] in truoc else len(truoc))     # sort ổn định: còn lại giữ thứ tự
        for t in ds:
            if t["ma"] in (luat.get("doi_cau") or {}):
                t["cau"] = luat["doi_cau"][t["ma"]]
            if t["ma"] in (luat.get("voi_ban") or {}):
                t["voi_ban"] = luat["voi_ban"][t["ma"]]
        lh["tra_loi"] = ds
        doi = True
    if doi:
        from app.luangiai import tuvi_luan_hoi as lhoi  # noqa: PLC0415 — tránh vòng import
        chuong_ds[0].pop("cau_mau", None)
        lhoi.dat_cau_mau(chuong_ds)            # câu mẫu miễn phí D1 + số câu còn lại theo danh sách mới


_THU_TU_MAU = (("tinh_trang", "tinh_cam"), ("con_cai", "gia_dinh"), ("cong_viec", "su_nghiep"))


def dat_hoan_canh_mau(chuong_ds: list[dict], k: dict) -> None:
    """Mục 5: chương 1 (miễn phí) chép MỘT dòng "Với bạn lúc này" của chương hợp điều người dùng tự khai nhất (tình trạng →
    Tình yêu, con cái → Gia đình, công việc → Công việc) — như câu mẫu D1, chỉ chép, không dựng lời mới. Không khai gì →
    không có (lời chung đã có trong chương)."""
    if not k or not chuong_ds or chuong_ds[0].get("ma") in CHUONG:
        return
    for khoa, ma in _THU_TU_MAU:
        if not k.get(khoa):
            continue
        goc = next((c for c in chuong_ds if c.get("ma") == ma and c.get("loi_hoan_canh")), None)
        if goc:
            chuong_ds[0]["hoan_canh_mau"] = {**goc["loi_hoan_canh"], "tu_chuong": ma, "ten_chuong": goc.get("tieu_de", "")}
            return

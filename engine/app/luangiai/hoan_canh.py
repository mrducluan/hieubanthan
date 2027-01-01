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
import re
from pathlib import Path

from app.luangiai import doi_song_khuon as kh
from app.kb import nap

CHUONG = ("su_nghiep", "tien_bac", "tinh_cam", "gia_dinh", "suc_khoe")
CHUONG_THEO_TINH_TRANG = ("tinh_cam", "gia_dinh")
MUC = ("thuan", "can_bang", "can_chu_dong")
NHOM = ("t18_24", "t25_44", "t45_59", "t60")
TINH_TRANG = ("doc_than", "co_doi", "chua_noi")       # khoá của bảng lời theo tuổi (EN-2 mục 5)
# HC-2 (2026-12-03): người dùng TỰ khai thêm (không suy đoán) — chỉ đi qua lượt gọi, không ghi ra đầu ra.
TINH_TRANG_KHAI = ("doc_than", "hen_ho", "ket_hon", "ly_hon", "goa", "tung_ket_hon", "co_doi")
# Giá trị cũ của máy người dùng: co_doi (EN-2), tung_ket_hon (HC-2 — gộp ly hôn và goá; HC-2c tách hai). Vẫn đọc được.
# ly_hon dùng lời của tung_ket_hon khi KB chưa có lời riêng (cùng hoàn cảnh: đi bước nữa).
_THAY_THE = {"ly_hon": "tung_ket_hon"}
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


# Lựa chọn không hợp tuổi bị bỏ (form web đã ẩn; engine chặn lần nữa cho lượt gọi thẳng API).
TUOI_TOI_THIEU_KHAI = {"con_lon": 30, "nghi_huu": 40}


def khai(nguon: dict | str | None, tuoi: int | None = None) -> dict:
    """Điều người dùng tự khai, đã lọc giá trị lạ: {tinh_trang, con_cai, cong_viec} (thiếu → không có khoá).
    Nhận `sinh` (dict) hoặc chuỗi tình trạng (cách gọi cũ). Có `tuoi`: dưới 16 → {} (TUOI-16); giá trị không hợp tuổi
    (con đã lớn dưới 30, nghỉ hưu dưới 40) → bỏ."""
    if isinstance(nguon, str):
        nguon = {"tinh_trang": nguon}
    if not isinstance(nguon, dict) or (tuoi is not None and tuoi < TUOI_TOI_THIEU):
        return {}
    k = {kk: nguon[kk] for kk, ds in _KHAI.items() if nguon.get(kk) in ds}
    if tuoi is not None:
        k = {kk: v for kk, v in k.items() if tuoi >= TUOI_TOI_THIEU_KHAI.get(v, 0)}
    return k


def _lay(bang: dict | None, gia_tri: str | None):
    """Mục của bảng KB theo giá trị tự khai, có lời thay thế (ly_hon → tung_ket_hon)."""
    if not bang or not gia_tri:
        return None
    o = bang.get(gia_tri)
    return o if o is not None else bang.get(_THAY_THE.get(gia_tri, ""))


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
    rieng = (_lay((_kb().get("theo_khai") or {}).get(chuong), v) or {}).get(muc)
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


def sap_cau(chuong_ds: list[dict], k: dict, tuoi: int | None = None) -> None:
    """Sắp lại câu hỏi của lớp LH-1 / LH-2 theo điều người dùng tự khai (sửa tại chỗ): đưa câu hợp hoàn cảnh lên trước,
    ẩn câu không hợp (đã cưới thì không hỏi "nên cưới sớm hay muộn"), đổi cách hỏi, thêm MỘT câu "với bạn" (KB
    `cau_theo_khai`). Không đổi nhãn, mức, câu trả lời; không có điều tự khai thì không làm gì (đầu ra như cũ)."""
    luat_kb = _kb().get("cau_theo_khai") or {}
    kt = theo_tuoi(k, tuoi)
    if "_tuoi_35" in _luat_tuoi(k, tuoi):
        kt["tinh_trang"] = "_tuoi_35"
    if not kt or not luat_kb:
        return
    doi = False
    for c in chuong_ds:
        lh = c.get("luan_hoi") or {}
        if not lh.get("tra_loi"):
            continue
        khoa = _YEU_TO_CAU.get(c["ma"], "")
        luat = _lay(luat_kb.get(c["ma"]), kt.get(khoa))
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
            if t["ma"] in (luat.get("voi_ban") or {}) and k.get(khoa):      # "bạn đã nghỉ hưu…" chỉ khi người đọc tự khai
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


# MP-3b: câu trả lời thẳng MIỄN PHÍ theo điều người đọc tự khai — (chương, mã câu) thử lần lượt; câu đã ẩn theo hoàn cảnh
# (`sap_cau`) hoặc chương không còn trong bài thì lấy lựa chọn kế tiếp. Chỉ là bảng chọn, không có lời.
_CAU_THEO_KHAI = {
    "tinh_trang": {
        "doc_than": (("tinh_cam", "som_muon"), ("tinh_cam", "nguoi_ay")),
        "hen_ho": (("tinh_cam", "nguoi_ay"), ("tinh_cam", "som_muon")),
        "ket_hon": (("tinh_cam", "hanh_phuc"), ("tinh_cam", "nguoi_ay")),
        "co_doi": (("tinh_cam", "hanh_phuc"), ("tinh_cam", "nguoi_ay")),
        "ly_hon": (("tinh_cam", "som_muon"), ("tinh_cam", "hanh_phuc")),
        "tung_ket_hon": (("tinh_cam", "som_muon"), ("tinh_cam", "hanh_phuc")),
        "goa": (("quan_he", "quy_nhan"), ("gia_dinh", "con_cai")),
    },
    "cong_viec": {
        "di_hoc": (("su_nghiep", "hoc_hanh"),),
        "lam_cong": (("su_nghiep", "chu_hay_cong"), ("tien_bac", "kinh_doanh")),
        "kinh_doanh": (("tien_bac", "kinh_doanh"), ("quan_he", "lam_an_chung")),
        "tim_viec": (("su_nghiep", "trai_nghe"), ("su_nghiep", "di_xa")),
        "nghi_huu": (("tien_bac", "giu_tien"), ("gia_dinh", "con_cai")),
    },
    "con_cai": {
        "chua_co": (("gia_dinh", "con_cai"),),
        "con_nho": (("gia_dinh", "con_cai"),),
        "con_lon": (("gia_dinh", "con_cai"),),
    },
}
_THU_TU_CAU_KHAI = ("tinh_trang", "cong_viec", "con_cai")


def dat_cau_mau_khai(chuong_ds: list[dict], k: dict) -> None:
    """MP-3b — chương 1 (miễn phí) chép thêm MỘT câu trả lời thẳng hợp điều người đọc tự khai (đã kết hôn → câu về hôn nhân,
    tự kinh doanh → câu kinh doanh hay làm lương…). Chỉ chép câu ĐÃ dựng (cùng lời, cùng `ma_mau` — mã không mang điều khai),
    không dựng lời mới; khác câu mẫu D1; đầu ra không mang giá trị đã khai. Không khai gì → không có."""
    if not chuong_ds:
        return
    chuong_ds[0].pop("cau_mau_khai", None)
    if not k:
        return
    da = chuong_ds[0].get("cau_mau") or {}
    for khoa in _THU_TU_CAU_KHAI:
        for ch, ma in (_CAU_THEO_KHAI[khoa].get(k.get(khoa) or "") or ()):
            goc = next((c for c in chuong_ds if c.get("ma") == ch and c.get("luan_hoi")), None)
            if not goc or goc is chuong_ds[0] or (da.get("tu_chuong") == ch and da.get("ma") == ma):
                continue
            t = next((x for x in goc["luan_hoi"].get("tra_loi") or () if x.get("ma") == ma and not x.get("it_lien_quan")), None)
            if t:
                chuong_ds[0]["cau_mau_khai"] = {**t, "tu_chuong": ch, "ten_chuong": goc.get("tieu_de", "")}
                return


# ------------------------------------------------------------------ HC-2b: cả bài đọc theo điều tự khai
_KHOA_KHAI = ("tinh_trang", "con_cai", "cong_viec")


@nap.nho
def _goc_tra_loi() -> list[dict]:
    """Lời gốc của câu trả lời (Tử vi + phần Bát tự ghi đè) — để thay ĐÚNG phần lời gốc, giữ dữ kiện riêng nối phía sau."""
    return [nap.doc("tuvi_luan_hoi_kb.json").get("tra_loi") or {}, nap.doc("battu_luan_hoi_kb.json").get("tra_loi") or {}]


@nap.nho
def _ma_dan_gian() -> dict[str, str]:
    """lời → mã của mục "Dân gian thường làm" (KB tuvi_luan_hoi, dùng chung Bát tự)."""
    return {it["loi"]: it.get("ma", "") for ds in (nap.doc("tuvi_luan_hoi_kb.json").get("dan_gian") or {}).values() for it in ds}


def _thay_dau(chu: str, goc: str, moi: str) -> str | None:
    goc = goc.strip()
    return (moi + chu[len(goc):]) if goc and "{" not in goc and chu.startswith(goc) else None


def _doi_tra_loi(t: dict, luat: dict) -> None:
    alt = (luat.get(t["ma"]) or {}).get(t.get("nhan", ""))
    if not alt:
        return
    for goc_kb in _goc_tra_loi():
        o = (goc_kb.get(t["ma"]) or {}).get(t.get("nhan", "")) or {}
        tl = _thay_dau(t["tra_loi"], o.get("tl", ""), alt["tl"])
        if tl is None:
            continue
        t["tra_loi"] = tl
        gt = _thay_dau(t.get("giai_thich", ""), o.get("gt", ""), alt["gt"])
        if gt is not None:
            t["giai_thich"] = gt
        return


def luan_theo_khai(chuong_ds: list[dict], k: dict, nguoi_quanh: list[dict] | None = None, tuoi: int | None = None) -> None:
    """HC-2b: sau lớp "Luận theo câu hỏi", cả bài nói theo điều người dùng tự khai (sửa tại chỗ) — không đổi nhãn, mức,
    hộp, mã kiểm chứng:
      · `khung_khai` của chương — một câu hướng dẫn đọc (vd độc thân: "người ấy" là người bạn đời sau này) — mọi ngôn ngữ;
      · câu trả lời đổi thì (đã cưới: hôn nhân hiện tại; từng kết hôn: duyên sau; con đã lớn…) — thay phần lời gốc KB,
        giữ dữ kiện riêng của lá số nối phía sau;
      · thẻ người đổi tên / ẩn (nghỉ hưu: không thẻ "Sếp"); mục "Dân gian thường làm" không hợp hoàn cảnh bị bỏ.
    HC-2c: cuối cùng gập phần ít liên quan + thay câu theo hoàn cảnh (`gap_theo_khai`; luật tuổi từ 50 áp cả khi không khai)."""
    kt = theo_tuoi(k, tuoi)
    if not kt and not _luat_tuoi(k, tuoi):
        gap_theo_khai(chuong_ds, k, tuoi)
        return
    l = _kb().get("luan_theo_khai") or {}
    gia_tri = [kt[x] for x in _KHOA_KHAI if kt.get(x)] + (["_tuoi_35"] if "_tuoi_35" in _luat_tuoi(k, tuoi) else [])
    khung = l.get("khung") or {}
    for c in chuong_ds:
        v = yeu_to(c.get("ma", ""), k)
        if _lay(khung.get(c.get("ma", "")), v):
            c["khung_khai"] = _lay(khung[c["ma"]], v)
        lh = c.get("luan_hoi")
        if not lh:
            continue
        for t in lh.get("tra_loi") or []:
            for gt in gia_tri:
                _doi_tra_loi(t, _lay(l.get("tra_loi"), gt) or {})
        bo = {m for gt in gia_tri for m in (_lay(l.get("bo_dan_gian"), gt) or ())}
        hg = lh.get("hoa_giai") or {}
        if bo and hg.get("dan_gian"):
            hg["dan_gian"] = [d for d in hg["dan_gian"] if _ma_dan_gian().get(d.get("loi", "")) not in bo]
    an: set[str] = set()
    ten: dict[str, str] = {}
    for gt in gia_tri:
        for vai, o in (_lay(l.get("nguoi"), gt) or {}).items():
            if o.get("an"):
                an.add(vai)
            elif o.get("ten"):
                ten[vai] = o["ten"]
    if an or ten:
        _doi_nguoi(chuong_ds, an, ten, nguoi_quanh)
    gap_theo_khai(chuong_ds, k, tuoi)


def _doi_nguoi(chuong_ds: list[dict], an: set[str], ten: dict[str, str], nguoi_quanh: list[dict] | None) -> None:
    da: set[int] = set()
    for ds in [c["luan_hoi"]["nguoi"] for c in chuong_ds if (c.get("luan_hoi") or {}).get("nguoi")] + [nguoi_quanh or []]:
        for n in ds:
            if n.get("ma") in ten and id(n) not in da:
                n["ten"] = ten[n["ma"]]
                da.add(id(n))
        ds[:] = [n for n in ds if n.get("ma") not in an]


# ------------------------------------------------------------------ HC-2c: gập phần ít liên quan, thay câu theo hoàn cảnh
_DS_HOA_GIAI = ("phat_huy", "can_sua", "canh_bao")


def _thay(chu: str, thay: list) -> str:
    for cu, moi in thay:
        if cu in chu:
            chu = chu.replace(cu, moi)
    return chu


# RIÊNG-1: chưa khai gì thì TUỔI vẫn nói được vài điều chắc hơn lời mặc định viết cho người 25–40 tuổi. Chỉ dùng để CHỌN LỜI
# (gập / đổi câu), không bao giờ nói với người đọc "bạn đã nghỉ hưu", không ghi ra đầu ra. Người dùng khai thì lời khai thắng.
TUOI_NGHI, TUOI_CON_LON, TUOI_QUA_CUOI = 60, 52, 35


def theo_tuoi(k: dict, tuoi: int | None) -> dict:
    """Điều khai + giá trị ngầm theo tuổi (chỉ cho luật chọn lời): ≥ 60 → như nghỉ hưu; ≥ 52 → con đã lớn; dưới 28 → chưa có con."""
    if tuoi is None or tuoi < TUOI_TOI_THIEU:
        return k
    ra = dict(k)
    if tuoi >= TUOI_NGHI:
        ra.setdefault("cong_viec", "nghi_huu")
    if tuoi >= TUOI_CON_LON:
        ra.setdefault("con_cai", "con_lon")
    elif tuoi < 28:
        ra.setdefault("con_cai", "chua_co")
    return ra


_KHOA_GIU = ("ma", "can_cu", "nguon", "source_id", "school_id", "trang_thai", "ten", "mang")


def doi_chu(kq: dict, nguon: dict | str | None, ngay_sinh: dt.date, ngay_xem: dt.date) -> dict:
    """SAT-BAN: các đầu ra ngắn (bản đồ lá số, đường bay, nhịp 3 tháng, nhìn lại, 90 ngày) gọi đúng người, đúng nơi của người đọc
    theo điều tự khai (KB `sat_ban_kb.doi_chu`) — "bạn bè, đồng nghiệp" → "bạn bè, bạn cùng lớp" khi đang đi học. Chỉ thay chữ trong lời, giữ
    nguyên mã, tên ô, mức. Không khai thì giữ nguyên (không đoán theo tuổi). → bản mới, không sửa tại chỗ (kết quả có thể đang cache)."""
    bang = nap.doc("sat_ban_kb.json").get("doi_chu") or {}
    k = khai(nguon, tuoi_tron(ngay_sinh, ngay_xem))
    gia = {k[x] for x in _KHOA_KHAI if k.get(x)}
    cap = [(cu, moi) for cu, o in bang.items() for gt, moi in o.items() if gia & set(gt.split("|"))]
    if not cap:
        return kq

    def di(o, khoa=None):
        if isinstance(o, dict):
            return {a: di(v, a) for a, v in o.items()}
        if isinstance(o, list):
            return [di(v, khoa) for v in o]
        return _thay(o, cap) if isinstance(o, str) and khoa not in _KHOA_GIU else o

    return di(kq)


def _rx_gap(cum) -> re.Pattern | None:
    return re.compile("|".join(map(re.escape, sorted(cum, key=len, reverse=True))), re.I) if cum else None


def _ns(chuong_ds: list[dict]) -> str:
    """Tách khoá quyết định Tử vi ↔ Bát tự (Chân dung, Thời gian tới dựng cả hai bài trong một lượt)."""
    ma = next((h["ma_mau"] for c in chuong_ds for h in c.get("hop") or [] if h.get("ma_mau")), "")
    return "bt" if ma.startswith("ds.bt.") else "tv"


def gap_truoc_tuoi(chuong_ds: list[dict], k: dict, tuoi: int | None) -> None:
    """RIÊNG-1: TRƯỚC khi chọn "Điều quan trọng nhất" — hộp nói chuyện của lứa tuổi khác (sếp, thăng tiến với người từ 60; quát
    con, bài vở với người từ 52) được gập và dời cuối chương, để không lên đầu bài. Không xoá, không đổi mức."""
    bang = _kb().get("lech_khai") or {}
    ma_luat = _luat_tuoi(k, tuoi)
    td = _rx_gap([g for m in ma_luat for g in (bang.get(m) or {}).get("gap_tieu_de") or ()])
    than = _rx_gap([g for m in ma_luat for g in (bang.get(m) or {}).get("gap") or ()])
    if not (td or than):
        return
    for i, c in enumerate(chuong_ds):
        if c.get("ma") in ("cuoc_doi", "nam_nay", "van_han", "loi_khuyen"):
            continue
        gap = kh.quyet(("hc.gap_tuoi", _ns(chuong_ds), i), [j for j, h in enumerate(c.get("hop") or [])
                                            if (td and td.search(h.get("tieu_de") or ""))
                                            or (than and than.search(f"{h.get('tieu_de', '')} {h.get('noi_dung', '')}"))])
        if not gap or len(gap) >= len(c["hop"]):
            continue
        for j in gap:
            if j < len(c["hop"]):
                c["hop"][j]["it_lien_quan"] = True
        c["hop"] = [h for h in c["hop"] if not h.get("it_lien_quan")] + [h for h in c["hop"] if h.get("it_lien_quan")]


_KHOA_LOI = ("tieu_de", "noi_dung", "huong_xu_ly", "loi_khuyen", "tom_tat", "luu_y", "viec", "tra_loi", "giai_thich", "y", "nen_tranh",
             "nen_lam", "mang", "diem", "chan_dung", "song_chung")


def thay_toan_bai(bc: dict, k: dict, tuoi: int | None) -> dict:
    """RIÊNG-1: bước cuối — đổi câu viết cho lứa tuổi khác ở MỌI chỗ hiển thị của bài (hộp, dòng mười năm, đoạn, khung đầu bài)."""
    bang = _kb().get("lech_khai") or {}
    cap = [c for m in _luat_tuoi(k, tuoi) for c in (bang.get(m) or {}).get("toan_bai") or ()]
    if not cap:
        return bc

    def di(o, khoa=None):
        if isinstance(o, dict):
            return {kk: di(v, kk) for kk, v in o.items()}
        if isinstance(o, list):
            return [di(v, khoa) for v in o]
        return _thay(o, cap) if isinstance(o, str) and khoa in (*_KHOA_LOI, "doan", *_DS_HOA_GIAI, "it_lien_quan", "ban_voi_ho", "ho_voi_ban") else o

    return di(bc)


def _luat_tuoi(k: dict, tuoi: int | None) -> list[str]:
    """Khoá luật theo tuổi trong `lech_khai`: `_tuoi_50`, `_tuoi_35` (chưa khai tình trạng), `_tuoi_52`, `_tuoi_60`."""
    if tuoi is None:
        return []
    return [m for m, co in (("_tuoi_50", tuoi >= 50), ("_tuoi_35", tuoi >= TUOI_QUA_CUOI and not k.get("tinh_trang")),
                            ("_tuoi_52", tuoi >= TUOI_CON_LON and k.get("con_cai") in (None, "con_lon")),
                            ("_tuoi_60", tuoi >= TUOI_NGHI and k.get("cong_viec") in (None, "nghi_huu"))) if co]


def luat_lech(k: dict, tuoi: int | None = None) -> list[tuple[str, dict]]:
    """Các luật `lech_khai` áp cho điều người dùng tự khai (+ giá trị ngầm và luật riêng theo tuổi tròn)."""
    goc_k = k
    k = theo_tuoi(k, tuoi)
    bang = _kb().get("lech_khai") or {}
    ds = [(gt, o) for gt in (k.get(x) for x in _KHOA_KHAI) if gt for o in [_lay(bang, gt)] if o]
    ds += [(m, bang[m]) for m in _luat_tuoi(goc_k, tuoi) if bang.get(m)]
    return ds


def gap_theo_khai(chuong_ds: list[dict], k: dict, tuoi: int | None = None) -> None:
    """HC-2c (sửa tại chỗ): trong các chương mà điều tự khai quyết lời (KB `lech_khai`):
      · `thay` — đổi đúng câu nói theo hoàn cảnh khác (vd nghỉ hưu: "ngày nhận lương" → "ngày nhận lương hưu");
      · `gap` — hộp / câu trả lời / dòng hoá giải còn nói về hoàn cảnh khác thì gắn `it_lien_quan` và dời xuống cuối
        (dòng hoá giải dời sang `hoa_giai.it_lien_quan`); web gập dưới "Ít liên quan tới bạn lúc này".
    Không xoá, không đổi mức, nhãn, mã kiểm chứng; câu hỏi đã đổi cách hỏi theo hoàn cảnh thì không gập (câu ấy đã nói
    "sau này đi làm…")."""
    luat = luat_lech(k, tuoi)
    if not luat:
        return
    cau_kb = _kb().get("cau_theo_khai") or {}
    doi_bat_ky = False
    for c in chuong_ds:
        ma = c.get("ma", "")
        ls = [(gt, o) for gt, o in luat if ma in (o.get("chuong") or ())]
        if not ls:
            continue
        thay_hg = [t for _gt, o in ls for t in (o.get("thay") or ())]
        thay = [t for _gt, o in ls if not o.get("chi_hoa_giai") for t in (o.get("thay") or ())]
        gap = sorted({g for _gt, o in ls for g in (o.get("gap") or ())}, key=len, reverse=True)
        rx = re.compile("|".join(map(re.escape, gap)), re.I) if gap else None
        trung = (lambda chu: bool(rx and rx.search(chu)))
        if c.get("hop"):
            for i, h in enumerate(c["hop"]):
                for f in ("tieu_de", "noi_dung", "huong_xu_ly", "loi_khuyen"):
                    if isinstance(h.get(f), str) and h[f]:
                        h[f] = _thay(h[f], thay)
                # gập hay không: theo quyết định của bản Việt (bản Anh cùng thứ tự hộp)
                if kh.quyet(("hc.gap_khai", _ns(chuong_ds), ma, i), trung(f"{h.get('tieu_de', '')} {h.get('noi_dung', '')}")):
                    h["it_lien_quan"] = True
            c["hop"] = [h for h in c["hop"] if not h.get("it_lien_quan")] + [h for h in c["hop"] if h.get("it_lien_quan")]
        lh = c.get("luan_hoi")
        if not lh:
            continue
        doi_cau = {m for gt, _o in ls for m in ((_lay(cau_kb.get(ma), gt) or {}).get("doi_cau") or {})}
        for t in lh.get("tra_loi") or []:
            for f in ("tra_loi", "giai_thich"):
                if t.get(f):
                    t[f] = _thay(t[f], thay)
            if t.get("ma") not in doi_cau and kh.quyet(("hc.gap_khai", _ns(chuong_ds), ma, "tl", t.get("ma")), trung(f"{t.get('cau', '')} {t.get('tra_loi', '')}")):
                t["it_lien_quan"] = True
        if lh.get("tra_loi"):
            lh["tra_loi"] = ([t for t in lh["tra_loi"] if not t.get("it_lien_quan")]
                             + [t for t in lh["tra_loi"] if t.get("it_lien_quan")])
        hg = lh.get("hoa_giai")
        if hg:
            it = list(hg.get("it_lien_quan") or ())
            for loai in _DS_HOA_GIAI:
                ds = [_thay(x, thay_hg) for x in hg.get(loai) or ()]
                hg[loai] = [x for x in ds if not trung(x)]
                it += [x for x in ds if trung(x)]
            if it:
                hg["it_lien_quan"] = it
        doi_bat_ky = True
    if doi_bat_ky and chuong_ds and chuong_ds[0].get("cau_mau"):
        from app.luangiai import tuvi_luan_hoi as lhoi  # noqa: PLC0415 — tránh vòng import
        chuong_ds[0].pop("cau_mau", None)
        lhoi.dat_cau_mau(chuong_ds)            # câu mẫu D1 chép lại bản đã đổi lời


# ------------------------------------------------------------------ HC-2d: hỏi đáp + Thời gian tới
def lech_hop(h: dict, chuong: str | None, k: dict, tuoi: int | None = None) -> bool:
    """Hộp nói về hoàn cảnh khác điều tự khai (cụm `gap`) hoặc còn câu cần đổi (`thay`) theo luật `lech_khai` của chương.
    `chuong` = None → xét mọi luật (Thời gian tới: chương không theo mảng đời)."""
    chu = " ".join(str(h.get(f) or "") for f in ("tieu_de", "noi_dung", "huong_xu_ly", "loi_khuyen"))
    thap = chu.lower()
    for _gt, o in luat_lech(k, tuoi):
        if chuong is not None and chuong not in (o.get("chuong") or ()):
            continue
        if any(g.lower() in thap for g in o.get("gap") or ()):
            return True
        if not o.get("chi_hoa_giai") and any(cu in chu for cu, _m in o.get("thay") or ()):
            return True
    return False


def gap_hop(ds: list[dict], k: dict, tuoi: int | None = None) -> list[dict]:
    """Thời gian tới: áp luật `lech_khai` lên danh sách hộp (sửa tại chỗ) — `thay` (mọi luật) đổi câu; `gap` chỉ của luật
    công việc / tiền bạc và CHỈ xét tiêu đề hộp (hộp tháng, hộp năm gộp nhiều mảng — gập theo một chữ trong thân thì mất cả
    hộp đúng; cụm gia đình như "con cái" quá chung) → gắn `it_lien_quan`, dời xuống cuối. Không đổi mức, mã kiểm chứng."""
    luat = luat_lech(k, tuoi)
    if not luat or not ds:
        return ds
    thay = [t for _gt, o in luat if not o.get("chi_hoa_giai") for t in (o.get("thay") or ())]
    gap = sorted({g for _gt, o in luat if {"su_nghiep", "tien_bac"} & set(o.get("chuong") or ())
                  for g in (o.get("gap") or ())}, key=len, reverse=True)
    rx = re.compile("|".join(map(re.escape, gap)), re.I) if gap else None
    for h in ds:
        for f in ("tieu_de", "noi_dung", "huong_xu_ly"):
            if isinstance(h.get(f), str):
                # hộp mượn từ bài Tử vi / Bát tự đã đổi câu một lần → không đổi lần hai ("lương hưu hưu")
                h[f] = _thay(h[f], [(cu, moi) for cu, moi in thay if moi not in h[f]])
        if rx and rx.search(h.get("tieu_de") or ""):
            h["it_lien_quan"] = True
    return [h for h in ds if not h.get("it_lien_quan")] + [h for h in ds if h.get("it_lien_quan")]


def dong_hoi(chuong: str | None, muc: str | None, ngay_sinh: dt.date, ngay_xem: dt.date, k: dict) -> str | None:
    """Hỏi đáp: MỘT câu "Với bạn lúc này" cho mảng được hỏi — CHỈ khi lời được chọn theo điều tự khai (không khai, hoặc
    mảng không đọc điều khai → None, câu trả lời như cũ). Chèn SAU bước AI (không vào gói bằng chứng)."""
    if not k or not chuong or yeu_to(chuong, k) is None:
        return None
    nhom = nhom_tuoi(tuoi_tron(ngay_sinh, ngay_xem))
    if chuong not in CHUONG or muc not in MUC or nhom is None:
        return None
    o, theo_khai = loi_khai(chuong, muc, nhom, k)
    if not o or not theo_khai:
        return None
    return L("hoan_canh.dong_hoi", "Với bạn lúc này — {td}: {nd}", td=o["tieu_de"].rstrip("."), nd=o["noi_dung"])


def khai_hoi(sinh: dict | None, ngay_sinh: dt.date, ngay_xem: dt.date) -> dict:
    """Hỏi đáp: điều tự khai (đã lọc theo tuổi) mà route gắn ở khoá riêng `sinh["_khai"]` — không đặt thẳng vào `sinh`
    để bài đọc dùng làm gói bằng chứng (nguồn gửi AI) dựng như khi không khai. → {"khai", "tuoi"} cho `muc_doi_song`, hoặc {}."""
    k = khai((sinh or {}).get("_khai"), tuoi_tron(ngay_sinh, ngay_xem))
    return {"khai": k, "tuoi": tuoi_tron(ngay_sinh, ngay_xem)} if k else {}


def khung_hoi(chuong: str | None, k: dict) -> str | None:
    """Hỏi đáp: câu hướng dẫn đọc của mảng (`luan_theo_khai.khung`, cùng câu bài đọc dùng) — vd chưa có con: "phần nói
    về con cái là chuyện khi bạn có con". Không khai / mảng không đọc điều khai → None."""
    if not k or not chuong:
        return None
    return _lay(((_kb().get("luan_theo_khai") or {}).get("khung") or {}).get(chuong), yeu_to(chuong, k))

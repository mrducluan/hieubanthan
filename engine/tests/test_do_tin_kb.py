# -*- coding: utf-8 -*-
"""KT-TT6 — sổ độ tin của kho tri thức: tệp nào cũng phải vào sổ; mức `nguyen_van` phải có kho nguồn + test thật."""
import json
import re
from pathlib import Path

from app.kb import do_tin

GOC = Path(__file__).parent.parent
DATA = GOC / "app" / "kb" / "data"


def test_moi_tep_kb_deu_vao_so_va_so_khong_thua():
    tep = {p.name for p in DATA.glob("*.json")}
    assert tep - set(do_tin.SO) == set(), "tệp KB mới chưa ghi mức độ tin trong app/kb/do_tin.py"
    assert set(do_tin.SO) - tep == set(), "sổ độ tin còn tệp đã xoá"


def test_muc_hop_le_va_phan_co_that():
    for d in do_tin.bang():
        assert d["muc"] in do_tin.THANG, d
        if d["phan"]:
            kb = json.loads((DATA / d["tep"]).read_text("utf-8"))
            assert d["phan"] in kb, (d["tep"], d["phan"])


def test_nguyen_van_phai_co_kho_nguon_va_test_that():
    co = 0
    for d in do_tin.bang():
        if d["muc"] != "nguyen_van":
            assert not d["kho"] and not d["test"], d
            continue
        co += 1
        assert (GOC / "fixtures" / "nguon" / d["kho"]).is_file(), d
        tep_test, ham = d["test"].split("::")
        ma = (GOC / tep_test).read_text("utf-8")
        assert re.search(rf"^def {re.escape(ham)}\(", ma, flags=re.M), d
    assert co >= 9


def test_bao_cao_trong_docs_khop_so():
    from scripts import do_tin_kb
    doc = (GOC.parent / "docs" / "DO-TIN-KHO-TRI-THUC.md").read_text("utf-8")
    assert doc == do_tin_kb.dung(), "chạy: PYTHONPATH=. python scripts/do_tin_kb.py"


def test_so_khong_lo_ra_api():
    from app.main import app
    for r in app.routes:
        assert "do-tin" not in getattr(r, "path", "") and "do_tin_kb" not in getattr(r, "path", "")


# ---- KY-LUAT-V2 (sửa review PR #373): mức `luat_tom_y` phải thật sự là "tóm ý có trang", không chứa nguyên văn Hán
_TRANG = re.compile(r"\btr\.\s*\d")
_HAN = re.compile(r"[㐀-鿿]+")
# Tên sách / tác giả được phép viết bằng chữ Hán (nơi dẫn nguồn, KHÔNG phải câu sách). Câu sách dài ngoài danh sách này → test đỏ.
_TEN_HAN_CHO_PHEP = {"紫雲", "斗數論命", "韋千里", "千里命稿", "王虎應", "增刪卜易評釋", "六爻分類預測斷語", "邵偉華", "周易預測學"}
# Quy tắc TỔNG HỢP cấp tệp (rút từ cả cuốn, không ứng một trang) — được miễn dòng trang; mọi mục cụ thể khác bắt buộc có trang.
_TONG_HOP_CAP_TEP = {
    "tuvi_phi_hoa_luong_672.json": {"quy_tac_hai_chieu"},
    "tuvi_trung_chau_60_tinh_he.json": {"nguyen_tac_luan"},
    "tuvi_trung_chau_cung.json": {"_khuon_muc"},
}
_KHOA_NOI_DUNG = ("y_chinh", "mat_tich_cuc", "huong_chuyen_hoa", "mat_tieu_cuc_can_chu_y")


def _tep_luat_tom_y() -> list[str]:
    return sorted(d["tep"] for d in do_tin.bang() if not d["phan"] and d["muc"] == "luat_tom_y")


def _muc_noi_dung(x, duong=()):
    """Mọi dict là một MỤC nội dung (có y_chinh / mat_tich_cuc…), kèm đường dẫn khoá."""
    if isinstance(x, dict):
        if any(k in x for k in _KHOA_NOI_DUNG):
            yield duong, x
        for k, v in x.items():
            yield from _muc_noi_dung(v, duong + (k,))
    elif isinstance(x, list):
        for i, v in enumerate(x):
            yield from _muc_noi_dung(v, duong + (str(i),))


def test_luat_tom_y_moi_muc_co_trang_doi_chieu():
    teps = _tep_luat_tom_y()
    assert len(teps) >= 4, teps
    for tep in teps:
        kb = json.loads((DATA / tep).read_text("utf-8"))
        n = 0
        for duong, m in _muc_noi_dung(kb):
            if duong[0] in _TONG_HOP_CAP_TEP.get(tep, ()):
                continue
            sg = m.get("sach_ghi") or {}
            tham_chieu = " ".join(str(v) for v in (m.get("trang"), sg.get("trang"), sg.get("nguon")) if v)
            assert _TRANG.search(tham_chieu), f"{tep} {'/'.join(duong)}: mức luat_tom_y mà không ghi số trang đối chiếu ('tr. N')"
            n += 1
        assert n >= 6, (tep, n)


def test_luat_tom_y_khong_chua_nguyen_van_han():
    for tep in _tep_luat_tom_y():
        raw = (DATA / tep).read_text("utf-8")
        for run in _HAN.findall(raw):
            assert run in _TEN_HAN_CHO_PHEP, f"{tep}: chuỗi Hán '{run}' không phải tên sách / tác giả — sách còn bản quyền chỉ được tóm ý"


def test_nhap_ai_cho_duyet_la_tep_ai_chua_duyet_moi_va_khong_lan_vao_luat_tom_y():
    ai = {d["tep"] for d in do_tin.bang() if not d["phan"] and d["muc"] == "nhap_ai_cho_duyet"}
    # Thêm / bớt tệp = quyết định có chủ đích (12 tệp Chặng 3–4 chủ dự án duyệt 2026-12-09; CT-DB + CT-NT duyệt 2026-12-10;
    # CT-NB đợt 1 + 2 + kho transit đợt 3 duyệt 2026-12-10).
    # RIÊNG-1: tuoi_cao_kb duyệt theo uỷ quyền 2026-12-23 → bien_tap.
    # CD-3 (2026-12-28): lời mười hai nét của Chân dung tổng hợp — chờ chủ dự án đọc duyệt.
    # SAT-BAN (2027-01-01): bảng chọn việc / câu hỏi / cách gọi theo điều tự khai — chờ chủ dự án đọc duyệt.
    assert ai == {"chan_dung_net_kb.json", "sat_ban_kb.json"}, ai
    assert not ai & set(_tep_luat_tom_y())


# ---- DUYET-1: sổ duyệt (chủ dự án đã đọc lời AI viết chưa)

def test_so_duyet_hop_le():
    for tep, x in do_tin.DUYET.items():
        assert tep in do_tin.SO, f"{tep}: sổ duyệt ghi tệp không có trong sổ độ tin"
        assert x["kieu"] in do_tin.KIEU_DUYET, tep
        if x["kieu"] in ("chu_du_an", "chu_du_an_mot_phan", "uy_quyen", *do_tin.KIEU_MAY):
            assert re.fullmatch(r"20\d\d-\d\d-\d\d", x.get("ngay") or ""), f"{tep}: duyệt phải có ngày"
        if x["kieu"] == "chu_du_an_mot_phan":
            assert x.get("ghi_chu"), f"{tep}: duyệt một phần phải ghi phần nào"
        if x["kieu"] == "may_soat_noi_dung":      # soát nội dung phải nêu đã đối chiếu với tệp nào (có thật)
            assert x.get("doi_chieu_voi"), f"{tep}: soát nội dung phải ghi nguồn đối chiếu"
            for g in x["doi_chieu_voi"]:
                assert (DATA / g).is_file() or (DATA.parents[2] / "fixtures" / "nguon" / g).is_file(), f"{tep}: không thấy {g}"
        if x["kieu"] in do_tin.KIEU_MAY:
            assert 0 < x.get("ty_le_mau", 0) <= 1, f"{tep}: duyệt theo mẫu phải ghi tỉ lệ mẫu chủ dự án đã đọc"
            assert x.get("bao_cao"), f"{tep}: duyệt theo mẫu phải trỏ tới báo cáo soát"
            assert (DATA.parents[3] / x["bao_cao"]).is_file(), f"{tep}: không thấy báo cáo soát {x['bao_cao']}"


def test_tep_ky_thuat_khong_xet_tep_khac_mac_dinh_chua_duyet():
    assert do_tin.duyet("ngay_cap_nhat.json")["kieu"] == "khong_xet"
    assert do_tin.duyet("tuvi_doi_song_kb.json")["kieu"] in ("chua", *do_tin.KIEU_MAY, "chu_du_an", "uy_quyen")
    assert do_tin.duyet("hoan_canh_kb.json")["kieu"] == "uy_quyen"      # RIÊNG-1: thêm luật theo tuổi, duyệt theo uỷ quyền
    # tệp he_thong không được ghi là đã duyệt lời (không có lời để duyệt)
    for tep, x in do_tin.DUYET.items():
        if do_tin.SO[tep]["muc"] == "he_thong":
            assert x["kieu"] == "khong_xet", tep


def test_kho_goc_co_trong_so_va_bao_cao_ghi_goc_chua_soat():
    """DUYET-2: tệp gốc của mỗi mảng phải có thật; tệp dẫn xuất biết gốc nào của nó chưa soát."""
    for mang, ds in do_tin.GOC.items():
        for g in ds:
            assert g in do_tin.SO and (DATA / g).is_file(), g
            assert mang == "chung" or do_tin.SO[g]["mang"] in (mang, "chung"), g
    assert "tuvi_kb.json" not in do_tin.goc_chua_soat("tuvi_kb.json")          # không tự kể mình
    for g in do_tin.goc_chua_soat("tuvi_doi_song_kb.json"):
        assert do_tin.duyet(g)["kieu"] == "chua"


# ---- DUYET-11: chủ dự án uỷ quyền máy duyệt — chỉ ghi được khi tệp ĐẠT mọi yêu cầu máy kiểm

from scripts import do_tin_kb  # noqa: E402

def test_uy_quyen_moi_dong_dat_yeu_cau():
    dong = [t for t, x in do_tin.DUYET.items() if x["kieu"] == "uy_quyen"]
    assert dong, "chưa có dòng uỷ quyền nào"
    loi = {t: do_tin_kb.yeu_cau_uy_quyen(t) for t in dong}
    assert not {t: v for t, v in loi.items() if v}, loi


def test_uy_quyen_bat_duoc_dong_thieu():
    goc = dict(do_tin.DUYET)
    try:
        do_tin.DUYET["_thu.json"] = {"kieu": "uy_quyen", "ngay": "2026-12-01", "uy_quyen": "duyet11", "vong": 1,
                                     "bao_cao": "docs/soat/2026-12-thanso.md"}
        loi = do_tin_kb.yeu_cau_uy_quyen("_thu.json")
        assert "chưa đủ hai vòng soát" in loi
        assert "ghi duyệt trước ngày được uỷ quyền" in loi
        assert "báo cáo soát không nêu tên tệp" in loi
        do_tin.DUYET["_thu.json"] = {"kieu": "uy_quyen", "ngay": "2026-12-21", "uy_quyen": "khong_co", "vong": 2,
                                     "bao_cao": "docs/soat/khong-co.md"}
        loi = do_tin_kb.yeu_cau_uy_quyen("_thu.json")
        assert "thiếu lời uỷ quyền của chủ dự án" in loi and "không thấy báo cáo soát" in loi
    finally:
        do_tin.DUYET.clear()
        do_tin.DUYET.update(goc)


def test_uy_quyen_khong_che_dong_chu_du_an_that():
    """Tệp chủ dự án tự đọc vẫn là `chu_du_an` — uỷ quyền không ghi đè lời 'anh đã đọc'."""
    for t in ("tuvi_doi_song_kb.json", "tuvi_kb.json", "battu_kb.json", "tuvi_sao_luu_kb.json"):
        assert do_tin.duyet(t)["kieu"] == "chu_du_an", t

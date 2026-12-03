# -*- coding: utf-8 -*-
"""HC-2d (chủ dự án 2026-12-03) — nối điều người dùng TỰ KHAI (tình trạng · con cái · công việc) vào hỏi đáp Tử vi / Bát
tự và "Thời gian tới". Test viết TRƯỚC.

Luật giữ nguyên của HC-2: không suy đoán, engine không lưu, đầu ra không mang mã giá trị đã khai, mã kiểm chứng không mang
điều khai, dưới 16 tuổi không dùng. Thêm cho hỏi đáp: điều khai KHÔNG vào gói bằng chứng gửi AI (EN-2 mục 5 — "không vào lời
nhắc AI"): gói dựng như khi không khai; lời theo hoàn cảnh chỉ chèn vào câu trả lời sau bước AI; thẻ "Luận theo câu hỏi"
mượn bài đọc đã chỉnh theo điều khai.
"""
from __future__ import annotations

import json

import pytest
from fastapi.testclient import TestClient

from app.luangiai import hoan_canh as hc
from app.main import app

C = TestClient(app)
LA = {"birth_date": "1980-05-17", "birth_time": "08:00", "gender": "nu", "noi_sinh": "ha-noi"}
XEM = "2026-11-02"
HUU = {"cong_viec": "nghi_huu"}
GIA_TRI = set(hc.TINH_TRANG_KHAI + hc.CON_CAI + hc.CONG_VIEC) - {"doc_than", "co_doi", "kinh_doanh"}


def _hoi(mang: str, cau: str, khai: dict | None = None, **them) -> dict:
    r = C.post(f"/v1/{mang}/hoi", json={"cau_hoi": cau, "la_so": {**LA, **(khai or {})}, "ngay_xem": XEM, **them})
    assert r.status_code == 200, r.text
    return r.json()


def _khong_lo_gia_tri(d: dict):
    s = json.dumps(d, ensure_ascii=False)
    for v in GIA_TRI:
        assert f'"{v}"' not in s, v
    assert "_khai" not in s


# ------------------------------------------------------------------ hỏi đáp
@pytest.mark.parametrize("mang", ["tuvi", "battu"])
def test_hoi_dap_nhan_khai_khong_lo_gia_tri(mang):
    d = _hoi(mang, "Công việc của tôi năm nay thế nào?", HUU)
    _khong_lo_gia_tri(d)


@pytest.mark.parametrize("mang", ["tuvi", "battu"])
def test_hoi_dap_goi_bang_chung_khong_doi_theo_khai(mang):
    """Gói bằng chứng (nguồn gửi AI) không thêm chữ nào theo điều khai: chỉ có thể BỎ hộp lệch hoàn cảnh."""
    a = _hoi(mang, "Công việc của tôi năm nay thế nào?")
    b = _hoi(mang, "Công việc của tôi năm nay thế nào?", HUU)
    # hộp của mục đời sống phải lấy nguyên từ bài đọc dựng KHÔNG có điều khai (cùng lá số, cùng ngày xem)
    goc = C.post(f"/v1/{mang}/luan-giai", json={"la_so": LA, "ngay_xem": XEM}).json()
    hop_goc = {(h["tieu_de"], h["noi_dung"]) for c in goc["chuong"] for h in c.get("hop") or []}
    for m in b["bang_chung"]["muc"]:
        if m.get("loai") == "doi_song":
            for h in m["hop"]:
                assert (h["tieu_de"], h["noi_dung"]) in hop_goc, h["tieu_de"]
        else:
            assert m in a["bang_chung"]["muc"]


@pytest.mark.parametrize("mang", ["tuvi", "battu"])
def test_hoi_dap_them_loi_theo_hoan_canh(mang):
    a = _hoi(mang, "Công việc của tôi năm nay thế nào?")
    b = _hoi(mang, "Công việc của tôi năm nay thế nào?", HUU)
    assert "Với bạn lúc này" not in a["cau_tra_loi"]
    assert "Với bạn lúc này" in b["cau_tra_loi"]


@pytest.mark.parametrize("mang", ["tuvi", "battu"])
def test_hoi_dap_khong_khai_nhu_cu(mang):
    """Không khai → câu trả lời y như trước (khai rỗng)."""
    a = _hoi(mang, "Tình cảm của tôi thế nào?")
    b = _hoi(mang, "Tình cảm của tôi thế nào?", {})
    assert a["cau_tra_loi"] == b["cau_tra_loi"]


def test_hoi_dap_nguoi_than_bo_khai():
    """Đang xem lá số người thân: điều khai là của người dùng, không áp cho lá số người khác."""
    a = _hoi("tuvi", "Công việc của tôi năm nay thế nào?", None, nguoi_than=True)
    b = _hoi("tuvi", "Công việc của tôi năm nay thế nào?", HUU, nguoi_than=True)
    assert a["cau_tra_loi"] == b["cau_tra_loi"]


def test_hoi_dap_luan_hoi_doi_cach_hoi_theo_khai():
    """Thẻ "Luận theo câu hỏi" mượn bài đọc đã chỉnh theo điều khai (đã kết hôn → câu hỏi về vợ / chồng hiện tại)."""
    d = _hoi("tuvi", "Vợ chồng tôi là người thế nào?", {"tinh_trang": "ket_hon"})
    lh = d.get("luan_hoi")
    if lh:
        assert lh["ma_mau"].startswith("ds.")
        for v in GIA_TRI:
            assert v not in lh["ma_mau"]


def test_hoi_dap_duoi_16_khong_dung_khai():
    la = {**LA, "birth_date": "2014-05-17"}
    r1 = C.post("/v1/tuvi/hoi", json={"cau_hoi": "Việc học của tôi thế nào?", "la_so": la, "ngay_xem": XEM})
    r2 = C.post("/v1/tuvi/hoi", json={"cau_hoi": "Việc học của tôi thế nào?", "la_so": {**la, "cong_viec": "di_hoc"}, "ngay_xem": XEM})
    assert r1.json()["cau_tra_loi"] == r2.json()["cau_tra_loi"]


def test_lech_hop():
    h = {"tieu_de": "Năm nên chú ý công việc hơn", "noi_dung": "Dễ va chạm với sếp ở việc phân công."}
    assert hc.lech_hop(h, "su_nghiep", {"cong_viec": "nghi_huu"}, 60)
    assert not hc.lech_hop(h, "su_nghiep", {"cong_viec": "lam_cong"}, 40)
    assert not hc.lech_hop(h, "tinh_cam", {"cong_viec": "nghi_huu"}, 60)


def test_chon_hop_bo_hop_lech():
    from app.hoidap import doi_song_muc as dsm
    bc = {"chuong": [{"ma": "su_nghiep", "muc": "can_bang", "tom_tat": "x", "hop": [
        {"loai": "diem_manh", "tieu_de": "Sếp quý bạn", "noi_dung": "Cấp trên tin giao việc."},
        {"loai": "diem_manh", "tieu_de": "Làm việc chắc tay", "noi_dung": "Bạn giữ nhịp đều."}]}]}
    a = dsm.muc_doi_song(bc, "su_nghiep")
    b = dsm.muc_doi_song(bc, "su_nghiep", khai={"cong_viec": "nghi_huu"}, tuoi=62)
    assert a["hop"][0]["tieu_de"] == "Sếp quý bạn"
    assert b["hop"][0]["tieu_de"] == "Làm việc chắc tay"


# ------------------------------------------------------------------ Thời gian tới
def _tgt(khai: dict | None = None, gio: bool = True) -> dict:
    la = {**LA, **(khai or {})}
    if not gio:
        la["do_tin_gio"] = "unknown"
    r = C.post("/v1/thoi-gian-toi", json={"ngay_sinh": "1960-05-17", "gioi_tinh": "nu", "la_so": {**la, "birth_date": "1960-05-17"},
                                          "ngay_xem": XEM})
    assert r.status_code == 200, r.text
    return r.json()


def test_thoi_gian_toi_nhan_khai_khong_lo_gia_tri():
    _khong_lo_gia_tri(_tgt(HUU))


def test_thoi_gian_toi_gap_phan_khong_hop():
    """Nghỉ hưu: hộp có tiêu đề nói về sếp, thăng tiến, tăng lương không còn ở phần hiện sẵn (gập dưới "Ít liên quan");
    hộp tháng / năm gộp nhiều mảng không bị gập theo một chữ trong thân."""
    bc = _tgt(HUU)
    cam = ("sếp", "cấp trên", "thăng tiến", "thăng chức", "tăng lương")
    for c in bc["chuong"]:
        for h in c.get("hop") or []:
            chu = (h.get("tieu_de") or "").lower()
            if any(x in chu for x in cam):
                assert h.get("it_lien_quan"), h["tieu_de"]
        # it_lien_quan dồn xuống cuối
        co = [bool(h.get("it_lien_quan")) for h in c.get("hop") or []]
        assert co == sorted(co)


def test_thoi_gian_toi_ma_kiem_chung_khong_doi():
    a, b = _tgt(), _tgt(HUU)
    ma = lambda bc: sorted(h["ma_mau"] for c in bc["chuong"] for h in c.get("hop") or [] if h.get("ma_mau"))  # noqa: E731
    assert ma(a) == ma(b)
    assert [c.get("muc") for c in a["chuong"]] == [c.get("muc") for c in b["chuong"]]


def test_thoi_gian_toi_khong_khai_nhu_cu():
    assert _tgt() == _tgt({})


def test_thoi_gian_toi_khong_gio_van_ap_khai():
    _khong_lo_gia_tri(_tgt(HUU, gio=False))


def test_gap_hop_chi_xet_tieu_de_va_luat_cong_viec():
    ds = [{"tieu_de": "Năm 2027: thuận lợi", "noi_dung": "Có lúc bàn chuyện con cái, sếp giao việc mới."},
          {"tieu_de": "Cơ hội thăng tiến", "noi_dung": "x"}]
    ra = hc.gap_hop([dict(h) for h in ds], {"cong_viec": "nghi_huu", "con_cai": "chua_co"}, 62)
    assert [h["tieu_de"] for h in ra] == ["Năm 2027: thuận lợi", "Cơ hội thăng tiến"]
    assert not ra[0].get("it_lien_quan") and ra[1]["it_lien_quan"]


def test_gap_hop_khong_doi_cau_hai_lan():
    h = {"tieu_de": "x", "noi_dung": "Chia khoản chi theo ngày nhận lương hưu."}
    ra = hc.gap_hop([h], {"cong_viec": "nghi_huu"}, 62)
    assert "hưu hưu" not in ra[0]["noi_dung"]

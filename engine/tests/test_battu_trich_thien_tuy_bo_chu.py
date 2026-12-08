# -*- coding: utf-8 -*-
"""QC — *Trích Thiên Tủy Bổ Chú* (Từ Lạc Ngô, 1937): kho `luat_tom_y` có trang thật, 8 ca mẫu mệnh lệ thực chứng,
đánh giá điều kiện tất định, bất biến mức/hộp/ma_mau, giọng văn sạch BM-1 và tương đương khung song ngữ VI ↔ EN."""
from __future__ import annotations

import datetime as dt
import json
import re
from pathlib import Path

import pytest

from app import ngon_ngu
from app.calc import battu as bt_calc
from app.kb import battu_bo_chu_kb as kb
from app.kb import do_tin
from app.kb.tuvi_doi_song_kb import tim_cum_cam
from app.luangiai import battu_bo_chu as bbc
from app.luangiai import battu_doi_song as btd
from app.luangiai import can_cu_sach as ccs
from app.luangiai import doi_song_khuon as kh

NGAY_XEM = dt.date(2026, 11, 20)
HAN = re.compile(r"[㐀-鿿]")
VIET = re.compile(r"[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹđ]", re.I)
TRANG = re.compile(r"\btr\.\s*\d")
NOI_BO_BM1 = ("bazi_kb", "BAZI_DTS_XLW", "luat_tom_y", "do_tin", ".json")

_DATA = Path(__file__).parent.parent / "app" / "kb" / "data" / "battu_trich_thien_tuy_bo_chu.json"


def _bt(i: int) -> dict:
    return {
        "lich": dt.datetime(1955, 1, 15, 6) + dt.timedelta(days=i * 83, hours=(i * 7) % 24),
        "gioi_tinh": "nam" if i % 2 else "nu",
    }


def _bo_can_cu(bc: dict) -> dict:
    return {**bc, "chuong": [{k: v for k, v in c.items() if k != "can_cu"} for c in bc["chuong"]]}


def _ma_mau(bc: dict) -> list[str]:
    return [h.get("ma_mau") for c in bc["chuong"] for h in c["hop"]] + [h.get("ma_mau") for h in bc["cot_loi"]]


def test_kb_cau_truc_va_do_tin_luat_tom_y():
    assert do_tin.muc("battu_trich_thien_tuy_bo_chu.json") == "luat_tom_y"
    raw = _DATA.read_text("utf-8")
    assert not HAN.search(raw), "tệp mức luat_tom_y không được chứa nguyên văn chữ Hán"
    data = json.loads(raw)
    rules = data["quy_tac_bo_chu"]
    assert len(rules) == 14
    cum_cam = kh.cum_cam_chung()
    for ma, r in rules.items():
        assert r.get("ten") and r.get("ten_en") and r.get("chuong_ap_dung")
        assert not VIET.search(r["ten_en"]) and not HAN.search(r["ten_en"]), (ma, r["ten_en"])
        assert len(r["mat_tich_cuc"]) >= 40
        assert len(r["mat_tieu_cuc_can_chu_y"]) >= 40
        assert len(r["nghia_doi_thuong"]) >= 30
        sg = r["sach_ghi"]
        assert sg.get("tom_y") is True
        assert TRANG.search(sg.get("trang", "")) and TRANG.search(sg.get("nguon", "")), ma
        for field in ("mat_tich_cuc", "mat_tieu_cuc_can_chu_y", "nghia_doi_thuong"):
            assert not tim_cum_cam(r[field], cum_cam), (ma, field)
            assert not any(tok in r[field] for tok in NOI_BO_BM1), (ma, field)
    m = kb.meta()
    assert m["so_quy_tac"] == 14 and m["so_ca_mau"] == 14


def _cac_muc(dong: dict) -> list[dict]:
    return [m for v in dong.values() for m in v]


def _kiem_muc(m: dict, viet: bool = True) -> None:
    """Một mục `can_cu_sach`: đủ trường, không chữ Hán, không tên nội bộ, bản Anh không dấu Việt."""
    assert set(m) == {"nguon", "nguon_ngan", "trang", "ten", "su_kien", "loi"}
    t = ccs.chuoi(m)
    assert not HAN.search(t) and not any(tok in t for tok in NOI_BO_BM1), t
    assert m["trang"] and TRANG.search(re.sub(r"\bpp?\.", "tr.", m["trang"])), t
    if not viet:
        assert not VIET.search(t), f"Bản EN còn chữ Việt: {t}"


def test_ca_mau_thuc_chung_khop_hoa_giap_va_quy_tac():
    cases = kb.lay_ca_mau()
    assert len(cases) == 14
    rules = kb.lay_tat_ca_quy_tac()
    so_co_quy_tac = 0
    for c in cases:
        assert TRANG.search(c["trang"]), c["ma"]
        tru = c["tru"]
        assert len(tru) == 4
        for p in tru:
            assert bt_calc.CAN.index(p["can"]) % 2 == bt_calc.CHI.index(p["chi"]) % 2, f"{p} không thuộc 60 Hoa Giáp ({c['ma']})"
        if c["quy_tac_lien_quan"] is None:
            continue
        so_co_quy_tac += 1
        assert c["quy_tac_lien_quan"] in rules, c["ma"]
        # ca mẫu thuần âm / thuần dương cần thân nghiêng rõ — giá trị đúng của báo cáo là "manh" / "yeu"
        hits = [sk.ma for sk in bbc.phat_hien_quy_tac(tru, than="manh")]
        assert c["quy_tac_lien_quan"] in hits, f"{c['ma']}: chờ {c['quy_tac_lien_quan']}, nhận {hits}"
        muc = _cac_muc(bbc.battu_dong({"tru": tru, "than": "manh"}, gioi_han=2))
        assert 1 <= len(muc) <= 2
        for m in muc:
            _kiem_muc(m)
    assert so_co_quy_tac >= 12


def test_than_dung_ma_cua_bao_cao():
    """Lỗi cũ của #405: so `than` với "vuong"/"nhuoc" trong khi báo cáo dùng "manh"/"yeu" → hai nhánh không bao giờ chạy."""
    tru = [{"can": "Giáp", "chi": "Tý"}, {"can": "Bính", "chi": "Dần"}, {"can": "Mậu", "chi": "Ngọ"}, {"can": "Canh", "chi": "Thân"}]
    assert "thuan_am_thuan_duong_xet_phoi_hop" in [sk.ma for sk in bbc.phat_hien_quy_tac(tru, than="manh")]
    assert "thuan_am_thuan_duong_xet_phoi_hop" not in [sk.ma for sk in bbc.phat_hien_quy_tac(tru, than="can_bang")]


def test_tich_hop_bao_cao_khong_doi_muc_hop_ma_va_khong_vao_can_cu():
    co_dong = 0
    for i in range(25):
        s = _bt(i)
        co = btd.lap(s, NGAY_XEM, bo_chu=True)
        khong = btd.lap(s, NGAY_XEM, bo_chu=False)
        bo = [{k: v for k, v in c.items() if k != "can_cu_sach"} for c in co["chuong"]]
        assert bo == khong["chuong"], "lớp Bổ Chú chỉ được thêm trường can_cu_sach"
        assert _ma_mau(co) == _ma_mau(khong)
        muc = [m for c in co["chuong"] for m in c.get("can_cu_sach", [])]
        assert len(muc) <= 2 and all(len(c.get("can_cu_sach", [])) <= 1 for c in co["chuong"])
        for m in muc:
            _kiem_muc(m)
            assert not tim_cum_cam(ccs.chuoi(m), kh.cum_cam_chung())
        co_dong += bool(muc)
        assert not kh.kiem_giong_van(co, mo_dun="battu")
    assert co_dong >= 5


def test_song_ngu_vi_en_cung_khung_khong_dau_viet():
    for i in range(12):
        s = _bt(i)
        vi = btd.lap(s, NGAY_XEM)
        with ngon_ngu.dung("en"):
            en = btd.lap(s, NGAY_XEM)
        for a, b in zip(vi["chuong"], en["chuong"]):
            assert len(a.get("can_cu_sach", [])) == len(b.get("can_cu_sach", []))
            for m in b.get("can_cu_sach", []):
                _kiem_muc(m, viet=False)


def _bo_la(hat: int | None) -> list[dict]:
    """Bộ 1.000 lá: `None` = dãy đều 1950 → (bước 29 ngày, giờ xoay); số = ngẫu nhiên có hạt 1955–2010."""
    import random
    if hat is None:
        return [{"lich": dt.datetime(1950, 1, 15, 6) + dt.timedelta(days=i * 29, hours=(i * 7) % 24),
                 "gioi_tinh": "nam" if i % 2 else "nu"} for i in range(1000)]
    r = random.Random(hat)
    return [{"lich": dt.datetime(r.randint(1955, 2010), r.randint(1, 12), r.randint(1, 28), r.randint(0, 23)),
             "gioi_tinh": r.choice(("nam", "nu"))} for _ in range(1000)]


@pytest.mark.parametrize("hat", [None, 20261130, 7])
def test_ty_le_kich_hoat_moi_luat_duoi_10_phan_tram_tren_1000_la_bang_than_that(hat):
    """Đo bằng `phan_tich` thật (sức thân "manh"/"yeu"/"can_bang" của báo cáo) trên BA bộ lá dựng khác nhau;
    kiểm cả sàn (≥ 10 luật kích hoạt, tổng ≥ 150 lượt) lẫn trần (≤ 100/1000)."""
    from collections import Counter
    dem = Counter()
    for s in _bo_la(hat):
        pt = btd.phan_tich(btd._la_so(s))
        for ma in {sk.ma for sk in bbc.phat_hien_quy_tac(bbc._lay_tru(pt), than=pt["than"], ngoai_cach=pt.get("ngoai_cach"))}:
            dem[ma] += 1
    assert len(dem) >= 10, dem
    assert sum(dem.values()) >= 150, f"Quá ít lượt kích hoạt tổng ({sum(dem.values())}): {dem}"
    for ma, so in dem.items():
        assert 1 <= so <= 100, f"Quy tắc {ma} kích hoạt ngoài biên 1..100: {so}/1000 (bộ {hat})"


def test_ngay_bien_29_30_31_va_nam_nhuan_khong_loi():
    """Phủ ngày biên 29/02 năm nhuận, 31/12, 01/01 và khoảng năm 1940–2025: engine chạy ổn và có luật kích hoạt."""
    cac_ngay = [
        dt.datetime(1940, 2, 29, 0), dt.datetime(1960, 12, 31, 23), dt.datetime(1984, 1, 1, 0),
        dt.datetime(2000, 2, 29, 12), dt.datetime(2024, 2, 29, 18), dt.datetime(2025, 12, 31, 23),
    ] + [dt.datetime(1940 + i * 2, (i % 12) + 1, 29 if (i % 12) != 1 else 28, (i * 5) % 24) for i in range(43)]
    tong = 0
    for lich in cac_ngay:
        pt = btd.phan_tich(btd._la_so({"lich": lich, "gioi_tinh": "nam"}))
        tong += len(bbc.phat_hien_quy_tac(bbc._lay_tru(pt), than=pt["than"], ngoai_cach=pt.get("ngoai_cach")))
    assert tong >= 5


def test_kim_thuy_thuong_quan_khong_khop_thang_suu():
    """Tháng Sửu bản khí Kỷ Thổ là Ấn của Kim (không phải Kim Thủy Thương Quan): dù Nhật chủ Kim, có Thủy & Hỏa
    trong tứ trụ vẫn KHÔNG được kích hoạt `kim_thuy_thuong_quan_dieu_hau_thanh`."""
    tru_suu = _tru(("Canh", "Tý"), ("Kỷ", "Sửu"), ("Canh", "Tý"), ("Bính", "Ngọ"))
    assert not _co("kim_thuy_thuong_quan_dieu_hau_thanh", tru_suu), "Tháng Sửu không được tính Kim Thủy Thương Quan"
    # Đối chứng dương: đổi tháng sang Hợi (đúng thủy đông) → kích hoạt
    tru_hoi = _tru(("Canh", "Tý"), ("Đinh", "Hợi"), ("Canh", "Tý"), ("Bính", "Ngọ"))
    assert _co("kim_thuy_thuong_quan_dieu_hau_thanh", tru_hoi)


def test_tue_van_theo_muc_nam_bd1b():
    """Lưu niên chạm trụ gốc: năm thuận → vế tích cực, năm cần lưu ý → vế lưu ý, cân bằng → chỉ nêu sự kiện."""
    tru = [{"can": "Kỷ", "chi": "Mùi"}, {"can": "Quý", "chi": "Dậu"}, {"can": "Kỷ", "chi": "Mão"}, {"can": "Ất", "chi": "Hợi"}]
    q = kb.tra_quy_tac("tue_van_luu_nien_chien_xung_goc")

    def nam(muc):
        return bbc.battu_dong({"tru": tru}, luu_nien_cc=("Đinh", "Dậu"), muc_nam=muc)["nam_nay"][0]

    assert q["mat_tich_cuc"] in nam("thuan")["loi"] and q["mat_tieu_cuc_can_chu_y"] not in nam("thuan")["loi"]
    assert q["mat_tieu_cuc_can_chu_y"] in nam("can_chu_dong")["loi"]
    assert nam("can_bang")["loi"] == ""
    dv = bbc.battu_dong({"tru": tru}, dai_van_cung="Bính Thìn")
    assert dv["van_han"][0]["trang"] == "tr. 223–225"
    with ngon_ngu.dung("en"):
        for m in _cac_muc(bbc.battu_dong({"tru": tru}, dai_van_cung="Bính Thìn", luu_nien_cc=("Đinh", "Dậu"), muc_nam="thuan")):
            _kiem_muc(m, viet=False)


def test_bao_cao_moi_dong_khop_muc_cua_chinh_chuong_chua_no():
    """BD-1b trên 300 lá, đo theo mức CỦA CHÍNH CHƯƠNG chứa dòng (chip người đọc thấy): chương thuận không có vế lưu ý,
    chương cần lưu ý không có vế tích cực. (Bản trước đo theo dòng năm của chương khác nên không bắt được lệch.)"""
    cam = 0
    for i in range(300):
        s = {"lich": dt.datetime(1950, 1, 15, 6) + dt.timedelta(days=i * 61, hours=(i * 7) % 24), "gioi_tinh": "nam" if i % 2 else "nu"}
        for c in btd.lap(s, NGAY_XEM)["chuong"]:
            for m in c.get("can_cu_sach", []):
                q = next(v for v in kb.lay_tat_ca_quy_tac().values() if v["ten"] == m["ten"])
                if c.get("muc") == "thuan":
                    assert q["mat_tieu_cuc_can_chu_y"] not in m["loi"], (c["ma"], m)
                    cam += 1
                if c.get("muc") == "can_chu_dong":
                    assert q["mat_tich_cuc"] not in m["loi"], (c["ma"], m)
                    cam += 1
    assert cam >= 20, cam


def test_dai_van_chua_khoi_khong_noi_van_do_xung():
    """Đại vận chưa bắt đầu (trẻ nhỏ) → không có dòng "đại vận … đỡ cho cặp xung"."""
    for i in range(40):
        s = {"lich": dt.datetime(2025, 1, 3) + dt.timedelta(days=i * 9), "gioi_tinh": "nam" if i % 2 else "nu"}
        bc = btd.lap(s, NGAY_XEM)
        assert not any("lục hợp với" in m["su_kien"] and c["ma"] == "van_han"
                       for c in bc["chuong"] for m in c.get("can_cu_sach", []))


# ---- Tứ Trụ hỗ hoán (tr. 204): "đắc lộc" theo đúng ca Tống Tử Văn của sách — mỗi sao ngồi một chi LỘC riêng.
def _tru(*cap):
    return [{"can": c, "chi": z} for c, z in cap]


def _co_ho_hoan(tru):
    return any(s.ma == "tu_tru_ho_hoan_quy_khi" for s in bbc.phat_hien_quy_tac(tru))


def test_ho_hoan_ca_sach_tong_tu_van_van_khop():
    # Nhật chủ Canh: Thực = Thủy lộc ở Hợi, Tài = Mộc lộc ở Mão, Quan = Hỏa lộc ở Ngọ
    assert _co_ho_hoan(_tru(("Giáp", "Ngọ"), ("Ất", "Hợi"), ("Canh", "Thìn"), ("Kỷ", "Mão")))


# Lá số dưới đây là lá THẬT lấy từ lịch (ngày giờ ghi kèm), không ghép tay — can chi tháng / giờ đúng Ngũ Hổ / Ngũ Thử Độn.
def test_ho_hoan_ban_khi_khong_phai_loc_thi_khong_khop():
    # 1960-01-09 03:00 — Nhật chủ Bính: Thực = Thổ chỉ có ở Sửu (bản khí Thổ, KHÔNG phải chi Lộc — Lộc Mậu Kỷ ở Tỵ Ngọ).
    # Luật cũ (nhận mọi bản khí) khớp; luật mới không.
    assert not _co_ho_hoan(_tru(("Kỷ", "Hợi"), ("Đinh", "Sửu"), ("Bính", "Thân"), ("Canh", "Dần")))
    # 1960-01-09 10:00 — cùng ngày, giờ Quý Tỵ: Thổ có chi Lộc Tỵ, Kim Lộc Thân, Thủy Lộc Hợi; can Kỷ, Quý lộ → khớp
    assert _co_ho_hoan(_tru(("Kỷ", "Hợi"), ("Đinh", "Sửu"), ("Bính", "Thân"), ("Quý", "Tỵ")))


def test_ho_hoan_mot_chi_khong_ganh_hai_sao():
    # 1960-01-07 15:00 — Nhật chủ Giáp: Thực = Hỏa và Tài = Thổ cùng có Lộc ở Tỵ / Ngọ; lá chỉ có MỘT chi Ngọ → không đủ
    assert not _co_ho_hoan(_tru(("Kỷ", "Hợi"), ("Đinh", "Sửu"), ("Giáp", "Ngọ"), ("Nhâm", "Thân")))


def test_ho_hoan_hiem_tren_ba_bo_la_khac_nhau():
    """Cách "quý khí" phải hiếm: đo 4–5 % trên ba bộ 1.000 lá dựng khác nhau, trần 6 % (trước ~10 % — sát trần 10 %, đỏ
    xanh theo bộ lá)."""
    ket = []
    for hat in (None, 20261130, 7):
        n = 0
        for s in _bo_la(hat):
            pt = btd.phan_tich(btd._la_so(s))
            n += any(x.ma == "tu_tru_ho_hoan_quy_khi"
                     for x in bbc.phat_hien_quy_tac(bbc._lay_tru(pt), than=pt["than"], ngoai_cach=pt.get("ngoai_cach")))
        ket.append(n)
    assert all(0 < n <= 60 for n in ket), ket


# ---- Nguyên Lưu (tr. 169–171): mạch chảy năm → tháng → Nhật chủ; KHÔNG đi vòng qua trụ giờ (lời luận nói "qua trụ tháng")
def _co(ma, tru, **kw):
    return any(s.ma == ma for s in bbc.phat_hien_quy_tac(tru, **kw))


def test_nguyen_luu_ca_sach_duong_tang_tan_van_khop():
    assert _co("ngu_hanh_nguyen_luu_thuan_sinh", _tru(("Giáp", "Tý"), ("Đinh", "Mão"), ("Kỷ", "Hợi"), ("Mậu", "Thìn")))


def test_nguyen_luu_khong_muon_mat_xich_o_tru_gio():
    # 1970-03-15 17:00 — Nhật chủ Giáp: Thổ (Tuất năm) → Kim (Canh năm) → Thủy CHỈ có ở trụ giờ (Quý Dậu) → không phải
    # "qua trụ tháng"; luật cũ khớp, luật mới không.
    assert not _co("ngu_hanh_nguyen_luu_thuan_sinh", _tru(("Canh", "Tuất"), ("Kỷ", "Mão"), ("Giáp", "Ngọ"), ("Quý", "Dậu")))


# ---- Chân thần (tr. 184–186; «令上尋真聚得真»): thần ĐẮC LỆNH thấu can tháng, có gốc — KHÔNG đòi là dụng thần.
_CHAN = _tru(("Canh", "Tý"), ("Kỷ", "Sửu"), ("Canh", "Tý"), ("Canh", "Thìn"))   # 1961-01-07 08:00: tháng Sửu, Kỷ lộ, Thổ có gốc Thìn


def test_chan_than_la_than_dac_lenh_thau_can_co_goc():
    assert _co("chan_gia_than_am_tam", _CHAN)
    # 1960-01-09 03:00: tháng Sửu nhưng can tháng là Đinh (Hỏa), không phải Thổ đương lệnh → không có chân thần
    assert not _co("chan_gia_than_am_tam", _tru(("Kỷ", "Hợi"), ("Đinh", "Sửu"), ("Bính", "Thân"), ("Canh", "Dần")))


@pytest.mark.parametrize("luc, tru", [
    (dt.datetime(1960, 1, 9, 3), ("Kỷ Hợi", "Đinh Sửu", "Bính Thân", "Canh Dần")),
    (dt.datetime(1960, 1, 9, 10), ("Kỷ Hợi", "Đinh Sửu", "Bính Thân", "Quý Tỵ")),
    (dt.datetime(1960, 1, 7, 15), ("Kỷ Hợi", "Đinh Sửu", "Giáp Ngọ", "Nhâm Thân")),
    (dt.datetime(1970, 3, 15, 17), ("Canh Tuất", "Kỷ Mão", "Giáp Ngọ", "Quý Dậu")),
    (dt.datetime(1961, 1, 7, 8), ("Canh Tý", "Kỷ Sửu", "Canh Tý", "Canh Thìn")),
])
def test_la_dung_trong_test_la_la_that(luc, tru):
    """Lá số dùng trong test luật phải có thật: engine lập từ đúng ngày giờ ghi kèm ra đúng bốn trụ ấy."""
    ls = btd._la_so({"lich": luc, "gioi_tinh": "nam"})
    assert tuple(f"{t['can']} {t['chi']}" for t in ls["tru"]) == tru

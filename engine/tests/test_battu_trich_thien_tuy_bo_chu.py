# -*- coding: utf-8 -*-
"""QC — *Trích Thiên Tủy Bổ Chú* (Từ Lạc Ngô, 1937): kho `luat_tom_y` có trang thật, 8 ca mẫu mệnh lệ thực chứng,
đánh giá điều kiện tất định, bất biến mức/hộp/ma_mau, giọng văn sạch BM-1 và tương đương khung song ngữ VI ↔ EN."""
from __future__ import annotations

import datetime as dt
import json
import re
from pathlib import Path

from app import ngon_ngu
from app.calc import battu as bt_calc
from app.kb import battu_bo_chu_kb as kb
from app.kb import do_tin
from app.kb.tuvi_doi_song_kb import tim_cum_cam
from app.luangiai import battu_bo_chu as bbc
from app.luangiai import battu_doi_song as btd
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


def test_tam_ca_mau_thuc_chung_khop_hoa_giap_va_quy_tac():
    cases = kb.lay_ca_mau()
    assert len(cases) == 14
    rules = kb.lay_tat_ca_quy_tac()
    so_co_quy_tac = 0
    for c in cases:
        assert TRANG.search(c["trang"]), c["ma"]
        tru = c["tru"]
        assert len(tru) == 4
        for p in tru:
            ic = bt_calc.CAN.index(p["can"])
            iz = bt_calc.CHI.index(p["chi"])
            assert (ic % 2) == (iz % 2), f"Trụ {p} không thuộc 60 Hoa Giáp trong {c['ma']}"
        if c["quy_tac_lien_quan"] is not None:
            so_co_quy_tac += 1
            assert c["quy_tac_lien_quan"] in rules, c["ma"]
            # Kiểm tra ca mẫu với thân vượng hoặc nhược phù hợp (Tòng Sát cần thân nhược)
            than_ca = "nhuoc" if c["quy_tac_lien_quan"] == "tong_sat_hop_an_hoa_vuong" else "vuong"
            hits = [sk.ma for sk in bbc.phat_hien_quy_tac(tru, than=than_ca)]
            assert c["quy_tac_lien_quan"] in hits, f"{c['ma']}: chờ {c['quy_tac_lien_quan']}, nhận {hits}"
            dong = bbc.battu_dong({"tru": tru, "than": than_ca}, gioi_han=2)
            assert 1 <= sum(len(v) for v in dong.values()) <= 2
            for line in (x for v in dong.values() for x in v):
                assert line.startswith(kb.NHAN_BO_CHU)
                assert not HAN.search(line)
                assert not any(tok in line for tok in NOI_BO_BM1)
    assert so_co_quy_tac >= 12


def test_tich_hop_bao_cao_khong_doi_muc_hop_ma_va_sach_giong_van():
    co_dong = 0
    for i in range(25):
        s = _bt(i)
        co = btd.lap(s, NGAY_XEM, bo_chu=True)
        khong = btd.lap(s, NGAY_XEM, bo_chu=False)
        assert _bo_can_cu(co) == _bo_can_cu(khong)
        assert _ma_mau(co) == _ma_mau(khong)
        tong_moi = 0
        for a, b in zip(co["chuong"], khong["chuong"]):
            diff = [x for x in a["can_cu"] if x not in b["can_cu"]]
            assert len(diff) <= 1
            for d in diff:
                assert d.startswith(kb.NHAN_BO_CHU)
                assert not HAN.search(d)
                assert not tim_cum_cam(d, kh.cum_cam_chung())
                assert not any(tok in d for tok in NOI_BO_BM1)
                tong_moi += 1
        assert tong_moi <= 2
        co_dong += bool(tong_moi)
        assert not kh.kiem_giong_van(co, mo_dun="battu")
    assert co_dong >= 10


def test_song_ngu_vi_en_cung_so_dong_khong_dau_viet():
    for i in range(10):
        s = _bt(i)
        vi = btd.lap(s, NGAY_XEM, bo_chu=True)
        with ngon_ngu.dung("en"):
            en = btd.lap(s, NGAY_XEM, bo_chu=True)
            en0 = btd.lap(s, NGAY_XEM, bo_chu=False)
        for a, b, b0 in zip(vi["chuong"], en["chuong"], en0["chuong"]):
            assert len(a["can_cu"]) == len(b["can_cu"])
            diff_en = [x for x in b["can_cu"] if x not in b0["can_cu"]]
            for d in diff_en:
                assert d.startswith(kb.NHAN_BO_CHU_EN)
                assert not VIET.search(d), f"Bản EN còn chữ có dấu tiếng Việt: {d}"
                assert not HAN.search(d)


def test_ty_le_kich_hoat_khong_nhieu_tren_1000_la():
    """Bảo vệ chống nhiễu: trên 1.000 lá phân bố đều, MỖI quy tắc nguyên cục phải ≤ 10%,
    và mỗi báo cáo chỉ nhận tối đa 1 dòng/chương, tối đa 2 dòng toàn bài."""
    from collections import Counter
    dem_rule = Counter()
    for i in range(1000):
        d = dt.date(1960, 1, 1) + dt.timedelta(days=i * 23)
        ls = bt_calc.la_so(dt.datetime(d.year, d.month, d.day, (i * 7) % 24, 0), "nam")
        tru = [{"can": ls["tru"][k]["can"], "chi": ls["tru"][k]["chi"]} for k in ("nam", "thang", "ngay", "gio")] if isinstance(ls.get("tru"), dict) else ls["tru"]
        than = (ls.get("than") or {}).get("ket_luan", "can_bang")
        for sk in bbc.phat_hien_quy_tac(tru, than=than):
            dem_rule[sk.ma] += 1
    assert dem_rule, "Ít nhất phải có quy tắc khớp trên 1.000 lá"
    for ma, so in dem_rule.items():
        assert so <= 100, f"Quy tắc {ma} kích hoạt quá rộng: {so}/1000 (>10%)"

    for i in range(40):
        pt = btd.phan_tich(btd._la_so(_bt(i)))
        dong = bbc.battu_dong(pt)
        assert sum(len(v) for v in dong.values()) <= 2
        assert all(len(v) <= 1 for v in dong.values())


def test_tue_van_dong_giai_xung_va_luu_nien_xung_bd1b():
    """Kiểm định lớp Tuế Vận động (tr. 223–225) & BD-1b: đại vận giải xung, lưu niên xung KHÔNG nói ngược năm thuận."""
    tru = [{"can": "Kỷ", "chi": "Mùi"}, {"can": "Quý", "chi": "Dậu"}, {"can": "Kỷ", "chi": "Mão"}, {"can": "Ất", "chi": "Hợi"}]
    hits = bbc.phat_hien_tue_van(tru, dai_van_cung="Bính Thìn", luu_nien_cc=("Đinh", "Dậu"), muc_nam="thuan")
    mas = [sk.ma for sk in hits]
    assert "tue_van_dai_van_giai_xung_hoa_hop" in mas
    assert "tue_van_luu_nien_chien_xung_goc" in mas
    dong_thuan = bbc.battu_dong({"tru": tru}, dai_van_cung="Bính Thìn", luu_nien_cc=("Đinh", "Dậu"), muc_chuong={"nam_nay": "thuan"})
    assert "van_han" in dong_thuan and "nam_nay" in dong_thuan
    assert "tr. 223–225" in dong_thuan["van_han"][0] and "tr. 223–225" in dong_thuan["nam_nay"][0]
    assert "giữ biên an toàn" not in dong_thuan["nam_nay"][0]
    with ngon_ngu.dung("en"):
        dong_en = bbc.battu_dong({"tru": tru}, dai_van_cung="Bính Thìn", luu_nien_cc=("Đinh", "Dậu"), muc_chuong={"nam_nay": "thuan"})
        assert set(dong_en) == set(dong_thuan)
        for line in (x for v in dong_en.values() for x in v):
            assert line.startswith(kb.NHAN_BO_CHU_EN) and not VIET.search(line)



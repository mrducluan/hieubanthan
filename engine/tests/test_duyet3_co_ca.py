# -*- coding: utf-8 -*-
"""DUYET-3: thẻ cách cục của lá số riêng không mang câu cổ ca phán nặng (yểu chiết, ải tử, đầu hà…)."""
import json
from pathlib import Path

from app.luangiai import sach_xua

KB = json.loads((Path(__file__).resolve().parents[1] / "app/kb/data/tuvi_cach_cuc.json").read_text("utf-8"))["cach"]


def test_co_ca_nang_bi_bo_khoi_the_la_so():
    for ma in ("menh_vo_chinh_dieu", "ma_dau_doi_kiem", "cu_hoa_duong", "linh_xuong_da_vu"):
        assert "co_ca" in KB[ma], ma                      # kho vẫn giữ (trang kiến thức trích đủ)
        assert "co_ca" not in sach_xua.bo_co_ca_nang(KB[ma]), ma


def test_co_ca_nhe_van_giu():
    giu = [m for m, c in KB.items() if c.get("co_ca") and "co_ca" in sach_xua.bo_co_ca_nang(c)]
    assert "tu_phu_dong_cung" in giu
    for m in giu:
        assert not any(w in KB[m]["co_ca"].lower() for w in ("yểu", "ải tử", "đầu hà", "hình thương")), m


def test_chu_thuong_khong_bi_doc_thanh_ten_sao():
    """DUYET-3: 衣禄 / 权贵 / 则吉 / 科第 là từ thường, không đòi cung có Hoá Lộc, Hoá Quyền, cát tinh."""
    from app.luangiai.sach_ghi_mon import _dieu_kien_dat as d
    assert d("为人相貌敦厚持重清白好酒食衣禄丰足", "Thiên Tướng", {"Thiên Tướng"}, set())
    assert d("廉贞入庙武职权贵不耐久", "Liêm Trinh", {"Liêm Trinh"}, set())
    assert d("七杀在外日多在家日少武曲同动中则吉", "Thất Sát", {"Thất Sát", "Vũ Khúc"}, set())
    assert d("与文昌逢吉主科第", "Văn Khúc", {"Văn Khúc", "Văn Xương", "Tả Phù"}, set())
    # tên sao thật vẫn là điều kiện
    assert not d("身命居子午宫为石中隐玉格更会科权禄终身福厚", "Cự Môn", {"Cự Môn"}, set(), "Tý")
    assert not d("禄存少年多灾加吉星灾少", "Lộc Tồn", {"Lộc Tồn"}, set())


def test_co_ca_khong_nguon_nang_cung_bi_bo():
    assert "co_ca" not in sach_xua.bo_co_ca_nang({"ma": "cu_phung_tu_sat", **KB["cu_phung_tu_sat"]})      # "lưu phối viễn phương" — tù ngục


def test_sach_noi_thang_khong_co_con_phai_noi_giam():
    """DUYET-3 (chủ dự án duyệt 2026-12-15): câu sách nói thẳng "không có con" thuộc nhóm phải nói giảm."""
    from app.kb import sach_ghi
    assert sach_ghi.kiem_sat("Sách ghi: gặp sát tinh thì hoàn toàn không có con.")
    assert sach_ghi.kiem_sat("về già không con, nhưng sống càng lâu")
    assert not sach_ghi.kiem_sat("Sách ghi: gặp sát tinh thì đường con cái muộn và hiếm.")
    assert not sach_ghi.kiem_sat("Không có con số nào hứa giàu.")


def test_nam_cach_cuc_theo_sach():
    """DUYET-3 — năm cách đổi điều kiện theo Toàn Thư; lời KB nêu đúng điều kiện mới."""
    import json
    from pathlib import Path
    c = json.loads((Path(__file__).parents[1] / "app/kb/data/tuvi_cach_cuc.json").read_text("utf-8"))["cach"]
    assert "Thân hoặc Mùi" in c["hung_tu_can_nguyen"]["dieu_kien"] and c["hung_tu_can_nguyen"]["ten_han"] == "雄宿朝元"
    assert "Thìn/Tuất" in c["tuong_tinh_dac_dia"]["dieu_kien"] and "Dần" not in c["tuong_tinh_dac_dia"]["dieu_kien"]
    assert "sáng" in c["hoa_tham"]["dieu_kien"]
    assert "Lộc Tồn" in c["tai_loc_giap_ma"]["dieu_kien"]
    assert "kẹp" in c["tu_vi_co_quan"]["dieu_kien"]

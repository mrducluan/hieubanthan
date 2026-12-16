"""DUYET-4: soát kho Bát tự — luật rút ra khi sửa (báo cáo `docs/soat/2026-12-battu.md`)."""
import re

from app.kb import battu_doi_song_kb as bkb
from app.kb.nap import doc
from app.luangiai import battu_doi_song as bds
from app.luangiai import doi_song_chung as dsc
from app.luangiai import sach_ghi_mon as sgm

_HUONG = re.compile(r"\b(Đông|Tây|Nam|Bắc)\b|trung tâm|hướng")


def test_cau_kiep_tai_chi_cho_nhat_chu_can_am():
    khi = "với nhật chủ là can âm (can âm gặp can dương cùng hành)"
    assert sgm._khi_bt(khi, "nam", can_am=True)
    assert not sgm._khi_bt(khi, "nam", can_am=False)
    assert not sgm._khi_bt(khi, "nam")  # không biết thì không chọn


def test_co_dan_gian_cho_tre_chi_giu_loi_tuc_le():
    o = {"nhan": "năm tam tai", "y": "Theo tục lệ…", "tranh": "cưới hỏi", "lam": "lập kế hoạch tiền"}
    assert set(dsc.co_ra("tam_tai", o, chi_y=True)) == {"ma", "nhan", "y"}
    assert {"tranh", "lam"} <= set(dsc.co_ra("tam_tai", o))


def test_loi_tre_khong_noi_doi_lua():
    assert "đôi lứa" not in bkb.nam_quan_he_nho("xung")["y"]
    assert "đôi lứa" not in bds._VAN_XUNG_NHO


def test_goi_y_theo_hanh_khong_con_huong():
    """6b: hướng theo hành có thể rơi đúng hướng xấu Bát trạch — hướng hợp người theo cung phi."""
    for h in ("Mộc", "Hỏa", "Thổ", "Kim", "Thủy"):
        assert "hướng" not in bds._goi_y_hanh([h])
        assert not _HUONG.search(doc("battu_kb.json")["ngu_hanh"][h]["ung_dung"]), h

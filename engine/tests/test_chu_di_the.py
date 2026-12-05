"""DT-1 — chữ dị thể / chữ kiêng huý của bản Tứ khố hiện bằng chữ chuẩn (kho nguồn giữ nguyên).

Phông Noto Serif TC không có chữ nào ở khối CJK mở rộng B trở đi → người đọc thấy ô vuông hoặc chữ lạc phông. Bảng đổi ở
`app/kb/chu_di_the.py` áp ở MỘT chỗ: lớp lọc đầu ra `cong_khai.loc` (mọi route); bộ so khớp `sach_ghi.chuan` đổi cả hai vế
nên test "câu trong KB là chuỗi con kho nguồn" vẫn đúng."""
from __future__ import annotations

import json
import unicodedata
from pathlib import Path

from app import cong_khai
from app.kb import chu_di_the as dt
from app.kb import sach_ghi

ENGINE = Path(__file__).resolve().parents[1]
KB = ENGINE / "app" / "kb" / "data"


def _mo_rong(ch: str) -> bool:
    return ord(ch) >= 0x20000


def test_moi_chu_mo_rong_trong_kb_deu_da_quyet_dinh():
    """Fail-closed (HARNESS): chữ mở rộng B+ mới xuất hiện trong kho tri thức phải được đưa vào bảng đổi hoặc danh sách
    giữ nguyên — không để lọt ô vuông ra trang mà không ai quyết."""
    thay = set()
    for p in KB.rglob("*.json"):
        thay |= {c for c in p.read_text(encoding="utf-8") if _mo_rong(c)}
    chua = sorted(c for c in thay if c not in dt.BANG and c not in dt.GIU)
    assert not chua, "Chữ chưa quyết (thêm vào chu_di_the.BANG kèm căn cứ, hoặc GIU kèm lý do): " + " ".join(
        f"{c} U+{ord(c):X}" for c in chua)


def test_bang_doi_sang_chu_chuan_co_can_cu():
    for cu, (moi, can_cu) in dt.BANG.items():
        assert len(moi) == 1 and not _mo_rong(moi), cu
        assert unicodedata.category(moi) == "Lo", cu
        assert can_cu.strip(), f"{cu} thiếu căn cứ"


def test_chu_tuong_thich_ve_chu_thuong():
    # U+2F80F (khối tương thích bổ sung) chuẩn hoá NFC thành 兔 U+5154.
    assert dt.hien("二人逐\U0002F80F") == "二人逐兔"


def test_hien_doi_dung_chu():
    assert dt.hien("其血𤣥黄") == "其血玄黄"
    assert dt.hien("含𢎞光大") == "含弘光大"
    assert dt.hien("Hà Đồ 河圖") == "Hà Đồ 河圖"          # chữ thường không đổi


def test_loc_dau_ra_khong_con_chu_trong_bang():
    s = json.dumps({"han": "龍德而𨼆者也", "y": "nước 𤣥黄"}, ensure_ascii=False)
    ra = cong_khai.loc(s)
    assert not any(c in dt.BANG for c in ra)
    assert "龍德而隱者也" in ra and "玄黄" in ra


def test_so_khop_kho_nguon_nhan_ca_hai_cach_viet():
    assert sach_ghi.chuan("其血玄黄") == sach_ghi.chuan("其血𤣥黄")
    assert sach_ghi.chuan("其血𤣥黄") in sach_ghi.chuan("上六龍戰于野其血玄黃".replace("黃", "黄"))

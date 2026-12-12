"""BLOG-HOP — hộp dữ kiện bài blog (cms/src/bai-khoi-tao/hop/*.json) phải khớp phép tính engine hiện tại.

Đổi phép tính (lịch âm, trụ giờ, múi giờ) mà quên chạy `python -m scripts.hop_du_kien_blog` → đỏ: con số trong bài blog
sẽ nói khác trang công cụ. Số trong bài được test CMS `hop-du-kien.test.ts` đối chiếu với hộp này."""
import json

import pytest

from scripts import hop_du_kien_blog as h


@pytest.mark.parametrize("ten", sorted(h.HOP))
def test_hop_khop_engine(ten):
    tep = h.THU_MUC / f"{ten}.json"
    assert tep.exists(), f"thiếu {tep} — chạy: python -m scripts.hop_du_kien_blog"
    assert json.loads(tep.read_text(encoding="utf-8")) == json.loads(h.dung(ten)), \
        f"hộp {ten} lệch engine — chạy lại: python -m scripts.hop_du_kien_blog"


def test_so_lieu_chinh():
    t = h.hop_tet_lech()
    nam = {r["nam"]: r for r in t["nam_lech"]}
    assert nam[1985]["lech_ngay"] == 30 and nam[1985]["tet_viet_nam"] == "1985-01-21"
    assert nam[1968]["tet_mien_nam"] == "1968-01-30"          # Tết Mậu Thân miền Nam theo UTC+8 (quyết định đã chốt)
    assert nam[2030]["tet_viet_nam"] == "2030-02-02"          # khớp bảng NGAY_TET của web
    g = h.hop_gio_mua_he()
    doi = sum(v["tru_gio_dung"] != v["tru_gio_neu_khong_tru"] for v in g["vi_du"])
    assert doi == 2                                           # 2/4 giờ ví dụ đổi trụ giờ = 50 %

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


def test_so_lieu_dot_2_phuong_tay():
    d = h.hop_duong_doi_pho_bien()
    th = {r["so"]: r for r in d["bang"]["tong_het"]}
    assert d["tong_ngay"] == 25933 and th[2]["pt"] == 1.6           # số 2 hiếm nhất khi cộng hết chữ số
    assert {r["so"]: r for r in d["bang"]["tung_phan"]}[33]["pt"] == 0.88
    c = {x["ma"]: x for x in h.hop_cung_giap_ranh()["cung"]}
    assert [(n["thang"], n["ngay"]) for n in c["xu_nu"]["ngay_vao"]] == [(8, 22), (8, 23), (8, 24)]
    t = h.hop_tarot_nguoc()
    assert t["tong_la"] == 78 and t["nghieng_nguoc"]["tien"] == 3 and t["sac_thai_xuoi"]["nang"] == 15
    # Waite 1910: 5 Gậy, 8 Kiếm ngược vẫn nặng → 13 / 15 lá nặng nhẹ đi khi ngược (bài blog nêu đúng hai lá này)
    assert len(t["nang_ma_nguoc_nhe_hon"]) == 13
    nhe = {x["id"] for x in t["nang_ma_nguoc_nhe_hon"]}
    assert "gay_5" not in nhe and "kiem_8" not in nhe
    ln = h.hop_luu_nien()
    assert ln["so_vi_tri"] == 100 and sum(v["so_tuoi"] for v in ln["vung"]) == 100
    assert len(h.hop_tay_trai_phai()["trich"]) == 6                   # mọi câu trích là chuỗi con kho nguồn (script assert)


def test_so_lieu_dot_3_phuong_dong():
    v = h.hop_vo_chinh_dieu()
    assert v["tong"] == 311196 and v["vo_chinh_dieu"] + v["mot_chinh_tinh"] + v["hai_chinh_tinh"] == v["tong"]
    assert v["so_cach_muon"] == 12 and all(" + " in m["sao"] for m in v["muon"])   # sao mượn luôn là cặp chính tinh
    t = h.hop_huong_tay()
    assert [c["quai"] for c in t["cung"] if c["cat"]] == ["Khôn", "Càn", "Đoài", "Cấn"]   # đúng bốn cung Tây tứ mệnh
    assert t["trach"]["nhom"] == "Đông tứ trạch" and t["nam_sinh"]["tot_nam"] == 25 and t["nam_sinh"]["tot_nu"] == 26
    q = h.hop_hao_dong()
    assert sum(x["so_cach"] for x in q["so_hao_dong"]) == q["tong_cach"] == 4096 and q["tu_3_hao"] == 694
    assert q["vi_du"]["ban"]["so"] == 61 and q["vi_du"]["bien"]["so"] == 17 and q["vi_du"]["hao_dong"] == [2, 4, 6]
    k = h.hop_ky_mon()
    assert k["so_khung"] == 365 * 13 and k["khung_thuan"] + k["khung_giu_nhip"] == k["so_khung"]

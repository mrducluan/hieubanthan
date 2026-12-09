# SEO-SR3: mỗi thuật ngữ trong từ điển có trang kiến thức riêng thì trỏ tới đúng trang ấy (SEO-1: một từ khoá, một trang
# sở hữu — từ điển là lối vào, không tranh từ khoá với trang sao / cung / thập thần).
from fastapi.testclient import TestClient

from app.kb import trang, tu_dien
from app.main import app


def test_moi_trang_tro_toi_ton_tai():
    bang = tu_dien.trang_kien_thuc()
    assert bang, "bảng rỗng"
    for ma, t in bang.items():
        if "slug" in t:
            assert trang.lay(t["loai"], t["slug"]) is not None, (ma, t)
        else:
            assert t["cum"] in tu_dien.CUM_HOP_LE, (ma, t)


def test_phu_du_14_chinh_tinh_12_cung_10_thap_than():
    bang = tu_dien.trang_kien_thuc()
    tv = {m["ma"] for m in tu_dien.tat_ca("tuvi") if m.get("nhom") == "chinh_tinh"}
    assert len(tv) == 14 and all(bang.get(ma, {}).get("loai") == "sao" for ma in tv)
    assert sum(1 for t in bang.values() if t.get("loai") == "cung") == 12
    assert sum(1 for t in bang.values() if t.get("loai") == "thap_than") == 10
    assert bang["tu_vi"] == {"loai": "sao", "slug": "sao-tu-vi"}
    assert bang["cung_menh"]["loai"] == "cung"
    assert bang["hoa_ky"] == {"cum": "tu-hoa"}


def test_route_tra_bang_trang():
    r = TestClient(app).get("/v1/tu-dien").json()
    assert r["trang"]["thien_co"] == {"loai": "sao", "slug": "sao-thien-co"}
    assert all(m["ma"] in {x["ma"] for x in r["muc"]} for m in [{"ma": k} for k in r["trang"]])

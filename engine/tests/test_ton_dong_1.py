"""TON-1 — ba việc tồn sau MASTER-1 / ANH-THAT: bảng số đo hai tay cạnh nhau, khối "vận lúc xây ↔ vận đang đi" cho nhà ở,
câu KB cục ngoài bốn cục nói rõ nghĩa."""
from fastapi.testclient import TestClient

from app.calc import chi_tay_do, huyen_khong as hk
from app.kb import nap
from app.luangiai import chi_tay_hop_nhat, phongthuy_van_doi
from app.main import app

c = TestClient(app)


def _tay(rong, giua, ta):
    return {"hop_le": True, "so_do": {"rong_long": rong, "ngon": {"giua": giua}, "tro_ap_ut": ta}, "fuzzy_bridge": None}


def test_bang_hai_tay_canh_nhau_dung_so_tung_tay():
    kq = chi_tay_hop_nhat.so_sanh_hai_tay(_tay(0.80, 0.90, 0.97), _tay(0.84, 0.88, 1.01))
    bang = kq["bang"]
    assert [d["ma"] for d in bang] == ["rong_long", "ngon_giua", "tro_ap_ut"]
    assert (bang[0]["trai"], bang[0]["phai"]) == (0.80, 0.84)
    assert (bang[1]["trai"], bang[1]["phai"]) == (0.90, 0.88)
    assert all(d["ten"] and "{" not in d["ten"] for d in bang)
    # bảng chỉ là số đo, không thêm lời về con người
    assert chi_tay_do.chenh_hai_tay(_tay(0.8, 0.9, 0.97), None) is None


def test_van_doi_chi_khi_van_xay_khac_van_dang_di():
    b = hk.trach_ban(2008, "Tý")                       # vận 8
    assert phongthuy_van_doi.van_doi(b, b["van"]) is None
    vd = phongthuy_van_doi.van_doi(b, 9)
    assert vd["van_xay"] == 8 and vd["van_nay"] == 9
    # phía của sao hướng / sao sơn đương vận phải đúng với chính bàn
    ch = next(x for x in b["cung"] if x["huong"] == 9)
    cs = next(x for x in b["cung"] if x["son"] == 9)
    theo = {d["vai"]: d for d in vd["dong"]}
    assert ch["cung"] != cs["cung"]                    # nhà này hai sao 9 ở hai phía khác nhau
    assert f"phía {ch['phuong']}" in theo["huong"]["loi"] and f"phía {cs['phuong']}" in theo["son"]["loi"]
    assert "{" not in vd["loi"] and all("{" not in d["loi"] for d in vd["dong"])
    assert str(hk.nam_dau_van(9)) in vd["loi"]


def test_van_doi_moi_ban_deu_dung_duoc():
    thay = set()
    for van_xay_nam in range(1864, 2024, 20):
        for toa in hk.SON_24:
            for tq in (False, True):
                vd = phongthuy_van_doi.van_doi(hk.trach_ban(van_xay_nam, toa, tq), 9)
                assert vd and vd["dong"] and all(d["loi"] and "{" not in d["loi"] for d in vd["dong"])
                thay.update(d["vai"] for d in vd["dong"])
    assert thay == {"huong", "son", "chung"}


def test_route_huyen_khong_co_van_doi():
    r = c.post("/v1/phongthuy/huyen-khong", json={"nam_xay": 2008, "toa": "Tý", "nam_xem": 2026}).json()
    assert r["van_doi"]["van_nay"] == 9
    r2 = c.post("/v1/phongthuy/huyen-khong", json={"nam_xay": 2025, "toa": "Tý", "nam_xem": 2026}).json()
    assert "van_doi" not in r2
    en = c.post("/v1/phongthuy/huyen-khong?ngon_ngu=en", json={"nam_xay": 2008, "toa": "Tý", "nam_xem": 2026}).json()
    import re
    assert not re.search(r"[àáảãạăâđèéẻẽẹêìíỉĩịòóỏõọôơùúủũụưỳýỷỹỵ]", en["van_doi"]["loi"] + " ".join(d["loi"] for d in en["van_doi"]["dong"]) + en["van_doi"]["luu_y"])


def test_cau_ngoai_bon_cuc_noi_ro_khong_sao_nao():
    y = nap.doc("phongthuy_huyen_khong.json")["cuc"]["ngoai_bon_cuc"]["y"]
    assert "không sao nào" in y and "không cùng về" not in y

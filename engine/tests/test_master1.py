# -*- coding: utf-8 -*-
"""MASTER-1 — ba lỗi tìm ra khi chạy thử năm mảng như người xem (2026-12-24):
1. Tarot: lá Ẩn Phụ NGƯỢC nhận "việc nhỏ" + câu tự hỏi của chiều xuôi.
2. Huyền Không: bàn THẾ QUÁI có hai sao đương vận không về toạ lẫn hướng vẫn bị gọi "Song tinh đáo toạ".
3. Kinh Dịch: khung Lục Hào thực chiến nêu vế "… vượng tướng …" khi hào dụng thần của quẻ không mạnh."""
from __future__ import annotations

from app.calc import huyen_khong as hk
from app.kb import nap
from app.luangiai import kinhdich_doi_song as kd, kinhdich_luc_hao_dong as lhd
from app.main import app
from fastapi.testclient import TestClient


def _hop_vi_tri(bc: dict) -> list[dict]:
    return next(c for c in bc["chuong"] if c["ma"] == "tung_la")["hop"]


def _doc(la: list[dict]) -> dict:
    r = TestClient(app).post("/v1/tarot/doc-bai", json={"trai_bai": "ba_la_loi_khuyen", "la": la, "ngay_xem": "2026-12-24"})
    assert r.status_code == 200, r.text
    return r.json()


def test_tarot_la_an_phu_nguoc_dung_viec_cua_chieu_nguoc():
    kb_n = nap.doc("tarot_an_phu_nguoc_kb.json")["la_an_phu"]
    ma = "coc_12" if "coc_12" in kb_n else next(iter(kb_n))
    khac = [k for k in kb_n if k != ma][:2]
    bc = _doc([{"id": ma, "nguoc": True}, {"id": khac[0], "nguoc": False}, {"id": khac[1], "nguoc": False}])
    h = _hop_vi_tri(bc)
    assert h[0]["huong_xu_ly"] == kb_n[ma]["viec_nho_go_nut"]
    assert h[0].get("cau_tu_soi") == kb_n[ma]["cau_hoi_tu_soi"]
    # lá xuôi giữ việc của kho chính
    la = nap.doc("tarot_kb.json")["la"]
    assert h[1]["huong_xu_ly"] == la[khac[0]]["viec"]


def test_tarot_an_chinh_nguoc_giu_nguyen():
    la = nap.doc("tarot_kb.json")["la"]
    ac = [k for k, v in la.items() if v.get("loai") == "an_chinh"][:3]
    bc = _doc([{"id": ac[0], "nguoc": True}, {"id": ac[1], "nguoc": False}, {"id": ac[2], "nguoc": False}])
    assert _hop_vi_tri(bc)[0]["huong_xu_ly"] == la[ac[0]]["viec"]


def test_huyen_khong_the_quai_khong_goi_nham_dao_toa():
    b = hk.trach_ban(2010, "Nhâm", the_quai=True)          # vận 8, toạ Nhâm: thế tinh 6 / 1 → hai sao 8 nằm ở Chấn
    cung = {c["cung"]: c for c in b["cung"]}
    assert (cung["Chấn"]["son"], cung["Chấn"]["huong"]) == (8, 8)
    assert b["cuc"] == "ngoai_bon_cuc"
    ha = hk.trach_ban(2010, "Nhâm")                         # hạ quái cùng nhà: vẫn Song tinh đáo toạ
    assert ha["cuc"] == "song_tinh_dao_toa"


def test_ha_quai_luon_thuoc_bon_cuc():
    ds = [s for q in hk.QUAI.values() for s, _ in q[2]]
    assert len(ds) == 24
    for nam in (1870, 1890, 1910, 1930, 1950, 1970, 1990, 2010, 2030):
        for s in ds:
            assert hk.trach_ban(nam, s)["cuc"] != "ngoai_bon_cuc", (nam, s)


def test_kb_co_loi_cho_cuc_moi_ca_hai_ngon_ngu():
    import json
    import pathlib
    goc = pathlib.Path(nap.__file__).parent / "data"
    for tep in ("phongthuy_huyen_khong.json", "en/phongthuy_huyen_khong.json"):
        m = json.loads((goc / tep).read_text(encoding="utf-8"))["cuc"]["ngoai_bon_cuc"]
        assert m["y"] and m["goi_y"]
    assert hk.CUC_TEN["ngoai_bon_cuc"]


def test_luc_hao_thuc_chien_khong_noi_vuong_khi_dung_than_yeu():
    yeu = {"ten": "Thê Tài", "vi_tri": [{"nguyet_lenh": "tử", "tong": "bình"}]}
    manh = {"ten": "Thê Tài", "vi_tri": [{"nguyet_lenh": "tướng", "tong": "bình"}]}
    for d, co in ((yeu, False), (manh, True)):
        ra: dict = {"muc": "thuan"}
        lhd.bo_sung_thuc_chien({"dung_than": d, "hao": [], "thoi_gian": {}}, ra, que=None, chu_de="kinh_doanh")
        assert ("mat_tich_cuc" in ra["thuc_chien_luu_y"]["dung_than"]) is co
        assert ra["thuc_chien_luu_y"]["dung_than"].get("nghia_doi_thuong")


def test_bai_doc_que_co_duong_trang_que():
    assert kd._trang_que({"quai_ban": {"so_king_wen": 60}}) == {"so": 60, "duong": "/kinh-dich/que/que-60-tiet"}
    assert kd._trang_que({"quai_ban": {}}) is None


def test_nha_cua_ban_cung_ban_voi_khoi_huyen_khong():
    """Nhà hướng 170° (toạ lệch chính Nhâm 5°) xây 2010: bài "Nhà của bạn" và route Huyền Không phải đọc CÙNG một bàn."""
    from app.luangiai import phongthuy_doi_song as ds
    b = ds._trach_ban({"nam_xay": 2010}, 170.0, "Nam")
    r = TestClient(app).post("/v1/phongthuy/huyen-khong", json={"huong_do": 170, "nam_xay": 2010}).json()
    assert b["phep"] == r["phep"] == "the_quai"
    assert {c["cung"]: (c["son"], c["huong"]) for c in b["cung"]} == {c["cung"]: (c["son"], c["huong"]) for c in r["cung"]}
    assert ds._trach_ban({"nam_xay": 2010}, 172.5, "Nam")["phep"] == "ha_quai"       # lệch ≤ 3°: hạ quái như cũ


# ----------------------------------------------------------------------------- MASTER-1b: luật chấm mức Lục Hào theo sách
def _nguon_tsbd() -> str:
    import json
    import pathlib
    d = json.loads((pathlib.Path(__file__).parent.parent / "fixtures" / "nguon" / "tang_san_boc_dich.json").read_text(encoding="utf-8"))
    return next(t["van"] for t in d["thien"] if t["ten"].startswith("元神忌神衰旺章"))


def test_luat_luc_hao_co_nguyen_van_trong_kho_nguon():
    van = _nguon_tsbd()
    for cau in ("元神休囚動化退神", "元神休囚又逢自空月破", "動而休囚又被傷克", "元神旺相", "忌神與元神同動",
                "用神無根謂之元神有力亦難生", "忌神衰動化退神"):
        assert cau in van, cau


def test_vo_luc_chi_khi_hao_dang_yeu():
    from app.calc import luc_hao as lh
    yeu = {"nguyet_lenh": "tù", "tong": "bình"}
    assert lh.vo_luc({**yeu, "hoa": {"loai": "thoái thần"}}) == "hoa_thoai"
    assert lh.vo_luc({**yeu, "tuan_khong": True}) == "khong_pha"
    assert lh.vo_luc({**yeu, "nhat_than": "nhật khắc"}) == "bi_khac"
    assert lh.vo_luc(yeu) is None
    # hào vượng tướng mà hoá lùi vẫn có lực («元神旺相…者一也») — đúng quẻ thử của đợt soát (Mão tướng, hoá thoái)
    assert lh.vo_luc({"nguyet_lenh": "tướng", "tong": "bình", "hoa": {"loai": "thoái thần"}, "nhat_than": "nhật khắc"}) is None
    assert lh.vo_luc({}) is None


def _pt_lh(dung: dict, hao: list[dict], ng: list[int], ky: list[int]) -> dict:
    return {"dung_than": {"ten": "Thê Tài", "vi_tri": [dung], "nguyen_than": {"ten": "Tử Tôn", "vi_tri": ng, "dong": ng},
                          "ky_than": {"ten": "Huynh Đệ", "vi_tri": ky, "dong": ky}}, "hao": hao}


def test_muc_luc_hao_nguyen_than_vo_luc_khong_cong():
    dung = {"vi_tri": 1, "dia_chi": "Tỵ", "ngu_hanh": "Hỏa", "nguyet_lenh": "tù", "tong": "bình", "nhat_than": "bình"}
    manh = {"vi_tri": 2, "nguyet_lenh": "tướng", "tong": "bình", "dong": True}
    yeu = {"vi_tri": 2, "nguyet_lenh": "tù", "tong": "bình", "dong": True, "hoa": {"loai": "thoái thần"}}
    assert kd.muc_luc_hao(_pt_lh(dung, [dung, manh], [2], []))[0] == "thuan"
    muc, ly = kd.muc_luc_hao(_pt_lh(dung, [dung, yeu], [2], []))
    assert muc == "can_bang" and any("đang yếu" in x for x in ly)


def test_muc_luc_hao_cung_dong_khong_tru_va_ky_than_yeu_khong_tru():
    dung = {"vi_tri": 1, "dia_chi": "Tỵ", "ngu_hanh": "Hỏa", "nguyet_lenh": "tù", "tong": "bình", "nhat_than": "bình"}
    ng = {"vi_tri": 2, "nguyet_lenh": "tướng", "tong": "bình", "dong": True}
    ky = {"vi_tri": 6, "nguyet_lenh": "vượng", "tong": "vượng", "dong": True}
    ky_yeu = {"vi_tri": 6, "nguyet_lenh": "tử", "tong": "suy", "dong": True, "tuan_khong": True}
    assert kd.muc_luc_hao(_pt_lh(dung, [dung, ng, ky], [2], [6]))[0] == "thuan"          # cùng động: không trừ, vẫn cộng
    assert kd.muc_luc_hao(_pt_lh(dung, [dung, ky], [], [6]))[0] == "can_chu_dong"         # chỉ hào cản có lực động
    assert kd.muc_luc_hao(_pt_lh(dung, [dung, ky_yeu], [], [6]))[0] == "can_bang"         # hào cản yếu lại trống: không trừ


def test_muc_luc_hao_dung_than_vo_can_khong_nhan_tiep_suc():
    dung = {"vi_tri": 1, "dia_chi": "Tỵ", "ngu_hanh": "Hỏa", "nguyet_lenh": "tử", "tong": "suy", "nhat_than": "nhật khắc"}
    ng = {"vi_tri": 2, "nguyet_lenh": "tướng", "tong": "bình", "dong": True}
    assert kd.muc_luc_hao(_pt_lh(dung, [dung, ng], [2], []))[0] == "can_chu_dong"


# ----------------------------------------------------------------------------- MASTER-1c: sinh · vượng · mộ · tuyệt, hoá tuyệt / mộ / phá
def test_bang_sinh_vuong_mo_tuyet_khop_sach():
    import json
    import pathlib
    from app.calc import luc_hao as lh
    d = json.loads((pathlib.Path(__file__).parent.parent / "fixtures" / "nguon" / "tang_san_boc_dich.json").read_text(encoding="utf-8"))
    van = next(t["van"] for t in d["thien"] if t["ten"].startswith("生旺墓絕章"))
    han = {"Tý": "子", "Sửu": "丑", "Dần": "寅", "Mão": "卯", "Thìn": "辰", "Tỵ": "巳", "Ngọ": "午", "Mùi": "未", "Thân": "申",
           "Dậu": "酉", "Tuất": "戌", "Hợi": "亥"}
    for hanh, dau in (("Kim", "金"), ("Mộc", "木"), ("Thủy", "土水"), ("Thổ", "土水")):
        cau = f"{dau}長生在{han[lh._SINH[hanh]]}旺在{han[lh._VUONG[hanh]]}墓在{han[lh._MO[hanh]]}絕在{han[lh._TUYET[hanh]]}"
        assert cau in van, cau
    assert "旺相者沖之不散有气者沖之不散" in van or any("旺相者沖之不散有气者沖之不散" in t["van"] for t in d["thien"])   # vì sao không làm «沖散»
    assert lh.ngoi("Mộc", "Hợi") == "truong_sinh" and lh.ngoi("Mộc", "Thân") == "tuyet" and lh.ngoi("Mộc", "Dần") is None


def test_vo_luc_tuyet_hoa_tuyet_hoa_pha_va_duoc_ngay_cuu():
    from app.calc import luc_hao as lh
    yeu = {"nguyet_lenh": "tù", "tong": "bình"}
    assert lh.vo_luc({**yeu, "ngoi_nhat": "tuyet"}) == "tuyet"
    assert lh.vo_luc({**yeu, "hoa": {"loai": "hoá tiết", "ngoi": "tuyet"}}) == "hoa_tuyet"
    assert lh.vo_luc({**yeu, "hoa": {"loai": "hoá tiết", "ngoi": "mo"}}) == "hoa_mo"
    assert lh.vo_luc({**yeu, "hoa": {"loai": "hoá tiết", "hoa_pha": True}}) == "hoa_pha"
    # yếu theo tháng nhưng ngày cho trường sinh / đế vượng, hoặc hoá hồi đầu sinh / hoá tiến → có lực, kể cả đang trống
    assert lh.vo_luc({**yeu, "ngoi_nhat": "de_vuong"}) is None
    # «休囚又逢自空月破»: hào hưu / tù đang trống hoặc bị tháng phá là vô lực, kể cả khi ngày cho đế vượng hay hoá tiến
    assert lh.vo_luc({**yeu, "ngoi_nhat": "de_vuong", "tuan_khong": True}) == "khong_pha"
    assert lh.vo_luc({**yeu, "nguyet_pha": True, "hoa": {"loai": "tiến thần"}}) == "khong_pha"
    assert lh.vo_luc({**yeu, "hoa": {"loai": "hồi đầu sinh"}, "nhat_than": "nhật khắc"}) is None
    assert lh.vo_luc({**yeu, "hoa": {"loai": "tiến thần", "hoa_pha": True}}) is None


def test_phan_tich_gan_ngoi_ngay_va_hoa():
    import datetime as dt
    from app.calc import kinhdich, luc_hao as lh, vuong_suy as vs
    t = dt.datetime(2026, 12, 24, 13, 23)                       # ngày Nhâm Thân, tháng Tý
    pt = lh.phan_tich(kinhdich.khoi_que([7, 9, 8, 6, 7, 8]), vs.thoi_gian(t), "Thê Tài", t)
    h = {x["vi_tri"]: x for x in pt["hao"]}
    assert h[2]["dia_chi"] == "Mão" and h[2]["ngoi_nhat"] == "tuyet"          # Mộc tuyệt tại Thân
    assert h[6]["dia_chi"] == "Tý" and h[6]["ngoi_nhat"] == "truong_sinh"     # Thuỷ trường sinh tại Thân
    assert lh.vo_luc(h[2]) is None                                            # Mão đang "tướng" theo tháng → vẫn có lực


# ----------------------------------------------------------------------------- MASTER-1c
def test_sao_thang_chin_cung_cung_luat_voi_ba_thang_phia_cua():
    """Sao tháng từng cung của route Huyền Không = đúng `hk.luu_nguyet` + luật mức của chương "Năm nay" (một bộ tính)."""
    import datetime as dt
    from app.calc import huyen_khong as hk
    from app.luangiai import phongthuy_doi_song as pds
    ngay = dt.date(2026, 12, 24)
    ra = pds.sao_thang_cac_cung(ngay)
    assert len(ra) == 3 and ra[0]["chi_thang"] == hk.luu_nguyet_tai(ngay)["chi_thang"]
    for th in ra:
        lm = hk.luu_nguyet(th["nam"], th["thang"])
        assert set(th["cung"]) == set(lm["cung"]) and len(th["cung"]) == 9
        for q, o in th["cung"].items():
            # EN-AUDIT: phía giữ yên của năm chứa tháng ấy không bao giờ được gọi "thuận" (như hộp tháng phía cửa)
            yen = {pds._CUNG_QUAI.get(x["phuong"]) for x in pds.tdg_luan.han_nam_luan(th["nam"])["huong_tranh"]}
            assert o["sao"] == lm["cung"][q] and o["y"]
            assert o["muc"] == ("can_chu_dong" if q in yen else pds._muc_thang(o["sao"]))
    # tháng Sửu (12) rồi sang tháng Dần của NĂM SAU (năm theo Lập xuân)
    assert [(x["nam"], x["thang"]) for x in ra] == [(2026, 11), (2026, 12), (2027, 1)]
    bc = pds.luan_giai({"nam": 1990, "gioi_tinh": "nam"}, {"huong": "Nam", "nam_xay": 2008}, None, ngay)
    c4 = next(c for c in bc["chuong"] if c["ma"] == "nam_nay")
    q_cua = pds._CUNG_QUAI["Nam"]
    assert [x["muc"] for x in c4["ba_thang"]] == [th["cung"][q_cua]["muc"] for th in ra]


def test_gan_lap_xuan_neu_phia_giu_yen_cua_nam_toi():
    import datetime as dt
    from app.luangiai import phongthuy_doi_song as pds
    from app.luangiai import tuoi_dan_gian as tdg
    nha = {"huong": "Nam", "nam_xay": 2008}
    gan = next(c for c in pds.luan_giai({"nam": 1990, "gioi_tinh": "nam"}, nha, None, dt.date(2026, 12, 24))["chuong"] if c["ma"] == "nam_nay")
    assert gan["nam_toi"]["nam"] == 2027 and gan["nam_toi"]["tu_ngay"].startswith("2027-02-0")
    assert {x["phuong"] for x in gan["nam_toi"]["han_nam"]} == {x["phuong"] for x in tdg.han_nam_luan(2027)["huong_tranh"]}
    assert any("Lập xuân" in h["tieu_de"] for h in gan["hop"])
    xa = next(c for c in pds.luan_giai({"nam": 1990, "gioi_tinh": "nam"}, nha, None, dt.date(2026, 6, 1))["chuong"] if c["ma"] == "nam_nay")
    assert "nam_toi" not in xa and not any("Lập xuân" in h["tieu_de"] for h in xa["hop"])


def test_la_cua_ngay_co_linh_vuc_va_tre_khong_nhan_tien_tinh_cam():
    from fastapi.testclient import TestClient
    from app.main import app
    c = TestClient(app)
    lon = c.post("/v1/tarot/la-ngay", json={"ngay_sinh": "1990-05-12", "ngay": "2026-12-24"}).json()
    ma = [x["ma"] for x in lon["la"]["linh_vuc"]]
    assert len(ma) >= 3 and all(x["loi"] for x in lon["la"]["linh_vuc"])
    nho = c.post("/v1/tarot/la-ngay", json={"ngay_sinh": "2015-05-12", "ngay": "2026-12-24"}).json()
    assert not {"tinh_cam", "tien_bac", "cong_viec"} & {x["ma"] for x in nho["la"]["linh_vuc"]}
    # quét 60 ngày × hai hồ sơ trẻ: không còn lời người lớn ở phần lĩnh vực (lỗi người soát #559 bắt được)
    import datetime as dt, re
    from app.luangiai import tarot as tr
    xau = re.compile(r"mất việc|công tác|chỗ làm|lái xe|lương|sếp|đồng nghiệp|khách hàng|hôn nhân|vợ|chồng", re.I)
    for ns in (dt.date(2015, 5, 12), dt.date(2012, 3, 1)):
        for i in range(60):
            la = tr.la_ngay(dt.date(2026, 12, 1) + dt.timedelta(days=i), ns)["la"]
            for x in la["linh_vuc"]:
                assert not xau.search(x["loi"]), (ns, i, x)

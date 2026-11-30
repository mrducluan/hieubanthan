"""LK-2 — phân số và phân kim theo La Kinh Thấu Giải (1823), thay bản PR #401.

Phép tra (CALC `calc/la_kinh_phan_kim.py`) dùng lại `huyen_khong.son_tu_do` — một bộ tính cho sơn và lệch tâm.
Golden = ví dụ của CHÍNH sách: «亥山一宮有乙亥丁亥己亥辛亥癸亥» và «亥山兼壬二分乃辛亥分金二八» (kho nguồn
`fixtures/nguon/la_kinh_thau_giai.json`). Lời đọc (RULES `luangiai/la_kinh_phan_kim.py`) không gắn sách phái Tam Hợp với
ngưỡng thế quái Huyền Không, không doạ ("tránh" chỉ là lời sách khi đặt huyệt / dựng mới), và chỉ chốt một ô phân kim khi
sai số đo đủ nhỏ.
"""
from __future__ import annotations

import json
import re
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from app.calc import huyen_khong as hk
from app.calc import la_kinh_phan_kim as pk
from app.kb import sach_ghi
from app.luangiai import la_kinh_phan_kim as lk
from app.main import app

client = TestClient(app)
NGUON = json.loads((Path(__file__).resolve().parents[1] / "fixtures" / "nguon" / "la_kinh_thau_giai.json").read_text("utf-8"))
VAN = "".join(m["van"] for m in NGUON["sach"]["LA_KINH_THAU_GIAI_1823"]["noi_dung"])
HOI = 330.0          # tâm sơn Hợi


def test_vi_du_cua_sach_son_hoi():
    # «亥山一宮有乙亥丁亥己亥辛亥癸亥» — năm phân kim của sơn Hợi theo thứ tự chiều kim đồng hồ.
    nam = [pk.tra(HOI - 6 + 3 * o) for o in range(5)]
    assert "".join(x["can_han"] + x["chi_han"] for x in nam) == "乙亥丁亥己亥辛亥癸亥"
    assert "乙亥丁亥己亥辛亥癸亥" in VAN
    # «亥山兼壬二分乃辛亥分金二八»: kiêm về phía Nhâm (chiều kim đồng hồ) 2 phần = 3°.
    assert pk.tra(HOI + 3.0)["can"] == "Tân" and "亥山兼壬二分乃辛亥分金二八" in VAN
    # Kiêm về phía Càn 2 phần → Đinh Hợi («內盤丁亥分金為二八»).
    assert pk.tra(HOI - 3.0)["can"] == "Đinh" and "內盤丁亥分金為二八" in VAN


def test_mot_bo_tinh_voi_huyen_khong():
    for do in (0.0, 7.4, 7.6, 123.4, 200.0, 359.9, 352.6):
        a, b = pk.tra(do), hk.son_tu_do(do)
        assert a["son"] == b["son"] and a["lech"] == b["lech"]


def test_song_son_va_120_o():
    # Song sơn (Nhâm–Tý, Quý–Sửu, …, Càn–Hợi) cùng một bộ năm can của địa chi — «重一六十甲子».
    assert pk.tra(345.0)["chi"] == pk.tra(0.0)["chi"] == "Tý"
    assert pk.tra(315.0)["chi"] == "Hợi"
    vong = pk.vong_120()
    assert len(vong) == 120 and len({(x["son"], x["o"]) for x in vong}) == 120
    assert sum(x["cat"] for x in vong) == 48 and "共四十八分為吉穴" in VAN
    assert len({x["can"] + x["chi"] for x in vong}) == 60          # 60 Giáp Tý, mỗi trụ dùng hai lần
    # «獨取丙丁為旺庚辛為相…避甲乙為孤壬癸為虛戊己為煞曜»
    for x in vong:
        assert x["cat"] == (x["can"] in ("Bính", "Đinh", "Canh", "Tân"))


def test_cac_o_trong_sai_so_chinh_xac():
    # Ô phân kim là [1,5 + 3k, 4,5 + 3k) độ. Ngay giữa một ô, sai số ±1° chỉ chạm một ô; ±3° chạm ba ô.
    giua = HOI + 3.0
    assert len(pk.cac_o(giua, 1.0)) == 1
    assert len(pk.cac_o(giua, 3.0)) == 3
    # Vắt qua ranh hai sơn (Nhâm | Tý ở 352,5°) và qua mốc 0° vẫn đúng.
    assert {x["son"] for x in pk.cac_o(352.6, 2.0)} == {"Nhâm", "Tý"}
    assert [x["can"] for x in pk.cac_o(0.0, 2.0)] == ["Bính", "Mậu", "Canh"]


def test_loi_doc_chac_va_chua_chac():
    chac = lk.doc(do_huong=(HOI + 3.0 + 180) % 360, sai_so=1.0)
    assert chac["chac"] is True and chac["o"]["can"] == "Tân" and chac["o"]["cat"] is True
    rong = lk.doc(do_huong=(HOI + 3.0 + 180) % 360, sai_so=5.0)
    assert rong["chac"] is False and len(rong["cac_o"]) >= 3
    assert "o" not in rong                        # chưa đủ chính xác thì không chốt một ô


def test_loi_doc_khong_gan_the_quai_va_khong_doa():
    for do in (0.0, 13.5, 100.0, 222.2, 333.3):
        for ss in (1.0, 5.0):
            r = lk.doc(do_huong=do, sai_so=ss)
            chu = json.dumps(r, ensure_ascii=False)
            for cam in (r"thế quái", r"thẩm thị", r"\bhung\b", r"đại kỵ", r"\bxui\b", r"\bphạm\b"):
                assert not re.search(cam, chu, re.I), (cam, do, ss)
    giai = lk.doc(do_huong=0.0, sai_so=1.0)["giai_thich"]
    assert "1,5°" in giai["phan_so"] and "Tam Hợp" in giai["phai"]


def test_cau_sach_qua_bo_kiem_sx_c():
    for m in lk.cac_muc_sach():
        assert sach_ghi.kiem_muc(m) == [], m


def test_route_va_ban_tieng_anh():
    r = client.get("/v1/phongthuy/la-kinh-phan-kim", params={"do_huong": 150.0, "sai_so_do": 1.0})
    assert r.status_code == 200 and r.json()["chac"] is True
    en = client.get("/v1/phongthuy/la-kinh-phan-kim", params={"do_huong": 150.0, "sai_so_do": 1.0},
                    headers={"x-ngon-ngu": "en"}).json()
    def chu_hien(x, khoa=""):
        if isinstance(x, dict):
            return [s for k, v in x.items() if k not in ("son", "can", "chi") for s in chu_hien(v, k)]
        if isinstance(x, list):
            return [s for v in x for s in chu_hien(v, khoa)]
        return [x] if isinstance(x, str) else []
    for s in chu_hien(en):
        assert not re.search(r"[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]", s.lower()), s
    assert client.get("/v1/phongthuy/la-kinh-phan-kim", params={"do_huong": 400}).status_code == 422


@pytest.mark.parametrize("ss", [0.0, 20.0])
def test_sai_so_ngoai_khoang(ss):
    assert client.get("/v1/phongthuy/la-kinh-phan-kim", params={"do_huong": 10, "sai_so_do": ss}).status_code == 422

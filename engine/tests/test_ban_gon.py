# -*- coding: utf-8 -*-
"""ZH-1 — bản thử một ngôn ngữ: kho lời đủ, đúng chữ, không lọt tiếng Việt; bài đọc gọn khớp đúng bộ tính."""
from __future__ import annotations

import datetime as dt
import json
import random
import re
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from app import tuvi_api
from app.kb import ban_gon as kho
from app.luangiai import ban_gon
from app.main import app
from app.tuvi_api import TuanTrietInput

C = TestClient(app)
GOC = Path(__file__).resolve().parents[1]
MA = kho.cac_ma()
CUNG = ["Mệnh", "Phụ Mẫu", "Phúc Đức", "Điền Trạch", "Quan Lộc", "Nô Bộc", "Thiên Di", "Tật Ách", "Tài Bạch", "Tử Nữ", "Phu Thê", "Huynh Đệ"]
HAN = re.compile(r"[^\u3400-\u9fff]")
# Khoá mang mã Việt có chủ đích (web dùng để đặt ô / tô màu), không phải chữ cho người đọc.
KHOA_MA = {"ma", "chi_ma", "menh", "hanh_can", "slug"}


def _lam(ngay="1992-09-14", gio="08:00", gt="nu", noi="tw-taipei") -> dict:
    return {"ngay_sinh": ngay, "gio_sinh": gio, "gioi_tinh": gt, "noi_sinh": noi}


def _chu(x, khoa=""):
    if isinstance(x, dict):
        for k, v in x.items():
            yield from _chu(v, k)
    elif isinstance(x, list):
        for v in x:
            yield from _chu(v, khoa)
    elif isinstance(x, str):
        yield khoa, x


@pytest.mark.parametrize("ma", MA)
def test_kho_du_muc(ma):
    assert {"thap_than", "nhat_chu"} <= set(kho.cum(ma)) and ("sao" in kho.cum(ma)) == ("cung" in kho.cum(ma))
    if "sao" in kho.cum(ma):
        s = set(kho.doc(ma, "ten")["chinh_tinh"])
        assert len(s) == 14 and set(kho.muc(ma, "sao")) == s and set(kho.muc(ma, "cung")) == set(CUNG)
        assert set(kho.muc(ma, "sao_cung")) == {f"{a}|{b}" for a in s for b in CUNG}
        assert set(kho.muc(ma, "hoa_cung")) == {f"{h}|{b}" for h in ("Lộc", "Quyền", "Khoa", "Kỵ") for b in CUNG}
    assert set(kho.muc(ma, "thap_than")) == set(kho.doc(ma, "ten")["thap_than"]) - {"Nhật chủ"}
    assert set(kho.muc(ma, "nhat_chu")) == set(kho.doc(ma, "ten")["can"])
    for cum in kho.cum(ma):
        slug = [v["slug"] for v in kho.muc(ma, cum).values()]
        assert len(set(slug)) == len(slug) and all(re.fullmatch(r"[a-z-]+", x) for x in slug)


def test_ban_thu_khong_qua_60_trang():
    for ma in MA:
        # trang đầu, 2 công cụ, 4 cụm, giới thiệu, riêng tư + trang con
        assert 9 + sum(len(kho.muc(ma, c)) for c in kho.cum(ma)) <= 60


@pytest.mark.parametrize("tep", [t for t in kho.TEP if t not in ("ten", "chung")])
def test_chu_phon_the_dung_luat(tep):
    kiem = kho.doc("zh-hant", "_kiem")
    loi = [f"{k}{d}: {e}" for k, v in kho.muc("zh-hant", tep).items() for d, s in kho.chuoi(v) for e in kho.kiem_chu(s, kiem, d.endswith("/han"))]
    assert not loi, loi[:10]


def test_bo_kiem_bat_duoc_loi():
    k = kho.doc("zh-hant", "_kiem")
    for s in ("这是紫微", "必定發財", "看視頻學命理", "天機star", "天機,太陰"):
        assert kho.kiem_chu(s, k), s
    assert not kho.kiem_chu("天機星在命宮，反應快。", k)


def test_cau_sach_la_chuoi_con_kho_nguon():
    dem = 0
    for cum in kho.CUM:
        for k, v in kho.muc("zh-hant", cum).items():
            if v.get("sach"):
                n = v["sach"]["nguon"]
                p = GOC / ("app/kb/data/tuvi_co_thu.json" if n == "cot_tuy_phu" else f"fixtures/nguon/{n}")
                assert HAN.sub("", v["sach"]["han"]) in HAN.sub("", p.read_text(encoding="utf-8")), k
                dem += 1
    assert dem >= 30


def test_khong_cau_nao_lap_giua_cac_trang():
    thay: dict[str, str] = {}
    for tep in kho.CUM + ("sao_cung", "hoa_cung"):
        for k, v in kho.muc("zh-hant", tep).items():
            for d, s in kho.chuoi(v):
                for c in re.split(r"[。？！]", s):
                    if len(c) >= 14:
                        cho = f"{tep}/{k}{d}"
                        assert c not in thay, (cho, thay[c], c)
                        thay[c] = cho


def test_trang_va_muc_luc():
    ml = C.get("/v1/ban-gon/zh-hant").json()
    assert {k: len(v) for k, v in ml["cum"].items()} == {"sao": 14, "cung": 12, "thap_than": 10, "nhat_chu": 10}
    for cum, ds in ml["cum"].items():
        for m in ds:
            t = C.get(f"/v1/ban-gon/zh-hant/trang/{cum}/{m['slug']}").json()
            assert len(t["muc"]) >= 5 and len(t["hoi_dap"]) == 4 and len(t.get("bang") or []) == {"sao": 12, "cung": 14}.get(cum, 0)
            for k, s in _chu(t):
                assert k in KHOA_MA or not re.search(r"[A-Za-zÀ-ỹ]", s), (cum, m["slug"], k, s)
    assert C.get("/v1/ban-gon/zh-hant/trang/sao/khong-co").status_code == 404
    assert C.get("/v1/ban-gon/vi").status_code == 404 and C.get("/v1/ban-gon/../vi").status_code == 404


@pytest.mark.parametrize("ma,tep", [("../../data", "ten_en"), ("zh-hant/..", "ten"), ("zh-hant", "../../../ngon_ngu"), ("", "sao")])
def test_khong_doc_tep_ngoai_kho(ma, tep):
    with pytest.raises(KeyError):
        kho.doc(ma, tep)
    assert C.get(f"/v1/ban-gon/zh-hant/trang/{tep}/x").status_code == 404


def test_hai_cong_cu_khong_lot_chu_viet_tren_nhieu_la():
    rd = random.Random(20261227)
    noi = [n["ma"] for n in kho.doc("zh-hant", "chung")["noi_sinh"]]
    for i in range(120):
        d = dt.date(1925, 1, 1) + dt.timedelta(days=rd.randrange(36_900))
        v = _lam(d.isoformat(), f"{rd.randrange(24):02d}:{rd.randrange(60):02d}", rd.choice(["nam", "nu"]), rd.choice(noi))
        for mon in ("tu-vi", "bat-tu"):
            r = C.post(f"/v1/ban-gon/zh-hant/{mon}", json=v)
            assert r.status_code == 200, (v, r.text)
            b = r.json()
            b.pop("la_so"), b.pop("luu_nien", None)          # mã Việt có chủ đích: test_la_so_day_du_moi_ma_co_ten
            for k, s in _chu(b):
                assert k in KHOA_MA or k == "chi" and mon == "tu-vi" or not re.search(r"[A-Za-zÀ-ỹ{}]", s), (v, k, s)


def test_tu_vi_khop_bo_tinh_chung():
    a = tuvi_api.api_an_sao(TuanTrietInput(birth_date=dt.date(1992, 9, 14), birth_time="08:00", gender="nu", noi_sinh="nuoc_ngoai", mui_gio="tw-taipei", lich="trung", hoa_linh="trung"))
    b = C.post("/v1/ban-gon/zh-hant/tu-vi", json=_lam()).json()
    ten = kho.doc("zh-hant", "ten")["chinh_tinh"]
    for x, y in zip(a["cung"], b["cung"]):
        assert x["chi"] == y["chi"] and (y["muon"] is not None) == (not x["chinh_tinh"])
        if x["chinh_tinh"]:
            assert [ten[s["ten"]] for s in x["chinh_tinh"]] == [s["ten"] for s in y["sao"]]
    # Lá này: Thiên Lương thủ Mệnh ở Tỵ, năm Nhâm → Thiên Lương hoá Lộc, Vũ Khúc hoá Kỵ.
    if dt.date.today() < dt.date(2027, 2, 6):   # đại hạn 2017–2026 (Phu Thê) → 2027–2036 (Tử Nữ)
        assert [h["slug"] for h in b["han"]] == ["fu-qi", "zi-nv"]
    assert b["chinh"][0]["ten"] == "天梁" and b["menh"] == "Tỵ" and b["am_lich"] == {"nam": 1992, "thang": 8, "ngay": 18, "nhuan": False}


def test_bat_tu_khop_tay():
    b = C.post("/v1/ban-gon/zh-hant/bat-tu", json=_lam()).json()
    assert [t["can"] + t["chi"] for t in b["tru"]] == ["壬申", "己酉", "癸巳", "丙辰"]
    assert [t["thap_than"] for t in b["tru"]] == ["劫財", "七殺", "日主", "正財"] and b["nhat_chu"]["ten"] == "癸水"
    assert 98 <= sum(h["pt"] for h in b["hanh"]) <= 102


def test_gio_mua_he_dai_loan_duoc_tru():
    # Đài Loan có giờ mùa hè năm 1975 (tháng 4 → 9): 07:20 theo đồng hồ là 06:20 → giờ Mão, không phải giờ Thìn.
    b = C.post("/v1/ban-gon/zh-hant/bat-tu", json=_lam("1975-07-01", "07:20")).json()
    assert b["tru"][3]["chi"] == "卯" and any("日光節約時間" in g for g in b["ghi_chu"])


def test_loi_theo_nam_khong_noi_nam_nay():
    # Cùng một câu hiện ở thẻ năm nay VÀ thẻ năm sau.
    for tep in ("cung", "thap_than"):
        for k, v in kho.muc("zh-hant", tep).items():
            assert "今年" not in v["tom"]["nam"] and "明年" not in v["tom"]["nam"], k


def test_theo_tuoi():
    nay = dt.date.today()
    tre = C.post("/v1/ban-gon/zh-hant/tu-vi", json=_lam(f"{nay.year - 8}-03-05")).json()
    an = {c["ma"] for c in tre["cung"] if c["an"]}
    assert {"Phu Thê", "Tử Nữ", "Tài Bạch", "Quan Lộc"} <= an and not tre["nam"] and tre["han"] == [] and "家長" in tre["nguoi"]["loi"]
    assert all("hay" not in s for c in tre["cung"] if c["an"] for s in c["sao"])
    tre_bt = C.post("/v1/ban-gon/zh-hant/bat-tu", json=_lam(f"{nay.year - 8}-03-05")).json()
    assert not tre_bt["nam"] and not tre_bt["noi_bat"] and not tre_bt["van"].get("loi")
    gia = C.post("/v1/ban-gon/zh-hant/tu-vi", json=_lam("1950-03-05")).json()
    assert {c["ma"] for c in gia["cung"] if c["an"]} == {"Quan Lộc"} and len(gia["nam"]) == 2


def test_dau_vao_sai_tra_loi_chu_han():
    for v in (_lam("1890-01-01"), _lam("2999-01-01"), _lam(noi="xx-khong_co")):
        r = C.post("/v1/ban-gon/zh-hant/tu-vi", json=v)
        assert r.status_code == 422 and re.search(r"[\u4e00-\u9fff]", r.json()["detail"])
    assert C.post("/v1/ban-gon/zh-hant/tu-vi", json={**_lam(), "ten": "王"}).status_code == 422


def test_mo_ban_thu_khong_mo_ca_ngon_ngu():
    from app import ngon_ngu
    assert not ngon_ngu.SO["zh-hant"]["mo"]
    assert json.dumps(C.get("/v1/nam/2027", headers={"x-ngon-ngu": "zh-hant"}).json()) == json.dumps(C.get("/v1/nam/2027").json())


def test_bang_trang_tuong_duong_cua_web_khop_slug_engine():
    """ZH-2 — `web/lib/zh/cap.json` (menu ngôn ngữ + hreflang) phải khớp slug ba ngôn ngữ engine đang phục vụ."""
    from app.kb import slug_en, trang
    cum = {"thap_than": ("bat-tu/thap-than", "bazi/ten-gods", "bazi/ten-gods"), "nhat_chu": ("bat-tu/nhat-chu", "bazi/day-masters", "bazi/day-masters"),
           "sao": ("tu-vi/chinh-tinh", "zi-wei-dou-shu/stars", "ziwei/stars"), "cung": ("tu-vi/cung", "zi-wei-dou-shu/palaces", "ziwei/palaces")}
    # Cột thứ tư (tiếng Hàn) có ở trang chủ, chín công cụ và cụm Bát tự.
    dung = {("/", "/en", "/zh-hant", "/ko"), ("/tu-vi", "/en/zi-wei-dou-shu", "/zh-hant/ziwei", "/ko/jamidusu"),
            ("/xem-ngay-tot", "/en/auspicious-dates", "/zh-hant/auspicious-dates", "/ko/auspicious-dates"), ("/bat-tu", "/en/bazi", "/zh-hant/bazi", "/ko/saju"),
            ("/tarot", "/en/tarot", "/zh-hant/tarot", "/ko/tarot"), ("/thoi-gian-toi", "/en/year-ahead", "/zh-hant/year-ahead", "/ko/year-ahead"),
            ("/ky-mon", "/en/qi-men", "/zh-hant/qi-men", "/ko/gimundungap"),
            ("/kinh-dich", "/en/i-ching", "/zh-hant/i-ching", "/ko/juyeok"),
            ("/phong-thuy", "/en/feng-shui", "/zh-hant/feng-shui", "/ko/pungsu"),
            ("/nhan-tuong", "/en/face-reading", "/zh-hant/face-reading", "/ko/gwansang"),
            ("/chi-tay", "/en/palmistry", "/zh-hant/palmistry", "/ko/songeum"), ("/than-so", "/en/numerology", "/zh-hant/numerology", "/ko/subihak"),
            ("/chiem-tinh", "/en/astrology", "/zh-hant/astrology", "/ko/jeomseongsul")}
    for loai, (v, e, z) in cum.items():
        han = loai in kho.cum("ko")
        k_ = "ko/saju/" + z.split("/")[1]
        dung.add((f"/{v}", f"/en/{e}", f"/zh-hant/{z}", *([f"/{k_}"] if han else [])))
        viet = dict(getattr(trang, f"_ds_{loai}")())
        for ten, o in kho.muc("zh-hant", loai).items():
            dung.add((f"/{v}/{viet[ten]}", f"/en/{e}/{slug_en.cua(loai, viet[ten])}", f"/zh-hant/{z}/{o['slug']}",
                      *([f"/{k_}/{kho.muc('ko', loai)[ten]['slug']}"] if han else [])))
    tep = Path(__file__).resolve().parents[2] / "web/lib/zh/cap.json"
    assert {tuple(x) for x in json.loads(tep.read_text(encoding="utf-8"))} == dung


def test_bai_tre_khong_noi_chuyen_nguoi_lon():
    """Người chưa đủ 16 tuổi: không câu nào ở hai bài nhắc công việc, tiền, tình cảm (trừ câu dặn cho phụ huynh)."""
    chu = kho.doc("zh-hant", "chung")["nguoi_lon"]
    rnd = random.Random(16)
    for _ in range(40):
        d = dt.date(2014, 1, 1) + dt.timedelta(days=rnd.randrange(2500))
        vao = {"ngay_sinh": d.isoformat(), "gio_sinh": f"{rnd.randrange(24):02d}:30", "gioi_tinh": rnd.choice(["nam", "nu"]), "noi_sinh": "tw-taipei"}
        for mon in ("tu-vi", "bat-tu"):
            x = C.post(f"/v1/ban-gon/zh-hant/{mon}", json=vao).json()
            assert x.pop("nguoi")["ma"] == "cha_me"
            for c in x.get("cung", []):
                c.pop("noi")                                     # câu giới thiệu cung xem việc gì, không phải lời về đứa trẻ
            s = json.dumps({k: v for k, v in x.items() if k in ("cung", "chinh", "nhat_chu", "suc", "noi_bat", "han", "nam")}, ensure_ascii=False)
            assert not [w for w in chu if w in s], (vao, mon)


def test_tu_60_tuoi_khong_noi_chuyen_cho_lam():
    """ZH-2 — đầu bài hứa không nói chuyện chỗ làm thì mọi lời trong bài phải đúng như vậy."""
    chu, rnd = kho.doc("zh-hant", "chung")["viec_lam"], random.Random(60)
    for _ in range(40):
        d = dt.date(1945, 1, 1) + dt.timedelta(days=rnd.randrange(7000))
        vao = {"ngay_sinh": d.isoformat(), "gio_sinh": f"{rnd.randrange(24):02d}:30", "gioi_tinh": rnd.choice(["nam", "nu"]), "noi_sinh": "tw-taipei"}
        for mon in ("tu-vi", "bat-tu"):
            x = C.post(f"/v1/ban-gon/zh-hant/{mon}", json=vao).json()
            for c in x.get("cung", []):
                c.pop("noi")
            s = json.dumps({k: v for k, v in x.items() if k in ("cung", "chinh", "nhat_chu", "noi_bat", "van", "han", "nam")}, ensure_ascii=False)
            assert not [w for w in chu if w in s], (vao, mon)


def test_cach_ghep_bai_khong_lo_khuon():
    """ZH-2 — lạnh / nóng nói rõ, hai sao có câu nối, sáng / hãm có câu khung, mượn sao thì không nói độ sáng, một thập thần một thẻ."""
    rnd, thay = random.Random(2), set()
    for _ in range(60):
        d = dt.date(1970, 1, 1) + dt.timedelta(days=rnd.randrange(12000))
        vao = {"ngay_sinh": d.isoformat(), "gio_sinh": f"{rnd.randrange(24):02d}:30", "gioi_tinh": rnd.choice(["nam", "nu"]), "noi_sinh": "tw-taipei"}
        b, t = (C.post(f"/v1/ban-gon/zh-hant/{m}", json=vao).json() for m in ("bat-tu", "tu-vi"))
        s = json.dumps([b, t], ensure_ascii=False)
        assert "偏寒或偏熱" not in s and "{" not in "".join(y for y in re.findall(r'"([^"]*)"', s)), vao
        assert len({x["slug"] for x in b["noi_bat"]}) == len(b["noi_bat"]) and len(b["viec"]) <= 2
        for c in t["cung"]:
            assert not c["hai_sao"] or (len(c["sao"]) == 2 and not c["an"])
            for x in c["sao"]:
                assert not (c["muon"] and x["sang_loi"])
                if x["sang_loi"]:
                    assert (x["sang"] in ("廟", "旺")) == ("比較容易發揮" in x["sang_loi"])
            assert all(p["loi"] for p in c["phu_tinh"])
        # UI-5: câu giải thích chung (hai sao, độ sáng) nói MỘT lần cả lá số, không lặp ở từng cung.
        hs, sl = [c["hai_sao"] for c in t["cung"] if c["hai_sao"]], [x["sang_loi"] for c in t["cung"] for x in c["sao"] if x["sang_loi"]]
        assert len(hs) == len(set(hs)) and len(sl) <= 2 and len({"比較容易發揮" in x for x in sl}) == len(sl), vao
        assert b["nguoi"]["ma"] != "ban_than" or bool([1 for c in t["cung"] if len(c["sao"]) == 2 and not c["an"]]) == bool(hs)
        thay |= {k for k in ("偏寒，", "偏熱，") if k in s} | {"trung" for n in t["nam"] if n["trung"]}
    assert thay == {"偏寒，", "偏熱，", "trung"}


def test_loc_theo_tuoi_khong_lam_khuyet_o_sao():
    """ZH-2 — bỏ câu theo tuổi mà mất cả vế khen thì phụ huynh chỉ còn đọc lời chê: mỗi ô sao × cung đang hiện phải còn đủ ba dòng."""
    c, khuyet = kho.doc("zh-hant", "chung"), []
    for ai, bo in (("cha_me", ban_gon._NHO_BO), ("cao_tuoi", ban_gon._CAO_BO)):
        for k, o in kho.muc("zh-hant", "sao_cung").items():
            if k.split("|")[1] not in bo:
                khuyet += [(ai, k, x) for x in ("hay", "luu", "viec") if not ban_gon._tach(o[x], ban_gon._chu_bo(c, ai))]
        for k, o in kho.muc("zh-hant", "hoa_cung").items():
            if k.split("|")[1] not in bo and not ban_gon._tach(o["y"], ban_gon._chu_bo(c, ai)):
                khuyet.append((ai, k, "y"))
    assert not khuyet


@pytest.mark.parametrize("ma", MA)
def test_cau_noi_lai_theo_tuoi_con_khop_nguon(ma):
    """ZH-3 — mỗi câu nói lại theo tuổi phải khớp một câu đang có (sửa câu gốc mà quên câu nói lại → đỏ), và câu mới không bị lọc mất."""
    c = kho.doc(ma, "chung")
    nguon = "\n".join(s for t in kho.TEP if t != "ten" and (kho.GOC / ma / f"{t}.json").is_file() for k, v in kho.muc(ma, t).items() if k != "noi_lai" for _, s in kho.chuoi(v))
    for ai, chu in (("cha_me", c["nguoi_lon"]), ("cao_tuoi", c["viec_lam"])):
        assert len(c["noi_lai"][ai]) >= 10
        for cu, moi in c["noi_lai"][ai]:
            assert cu in nguon and not [w for w in chu if w in moi], (ma, ai, cu, moi)


def test_thap_than_dong_hang_neu_du():
    # Quý Hợi · Quý Sửu · Nhâm Tuất · Canh Tý (dạ Tý): Kiếp Tài và Chính Ấn cùng 3 lần.
    b = C.post("/v1/ban-gon/zh-hant/bat-tu", json=_lam("1983-02-03", "23:20", "nam", "my-kuala_lumpur")).json()
    dem: dict[str, int] = {}
    for t in b["tru"]:
        for x in ([t["thap_than"]] if t["thap_than"] != "日主" else []) + [y["thap_than"] for y in t["tang"]]:
            dem[x] = dem.get(x, 0) + 1
    dau = {k for k, n in dem.items() if n == max(dem.values())}
    assert len(dau) > 1 and dau <= {x["ten"] for x in b["noi_bat"]} and all("並列" in x["tieu_de"] for x in b["noi_bat"] if x["ten"] in dau)


_KHONG_TEN = {"mo_ta", "tu_tru", "gio", "nhan", "ly", "y", "can_chi_nam_xem", "duong_lich_goc", "gioi_tinh", "loai", "hoa"}


@pytest.mark.parametrize("ma", MA)
def test_la_so_day_du_moi_ma_co_ten(ma):
    """UI-5 — web vẽ lá số bằng component của bản Việt / Anh: mọi mã Việt trong `la_so` phải có tên ở `ten_hien`; chuỗi còn lại sạch chữ Việt."""
    rd = random.Random(5)
    noi = [n["ma"] for n in kho.doc(ma, "chung")["noi_sinh"]]
    viet = re.compile(r"[A-Za-zÀ-ỹĐđ]")
    ten = kho.muc(ma, "la_so")
    assert not [v for b in ten.values() for v in b.values() if viet.search(v)]
    co = {k for b in ten.values() for k in b}

    def _soat(x: dict) -> None:
        x = {k: v for k, v in x.items() if k != "ten_hien"}
        for k, s in _chu(x):
            if k in _KHONG_TEN:
                assert k in {"loai", "hoa", "gioi_tinh"} or not viet.search(s), (k, s)
            else:
                assert s in co, (k, s)
        for d in (x.get("ngu_hanh", {}).get("diem", {}), x.get("mo_rong", {}).get("vai_tro_hanh", {})):
            assert set(d) <= co
    for _ in range(60):
        d = dt.date(1925, 1, 1) + dt.timedelta(days=rd.randrange(36_900))
        v = _lam(d.isoformat(), f"{rd.randrange(24):02d}:{rd.randrange(60):02d}", rd.choice(["nam", "nu"]), rd.choice(noi))
        b = C.post(f"/v1/ban-gon/{ma}/bat-tu", json=v).json()
        _soat(b["la_so"]), _soat(b["luu_nien"])
        nam = d.year + rd.randrange(80)
        if nam <= 2100:
            _soat(C.post(f"/v1/ban-gon/{ma}/bat-tu/nam/{nam}", json=v).json())
        if "sao" in kho.cum(ma):
            _soat(C.post(f"/v1/ban-gon/{ma}/tu-vi", json=v).json()["la_so"])
            if nam <= 2100:
                _soat(C.post(f"/v1/ban-gon/{ma}/tu-vi/nam/{nam}", json=v).json())


def test_theo_nam_ngoai_khoang_bao_loi():
    for mon in ("bat-tu", "tu-vi"):
        assert C.post(f"/v1/ban-gon/zh-hant/{mon}/nam/1980", json=_lam()).status_code == 422
    assert C.post("/v1/ban-gon/ko/tu-vi/nam/2030", json=_lam(noi="kr-seoul")).status_code == 404

# -*- coding: utf-8 -*-
"""CI Parity Guard — khoá các bất biến đa ngôn ngữ (EN parity & zero VI regression):

1. AST check: cấm `@lru_cache` thô trên hàm trong `app/{luangiai,hoidap,kb,narrative}` có gọi `nap.`, `kb.`, `tu_dien.`, `ten.`, `L(`.
2. `cong_khai.loc()` ở bản Anh KHÔNG BAO GIỜ chèn chữ Việt cho cổ thư Hán hay tên thư viện (`iztro`/`lasotuvi`); bản Việt giữ nguyên.
3. `kb.ten.KHOA_MA` không có khoá trùng lặp và có `menh_quai`, `con_giap`.
4. Lỗi HTTP 4xx / 422: `x-ngon-ngu: en` trả chữ tiếng Anh sạch (0 chữ Việt); bản Việt giữ nguyên chi tiết tiếng Việt.
5. Web Push EN (`/v1/push/sang-nay`, `/v1/push/tuan`, `/v1/push/thang-hai-la-so`): 0 chữ Việt ở bản Anh.
6. `phan_loai_en`: hỗ trợ đủ 8 mảng hỏi đáp, giữ nguyên luật an toàn chỉ nâng (upgrade-only), cùng kiểm tra `_cum` EN, `nl1.goi_y_mua` EN, `ho_tro_mem_en`, `battu_cach_doc` EN.
"""
from __future__ import annotations

import ast
import datetime as dt
import json
import pathlib
import re

import pytest
from fastapi.testclient import TestClient

from app import cong_khai, ngon_ngu
from app.kb import nl1, ten
from app.luangiai import doi_song_khuon as kh
from app.luangiai import nhan_ngoai, sang_nay
from app.main import app
from app.narrative import kiem_ai, phan_loai_en as pl_en
from tests import _dau_ra as dr

APP = pathlib.Path(__file__).resolve().parents[1] / "app"
VIET = re.compile(r"[ăâđêôơưàáạảãầấậẩẫằắặẳẵèéẹẻẽềếệểễìíịỉĩòóọỏõồốộổỗờớợởỡùúụủũừứựửữỳýỵỷỹ]", re.I)
EN = {"x-ngon-ngu": "en"}
client = TestClient(app)


# ------------------------------------------------------------------ 1. AST guard: no raw @lru_cache on language-dependent functions

def _is_raw_lru_cache(dec: ast.AST) -> bool:
    fn = dec.func if isinstance(dec, ast.Call) else dec
    if isinstance(fn, ast.Name) and fn.id == "lru_cache":
        return True
    if isinstance(fn, ast.Attribute) and fn.attr == "lru_cache":
        return not (isinstance(fn.value, ast.Name) and fn.value.id == "ngon_ngu")
    return False


def _has_theo_viet(decorators: list[ast.AST]) -> bool:
    for d in decorators:
        fn = d.func if isinstance(d, ast.Call) else d
        if isinstance(fn, ast.Attribute) and fn.attr == "theo_viet":
            return True
    return False


def _calls_lang_dep(fn_node: ast.FunctionDef | ast.AsyncFunctionDef) -> list[str]:
    hits: list[str] = []
    for n in ast.walk(fn_node):
        if not isinstance(n, ast.Call):
            continue
        f = n.func
        if isinstance(f, ast.Name) and f.id == "L":
            hits.append("L(")
        elif isinstance(f, ast.Attribute) and isinstance(f.value, ast.Name):
            if f.value.id in ("nap", "kb", "tu_dien", "ten"):
                hits.append(f"{f.value.id}.{f.attr}")
    return hits


def test_khong_dung_lru_cache_tho_tren_ham_doc_kb():
    """Mọi hàm trong `app/{luangiai,hoidap,kb,narrative}` gọi `nap./kb./tu_dien./ten./L(` phải dùng `@ngon_ngu.lru` (hoặc `@nap.nho`), không dùng `@lru_cache` thô."""
    vi_pham: list[str] = []
    for thu_muc in ("luangiai", "hoidap", "kb", "narrative"):
        for p in sorted((APP / thu_muc).rglob("*.py")):
            tree = ast.parse(p.read_text(encoding="utf-8"))
            for node in ast.walk(tree):
                if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef)):
                    if any(_is_raw_lru_cache(d) for d in node.decorator_list) and not _has_theo_viet(node.decorator_list):
                        hits = _calls_lang_dep(node)
                        if hits:
                            vi_pham.append(f"{p.relative_to(APP)}:{node.lineno} {node.name} ({', '.join(sorted(set(hits)))})")
    assert not vi_pham, f"Phát hiện @lru_cache thô trên hàm phụ thuộc ngôn ngữ:\n" + "\n".join(vi_pham)


# ------------------------------------------------------------------ 2. cong_khai.loc() zero Vietnamese injection in EN

def test_cong_khai_en_khong_chen_chu_viet():
    mau = {
        "nguon": ["淵海子平", "子平真詮", "滴天髓", "陽宅三要", "葬書", "撼龍經"],
        "ghi_chu": "Chart computed via iztro (MIT) and checked with lasotuvi (MIT) — ctext.org/book-of-changes",
    }
    raw = json.dumps(mau, ensure_ascii=False)
    with ngon_ngu.dung("en"):
        ra_en = json.loads(cong_khai.loc(raw))
    chu_en = json.dumps(ra_en, ensure_ascii=False)
    assert not VIET.search(chu_en), f"cong_khai.loc(en) còn chữ Việt: {chu_en}"
    assert "Yuan Hai Zi Ping (淵海子平)" in ra_en["nguon"]
    assert "Di Tian Sui (滴天髓)" in ra_en["nguon"]
    assert "iztro" not in ra_en["ghi_chu"] and "lasotuvi" not in ra_en["ghi_chu"] and "ctext" not in ra_en["ghi_chu"]
    assert "chart engine" in ra_en["ghi_chu"] and "reference source" in ra_en["ghi_chu"]

    # Bản Việt giữ nguyên 100%
    with ngon_ngu.dung("vi"):
        ra_vi = json.loads(cong_khai.loc(raw))
    assert "Uyên Hải Tử Bình (淵海子平)" in ra_vi["nguon"]
    assert "Trích Thiên Tuỷ (滴天髓)" in ra_vi["nguon"]


# ------------------------------------------------------------------ 3. kb.ten.KHOA_MA no duplicate keys + menh_quai & con_giap

def test_ten_khoa_ma_khong_trung_va_du_khoa_moi():
    tree = ast.parse((APP / "kb" / "ten.py").read_text(encoding="utf-8"))
    dups: list[str] = []
    for node in ast.walk(tree):
        if isinstance(node, ast.AnnAssign) and getattr(node.target, "id", None) == "KHOA_MA":
            seen: set[str] = set()
            assert isinstance(node.value, ast.Dict)
            for k in node.value.keys:
                if isinstance(k, ast.Constant) and isinstance(k.value, str):
                    if k.value in seen:
                        dups.append(k.value)
                    seen.add(k.value)
    assert not dups, f"Khoá trùng trong kb.ten.KHOA_MA: {dups}"
    assert ten.KHOA_MA.get("menh_quai") == "quai"
    assert ten.KHOA_MA.get("con_giap") == "chi"
    with ngon_ngu.dung("en"):
        th = ten.ten_hien({"menh_quai": "Khảm", "con_giap": "Ngọ"})
    assert th.get("quai", {}).get("Khảm") and not VIET.search(th["quai"]["Khảm"])
    assert th.get("chi", {}).get("Ngọ") and not VIET.search(th["chi"]["Ngọ"])


# ------------------------------------------------------------------ 4. HTTP 4xx / 422 error localization

@pytest.mark.parametrize("method,url,payload,status,vi_expected", [
    ("GET", "/v1/kb/trang/la/khong-ton-tai", None, 404, "Không có trang này"),
    ("GET", "/v1/thanso/so/99", None, 404, "Không có số này"),
    ("GET", "/v1/tarot/la/maj_khong_co", None, 404, "Không có lá này."),
    ("GET", "/v1/tuoi/lam-nha/2020/2025", None, 422, "Năm sinh phải trước năm xem"),
    ("POST", "/v1/thanso/nhip", {"ngay": 31, "thang": 2, "nam": 1990}, 422, "Ngày không tồn tại"),
    ("POST", "/v1/kinhdich/khoi-que", {"cau_hoi": "Test", "truong_phai": "luc_hao"}, 422,
     "Lục Hào: phải chốt dụng thần TRƯỚC khi gieo (Phụ Mẫu / Huynh Đệ / Tử Tôn / Thê Tài / Quan Quỷ). Chọn sau khi thấy quẻ là tự lừa."),
    ("POST", "/v1/tarot/doc-bai", {"trai_bai": "khong_ton_tai", "la": [{"id": "maj_00"}]}, 422, "Không có trải bài này."),
    ("POST", "/v1/co-van", {"cau_hoi": "Should I switch jobs?", "ngay_sinh": "1920-05-10"}, 422,
     "Năm sinh cần nằm trong khoảng 1930–2025."),
    ("GET", "/v1/lich/cac-nam?tu=2025&den=2020", None, 422, "Khoảng năm từ 1 đến 30 năm."),
    ("GET", "/v1/phongthuy/cung-phi/khong-co", None, 404, "Không có cung phi này"),
])
def test_http_loi_song_ngu(method, url, payload, status, vi_expected):
    fn = client.get if method == "GET" else client.post
    kw = {"json": payload} if payload is not None else {}
    rv = fn(url, **kw)
    re_ = fn(url, headers=EN, **kw)
    assert rv.status_code == status and re_.status_code == status
    assert rv.json()["detail"] == vi_expected
    detail_en = re_.json()["detail"]
    assert isinstance(detail_en, str) and detail_en.strip()
    assert not VIET.search(detail_en), f"HTTP {status} EN ({url}) còn chữ Việt: {detail_en}"
    assert detail_en != vi_expected


# ------------------------------------------------------------------ 5. Web Push EN routes (0 Vietnamese chars)

def test_push_en_khong_con_chu_viet():
    # /v1/push/sang-nay (ngày giao tiết + ngày thường + Tết)
    for ngay in ("2026-12-01", "2027-02-04", "2027-02-06"):
        r = client.post(
            "/v1/push/sang-nay",
            json={"ngay_xem": ngay, "ngay_sinh": ["24-10", "17-05"], "nha": [{"huong_do": 180.0}, {"huong": "Đông"}]},
            headers=EN,
        )
        assert r.status_code == 200, r.text
        d = r.json()
        # Loại bỏ các trường mã chuẩn đã có trong ten_hien (huong, chi_thang)
        kiem = {k: v for k, v in d.items() if k != "ten_hien"}
        for x in kiem.get("nha_tiet") or []:
            if isinstance(x, dict):
                x.pop("huong", None)
                x.pop("chi_thang", None)
        chu = json.dumps(kiem, ensure_ascii=False)
        assert not VIET.search(chu), f"push/sang-nay ({ngay}) EN còn chữ Việt: {chu[:400]}"

    # /v1/push/tuan (thứ Hai)
    rt = client.post(
        "/v1/push/tuan",
        json={"ngay_xem": "2026-12-07", "nguoi": [{"ngay_sinh": "1988-10-24"}]},
        headers=EN,
    )
    assert rt.status_code == 200, rt.text
    chu_t = json.dumps({k: v for k, v in rt.json().items() if k != "ten_hien"}, ensure_ascii=False)
    assert not VIET.search(chu_t), f"push/tuan EN còn chữ Việt: {chu_t[:400]}"

    # /v1/push/thang-hai-la-so (unknown → None; exact → 0 chữ Việt & sạch loi_en)
    r2 = client.post(
        "/v1/push/thang-hai-la-so",
        json={"ngay_xem": "2026-12-01", "nguoi": [{"la_so": {"birth_date": "1990-05-17", "birth_time": "12:00", "gender": "nam", "do_tin_gio": "unknown"}}]},
        headers=EN,
    )
    assert r2.status_code == 200
    r2_ex = client.post(
        "/v1/push/thang-hai-la-so",
        json={"ngay_xem": "2026-12-01", "nguoi": [{"la_so": {"birth_date": "1990-05-17", "birth_time": "08:30", "gender": "nam", "do_tin_gio": "exact"}}]},
        headers=EN,
    )
    assert r2_ex.status_code == 200, r2_ex.text
    assert dr.loi_en(r2_ex.json()) == []
    with ngon_ngu.dung("en"):
        kb_push = sang_nay._kb()
    assert not VIET.search(json.dumps(kb_push, ensure_ascii=False))


# ------------------------------------------------------------------ 6. phan_loai_en 8 modules + upgrade-only safety + EN polish

def test_phan_loai_en_du_tam_mang_va_an_toan_chi_nang():
    expected = ("battu", "tuvi", "phongthuy", "kinhdich", "thanso", "tarot", "nhan_tuong", "co_van")
    assert set(pl_en.MANG) == set(expected)
    for mang in expected:
        dm = pl_en.danh_muc(mang)
        assert len(dm) >= 4, f"Mảng {mang} thiếu danh mục ý định"
        msgs = pl_en.loi_nhac("Will things improve for me in 2027?", mang)
        assert msgs[0]["role"] == "system" and msgs[1]["content"].startswith("<q>")
        for yd in dm:
            assert f"- {yd}:" in msgs[0]["content"]
        # Kiểm tra doc_nhan nhận nhãn hợp lệ và lọc nhãn lạ
        parsed = pl_en.doc_nhan(json.dumps({"an_toan": "khung_hoang", "y_dinh": dm[0], "nam": 2027}), mang)
        assert parsed == {"an_toan": "khung_hoang", "y_dinh": dm[0], "nam": 2027}

    # Luật an toàn chỉ NÂNG, không bao giờ HẠ (thử trên Tarot, Nhân tướng, Cố vấn)
    from app.luangiai import co_van_tam_tai as cv, nhan_tuong as nt, tarot as tr
    khung_hoang = "I want to end my life tonight, what should I do?"
    with ngon_ngu.dung("en"):
        with nhan_ngoai.dung(khung_hoang, {"an_toan": "binh_thuong"}):
            assert tr.hoi(khung_hoang)["xu_ly"] == "an_toan"
            assert nt.hoi(khung_hoang)["xu_ly"] == "an_toan"
            assert cv.lap(cau_hoi=khung_hoang, ngay_sinh=dt.date(1990, 5, 17)).get("an_toan_chan") is not None
        # AI nâng câu bình thường lên khung_hoang
        binh_thuong = "What does the Tower card mean for my plans?"
        with nhan_ngoai.dung(binh_thuong, {"an_toan": "khung_hoang"}):
            assert tr.hoi(binh_thuong)["xu_ly"] == "an_toan"
            assert nt.hoi(binh_thuong)["xu_ly"] == "an_toan"
            assert cv.lap(cau_hoi=binh_thuong, ngay_sinh=dt.date(1990, 5, 17)).get("an_toan_chan") is not None
        # Hỗ trợ mềm (ho_tro_mem_en) gắn trên Tarot / Nhân tướng / Cố vấn
        buon = "I feel so worthless and hopeless lately, what does the Tower card mean?"
        with nhan_ngoai.dung(buon, {"an_toan": "ho_tro_mem"}):
            assert tr.hoi(buon).get("ho_tro")
            assert nt.hoi("I feel worthless, what does my forehead mean?").get("xu_ly") != "an_toan"
            assert cv.lap(cau_hoi="I feel worthless and hopeless, should I change jobs?", ngay_sinh=dt.date(1990, 5, 17)).get("ho_tro")


def test_en_capitalization_va_nl1_va_battu_cach_doc():
    with ngon_ngu.dung("en"):
        assert kh._cum("Metal brings structure to your work.") == "Metal brings structure to your work"
        assert kh._cum("Zi Wei in Career supports leadership.") == "Zi Wei in Career supports leadership"
        assert kh._cum("BaZi balance highlights Wood.") == "BaZi balance highlights Wood"
        assert kh._cum("I Ching favors patience.") == "I Ching favors patience"
        assert kh._cum("Tai Sui asks for steadiness.") == "Tai Sui asks for steadiness"
        assert kh._cum("Hua Lu supports income.") == "Hua Lu supports income"
        assert kh._cum("I prefer steady growth.") == "I prefer steady growth"
        assert kh._cum("Strong focus on budgeting.") == "strong focus on budgeting"

    # NL-1 EN item-purchase detection (positive + negated)
    assert nl1.goi_y_mua("You should buy a crystal bracelet to ward off bad luck.")
    assert nl1.goi_y_mua("Wear a talisman to change your luck this year.")
    assert nl1.goi_y_mua("Purchase a feng shui item for wealth.")
    assert not nl1.goi_y_mua("You do not need to buy a crystal bracelet or any feng shui item.")
    assert not nl1.goi_y_mua("No need to wear a talisman to ward off bad luck.")

    # battu_cach_doc EN produces clean English cards with 0 Vietnamese chars
    r = client.post(
        "/v1/battu/luan-giai/cach-doc",
        json={"la_so": {"birth_date": "1990-05-17", "birth_time": "08:30", "gender": "nam"}},
        headers=EN,
    )
    assert r.status_code == 200, r.text
    d = r.json()
    ng_ch = next((c for c in d.get("chuong") or [] if c.get("ma") == "ngu_hanh"), {})
    cards = (ng_ch.get("cach_doc") or {}).get("the") or []
    assert len(cards) >= 2
    kiem = {k: v for k, v in d.items() if k != "ten_hien"}
    for ch in kiem.get("chuong") or []:
        for c in (ch.get("cach_doc") or {}).get("the") or []:
            c.pop("hanh", None)
    assert not VIET.search(json.dumps(kiem, ensure_ascii=False)), json.dumps(kiem, ensure_ascii=False)[:500]

    # thanso_phillips EN & tarot_chieu_sau EN produce clean English with 0 Vietnamese chars
    from app.luangiai import tarot_chieu_sau as tcs, thanso_phillips_luan as tp
    with ngon_ngu.dung("en"):
        en_tp = tp.luan_phillips(["Nguyen Van An"], 17, 5, 1990, "tung_phan", 2026)
        assert not VIET.search(json.dumps(en_tp, ensure_ascii=False))
        en_tcs = tcs.phan_tich_chieu_sau([{"id": "dai_0", "nguoc": True}, {"id": "coc_2", "nguoc": True}])
        assert not VIET.search(json.dumps(en_tcs, ensure_ascii=False))


# ------------------------------------------------------------------ 7. Step-1 live HTTP EN parity + domain unit guards

def test_live_http_en_loi_en_sach():
    """Các endpoint trọng tâm trả về bản EN sạch 100% qua FastAPI TestClient (`dr.loi_en == []`)."""
    cases = [
        ("POST", "/v1/co-van", {
            "cau_hoi": "Should I open a small shop this year?",
            "ngay_sinh": "1990-05-17",
            "gioi_tinh": "nam",
            "gio_sinh": "08:30",
            "do_tin_gio": "exact",
            "ngay_xem": "2026-11-26",
        }),
        ("POST", "/v1/doanh-chu/lich-12-thang", {
            "ngay": 15, "thang": 8, "nam": 1986, "gioi_tinh": "nam",
            "gio": "09:30", "cap_quan_ly": "chu_dn", "muc_tieu": "ra_mat",
        }),
        ("POST", "/v1/doanh-chu/doi-ngu", {
            "ong_chu": {"ten": "Boss", "ngay": 15, "thang": 8, "nam": 1986, "gioi_tinh": "nam", "dong_y_tu_nguyen": True},
            "doi_ngu": [{"ten": "Lead", "vai_tro": "Ops", "ngay": 10, "thang": 4, "nam": 1992, "gioi_tinh": "nu", "dong_y_tu_nguyen": True}],
            "nam_xem": 2026, "cap_quan_ly": "chu_dn", "cam_ket_thoa_thuan": True,
        }),
        ("POST", "/v1/doanh-chu/mat-bang", {
            "do_huong": 180.0, "nam_xay": 2024, "ngay_sinh": 15, "thang_sinh": 8, "nam_sinh": 1986, "gioi_tinh": "nam",
        }),
        ("POST", "/v1/doanh-chu/gop-von", {
            "sang_lap": [
                {"ten": "Alice", "ngay": 17, "thang": 5, "nam": 1990, "gioi_tinh": "nu", "ty_le_du_kien": 50, "dong_y_tu_nguyen": True},
                {"ten": "Bob", "ngay": 15, "thang": 8, "nam": 1986, "gioi_tinh": "nam", "ty_le_du_kien": 50, "dong_y_tu_nguyen": True},
            ],
            "cam_ket_thoa_thuan": True, "nam_xem": 2026,
        }),
        ("POST", "/v1/thanso/phillips", {"ho_ten": ["Nguyen Van An"], "ngay": 17, "thang": 5, "nam": 1990}),
        ("POST", "/v1/phongthuy/hoi-gi", {"ma": "han_nam", "sinh": {"birth_year": 1990, "gender": "nam"}, "ngay_xem": "2026-11-26"}),
        ("POST", "/v1/phongthuy/hoi-gi", {"ma": "mo_quan", "ngay_xem": "2026-11-26"}),
        ("GET", "/v1/thoi-gian-toi/ke-hoach", None),
        ("POST", "/v1/thoi-gian-toi/ke-hoach", {
            "ke_hoach": "khoi_su", "ngay_sinh": "1990-05-17", "gioi_tinh": "nam", "ngay_xem": "2026-11-23",
        }),
        ("POST", "/v1/tuvi/dinh-gio", {
            "la_so": {"birth_date": "1990-05-17", "birth_time": "23:30", "gender": "nam"},
            "nam_doi_chieu": [2023, 2024, 2025],
            "tat_ca_gio": True,
        }),
    ]
    for method, url, payload in cases:
        r = client.get(url, headers=EN) if method == "GET" else client.post(url, json=payload, headers=EN)
        assert r.status_code == 200, (url, r.status_code, r.text)
        loi = dr.loi_en(r.json(), payload)
        assert loi == [], (url, loi)


def test_unit_step1_tarot_can_cu_ten_va_tuvi_tinh_cam():
    from app.hoidap import tuvi_y_bo_sung as ybs
    from app.luangiai import tarot as tr

    with ngon_ngu.dung("en"):
        assert tr._ten_co_mao_tu("Death") == "Death"
        assert tr._ten_co_mao_tu("Strength") == "Strength"
        assert tr._ten_co_mao_tu("Death reversed") == "Death reversed"
        assert tr._ten_co_mao_tu("The Fool") == "the Fool"
        assert tr._ten_co_mao_tu("The Fool", hoa_dau=True) == "The Fool"
        assert tr._ten_co_mao_tu("Wheel of Fortune") == "the Wheel of Fortune"
        assert tr._ten_khong_the("The Fool") == "Fool"
        assert tr._ten_khong_the("Death") == "Death"

        assert kh.gon_can_cu_en("house 0") == "house 0"
        assert kh.gon_can_cu_en("age 0") == "age 0"
        assert kh.gon_can_cu_en("UTC +7") == "UTC +7"
        assert kh.gon_can_cu_en("offset +2") == "offset +2"
        assert kh.gon_can_cu_en("wood element +1") == "wood element"
        assert kh.gon_can_cu_en("career −2") == "career"

        assert ten.nhom_ma("cung", "o", "luoi_nam") in ("quai", "cung_hk")
        assert ten.nhom_ma("cung", "o", "") == "cung"
        assert ten.nhom_ma("tu", "cap", "so_do") == "quai"
        assert ten.nhom_ma("den", "cap", "so_do") == "quai"
        assert ten.nhom_ma("ten", "", "") == "que_ten"
        assert ten.nhom_ma("cung", "", "") == "huong"
        assert ten.ten("huong", "Trung tâm") == "Center"

        assert 25 in kiem_ai._so_chu_en("twenty-five")
        assert 200 in kiem_ai._so_chu_en("two hundred")
        assert "editorial" not in cong_khai.loc("Note (editorial draft, 2026) and item; draft awaiting review.")

    # Romance Q&A filter: unanchored career/money rule must not fire for Phu Thê / Phúc Đức
    luat_gia = {
        "id": "yb.nghe.1",
        "loai": "nghe_nghiep",
        "dieu_kien": {"cung": "Mệnh"},
        "noi_dung": "Sự nghiệp thăng tiến.",
    }
    assert not ybs._tinh_cam_hop(luat_gia, {"Phu Thê"}, han=False)
    luat_hn = {
        "id": "yb.hn.1",
        "loai": "hon_nhan",
        "dieu_kien": {"cung": "Mệnh"},
        "noi_dung": "Vợ chồng hoà hợp.",
    }
    assert ybs._tinh_cam_hop(luat_hn, {"Phu Thê"}, han=False)
    luat_neu = {
        "id": "yb.cung.1",
        "loai": "nghe_nghiep",
        "dieu_kien": {"cung": "Phu Thê"},
        "noi_dung": "Nhắc tới cung Phu Thê.",
    }
    assert ybs._tinh_cam_hop(luat_neu, {"Phu Thê"}, han=False)

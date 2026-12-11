# -*- coding: utf-8 -*-
"""Kiểm định Pre-PR KB Quality Harness (`scripts/kiem_pr_kb.py`):
- Chứng minh RED (synthetic) trên toàn bộ 6 nhóm lỗi từ review PR #405, bao gồm fail-closed trên field mới tinh.
- Chứng minh GREEN (0 false positive) trên `origin/main` hiện tại cho cả 4 môn (Bát Tự, Tử Vi, Phong Thủy, Kinh Dịch) ở VI & EN."""
from __future__ import annotations

import datetime as dt
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
ENGINE = ROOT / "engine"
if str(ENGINE / "scripts") not in sys.path:
    sys.path.insert(0, str(ENGINE / "scripts"))

import kiem_pr_kb as kp  # noqa: E402
from app import ngon_ngu  # noqa: E402
from app.hoidap import kinhdich as hd_kd  # noqa: E402
from app.luangiai import battu_doi_song as btd, phongthuy_doi_song as ptd, tuvi_doi_song as tvd  # noqa: E402


def test_red_fail_closed_bat_lo_ma_noi_bo_ke_ca_field_moi():
    bc_loi = {
        "chuong": [{
            "ma": "su_nghiep",  # denylist kỹ thuật → hợp lệ
            "muc": "can_bang",
            "can_cu": ["Theo Tử Vi Đẩu Số Tân Biên (tr. 227) — Lá số ứng cách sat_pha_tham."],
        }],
        "truong_moi_tuong_lai": {"mo_ta_moi": "Cách cục tu_phu_vu_tuong chưa đổi tên."},
        "doc_que": {"goc_nhin": {"luc_hao": {"thuc_chien_luu_y": {"nguyen_tac": {
            "ten": "hoi_dau_khac",
            "dau_hieu": "Trùng dấu hiệu phuc_than_phi_than trên quẻ.",
        }}}}},
    }
    loi = kp.kiem_lo_ma_noi_bo(bc_loi)
    assert any("sat_pha_tham" in x for x in loi), loi
    assert any("tu_phu_vu_tuong" in x for x in loi), loi
    assert any("hoi_dau_khac" in x for x in loi), loi
    assert any("phuc_than_phi_than" in x for x in loi), loi


def test_red_bat_giong_phan_hung_moi_ke_ca_kinhdich_va_bd1b_nam_thuan():
    bc_loi = {
        "chuong": [{
            "ma": "nam_nay",
            "muc": "thuan",
            "can_cu": [
                "Theo Trích Thiên Tủy Bổ Chú (tr. 223–225) — Lưu niên chiến xung trụ gốc cần giữ nhịp chủ động, chuẩn bị sớm phương án dự phòng.",
            ],
        }],
        "doc_que": {"goc_nhin": {"luc_hao": {"thuc_chien_luu_y": {"nguyen_tac": {
            "ung_ky": "Ứng hung mạnh vào tháng/ngày hào biến đang vượng lệnh.",
        }}}}},
    }
    loi = kp.kiem_giong_phan_hung_va_bd1b(bc_loi)
    assert any("ứng hung" in x.lower() for x in loi), loi
    assert any("BD-1b" in x for x in loi), loi


def test_red_bat_ast_except_pass_va_lru_cache_va_en_cung(tmp_path: Path):
    kb_dir = tmp_path / "app" / "kb"
    lg_dir = tmp_path / "app" / "luangiai"
    kb_dir.mkdir(parents=True)
    lg_dir.mkdir(parents=True)

    f_kb = kb_dir / "mau_kb.py"
    f_kb.write_text(
        "from functools import lru_cache\nfrom pathlib import Path\n"
        "@lru_cache(maxsize=1)\ndef tai(): return Path('x').read_text()\n",
        encoding="utf-8",
    )
    loi_kb, _ = kp.kiem_ast_py(f_kb)
    assert any("lru_cache" in x for x in loi_kb)
    assert any("read_text" in x for x in loi_kb)

    f_lg = lg_dir / "mau_lg.py"
    f_lg.write_text(
        "def f():\n"
        "    try:\n        return 1\n    except Exception:\n        pass\n"
        "    msg = 'Annual branch clashes the month pillar and requires careful pacing today.'\n"
        "    return msg\n",
        encoding="utf-8",
    )
    loi_lg, warn_lg = kp.kiem_ast_py(f_lg)
    assert any("except" in x for x in loi_lg)
    assert any("chuỗi EN viết cứng" in x for x in warn_lg)


def test_red_bat_en_overlay_lot_dau_viet_va_khoa_la(tmp_path: Path):
    (tmp_path / "en").mkdir()
    (tmp_path / "x.json").write_text('{"a": {"ten": "Chính Quan"}}', encoding="utf-8")
    (tmp_path / "en" / "x.json").write_text('{"a": {"ten": "Chính Quan"}, "khoa_la": "Oops"}', encoding="utf-8")
    loi = kp.kiem_phu_en_kb(tmp_path)
    assert any("dấu tiếng Việt" in x for x in loi)
    assert any("khoa_la" in x for x in loi)


def test_red_bat_web_regex_parse_prose(tmp_path: Path):
    tsx = tmp_path / "HopNoiBat.tsx"
    tsx.write_text(r"const _RE = /^(Theo .+?|\bPer .+?)\s*—/;" + "\n", encoding="utf-8")
    loi = kp.kiem_web_khong_regex_van_ban(tsx)
    assert len(loi) == 1


def test_red_va_green_kiem_tan_suat_1000_la_voi_suc_than_that():
    _, vuot_xau = kp.kiem_tan_suat_1000_la(lambda pt: ["luat_ban_bua"], so_la=50, tran=0.10)
    assert vuot_xau and "luat_ban_bua" in vuot_xau[0]
    _, vuot_tot = kp.kiem_tan_suat_1000_la(lambda pt: [], so_la=50, tran=0.10)
    assert not vuot_tot


def test_green_khong_false_positive_tren_origin_main_4_mon_vi_en():
    ngay = dt.date(2026, 11, 29)
    co_iztro = (ENGINE / "ziwei" / "node_modules" / "iztro" / "package.json").exists()
    mau = [
        (btd.lap({"lich": dt.datetime(1990, 5, 15, 9, 0), "gioi_tinh": "nam"}, ngay), "battu"),
        (ptd.luan_giai({"nam": 1990, "gioi_tinh": "nam"}, {"huong": "Nam", "nam_xay": 2025}, ngay_xem=ngay), "phongthuy"),
        (hd_kd.tra_loi("Xin việc tháng này có thuận không?", "tu_dong", gia_tri_hao=[8, 7, 6, 8, 7, 8], thoi_diem=dt.datetime(2026, 6, 15, 9, 0)), "kinhdich"),
    ]
    if co_iztro:
        mau.append((tvd.lap({"ngay": dt.date(1990, 5, 15), "ti": 5, "gioi_tinh": "nam"}, ngay), "tuvi"))
    for bc, mod in mau:
        assert not kp.kiem_lo_ma_noi_bo(bc), f"{mod} VI: {kp.kiem_lo_ma_noi_bo(bc)}"
        assert not kp.kiem_giong_phan_hung_va_bd1b(bc, mo_dun=mod), f"{mod} VI: {kp.kiem_giong_phan_hung_va_bd1b(bc, mo_dun=mod)}"

    with ngon_ngu.dung("en"):
        mau_en = [
            btd.lap({"lich": dt.datetime(1990, 5, 15, 9, 0), "gioi_tinh": "nam"}, ngay),
            ptd.luan_giai({"nam": 1990, "gioi_tinh": "nam"}, {"huong": "Nam", "nam_xay": 2025}, ngay_xem=ngay),
        ]
        if co_iztro:
            mau_en.append(tvd.lap({"ngay": dt.date(1990, 5, 15), "ti": 5, "gioi_tinh": "nam"}, ngay))
        for bc in mau_en:
            assert not kp.kiem_lo_ma_noi_bo(bc), kp.kiem_lo_ma_noi_bo(bc)

    for thu_muc in (ROOT / "web" / "components", ROOT / "web" / "lib"):
        if not thu_muc.exists():
            continue
        for p in sorted(thu_muc.rglob("*")):
            if p.suffix in (".ts", ".tsx") and ".test." not in p.name:
                assert not kp.kiem_web_khong_regex_van_ban(p), p


def _ghi(tmp_path, ten: str, muc: list[dict]):
    import json
    p = tmp_path / ten
    p.write_text(json.dumps({"nguyen_tac": muc}, ensure_ascii=False), encoding="utf-8")
    return p


def test_cua_7_bat_loi_viet_khong_do_duoc_boi_cau_han(tmp_path):
    p = _ghi(tmp_path, "phongthuy_thu.json", [
        {"ma": "lech", "han": "凡是夫婦正配俱是延年純陰純陽俱系天醫", "y": "Sinh Khí thuộc mộc nên hợp nhà nhóm Đông."},
        {"ma": "giu_tom_y", "tom_y": True, "han": "三要者何門主竈是也", "y": "Sinh Khí và nhóm Đông được tóm ý riêng."},
        {"ma": "ten_khac", "han": "門宜走東南巽方天乙門正北福德門", "y": "Cửa nên mở phía Đông Nam (Thiên Y) và Bắc (Phục Vị)."},
    ])
    loi = kp.kiem_han_do_loi_viet(p)
    assert any("«sinh khí»" in x for x in loi) and any("«nhóm đông»" in x for x in loi)
    assert all("giu_tom_y" not in x for x in loi)
    assert not [x for x in loi if "ten_khac" in x or "nguyen_tac[2]" in x]     # 天乙 = Thiên Y, 福德 = Phục Vị


def test_cua_7_cua_sinh_khong_duoc_sinh_khi_lap_cho(tmp_path):
    p = _ghi(tmp_path, "ky_mon_thu.json", [
        {"ma": "sai", "han": "生氣門上吉", "y": "Cửa Sinh hợp cầu tài."},
        {"ma": "dung", "han": "欲求財利往生方", "y": "Muốn cầu tài lợi thì hướng về phương cửa Sinh."},
    ])
    loi = kp.kiem_han_do_loi_viet(p)
    assert len(loi) == 1 and "nguyen_tac[0]" in loi[0]


def test_cua_7_chi_ap_cho_mang_cua_luat(tmp_path):
    """"sinh khí" ở Nhân tướng là sức sống, không phải du niên — không xét."""
    p = _ghi(tmp_path, "nhan_tuong_thu.json", [{"ma": "x", "han": "黃如蟹膏者生", "y": "Sắc vàng tươi còn sinh khí."}])
    assert kp.kiem_han_do_loi_viet(p) == []


def test_cua_7_bat_duoc_loi_cu_cua_pr_409():
    """Bản đầu PR #409 ghép câu Hán với lời tóm ý nói chuyện khác. Cửa 7 phải bắt ít nhất 4/5 ca (ca "Cửa chính là gốc"
    lệch NGHĨA nhưng không có tên riêng nào để so — giới hạn của luật tên riêng, cần người đọc)."""
    from pathlib import Path
    import json
    goc = {x["ma"]: x for x in json.loads((Path(kp.ENGINE) / "app/kb/data/phongthuy_tam_yeu.json").read_text("utf-8"))["nguyen_tac"]}
    cau_409 = {"du_nien_hop_nhom": "凡是夫婦正配俱是延年純陰純陽俱系天醫有陰有陽俱屬生氣",
               "bep_cung_nhom": "故竈宜安生氣天醫延年三吉之方",
               "bon_du_nien_xau": "五爲五鬼廉貞火星凶禍爲禍害祿存土星凶",
               "bep_theo_dieu_can": "再各照宅主命宮天醫方安牀安竈口大吉",
               "cua_la_goc": "陽宅先看大門次看主房"}
    bat = 0
    for ma, han in cau_409.items():
        d = {**goc[ma], "han": han}
        d.pop("tom_y", None)
        import tempfile
        with tempfile.TemporaryDirectory() as t:
            if kp.kiem_han_do_loi_viet(_ghi(Path(t), "phongthuy_x.json", [d])):
                bat += 1
    assert bat >= 4


def test_cua_7_toan_bo_kho_tri_thuc_sach():
    """Chạy trong job engine của CI: kho tri thức hiện có không có mục nào lời Việt nêu tên mà câu Hán không có."""
    from pathlib import Path
    loi = [x for p in sorted((Path(kp.ENGINE) / "app" / "kb" / "data").rglob("*.json")) for x in kp.kiem_han_do_loi_viet(p)]
    assert not loi, loi[:10]


def test_cua_1_2_tren_moi_mau_golden():
    """Lộ mã nội bộ / giọng phán hung trên ~540 mẫu đầu ra golden (mọi mảng), trừ 3 nợ cũ đã soát không tới người dùng."""
    loi = kp.kiem_mau_golden()
    assert not loi, loi[:10]


def test_cua_3_except_pass_chi_chan_dong_moi(tmp_path):
    f = tmp_path / "cu.py"
    f.write_text("try:\n    x = 1\nexcept Exception:\n    pass\ny = 2\n", encoding="utf-8")
    # Chỉ sửa dòng 5 (không chạm except: pass ở dòng 3-4) -> không chặn oan
    loi_cu, _ = kp.kiem_ast_py(f, dong_moi={5})
    assert not loi_cu
    # Chạm đúng dòng 4 -> chặn ngay
    loi_moi, _ = kp.kiem_ast_py(f, dong_moi={4})
    assert loi_moi


def test_cua_7_ten_cua_khong_nham_tu_ghep_doi_thuong(tmp_path):
    p = _ghi(tmp_path, "ky_mon_thu.json", [
        {"ma": "a", "han": "生門宜見貴人", "y": "Mở cửa kinh doanh, cửa khai trương đều hợp hướng này."},
        {"ma": "b", "han": "生門宜見貴人", "y": "Cửa Khai hợp đi xa."},
    ])
    loi = kp.kiem_han_do_loi_viet(p)
    assert len(loi) == 1 and "nguyen_tac[1]" in loi[0] and "«cửa khai»" in loi[0]


def test_cua_2_chay_ca_dau_ra_dang_danh_sach():
    """Đầu ra là danh sách (không phải dict) vẫn được quét giọng phán hung (trước bọc khoá `_` nên bị bỏ qua)."""
    import gzip
    import json
    import tempfile
    from pathlib import Path

    with tempfile.TemporaryDirectory() as t:
        p = Path(t) / "mau.json.gz"
        with gzip.open(p, "wt", encoding="utf-8") as f:
            json.dump({"x.danh_sach": json.dumps([{"loi": "Năm này đại hung với bạn."}], ensure_ascii=False)}, f)
        assert any("đại hung" in x for x in kp.kiem_mau_golden(p))


def test_cua_1_ma_tron_mot_tu_trong_loi_hien_thi():
    assert any("chua_co" in x for x in kp.kiem_lo_ma_noi_bo({"chuong": [{"loi": "chua_co"}]}))


def test_cua_3_ban_quyen_va_chi_chan_dong_moi(tmp_path):
    kb = tmp_path / "app" / "kb"
    kb.mkdir(parents=True)
    f = kb / "ban_quyen.py"
    f.write_text("from pathlib import Path\nx = Path('a').read_text()\n", encoding="utf-8")
    assert not kp.kiem_ast_py(f)[0]                      # đọc kho riêng ngoài repo — được phép
    g = kb / "moi_kb.py"
    g.write_text("from pathlib import Path\nx = Path('a').read_text()\ny = 1\n", encoding="utf-8")
    assert kp.kiem_ast_py(g)[0]                          # quét cả tệp: chặn
    assert not kp.kiem_ast_py(g, dong_moi={3})[0]        # --diff chỉ sửa dòng 3: không chặn oan dòng 2 cũ
    assert kp.kiem_ast_py(g, dong_moi={2})[0]


def test_cua_8_phuong_phai_co_chu_phuong_trong_cau_han(tmp_path):
    import json
    p = tmp_path / "phongthuy_x.json"
    p.write_text(json.dumps({"cung": {"Ly": [
        {"han": "正北坎方壬字延年門亦上吉", "phuong": [{"phuong": "Đông Nam"}, {"phuong": "Bắc"}]},     # bản bị cắt vế đầu
        {"han": "門宜走東南巽方巳字天乙門正北坎方延年門", "phuong": [{"phuong": "Đông Nam"}, {"phuong": "Bắc"}]},
    ]}}, ensure_ascii=False), encoding="utf-8")
    loi = kp.kiem_phuong_cau_han(p)
    assert len(loi) == 1 and "Ly[0]" in loi[0] and "«Đông Nam»" in loi[0]


def test_cua_8_toan_bo_kho_tri_thuc_sach():
    from pathlib import Path
    loi = [x for p in sorted((Path(kp.ENGINE) / "app" / "kb" / "data").rglob("*.json")) for x in kp.kiem_phuong_cau_han(p)]
    assert not loi, loi[:10]


def test_cua_8_khong_nhan_nham_phuong_trong_tu_ghep():
    import re
    p = kp._PHUONG_HAN
    assert not re.search(p["Bắc"], "東北方艮字")       # «北方» nằm trong «東北方» là Đông Bắc
    assert not re.search(p["Nam"], "東南巽方")
    assert not re.search(p["Bắc"], "子孫興旺")         # 子 đứng một mình = con cháu
    assert not re.search(p["Nam"], "人丁")
    assert re.search(p["Đông"], "放水宜在甲乙巨門方")    # hai chữ sơn cùng phía đi liền
    assert re.search(p["Bắc"], "正北坎方") and re.search(p["Bắc"], "壬字延年")


def test_cua_3_app_kb_khong_co_lru_cache_hay_read_text_trai_phep():
    """Khoá Cửa 3 (phần `app/kb/`) ngay trong CI: cấm `@lru_cache` / `read_text()` ngoài `ban_quyen.py`."""
    kb_dir = Path(kp.ENGINE) / "app" / "kb"
    loi: list[str] = []
    for p in sorted(kb_dir.rglob("*.py")):
        l_py, _ = kp.kiem_ast_py(p)
        loi.extend(x for x in l_py if "lru_cache" in x or "read_text" in x)
    assert not loi, loi


def test_cua_4_toan_bo_ban_phu_en_khong_lot_dau_viet_hay_khoa_la():
    """Khoá Cửa 4 ngay trong CI trên toàn bộ `engine/app/kb/data/en/**/*.json` thật (kể cả `en/loi/*.json` và `en/loi_khuon.json`)."""
    loi = kp.kiem_phu_en_kb(Path(kp.ENGINE) / "app" / "kb" / "data")
    assert not loi, loi[:10]


def test_cua_4_quet_de_quy_en_loi_va_placeholder(tmp_path):
    """Test đột biến Cửa 4: tiêm JSON hỏng, dấu tiếng Việt, placeholder vỡ và kiểm lọc `chi_tep` cho thư mục con `en/loi/`
    (không có gốc VI) — đỏ khi có vi phạm, xanh khi gỡ."""
    import json
    en_loi = tmp_path / "en" / "loi"
    en_loi.mkdir(parents=True)
    p_khuon = tmp_path / "en" / "loi_khuon.json"
    p_con = en_loi / "thu.json"
    p_hong = en_loi / "hong.json"

    p_khuon.write_text(json.dumps({"a.ok": "Hello {name}", "a.vo": "Broken {name"}, ensure_ascii=False), encoding="utf-8")
    p_con.write_text(json.dumps({"b.viet": "Still có dấu Việt", "b.ok": "Clean {tuoi}"}, ensure_ascii=False), encoding="utf-8")
    p_hong.write_text("{not valid json", encoding="utf-8")

    loi = kp.kiem_phu_en_kb(tmp_path)
    assert any("loi_khuon.json" in x and "placeholder" in x for x in loi), loi
    assert any("loi/thu.json" in x and "dấu tiếng Việt" in x for x in loi), loi
    assert any("loi/hong.json" in x and "JSON" in x for x in loi), loi

    # Kiểm nhánh `--diff` lọc đúng theo đường dẫn con `chi_tep={"loi/thu.json"}`
    loi_loc = kp.kiem_phu_en_kb(tmp_path, chi_tep={"loi/thu.json"})
    assert len(loi_loc) == 1 and "loi/thu.json" in loi_loc[0]

    # Gỡ vi phạm → xanh
    p_khuon.write_text(json.dumps({"a.ok": "Hello {name}", "a.vo": "Fixed {name}"}, ensure_ascii=False), encoding="utf-8")
    p_con.write_text(json.dumps({"b.viet": "Clean English", "b.ok": "Clean {tuoi}"}, ensure_ascii=False), encoding="utf-8")
    p_hong.unlink()
    assert kp.kiem_phu_en_kb(tmp_path) == []


def test_cua_6_bat_regex_prose_trong_tep_ts(tmp_path):
    """Test đột biến Cửa 6: bắt regex tách prose `^Theo`/`^Per` ngay cả trong tệp `.ts` (như `web/lib/`)."""
    f = tmp_path / "tach.ts"
    f.write_text("export const x = (s: string) => s.replace(/^Theo\\s+/, '');\n", encoding="utf-8")
    assert kp.kiem_web_khong_regex_van_ban(f)
    f.write_text("export const x = (s: string) => s.trim();\n", encoding="utf-8")
    assert kp.kiem_web_khong_regex_van_ban(f) == []


def test_cua_7_kinh_dich_luc_than(tmp_path):
    """Test đột biến Cửa 7 (Kinh Dịch Lục Thân): bắt câu ghép lệch hào chính (như ca PR #421), chấp nhận chữ tắt cổ điển `福`
    cho Tử Tôn, tôn trọng `tom_y: True`, và xác nhận kho thật thực sự có >= 10 lượt khớp Lục Thân (không phải cổng rỗng)."""
    import json
    import re

    p = _ghi(tmp_path, "kinhdich_thu.json", [
        {"ma": "lech_tai", "han": "世應相合彼此俱祥", "y": "Xem hào tiền (Thê Tài) làm chính."},
        {"ma": "lech_phu", "han": "子孫持世百事無憂", "y": "Xem giấy tờ lấy hào Phụ Mẫu làm chính."},
        {"ma": "dung_phuc", "han": "財爲本福爲基最喜同興", "y": "Tài (Thê Tài) là gốc, Phúc (Tử Tôn) là nền."},
        {"ma": "giu_tom_y", "tom_y": True, "han": "世應相合", "y": "Tóm ý riêng có nhắc Quan Quỷ."},
    ])
    loi = kp.kiem_han_do_loi_viet(p)
    assert len(loi) == 2
    assert any("nguyen_tac[0]" in x and "thê tài" in x for x in loi), loi
    assert any("nguyen_tac[1]" in x and "phụ mẫu" in x for x in loi), loi
    assert not any("nguyen_tac[2]" in x or "nguyen_tac[3]" in x for x in loi), loi

    # Chứng minh cổng thực sự bắn trên kho thật (`kinhdich_tra_loi.json`), không phải xanh rỗng
    kd = json.loads((Path(kp.ENGINE) / "app" / "kb" / "data" / "kinhdich_tra_loi.json").read_text("utf-8"))
    so_luot = sum(
        1
        for muc in (kd.get("sach_xua_viec", {}).get("nhom") or {}).values()
        if isinstance(muc, dict) and muc.get("han") and muc.get("y") and not muc.get("tom_y")
        for tn, _ in kp._LUC_THAN_HAN
        if re.search(tn, muc["y"].lower())
    )
    assert so_luot >= 10, f"Quá ít lượt đối chiếu Lục Thân trong kinhdich_tra_loi.json: {so_luot}"


# Baseline nợ cũ `except ...: pass` trong `engine/app/` (khóa theo từng tệp, không theo tổng — xóa tệp A thêm tệp B vẫn bị chặn)
_BASELINE_EXCEPT_PASS_THEO_TEP: dict[str, int] = {
    "calc/tuvi_an_sao.py": 2,
    "hoidap/en_gloss_kd.py": 1,
    "kb/nap.py": 1,
    "luangiai/hoi.py": 1,
    "luangiai/ung_dung_co_dien.py": 2,
    "main.py": 1,
    "nhat_ky.py": 1,
    "tuvi_api.py": 2,
}


def test_cua_3_khoa_baseline_except_pass_theo_tung_tep():
    """Khoá Cửa 3 ngay trong CI bằng AST theo từng tệp: cấm mọi `except ...: pass` mới trong `engine/app/`."""
    import ast
    app_dir = Path(kp.ENGINE) / "app"
    vuot: list[str] = []
    for p in sorted(app_dir.rglob("*.py")):
        rel = p.relative_to(app_dir).as_posix()
        tree = ast.parse(p.read_text(encoding="utf-8"), filename=str(p))
        dong = [
            n.lineno for n in ast.walk(tree)
            if isinstance(n, ast.ExceptHandler) and len(n.body) == 1 and isinstance(n.body[0], ast.Pass)
        ]
        tran = _BASELINE_EXCEPT_PASS_THEO_TEP.get(rel, 0)
        if len(dong) > tran:
            vuot.append(f"{rel}: có {len(dong)} except:pass (trần={tran}) tại dòng {dong}")
    assert not vuot, f"Phát hiện `except: pass` mới trong engine/app/: {vuot}"


def test_cua_5_tan_suat_1000_la_tren_battu_bo_chu_that():
    """Khoá Cửa 5 ngay trong CI trên detector Bát Tự thật (`battu_bo_chu`, 1.000 lá độc lập)."""
    from app.luangiai import battu_bo_chu as bbc

    ty_le, vuot = kp.kiem_tan_suat_1000_la(
        lambda pt: [s.ma for s in bbc.phat_hien_quy_tac(pt["ls"]["tru"], pt["than"])],
        so_la=1000,
    )
    assert not vuot, vuot
    assert len(ty_le) >= 10, f"Quá ít luật bắn trên 1.000 lá: {len(ty_le)}"

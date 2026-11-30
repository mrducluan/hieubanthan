# -*- coding: utf-8 -*-
"""PR 3C — Đối chiếu độc lập `calc/ky_mon.py` với bảng 18 cục × 60 giờ trong
Cổ Kim Đồ Thư Tập Thành (古今圖書集成, Khang Hi/Ung Chính 1726, quyển 709–712, Public Domain)
tại `fixtures/nguon/ky_mon_co_kim_do_thu.json`.

- Parse trực tiếp 18 thiên Dương Độn 1–9 & Âm Độn 1–9 (≥ 58/60 giờ mỗi cục, tổng 1.069/1.080 giờ).
- Khớp chính xác 100% Trực Phù sao, Trực Sử cửa, Trực Phù cung và Trực Sử cung trên toàn bộ
  1.053 ô sạch (chỉ chấp nhận quy ước Thiên Cầm cung 5 ký cung Khôn 2).
- Ghim cứng đúng 16 ô sai khác do lỗi chữ in/khắc cổ trên bản Wikisource (`ERRATA_CO_THU`,
  đã kiểm chứng nội tại theo bước tiến/lùi ±1 cung với giờ liền trước/sau trong cùng tuần).
  Nếu bất kỳ ô mới nào lệch hoặc một ô trong `ERRATA_CO_THU` ngừng lệch, test phải báo đỏ ngay."""
from __future__ import annotations

import json
import re
from pathlib import Path

from app.calc import ky_mon as km

ROOT = Path(__file__).resolve().parents[1]
CO_KIM = ROOT / "fixtures" / "nguon" / "ky_mon_co_kim_do_thu.json"

SO_HAN = {"一": 1, "二": 2, "三": 3, "四": 4, "五": 5, "六": 6, "七": 7, "八": 8, "九": 9}
CAN = "甲乙丙丁戊己庚辛壬癸"
CHI = "子丑寅卯辰巳午未申酉戌亥"
GIO_60 = [CAN[i % 10] + CHI[i % 12] for i in range(60)]
SAO_HAN_TO_SO = {"蓬": 1, "內": 2, "芮": 2, "衝": 3, "冲": 3, "輔": 4, "禽": 5, "心": 6, "柱": 7, "任": 8, "英": 9}
CUA_HAN_TO_SO = {"休": 1, "死": 2, "傷": 3, "杜": 4, "開": 6, "驚": 7, "生": 8, "景": 9}

# 16 ô lỗi chữ in/khắc trên bản Wikisource Cổ Kim Đồ Thư Tập Thành (đều phá bước tiến/lùi ±1 cung
# so với giờ liền kề trong chính cùng tuần của văn bản gốc): (duong, cuc, can_chi) -> (raw, ly_do)
ERRATA_CO_THU: dict[tuple[bool, int, str], tuple[str, str]] = {
    (True, 2, "己卯"): ("己卯衝二傷八", "Bản in lặp Trực Phù 二 (cùng 戊寅) thay vì 三"),
    (True, 2, "甲午"): ("甲午禽直符五死直使四", "Giờ tuần thủ Phục Ngâm cung 5/2, bản in khắc nhầm 四 thay 五"),
    (True, 3, "丙辰"): ("丙辰任二生一", "Bản in khắc nhầm Trực Phù 二 thay 一"),
    (True, 4, "丙午"): ("丙午任二生二", "Bản in lặp Trực Sử 二 thay vì bước 一"),
    (True, 6, "癸亥"): ("癸亥內一死二", "Bản in khắc nhầm Trực Phù 一 thay 二"),
    (True, 7, "丁亥"): ("丁亥英四景二", "Bản in lặp Trực Sử 二 (giữa 丙戌景二 và 戊子景四) thay vì 三"),
    (True, 7, "乙巳"): ("乙巳內四死三", "Bản in khắc nhầm Trực Phù 四 thay 六"),
    (True, 7, "壬子"): ("壬子內二死二", "Bản in khắc nhầm Trực Sử 二 (giữa 辛亥死九 và 癸丑死二) thay vì 一"),
    (True, 8, "丙子"): ("丙子英六景三", "Bản in khắc nhầm Trực Sử 三 (giữa 乙亥景一 và 丁丑景三) thay vì 二"),
    (True, 8, "丙辰"): ("丙辰輔六杜五", "Bản in khắc nhầm Trực Sử 五 thay 六"),
    (True, 8, "癸亥"): ("癸亥輔四杜五", "Bản in khắc nhầm Trực Sử 五 thay 四"),
    (False, 5, "辛酉"): ("辛酉英二景三", "Bản in khắc nhầm Trực Sử 三 thay 二"),
    (False, 4, "庚辰"): ("庚辰衝三傷六", "Bản in khắc nhầm Trực Phù 三 (Âm Độn lùi 3→2→1) thay 二"),
    (False, 4, "辛卯"): ("辛卯內二死四", "Bản in khắc nhầm Trực Phù 二 (trước 壬辰內九) thay 一"),
    (False, 3, "己巳"): ("己巳衝三傷七", "Bản in lặp Trực Phù 三 (giữa 戊辰衝三 và 庚午衝一) thay 二"),
    (False, 1, "癸丑"): ("癸丑心五開五", "Bản in khắc nhầm Trực Sử 五 (tuần Giáp Thìn lùi 9 bước về cung 6) thay 六"),
}


def test_18_cuc_60_gio_khop_co_kim_do_thu_1726():
    ck = json.loads(CO_KIM.read_text(encoding="utf-8"))
    cuc_thien = [
        t for t in ck["thien"]
        if any(q in str(t.get("quyen", "")) for q in ("709", "710", "711", "712"))
    ]
    assert len(cuc_thien) == 18, f"Kỳ vọng đủ 18 thiên Dương/Âm 1-9, thực tế {len(cuc_thien)}"

    tong_parse = 0
    lech_ngoai_errata = []
    errata_thuc_te = set()

    for t in cuc_thien:
        title = t.get("tieu_de") or t.get("ten") or ""
        duong = "陽遁" in title
        m_cuc = re.search(r"[陽陰]遁([一二三四五六七八九])局", title)
        assert m_cuc, f"Không nhận diện được số cục trong tiêu đề: {title}"
        cuc = SO_HAN[m_cuc.group(1)]
        van = re.sub(r"\s+", "", t["van"])

        dem_cuc = 0
        for gio_idx, gz in enumerate(GIO_60):
            m = re.search(
                rf"{gz}([蓬內芮衝冲輔禽心柱任英])(?:直符)?([一二三四五六七八九])"
                rf"([休死傷杜開驚生景])(?:直使)?([一二三四五六七八九])",
                van,
            )
            if not m:
                continue
            dem_cuc += 1
            tong_parse += 1
            sao_h, tf_c_h, cua_h, ts_c_h = m.groups()
            sao_ct, tf_c_ct = SAO_HAN_TO_SO[sao_h], SO_HAN[tf_c_h]
            cua_ct, ts_c_ct = CUA_HAN_TO_SO[cua_h], SO_HAN[ts_c_h]

            ban = km.ban_gio(cuc, duong, gio_idx)
            tf, ts = ban["truc_phu"], ban["truc_su"]

            # Trực Phù sao & Trực Sử cửa phải khớp 100% không có ngoại lệ
            assert (tf["sao_so"] == sao_ct) or (sao_ct == 5 and tf["sao_so"] in (2, 5)), (
                f"Lệch Trực Phù sao tại {(duong, cuc, gz)}: cổ thư={sao_ct}, engine={tf['sao_so']}"
            )
            assert ts["cua_so"] == cua_ct, (
                f"Lệch Trực Sử cửa tại {(duong, cuc, gz)}: cổ thư={cua_ct}, engine={ts['cua_so']}"
            )

            tf_cung_ok = (tf["cung"] == tf_c_ct) or (tf_c_ct == 5 and tf["cung"] == 2)
            ts_cung_ok = (ts["cung"] == ts_c_ct) or (ts_c_ct == 5 and ts["cung"] == 2)
            key = (duong, cuc, gz)

            if not (tf_cung_ok and ts_cung_ok):
                if key in ERRATA_CO_THU:
                    raw_expected, _ = ERRATA_CO_THU[key]
                    assert m.group(0) == raw_expected, (
                        f"Chuỗi errata {key} đã đổi: {m.group(0)} != {raw_expected}"
                    )
                    errata_thuc_te.add(key)
                else:
                    lech_ngoai_errata.append(
                        (key, m.group(0), (tf_c_ct, ts_c_ct), (tf["cung"], ts["cung"]))
                    )

        assert dem_cuc >= 58, f"Cục {(duong, cuc)} chỉ parse được {dem_cuc}/60 giờ (< 58)"

    assert tong_parse >= 1065, f"Tổng số giờ parse được quá thấp: {tong_parse}/1080"
    assert not lech_ngoai_errata, f"Lệch mới ngoài ERRATA_CO_THU: {lech_ngoai_errata}"
    assert errata_thuc_te == set(ERRATA_CO_THU), (
        f"Có mục ERRATA_CO_THU ngừng lệch: {set(ERRATA_CO_THU) - errata_thuc_te}"
    )

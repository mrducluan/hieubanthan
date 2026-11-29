# -*- coding: utf-8 -*-
"""Tử Vi Trung Châu phái — Đối tinh tầm ngẫu (對星尋偶), Giáp cung (夾宮) & Tá cung mở khóa cặp sao đôi.

Tính thuần, tất định trên đầu ra `iztro` (`an_sao_tho`), lời giải thích do ban biên tập tự viết (sạch bản quyền PR #320,
không gán tỷ lệ % giả định cho tác giả):
- Kiểm tra trọn bộ 8 cặp Phụ/Tá/Tạp diệu Trung Châu cho BẤT KỲ cung nào trong 12 cung:
  1. Hội đủ trực tiếp trong Tam phương tứ chính (`+0, +4, +6, +8`): `du_cap_truc_tiep`.
  2. Kẹp hai bên cung đang xét (`-1` và `+1`, phép **Giáp cung** — vd. Tả Hữu giáp Mệnh, Xương Khúc giáp Mệnh, Khôi Việt giáp): `du_cap_giap_cung`.
  3. Mở khóa đủ đôi nhờ **Tá cung an tinh** (khi cung bản/tam hợp Vô Chính Diệu mượn sao cung đối): `du_cap_nho_ta_cung`.
  4. Đơn tinh lẻ bóng (chỉ có 1 sao trong cặp, đặc biệt lưu ý khi bản cung đồng thời gặp Hỏa/Linh hoặc Hóa Kỵ): `don_tinh_le_bong`.
- Đánh giá điều kiện **Bách quan triều củng** (`≥ 3` cặp hội đủ + có Tử Vi / Thái Dương / Thiên Phủ làm chủ tinh).
"""
from __future__ import annotations

from app import ngon_ngu

_CUNG_EN = {
    "Mệnh": "Life", "Phụ Mẫu": "Parents", "Phúc Đức": "Mental/Karma", "Điền Trạch": "Property",
    "Quan Lộc": "Career", "Nô Bộc": "Peers", "Thiên Di": "Travel", "Tật Ách": "Health",
    "Tài Bạch": "Wealth", "Tử Nữ": "Children", "Phu Thê": "Spouse", "Huynh Đệ": "Siblings",
}
_CUNG_SLUG = {
    "Mệnh": "menh", "Phụ Mẫu": "phu_mau", "Phúc Đức": "phuc_duc", "Điền Trạch": "dien_trach",
    "Quan Lộc": "quan_loc", "Nô Bộc": "no_boc", "Thiên Di": "thien_di", "Tật Ách": "tat_ach",
    "Tài Bạch": "tai_bach", "Tử Nữ": "tu_nu", "Phu Thê": "phu_the", "Huynh Đệ": "huynh_de",
}
_CHI_EN = {
    "Tý": "Zi", "Sửu": "Chou", "Dần": "Yin", "Mão": "Mao", "Thìn": "Chen", "Tỵ": "Si",
    "Ngọ": "Wu", "Mùi": "Wei", "Thân": "Shen", "Dậu": "You", "Tuất": "Xu", "Hợi": "Hai",
}
_SAO_EN = {
    "Tả Phù": "Zuo Fu (Left Assistant)", "Hữu Bật": "You Bi (Right Assistant)",
    "Thiên Khôi": "Tian Kui (Noble Opportunity)", "Thiên Việt": "Tian Yue (Hidden Patron)",
    "Văn Xương": "Wen Chang (Literary)", "Văn Khúc": "Wen Qu (Eloquence/Arts)",
    "Lộc Tồn": "Lu Cun (Treasury)", "Hóa Lộc": "Hua Lu (Flowing Gain)", "Thiên Mã": "Tian Ma (Steed)",
    "Tam Thai": "San Tai (Three Steps)", "Bát Tọa": "Ba Zuo (Eight Seats)",
    "Long Trì": "Long Chi (Dragon Pool)", "Phụng Các": "Feng Ge (Phoenix Pavilion)", "Phượng Các": "Feng Ge (Phoenix Pavilion)",
    "Đài Phụ": "Tai Fu (Cabinet)", "Phong Cáo": "Feng Gao (Imperial Seal)",
    "Ân Quang": "En Guang (Grace)", "Thiên Quý": "Tian Gui (Honor)",
    "Tử Vi": "Zi Wei", "Thiên Cơ": "Tian Ji", "Thái Dương": "Tai Yang", "Vũ Khúc": "Wu Qu",
    "Thiên Đồng": "Tian Tong", "Liêm Trinh": "Lian Zhen", "Thiên Phủ": "Tian Fu", "Thái Âm": "Tai Yin",
    "Tham Lang": "Tan Lang", "Cự Môn": "Ju Men", "Thiên Tướng": "Tian Xiang", "Thiên Lương": "Tian Liang",
    "Thất Sát": "Qi Sha", "Phá Quân": "Po Jun",
}

_CAP_8 = (
    (
        "ta_huu", "phu_dieu",
        frozenset({"Tả Phù"}), frozenset({"Hữu Bật"}),
        "Tả Phù – Hữu Bật", "Zuo Fu – You Bi",
        "Đủ đôi Tả–Hữu: có cộng sự đồng hành hai phía, việc lớn dễ phân công và giữ nhịp ổn định.",
        "Complete Zuo–You pair: balanced peer support from two sides makes delegation and execution steadier.",
        "Chỉ gặp một sao Tả hoặc Hữu lẻ bóng: có người phụ việc từng chặng nhưng dễ phải tự gánh khâu quyết định cuối.",
        "Single Zuo or You without its mate: partial assistance appears, yet final coordination still rests on you.",
    ),
    (
        "khoi_viet", "phu_dieu",
        frozenset({"Thiên Khôi"}), frozenset({"Thiên Việt"}),
        "Thiên Khôi – Thiên Việt", "Tian Kui – Tian Yue",
        "Đủ đôi Khôi–Việt («tọa quý hướng quý»): cả cơ hội công khai lẫn sự nâng đỡ hậu trường cùng mở lối.",
        "Complete Kui–Yue pair: visible institutional openings and quiet mentorship reinforce each other.",
        "Đơn tinh Khôi hoặc Việt đơn lẻ: có cơ hội mở đầu từ người đi trước nhưng dễ đổi đầu mối dẫn dắt giữa chừng.",
        "Isolated Kui or Yue: an external opening arrives, though sponsorship or leadership may shift mid-course.",
    ),
    (
        "xuong_khuc", "ta_dieu",
        frozenset({"Văn Xương"}), frozenset({"Văn Khúc"}),
        "Văn Xương – Văn Khúc", "Wen Chang – Wen Qu",
        "Đủ đôi Xương–Khúc: lý lẽ bài bản đi liền cảm thụ linh hoạt, rất lợi cho nghiên cứu, viết lách và thuyết phục.",
        "Complete Chang–Qu pair: structured reasoning and expressive sensitivity align well for study and persuasion.",
        "Chỉ gặp một sao Xương hoặc Khúc: thiên hẳn về khuôn mẫu giấy tờ (Xương) hoặc tài ứng biến cảm xúc (Khúc).",
        "Single Chang or Qu: leans either toward formal rules (Chang) or intuitive artistry (Qu) without full balance.",
    ),
    (
        "loc_ma", "ta_dieu",
        frozenset({"Lộc Tồn", "Hóa Lộc"}), frozenset({"Thiên Mã"}),
        "Lộc – Mã giao trì", "Lu – Ma (Wealth & Steed)",
        "Đủ bộ Lộc–Mã hội hợp: dịch chuyển, mở thị trường xa hoặc đổi guồng làm việc sinh ra dòng thu thực chất.",
        "Complete Lu–Ma convergence: movement, new markets, or strategic pivots convert directly into tangible yield.",
        "Lộc thiếu Mã hoặc Mã thiếu Lộc: có tích lũy tĩnh thiếu sức bật (Cô Lộc) hoặc bôn ba nhiều mà khó đọng vốn (Mã khống).",
        "Unpaired Lu or Ma: either static reserve lacking momentum (lone Lu) or busy travel with thin retention (lone Ma).",
    ),
    (
        "thai_toa", "tap_dieu",
        frozenset({"Tam Thai"}), frozenset({"Bát Tọa"}),
        "Tam Thai – Bát Tọa", "San Tai – Ba Zuo",
        "Đủ đôi Thai–Tọa: bước tiến có trật tự, nâng đỡ vị thế và uy tín tổ chức rõ rệt khi đi kèm chính tinh vững.",
        "Complete Tai–Zuo pair: orderly advancement that strengthens formal standing when backed by solid main stars.",
        "Chỉ gặp Tam Thai hoặc Bát Tọa lẻ: có nghi thức bề nổi nhưng chưa tạo thành nấc thang vị thế trọn vẹn.",
        "Single Tai or Zuo: adds modest poise, without forming a full structural step-up on its own.",
    ),
    (
        "long_phuong", "tap_dieu",
        frozenset({"Long Trì"}), frozenset({"Phụng Các", "Phượng Các"}),
        "Long Trì – Phượng Các", "Long Chi – Feng Ge",
        "Đủ đôi Long–Phượng: gu thẩm mỹ, tay nghề chuyên môn sâu và phẩm chất tinh tế tạo sức hút bền.",
        "Complete Long–Feng pair: refined craft, technical elegance, and aesthetic judgment stand out naturally.",
        "Đơn tinh Long Trì hoặc Phượng Các: có nét khéo riêng ở một mảng nghề nhưng lực tôn quý chưa trọn cặp.",
        "Single Long or Feng: brings a specialized knack without the full resonance of the matched pair.",
    ),
    (
        "dai_cao", "tap_dieu",
        frozenset({"Đài Phụ"}), frozenset({"Phong Cáo"}),
        "Đài Phụ – Phong Cáo", "Tai Fu – Feng Gao",
        "Đủ đôi Đài–Cáo: thành quả dễ được ghi nhận bằng danh vị, chứng nhận hoặc tiếng thơm nghề nghiệp.",
        "Complete Tai–Feng pair: effort translates more readily into formal credentials and public recognition.",
        "Chỉ gặp Đài Phụ hoặc Phong Cáo lẻ: có lời khen từng đợt nhưng cần tự xây hồ sơ năng lực dài hơi.",
        "Single Tai or Feng: occasional commendation appears, requiring steady portfolio building for lasting weight.",
    ),
    (
        "quang_quy", "tap_dieu",
        frozenset({"Ân Quang"}), frozenset({"Thiên Quý"}),
        "Ân Quang – Thiên Quý", "En Guang – Tian Gui",
        "Đủ đôi Quang–Quý: trọng chữ tín và ân nghĩa, lúc gặp việc khó thường có người vì nể trọng mà tháo gỡ giúp.",
        "Complete Guang–Gui pair: mutual trust and goodwill bring timely help during tight junctures.",
        "Đơn tinh Ân Quang hoặc Thiên Quý: giữ được thiện cảm cá nhân nhưng lực che chở khi biến động vừa phải.",
        "Single Guang or Gui: preserves personal goodwill with moderate buffering power under stress.",
    ),
)


def _tat_ca_sao_cung(p: dict) -> tuple[set[str], list[str], set[str]]:
    tap: set[str] = set()
    chinh: list[str] = []
    for k in ("majorStars", "minorStars", "adjectiveStars"):
        for s in p.get(k) or []:
            ten = s.get("name")
            if not ten:
                continue
            tap.add(ten)
            if k == "majorStars":
                chinh.append(ten)
            mut = s.get("mutagen")
            if mut == "Lộc":
                tap.add("Hóa Lộc")
            elif mut == "Kỵ":
                tap.add("Hóa Kỵ")
    sat_khong = tap & {"Kình Dương", "Đà La", "Hỏa Tinh", "Linh Tinh", "Địa Không", "Địa Kiếp", "Tuần Không", "Triệt Lộ", "Hóa Kỵ"}
    return tap, chinh, sat_khong


def _ten_cung(ten: str, viet: bool) -> str:
    return ten if viet else _CUNG_EN.get(ten, ten)


def _ten_sao(ten: str, viet: bool) -> str:
    return ten if viet else _SAO_EN.get(ten, ten)


def _ten_chi(chi: str, viet: bool) -> str:
    return chi if viet else _CHI_EN.get(chi, chi)


def phan_tich_doi_tinh_va_vcd(la: dict, cung_muc_tieu: str = "Mệnh") -> dict:
    """Phân tích Đối tinh tầm ngẫu (8 cặp sao đôi: Tam phương, Giáp cung ±1 & Tá cung mở khóa) cho cung `cung_muc_tieu`."""
    viet = ngon_ngu.la_viet()
    palaces = la.get("palaces") or []
    if len(palaces) != 12:
        raise ValueError("Lá số không đủ 12 cung")

    # Hỗ trợ cả tên Việt lẫn đồng danh Tử Tức/Tử Nữ hoặc tên tiếng Anh
    cung_chuan = "Tử Nữ" if cung_muc_tieu == "Tử Tức" else cung_muc_tieu
    en_to_vi = {v.lower(): k for k, v in _CUNG_EN.items()}
    cung_chuan = en_to_vi.get(cung_chuan.lower(), cung_chuan)

    p_goc = next((p for p in palaces if p.get("name") == cung_chuan), palaces[0])
    idx_goc = int(p_goc["index"])
    idx_tam_phuong = [idx_goc, (idx_goc + 4) % 12, (idx_goc + 8) % 12, (idx_goc + 6) % 12]
    p_trai = palaces[(idx_goc - 1) % 12]
    p_phai = palaces[(idx_goc + 1) % 12]
    tap_trai, _, _ = _tat_ca_sao_cung(p_trai)
    tap_phai, _, _ = _tat_ca_sao_cung(p_phai)

    sao_truc_tiep: dict[str, list[str]] = {}
    sao_co_ta_cung: dict[str, list[str]] = {}
    cung_da_muon: list[dict] = []

    for idx in idx_tam_phuong:
        p = palaces[idx]
        tap, _, _ = _tat_ca_sao_cung(p)
        nhan_p = _ten_cung(p["name"], viet)
        for s in tap:
            sao_truc_tiep.setdefault(s, [])
            if nhan_p not in sao_truc_tiep[s]:
                sao_truc_tiep[s].append(nhan_p)
            sao_co_ta_cung.setdefault(s, [])
            if nhan_p not in sao_co_ta_cung[s]:
                sao_co_ta_cung[s].append(nhan_p)

    # Tá cung an tinh cho cung gốc và 2 cung tam hợp nếu Vô Chính Diệu
    for idx in (idx_goc, (idx_goc + 4) % 12, (idx_goc + 8) % 12):
        p = palaces[idx]
        _, chinh, _ = _tat_ca_sao_cung(p)
        if not chinh:
            p_doi = palaces[(idx + 6) % 12]
            tap_doi, chinh_doi, _ = _tat_ca_sao_cung(p_doi)
            if chinh_doi:
                nhan_muon = (
                    f"{p['name']} ({p['earthlyBranch']}) mượn {p_doi['name']} ({p_doi['earthlyBranch']})"
                    if viet else
                    f"{_ten_cung(p['name'], False)} ({_ten_chi(p['earthlyBranch'], False)}) <- {_ten_cung(p_doi['name'], False)} ({_ten_chi(p_doi['earthlyBranch'], False)})"
                )
                cung_da_muon.append({
                    "cung_vcd": _ten_cung(p["name"], viet),
                    "chi_vcd": _ten_chi(p["earthlyBranch"], viet),
                    "muon_tu_cung": _ten_cung(p_doi["name"], viet),
                    "chi_doi": _ten_chi(p_doi["earthlyBranch"], viet),
                    "chinh_tinh_muon": [_ten_sao(x, viet) for x in chinh_doi],
                })
                for s in tap_doi:
                    sao_co_ta_cung.setdefault(s, [])
                    if nhan_muon not in sao_co_ta_cung[s]:
                        sao_co_ta_cung[s].append(nhan_muon)

    ket_qua_8_cap = []
    so_cap_truc_tiep = 0
    so_cap_giap_cung = 0
    so_cap_ta_cung = 0
    so_don_tinh = 0

    _, chinh_goc, sat_goc = _tat_ca_sao_cung(p_goc)
    _, chinh_doi_goc, _ = _tat_ca_sao_cung(palaces[(idx_goc + 6) % 12])
    chinh_chu_dao = chinh_goc or chinh_doi_goc

    for ma, nhom_cap, tap_a, tap_b, ten_vi, ten_en, du_vi, du_en, don_vi, don_en in _CAP_8:
        a_tt = sorted(s for s in tap_a if s in sao_truc_tiep)
        b_tt = sorted(s for s in tap_b if s in sao_truc_tiep)
        du_tt = bool(a_tt and b_tt)

        # Kiểm tra thế Giáp cung (±1): một sao nằm cung kề trái, sao còn lại nằm cung kề phải
        giap_ab = bool((tap_a & tap_trai) and (tap_b & tap_phai))
        giap_ba = bool((tap_b & tap_trai) and (tap_a & tap_phai))
        du_giap = (giap_ab or giap_ba) and not du_tt

        a_tc = sorted(s for s in tap_a if s in sao_co_ta_cung)
        b_tc = sorted(s for s in tap_b if s in sao_co_ta_cung)
        du_tc = bool(a_tc and b_tc)
        co_mot = bool(a_tc or b_tc) and not du_tc and not du_giap

        if du_tt:
            so_cap_truc_tiep += 1
        if du_giap:
            so_cap_giap_cung += 1
        if du_tt or du_giap or du_tc:
            so_cap_ta_cung += 1
        if co_mot:
            so_don_tinh += 1

        if du_tt:
            trang_thai = "du_cap_truc_tiep"
        elif du_giap:
            trang_thai = "du_cap_giap_cung"
        elif du_tc:
            trang_thai = "du_cap_nho_ta_cung"
        elif co_mot:
            trang_thai = "don_tinh_le_bong"
        else:
            trang_thai = "vang_mat"

        vi_tri = []
        if du_giap:
            s_trai = sorted((tap_a | tap_b) & tap_trai)
            s_phai = sorted((tap_a | tap_b) & tap_phai)
            vi_tri.append(
                f"Giáp trái ({_ten_cung(p_trai['name'], viet)}): {', '.join(_ten_sao(s, viet) for s in s_trai)}"
                if viet else
                f"Left flank ({_ten_cung(p_trai['name'], False)}): {', '.join(_ten_sao(s, False) for s in s_trai)}"
            )
            vi_tri.append(
                f"Giáp phải ({_ten_cung(p_phai['name'], viet)}): {', '.join(_ten_sao(s, viet) for s in s_phai)}"
                if viet else
                f"Right flank ({_ten_cung(p_phai['name'], False)}): {', '.join(_ten_sao(s, False) for s in s_phai)}"
            )
        else:
            for s in a_tc + b_tc:
                vi_tri.append(f"{_ten_sao(s, viet)}: {', '.join(sao_co_ta_cung[s])}")

        du_tong = du_tt or du_giap or du_tc
        if du_giap:
            loi = (
                f"Thế Giáp cung ({_ten_cung(p_trai['name'], True)} – {_ten_cung(p_phai['name'], True)} kẹp hai bên): " + du_vi
                if viet else
                f"Flanking pair ({_ten_cung(p_trai['name'], False)} & {_ten_cung(p_phai['name'], False)}): " + du_en
            )
        elif du_tong:
            loi = du_vi if viet else du_en
        elif co_mot:
            loi = don_vi if viet else don_en
            if sat_goc & {"Hỏa Tinh", "Linh Tinh", "Hóa Kỵ"}:
                loi += (
                    " Bản cung đồng thời vướng Hỏa/Linh hoặc Hóa Kỵ nên càng cần nguyên tắc/thỏa thuận rõ để tránh đứt gánh giữa chừng."
                    if viet else
                    " Native palace also carries Mars/Bell or Hua Ji, so clear agreements help prevent mid-course disruption."
                )
        else:
            loi = "Không hội hoặc giáp quanh cung đang xét." if viet else "Neither converging on nor flanking this palace."

        ket_qua_8_cap.append({
            "ma": ma,
            "nhom": nhom_cap,
            "ten_cap": ten_vi if viet else ten_en,
            "trang_thai": trang_thai,
            "du_cap": du_tong,
            "mo_khoa_nho_ta_cung": bool(du_tc and not du_tt and not du_giap),
            "giap_cung": du_giap,
            "sao_hien_dien": [_ten_sao(s, viet) for s in (a_tc + b_tc)] if not du_giap else [_ten_sao(s, viet) for s in sorted((tap_a | tap_b) & (tap_trai | tap_phai))],
            "vi_tri_hoi": vi_tri,
            "nhan_xet": loi,
        })

    co_chu_tinh_trieu = bool(set(chinh_chu_dao) & {"Tử Vi", "Thái Dương", "Thiên Phủ"})
    bach_quan = so_cap_ta_cung >= 3 and co_chu_tinh_trieu
    so_mo_khoa = max(0, so_cap_ta_cung - so_cap_truc_tiep - so_cap_giap_cung)

    if bach_quan:
        loi_khuyen = (
            f"Cung {_ten_cung(p_goc['name'], True)} đủ thế Bách quan triều củng ({so_cap_ta_cung}/8 cặp sao đôi): "
            "đừng ôm việc một mình — hãy dựng quy trình, chia vai rõ để tận dụng tối đa hệ thống trợ lực."
            if viet else
            f"{_ten_cung(p_goc['name'], False)} reaches 'Court of Officials' convergence ({so_cap_ta_cung}/8 pairs): "
            "avoid doing everything solo—delegate through clear team roles to unlock full leverage."
        )
    elif so_cap_ta_cung >= 2:
        loi_khuyen = (
            f"Cung {_ten_cung(p_goc['name'], True)} có {so_cap_ta_cung}/8 cặp sao đôi nâng đỡ"
            + (f" (gồm {so_cap_giap_cung} cặp Giáp cung kẹp hai bên)" if so_cap_giap_cung else "")
            + ": hãy tựa vào đúng các mảng có đủ đôi và giữ ranh giới rõ ở các đơn tinh lẻ."
            if viet else
            f"{_ten_cung(p_goc['name'], False)} is backed by {so_cap_ta_cung}/8 matched pairs"
            + (f" (including {so_cap_giap_cung} flanking pair(s))" if so_cap_giap_cung else "")
            + ": lean on the paired strengths while managing isolated singletons deliberately."
        )
    elif so_don_tinh >= 2:
        loi_khuyen = (
            f"Cung {_ten_cung(p_goc['name'], True)} thiên về đơn tinh lẻ ({so_don_tinh} sao đơn): "
            "tự lực và chủ động chốt mốc bàn giao rõ ràng sẽ bền hơn là kỳ vọng người khác gánh hộ."
            if viet else
            f"{_ten_cung(p_goc['name'], False)} leans on isolated singletons ({so_don_tinh}): "
            "self-reliance and explicit handoff milestones work better than assuming continuous backing."
        )
    else:
        loi_khuyen = (
            f"Cung {_ten_cung(p_goc['name'], True)} ít phụ tinh đôi tụ hội: chất lượng quyết định chủ yếu nằm ở chính tinh và nhịp đại vận."
            if viet else
            f"{_ten_cung(p_goc['name'], False)} has few auxiliary pairs converging: outcomes depend primarily on the main stars and decade cycle."
        )

    ket_luan = (
        f"Tại trục {_ten_cung(p_goc['name'], True)} ({p_goc['earthlyBranch']}): hội đủ {so_cap_ta_cung}/8 cặp sao đôi "
        f"({so_cap_truc_tiep} trực tiếp, {so_cap_giap_cung} Giáp cung, {so_mo_khoa} mở khóa nhờ Tá cung) và {so_don_tinh} đơn tinh lẻ bóng."
        if viet else
        f"On the {_ten_cung(p_goc['name'], False)} ({_ten_chi(p_goc['earthlyBranch'], False)}) axis: {so_cap_ta_cung}/8 matched pairs "
        f"({so_cap_truc_tiep} direct, {so_cap_giap_cung} flanking, {so_mo_khoa} unlocked via borrowing) and {so_don_tinh} singletons."
    )

    return {
        "cung_xet": _ten_cung(p_goc["name"], viet),
        "cung_ma": _CUNG_SLUG.get(p_goc["name"], "menh"),
        "chi_cung_xet": _ten_chi(p_goc["earthlyBranch"], viet),
        "chinh_tinh_chu_dao": [_ten_sao(x, viet) for x in chinh_chu_dao],
        "so_cap_truc_tiep": so_cap_truc_tiep,
        "so_cap_giap_cung": so_cap_giap_cung,
        "so_cap_co_ta_cung": so_cap_ta_cung,
        "so_don_tinh": so_don_tinh,
        "bach_quan_trieu_cung": bach_quan,
        "loi_khuyen_doi_song": loi_khuyen,
        "cung_ta_cung_an_tinh": cung_da_muon,
        "doi_tinh_8_cap": ket_qua_8_cap,
        "ket_luan": ket_luan,
        "nguon": (
            "Theo Tử vi Trung Châu phái (Vương Đình Chi — kỹ pháp Đối tinh tầm ngẫu, Giáp cung & Tá cung an tinh, ban biên tập tóm ý)"
            if viet else
            "Zhongzhou Zi Wei school (Wang Tingzhi — Star-Pair Matching, Flanking & Opposite-Palace Borrowing, editorial summary)"
        ),
    }

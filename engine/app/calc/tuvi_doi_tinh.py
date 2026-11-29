# -*- coding: utf-8 -*-
"""Tử Vi Trung Châu phái — Đối tinh tầm ngẫu (對星尋偶) & Tá cung hội chiếu (借宮安星) trên 8 cặp sao đôi + Bất đối xứng VCD.

Tính thuần, tất định trên đầu ra `iztro` (`an_sao_tho`), lời giải thích do ban biên tập tự viết (sạch bản quyền PR #320,
không gán tỷ lệ % giả định cho tác giả):
- Tam đại kỹ pháp Trung Châu (`An Tinh Pháp Cập Suy Đoán Thực Lệ` — mục Suy đoán yếu lĩnh):
  1. Tá cung an tinh: cung Vô Chính Diệu (Mệnh hoặc cung tam hợp Tài/Quan) mượn sao cung đối để hội chiếu.
  2. Đối tinh tầm ngẫu («kiến tinh tầm đối»): 8 cặp Phụ/Tá/Tạp diệu gặp đủ đôi mới thành lực triều củng bền vững
     (≥ 3 cặp hội về Mệnh, nhất là khi có Tử Vi / Thái Dương / Thiên Phủ tọa hoặc chiếu → thế «Bách quan triều củng»);
     nếu chỉ gặp đơn tinh (lẻ một sao không thấy sao kia, nhất là kèm Hỏa/Linh hoặc Hóa Kỵ) thì trợ lực dễ đứt quãng
     hoặc phải đổi môi trường / hai dòng dẫn dắt.
  3. Bất đối xứng địa chi khi Vô Chính Diệu mượn sao: cùng một tinh hệ cung đối nhưng hai đầu địa chi đối xung cho
     hội chiếu Nhật–Nguyệt trái ngược (tiêu biểu Mùi mượn Đồng Cự Sửu đắc Minh Châu Xuất Hải, còn Sửu mượn Đồng Cự Mùi
     thì Nhật Dậu – Nguyệt Tỵ lạc hãm không nhập cách).
"""
from __future__ import annotations

from app import ngon_ngu

_CUNG_EN = {
    "Mệnh": "Life", "Phụ Mẫu": "Parents", "Phúc Đức": "Mental/Karma", "Điền Trạch": "Property",
    "Quan Lộc": "Career", "Nô Bộc": "Peers", "Thiên Di": "Travel", "Tật Ách": "Health",
    "Tài Bạch": "Wealth", "Tử Nữ": "Children", "Phu Thê": "Spouse", "Huynh Đệ": "Siblings",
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

# 8 cặp sao đôi cốt lõi của Trung Châu phái:
# (ma, nhom_cap, sao_a_tap, sao_b_tap, ten_vi, ten_en, du_cap_vi, du_cap_en, don_tinh_vi, don_tinh_en)
_CAP_8 = (
    (
        "ta_huu", "phu_dieu",
        frozenset({"Tả Phù"}), frozenset({"Hữu Bật"}),
        "Tả Phù – Hữu Bật", "Zuo Fu – You Bi",
        "Đủ đôi Tả–Hữu hội chiếu: có cộng sự đồng hành hai phía, việc lớn dễ phân công và giữ nhịp ổn định.",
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

# Bất đối xứng địa chi trọng điểm khi cung Vô Chính Diệu mượn sao đối cung (tóm ý biên tập từ Thâm Tạo Giảng Nghĩa)
_VCD_BAT_DOI_XUNG: dict[tuple[str, tuple[str, ...]], tuple[str, str, str, str, str]] = {
    ("Mùi", ("Cự Môn", "Thiên Đồng")): (
        "vuot_chinh_toa", "Minh Châu Xuất Hải", "Pearl Emerging from the Sea",
        "Mệnh VCD tại Mùi mượn Đồng Cự ở Sửu, tam hợp được Thái Dương Mão (Nhật chiếu Lôi Môn) và Thái Âm Hợi (Nguyệt lãng Thiên Môn) sáng rực giải hết nét u ẩn của Cự Môn — đắc cách Minh Châu Xuất Hải, sáng sủa hơn cả chính tọa.",
        "Empty palace at Wei borrowing Tong–Ju from Chou receives bright Sun at Mao and bright Moon at Hai, dispelling Ju Men's gloom into the 'Pearl Emerging from the Sea' pattern — outperforming direct placement.",
    ),
    ("Sửu", ("Cự Môn", "Thiên Đồng")): (
        "yeu_hon_chinh_toa", "Nhật Nguyệt Tỵ Dậu lạc hãm", "Dimmed Luminaries at Si–You",
        "Mệnh VCD tại Sửu mượn Đồng Cự ở Mùi thì tam hợp rơi vào Thái Dương Dậu và Thái Âm Tỵ đều kém sáng, không giải được áp lực nội tâm của Đồng Cự (không nhập Minh Châu Xuất Hải); cần dựa vào chuyên môn thực chứng và tránh tranh biện.",
        "Empty palace at Chou borrowing Tong–Ju from Wei meets dimmed Sun at You and Moon at Si, failing to form 'Pearl Emerging from the Sea'; lean on concrete technical skill rather than debate.",
    ),
    ("Mùi", ("Thái Âm", "Thái Dương")): (
        "toa_bat_nhu_huong", "Nhật Nguyệt chiếu Bích (tọa bất như hướng)", "Luminaries Illuminating the Wall",
        "Mệnh VCD tại Mùi mượn Nhật Nguyệt ở Sửu («tọa bất như hướng»): tránh được thế hai sao sáng tranh lực trực tiếp tại bản cung, lại đón luồng chiếu điều hòa từ cung đối nên nhịp phát triển chín chắn hơn.",
        "Empty palace at Wei receiving Sun–Moon from Chou ('receiving beats sitting'): avoids direct dual-luminary tension in the native palace while drawing balanced external illumination.",
    ),
    ("Sửu", ("Thái Âm", "Thái Dương")): (
        "toa_bat_nhu_huong", "Nhật Nguyệt đối chiếu Sửu cung", "Opposite Luminaries from Wei",
        "Mệnh VCD tại Sửu mượn Nhật Nguyệt ở Mùi («tọa bất như hướng»): giảm bớt tính gánh vác ôm đồm của Nhật Nguyệt đồng cung, thuận lợi khi làm vai trò điều phối hoặc cố vấn độc lập.",
        "Empty palace at Chou borrowing Sun–Moon from Wei softens the overextension of co-located luminaries, suiting advisory or coordinating roles.",
    ),
    ("Thân", ("Cự Môn", "Thái Dương")): (
        "can_ngoai_luc", "Mượn Dương Cự Dần cung (Thái Dương ban mai)", "Borrowing Rising-Sun Yang–Ju from Yin",
        "Cung VCD tại Thân mượn Thái Dương – Cự Môn ở Dần (mặt trời đang lên): sức lan tỏa và tiếng nói ở môi trường bên ngoài mạnh, hợp phát triển xa quê hoặc làm việc với đối tác khác vùng.",
        "Empty palace at Shen borrowing rising-Sun Yang–Ju from Yin gains outward reach, suiting cross-regional work or external partnerships.",
    ),
    ("Dần", ("Cự Môn", "Thái Dương")): (
        "nhay_sat_ky", "Mượn Dương Cự Thân cung (Thái Dương xế bóng)", "Borrowing Afternoon Yang–Ju from Shen",
        "Cung VCD tại Dần mượn Thái Dương – Cự Môn ở Thân (nắng chiều): đà khởi phát tốt nhưng dễ hao sức về cuối chặng, rất nhạy nếu gặp thêm Tứ Sát hoặc Hóa Kỵ giáp chiếu nên cần giữ sức bền.",
        "Empty palace at Yin borrowing late-day Yang–Ju from Shen starts briskly yet tires later, requiring pacing if Sha stars or Hua Ji converge.",
    ),
    ("Thân", ("Thiên Cơ", "Thái Âm")): (
        "on_dinh_hon", "Mượn Cơ Nguyệt Dần cung", "Borrowing Ji–Yue from Yin",
        "Cung VCD tại Thân mượn Thiên Cơ – Thái Âm ở Dần: giữ được độ nhạy quan sát và hoạch định sắc sảo, thích hợp vai trò tham mưu chiến lược.",
        "Empty palace at Shen borrowing Ji–Yue from Yin preserves keen observation and planning, fitting strategic advisory work.",
    ),
    ("Dần", ("Thiên Cơ", "Thái Âm")): (
        "nhay_cam_bien_dong", "Mượn Cơ Nguyệt Thân cung", "Borrowing Ji–Yue from Shen",
        "Cung VCD tại Dần mượn Thiên Cơ – Thái Âm ở Thân: tâm thế linh hoạt cao nhưng dễ phân tán khi nhiều ngã rẽ cùng mở, nên chốt một trục nghề chính.",
        "Empty palace at Yin borrowing Ji–Yue from Shen brings agility alongside a tendency to scatter across options; anchor one primary track.",
    ),
}


def _tat_ca_sao_cung(p: dict) -> tuple[set[str], list[str], set[str]]:
    """Trả `(tap_sao_va_hoa, chinh_tinh, sat_va_khong)` của 1 cung raw `iztro`."""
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
    """Phân tích toàn diện Đối tinh tầm ngẫu (8 cặp sao đôi trực tiếp vs có Tá cung an tinh) & Bất đối xứng VCD."""
    viet = ngon_ngu.la_viet()
    palaces = la.get("palaces") or []
    if len(palaces) != 12:
        raise ValueError("Lá số không đủ 12 cung")

    p_goc = next((p for p in palaces if p.get("name") == cung_muc_tieu), palaces[0])
    idx_goc = int(p_goc["index"])
    idx_tam_phuong = [idx_goc, (idx_goc + 4) % 12, (idx_goc + 8) % 12, (idx_goc + 6) % 12]

    # Tập hợp sao trực tiếp (4 cung Tam phương tứ chính) và có Tá cung (khi cung bản/tam hợp VCD mượn đối cung)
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
            idx_doi = (idx + 6) % 12
            p_doi = palaces[idx_doi]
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

    # Đánh giá 8 cặp Đối tinh tầm ngẫu
    ket_qua_8_cap = []
    so_cap_truc_tiep = 0
    so_cap_ta_cung = 0
    so_don_tinh = 0

    _, chinh_goc, sat_goc = _tat_ca_sao_cung(p_goc)
    _, chinh_doi_goc, _ = _tat_ca_sao_cung(palaces[(idx_goc + 6) % 12])
    chinh_chu_dao = chinh_goc or chinh_doi_goc

    for ma, nhom_cap, tap_a, tap_b, ten_vi, ten_en, du_vi, du_en, don_vi, don_en in _CAP_8:
        a_tt = sorted(s for s in tap_a if s in sao_truc_tiep)
        b_tt = sorted(s for s in tap_b if s in sao_truc_tiep)
        du_tt = bool(a_tt and b_tt)

        a_tc = sorted(s for s in tap_a if s in sao_co_ta_cung)
        b_tc = sorted(s for s in tap_b if s in sao_co_ta_cung)
        du_tc = bool(a_tc and b_tc)
        co_mot = bool(a_tc or b_tc) and not du_tc

        if du_tt:
            so_cap_truc_tiep += 1
        if du_tc:
            so_cap_ta_cung += 1
        if co_mot:
            so_don_tinh += 1

        if du_tt:
            trang_thai = "du_cap_truc_tiep"
        elif du_tc:
            trang_thai = "du_cap_nho_ta_cung"
        elif co_mot:
            trang_thai = "don_tinh_le_bong"
        else:
            trang_thai = "vang_mat"

        vi_tri = []
        for s in a_tc + b_tc:
            vi_tri.append(f"{_ten_sao(s, viet)}: {', '.join(sao_co_ta_cung[s])}")

        # Tinh chỉnh lời khi đơn tinh gặp Hỏa/Linh hoặc Hóa Kỵ (đúng ví dụ Phổ Nghi trong An Tinh Pháp)
        loi = (
            (du_vi if viet else du_en) if du_tc else
            (don_vi if viet else don_en) if co_mot else
            ("Không hội về tam phương cung đang xét." if viet else "Not converging on this palace triad.")
        )
        if co_mot and (sat_goc & {"Hỏa Tinh", "Linh Tinh", "Hóa Kỵ"}):
            loi += (
                " Bản cung đồng thời vướng Hỏa/Linh hoặc Hóa Kỵ nên càng cần hợp đồng/nguyên tắc rõ ràng để tránh đứt gánh giữa chừng."
                if viet else
                " Native palace also carries Mars/Bell or Hua Ji, so clear agreements help prevent mid-course disruption."
            )

        ket_qua_8_cap.append({
            "ma": ma,
            "nhom": nhom_cap,
            "ten_cap": ten_vi if viet else ten_en,
            "trang_thai": trang_thai,
            "du_cap": du_tc,
            "mo_khoa_nho_ta_cung": bool(du_tc and not du_tt),
            "sao_hien_dien": [_ten_sao(s, viet) for s in (a_tc + b_tc)],
            "vi_tri_hoi": vi_tri,
            "nhan_xet": loi,
        })

    co_chu_tinh_trieu = bool(set(chinh_chu_dao) & {"Tử Vi", "Thái Dương", "Thiên Phủ"})
    bach_quan = so_cap_ta_cung >= 3 and co_chu_tinh_trieu

    # Quét toàn bộ các cung Vô Chính Diệu trên lá số để chỉ rõ bất đối xứng địa chi
    ds_vcd = []
    for p in palaces:
        tap_ban, chinh_ban, sat_ban = _tat_ca_sao_cung(p)
        if chinh_ban:
            continue
        p_doi = palaces[(int(p["index"]) + 6) % 12]
        tap_doi, chinh_doi, _ = _tat_ca_sao_cung(p_doi)
        khoa_vcd = (p["earthlyBranch"], tuple(sorted(chinh_doi)))
        dac_thu = _VCD_BAT_DOI_XUNG.get(khoa_vcd)
        if dac_thu:
            muc_so, cach_vi, cach_en, luan_vi, luan_en = dac_thu
            ten_cach = cach_vi if viet else cach_en
            luan = luan_vi if viet else luan_en
        else:
            muc_so = "phu_thuoc_hoi_chieu"
            ten_cach = "Mượn tinh hệ đối cung theo hội chiếu" if viet else "Opposite-Palace Borrowing by Convergence"
            luan = (
                f"Cung {p['name']} tại {p['earthlyBranch']} Vô Chính Diệu, mượn {', '.join(chinh_doi)} từ cung {p_doi['name']} ({p_doi['earthlyBranch']}): "
                "cần môi trường bên ngoài kích hoạt và nhạy trực tiếp với cát/sát tinh đóng ngay tại bản cung."
                if viet else
                f"Empty {_ten_cung(p['name'], False)} palace at {_ten_chi(p['earthlyBranch'], False)} borrows {', '.join(_ten_sao(x, False) for x in chinh_doi)} "
                f"from {_ten_cung(p_doi['name'], False)} ({_ten_chi(p_doi['earthlyBranch'], False)}): activated externally and sensitive to native modifiers."
            )

        bien_dong: list[str] = []
        if tap_ban & {"Địa Không", "Địa Kiếp"}:
            bien_dong.append("khong_kiep_ban_cung")
        if (tap_ban | tap_doi) >= {"Thiên Mã"} and ((tap_ban | tap_doi) & {"Lộc Tồn", "Hóa Lộc"}):
            bien_dong.append("loc_ma_giao_tri")
        if tap_ban & {"Tuần Không", "Triệt Lộ"}:
            bien_dong.append("tuan_triet_dieu_tiet")
        if sat_ban & {"Kình Dương", "Đà La", "Hỏa Tinh", "Linh Tinh"}:
            bien_dong.append("tu_sat_kich_ung")

        ds_vcd.append({
            "cung": _ten_cung(p["name"], viet),
            "chi": _ten_chi(p["earthlyBranch"], viet),
            "muon_tu_cung": _ten_cung(p_doi["name"], viet),
            "chi_doi": _ten_chi(p_doi["earthlyBranch"], viet),
            "chinh_tinh_muon": [_ten_sao(x, viet) for x in chinh_doi],
            "so_voi_chinh_toa": muc_so,
            "ten_cach": ten_cach,
            "bien_so_kich_hoat": bien_dong,
            "nhan_xet": luan,
        })

    ket_luan = (
        f"Tại trục {_ten_cung(p_goc['name'], True)} ({p_goc['earthlyBranch']}): hội đủ {so_cap_ta_cung}/8 cặp sao đôi "
        f"(trong đó {so_cap_ta_cung - so_cap_truc_tiep} cặp mở khóa nhờ phép Tá cung an tinh) và {so_don_tinh} đơn tinh lẻ bóng."
        + (" Đủ điều kiện «Bách quan triều củng» theo Trung Châu phái: nên phát huy sức mạnh hệ thống và đội ngũ." if bach_quan else "")
        if viet else
        f"On the {_ten_cung(p_goc['name'], False)} ({_ten_chi(p_goc['earthlyBranch'], False)}) axis: {so_cap_ta_cung}/8 matched star pairs converge "
        f"({so_cap_ta_cung - so_cap_truc_tiep} unlocked via Zhongzhou opposite-palace borrowing) alongside {so_don_tinh} unpaired singletons."
        + (" Meets Zhongzhou 'Court of Officials' convergence: leverage team structure and institutional backing." if bach_quan else "")
    )

    return {
        "cung_xet": _ten_cung(p_goc["name"], viet),
        "chi_cung_xet": _ten_chi(p_goc["earthlyBranch"], viet),
        "chinh_tinh_chu_dao": [_ten_sao(x, viet) for x in chinh_chu_dao],
        "so_cap_truc_tiep": so_cap_truc_tiep,
        "so_cap_co_ta_cung": so_cap_ta_cung,
        "so_don_tinh": so_don_tinh,
        "bach_quan_trieu_cung": bach_quan,
        "cung_ta_cung_an_tinh": cung_da_muon,
        "doi_tinh_8_cap": ket_qua_8_cap,
        "cung_vo_chinh_dieu": ds_vcd,
        "ket_luan": ket_luan,
        "nguon": (
            "Theo Tử vi Trung Châu phái (Vương Đình Chi — kỹ pháp Tá cung an tinh & Đối tinh tầm ngẫu, ban biên tập tóm ý)"
            if viet else
            "Zhongzhou Zi Wei school (Wang Tingzhi — Opposite-Palace Borrowing & Star-Pair Matching, editorial summary)"
        ),
    }

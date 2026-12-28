# -*- coding: utf-8 -*-
"""BM-1 — lớp lọc chữ trước khi engine trả JSON ra web (chủ dự án yêu cầu 2026-10-09).

Kho tri thức và mã giữ NGUỒN GỐC NỘI BỘ đầy đủ (thư viện, bộ đối chiếu, nhãn nháp AI, ghi chú quyết định) — cần cho
giấy phép và cho người thẩm định. Người đọc chỉ cần nguồn kiểu sách: cổ thư, trường phái. Lớp này viết lại các cụm
nội bộ thành cách ghi công khai, ngay trên chuỗi JSON đã tuần tự hoá (một chỗ, phủ mọi route).

Quy tắc:
- Chỉ thay CỤM CÓ NGỮ CẢNH trong giá trị chuỗi; không chạm khoá JSON (`am_lich_iztro`, `iztro`…) để web không vỡ.
- Thay thế không chứa `"` hay `\\` → JSON vẫn hợp lệ.
- Thêm nguồn mới vào KB mà có tên thư viện/nhãn nội bộ → thêm quy tắc ở đây; `tests/test_cong_khai.py` quét mọi trang
  kiến thức + các công cụ chính và báo nếu còn lọt.
"""
from __future__ import annotations

import re

from fastapi.responses import JSONResponse

from app import ngon_ngu
from app.kb import chu_di_the, dinh_dang, gian_phon

_TS = "Thần số học Pythagoras — Hiểu Bản Thân biên soạn từ các sách thần số phổ biến"
_TUVI_KHUNG = ("An sao theo khung Tử Vi Đẩu Số; chính tinh và tứ hoá đã đối chiếu nhiều nguồn, "
               "một số phụ tinh lối Việt còn khác nhau giữa các sách.")

# (mẫu, thay) — chạy theo thứ tự, cụm dài trước cụm ngắn.
QUY_TAC: list[tuple[re.Pattern[str], str]] = [(re.compile(m), t) for m, t in [
    # Thần số: nhãn nguồn nội bộ của các file thanso_*.json
    (r"Bản biên soạn tham khảo \(AI nháp, 2026\) theo truyền thống Balliett–Jordan và sách thần số phổ biến"
     r"(?:; khung mục tham khảo anko-ki-maya \(MIT\))?", _TS),
    # Còn lại (Chaldea, đối chiếu hai phái…): bỏ nhãn "AI nháp" nội bộ, giữ tên sách/trường phái (BM-1).
    (r"Bản biên soạn tham khảo \(AI nháp, 2026\) ", "Hiểu Bản Thân biên soạn "),
    (r" — Bản nháp do AI viết, hiển thị theo quyết định chủ dự án 2026-09-30; cột trang_thai để duyệt dần\. ", ". "),
    (r"Bản nháp do AI viết, hiển thị theo quyết định chủ dự án 2026-09-30; cột trang_thai để duyệt dần\. ?", ""),
    (r"Truyền thống Pythagoras / Balliett→Jordan\. Renderings tiếng Việt — tham khảo văn hoá, không verbatim từ một "
     r"sách cụ thể, không phải dự báo\.",
     "Thần số học Pythagoras — Hiểu Bản Thân biên soạn bản tiếng Việt. Nội dung tham khảo văn hoá, không phải lời dự báo."),
    (r"Dòng Balliett → Jordan — Thần số học Pythagoras hiện đại, Mỹ 1905–1965 \(L\. Dow Balliett, Juno Jordan\)\.",
     "Thần số học Pythagoras hiện đại."),
    (r"Nội dung theo dòng Balliett→Jordan \(thần số học Pythagoras hiện đại, Mỹ 1905–1965\)\.",
     "Nội dung theo thần số học Pythagoras hiện đại."),
    (r"Dòng Balliett ?→ ?Jordan", "Thần số học Pythagoras hiện đại"),
    (r"(?:truyền thống |dòng )?Balliett ?[–→-] ?Jordan", "thần số học Pythagoras hiện đại"),
    # Tử vi
    (r"An sao theo iztro \(Tử Vi Đẩu Số\)\. Chính tinh, tứ hoá khớp aov\.cc; bộ phụ tinh Nam phái \(Việt\) chưa được "
     r"đối chiếu đầy đủ\.", _TUVI_KHUNG),
    (r"Lá số an bằng iztro \(khung Tử Vi Đẩu Số\); chính tinh và tứ hoá trùng các nguồn đối chiếu, bộ phụ tinh Nam "
     r"phái chưa đối chiếu đủ\.", _TUVI_KHUNG),
    (r"Bảng tứ hoá theo thiên can: theo iztro \(giữ cho Canh/Nhâm, quyết định 2026-10-02\)\.",
     "Tứ hoá theo can năm sinh: theo bảng phổ biến của Tử Vi Đẩu Số; riêng can Canh và can Nhâm, các sách ghi khác nhau."),
    (r"Khung Nam phái — skill tuvi-vn \(Nguyễn Phát Lộc\)", "Tử vi Nam phái (lối Việt) — theo Nguyễn Phát Lộc"),
    (r"Vị trí chính tinh và độ sáng: tính theo khẩu quyết an sao, đối chiếu lasotuvi \(MIT\) 60 lá số mẫu\.",
     "Vị trí chính tinh và độ miếu, vượng, đắc, bình, hãm: an theo khẩu quyết Tử Vi Đẩu Số, đã đối chiếu 60 lá số mẫu."),
    (r", đối chiếu lasotuvi \(MIT\) 60 lá số mẫu", "; đã đối chiếu 60 lá số mẫu"),
    (r"; phần mềm iztro \(MIT\) — phổ biến nhất", " — cách phổ biến nhất"),
    (r"tử vi \(theo iztro\)", "tử vi"),
    (r" \(cách của iztro, dùng cho tử vi ở đây\)", " (cách dùng cho tử vi ở đây)"),
    # Lịch, nguồn số hoá, nhãn nháp trong ghi chú nguồn
    (r"Nạp âm 60 hoa giáp, can chi năm theo âm lịch Hồ Ngọc Đức \(Việt Nam\); Lập xuân theo tiết khí \(giờ Việt Nam\)\.",
     "Nạp âm Lục thập hoa giáp; can chi năm theo âm lịch Việt Nam; mốc Lập xuân tính theo tiết khí, giờ Việt Nam."),
    (r"âm lịch Hồ Ngọc Đức \(Việt Nam\)", "âm lịch Việt Nam"),
    (r" \(thuật toán Hồ Ngọc Đức\)", ""),
    (r"thuật toán Hồ Ngọc Đức", "phép tính thiên văn"),
    (r" — ctext\.org/[\w\-/]*", ""),
    (r"; bản số hoá opencode-tianji [\d.]+, MIT", ""),
    (r"bản nháp tổng hợp quan niệm phổ thông", "tổng hợp quan niệm phổ thông"),
    (r"; nháp AI chờ (?:duyệt|thẩm định)[^.\"]*", ""),
    (r"; diễn giải là nháp AI\.?", "."),
    (r" — diễn giải là nháp AI\.?", "."),
    (r"; nháp AI, chưa đối chiếu", "; chưa đối chiếu"),
    (r" Khung mục tham khảo cấu trúc 'dossier' của anko-ki-maya \(MIT, Mahesh Koria\) — KHÔNG chép nội dung "
     r"\(bản gốc theo mulank Ấn Độ, khác trường phái\); toàn bộ văn tiếng Việt do AI biên soạn theo truyền thống "
     r"Pythagoras \(Balliett–Jordan và sách thần số phổ biến\)\.",
     " Hiểu Bản Thân biên soạn theo thần số học Pythagoras và các sách thần số phổ biến."),
    (r" Bổ sung 25 cách \(KB-TV2\): danh mục đối chiếu TuViMCP \(MIT, © 2026 Manh Ha Nguyen, "
     r"github\.com/nmhaaa3218/TuViMCP\); cổ ca", " Cổ ca"),
    (r"[;,] nháp AI chờ [^.\"]*\.", "."),
    (r" — nháp AI chờ duyệt\.", "."),
    # Phong thuỷ (`phongthuy_kb._nguon`, lộ ở mục Nguồn trang dấu hiệu — agent rà soát 2026-11-03 bắt được)
    (r"Nháp AI tổng hợp ", "Tổng hợp từ "),
    (r"; (?:nháp AI, )?chưa đối chiếu nguyên văn\.", "."),
    (r"(?i:nháp AI), chờ chủ dự án đối chiếu\.", ""),
    (r"(?i:dịch nghĩa \+ ý luận): nháp AI theo lối", "Dịch nghĩa + ý luận: theo lối"),
    (r"dịch nghĩa nháp AI từ", "dịch nghĩa từ"),
    (r": nháp AI — ", ": "),
    (r"Diễn giải nháp AI, chờ đối chiếu\.", "Diễn giải tham khảo, chờ đối chiếu nguyên văn."),
    (r"nháp AI, ", ""),
    (r" Nháp AI, duyệt dần\.", ""),
    (r"Từ điển thuật ngữ dễ hiểu \(GN\) — ", "Từ điển thuật ngữ dễ hiểu — "),
    (r" \((?:[\w.]+ — )?nháp AI\)", ""),
    # Lưới an toàn: tên thư viện / bộ đối chiếu còn sót trong câu chữ (không có `_` hay `"` liền kề → không phải khoá)
    (r"(?<![\w\"])(?:thư viện |phần mềm )?iztro(?: \(MIT\))?(?![\w\"])", "phần mềm an sao"),
    (r"(?<![\w\"])(?:lasotuvi|TuViMCP|anko-ki-maya|aov\.cc)(?: \(MIT\))?(?![\w\"])", "nguồn đối chiếu"),
]] + [
    # Tên cổ thư chỉ ghi chữ Hán → thêm tên Việt (chỉ khi là NGUYÊN giá trị chuỗi).
    (re.compile(f'"{han}"'), f'"{viet} ({han})"') for han, viet in [
        ("淵海子平", "Uyên Hải Tử Bình"), ("子平真詮", "Tử Bình Chân Thuyên"), ("滴天髓", "Trích Thiên Tuỷ"),
        ("陽宅三要", "Dương Trạch Tam Yếu"), ("葬書", "Táng Thư"), ("撼龍經", "Hám Long Kinh"),
    ]
]


# QTE: bản tiếng Anh — cùng quy tắc BM-1 nhưng chữ thay là tiếng Anh; tách riêng khỏi QUY_TAC tiếng Việt để bản Anh
# KHÔNG BAO GIỜ bị chèn tên cổ thư / nhãn tiếng Việt (vd "Uyên Hải Tử Bình", "phần mềm an sao").
QUY_TAC_EN: list[tuple[re.Pattern[str], str]] = [(re.compile(m), t) for m, t in [
    (r"Reference compilation \(editorial draft, 2026\) following the Balliett[–-]Jordan tradition and common numerology books",
     "Pythagorean numerology — compiled by the editorial team from common numerology books"),
    (r"(?:the )?Balliett ?[–→-] ?Jordan line of modern Pythagorean numerology \(USA 1905[–-]1965\)", "modern Pythagorean numerology"),
    (r"(?:the )?Balliett ?[–→-] ?Jordan line \(modern Pythagorean numerology, USA 1905[–-]1965\)", "modern Pythagorean numerology"),
    (r"(?:the )?Balliett ?[–→-] ?Jordan line", "modern Pythagorean numerology"),
    (r"(?:the )?Balliett ?[–→-] ?Jordan tradition", "modern Pythagorean numerology"),
    (r"Balliett ?[–→-] ?Jordan", "modern Pythagorean numerology"),
    (r"Pythagorean \(Vietnamese edition, compiled by the project owner\)", "Pythagorean numerology"),
    (r"Modern Pythagorean numerology, United States 1905-1965 \(L\. Dow Balliett, Juno Jordan\)\.", "Modern Pythagorean numerology."),
    # Khử nguồn nội bộ / số hoá (trung lập ngôn ngữ, trả chữ Anh sạch)
    (r" — ctext\.org/[\w\-/]*", ""),
    (r"; (?:bản số hoá |digitized )?opencode-tianji [\d.]+, MIT", ""),
    (r" \((?:thuật toán )?H[ồo] Ng[ọo]c Đ[ứu]c(?: algorithm)?\)", ""),
    (r"(?:thuật toán )?H[ồo] Ng[ọo]c Đ[ứu]c(?: algorithm)?", "astronomical calculation"),
    (r"; nháp AI chờ (?:duyệt|thẩm định)[^.\"]*", ""),
    (r" — nháp AI chờ duyệt\.?", "."),
    (r" \((?:[\w.]+ — )?(?:nháp AI|AI draft)\)", ""),
    (r"\s*\((?:AI|editorial)?\s*drafts?(?:,\s*\d{4})?(?:,?\s*awaiting[^)]*)?\)", ""),
    (r";\s*(?:AI |editorial )?drafts?\s+awaiting[^.\"]*", ""),
    # (kinhdich.hoi) nhãn nháp nội bộ nằm giữa câu
    (r"are an editorial draft awaiting an expert's check", "are written by our editors"),
    (r"\beditorial (translation|summary)\b", r"our \1"),
    # Lưới an toàn bản Anh: tên thư viện / bộ đối chiếu nội bộ → chữ tiếng Anh
    (r"(?<![\w\"])(?:library |software |thư viện |phần mềm )?iztro(?: \(MIT\))?(?![\w\"])", "chart engine"),
    (r"(?<![\w\"])(?:lasotuvi|TuViMCP|anko-ki-maya|aov\.cc)(?: \(MIT\))?(?![\w\"])", "reference source"),
]]
_SACH_EN = [
    # Tên cổ thư chỉ ghi chữ Hán → thêm phiên âm tiếng Anh (chỉ khi là NGUYÊN giá trị chuỗi).
    (re.compile(f'"{han}"'), f'"{en} ({han})"') for han, en in [
        ("淵海子平", "Yuan Hai Zi Ping"), ("子平真詮", "Zi Ping Zhen Quan"), ("滴天髓", "Di Tian Sui"),
        ("陽宅三要", "Yang Zhai San Yao"), ("葬書", "Zang Shu"), ("撼龍經", "Han Long Jing"),
    ]
]


# EN-ALL GĐ 4: tên Anh có chú giải trong ngoặc ("Lu (Prosperity)", "Temple (brightest)", "Xun (Void)") ghép vào khung câu
# vốn đã có ngoặc → ngoặc lồng / ngoặc liền nhau. Gộp lại cho dễ đọc: "Qi Sha (Temple (brightest))" → "Qi Sha (Temple,
# brightest)"; "Lu (Prosperity) (Tian Ji, stem Yi)" → "Lu (Prosperity; Tian Ji, stem Yi)". Chỉ trong một chuỗi JSON
# (không vượt dấu nháy), chỉ bản ngôn ngữ khác tiếng Việt.
_NGOAC_LONG = re.compile(r'\(([^()"\n]*?)\s*\(([^()"\n]*)\)([^()"\n]*)\)')
_NGOAC_LIEN = re.compile(r'\(([^()"\n]*)\) \(([^()"\n]*)\)')


# Bản Anh (chính tả Mỹ): ngày đủ năm viết kiểu Việt "4/2/2027" sẽ bị đọc thành 2 tháng 4 → "Feb 4, 2027". Lưới an toàn cho
# mọi chỗ ghép ngày trong RULES / bảng số liệu; ngày KHÔNG có năm không đoán ở đây (trùng dạng "13/4" của số nợ nghiệp).
_NGAY_DU = re.compile(r"(?<![\d/])(\d{1,2})/(\d{1,2})/((?:19|20)\d{2})(?![\d/])")
_THANG_EN = ("Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec")


def _ngay_en(m: re.Match[str]) -> str:
    ngay, thang = int(m.group(1)), int(m.group(2))
    return f"{_THANG_EN[thang - 1]} {ngay}, {m.group(3)}" if 1 <= thang <= 12 and 1 <= ngay <= 31 else m.group(0)


# UI-6 — tiếng Hoa: RULES ghép câu bằng dấu cách và dấu câu Latin (", ", ": ", " · "); giữa hai chữ Hán đổi về lối viết của tiếng Hoa.
_H = r"[\u3000-\u303f\u3400-\u9fff\uff00-\uffef]"
_ZH = tuple((re.compile(rf"(?<={_H}){a}(?={_H}|\d)"), b) for a, b in ((" +", ""), (", ?", "，"), (": ", "："), ("; ?", "；"), (r"\? ?", "？"), (r"\. ", "。"))) + ((re.compile(rf"(?<=\d), (?={_H})"), "、"), (re.compile(rf"(?<=\d) +(?={_H})"), ""),
        (re.compile(r"(?<=[木火土金水])，(?=[木火土金水](?![\u3400-\u9fff]))"), "、"), (re.compile(r"(?<=\d), (?=\d)"), "、"), (re.compile(r"(?<=[）)]), (?=\d)"), "、"))
_ZH_CHAM = re.compile(r"([。！？；，]|(?<=[。！？])[）」』])\s*[.。]+(?!\d)")        # RULES cộng thêm dấu chấm Latin sau câu đã có dấu chấm Hán
_ZH_CUOI = re.compile(r"(?<=[\u3400-\u9fff」）”’])\.(?=[\"\s」）\\\u3400-\u9fff]) *")        # câu Hoa kết bằng dấu chấm Latin
_ZH_NGOAC = re.compile(r"(?<=[\u3400-\u9fff」）\d]) ?\(([^()\"\\]*[\u3400-\u9fff][^()\"\\]*)\)")
_ZH_SAU_NGOAC = re.compile(r"(?<=）)([;,:]) ?(?=[\u3400-\u9fff「『《])")
# Tiếng Hàn: trợ từ viết hai dạng "(이/가)" trong lời → chọn theo âm cuối của chữ đứng trước.
# Chú thích trong ngoặc không tính: "미(양)" đọc là "미" → "미(양)는".
_JOSA = re.compile(r"(?:([^\s()]) ?\([^()\"\\]{1,24}\)|(.)(?:\)|”|’|\")?)\((이/가|을/를|은/는|와/과|과/와|으로/로|이/|아/야|이에요/예요)\)")


_CAN_CHI_KO = re.compile(r"(?<![가-힣])([갑을병정무기경신임계]) (?=[자축인묘진사오미신유술해](?:[년월일시]|(?![가-힣])))")
_NGOAC_KO = re.compile(r"(?<=[가-힣]) \((?=[가-힣\u4e00-\u9fff])")        # tiếng Hàn viết ngoặc liền chữ: "자(쥐)"
_NAM_KO = re.compile(r"(?<![\d–-])((?:19|20)\d\d) \((?=[가-힣])")            # "2028 (사랑)" → "2028년(사랑)"
_PHAY_KO = ((re.compile(r"(?<=[요다죠까])\.\.(?!\.)"), "."), (re.compile(r"(?<=[요다죠까])\.?; (?=[^\s])"), ". "), (re.compile(r"(?<=[가-힣)\d%]); (?=[^\s])"), " / "))   # tiếng Hàn gần như không dùng dấu chấm phẩy


def _josa(m: re.Match[str]) -> str:
    c, dang = m.group(1) or m.group(2), m.group(3)
    a, _, b = dang.partition("/")
    if dang == "와/과":
        a, b = "과", "와"
    o = ord(c)
    if 0xAC00 <= o <= 0xD7A3:
        cuoi = (o - 0xAC00) % 28
        co = cuoi not in (0, 8) if dang == "으로/로" else cuoi != 0
    else:
        co = c in "013678" and not (dang == "으로/로" and c in "178")
    return m.group(0)[:m.group(0).index("(" + dang)] + (a if co else b)


def _theo_loi_viet(van_ban: str) -> str:
    nn = ngon_ngu.hien_tai()
    if nn == "ko":
        van_ban = gian_phon.doi(van_ban)         # người Hàn đọc chữ Hán lối phồn thể
    if nn.startswith("zh"):
        for mau, thay in _ZH:
            van_ban = mau.sub(thay, van_ban)
        if nn == "zh-hant":
            van_ban = gian_phon.doi(van_ban)
        van_ban = _ZH_NGOAC.sub(r"（\1）", van_ban).replace("） ", "）")
        van_ban = _ZH_SAU_NGOAC.sub(lambda m: {";": "；", ",": "，", ":": "："}[m.group(1)], van_ban)
        van_ban = _ZH_CUOI.sub("。", _ZH_CHAM.sub(r"\1", van_ban)).replace("：。", "：").replace("。；", "。").replace("；。", "。").replace("。 ", "。")
    elif nn == "ko":
        van_ban = _NGOAC_KO.sub("(", _NAM_KO.sub(r"\1년(", _CAN_CHI_KO.sub(r"\1", van_ban)))
        for mau, thay in _PHAY_KO:
            van_ban = mau.sub(thay, van_ban)
    return _NGAY_DU.sub(lambda m: dinh_dang.ngay(int(m.group(1)), int(m.group(2)), int(m.group(3))) if 1 <= int(m.group(2)) <= 12 else m.group(0), van_ban)


def _gon_ngoac(van_ban: str) -> str:
    for _ in range(3):
        moi = _NGOAC_LONG.sub(lambda m: f"({m.group(1)}, {m.group(2)}{m.group(3)})", van_ban)
        moi = _NGOAC_LIEN.sub(r"(\1; \2)", moi)
        if moi == van_ban:
            break
        van_ban = moi
    return van_ban


def loc(van_ban: str) -> str:
    if ngon_ngu.la_viet():
        for mau, thay in QUY_TAC:
            van_ban = mau.sub(thay, van_ban)
    else:
        for mau, thay in (QUY_TAC_EN + _SACH_EN if ngon_ngu.hien_tai() == "en" else QUY_TAC_EN):
            van_ban = mau.sub(thay, van_ban)
        if ngon_ngu.hien_tai() == "ko":
            van_ban = _JOSA.sub(_josa, van_ban)        # trước khi gộp ngoặc: "(이/가)" không phải lời trong ngoặc
        if ngon_ngu.hien_tai() != "ko":        # tiếng Hàn: "건(建)" là một chữ, giữ ngoặc trong ngoặc
            van_ban = _gon_ngoac(van_ban)
        van_ban = _NGAY_DU.sub(_ngay_en, van_ban) if ngon_ngu.hien_tai() == "en" else _theo_loi_viet(van_ban)
    # DT-1: chữ dị thể / kiêng huý của bản Tứ khố (khối mở rộng B+, phông không có) → chữ chuẩn khi trả ra người đọc.
    return chu_di_the.hien(van_ban)


class PhanHoiCongKhai(JSONResponse):
    """JSONResponse mặc định của engine: tuần tự hoá như cũ rồi lọc chữ nội bộ."""

    def render(self, content) -> bytes:  # noqa: ANN001
        # EN-ALL GĐ 2: bản ngôn ngữ khác kèm `ten_hien` cho mọi MÃ tên riêng trong phản hồi (kb/ten.KHOA_MA) — giá trị mã
        # giữ nguyên (web dùng làm khoá), web hiện tên theo bảng này. Bản Việt không đổi một byte.
        if isinstance(content, dict) and "ten_hien" not in content:
            from app import ngon_ngu  # noqa: PLC0415
            if not ngon_ngu.la_viet():
                from app.kb import ten  # noqa: PLC0415
                th = ten.ten_hien(content)
                if th:
                    content = {**content, "ten_hien": th}
        return loc(super().render(content).decode("utf-8")).encode("utf-8")

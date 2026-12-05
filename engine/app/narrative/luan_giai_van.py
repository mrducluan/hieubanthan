# -*- coding: utf-8 -*-
"""LG2 — Tầng NARRATIVE (4) cho "Luận giải toàn bộ": LLM viết lại TỪNG CHƯƠNG thành bài liền mạch.

Đầu vào của LLM chỉ là tiêu đề chương + các đoạn RULES đã ghép từ KB (không có ngày sinh, không có lá số
thô). Mỗi chương qua `kiem_tra_chuong`: con số, tên sao / cung / thập thần / tứ hoá phải có trong đoạn
gốc; cấm giọng phán quyết. Vi phạm hoặc LLM lỗi → chương đó giữ bản mẫu (`template_fallback`).
Bản gốc (`doan`) luôn đi kèm để người dùng đối chiếu. Không lưu gì.
LG-ĐS: LLM chỉ viết lại `doan` (thân bài); `hop`, `can_cu`, `cot_loi` giữ nguyên bản RULES. Cụm cấm KB `cum_cam`
(giọng AI, doạ) chặn ở `kiem_tra_chuong` → chương đó rơi về bản mẫu.
"""
from __future__ import annotations

import contextvars
import json
import os
import re
from concurrent.futures import ThreadPoolExecutor

import httpx  # noqa: F401 — test giả lập httpx.Client qua module này; lời gọi thật ở ai_goi

from app.kb import tuvi_kb
from app.narrative import hoi_van
from app.narrative.ngan_sach import mo_ta_loi

THAP_THAN = ["Tỷ Kiên", "Kiếp Tài", "Thực Thần", "Thương Quan", "Thiên Tài", "Chính Tài", "Thất Sát",
             "Chính Quan", "Thiên Ấn", "Chính Ấn"]
TU_HOA = ["Hoá Lộc", "Hoá Quyền", "Hoá Khoa", "Hoá Kỵ"]


def _thuat_ngu() -> list[str]:
    kb = tuvi_kb._d()
    ds = set(kb["chinh_tinh"]) | set(kb["phu_tinh"]) | {c for c in kb["cung"] if c != "Mệnh"}
    return sorted(ds | set(THAP_THAN) | set(TU_HOA), key=len, reverse=True)


_SYSTEM = """Bạn là biên tập viên, KHÔNG phải thầy bói. Bạn nhận MỘT CHƯƠNG của bản luận giải {mo_dun}: \
tiêu đề và các đoạn thân bài (`doan`) đã được hệ thống chọn từ kho tri thức. Chỉ viết lại PHẦN THÂN BÀI đó thành \
bài liền mạch, DÀI GẦN BẰNG đoạn gốc (không quá 1,5 lần; đoạn gốc ngắn thì bài ngắn), chia 1–3 đoạn. Các hộp nổi bật và phần "Vì sao nói vậy" do hệ thống giữ riêng — bạn không \
viết, không nhắc tới chúng.

GIỌNG VĂN: nói chuyện đời thường, thẳng thắn như một người hiểu chuyện; câu ngắn; xưng "bạn"; ví dụ đời thường nếu \
đoạn gốc có. Giữ nguyên độ thẳng và lời cảnh báo có trong đoạn gốc — KHÔNG làm mềm thành giọng trung tính, ba phải. Không \
dùng thuật ngữ chuyên môn nếu đoạn gốc không có.

RÀNG BUỘC TUYỆT ĐỐI:
- CHỈ dùng ý có trong các đoạn được cho. Không thêm con số, năm, tuổi, tên sao, tên cung, thập thần, sự \
kiện, dự đoán hay lời khuyên nào không có trong đó.
- Giữ cả mặt sáng lẫn MẶT TỐI / lưu ý nếu đoạn gốc có; mỗi lưu ý giữ kèm hướng xử lý của nó; giữ câu tự soi nếu có.
- Không giọng phán quyết: cấm "bạn sẽ", "chắc chắn", "định mệnh", "số phận đã", "phá sản". Không gợi ý mua vật phẩm.
- KHÔNG dùng các cụm sau (giọng sáo rỗng / doạ): {cum_cam}.
- Không chào hỏi, không tiêu đề, không kết luận chung chung ngoài đoạn gốc."""


# H5-en: lời nhắc cho bản tiếng Anh — cùng ràng buộc (chỉ diễn đạt lại, không thêm dữ kiện, không giọng phán, không cụm sáo).
_SYSTEM_EN = """You are an editor, NOT a fortune-teller. You receive ONE chapter of a {mo_dun} reading: a title and the body \
paragraphs (`doan`) already chosen by the system from a sourced knowledge base. Rewrite ONLY that body as one flowing piece, \
ABOUT THE SAME LENGTH as the original (never more than 1.5×; a short original means a short piece), in 1–3 paragraphs. \
Highlight boxes and "Why we say this" are kept separately by the system — do not write or mention them.

VOICE: plain, everyday English, as a friend who knows the subject; short sentences; address the reader as "you"; keep any \
everyday example the original has. No technical terms unless the original uses them.

HARD RULES:
- Use ONLY ideas present in the given paragraphs. Add no numbers, years, ages, card names, star names, events, predictions \
or advice that are not there.
- Keep both the bright side and the SHADOW SIDE / caution if the original has them; keep each caution with its suggested \
step; keep any self-check question.
- No verdict voice: never "you will", "certainly", "destined", "your fate".
- Do NOT use these phrases (empty or frightening): {cum_cam}.
- No greeting, no title, no generic conclusion beyond the original.
- Nothing here is medical, legal or financial advice; if the original says so, keep that sentence."""
_CUM_CAM_EN_LOI_NHAC = ["guaranteed", "accurate prediction", "doomed", "cursed", "you will die", "delve into", "tapestry",
                        "testament to", "beacon of", "unlock your potential", "in conclusion", "embark on", "game-changer",
                        "it is important to note", "destined to", "inevitable", "bad omen"]


def _cum_cam() -> list[str]:
    from app.kb import tuvi_doi_song_kb
    return tuvi_doi_song_kb.cum_cam_ai()    # NL-1: Tầng 2 chỉ giữ được khi chính đoạn gốc có


def kiem_tra_chuong(van: str, nguon: str) -> list[str]:
    """Danh sách vi phạm của bản LLM so với văn bản nguồn của chương — EN-4: bộ kiểm chung `kiem_ai` (liên kết, số kể
    cả viết bằng chữ, thuật ngữ lạ theo từ điển 5 mảng + bảng Tử vi / Bát tự, cụm cấm, từ y tế, câu ý mới, độ dài)."""
    from app.narrative import kiem_ai  # noqa: PLC0415
    loi: list[str] = kiem_ai.kiem(van, nguon)
    from app import ngon_ngu  # noqa: PLC0415
    if not ngon_ngu.la_viet():
        return loi                               # H5-en: danh mục Việt bên dưới (tên sao, cụm cấm KB Việt) không áp cho bản Anh
    con_lai = van                                # thuật ngữ riêng Tử vi / Bát tự (phụ tinh, thập thần…) ngoài từ điển
    for t in _thuat_ngu():
        if t in con_lai:
            if t not in nguon and f"thuật ngữ lạ: {t}" not in loi:
                loi.append(f"thuật ngữ lạ: {t}")
            con_lai = con_lai.replace(t, " ")
    # LG-ĐS: cụm "giọng AI" / doạ của KB — so theo ranh giới âm tiết ("khắc" không bắt "khắc phục").
    from app.kb import tuvi_doi_song_kb
    ds = [c for c in _cum_cam() if f"cụm cấm: {c}" not in loi]
    co_goc = set(tuvi_doi_song_kb.tim_cum_cam(nguon, ds))
    for c in tuvi_doi_song_kb.tim_cum_cam(van, ds):
        if c not in co_goc:
            loi.append(f"cụm cấm: {c}")
    return loi


def _goi_llm(tieu_de: str, doan: list[str], mo_dun: str) -> str:
    # EN-4: một hàm gọi AI chung; RL-1 mỗi chương một lượt (chương đã diễn đạt cùng gói → nhớ, không tốn lượt).
    # max_tokens theo độ dài nguồn (bản AI ≤ ~1,5 lần nguồn; tiếng Việt ~2–3 ký tự / token).
    from app.narrative import ai_goi  # noqa: PLC0415
    from app import ngon_ngu  # noqa: PLC0415
    en = not ngon_ngu.la_viet()
    ten = ({"tuvi": "Zi Wei astrology", "battu": "Four Pillars", "giao_thoa": "cross-check", "tarot": "tarot", "thanso": "numerology"}
           if en else {"tuvi": "Tử vi", "battu": "Bát tự"}).get(mo_dun, mo_dun)
    nguon = len(tieu_de) + sum(len(d) for d in doan)
    he_thong = (_SYSTEM_EN.format(mo_dun=ten, cum_cam="; ".join(f'"{c}"' for c in _CUM_CAM_EN_LOI_NHAC)) if en
                else _SYSTEM.format(mo_dun=ten, cum_cam="; ".join(f'"{c}"' for c in _cum_cam())))
    return ai_goi.goi_chat(
        [{"role": "system", "content": he_thong},
         {"role": "user", "content": json.dumps({"chuong": tieu_de, "doan": doan}, ensure_ascii=False)}],
        nhiet_do=0.4, max_tokens=max(250, min(1200, nguon * 3 // 4)), het_gio=40,
        kiem=lambda v: kiem_tra_chuong(v.strip(), "\n".join([tieu_de, *doan]))).strip()


CHUONG_NGAN = 200      # EN-4: thân chương ngắn hơn (ký tự) → giữ nguyên bản gốc, không gọi AI (AI dễ thêm ý để "đủ dài")


def _mot_chuong(c: dict, mo_dun: str) -> dict:
    if not c["doan"] or len(" ".join(c["doan"])) < CHUONG_NGAN:
        return {**c, "che_do": "template"}
    try:
        van = _goi_llm(c["tieu_de"], c["doan"], mo_dun)
        loi = kiem_tra_chuong(van, "\n".join([c["tieu_de"], *c["doan"]]))
    except Exception as e:  # noqa: BLE001 — LLM lỗi không được làm sập báo cáo
        return {**c, "che_do": "template_fallback", "loi_kiem_tra": [f"llm lỗi: {mo_ta_loi(e)}"]}
    if loi:
        return {**c, "che_do": "template_fallback", "loi_kiem_tra": loi}
    return {**c, "che_do": "llm", "van_ai": van}


def gan_thuat_ngu(bc: dict) -> dict:
    """GN: mỗi chương kèm thuật ngữ (tra từ điển KB) có trong đoạn gốc + bản AI — để web giải nghĩa.

    RS-5 PR 3: một thuật ngữ thường xuất hiện ở nhiều chương (bài Tử vi: 135 lượt nhưng chỉ ~50 thuật ngữ, ~33 KB) → mục
    đầy đủ nằm MỘT lần ở `thuat_ngu_bai` {mã: mục}; chương chỉ mang danh sách MÃ theo đúng thứ tự cũ. Web mở rộng lại
    (`web/lib/thuat-ngu-bai.ts`; vẫn đọc dạng cũ của bài đã lưu)."""
    from app.kb import tu_dien
    bai: dict[str, dict] = {}
    chuong = []
    for c in bc["chuong"]:
        # LG-ĐS: thuật ngữ nằm ở "Vì sao nói vậy" (`can_cu`) → nhận diện cả ở đó để web giải nghĩa.
        ds = tu_dien.nhan_dien("\n".join([*c["doan"], *c.get("can_cu", []), c.get("van_ai", "")]), bc["mo_dun"])
        for t in ds:
            g = bai.setdefault(t["ma"], {**t, "khop": []})
            # `khop` = chữ đúng như trong lời từng chương (hoa / thường) → hợp lại; web gạch chân theo danh sách này.
            g["khop"] += [k for k in t["khop"] if k not in g["khop"]]
        chuong.append({**c, "thuat_ngu": [t["ma"] for t in ds]})
    return {**bc, "chuong": chuong, "thuat_ngu_bai": bai}


def dien_dat(bc: dict, dung_llm: bool = True, toi_da: int | None = None) -> dict:
    """Thêm `van_ai` cho từng chương khi có khoá LLM; `dien_dat` = "ai" | "tron" | "mau".

    `toi_da` (SAO-2): chỉ diễn đạt N chương đầu — bản xem trước khi đang thu Sao, chương bị khoá không tốn lượt AI
    (đánh dấu `che_do = "chua_dien_dat"`, giữ nguyên đoạn gốc)."""
    if not (dung_llm and os.environ.get("OPENROUTER_API_KEY")):
        return {**bc, "dien_dat": "mau"}
    n = len(bc["chuong"]) if toi_da is None else max(0, min(toi_da, len(bc["chuong"])))
    dau, sau = bc["chuong"][:n], bc["chuong"][n:]
    with ThreadPoolExecutor(max_workers=8) as ex:
        # Luồng phụ không tự mang ngữ cảnh (người gọi cho hạn mức RL-1) → chép ngữ cảnh của request sang.
        ctx = [contextvars.copy_context() for _ in dau]
        chuong = list(ex.map(lambda p: p[0].run(_mot_chuong, p[1], bc["mo_dun"]), zip(ctx, dau)))
    so_ai = sum(c["che_do"] == "llm" for c in chuong)
    return {**bc, "chuong": chuong + [{**c, "che_do": "chua_dien_dat"} for c in sau],
            "dien_dat": "ai" if chuong and so_ai == len(chuong) else "tron" if so_ai else "mau"}

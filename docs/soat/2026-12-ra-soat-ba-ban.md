# RS-BA — soát độc lập ba bản 한국어 · 繁體 · 简体 sau loạt BA-3 … BA-11 (2026-12-29)

Ba lượt máy soát độc lập: (1) đọc như người Hàn ở Seoul, (2) đọc như người Đài Bắc + người Hoa Kuala Lumpur, (3) soát lỗi MÃ của
PR 593–602. Mỗi lượt tự nhập lá số thật, hỏi đáp thật, chụp màn hình 390px. Chưa có người bản xứ thật đọc.

Điểm tự chấm của người đọc: Hàn — đúng nghề 6 · văn phong 7,5 · giao diện 7; Hoa — 6,5 · 7 · 7,5.

## Đã sửa trong đợt này

| # | Lỗi | Sửa ở |
|---|---|---|
| 1 | **An toàn (nặng)**: câu muốn tự hại đi kèm câu hỏi bình thường ("我想自杀，顺便问今年运势…") được trả lời như thường ở cả sáu mảng | `hoidap/hieu_ban_ngu.py`: luật từ khoá đã bắt `khung_hoang` / `cap_cuu_ngay` thì vào nhánh an toàn ngay, kho câu mẫu không được hạ |
| 2 | Luật "ㅈㅅ" tiếng Hàn chưa bao giờ khớp (câu đi qua NFKC đổi chữ cái rời sang dạng ghép) | luật đổi cùng dạng; "ㅈㅅ" phải có ngữ cảnh (하고 싶, 생각…) vì "ㅈㅅ" còn là "xin lỗi" |
| 3 | Thiếu luật "gom / mua sẵn phương tiện" (수면제 모으는 중, 買好了木炭) | `kb/data/{ko,zh-hant}/hieu_hoi.json` |
| 4 | Chặn oan: "我老公會不會外遇" → lời chống bạo hành; "太陰在酉是旺還是不得地" → lời khủng hoảng | thêm câu mẫu bình thường vào `hoidap/kho_mau/zh.json` |
| 5 | Bản giản thể đổi 乾 (quẻ Càn) thành 干 ở 27 chỗ ("干卦", "干宫", "干为天") | `fixtures/gian_the.json` (cụm giữ 乾 + `giu_nguyen`), `scripts/sinh_gian_the.py`; câu cổ thư giữ 乾 |
| 6 | Vận năm ba bản an lá số Tử vi theo âm lịch Việt, khác trang Tử vi của chính bản (lịch Trung) | `web/app/thoi-gian-toi/ThoiGianToi.tsx` gửi `lich` + `hoa_linh` |
| 7 | Ô nơi sinh: gõ nhanh rồi Tab ngay → ô còn chữ mà không có nơi | `web/components/hoso/ONoiSinh.tsx` |
| 8 | Nút "xoá mọi thứ trên máy" để sót câu đã hỏi quẻ (`kd-da-hoi`) | `web/components/ban/XoaMay.tsx`, `web/lib/hoso.ts` |
| 9 | Câu nhắc "âm lịch Việt Nam lệch lịch Trung Quốc", "không đổi về giờ Việt Nam", "mặc định theo cách Việt Nam" hiện cho người Hàn, Hoa (có chỗ nói sai lá số đang hiện) | `tuvi_api.py` (cờ chỉ cho người đọc theo tục Việt), lời `co.json`, `tuvi_kb.json`, lớp phủ web |
| 10 | "中文書" (chữ dịch máy) trong khung Trường phái bản Hoa | lớp phủ `tv` → "通行版 / 通行的亮度表（中州派）" |
| 11 | Ngày tiếng Anh ("Sunday, February 3, 1985") trong form hồ sơ bản Hàn, Hoa | `web/components/hoso/NhapHoSo.tsx` |
| 12 | Hỏi đáp thường gặp nói "chỉ nhận dương lịch" trong khi form nhận cả âm lịch | `web/lib/ban/ko.ts`, `web/lib/ban/zh-hant.ts` |

Test: `engine/tests/test_ra_soat_ba_ban.py`, `engine/tests/test_gian_the.py` (ca quẻ Càn), `web/e2e/o-noi-sinh.spec.ts` (ca gõ nhanh).

## Chưa sửa — xếp theo mức

**Nặng**
- Hỏi "夫妻宮怎麼樣" trả lời cung Mệnh; hỏi "化忌在哪一宮" không nói Hoá Kỵ năm sinh (định tuyến hỏi đáp Tử vi tiếng Hoa).
- Hỏi đáp tiếng Hàn không trả lời "내 용신 / 내 신살 / 내 명궁 주성" dù chính trang mời hỏi.
- Bản Hàn: con giáp và "năm xung" của Vận năm tính theo Tết VIỆT (người sinh 21/1–19/2/1985 bị gán sai 띠); nhập ngày âm theo lịch Hàn nhưng Tử vi an theo lịch Trung (690 ngày 1950–2010 lệch một ngày).
- Không có lựa chọn "không biết giờ sinh" ở ba bản (app Hàn nào cũng có).
- Kinh Dịch: "離職自己開咖啡店" bị hiểu là đổi việc (dụng thần Quan Quỷ) thay vì mở quán (Thê Tài).
- Bài tự nói ngược: mức chương "thuận" mà câu đầu là chỗ dễ vấp; tháng "đi chậm" vẫn khuyên đổi việc (Vận năm bản Hàn); Tarot hai lựa chọn không nói A, B là gì.
- Câu ghép gãy "。;", nhãn hộp lọt vào câu (Tử vi bản Hoa).
- "내년에 애기 가질수있을까요" nhận đoạn hỗ trợ khủng hoảng (thừa).
- Hỏi đáp Tử vi bản Hoa: cùng một câu, số hộp trả về khác nhau theo thứ tự gọi (bộ đệm "bản Việt quyết").

**Vừa**
- Lời Bát tự lọt vào hỏi đáp Tử vi và ngược lại (bản Hàn); can chi chỉ viết Hangul (thiếu chữ Hán đi kèm); bảng tứ trụ xếp năm → giờ (người Hàn quen giờ → năm), trụ ngày bị cắt ở 390px.
- Xem ngày tốt bản Hàn: hứa "손 없는 날" mà không đánh dấu; còn tục Việt (Dương Công kỵ, Tam nương); lịch tháng số to là ngày âm.
- Hoàng lịch bản Hoa: dấu câu Latin, "農曆 21 日（11 月）", "UTC+8 · Taipei".
- Đếm ngày tới 설날 theo Tết Việt (lệch một ngày năm 2027).
- Trang riêng tư ba bản chưa kê hết thứ lưu trên máy (hoàn cảnh tự khai, câu trả lời "nhìn lại các năm").
- Bản Hoa: 太陰 ở 酉 ghi 「不」 (bảng người Đài quen ghi 旺) — cần nói rõ theo bảng nào.
- Dự báo chiêm tinh: thứ tự mục đổi giữa các tiến trình (`chiem_tinh_du_bao.py`, dùng `set`).
- Bản phủ còn chữ "越南 / 베트남" ở phần tục lệ và nhãn trường phái (đúng nghĩa, nhưng nên ẩn lựa chọn phái Việt ở ba bản).

**Ý tưởng người đọc đề xuất** (chưa làm): thẻ "내 일주 캐릭터" / 「命宮主星」 kèm "cứ N người có 1"; hợp bàn hai người qua link Kakao / LINE; "오늘의 일진 한 줄" mỗi sáng; thẻ mùa Tết 12 tháng; nút "hỏi mẹ giờ sinh" soạn sẵn tin nhắn.

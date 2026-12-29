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

## Đợt hai (RS-BA2) — các lỗi còn tồn

| Lỗi lượt soát nêu | Cách sửa |
|---|---|
| Hỏi "夫妻宮怎麼樣", "化忌在哪一宮", "내 명궁 주성" không trả lời đúng cung | lớp "tra lá số" trong `hoidap/hieu_ban_ngu.py` + `hoidap/tuvi.py`: nêu thẳng cung nào, sao gì |
| Hỏi "내 용신 / 내 신살 / 我的用神" không trả lời | cùng lớp ấy ở `hoidap/battu.py`: đoạn được hỏi lên đầu |
| Hỏi thuật ngữ của môn kia (Tử vi ↔ Bát tự) | nói thẳng là của môn nào và chỉ sang đúng trang (`tra_mon_khac`) |
| "내년에 애기 가질수있을까요" nhận thừa đoạn hỗ trợ khủng hoảng | thêm câu mẫu bình thường `con_cai` vào `kho_mau/ko.json`; bộ holdout an toàn vẫn không lọt câu nào |
| "離職自己開咖啡店" bị đọc là đổi việc | `mo_hang()`: nghỉ việc để tự mở quán là chuyện kinh doanh (Kinh Dịch, Tarot) |
| Bản Hàn: con giáp, năm xung, ngày tới 설날 theo Tết Việt; nhập ngày âm lịch Hàn mà Tử vi an theo lịch Trung | âm lịch Hàn Quốc `lich = "han"` (UTC+9) cho lá số Tử vi; năm âm, Tết theo lịch người đọc (`ngon_ngu.gio_lich_doc`) |
| Không có "không biết giờ sinh" | nút "시간을 몰라요 / 不知道時間" ở form ba bản; Tử vi nói rõ cần giờ, Bát tự đọc với dải nhắc giờ tạm |
| Chương thuận mà câu đầu là chỗ dễ vấp | `doi_song_khuon.diem_sang_truoc` (mọi ngôn ngữ; chỉ đổi thứ tự hộp) |
| Tháng "đi chậm" vẫn khuyên đổi việc | tháng có cách xem dặn chậm chỉ gợi việc nhỏ (`thoi_gian_toi._VIEC_NHO`, mọi ngôn ngữ) |
| Tarot hai lựa chọn không nói A, B là gì | câu trả lời và câu chuyện gọi rõ hai đường |
| Câu gãy "。;" ở Tử vi bản Hoa | nối câu theo ngôn ngữ; quét 8 lá số mẫu không còn |
| Can chi chỉ viết Hangul; bảng tứ trụ xếp năm → giờ; trụ ngày bị cắt ở 390px | "경오(庚午)" (cờ `kem_han` trong sổ ngôn ngữ); bảng giờ → năm kèm chữ Hán, vừa khung |
| Hứa "손 없는 날" mà không đánh dấu; còn tục Việt; số to là ngày âm | lịch bản Hàn: số to là ngày dương, đánh dấu 손 없는 날, bỏ Tam nương / Nguyệt kỵ / Dương Công |
| "農曆 21 日（11 月）", tên "Taipei", dấu phẩy Latin, nguồn ghi "越南民間萬年曆" | "農曆十一月廿一", "台北標準時間", dấu "、", nguồn "民間通書" / "한국 민간 풍습" |
| Trang riêng tư chưa kê hết | thêm đoạn về hoàn cảnh tự khai, câu trả lời các năm đã qua (không giữ lại), nút "đúng với mình" (gửi mã câu + khoá băm), lựa chọn cách đọc |
| 太陰 ở 酉 ghi 「不」 | chú giải độ sáng nói rõ theo bảng nào và 《紫微斗數全書》 ghi khác ra sao |
| Lựa chọn trường phái Việt ở ba bản | ẩn ba hàng lịch, độ sáng, Hoả Linh ở trang Tử vi ba bản |

**Đo lại mà không thấy lỗi**
- "Câu trả lời đổi theo thứ tự gọi": 154 câu × 2 tiến trình × 2 thứ tự, thêm 308 lượt gọi cùng lúc trên máy chủ thật → trùng hết.
- "Dự báo chiêm tinh đổi thứ tự giữa các tiến trình": 3 bản đồ sao × 3 loại bài × 2 hạt băm → trùng từng byte.

**Còn lại**: phần tục lệ có ghi rõ "của người Việt" (sao hạn, xông đất) vẫn nằm trong kho lời ba bản nhưng không trang nào của ba bản hiện.
Chưa có người bản xứ thật đọc.

**Ý tưởng người đọc đề xuất** (chưa làm): thẻ "내 일주 캐릭터" / 「命宮主星」 kèm "cứ N người có 1"; hợp bàn hai người qua link Kakao / LINE; "오늘의 일진 한 줄" mỗi sáng; thẻ mùa Tết 12 tháng; nút "hỏi mẹ giờ sinh" soạn sẵn tin nhắn.

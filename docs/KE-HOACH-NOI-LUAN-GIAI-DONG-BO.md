# NL-1 — Bỏ luận giải trung tính nhạt: sắc bằng chính lá số, ba tầng từ nhạy cảm do máy kiểm

> Chủ dự án chốt 2026-12-02, xác nhận 2026-12-05 sau review PR #446. Bản này **thay #446** (đóng, không merge).
> Quy tắc gọn nằm ở `CLAUDE.md` (mục NL-1). Tài liệu này ghi lý do, cách làm, cách đo và các đợt sau.

## 1. Vì sao không merge #446

| Điều #446 làm | Vấn đề | Bản này làm thay |
|---|---|---|
| Thêm khoá `cum_giong_ai`, `cam_an_toan` vào 5 tệp KB | Không dòng mã nào đọc; `kiem_nl1()` chỉ gọi lại `kiem_sat()` | KB tách ba khoá, mã đọc thật: `tuvi_doi_song_kb.cum_giong_ai()` / `cam_an_toan()` / `tang_2()`, `nl1.py` |
| "Tầng 2 nới có điều kiện" | Chỉ xoá từ khỏi danh sách cấm — không gì kiểm điều kiện | `kiem_tang_2` (test, mọi mảng) + `chan_tang_2` (lọc lúc chạy, Tử vi + Bát tự) |
| Viết lại 27 câu tóm tắt KB Bát tự "sắc hơn" | Câu cố định theo mức, thêm chi tiết lá số không tính ("sai sếp", "hùn hạp miệng") — ba người khác nhau nhận cùng câu; trẻ 10 tuổi nhận lời "sếp", "đối tác"; mức Thuận lợi câu nào cũng "nhưng…" | Câu tóm tắt dựng từ hộp của chính lá số (ý 1); câu KB cũ giữ làm mốc so |
| Mở "vật phẩm" cả trong luận giải | Chủ dự án: mở chữ, không gợi ý mua | Mở chữ; `nl1.goi_y_mua` chặn mọi lời mời mua / thỉnh / vật phẩm hứa đổi vận |
| Mở "điềm xấu, vận rủi" (Tarot), "tướng xấu, tướng nghèo" (Nhân tướng) | Ngoài danh sách Tầng 2 của NL-1 | Giữ cấm |

## 2. Ba tầng

- **Tầng 3** `cum_giong_ai` — văn mẫu AI (hành trình, năng lượng vũ trụ, chìa khoá vàng…): chặn mọi chỗ.
- **Tầng 1** `cam_an_toan` + `sach_ghi._CAM_SAT` + bộ kiểm AI — chết, yểu, định mệnh, "bạn sẽ", chắc chắn, bùa, giải hạn,
  cúng sao, lô đề, bệnh hiểm nghèo, đoán thai, và **"phá sản"**: chặn mọi chỗ.
- **Tầng 2** `tang_2` — khắc, xung khắc, hình khắc, ly hôn, ly dị, hai lần đò, đổ vỡ, người thứ ba, ngoại tình, hao tài,
  chịu thiệt, sa sút, nợ nần, tai nạn, kiện tụng, thế xấu, hạn nặng, đại hạn nặng / xấu, vận
  xấu, năm xấu. **Được nói chỉ khi**: nằm trong thân một hộp có `can_cu` (thế lá số / câu sách) và `huong_xu_ly` (việc nên
  làm), người đọc từ 16 tuổi. **Không bao giờ** ở tiêu đề chương / hộp, câu tóm tắt chương, thân bài, lời mời chương khoá,
  tiêu đề "Điều quan trọng nhất", tên dòng khung "Cần lưu ý", bài cho cha mẹ đọc hộ.
- "va chạm", "thị phi", "tranh chấp" đã có sẵn trong tiêu đề hộp được duyệt (đo 120 lá), "bất lợi", "trắc trở", "mất tiền"
  có trong lời / câu hỏi đã duyệt (Tử Bình Chân Thuyên tóm ý, câu hỏi "Luận theo câu hỏi") → giữ ngoài Tầng 2.
- Câu tóm tắt dựng từ hộp chỉ ở bài **Luận giải toàn bộ**: hỏi đáp, Chân dung tổng hợp, Nhà Tôi mượn chương vẫn dùng câu KB
  (câu từ hộp đứng một mình trong câu trả lời dễ lạc ý câu hỏi — test hỏi đáp "thi cử", "nhà chồng" bắt được).
- Chỗ không xét được vị trí (lời nhắc AI, bộ kiểm "cấm khi nguồn không có", thẻ gợi ý ngắn) dùng `cum_cam_ai()` = hợp ba tầng:
  AI chỉ giữ từ Tầng 2 khi chính nguồn đã có.

## 3. Sắc bằng chính lá số (pilot Bát tự)

1. **Câu tóm tắt chương từ hộp** (`doi_song_khuon.tom_tu_hop`): điểm mạnh nặng nhất + chỗ dễ vấp nặng nhất của chính chương
   (bỏ hộp mức chung `.muc.`, ý bổ sung, "năm nên chú ý", hoàn cảnh, hộp đang xem lại / gập). Thuận lợi: "Đây là mảng thuận
   của bạn: …" (chỉ thêm "Chỉ cần giữ một điều" khi thật sự có hộp lưu ý); Cân bằng: "Hai mặt rõ: …; còn chỗ dễ vấp là …";
   Cần lưu ý: "Mảng này cần bạn chủ động: …" + điểm tựa (câu "Nên …" của hộp không chép lên — thân bài đoạn đầu = câu
   tóm tắt và thân bài không chép hộp; việc nên làm nằm ngay trong hộp bên dưới). Không thêm dữ kiện ngoài tiêu đề /
   việc của hộp. Áp cho Công việc, Tiền bạc, Tình cảm, Gia đình, Học, Bạn bè; Sức khoẻ (tiêu đề là nhãn cố định, SK-1) và
   Năng lượng giữ câu KB. Bài cho trẻ < 16 giữ câu KB.
2. **Tương phản** (`tuong_phan`, chương 1): "Mảng mạnh nhất" (chương Thuận lợi có điểm mạnh nặng nhất) · "Mảng cần để tâm
   nhất" (chương Cần lưu ý có chỗ vấp nặng nhất). Không có chương Thuận lợi thì không bịa. Chỉ tên chương + mức + một tiêu
   đề hộp — giống lời mời chương khoá, thân chương khoá không xuống trình duyệt (SAO-2).
3. **Hai lượt ngôn ngữ**: hộp được chọn theo bản Việt (`quyet`), bản Anh dùng đúng cùng hộp → cùng mã kiểm chứng.

## 4. Đo trước khi nhân rộng

- Mỗi câu tóm tắt có phiếu "Đúng với mình": `ds.bt.<chương>.tom.hop.<mức>` (dựng từ hộp) hoặc `ds.bt.<chương>.tom.kb.<mức>`
  (câu KB cũ). Không migration (regex 0017 nhận).
- Công tắc `/quan-tri/cai-dat` → "Bát tự: câu tóm tắt chương dựng từ lá số" (`luan_giai.tom_tat_hop.battu`, mặc định bật).
  Muốn có mốc so: tắt 2 tuần (thu phiếu `.tom.kb.`), bật 2 tuần (`.tom.hop.`), so ở `/quan-tri/hoc` cùng
  `reading_completed{mo_dun=battu}` và tỉ lệ mở khoá.
- Ngưỡng nhân rộng sang Tử vi (đợt 2): mỗi nhóm ≥ 100 phiếu, tỉ lệ "Đúng" của `.tom.hop.` cao hơn `.tom.kb.` ≥ 5 điểm và
  tỉ lệ đọc hết không giảm.

## 5. Các đợt sau (chưa làm — cần duyệt từng đợt)

- **Đợt 2**: `tom_tu_hop` + `tuong_phan` cho Tử vi (khi số pilot đạt); viết thân hộp dùng Tầng 2 ở chỗ KB đang nói vòng
  (vd "Kiếp Tài lộ" → "dễ hao tài khi góp vốn miệng"), mỗi câu kèm căn cứ + việc.
- **Đợt 3**: Trung Châu / Lương 672 / Tam Yếu đối chiếu nguyên văn rồi mới nới (như ghi chú #446); Thần số, Tarot, Nhân
  tướng theo cùng khuôn.
- Đã biết, ngoài phạm vi: bài cho trẻ < 16 của Bát tự còn vài hộp lời người lớn (vd "Việc kiếm tiền lấn thời gian gia đình"
  ở chương Gia đình) — có từ trước NL-1, nên rà riêng; Tarot nghĩa Mathers còn chữ "phá sản" (dịch "bankruptcy" của sách) ở
  trang lá bài.

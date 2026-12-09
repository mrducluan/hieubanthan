# Chiêm tinh: kho tri thức đã có, vừa nạp và cần anh gửi thêm (CT-DB, 2026-12-09)

## 1. Câu hỏi của anh: chiêm tinh có "đoán được vận mệnh tài chính, tương lai" không?

Trả lời thẳng: chiêm tinh phương Tây **không đoán sự việc** (trúng tiền, mất việc, gặp ai). Thứ nó làm được, có phương
pháp rõ ràng và tất định, là **chỉ ra thời điểm và mảng đời đang được "kích"**:

- Mộc tinh đi qua nhà 2 / 8 / 10 của lá gốc → tháng "mở rộng" cho tiền / tiền chung / công việc.
- Thổ tinh đi qua các nhà đó, hoặc chạm vuông / đối xung vào điểm gốc → tháng "nên chú ý hơn".
- Năm hạn (profection) → năm nay trọng tâm rơi vào nhà nào, hành tinh nào "làm chủ năm".
- Điểm Phúc (Lot of Fortune) → sách cổ dùng để xem chỗ của cải dễ chảy về.

Hệ thống trình bày đúng như vậy: **nhịp để lên kế hoạch** ("Mở rộng" / "Sắp xếp lại" / "Hai mặt" / "Bình thường"), luôn kèm
việc cụ thể và câu ranh giới ("không phải lời khuyên đầu tư") — theo CY-1, không phán "sẽ phá sản / sẽ giàu".

## 2. Vừa làm trong PR này (engine tự tính, KB ban biên tập tự viết — nháp chờ anh duyệt)

| Phần | Phương pháp | Nguồn phương pháp |
|---|---|---|
| 5 mảng đời sống (tiền bạc, công việc, tình cảm, gia đình, học hành – đi xa) | nhà của mảng → chủ tinh cổ điển → chủ tinh đang ở cung / nhà nào; hành tinh trong nhà; hành tinh chủ đề | truyền thống (chủ tinh lấy đúng bảng Vượng địa Ptolemy đã có) |
| Lịch nhịp 12 tháng × 5 mảng | Mộc / Thổ tinh qua nhà gốc (ngày 15 mỗi tháng) + các lần hành tinh chậm chạm đúng góc vào điểm của mảng | luật công khai ghi đầu `luangiai/chiem_tinh_du_bao.py` |
| Mốc chạm đúng 12 tháng | thời điểm THẬT Mộc, Thổ, Thiên Vương, Hải Vương, Diêm Vương đi qua đúng góc chiếu với Mặt Trời, Mặt Trăng, Kim tinh, ASC, MC, chủ tinh các mảng (nghịch hành → nhiều lần) | dùng lại hàm tìm lần đi qua của vận hạn (một bộ tính) |
| Năm hạn | tuổi tròn n → nhà (n mod 12) + 1 tính trọn cung từ ASC | Vettius Valens, *Anthology* IV |
| Điểm Phúc | ngày: ASC + Mặt Trăng − Mặt Trời; đêm: ASC + Mặt Trời − Mặt Trăng | Ptolemy, *Tetrabiblos* III.10 |
| Dáng bản đồ | đếm hành tinh theo nhà, bán cầu trên / dưới, Đông / Tây; cân bằng góc êm / căng | truyền thống |

KB mới: `engine/app/kb/data/chiem_tinh_du_bao_kb.json` (+ bản Anh `en/`), sổ độ tin ghi `nhap_ai_cho_duyet` — **anh đọc
duyệt thì chuyển `bien_tap`** (sửa dòng trong `engine/app/kb/do_tin.py` + test `test_do_tin_kb.py`).

## 3. Còn thiếu để luận sâu hơn — em đề xuất, theo thứ tự lợi ích

| # | Thiếu gì | Lợi cho người dùng | Làm được ngay không? |
|---|---|---|---|
| A | **Lời riêng hành tinh × nhà** (10 × 12 = 120 câu) — hiện mỗi nhà chỉ một câu chung cho mọi hành tinh | bài đọc bản đồ gốc riêng hơn hẳn | viết được (ban biên tập), nhưng nên có sách đối chiếu (Alan Leo) |
| B | **Lời riêng cặp hành tinh × góc chiếu** (~45 cặp × 5 góc) — hiện chỉ lời chung theo loại góc | ma trận góc chiếu có nội dung thật | như A |
| C | **Tiến trình thứ cấp** (secondary progressions: một ngày sau sinh = một năm đời) — Mặt Trăng tiến qua nhà, Mặt Trời tiến đổi cung | dự báo 2–3 năm mượt, rất hợp mảng "tương lai" | phép tính tự làm được (lịch thiên văn có sẵn); lời cần sách |
| D | **Zodiacal releasing** từ Điểm Phúc / Điểm Tinh thần (Valens) — kỹ thuật thời vận nghề nghiệp, tiền bạc | trả lời "giai đoạn nào trong đời tiền / sự nghiệp lên" | phép tính tự làm được; cần đối chiếu bảng năm của Valens |
| E | **Firdaria** (chủ thời kỳ kiểu Ba Tư) | các giai đoạn đời 7–13 năm | cần bảng nguồn (Bonatti / Lilly) |
| F | **Ranh giới (terms/bounds) và mặt (faces)** để chấm phẩm giá đủ 5 bậc | phẩm giá đúng cổ điển hơn | cần bảng nguồn — có trong Lilly |
| G | **Định tinh** (Regulus, Spica, Aldebaran…) chạm điểm gốc | chi tiết "dấu ấn" của lá số | cần bảng toạ độ + lời (Robson 1923) |
| H | **Mặt Trăng mới / nhật nguyệt thực** rơi vào nhà gốc | mốc từng tháng / nửa năm | phép tính tự làm được |

## 4. Sách cần anh gửi (bản PDF / link tải) để em nạp

Phạm vi công cộng — em nạp được nguyên văn vào `engine/fixtures/nguon/` (máy phiên này chặn archive.org / gutenberg /
sacred-texts nên em không tự tải được):

1. **William Lilly — *Christian Astrology* (1647)**, quyển II–III: chủ tinh nhà, nhà 2 (tiền), nhà 10, bảng ranh giới / mặt (cho A, E, F).
2. **Ptolemy — *Tetrabiblos*, bản dịch J. M. Ashmand (1822)**: quyển III–IV (của cải, nghề nghiệp, Điểm Phúc) — để đối chiếu nguyên văn phần đã dùng.
3. **Alan Leo — *The Progressed Horoscope* (1906)** và ***How to Judge a Nativity* (1903)** (cho A, B, C).
4. **Vivian Robson — *The Fixed Stars and Constellations in Astrology* (1923)** (cho G).
5. **Sepharial — *Manual of Astrology* (1898)** (lối dự báo bằng hướng dẫn / directions).
6. **Max Heindel — *The Message of the Stars* (1918)** (lời hành tinh × nhà, × cung — tham khảo thêm).

Còn bản quyền — chỉ **rút ý, viết lại hoàn toàn** (quy tắc hai chế độ sách hiện đại), anh gửi bản đọc để em rút quy tắc:

7. Vettius Valens — *Anthology*, bản dịch Mark Riley (2010) — cho D (zodiacal releasing), năm hạn.
8. Robert Hand — *Planets in Transit* — cho lời hành tinh chậm × điểm gốc.
9. Chris Brennan — *Hellenistic Astrology* (2017) — đối chiếu năm hạn, Điểm Phúc, releasing.

Gửi cách nào cũng được (Drive như các đợt trước). Em ưu tiên **1 → 3 → 7**: đủ để làm A, B, C, D — bốn phần nâng chất
lượng luận giải nhiều nhất.

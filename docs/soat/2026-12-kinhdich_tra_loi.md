# Soát `kinhdich_tra_loi.json` — phần lời Việt còn lại (2026-12-15)

Phạm vi: mọi trường của tệp **trừ** `sach_cau_truc` (52 câu, chủ dự án đọc duyệt ở ĐO-7).
Gồm 384 nhãn xu hướng hào (`hao_xu_huong`), bảng nhãn, mẫu câu trả lời, vai, Thế – Ứng, trạng thái phía người kia,
điều cần gỡ, dụng thần theo việc, thế chung của quẻ, câu sách theo việc.

## Cách soát

- Lượt 1 (agent đọc Kinh Dịch): xét từng hào trong 384 hào — nhãn có khớp chữ đoán và cảnh của chính lời hào
  (nguyên văn Chu Dịch Truyện Nghĩa) không. Nhãn hẹp hơn lời hào mà không ngược thì giữ.
- Lượt 2 (agent soát lời): ~150 câu lời Việt đối chiếu luật dự án (không phán, không đoán lòng người khác,
  không quyết thay, giọng đời thường) và đối chiếu nghĩa với câu Hán đi kèm (Tăng San Bốc Dịch, Hoàng Kim Sách).
- Claude đọc lại từng đề xuất, sửa cả bản phủ `en/` cho cùng nghĩa, chạy test + dựng lại golden.
- Chủ dự án giao soát và duyệt trước ("làm tiếp đi em, anh duyệt nhé", 2026-12-15); bảng mọi câu đổi dưới đây.

## Nhãn hào đã đổi (8 / 384)

| Hào | Cũ → mới | Căn cứ |
|---|---|---|
| 2.4 | tien → giu | 括囊，无咎无譽 — thắt miệng túi, giữ kín |
| 12.3 | cho → than_trong | 包羞 — chứa điều hổ thẹn |
| 13.6 | than_trong → giu | 同人于郊，无悔 — không hối, không có dấu nguy |
| 16.5 | giu → than_trong | 貞疾，恆不死 — giữ trong thế yếu kéo dài |
| 47.6 | tien → tien_giu | 曰動悔，有悔，征吉 — tự xét rồi mới đi |
| 49.3 | cho → than_trong | 征凶，貞厲 |
| 61.4 | tien → giu | 月幾望，馬匹亡，无咎 — thu mình giữ chính |
| 62.4 | cho → than_trong | 往厲必戒 |

Mười hào còn phân vân (1.4, 3.1, 4.6, 6.1, 7.4, 33.4, 33.6, 36.4, 52.2, 58.6, 64.3) **giữ nguyên** — chữ hào có
hai vế, nhãn hiện tại không ngược vế nào. Nhãn chỉ đổi lời; mức và mã kiểm chứng kẹp theo mức nên không đổi.

## Lời đã sửa

| Khoá | Lý do |
|---|---|
| `trang_thai_nguoi_kia.dong`, `.tuan_khong`, `.nguyet_pha` | bỏ "lòng", "dồn tâm" — quẻ không đọc lòng người khác, chỉ nói thế phía ấy |
| `the_ung.ung_sinh_the` | bỏ "có ý đỡ bạn" (gán ý định) → "thế đang nghiêng về phía {nguoi} đỡ bạn" |
| `the_ung.the_sinh_ung` | câu lủng củng → "phía {nguoi} đang ở thế nhận" |
| `kieu_cau.khi_nao.cau_dau.dieu_kien` | "Sẽ tới" (phán) → "Có thể tới" |
| `kieu_cau.cach_lam.cau_dau.*` | "Cách đúng" → "Cách hợp" (không quyết thay) |
| `xu_huong.ket.y` | "cố kéo thêm là hỏng" → "dễ hao công" |
| `can_go.nhap_mo` | "bị giam" → "bị kẹt (nhập mộ)" |
| `dung_than_viec.tien_no.ten_ky` | Huynh Đệ là hao tài / tranh phần, không phải "người nợ" |
| `dung_than_viec.khac.ten` | hào Ứng là phía bên kia, không phải "việc được hỏi" |
| `sach_xua_viec.nhom.that_thoat.y` | bỏ ý không có trong câu sách 要識其中之得失須詳卦上之妻財 |
| `sach_xua_viec.nhom.vay_muon.y` | thêm vế 世逢兄何須開口, vế cuối đủ hai điều kiện 子興財發 |
| `sach_xua_viec.nhom.thi_cu.y` | "dấu đỗ cao" → "có thể mong thứ hạng cao" (堪期) |

Không đổi: tinh_chat_que (7 lời khớp câu Hán), các nhóm câu sách khác, dụng thần các việc còn lại.
Ghi lại, chưa sửa: tình cảm / hôn nhân lấy hào Ứng là cách giản lược (Tăng San xem Thê Tài / Quan Quỷ);
câu sách «創造宮室» (dựng nhà) đang gắn cả việc mua nhà.

# DUYET-6 — soát `tuvi_phi_hoa_kb`, `chu_y_kb`, `suc_khoe_kb` (2026-12-16)

Chủ dự án giao soát ba tệp và duyệt luôn (2026-12-16). Đo độ phơi (1.000 lá Luận giải + hỏi đáp mẫu): câu hiện trong
chương trả Sao — `tuvi_phi_hoa_kb` 248, `chu_y_kb` 35, `suc_khoe_kb` 27; ngoài ra ba tệp còn hiện ở khối miễn phí trên
/tu-vi (Đường bay tứ hoá, Nhịp 3 tháng), Xem lá số 2 người, Định giờ sinh, Bản đồ con số, Nhà của bạn, Thời gian tới.

## Quy trình

- Vòng 1: bảy lượt đọc độc lập (1.211 chuỗi) → 38 đề xuất sửa lời, 46 chỗ nghi.
- Vòng 2: một người phản biện 38 đề xuất không thấy lý do vòng 1 (27 đồng ý · 7 viết lại · 4 bác); một người tìm bằng
  chứng cho 46 chỗ nghi (16 sửa kho · 9 sửa mã · 17 giữ · 4 hỏi).
- Chủ dự án chọn (2026-12-16): lời người lớn không sai thì **giữ nguyên lời**; chỗ lời người lớn tới bài trẻ dưới 16 tuổi
  thì sửa **mã** + thêm lời riêng cho trẻ (ô `nho`), không làm nhạt lời người lớn. 9 câu Nhịp 3 tháng vòng soát định
  viết trung tính ("cấp trên", "góp vốn", "bảo lãnh", "đối tác"…) đã hoàn lại nguyên văn.

## Sửa mã (TUOI-16 — người chưa đủ 16 tuổi tròn)

| Chỗ | Trước | Sau |
|---|---|---|
| Nhịp 3 tháng (`tuvi_nhip_3_thang.lap`, cả API /nhip-3-thang) | chỉ bỏ hộp khi chính cung tháng là Phu Thê / Tử Nữ (ở báo cáo); khối /tu-vi không lọc | tự xét tuổi tròn ở ngày xem: không hộp / tiêu đề / chủ đề về Phu Thê, Tử Nữ; Tài Bạch, Quan Lộc, Điền Trạch, Phụ Mẫu, Huynh Đệ, Nô Bộc, Thiên Di đọc ô `nho` |
| Đường bay tứ hoá (`/v1/tuvi/phi-hoa`) | không lọc | không thẻ đi / đến Phu Thê, Tử Nữ; không chuỗi Kỵ chuyển Kỵ |
| Định giờ sinh | hỏi chuyện đôi lứa, công việc, thu nhập cả năm người ấy còn nhỏ | bỏ câu Phu Thê, Tử Nữ, Quan Lộc, Tài Bạch ở năm chưa đủ 16 tuổi (tính ở Tết) |
| Tên bệnh SK-2 trong bài Tử vi / Bát tự | "cao huyết áp, mỡ máu cao", "thoái hoá khớp" tới bài trẻ | bài trẻ chỉ còn phần cơ thể + đi khám (`suc_khoe_kb.khong_benh`) |
| Hộp "Năm nên chú ý" Tử vi | cổng tuổi = tuổi mụ − 1 | tuổi tròn |

Thêm: Nhịp 3 tháng — lời "Nên làm" theo mức tháng chỉ khi chính cung tháng là chỗ Lộc / Kỵ tháng vào hay chiếu (mức
tháng không đổi, mã kiểm chứng không đổi); "…, nối tiếp tháng trước" chỉ khi trùng đúng tháng liền trước, trùng tháng xa
hơn thì nói "giống tháng …".

## Ba chỗ chủ dự án giao em quyết (2026-12-16)

- **Nhãn cung phát trong Đường bay — sửa.** Phi tinh đọc cung PHÁT theo cái nó cho ra, không theo mảng đời sống: Tật Ách
  là thân thể, sức lực ("Tật Lộc nhập Tài" = kiếm tiền bằng sức mình), Tử Nữ còn là học trò, người dưới, việc làm chung,
  Phúc Đức là sở thích, cách hưởng. Trước: "Chuyện sức khoẻ dễ thành nguồn thu". Nay: "Sức lực, thể trạng của bạn dễ thành
  nguồn thu" (`tuvi_phi_hoa._NGUON`, chỉ cung phát; cung đích giữ tên mảng đời sống). Bản Anh vốn đã dùng nhãn khác, không đổi.
- **Mảng gia đạo — sửa: chấm theo cung Phụ Mẫu thay Tử Nữ.** Câu hỏi đổ về mảng này là bố mẹ, anh em, gia đình (`hoidap/mo_dau.py`);
  con cái đã có mảng riêng chấm Tử Nữ; bên Bát tự mảng này đọc trụ tháng (gốc gác). Chấm Tử Nữ còn làm bài của trẻ dưới 16
  tuổi có "năm nên chú ý chuyện trong nhà" vì cung con cái của chính đứa trẻ. Đổi cung chấm làm đổi năm được gắn "nên chú ý"
  của mảng này (có chủ đích).
- **Mắt — sửa: chuyển từ Hoả sang Mộc.** Kho ghi nguồn hệ cơ quan theo hành là Hoàng Đế Nội Kinh, mà Nội Kinh xếp mắt vào
  Can – Mộc («肝開竅於目»; Hoả khai khiếu ở lưỡi). Xếp mắt vào Hoả là cách của một số sách mệnh lý / Thuyết quái «離為目»,
  không phải nguồn đang ghi. Nay Hoả = tim mạch, huyết áp; Mộc = gan, mật, gân cơ và mắt. Mắt theo sao Tử vi (Thái Dương,
  Thái Âm) không đổi.

## Giữ, không sửa (có lý do)

- Lời Đường bay Phu Thê / Tử Nữ giả định đã có vợ / con (đúng học thuyết, người lớn đọc; trẻ đã lọc).
- Câu mẫu "nên chú ý sức khoẻ bản thân hơn": đúng nguyên văn SK-1.
- ~100 mục không chỗ dùng (`vai_tro_sao`, `phoi_hop_phai`, `hoa/*`, `phi_tinh_xem`…): không tới người dùng.

## Bảng câu đổi (bản Việt)

| Tệp | Đường dẫn | Cũ | Mới |
|---|---|---|---|
| tuvi_phi_hoa_kb | `khai_niem/hop_tham/giai_thich` | Lấy can năm sinh của người kia cho bay bốn hoá vào lá số của bạn, để xem họ thường chạm vào mảng đời nào của bạn. Phần này chỉ mô tả mảng hai người dễ gặp nhau, không chấm điểm hợp hay khắc. | Lấy can năm sinh của người kia cho bay bốn hoá vào lá số của bạn, để xem họ thường chạm vào mảng đời nào của bạn. Đường bay chỉ mô tả mảng hai người dễ gặp nhau; điểm hợp – khắc 0–100 là phần riêng, chỉ để tham khảo. |
| tuvi_phi_hoa_kb | `phi_vao_cung/Lộc/Tật Ách/y` | {Chu_tu} làm bạn thấy khoẻ và thoải mái, nhưng vui quá dễ khiến giờ ăn ngủ lệch đi. | {Chu_tu} làm bạn thấy dễ chịu, thoải mái hơn, nhưng vui quá dễ khiến giờ ăn ngủ lệch đi. |
| tuvi_phi_hoa_kb | `phi_vao_cung/Quyền/Tử Nữ/viec_nen_lam` | Giao cho con một phần việc trong {chu_tu} và để con tự chọn cách làm. | Trong {chu_tu}, nếu có việc liên quan tới con cái hay học trò, nói rõ điều bạn mong rồi để họ tự chọn cách làm. |
| tuvi_phi_hoa_kb | `mau_duong_bay/2/tieu_de` | Tiền đến rồi tự đi | Tiền dễ đi theo quyết định vội |
| tuvi_phi_hoa_kb | `mau_duong_bay/5/theo_cung_phat/Mệnh/nghia` | Mỗi lần ra ngoài, vào chỗ mới, bạn tự đặt nhiều áp lực lên mình; về nhà thường thấy mệt hơn người khác. | Mỗi lần ra ngoài, vào chỗ mới, bạn tự đặt nhiều áp lực lên mình; về nhà dễ thấy mệt hơn mình tưởng. |
| tuvi_phi_hoa_kb | `mau_duong_bay/5/theo_cung_phat/Tật Ách/nghia` | Đi xa, đổi chỗ ở, lệch giờ dễ làm bạn mệt hơn người khác; sức bạn hợp nhịp ổn định. | Đi xa, đổi chỗ ở, lệch giờ dễ làm nhịp ăn ngủ của bạn xáo trộn; bạn hợp giữ nhịp sinh hoạt ổn định. |
| tuvi_phi_hoa_kb | `mau_duong_bay/13/tieu_de` | Tự lo trong chuyện đôi lứa | Chuyện đôi lứa dễ tự sinh vướng |
| tuvi_phi_hoa_kb | `mau_duong_bay/13/nghia` | Bạn dễ tự suy diễn, tự giữ cảm xúc trong chuyện tình cảm; vướng thường đến từ điều chưa nói ra. | Chuyện tình cảm của bạn dễ tự sinh trục trặc: người ấy hay giữ trong lòng, cảm xúc hai người lên xuống mà chưa nói ra. |
| tuvi_phi_hoa_kb | `nhip_3_thang/ly_do/loc_nhap_cung_chinh` | Hoá Lộc của tháng bay vào cung {cung} qua sao {sao}: mảng bạn đang để ý có thêm cơ hội. | Hoá Lộc của tháng bay vào cung {cung} qua sao {sao}: chuyện thuộc cung này có thêm cơ hội trong tháng. |
| tuvi_phi_hoa_kb | `nhip_3_thang/cung_thang/Huynh Đệ/muc/can_than/nho/nen_lam` | — | Cho anh chị em, bạn thân mượn đồ thì nói rõ khi nào trả. Có chuyện không vui thì nói thẳng, nói nhỏ nhẹ. |
| tuvi_phi_hoa_kb | `nhip_3_thang/cung_thang/Phu Thê/muc/binh/nen_lam` | Hỏi han mỗi ngày, cùng làm việc nhà, nhớ những ngày đáng nhớ của hai người. Chưa cần quyết định gì lớn. | Quan tâm nhỏ mỗi ngày, nhớ những ngày đáng nhớ của hai người; đang một mình thì cứ giữ nhịp gặp gỡ. Chưa cần quyết định gì lớn. |
| tuvi_phi_hoa_kb | `nhip_3_thang/cung_thang/Tài Bạch/muc/thuan/nho/ket_luan` | — | Tháng thuận để tập giữ tiền tiêu vặt |
| tuvi_phi_hoa_kb | `nhip_3_thang/cung_thang/Tài Bạch/muc/thuan/nho/viec` | — | Tập để dành một khoản nhỏ |
| tuvi_phi_hoa_kb | `nhip_3_thang/cung_thang/Tài Bạch/muc/thuan/nho/nen_lam` | — | Có tiền mừng hay tiền tiêu vặt thì để riêng một phần ngay. Hợp tập ghi lại mình đã tiêu vào việc gì. |
| tuvi_phi_hoa_kb | `nhip_3_thang/cung_thang/Tài Bạch/muc/binh/nho/ket_luan` | — | Tháng đều nhịp, hợp tập tiêu tiền có kế hoạch |
| tuvi_phi_hoa_kb | `nhip_3_thang/cung_thang/Tài Bạch/muc/binh/nho/viec` | — | Ghi lại các khoản đã tiêu |
| tuvi_phi_hoa_kb | `nhip_3_thang/cung_thang/Tài Bạch/muc/binh/nho/nen_lam` | — | Ghi lại khoản tiêu trong tuần, bớt một món ăn vặt hay đồ chơi chưa cần. Chưa cần mua món gì lớn. |
| tuvi_phi_hoa_kb | `nhip_3_thang/cung_thang/Tài Bạch/muc/can_than/nho/ket_luan` | — | Tháng nên giữ kỹ tiền và đồ dùng |
| tuvi_phi_hoa_kb | `nhip_3_thang/cung_thang/Tài Bạch/muc/can_than/nho/viec` | — | Cẩn thận với tiền và đồ đắt |
| tuvi_phi_hoa_kb | `nhip_3_thang/cung_thang/Tài Bạch/muc/can_than/nho/nen_lam` | — | Hỏi cha mẹ trước khi mua món đắt hay cho bạn mượn tiền. Cất kỹ điện thoại, ví và đồ dùng học tập. |
| tuvi_phi_hoa_kb | `nhip_3_thang/cung_thang/Thiên Di/muc/thuan/nho/nen_lam` | — | Hợp đi tham quan, dự hoạt động ngoài trường, làm quen bạn mới qua người mình tin. |
| tuvi_phi_hoa_kb | `nhip_3_thang/cung_thang/Thiên Di/muc/binh/nho/nen_lam` | — | Đi đâu cũng lên lịch trước, giữ liên lạc với gia đình. Chưa cần đổi chỗ học hay lớp học thêm. |
| tuvi_phi_hoa_kb | `nhip_3_thang/cung_thang/Thiên Di/muc/can_than/nho/nen_lam` | — | Đi đâu thì báo cha mẹ, kiểm tra lịch trình và thời tiết trước. Lời rủ rê của người mới quen nên hỏi người lớn. |
| tuvi_phi_hoa_kb | `nhip_3_thang/cung_thang/Nô Bộc/muc/can_than/nho/nen_lam` | — | Ghi lại ai mượn gì, hẹn khi nào trả. Cho bạn mượn đồ hay tiền tháng này nên hỏi cha mẹ trước. |
| tuvi_phi_hoa_kb | `nhip_3_thang/cung_thang/Quan Lộc/muc/thuan/nho/ket_luan` | — | Tháng thuận cho việc học |
| tuvi_phi_hoa_kb | `nhip_3_thang/cung_thang/Quan Lộc/muc/thuan/nho/viec` | — | Nhận thêm việc ở lớp, ở trường |
| tuvi_phi_hoa_kb | `nhip_3_thang/cung_thang/Quan Lộc/muc/thuan/nho/nen_lam` | — | Xung phong làm bài thuyết trình, tham gia một hoạt động ở trường. Công sức tháng này dễ được thầy cô nhìn thấy. |
| tuvi_phi_hoa_kb | `nhip_3_thang/cung_thang/Quan Lộc/muc/binh/nho/ket_luan` | — | Tháng đều nhịp, hợp học chắc phần đang có |
| tuvi_phi_hoa_kb | `nhip_3_thang/cung_thang/Quan Lộc/muc/binh/nho/viec` | — | Ôn chắc bài đang học |
| tuvi_phi_hoa_kb | `nhip_3_thang/cung_thang/Quan Lộc/muc/binh/nho/nen_lam` | — | Làm xong bài tập còn tồn, sắp lại góc học và lịch học tuần. Chưa cần đổi lớp học thêm hay đổi cách học. |
| tuvi_phi_hoa_kb | `nhip_3_thang/cung_thang/Quan Lộc/muc/can_than/nho/ket_luan` | — | Tháng học hành nên chậm mà chắc |
| tuvi_phi_hoa_kb | `nhip_3_thang/cung_thang/Quan Lộc/muc/can_than/nho/viec` | — | Học chậm mà chắc |
| tuvi_phi_hoa_kb | `nhip_3_thang/cung_thang/Quan Lộc/muc/can_than/nho/nen_lam` | — | Đọc kỹ đề, soát lại bài trước khi nộp. Thấy đuối thì nói với thầy cô, cha mẹ sớm, đừng để dồn tới gần kỳ thi. |
| tuvi_phi_hoa_kb | `nhip_3_thang/cung_thang/Điền Trạch/muc/thuan/nho/ket_luan` | — | Tháng thuận để chăm góc riêng trong nhà |
| tuvi_phi_hoa_kb | `nhip_3_thang/cung_thang/Điền Trạch/muc/thuan/nho/viec` | — | Dọn, sắp lại góc học, góc ngủ |
| tuvi_phi_hoa_kb | `nhip_3_thang/cung_thang/Điền Trạch/muc/thuan/nho/nen_lam` | — | Sắp lại bàn học, tủ đồ của mình; phụ cha mẹ một việc nhà. Không khí trong nhà tháng này dễ vui. |
| tuvi_phi_hoa_kb | `nhip_3_thang/cung_thang/Điền Trạch/muc/binh/nho/ket_luan` | — | Tháng đều nhịp, hợp giữ nếp trong nhà |
| tuvi_phi_hoa_kb | `nhip_3_thang/cung_thang/Điền Trạch/muc/binh/nho/viec` | — | Giữ nếp sinh hoạt ở nhà |
| tuvi_phi_hoa_kb | `nhip_3_thang/cung_thang/Điền Trạch/muc/binh/nho/nen_lam` | — | Dọn một góc nhà, ăn bữa tối cùng cả nhà, giữ giờ ngủ đều. Tháng này không cần thay đổi gì lớn. |
| tuvi_phi_hoa_kb | `nhip_3_thang/cung_thang/Điền Trạch/muc/can_than/nho/ket_luan` | — | Tháng trong nhà nên nhường nhịn |
| tuvi_phi_hoa_kb | `nhip_3_thang/cung_thang/Điền Trạch/muc/can_than/nho/viec` | — | Nói nhỏ nhẹ với người nhà |
| tuvi_phi_hoa_kb | `nhip_3_thang/cung_thang/Điền Trạch/muc/can_than/nho/nen_lam` | — | Có bất đồng với anh chị em hay cha mẹ thì nói nhỏ nhẹ, từ từ. Giữ gìn đồ đạc trong nhà, cẩn thận điện nước. |
| tuvi_phi_hoa_kb | `nhip_3_thang/cung_thang/Phụ Mẫu/muc/thuan/nho/ket_luan` | — | Tháng cha mẹ, thầy cô dễ nâng đỡ |
| tuvi_phi_hoa_kb | `nhip_3_thang/cung_thang/Phụ Mẫu/muc/thuan/nho/nen_lam` | — | Hợp hỏi thầy cô chỗ chưa hiểu, nộp hồ sơ, đi thi. Cha mẹ tháng này dễ giúp bạn một tay. |
| tuvi_phi_hoa_kb | `nhip_3_thang/cung_thang/Phụ Mẫu/muc/can_than/nho/nen_lam` | — | Bài kiểm tra, giấy tờ nộp trường thì soát kỹ. Bất đồng với cha mẹ hay thầy cô thì chọn lúc bình tĩnh mới nói. |
| tuvi_phi_hoa_kb | `nhip_3_thang/cung_thang/Phụ Mẫu/chu_de_nho` | — | Tháng này chuyện cha mẹ, thầy cô và giấy tờ học hành được nhắc tới. |
| tuvi_phi_hoa_kb | `nhip_3_thang/loc_dich/Tật Ách/noi_dung` | Cơ thể dễ lấy lại sức sau những ngày mệt, hợp bắt đầu thói quen tốt; tinh thần thoải mái hơn. | Tháng hợp nghỉ bù sau những ngày mệt và bắt đầu một thói quen tốt; tinh thần dễ thoải mái hơn. |
| tuvi_phi_hoa_kb | `nhip_3_thang/loc_dich/Phụ Mẫu/nho/tieu_de` | — | Cha mẹ, thầy cô nâng đỡ |
| tuvi_phi_hoa_kb | `nhip_3_thang/loc_dich/Phụ Mẫu/nho/noi_dung` | — | Cha mẹ, thầy cô dễ giúp đỡ; giấy tờ, thi cử dễ thông. |
| tuvi_phi_hoa_kb | `nhip_3_thang/ky_dich/Nô Bộc/nho/huong_xu_ly` | — | Làm nhóm thì ghi rõ phần việc của từng bạn; cho bạn mượn đồ hay tiền thì hỏi cha mẹ trước. |
| tuvi_phi_hoa_kb | `nhip_3_thang/ky_dich/Phụ Mẫu/nho/noi_dung` | — | Giấy tờ dễ thiếu sót; ý kiến với cha mẹ hay thầy cô dễ lệch nhau. |
| tuvi_phi_hoa_kb | `nhip_3_thang/bo_sung/tieu_de_lap` | — | {ket_luan}, giống {thang} |
| tuvi_phi_hoa_kb | `hop_tham/luu_y/3` | Ngày sinh của người kia chỉ dùng để tính lúc xem, không được lưu. | Máy chủ chỉ dùng ngày sinh của người kia để tính lúc xem, không lưu; chỉ khi bạn tự bấm lưu, thông tin mới nằm trên máy này. |
| tuvi_phi_hoa_kb | `y_dinh_hoi/0/cach_ghep` | Nam phái cho biết mong muốn thay đổi mạnh tới đâu (Mã, Phá, Cơ, Tuần Triệt, cung Thân cư); phi tinh cho biết năm nay mảng công việc đang thuận hay vướng. Trình bày cả hai, kèm việc nên chuẩn bị nếu đi và nếu ở; người hỏi tự quyết. | Nam phái cho biết mong muốn thay đổi mạnh tới đâu (Mã, Phá, Cơ, Tuần Triệt); phi tinh cho biết năm nay mảng công việc đang thuận hay vướng. Trình bày cả hai; người hỏi tự quyết. |
| tuvi_phi_hoa_kb | `y_dinh_hoi/2/cach_ghep` | Chỉ nói về cách cha mẹ ở bên con và nhịp học tháng nào cần nhẹ tay; không đoán điểm, không chọn trường hay nghề thay con. Muốn xem kỹ hơn thì dùng lá số của chính con. | Chỉ nói về cách cha mẹ ở bên con và năm nay có điều gì chạm tới mảng con cái, học hành; không đoán điểm, không chọn trường hay nghề thay con. Muốn xem kỹ hơn thì dùng lá số của chính con. |
| tuvi_phi_hoa_kb | `y_dinh_hoi/3/cach_ghep` | Mỗi lựa chọn được gắn với cung đại diện; trình bày đường bay của từng cung như một góc để cân nhắc, kèm câu hỏi tự soi. Không tuyên bố phương án nào đúng, không khuyên bỏ hẳn một phương án. | Câu trả lời nêu các đường bay chạm mảng bạn hỏi và các mảng tiền bạc, nhà cửa, bạn bè, đời sống tinh thần, như một góc để cân nhắc, kèm câu tự soi. Không tuyên bố phương án nào đúng, không khuyên bỏ hẳn một phương án. |
| tuvi_phi_hoa_kb | `y_dinh_hoi/4/cach_ghep` | Dùng nhịp ba tháng: mỗi tháng một mức Thuận, Bình hoặc Cần thận trọng kèm lý do, việc nên làm và câu tự soi. Lưu tinh Nam phái mô tả bối cảnh; không chia trọng số, không chốt tháng xảy ra sự việc. | Dùng nhịp ba tháng: mỗi tháng một mức Thuận, Bình hoặc Cần thận trọng kèm lý do, việc nên làm và câu tự soi. Đây là chủ đề tháng, không chốt tháng nào xảy ra sự việc. |
| tuvi_phi_hoa_kb | `chuoi_chuyen_ky/loc_chuyen_ky/nghia` | Nguồn mở ra từ {ma_a} đem cơ hội tới {ma_b}, nhưng dễ kéo theo sự bận lòng hoặc hao sức ở {ma_c}. | Nguồn mở ra từ {ma_a} đem cơ hội tới {ma_b}, rồi kết quả dồn về {ma_c}: đó là chỗ bạn thu về và cũng là chỗ phải lo giữ. |
| chu_y_kb | `mang/tinh_cam/viec` | nói rõ điều mình mong với người kia, dành thời gian riêng cho hai người; tránh quyết định lớn lúc đang giận | có đôi thì nói rõ điều mình mong với người ấy, dành thời gian riêng cho hai người; chưa có đôi thì nghĩ rõ mình mong gì; tránh quyết định lớn lúc đang giận |
| chu_y_kb | `mang/tinh_cam/viec_nay` | hẹn một buổi nói chuyện thẳng thắn về điều cả hai đang mong; chuyện lớn để qua cơn giận rồi mới bàn | có đôi thì hẹn một buổi nói chuyện thẳng thắn về điều cả hai đang mong, chưa có đôi thì nghĩ rõ mình mong gì; chuyện lớn để qua cơn giận rồi mới bàn |
| chu_y_kb | `mang/tinh_cam/ranh_gioi` | Không ai nói trước được hai người có chia tay hay không; điều nên làm là chăm chút chuyện tình cảm hơn vào những lúc này. | Không ai nói trước được chuyện tình cảm thành hay tan; điều nên làm là chăm chút chuyện tình cảm hơn vào những lúc này. |
| chu_y_kb | `mang/tinh_cam/thanso/so/9` | năm cá nhân 9 — năm khép lại, dễ buông những gì đã cũ | năm cá nhân 9 — năm khép lại một chặng, hợp nhìn lại điều hai người còn vướng |
| chu_y_kb | `mang/di_lai/sang_chung` | thói quen đi lại an toàn là thứ bạn tự giữ được mỗi ngày | chuẩn bị đường đi, giờ giấc và xe cộ trước chuyến xa là phần bạn tự chủ động được |
| chu_y_kb | `mang/hop_tac/sang_chung` | bạn đang chủ động hỏi trước khi góp vốn — đó đã là cách tự giữ quyền lợi tốt | bạn đang chủ động hỏi trước khi quyết chuyện tiền chung — đó đã là cách tự giữ quyền lợi tốt |
| chu_y_kb | `mang/con_cai/battu/ly` | năm {chi} xung hoặc hình trụ giờ (cung con cái) | năm {chi} xung, hình hoặc hại trụ giờ (cung con cái) |
| chu_y_kb | `mang/xuat_ngoai/de_y` | môi giới hứa chắc chắn đi được, khoản đặt cọc lớn khi giấy tờ chưa rõ, và những tháng đầu chưa quen chỗ mới | môi giới hứa bao đậu, bảo đảm đi được, khoản đặt cọc lớn khi giấy tờ chưa rõ, và những tháng đầu chưa quen chỗ mới |
| chu_y_kb | `mang/mua_xe/thanso/so/8` | năm cá nhân 8 — năm của khoản chi lớn, cần tính kỹ | năm cá nhân 8 — năm chuyện tiền lớn, vào ra đều mạnh, cần tính kỹ |
| chu_y_kb | `mang/nha_chong/ten` | chuyện với nhà chồng, mẹ chồng | chuyện dâu rể với gia đình hai bên |
| chu_y_kb | `mang/nha_chong/viec` | chọn lúc bình tĩnh nói chuyện, nói điều mình cần thay vì trách; việc lớn trong nhà nên bàn cùng chồng trước rồi cùng nói với bố mẹ | chọn lúc bình tĩnh nói chuyện, nói điều mình cần thay vì trách; việc lớn trong nhà nên bàn riêng với người ở giữa hai bên (chồng, vợ hoặc con mình) trước rồi mới cùng nói |
| chu_y_kb | `mang/nha_chong/de_y` | đôi co ngay lúc đang bực, kể chuyện nhà chồng với người ngoài, và để chồng đứng ngoài mọi va chạm | đôi co ngay lúc đang bực, kể chuyện trong nhà với người ngoài, và để người ở giữa hai bên đứng ngoài mọi va chạm |
| chu_y_kb | `mang/nha_chong/viec_nay` | chọn một lúc bình tĩnh trong tuần để nói chuyện, bàn cùng chồng trước | chọn một lúc bình tĩnh trong tuần để nói chuyện, bàn với người ở giữa hai bên trước |
| chu_y_kb | `mau/van_han_khong` | Mười năm tới không có năm nào nổi hẳn ở các mảng hay lo; giữ nếp đều là đủ. | Năm nay và năm sau chưa có mảng hay lo nào nổi hẳn; giữ nếp đều là đủ. |
| chu_y_kb | `mau/nam_tuoi` | Năm tuổi theo tập quán là năm nên sống chậm và cẩn trọng hơn một chút — không phải năm xấu. | Năm tuổi theo tập quán là năm nên sống chậm và cẩn trọng hơn một chút — không có nghĩa là cả năm đều khó. |
| chu_y_kb | `hoi/hoc_hanh/2` | thi (lai\|do\|dau\|tot nghiep\|chung chi\|ielts\|toeic\|cong chuc\|vao) | thi (tot nghiep\|chung chi\|ielts\|toeic\|cong chuc\|vao (lop\|truong\|dai hoc\|cap\|\d))\|thi (do\|dau\|truot\|rot)(?= (khong\|ko\|chua\|duoc\|dai hoc\|cong chuc\|vao))\|thi lai (mon\|ky\|bai\|lan) |
| chu_y_kb | `hoi_lo/1` | co (mat\|gap\|thang\|thua\|do vo\|pha san\|vo no) | co (mat\|gap\|thang(?! (nao\|may\|\d\|toi\|sau\|nay\|truoc\|gieng\|chap))\|thua\|do vo\|pha san\|vo no) |
| chu_y_kb | `hoi_lo/29` | co (do\|dau\|truot) | co (do\|dau\|truot)(?= (khong\|ko\|duoc\|chu\|hay\|hong\|k)(?!\w)) |
| suc_khoe_kb | `quai_bo_phan/Tốn/he` | đùi, hông và đường hô hấp | đùi, hông |
| suc_khoe_kb | `quai_bo_phan/Tốn/kham` | khám cơ xương khớp, hô hấp | khám cơ xương khớp |
| suc_khoe_kb | `mau/mien_tru` | Đây là lời nhắc phòng ngừa theo sách xưa, không phải lời đoán và không thay lời bác sĩ — có dấu hiệu bất thường hãy đi khám ngay. | Đây là lời nhắc phòng ngừa, không phải lời đoán và không thay lời bác sĩ — có dấu hiệu bất thường hãy đi khám ngay. |
| suc_khoe_kb | `mau/he_chart` | Theo sách xưa, phần cơ thể lá số của bạn nhắc chăm sóc kỹ là {he}; nên {kham} định kỳ. | Theo cách người xưa xếp sao và ngũ hành, phần cơ thể lá số của bạn nhắc chăm sóc kỹ là {he}; nên {kham} định kỳ. |
| suc_khoe_kb | `mau/he_chart_benh` | Theo sách xưa, phần cơ thể lá số của bạn nhắc chăm sóc kỹ là {he}; nên chú ý đi {kham} định kỳ để phát hiện sớm những bệnh hay gặp ở phần này như {benh}. | Theo cách người xưa xếp sao và ngũ hành, phần cơ thể lá số của bạn nhắc chăm sóc kỹ là {he}; nên chú ý đi {kham} định kỳ để phát hiện sớm những bệnh hay gặp ở phần này như {benh}. |
| suc_khoe_kb | `benh_he/Kim/0` | (ung thu\|u\|lao\|viem\|benh\|kiem tra) phoi | (ung thu\|u\|lao\|viem\|benh\|kiem tra) phoi(?! hop) |
| suc_khoe_kb | `benh_he/Hỏa/0` | (benh\|dau\|mo\|mach\|suy) tim | (benh\|mo\|mach\|suy) tim\|(?<!o )dau tim(?! (bac si\|nguoi\|viec\|cho\|duoc\|o\|ra\|kiem\|hieu\|thay\|nha)) |
| suc_khoe_kb | `benh_he/Mộc` | "gut", "gout" | (bỏ — gút là bệnh khớp, không thuộc nhóm gan mật) |

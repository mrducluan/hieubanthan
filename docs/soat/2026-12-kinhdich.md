# DUYET-10 — soát kho Kinh Dịch (2026-12-21)

Chủ dự án giao (2026-12-20): "làm cho anh KB kinh dịch, phong thủy, nhân tướng và tarot", trước đó "Làm tiếp các KB và duyệt
cho anh" và "đóng vai trò như một người xem … và một chuyên gia để đánh giá lại thật tốt". Báo cáo này ghi đợt Kinh Dịch.
Bộ đo độ phơi dùng lại của DUYET-8 (`engine/scripts/do_phoi_kb.py`: 1.000 lượt gieo + hỏi đáp golden + 64 trang quẻ).

## Quy trình

- Tệp soát: `kinhdich_kb.json`, `kinhdich_hao.json` (384 hào, 2.178 chuỗi), `kinhdich_doi_song.json`,
  `kinhdich_luc_hao_thuc_chien.json`, `bo_sung_que.json` (64 trang `/kinh-dich/que/*`). Đã duyệt từ trước, không soát lại:
  `kinhdich_tra_loi.json`, `kinhdich_truyen_nghia.json`, `kinhdich_dich_lam.json`.
- Vòng 1: ba lượt đọc song song (KD-A kho gốc + Lục Hào, KD-B 384 hào, KD-C 64 trang quẻ), mỗi lượt đọc HAI VAI — người xem
  (rõ, có ích, không lặp, không giọng AI / phán / hù) và chuyên gia (đúng Chu Dịch, Ngô Tất Tố, kho Truyện Nghĩa, Tăng San Bốc
  Dịch, Hoàng Kim Sách; khớp phép tính Lục Hào của engine). Mỗi lượt đọc trước ba bài mẫu thật. → 56 đề xuất sửa, 22 chỗ nghi,
  18 lỗi ở cách ghép lời.
- Vòng 2: một người phản biện 56 đề xuất KHÔNG thấy lý do vòng 1 (49 đồng ý · 7 viết khác · 0 bác); một người tìm bằng chứng
  cho 22 chỗ nghi (17 sửa kho · 5 giữ). Vòng 3: quét chữ "hung" còn lọt danh sách cấm riêng của Kinh Dịch (8 chỗ).
- Áp 81 câu bản Việt (máy đo `scripts/soat_kb.py sua`: 45 đổi nghĩa, 36 sửa chữ) + bản Anh cùng lỗi nội dung.

## Vai người xem thấy gì

- **Nhãn đặt sai chỗ (927 bài):** tiêu đề "Việc nên tránh hoặc lùi lại" đứng trên danh sách việc nên làm.
- **Từ Tầng 1 / giọng AI:** "chắc chắn" (quẻ 3, 17, 34), "tai hoạ" (quẻ 24, 36, 59, 62, 63), "hành trình", "nguồn cảm hứng",
  "lan toả", "không chỉ"; chữ "hung" trong lời đời thường (quẻ 19, 34, 42, khung Nguyệt Phá).
- **Khó hiểu:** "không Không không Phá", "vs" trong tiêu đề, "rên mà không bước", "lòng trống", câu lưu ý đọc như "lời đoán
  sẽ sai".
- **Phán quá:** Cấu "chớ cưới người con gái ấy"; Thế – Ứng cùng không "đã ký vẫn có nguy cơ huỷ".

## Vai chuyên gia thấy gì

- **Bảng 6 hào trang quẻ lệch `hao_xu_huong` của engine** (8 hào, 13 ô + 3 câu "động hào nào thuận nhất"): Khôn Lục Tứ 括囊
  (buộc túi, giữ kín) ghi "Nên tiến"; Khốn Thượng Lục ghi "Nên tiến" thay vì "có điều kiện". Nay bảng dựng từ đúng
  `hao_xu_huong` và test khoá (`test_kd_ghep_loi.py::test_bang_xu_huong_trang_que_khop_kb`).
- **Giải sai nghĩa chữ:** 剝 thành "bóc lột" (đúng: bào mòn); Tổn hào 6 弗損益之 giải ngược ("không bớt"); 陸 là đất bằng; Lữ
  "chim đốt tổ" (tổ chim bị cháy); 鳴豫凶 gọi là "có hối"; 匪人 = "trái đạo người" (Trình Di); "Khiêm là quẻ duy nhất không có
  chữ xấu" (đếm trên kho nguồn có 12 quẻ như vậy).
- **Lời nói sai về engine:** "chưa xét ám động, nhật phá, hồi đầu, ứng kỳ" (engine đã tính, 829 lượt); vị trí Thế "do quẻ thuộc
  cung nào" (đúng: thứ tự quẻ trong cung); Tuần Không "sẽ tính ở giai đoạn có tiết khí".
- **SK-1:** Quan Quỷ "tượng bệnh tật… kiểm tra ngay" thiếu câu không thay lời bác sĩ, hiện cả khi hỏi chuyện việc → nay chỉ nói
  sức khoẻ khi câu hỏi về sức khoẻ, có câu bác sĩ.
- **Sai nguồn:** Nhu, Bĩ gán lời Đại tượng cho "lời quẻ".
- **Ổn:** tóm ý 64 quẻ khớp Chu Dịch; loại tượng bát quái khớp Thuyết Quái; bảng dụng thần theo việc, thể – dụng Mai Hoa, quẻ
  hỗ, quy tắc hào động Chu Hy, lục xung / tiến – thoái thần, phục thần đúng; 64/64 câu Tự Quái khớp kho nguồn và đúng quẻ.

## Sửa ở cách ghép lời (engine, không đổi phép tính)

`kinhdich_doi_song.py`, `kinhdich_tra_loi.py`, `kinhdich_luc_hao_dong.py`, test mới `tests/test_kd_ghep_loi.py` (31 ca):
lời chủ dùng đúng loại (quẻ / hào, không chép Đại tượng), nhịp thời gian theo hào làm chủ (bốn hào động không nói "hào năm"),
khung thực chiến Quan Quỷ không nói sức khoẻ khi hỏi việc, phần "Điều cần gỡ" có lời riêng theo hoạ tiết, "Phía người kia"
không lặp tên, bảng xu hướng trang quẻ khớp KB.

## Chưa làm / cần anh quyết

- Bản Anh `kinhdich_hao.json` trường `dich` đọc giống câu chữ bản dịch Wilhelm/Baynes (còn bản quyền) — đề xuất một PR riêng
  viết lại theo Legge 1882 (phạm vi công cộng, đã có trong kho nguồn).
- Chữ "chết", lời đoán thai trong bản dịch sát kinh văn (quẻ 16, 53, 61): giữ vì là bản dịch nguyên văn, nhóm C chỉ hiện sau
  cổng 16 tuổi.
- `kinhdich_truyen_nghia.json` (đã duyệt) còn vài lỗi chép bản dịch (quẻ 57 hào 5, quẻ 54 hào 1) — ngoài phạm vi đợt này.
- Ghi chú hào động trong hỏi đáp (`app/hoidap/kinhdich.py`) chưa sửa.

## Bảng câu đổi (bản Việt)


### `kinhdich_kb.json` — 12 câu (đổi nghĩa 7, sửa chữ 5)

| Chỗ | Câu cũ | Câu mới | Máy đo |
|---|---|---|---|
| `bat_quai/Chấn/loai_tuong/vat/3` | sự lan toả | sự nở rộ | đổi nghĩa 0.89 |
| `que/35/linh_vuc/tinh_cam` | Quan hệ tiến triển tích cực. | Thời thuận để quan hệ tiến thêm; chủ động bày tỏ. | đổi nghĩa 0.81 |
| `que/44/y_chinh` | Gặp gỡ: một âm gặp năm dương; chớ cưới người con gái ấy (ảnh hưởng nhỏ mà lớn dần). | Gặp gỡ: một âm gặp năm dương; lời quẻ dặn chớ vội cưới khi một bên quá lấn át — điều nhỏ len vào có thể lớn dần. | đổi nghĩa 0.74 |
| `giai_thich/the_ung/noi_dung` | Hào Thế đại diện người hỏi, hào Ứng đại diện đối phương/sự việc. Vị trí thế ứng do quẻ thuộc cung nào quyết định. | Hào Thế đại diện người hỏi, hào Ứng đại diện đối phương/sự việc. Thế nằm ở hào nào là do quẻ đứng thứ mấy trong cung của nó (quẻ thuần ở hào 6, du hồn ở hào 4, quy hồn ở hào 3); Ứng luôn cách Thế ba hào. | đổi nghĩa 0.7 |
| `luu_y/vuong_suy` | Vượng suy tính theo bản rút gọn (nguyệt lệnh theo tiết khí, nhật thần, tuần không); chưa xét ám động, nhật phá, hồi đầu sinh khắc và ứng kỳ — kết luận thành bại vẫn thô. | Vượng suy tính theo tháng, ngày gieo và tuần không, có xét thêm ám động, nhật phá, hồi đầu sinh khắc và ứng kỳ; đây là xu hướng để tham khảo, không phải kết quả chốt. | đổi nghĩa 0.68 |
| `que/31/y_chinh` | Cảm ứng: tình cảm nam nữ, lấy người con gái thì tốt; lấy lòng trống (hư tâm) để tiếp người. | Cảm ứng: tình cảm nam nữ, lấy vợ thì tốt; để lòng mở, không định kiến (hư tâm) mà đón người. | đổi nghĩa 0.62 |
| `giai_thich/dong_xu_co_thi/noi_dung` | Cỏ thi (thệ pháp) cho xác suất hào già khác đồng xu: âm già 1/16, dương già 3/16 (thệ) so với 1/8 mỗi loại (tiền). Hệ thống dùng ngẫu nhiên mật mã học cho cả hai. | Cỏ thi (thệ pháp) cho xác suất hào già khác đồng xu: âm già 1/16, dương già 3/16 (thệ) so với 1/8 mỗi loại (tiền). Hệ thống tạo số ngẫu nhiên an toàn, không ai đoán trước được, cho cả hai cách. | đổi nghĩa 0.34 |
| `luu_y/du_doan` | Lục Hào đọc xu hướng thành bại theo cấu trúc quẻ; đây là tham khảo văn hoá, không phải kết quả chắc chắn. Hãy chốt trước điều gì xảy ra thì lời đoán này sai. | Lục Hào đọc xu hướng thành bại theo cấu trúc quẻ; đây là tham khảo văn hoá, không phải kết quả đã định. Trước khi xem, hãy tự đặt ra: điều gì xảy ra thì coi như lời đọc không khớp. | sửa chữ 0.44 |
| `que/34/mat_toi` | Hung hăng, húc càn như dê húc rào. | Lấn lướt, húc càn như dê húc rào. | sửa chữ 0.44 |
| `giai_thich/tuan_khong/noi_dung` | Trong Lục Hào: hào gặp địa chi 'không vong' của tuần ngày gieo là tuần không; hào bị địa chi tháng xung là nguyệt phá — đều là dấu hiệu yếu. (Hệ thống sẽ tính ở giai đoạn có tiết khí.) | Trong Lục Hào: hào gặp địa chi 'không vong' của tuần ngày gieo là tuần không; hào bị địa chi tháng xung là nguyệt phá — đều là dấu hiệu yếu. | sửa chữ 0.29 |
| `que/19/y_chinh` | Tiến đến, lớn mạnh, giám sát; tốt lành, nhưng 'đến tháng tám có hung' — thịnh không mãi. | Tiến đến, lớn mạnh, giám sát; tốt lành, nhưng 'đến tháng tám có điều xấu' — thịnh không mãi. | sửa chữ 0.22 |
| `luu_y/hao_tu` | Lời hào trích nguyên văn Chu Dịch; phần dịch nghĩa và ý luận là bản nháp đang chờ chuyên gia đối chiếu. | Lời quẻ, lời hào trích nguyên văn Chu Dịch; phần dịch nghĩa và ý luận là bản nháp đang chờ chuyên gia đối chiếu. | sửa chữ 0.07 |

### `kinhdich_hao.json` — 25 câu (đổi nghĩa 8, sửa chữ 17)

| Chỗ | Câu cũ | Câu mới | Máy đo |
|---|---|---|---|
| `que/16/hao/3/y` | Là nguồn cảm hứng cho người khác — chân thành thì người tụ lại. | Là người khơi niềm vui cho cả nhóm — chân thành thì người tụ lại. | đổi nghĩa 0.65 |
| `que/15/hao/3/y` | Ở giữa người trên kẻ dưới — khiêm hành động chứ không chỉ lời. | Ở giữa người trên kẻ dưới — khiêm bằng việc làm, không dừng ở lời nói. | đổi nghĩa 0.61 |
| `que/58/hao/4/dich` | Tin vào kẻ bóc lột, có nguy. | Tin vào kẻ bào mòn mình, có nguy. | đổi nghĩa 0.6 |
| `que/7/hao/1/y` | Người dẫn dắt được tin cậy, ở đúng vị trí — được trao quyền. | Người dẫn dắt được tin cậy, ở đúng chỗ — được cấp trên giao trọng trách. | đổi nghĩa 0.59 |
| `que/53/hao/2/dich` | Chim hồng tiến dần đến đất bằng; chồng đi không về, vợ có thai không nuôi được, xấu; lợi chống giặc. | Chim hồng tiến dần đến đất bằng; chồng đi không về, việc nhà dở dang (lời xưa nhắc người mang thai phải giữ gìn), xấu; lợi chống giặc. | đổi nghĩa 0.56 |
| `que/59/hao/5/y` | Tránh xa nguồn tai hoạ là khôn. | Tránh xa nguồn gây hại là khôn. | đổi nghĩa 0.56 |
| `que/34/hao/0/dich` | Mạnh ở ngón chân, đi thì xấu, chắc chắn như vậy. | Mạnh ở ngón chân, đi thì xấu, điều ấy là thật. | đổi nghĩa 0.55 |
| `que/16/hao/4/dich` | Giữ chính mà như mang bệnh lâu, nhưng không chết. | Giữ chính mà như mang bệnh lâu, nhưng vẫn trụ được. | đổi nghĩa 0.4 |
| `que/23/que_tu/dich` | Bác (bóc lột, suy sụp): không lợi có chỗ đi. | Bác (bào mòn, suy sụp): không lợi có chỗ đi. | sửa chữ 0.42 |
| `que/42/hao/2/dich` | Làm lợi bằng việc hung (gian nan), không lỗi. Có lòng tin, đi đường giữa, cầm ngọc khuê báo với bậc công. | Làm lợi trong lúc gặp hoạn nạn, không lỗi. Có lòng tin, đi đường giữa, cầm ngọc khuê báo với bậc công. | sửa chữ 0.41 |
| `que/57/hao/1/dich` | Thuận nhún ở dưới giường, dùng nhiều thầy sử thầy cúng, tốt, không lỗi. | Thuận nhún ở dưới giường, dùng nhiều thầy sử, thầy vu (người lo việc tế lễ), tốt, không lỗi. | sửa chữ 0.41 |
| `que/17/hao/4/y` | Đặt niềm tin vào cái thiện, cái đúng là chắc chắn lành. | Đặt niềm tin vào cái thiện, cái đúng thì lành. | sửa chữ 0.4 |
| `que/10/hao/5/y` | Nhìn lại cả hành trình để tự rút ra bài học — đó là phúc. | Nhìn lại cả chặng đường đã đi để tự rút ra bài học — đó là phúc. | sửa chữ 0.39 |
| `que/36/hao/2/y` | Có cơ hội trừ gốc tai hoạ, nhưng làm từ từ, đừng nóng. | Có cơ hội trừ gốc rễ điều hại, nhưng làm từ từ, đừng nóng. | sửa chữ 0.39 |
| `que/12/que_tu/dich` | Bĩ (bế tắc): bế tắc không phải do người; không lợi cho sự bền chính của quân tử; cái lớn đi, cái nhỏ đến. | Bĩ (bế tắc): bế tắc là lúc trời đất không giao, trái đạo người; không lợi cho sự bền chính của quân tử; cái lớn đi, cái nhỏ đến. | sửa chữ 0.38 |
| `que/59/hao/5/dich` | Làm tan máu (tai hoạ), đi xa thoát ra, không lỗi. | Làm tan máu (nạn), đi xa thoát ra, không lỗi. | sửa chữ 0.33 |
| `que/26/hao/1/y` | Tự tháo bánh xe, chủ động không tiến lúc này. | Tự tháo trục xe, chủ động không tiến lúc này. | sửa chữ 0.27 |
| `que/3/hao/4/y` | Nguồn lực còn hạn: làm từng việc nhỏ chắc chắn, đừng ôm việc lớn. | Nguồn lực còn hạn: làm từng việc nhỏ cho chắc, đừng ôm việc lớn. | sửa chữ 0.27 |
| `que/63/dai_tuong/dich` | Nước ở trên lửa là Ký Tế; người quân tử nghĩ đến tai hoạ mà phòng trước. | Nước ở trên lửa là Ký Tế; người quân tử nghĩ đến hoạn nạn mà phòng trước. | sửa chữ 0.26 |
| `que/59/que_tu/dich` | Hoán (tan, lan toả): hanh thông. Vua đến nhà miếu, lợi vượt sông lớn, lợi giữ chính. | Hoán (tan, toả ra): hanh thông. Vua đến nhà miếu, lợi vượt sông lớn, lợi giữ chính. | sửa chữ 0.22 |
| `que/19/que_tu/dich` | Lâm (đến gần, lớn dần): đầu mối lớn, hanh thông, lợi, chính bền. Đến tháng tám thì có hung. | Lâm (đến gần, lớn dần): đầu mối lớn, hanh thông, lợi, chính bền. Đến tháng tám thì có điều xấu. | sửa chữ 0.15 |
| `que/61/dai_tuong/dich` | Trên đầm có gió là Trung Phu; người quân tử bàn xét việc ngục, hoãn án chết. | Trên đầm có gió là Trung Phu; người quân tử bàn xét việc ngục, hoãn án tử hình. | sửa chữ 0.14 |
| `que/62/hao/5/dich` | Không gặp mà vượt quá, chim bay xa mất, xấu, gọi là tai hoạ. | Không gặp mà vượt quá, chim bay xa mất, xấu, gọi là tai vạ. | sửa chữ 0.14 |
| `que/24/hao/5/dich` | Mê muội không trở lại, xấu, có tai hoạ. Dùng quân thì cuối cùng đại bại, vạ đến vua; đến mười năm không đi đánh được. | Mê muội không trở lại, xấu, có tai vạ. Dùng quân thì cuối cùng đại bại, vạ đến vua; đến mười năm không đi đánh được. | sửa chữ 0.1 |
| `que/19/thoan/dich` | Lâm: cái cứng thấm dần mà lớn lên. Vui mà thuận, cứng ở giữa mà được ứng, rất hanh thông nhờ giữ chính — đó là đạo của trời. Đến tháng tám thì có hung — vì thời thịnh sẽ tiêu chẳng bao lâu. | Lâm: cái cứng thấm dần mà lớn lên. Vui mà thuận, cứng ở giữa mà được ứng, rất hanh thông nhờ giữ chính — đó là đạo của trời. Đến tháng tám thì có điều xấu — vì thời thịnh sẽ tiêu chẳng bao lâu. | sửa chữ 0.09 |

### `kinhdich_doi_song.json` — 3 câu (đổi nghĩa 3, sửa chữ 0)

| Chỗ | Câu cũ | Câu mới | Máy đo |
|---|---|---|---|
| `chu_de/mua_nha/cau_tiep/1` | Hướng nhà này có hợp tuổi tôi không? | Tôi nên thương lượng giá thế nào? | đổi nghĩa 0.96 |
| `nhom_hanh_dong/can_chu_dong` | Việc nên tránh hoặc lùi lại | Khi còn vướng: chậm lại, làm những việc này | đổi nghĩa 0.92 |
| `hoa/phục ngâm/doi_thuong` | dậm chân tại chỗ, rên mà không bước | dậm chân tại chỗ, buồn bực mà chưa bước được | đổi nghĩa 0.64 |

### `kinhdich_luc_hao_thuc_chien.json` — 9 câu (đổi nghĩa 3, sửa chữ 6)

| Chỗ | Câu cũ | Câu mới | Máy đo |
|---|---|---|---|
| `nguyen_tac/hoi_dau_khac/mat_tieu_cuc_can_chu_y` | Nên chú ý rất cao khi Hào Thế hoặc Dụng Thần phát động lại hóa ra hào biến quay ngược khắc mình: đây là tượng tự mình quyết định sai dẫn đến thiệt hại trực tiếp cho bản thân hoặc việc đang theo đuổi. | Nên chú ý khi Hào Thế hoặc Dụng Thần động mà hoá ra hào quay lại khắc chính nó: việc đang theo đuổi dễ bị chính bước đi của mình làm vướng. Nên chậm lại, chừa đường lui trước khi cam kết. | đổi nghĩa 0.77 |
| `nguyen_tac/luc_xung_luc_hop/theo_loai/luc_xung/ung_ky` | Quẻ Lục Xung ứng khi gặp ngày hợp trụ. | Quẻ Lục Xung hay ứng vào ngày hợp, khi thế đang tan được giữ lại. | đổi nghĩa 0.72 |
| `luc_than_thuc_chien/Quan Quỷ/mat_tieu_cuc_can_chu_y` | Nên chú ý khi hỏi sức khỏe, bình an, kiện tụng: Quan Quỷ là tượng bệnh tật, áp lực và rắc rối pháp lý. Dụng Thần hưu tù lại động hóa Quan Quỷ là dấu hiệu cảnh báo cần kiểm tra sức khỏe hoặc rà soát rủi ro ngay. | Nên chú ý khi hỏi sức khoẻ, bình an, kiện tụng: Quan Quỷ là tượng áp lực, bệnh tật và rắc rối pháp lý. Nếu Dụng Thần yếu lại động hoá Quan Quỷ, nên rà lại rủi ro; hỏi sức khoẻ thì sắp xếp đi khám — lời này không thay lời bác sĩ. | đổi nghĩa 0.61 |
| `nguyen_tac/tuan_khong/mat_tieu_cuc_can_chu_y` | Nên chú ý nếu Hào Thế gặp Không Vong: chính bạn đang do dự, chưa quyết tâm hoặc dễ sơ suất giữa chừng. Nếu Thế và Ứng cùng Không Vong, giao dịch hoặc hợp tác rất dễ bỏ dở giữa đường, kể cả đã ký giấy tờ vẫn có nguy cơ hủy. | Nên chú ý nếu Hào Thế gặp Không Vong: chính bạn đang do dự, chưa quyết tâm hoặc dễ sơ suất giữa chừng. Nếu Thế và Ứng cùng Không Vong, giao dịch hoặc hợp tác dễ chững lại giữa đường; nên chốt mọi cam kết bằng giấy tờ và hẹn mốc kiểm lại. | sửa chữ 0.44 |
| `nguyen_tac/tuan_khong/ten` | Tuần Không (Chân Không vs Giả Không) | Tuần Không (Chân Không và Giả Không) | sửa chữ 0.43 |
| `nguyen_tac/tu_ton_quan_quy_tri_the/ten` | Tử Tôn Trì Thế vs Quan Quỷ Trì Thế | Tử Tôn hay Quan Quỷ trì Thế | sửa chữ 0.41 |
| `luc_than_thuc_chien/Phụ Mẫu/mat_tich_cuc` | Hỏi thi cử, hợp đồng, giấy tờ, nhà cửa, xe cộ hoặc cha mẹ: Phụ Mẫu vượng tướng, không Không không Phá là tượng hồ sơ thông suốt, có người bề trên che chở. | Hỏi thi cử, hợp đồng, giấy tờ, nhà cửa, xe cộ hoặc cha mẹ: Phụ Mẫu vượng tướng, không gặp Tuần Không hay Nguyệt Phá là tượng hồ sơ thông suốt, có người bề trên che chở. | sửa chữ 0.16 |
| `nguyen_tac/tien_than_thoai_than/mat_tieu_cuc_can_chu_y` | Nên chú ý khi Dụng Thần hóa Thoái Thần (như Mão hóa Dần, Dậu hóa Thân...): đà phát triển đang giảm dần, nhiệt huyết hoặc lợi ích thu hẹp, không nên rót thêm vốn lớn lúc này. | Nên chú ý khi Dụng Thần hóa Thoái Thần (như Mão hóa Dần, Dậu hóa Thân...): đà phát triển đang giảm dần, nhiệt huyết hoặc lợi ích thu hẹp, không nên dồn thêm sức hay vốn lớn lúc này. | sửa chữ 0.16 |
| `nguyen_tac/nguyet_pha/mat_tieu_cuc_can_chu_y` | Nên chú ý với việc gấp trong tháng: hào Nguyệt Phá gặp sinh cũng khó gượng dậy ngay, còn nếu gặp thêm hào động khắc thì hung tượng càng nặng, dễ hỏng việc hoặc hao tổn. | Nên chú ý với việc gấp trong tháng: hào Nguyệt Phá gặp sinh cũng khó gượng dậy ngay, còn nếu gặp thêm hào động khắc thì càng nặng, dễ hỏng việc hoặc hao tổn. | sửa chữ 0.09 |

### `bo_sung_que.json` — 32 câu (đổi nghĩa 24, sửa chữ 8)

| Chỗ | Câu cũ | Câu mới | Máy đo |
|---|---|---|---|
| `trang/que-12-bi/bang/dong/2/1` | Chưa tới lúc | Cẩn thận, dễ vấp | đổi nghĩa 1.0 |
| `trang/que-13-dong-nhan/bang/dong/5/1` | Cẩn thận, dễ vấp | Giữ nguyên, bền lòng | đổi nghĩa 1.0 |
| `trang/que-13-dong-nhan/bang/dong/5/2` | Chưa nên vội | Có, với điều kiện | đổi nghĩa 1.0 |
| `trang/que-16-du/bang/dong/4/1` | Giữ nguyên, bền lòng | Cẩn thận, dễ vấp | đổi nghĩa 1.0 |
| `trang/que-16-du/bang/dong/4/2` | Có, với điều kiện | Chưa nên vội | đổi nghĩa 1.0 |
| `trang/que-2-khon/bang/dong/3/1` | Nên tiến | Giữ nguyên, bền lòng | đổi nghĩa 1.0 |
| `trang/que-47-khon/bang/dong/5/1` | Nên tiến | Làm được, nhưng phải giữ đúng | đổi nghĩa 1.0 |
| `trang/que-49-cach/bang/dong/2/1` | Chưa tới lúc | Cẩn thận, dễ vấp | đổi nghĩa 1.0 |
| `trang/que-61-trung-phu/bang/dong/3/1` | Nên tiến | Giữ nguyên, bền lòng | đổi nghĩa 1.0 |
| `trang/que-62-tieu-qua/bang/dong/3/1` | Chưa tới lúc | Cẩn thận, dễ vấp | đổi nghĩa 1.0 |
| `trang/que-43-quai/y_chinh/2` | Quyết cần có người đồng tình | Quyết thì công khai, dứt khoát, không vướng tình riêng | đổi nghĩa 0.93 |
| `trang/que-2-khon/bang/dong/3/2` | Nghiêng về có | Có, với điều kiện | đổi nghĩa 0.91 |
| `trang/que-47-khon/bang/dong/5/2` | Nghiêng về có | Có, với điều kiện | đổi nghĩa 0.91 |
| `trang/que-61-trung-phu/bang/dong/3/2` | Nghiêng về có | Có, với điều kiện | đổi nghĩa 0.91 |
| `trang/que-43-quai/hoi_dap/0/dap` | Quải là quẻ dứt khoát. Hào thứ ba nói mạnh ở gò má, một mình đi gặp mưa, tức quyết mà nóng nảy, đi một mình thì bị hiểu lầm. Quyết cần có người đồng tình. | Quải là quẻ dứt khoát. Hào thứ ba nói mạnh ở gò má, một mình đi gặp mưa: lộ giận ra mặt thì xấu, còn vướng mối riêng thì bị người khác nghi; người quân tử dứt khoát cắt mối riêng thì cuối cùng không lỗi. Quyết thì nên công khai và giữ bình tĩnh. | đổi nghĩa 0.68 |
| `trang/que-41-ton/hoi_dap/0/dap` | Tổn là quẻ tốt dù tên là bớt. Hào trên cùng nói không bớt mà thêm, không lỗi, tức có lúc chính việc bớt của mình lại làm lợi cho cả nhà, cả nhóm. | Tổn là quẻ tốt dù tên là bớt. Hào trên cùng nói không phải bớt của ai mà vẫn làm lợi cho người, không lỗi, tức khi đã đủ đầy thì giúp người mà mình không bị hao. | đổi nghĩa 0.61 |
| `trang/que-15-khiem/hoi_dap/0/dap` | Khiêm là quẻ duy nhất mà sáu hào đều không có chữ xấu. Các hào đều tốt hoặc không lỗi. Đây là quẻ cho thấy thái độ quyết định kết quả. | Khiêm được người xưa nhắc là quẻ có cả sáu hào đều tốt hoặc thuận lợi, không hào nào phải dè chừng. Đây là quẻ cho thấy thái độ quyết định kết quả. | đổi nghĩa 0.6 |
| `trang/que-16-du/muc/1/danh_sach/2` | Hỏi chuyện mải vui bỏ việc: hào đầu và hào ba nhắc vui khoe ra hoặc ngó lên trông chờ thì có hối. | Hỏi chuyện mải vui bỏ việc: hào đầu nói vui khoe ra thì xấu, hào ba nói ngó trông chờ người thì có hối; xếp việc chính trước giờ vui. | đổi nghĩa 0.55 |
| `trang/que-45-tuy/hoi_dap/0/dap` | Tụy là quẻ tốt về tập hợp. Hào đầu nói có lòng thành mà không đến cùng thì lúc loạn lúc tụ, tức tụ họp cần cam kết. Hào trên cùng than thở mà không lỗi, tức có lúc rời nhóm cũng là bình thường. | Tụy là quẻ tốt về tập hợp. Hào đầu nói có lòng thành mà không đến cùng thì lúc loạn lúc tụ, tức tụ họp cần cam kết. Hào trên cùng nói muốn gắn với nhóm mà chưa được, than thở rơi nước mắt, biết lo như thế thì không lỗi; tức nên xét lại chỗ đứng của mình trong … | đổi nghĩa 0.49 |
| `trang/que-53-tiem/y_chinh/2` | Vượt bậc vì nóng vội thì đổ vỡ | Vượt bậc vì nóng vội thì dễ hỏng việc | đổi nghĩa 0.48 |
| `trang/que-63-ky-te/hoi_dap/0/dap` | Ký Tế là quẻ xong việc, tốt ở đầu. Hào trên cùng nói ướt đầu, nguy, tức qua sông rồi còn ngoái lại lặn xuống thì hỏng. Thành công rồi càng cần cẩn thận. | Ký Tế là quẻ xong việc, tốt ở đầu. Hào trên cùng nói ướt đầu, nguy — như con cáo lội sông tới cuối lại để nước ngập đầu. Thành công rồi càng cần cẩn thận. | đổi nghĩa 0.48 |
| `trang/que-53-tiem/hoi_dap/0/dap` | Tiệm là quẻ tốt cho việc lâu dài. Hào thứ ba nói chim hồng lên gò đất, chồng đi không về, vợ mang thai mà không nuôi, xấu, tức nóng vội vượt bậc thì đổ vỡ. | Tiệm là quẻ tốt cho việc lâu dài. Hào thứ ba nói chim hồng lên đất bằng, chỗ không hợp với nó, chồng đi không về, việc nhà dở dang, xấu; tức nóng vội vượt bậc thì hỏng việc. | đổi nghĩa 0.47 |
| `trang/que-47-khon/hoi_dap/1/dap` | Trong quẻ Khốn, lời hào nghiêng về có khi động Thượng Lục. Nghiêng về chưa nên lúc này khi động Lục Tam. Đây là xu hướng rút từ chữ đoán trong lời hào; đọc cả quẻ và quẻ biến mới đủ. | Trong quẻ Khốn, không hào nào nghiêng hẳn về có; các hào thuận nhất vẫn kèm điều kiện phải giữ đúng. Nghiêng về chưa nên lúc này khi động Lục Tam. Đây là xu hướng rút từ chữ đoán trong lời hào; đọc cả quẻ và quẻ biến mới đủ. | đổi nghĩa 0.38 |
| `trang/que-12-bi/muc/0/doan` | Gieo được Bĩ khi hỏi một việc nghĩa là đường thông đang tắc, người trên kẻ dưới chưa hiểu nhau. Lời quẻ khuyên kiệm đức, tránh nạn, không mưu danh lợi lúc này. Giữ mình, làm chắc từng việc nhỏ, chờ thời đổi. | Gieo được Bĩ khi hỏi một việc nghĩa là đường thông đang tắc, người trên kẻ dưới chưa hiểu nhau. Đại tượng khuyên sống kiệm ước, tránh chỗ có nạn, chưa mưu danh lợi lúc này. Giữ mình, làm chắc từng việc nhỏ, chờ thời đổi. | đổi nghĩa 0.3 |
| `trang/que-56-lu/hoi_dap/0/dap` | Lữ là quẻ hanh thông nhỏ. Hào thứ ba nói đốt quán trọ, mất người hầu, tức ở nơi lạ mà ngạo mạn thì mất chỗ dựa. Hào trên cùng nói chim đốt tổ, người đi đường trước cười sau khóc. | Lữ là quẻ hanh thông nhỏ. Hào thứ ba nói chỗ trọ bị cháy, mất người hầu, tức ở nơi lạ mà ngạo mạn thì mất chỗ dựa. Hào trên cùng nói tổ chim bị cháy, người đi đường trước cười sau khóc. | sửa chữ 0.24 |
| `trang/que-6-tung/muc/0/doan` | Gieo được Tụng khi hỏi một việc nghĩa là đang có tranh chấp, và cách đi tốt nhất là dừng giữa chừng thay vì theo tới cùng. Lời quẻ nói có lý mà bị nghẹn; dừng ở giữa thì tốt, kéo tới cuối thì xấu. Nên tìm người phân xử công bằng. | Gieo được Tụng khi hỏi một việc nghĩa là đang có tranh chấp, và cách đi tốt nhất là biết dừng ở mức vừa phải thay vì theo tới cùng. Lời quẻ nói có lý mà bị nghẹn; giữ mức vừa phải thì tốt, kéo tới cuối thì xấu. Nên tìm người phân xử công bằng. | sửa chữ 0.21 |
| `trang/que-11-thai/hoi_dap/0/dap` | Thái là một trong các quẻ tốt nhất về thời. Hào trên cùng nhắc thành đổ xuống hào, tức thịnh cực thì chuyển, nên đừng tưởng thuận mãi. | Thái là một trong các quẻ tốt nhất về thời. Hào trên cùng nhắc tường thành đổ xuống hào nước quanh thành, tức thịnh cực thì chuyển, nên đừng tưởng thuận mãi. | sửa chữ 0.17 |
| `trang/que-34-dai-trang/muc/0/doan` | Gieo được Đại Tráng khi hỏi một việc nghĩa là bạn đang có sức mạnh, nhưng chính lúc mạnh dễ dùng sức sai chỗ. Lời quẻ chỉ có bốn chữ: lợi giữ chính. Dùng sức đúng lễ, không húc đầu vào rào như con dê đực. | Gieo được Đại Tráng khi hỏi một việc nghĩa là bạn đang có sức mạnh, nhưng chính lúc mạnh dễ dùng sức sai chỗ. Lời quẻ chỉ có hai chữ lợi trinh, tức lợi giữ chính. Dùng sức đúng lễ, không húc đầu vào rào như con dê đực. | sửa chữ 0.12 |
| `trang/que-5-nhu/muc/0/doan` | Gieo được Nhu khi hỏi một việc nghĩa là phải chờ, nhưng chờ có niềm tin và có chuẩn bị. Hình ảnh là mây đã lên trời mà mưa chưa xuống. Lời quẻ khuyên ăn uống, giữ sức trong lúc chờ, không lao qua chỗ hiểm khi thời chưa tới. | Gieo được Nhu khi hỏi một việc nghĩa là phải chờ, nhưng chờ có niềm tin và có chuẩn bị. Hình ảnh là mây đã lên trời mà mưa chưa xuống. Đại tượng khuyên ăn uống, giữ sức trong lúc chờ, không lao qua chỗ hiểm khi thời chưa tới. | sửa chữ 0.1 |
| `trang/que-19-lam/muc/0/doan` | Gieo được Lâm khi hỏi một việc nghĩa là việc đang lớn dần, bạn có cơ hội tiến tới và đứng ra lo liệu. Lời quẻ nói rất hanh thông, nhưng đến tháng tám có hung. Tức thịnh đang lên thì làm, và tính trước lúc chu kỳ đi xuống. | Gieo được Lâm khi hỏi một việc nghĩa là việc đang lớn dần, bạn có cơ hội tiến tới và đứng ra lo liệu. Lời quẻ nói rất hanh thông, nhưng đến tháng tám có điều xấu. Tức thịnh đang lên thì làm, và tính trước lúc chu kỳ đi xuống. | sửa chữ 0.08 |
| `trang/que-61-trung-phu/hoi_dap/1/dap` | Trong quẻ Trung Phu, lời hào nghiêng về có khi động Cửu Nhị, Lục Tứ, Cửu Ngũ. Nghiêng về chưa nên lúc này khi động Thượng Cửu. Đây là xu hướng rút từ chữ đoán trong lời hào; đọc cả quẻ và quẻ biến mới đủ. | Trong quẻ Trung Phu, lời hào nghiêng về có khi động Cửu Nhị, Cửu Ngũ. Nghiêng về chưa nên lúc này khi động Thượng Cửu. Đây là xu hướng rút từ chữ đoán trong lời hào; đọc cả quẻ và quẻ biến mới đủ. | sửa chữ 0.08 |
| `trang/que-2-khon/hoi_dap/1/dap` | Trong quẻ Khôn, lời hào nghiêng về có khi động Lục Nhị, Lục Tứ, Lục Ngũ. Nghiêng về chưa nên lúc này khi động Thượng Lục. Đây là xu hướng rút từ chữ đoán trong lời hào; đọc cả quẻ và quẻ biến mới đủ. | Trong quẻ Khôn, lời hào nghiêng về có khi động Lục Nhị, Lục Ngũ. Nghiêng về chưa nên lúc này khi động Thượng Lục. Đây là xu hướng rút từ chữ đoán trong lời hào; đọc cả quẻ và quẻ biến mới đủ. | sửa chữ 0.04 |

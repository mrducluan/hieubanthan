# DUYET-10 — soát kho Nhân tướng + Chỉ tay (2026-12-21)

Đợt thứ ba của DUYET-10 (giao việc ghi ở `docs/soat/2026-12-kinhdich.md`). Bộ đo: 1.000 bộ trả lời khảo sát + chỉ tay + trang
bộ vị (`engine/scripts/do_phoi_kb.py`).

## Quy trình

- Tệp soát: `nhan_tuong_kb.json`, `nhan_tuong_sach_ghi.json`, `nhan_tuong_kieu_hinh.json`, `nhan_tuong_lieu_trang.json`,
  `nhan_tuong_do_hinh.json`, `nhantuong_ngu_hanh_va_co_thu.json`, `tuong_do_anh_kb.json`, `chi_tay_kb.json`, `chi_tay_tay_kb.json`,
  `chitay_phuong_tay_kinh_dien.json`.
- Vòng 1: hai lượt đọc hai vai (NT-A kho gốc + sách ghi, NT-B kiểu hình, Liễu Trang, đồ hình, chỉ tay), đối chiếu Thần Tướng
  Toàn Biên, kho `nhan_tuong_co_thu`, Liễu Trang, Cheiro / Benham và phép đo engine. → 48 đề xuất sửa, 26 chỗ nghi, 15 lỗi ghép.
- Vòng 2: phản biện (37 đồng ý · 7 viết khác · 4 bác); tìm bằng chứng chỗ nghi (13 sửa kho · 13 giữ).
- Áp 61 câu bản Việt (máy đo: 43 đổi nghĩa, 18 sửa chữ) + bản Anh cùng lỗi nội dung.

## Vai người xem thấy gì

- **Việc nên làm gắn tuổi cố định** ("trước 30", "quanh 40", "tới 45", "trước 25") — người 81 tuổi và trẻ 14 tuổi cùng nhận.
- **Câu nói "ảnh không đo được"** với lựa chọn có ở Khảo sát tự soi (Nhân Trung vừa, mắt vừa); cằm "tròn" mà thân tả "vuông".
- **Khó hiểu:** "Chính sách xưa dặn" đọc thành "chính sách / quy định"; câu mở bằng "đó là", "đến tuổi ấy" treo lơ lửng khi mục
  hiện riêng; "thịt béo mà ít ánh sáng" dịch từng chữ; "gò dưới (gò Thái Âm)" lệch tên "gò Mặt Trăng".
- **Lặp:** "nghĩa là: Sách ghi:" lặp ở mọi mục chỉ tay nói sát; nhãn lặp trong đoạn; năm lưu niên liền nhau cùng vị trí in
  từng năm (nay gộp).

## Vai chuyên gia thấy gì

- **Khen ngược câu sách cùng trang (5):** trán ngắn, trán lõm, tai mỏng lật, tai nhỏ thấp nói "sách xưa không xem là xấu"; hàm
  bạnh "sức bền rất cao" đặt cạnh câu sách "lòng độc ác".
- **Câu sách gắn sai nét:** sống mũi thấp đang mang «鼻梁無骨必夭» (575 / 1.000 bài) → câu nhẹ cùng sách
  «鼻梁低小早年常有啾唧之災»; trán ngắn → «如上停短削少年不利»; bỏ câu mắt lồi + trừng khỏi "mắt tròn to"; chuyển «隆高有梁»
  sang sống mũi thẳng cao; cằm tròn đầy đang mang câu cằm VUÔNG → «頦圓豐滿侍立成群».
- **SK-1 (13 câu):** khẳng định thể trạng người đọc ("dấu khí huyết gan yếu", "dấu ngủ đủ", "sức bền tốt", "thiếu máu nhẹ"),
  vòng cổ tay khẳng định bền / không bền; vạch chỉ tay phán "trung niên mắc bệnh dai dẳng khó chữa".
- **SX-C2:** Liễu Trang 唇白多難產 dịch "lúc sinh nở nhiều trắc trở" cho mọi phụ nữ môi nhợt (đoán thai) → nói giảm.
- **Sai nghĩa Cheiro:** gò ngón trỏ "muốn được dẫn dắt" (đúng: muốn dẫn dắt người khác).
- **NT-1:** mày giao gán cho sách lời "khuyên tỉa mày", việc nên làm là sửa tướng → bỏ.
- Bốn quy tắc cổ thư lấy từ mục sách bàn tướng trẻ nhỏ → chuyển sang danh sách không đưa vào lời; bỏ mốc tuổi tự đặt ("38–43",
  "1–2 tuần", "1–14 tuổi").
- **Ổn:** cung bàn tay khớp «根基所屬», đồ hình, ba đường chỉ, kinh điển phương Tây, ngưỡng đo ảnh, nhãn kiểu hình.

## Sửa ở cách ghép lời (engine, không đổi phép tính)

`nhan_tuong.py`, `chi_tay_kb.py`, `sach_ghi.py`, `loi_tre.py`, test mới `tests/test_ghep_loi_nhan_tuong_chi_tay.py` (20 ca):
đoạn không lặp nhãn, hộp đặc điểm không mở bằng nhãn trùng tiêu đề, tên lưu niên không lặp và gộp năm liền cùng vị trí, tóm
tắt khớp mức của hộp, mỗi đặc điểm chỉ một chỗ, nhãn "sách ghi" chỉ cho câu trích, `sach_ghi.loi` không lặp tiền tố / lời dẫn,
chỉ tay không ghi "nghĩa là: Sách ghi:". **Bài cho người chưa đủ 16 tuổi** (Nhân tướng + chỉ tay) không còn chuyện người lớn
(con cháu, lương, làm ăn) — qua cửa `loi_tre`.

## Chưa làm / cần anh quyết

- Ngưỡng `do_tay.nguong.tro_dai` 0,96 (≈ trung bình người → một nửa người bị gắn "ngón trỏ dài hơn"); vòng 2 đề xuất ~1,00.
  Chưa đổi vì là ngưỡng đo, cần ảnh thật để hiệu chỉnh.
- Liễu Trang `R_YLZ_QING_p0015_s05_06` chưa xét giới; chỉ tay phái Tây cho trẻ; điểm `cham_cot_noi` còn mở.
- Giữ (khuôn SX-C3 đã duyệt): câu khắc vợ, khen thọ, chừng mực tình cảm nói sát nguyên văn.

## Bảng câu đổi (bản Việt)


### `nhan_tuong_kb.json` — 34 câu (đổi nghĩa 24, sửa chữ 10)

| Chỗ | Câu cũ | Câu mới | Máy đo |
|---|---|---|---|
| `dac_diem/cam_tron_day/sach/trich` | Địa Các phương đình vạn khoảnh điền. | Hài viên phong mãn, thị lập thành quần. | đổi nghĩa 1.0 |
| `dac_diem/may_giao/viec` | Tỉa khoảng giữa hai mày cho rộng bằng một ngón tay. | Khi thấy mình nghĩ quẩn, ghi việc ra giấy và để sang hôm sau mới quyết. | đổi nghĩa 1.0 |
| `dac_diem/tam_dinh_can_chuan_dau_day/viec` | Chia sẻ nguồn lực đúng người để dòng tiền luôn lưu thông. | Ghi chi tiêu mỗi tháng và để riêng một khoản dự phòng. | đổi nghĩa 0.98 |
| `dac_diem/cam_tron_day/sach/y` | Cằm vuông vức, cân đối là tướng có nhà đất (lời chú Nhân Luân Đại Thống Phú). | Cằm tròn, đầy đặn thì người giúp việc đứng hầu thành đàn (Thần Tướng Toàn Biên, cung Nô Bộc). | đổi nghĩa 0.97 |
| `dac_diem/moi_hong/noi_dung` | Môi hồng mịn là dấu khí huyết đủ, tiêu hoá tốt. | Môi hồng mịn: sách xưa chuộng môi hồng, không thâm; Nội Kinh gắn môi với tỳ vị. | đổi nghĩa 0.89 |
| `dac_diem/tai_cao_day/viec` | Giữ nhịp ngủ — vốn bẩm sinh tốt vẫn cần giữ. | Giữ nhịp ngủ đều để giữ sức lâu dài. | đổi nghĩa 0.83 |
| `dac_diem/tai_nho_thap/noi_dung` | Tai nhỏ thấp: thực tế, không ảo tưởng, càng lớn tuổi càng khá. Giai đoạn 1–14 có thể lận đận nhưng không ảnh hưởng về sau. | Tai nhỏ thấp: thực tế, không ảo tưởng. Với tai, sách xưa xem vành tai có rõ nét hay không hơn là to nhỏ — bạn soi gương xem thêm vành tai. | đổi nghĩa 0.82 |
| `dac_diem/ham_banh/noi_dung` | 'Tai cốt' nổi nhìn sau thấy: sức bền và sức chịu đựng rất cao, ý chí mạnh; sách xưa dặn người này đừng cậy sức mà quên nghe. | 'Tai cốt' nổi, nhìn từ sau vẫn thấy: ý chí mạnh, cứng cỏi, khó lay; nên chú ý đừng cậy thế mạnh mà quên nghe người khác. | đổi nghĩa 0.72 |
| `dac_diem/tran_lom/viec` | Cho phép mình thử tối đa ba nghề trước 30, rồi chọn một. | Cho phép mình thử vài hướng trước khi chọn hẳn một. | đổi nghĩa 0.72 |
| `dac_diem/son_can_thap/noi_dung` | Gốc mũi thấp: sách xưa nói khoảng 41 tuổi có một đoạn chuyển — việc, chỗ ở hay sức đổi nhịp. Đời thường: chuẩn bị tài chính và sức khoẻ cho giai đoạn 38–43. | Gốc mũi thấp: sách xưa xem gốc mũi ứng với quãng 41 tuổi, hay là một đoạn đổi nhịp — việc, chỗ ở hay sức. Đời thường: quãng ấy nên dư ra một khoản dự phòng và giữ nếp nghỉ ngơi. | đổi nghĩa 0.71 |
| `dac_diem/moi_nhat/noi_dung` | Môi nhạt khô: thiếu nước, thiếu máu nhẹ hoặc ăn thiếu; Nội Kinh gắn môi với tỳ vị. | Môi nhạt khô: hay gặp khi uống ít nước, ăn thiếu bữa hoặc mệt lâu ngày; kéo dài thì nên đi khám. Nội Kinh gắn môi với tỳ vị. | đổi nghĩa 0.67 |
| `dac_diem/an_duong_do/noi_dung` | Ấn Đường đỏ khô: nóng trong, dễ nổi cáu, dễ to tiếng. Sách khí sắc gọi là 'xích táo khí' — chuyện lời qua tiếng lại dễ xảy ra trong 1–2 tuần. | Ấn Đường đỏ khô: dễ nổi cáu, dễ to tiếng. Sách khí sắc xem sắc đỏ là dễ có chuyện lời qua tiếng lại — mấy hôm ấy nên chú ý lời ăn tiếng nói. | đổi nghĩa 0.63 |
| `dac_diem/sac_sang/noi_dung` | Da sáng, có ánh từ bên trong — sách xưa ví mặt không có ánh thì ngọc cũng như sỏi. Đây là dấu bạn đang ngủ đủ, ăn đúng; việc gì làm lúc này cũng dễ trôi. | Da sáng, có ánh từ bên trong — sách xưa ví mặt không có ánh thì ngọc cũng như sỏi. Giữ nếp ngủ và ăn uống đều để giữ sắc này. | đổi nghĩa 0.56 |
| `dac_diem/son_can_cao/viec` | Duy trì một môn vận động từ giờ tới 45 tuổi. | Duy trì một môn vận động đều đặn. | đổi nghĩa 0.56 |
| `dac_diem/sac_trang_bech/noi_dung` | Trắng bệch, môi nhạt là dấu thiếu sức, thở nông. Nội Kinh gắn sắc trắng với phổi và khí huyết. | Da trắng bệch, môi nhạt: sách khí sắc xem là sắc kém tươi. Nội Kinh gắn sắc trắng với phổi và khí huyết. | đổi nghĩa 0.51 |
| `dac_diem/tran_lom/noi_dung` | Trán dẹt giữa: giai đoạn đầu sự nghiệp dễ đổi hướng vài lần. Sách xưa không xem là xấu — chỉ dặn đừng vội chốt một đời ở tuổi 25. | Trán dẹt giữa: giai đoạn đầu sự nghiệp dễ đổi hướng vài lần. Sách xưa chuộng trán đầy, không lõm, và xem giữa trán ứng với quãng tuổi 25 — quãng ấy đừng vội chốt một hướng đi. | đổi nghĩa 0.51 |
| `dac_diem/tai_cao_day/noi_dung` | Tai cao ngang mày, vành rõ, dái tai dày: sức bền bẩm sinh tốt, tuổi thơ được chăm, trí nhớ bền. Nội Kinh gắn tai với thận. | Tai cao ngang mày, vành rõ, dái tai dày: sách xưa xem là tuổi thơ được chăm, sáng dạ, nhớ lâu. Nội Kinh gắn tai với thận. | đổi nghĩa 0.49 |
| `dac_diem/tai_mong_lat/noi_dung` | Tai mỏng vành lật: tuổi thơ phải tự lo nhiều, tính độc lập, ưa làm theo ý mình; sách xưa không xem là xấu, chỉ dặn giữ sức. | Tai mỏng vành lật: tuổi thơ phải tự lo nhiều, tính độc lập, ưa làm theo ý mình; sách xưa xem tai này khó giữ của, nên chú ý giữ tài sản cẩn thận. | đổi nghĩa 0.47 |
| `dac_diem/son_can_cao/noi_dung` | Gốc mũi cao nối liền trán: sức bền tốt, giai đoạn 41 tuổi đi qua êm, việc giữa đời không bị gãy nhịp. | Gốc mũi cao nối liền trán: sách xưa xem quãng giữa đời (quanh 41 tuổi) đi qua êm, việc không bị gãy nhịp. | đổi nghĩa 0.45 |
| `dac_diem/ham_day/noi_dung` | Nô Bộc đầy vững: người dưới, cộng sự tin cậy; sức chịu đựng tốt, tuổi 72–75 vững. | Nô Bộc đầy vững: người dưới, cộng sự tin cậy; sách xưa xem quãng tuổi 72–75 vững. | đổi nghĩa 0.42 |
| `dac_diem/tam_dinh_tran_ngan/noi_dung` | Thượng đình ngắn: tuổi trẻ phải tự lo nhiều, ít được đỡ; bù lại sớm va chạm nên thực tế. Sách xưa không xem đây là xấu, chỉ là giai đoạn đầu phải tự gây dựng. | Thượng đình ngắn: tuổi trẻ phải tự lo nhiều, ít được đỡ; bù lại sớm va chạm nên thực tế. Sách xưa xem giai đoạn đầu đời của người này kém thuận, phần tự gây dựng là chính. | đổi nghĩa 0.38 |
| `mau/thieu` | Bạn chưa trả lời câu nào về {ten} — phần này ảnh chưa đo được (độ đầy thịt, sắc, nếp, độ cao nhìn nghiêng), mở phần Khảo sát tự soi gương để bổ sung, chương này sẽ đầy hơn. | Bạn chưa trả lời câu nào về {ten} — đây là phần ảnh khó đo (độ đầy thịt, sắc, nếp, độ cao nhìn nghiêng). Mở phần Khảo sát tự soi gương để bổ sung, chương này sẽ đầy hơn. | đổi nghĩa 0.22 |
| `dac_diem/nhan_trung_vua/noi_dung` | Rãnh từ chân mũi tới môi trên dài khoảng một phần ba phần dưới của mặt — mức thường. Sách xưa còn xem rãnh sâu hay nông, thẳng hay lệch; ảnh thẳng không thấy độ sâu nên bạn tự soi thêm dưới ánh sáng chiếu nghiêng. | Rãnh từ chân mũi tới môi trên dài khoảng một phần ba phần dưới của mặt — mức thường. Sách xưa còn xem rãnh sâu hay nông, thẳng hay lệch; bạn tự soi thêm dưới ánh sáng chiếu nghiêng để thấy độ sâu. | đổi nghĩa 0.15 |
| `dac_diem/cot_nhuc_can/noi_dung` | Thịt săn, có đàn hồi, xương không trơ — sách xưa nói béo không nặng nề, gầy không co ro: sức bền tốt, chịu được áp lực mà vẫn mềm trong đối xử. | Thịt săn, có đàn hồi, xương không trơ — sách xưa nói béo không nặng nề, gầy không co ro: chịu được áp lực mà vẫn mềm trong đối xử. | đổi nghĩa 0.13 |
| `dac_diem/may_thua/noi_dung` | Mày thưa: sách xưa nói anh em ít dựa được nhau, phải tự lập; cũng là dấu khí huyết gan hơi yếu, hay mệt. | Mày thưa: sách xưa nói anh em ít dựa được nhau, phải tự lập. | sửa chữ 0.43 |
| `dac_diem/may_giao/noi_dung` | Mày giao nhau che Ấn Đường: người hay nghĩ nhiều, dễ tự dằn vặt, nhìn việc nặng hơn thực. Sách xưa khuyên tỉa cho Ấn Đường thoáng. | Mày giao nhau che Ấn Đường: người hay nghĩ nhiều, dễ tự dằn vặt, nhìn việc nặng hơn thực. Sách xưa chuộng Ấn Đường rộng, phẳng, hai mày giãn ra. | sửa chữ 0.36 |
| `dac_diem/son_can_thap/viec` | Khám tổng quát ở tuổi 40 và để một khoản dự phòng 6 tháng chi tiêu. | Khám tổng quát định kỳ và để một khoản dự phòng 6 tháng chi tiêu. | sửa chữ 0.33 |
| `dac_diem/may_thanh_dai/noi_dung` | Mày dài quá mắt: sách xưa gắn với người có trí và giữ lời, nên bạn bè dễ tin cậy. Sợi mày mượt cũng là dấu khí huyết đều. | Mày dài quá mắt: sách xưa gắn với người có trí và giữ lời, nên bạn bè dễ tin cậy. | sửa chữ 0.3 |
| `dac_diem/tam_dinh_tran_ngan/viec` | Ghi lại ba điều bạn đã tự làm được trước 25 tuổi — đó là vốn thật. | Ghi lại ba điều bạn đã tự làm được — đó là vốn thật. | sửa chữ 0.25 |
| `dac_diem/cham_cot_noi/noi_dung` | Chẩm cốt nổi đầy: sách cốt pháp xem là tướng chịu được trách nhiệm, càng áp lực càng vững; cũng là dấu cổ gáy chắc. | Chẩm cốt nổi đầy: sách cốt pháp xem là tướng chịu được trách nhiệm, càng áp lực càng vững. | sửa chữ 0.24 |
| `dac_diem/cam_tron_day/noi_dung` | Địa Các vuông vức, đầy đặn: hậu vận an, có người dưới tin cậy, về già có chỗ ở ổn. Người này được việc nhờ bền hơn nhờ nhanh. | Cằm tròn, đầy đặn: hậu vận an, có người dưới tin cậy, về già có chỗ ở ổn. Người này được việc nhờ bền hơn nhờ nhanh. | sửa chữ 0.21 |
| `dac_diem/mat_vua/noi_dung` | Mắt dài khoảng một phần năm bề ngang mặt, đuôi không chếch lên cũng không cụp xuống — đúng phép "ngũ nhãn". Sách xưa xem mắt chủ yếu ở thần (ánh nhìn yên hay đảo), phần đó ảnh không đo được. | Mắt dài khoảng một phần năm bề ngang mặt, đuôi không chếch lên cũng không cụp xuống — đúng phép "ngũ nhãn". Sách xưa xem mắt chủ yếu ở thần (ánh nhìn yên hay đảo); phần đó bạn tự soi gương thêm. | sửa chữ 0.2 |
| `dac_diem/le_duong_day/noi_dung` | Ngoạ tằm đầy, tươi: cung Tử Tức thuận — sức nuôi dưỡng tốt, có duyên với trẻ nhỏ và người ít tuổi hơn; cũng là dấu ngủ đủ. | Ngoạ tằm đầy, tươi: cung Tử Tức thuận — sức nuôi dưỡng tốt, có duyên với trẻ nhỏ và người ít tuổi hơn. | sửa chữ 0.19 |
| `dac_diem/son_can_nep/viec` | Vuốt ấm hai bên gốc mũi 30 lần mỗi sáng; khám tim mạch định kỳ quanh tuổi 40. | Vuốt ấm hai bên gốc mũi 30 lần mỗi sáng; khám tim mạch định kỳ. | sửa chữ 0.17 |

### `nhan_tuong_sach_ghi.json` — 14 câu (đổi nghĩa 14, sửa chữ 0)

| Chỗ | Câu cũ | Câu mới | Máy đo |
|---|---|---|---|
| `dac_diem/song_mui_thap/0/chu_de` | suc_ben | tinh_net | đổi nghĩa 1.0 |
| `dac_diem/song_mui_thap/0/nhom` | C | B | đổi nghĩa 1.0 |
| `dac_diem/tam_dinh_tran_ngan/0/chu_de` | gia_dinh | cong_viec | đổi nghĩa 1.0 |
| `dac_diem/tam_dinh_tran_ngan/0/nhom` | C | B | đổi nghĩa 1.0 |
| `dac_diem/song_mui_thap/0/viec` | Tập thở sâu năm phút mỗi sáng trong một tuần. | Tuần này, việc gì hứa với người khác thì nhắn lại một dòng cho rõ. | đổi nghĩa 0.96 |
| `dac_diem/tam_dinh_tran_ngan/0/viec` | Tuần này gọi cho cha mẹ hoặc người đã nuôi mình một cuộc, không vì việc gì. | Chọn một kỹ năng cho việc hiện tại và học đều 20 phút mỗi ngày trong tháng này. | đổi nghĩa 0.94 |
| `dac_diem/tam_dinh_tran_ngan/0/y` | Sách ghi: trán (thượng đình) nhọn hẹp, khuyết lõm thì nhiều tai ách; sách dặn nên cẩn thận giấy tờ, chuyện pháp luật, và quan tâm chăm sóc sức khoẻ cha mẹ nhiều hơn. | Sách ghi: phần trán ngắn và vạt thì thời trẻ không được thuận. | đổi nghĩa 0.93 |
| `dac_diem/song_mui_thap/0/ham_y` | Nên chú ý nếp ăn ngủ đều và đi khám định kỳ, nhất là đường hô hấp. | Nên chú ý nói rõ, ghi lại các thoả thuận nhỏ để bớt chuyện lời qua tiếng lại. | đổi nghĩa 0.92 |
| `dac_diem/tam_dinh_tran_ngan/0/ham_y` | Nên chú ý tự chăm mối dây với gia đình khi đã lớn, đừng để khoảng cách cũ kéo dài. | Nên chú ý đi chậm mà chắc ở những năm đầu, học thêm nghề cho vững. | đổi nghĩa 0.92 |
| `dac_diem/song_mui_thap/0/y` | Sách ghi: sống mũi không có xương thì sách dặn nên khám sức khoẻ thường xuyên, giữ nếp sống điều độ. | Sách ghi: sống mũi thấp, nhỏ thì thời trẻ hay gặp chuyện phiền nhỏ, lời ra tiếng vào. | đổi nghĩa 0.88 |
| `dac_diem/than_sac_gat/0/y` | Sách ghi: thần quá gấp, khí có thừa. | Sách ghi: thần thái quá gấp, khí lực có thừa; ai biết nhẫn nhịn trước nghìn việc mới là bậc trượng phu. | đổi nghĩa 0.71 |
| `dac_diem/nhan_trung_nong/1/y` | Sách ghi: nhân trung trên dưới bằng phẳng mà nông thì khó có con, muộn con; sách dặn nên chăm con kỹ lúc còn nhỏ. | Sách ghi: nhân trung trên dưới bằng phẳng mà nông thì đường con cái muộn và hiếm. | đổi nghĩa 0.59 |
| `dac_diem/giong_khan/0/y` | Sách ghi: thần đục thì hơi gấp, hơi gấp thì tiếng nói khô, gấp mà khàn nhẹ. | Sách ghi: tinh thần không trong thì hơi thở gấp, hơi gấp thì tiếng nói khô, vội và khàn nhẹ. | đổi nghĩa 0.55 |
| `dac_diem/song_mui_lech/0/y` | Sách ghi: đầu mũi nhọn, lệch thì trong lòng hay toan tính quanh co, cộng thêm điều riêng. | Sách ghi: đầu mũi nhọn, lệch thì trong lòng nhiều toan tính quanh co. | đổi nghĩa 0.37 |

### `nhantuong_ngu_hanh_va_co_thu.json` — 7 câu (đổi nghĩa 3, sửa chữ 4)

| Chỗ | Câu cũ | Câu mới | Máy đo |
|---|---|---|---|
| `quy_tac_co_thu/22/y` | Sách ghi: môi trắng nhợt thì lúc sinh nở nhiều trắc trở; sách dặn lúc mang thai nên khám đúng lịch. | Sách ghi: người mẹ đang mang thai mà môi trắng nhợt thì sách dặn nên khám thai đúng lịch. | đổi nghĩa 0.6 |
| `quy_tac_co_thu/10/y` | Sách ghi: (không giữ được phúc) là vì đức không xứng với tướng mạo. | Sách ghi: có tướng quý mà kết cục vẫn không tốt là vì đức không xứng với tướng mạo. | đổi nghĩa 0.58 |
| `quy_tac_co_thu/63/y` | Sách ghi: chỉ kỵ thịt béo mà ít ánh sáng, máu trệ, thần suy; sách dặn nên khám sức khoẻ thường xuyên, giữ nếp sống điều độ. | Sách ghi: chỉ kỵ người béo mà da kém tươi sáng, máu trệ, thần suy; sách dặn nên khám sức khoẻ thường xuyên, giữ nếp sống điều độ. | đổi nghĩa 0.29 |
| `quy_tac_co_thu/12/y` | Sách ghi: đó là sắc mặt lộ vẻ đắc ý; học hành đến nơi, hàm dưỡng thuần thục thì sẽ không còn. | Sách ghi: lúc giàu sang đắc chí mà để lộ vẻ kiêu với người, đó là sắc mặt đắc ý; học hành đến nơi, hàm dưỡng thuần thục thì sẽ không còn. | sửa chữ 0.38 |
| `quy_tac_co_thu/62/y` | Sách ghi: đến tuổi ấy mà da và máu không tươi nhuận, thần khí không vượng thì ắt bị người coi nhẹ, địa vị thấp. | Sách ghi: đến tuổi tướng đã định (nam mười sáu, nữ mười bốn) mà da và máu không tươi nhuận, thần khí không vượng thì ắt bị người coi nhẹ, địa vị thấp. | sửa chữ 0.32 |
| `quy_tac_co_thu/68/ham_y` | Nên chú ý: chính sách cũng dặn một nét chưa trọn thì bù bằng nết và việc làm. | Nên chú ý: ngay sách ấy cũng dặn một nét chưa trọn thì bù bằng nết và việc làm. | sửa chữ 0.24 |
| `quy_tac_co_thu/56/y` | Chính sách xưa dặn: người đời nay dày mỏng khác người xưa, không nên áp cứng sách cũ. | Ngay sách xưa cũng dặn: người đời nay dày mỏng khác người xưa, không nên áp cứng sách cũ. | sửa chữ 0.22 |

### `chi_tay_kb.json` — 4 câu (đổi nghĩa 2, sửa chữ 2)

| Chỗ | Câu cũ | Câu mới | Máy đo |
|---|---|---|---|
| `van/47/y` | Sách ghi: vân như lá liễu chạy qua sông thì nhiều năm sống trong chốn ăn chơi, mê vui chiều mưa sớm mây, đến trung niên vì thế mắc bệnh dai dẳng khó chữa. Nên khám sức khoẻ định kỳ. | Sách ghi: vân như lá liễu chạy qua sông thì nhiều năm sống trong chốn ăn chơi, mê vui chiều mưa sớm mây, đến trung niên vì thế mà sinh bệnh lâu ngày. | đổi nghĩa 0.36 |
| `cung_tay/kham/sach/trung/0/y` | Sách ghi: gò Khảm trũng, vân cắt tản thì từng gặp sóng gió, bị nạn sông nước — sách dặn nhớ cẩn thận khi đi lại và khi làm việc nguy hiểm, nhất là nơi sông nước. | Sách ghi: gò Khảm trũng, vân cắt tản thì đời nhiều sóng gió; sách dặn nhớ cẩn thận khi đi lại và khi làm việc nguy hiểm, nhất là nơi sông nước. | đổi nghĩa 0.24 |
| `van/21/y` | Ba gò dưới ngón trỏ, ngón giữa và ngón út (Tốn, Ly, Khôn) nổi đầy, tròn, bóng, hồng. Sách xem là nhà có của, có ruộng vườn. | Ba gò dưới ngón trỏ, ngón giữa, ngón áp út và ngón út (Tốn, Ly, Khôn) nổi đầy, tròn, bóng, hồng. Sách xem là nhà có của, có ruộng vườn. | sửa chữ 0.11 |
| `van/63/y` | Sách ghi: vân tam sát lấn vào cung vợ con thì về sau hại vợ con, chỉ biết rơi lệ — sách dặn nên quan tâm, chăm sóc sức khoẻ vợ con nhiều hơn; nếu thấy khắc thì về sau nhẹ đi, khỏi phải trung niên ngủ một mình. | Sách ghi: vân tam sát lấn vào cung vợ con thì về sau hại vợ con, chỉ biết rơi lệ; nếu thấy khắc thì về sau nhẹ đi, khỏi phải trung niên ngủ một mình — sách dặn nên quan tâm, chăm sóc sức khoẻ vợ con nhiều hơn. | sửa chữ 0.05 |

### `chi_tay_tay_kb.json` — 2 câu (đổi nghĩa 0, sửa chữ 2)

| Chỗ | Câu cũ | Câu mới | Máy đo |
|---|---|---|---|
| `duong/10/vi_tri` | Một vòng cung ở cạnh bàn tay phía ngón út, từ gò dưới (gò Thái Âm) cong vào giữa rồi lên gò dưới ngón út. Dễ lẫn với đường Thuỷ Tinh nhưng cong hơn. | Một vòng cung ở cạnh bàn tay phía ngón út, từ gò Mặt trăng (phần thịt cạnh bàn tay gần cổ tay) cong vào giữa rồi lên gò dưới ngón út. Dễ lẫn với đường Thuỷ Tinh nhưng cong hơn. | sửa chữ 0.28 |
| `go/muc/0/day/y` | Gò dưới ngón trỏ nổi rõ: Cheiro đọc là người có chí tiến thủ, tự trọng, làm gì cũng hăng hái và muốn được dẫn dắt. | Gò dưới ngón trỏ nổi rõ: Cheiro đọc là người có chí tiến thủ, tự trọng, làm gì cũng hăng hái và muốn đứng ra dẫn dắt người khác. | sửa chữ 0.19 |

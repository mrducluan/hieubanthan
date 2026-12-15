# Báo cáo soát `tuvi_doi_song_kb.json` (DUYET-2, 2026-12-15)

Tệp lời đời thường của Luận giải Tử vi. Đây là báo cáo soát mà sổ duyệt (`engine/app/kb/do_tin.py`) trỏ tới khi chủ dự án
ghi duyệt. Chưa ghi duyệt ở PR này: chủ dự án đọc trang mẫu trước.

## Cách soát

1. **Độ phơi** (`engine/scripts/do_phoi_kb.py`, 1.000 lá): 1.664 câu đo được — 669 hiện ở ≥ 5 % bài, 558 ở ≥ 0,5 %,
   94 hiếm, **343 không hiện ở bài nào** (không cần soát; 72 câu trong đó là ô `ham` của Tử Vi và Thiên Phủ — hai sao
   này không có địa chi nào Hãm theo bảng độ sáng mặc định).
2. **Vòng 1**: bốn lượt đọc theo bằng chứng (câu Toàn Thư trong `tuvi_sach_ghi.json`, kho nghĩa gốc `tuvi_kb.json`,
   luật dự án SK-1 / CY-1 / NL-1 / TUOI-16) ghi 91 lỗi. **Vòng 2**: phản biện không thấy lý do của vòng 1 — đồng ý 61,
   bác 5, viết câu khác 2; soát mù 90 câu vòng 1 cho qua tìm thêm 4.
3. **Năm cửa máy** (`engine/scripts/cua_kb.py`) chạy sau vòng 2 bắt thêm 3 câu cả hai vòng bỏ sót (ô Tật Ách khen
   "hồi sức nhanh" trong khi câu sách cùng ô ghi nhiều bệnh) và xác nhận bằng số: trước khi sửa, bộ lọc Tầng 2 bỏ oan
   43 hộp trên 1.000 bài (14 bài người lớn mất cả hộp "Ba việc nên làm") vì câu KB dùng cụm "người thứ ba" theo nghĩa
   người ngoài; sau khi sửa: 0.
4. **Đổi nghĩa do máy đo** (`engine/scripts/soat_kb.py sua`): câu mới khác câu cũ từ 0,45 trở lên, hoặc đổi một từ lật
   chiều (không, ít, dễ, nên…).

## Bảy quyết định chung (chủ dự án giao em quyết, 2026-12-15)

| # | Câu hỏi | Quyết | Vì sao |
|---|---|---|---|
| 1 | Câu sách và kho nghĩa gốc nói khác nhau | Cùng một chuyện mà ngược nhau → sửa lời cho hết ngược. Khác khía cạnh → giữ lời, ghi `doi_chieu` để bài hiện "sách nói khác" | Người đọc không nhận hai câu chọi nhau trong một hộp; cơ chế `doi_chieu` đã có |
| 2 | Phần cơ thể theo ngũ hành hay theo câu Toàn Thư | Giữ theo ngũ hành (một nguồn `suc_khoe_kb`, SK-1), sửa câu dẫn: "Theo sách xưa" → "Theo cách người xưa xếp các sao" | Câu dẫn cũ gán cho sách điều sách không ghi |
| 3 | Ô "lúc sáng" mang nhận định về người khác | Giữ khi có câu sách `khi: chung` và lời đã nói nghiêng ("có khi") | Có nguồn, không phán |
| 4 | 72 câu `ham` của Tử Vi, Thiên Phủ | Giữ trong tệp, không soát, cửa máy ghi là câu không hiện | Xoá là đổi cấu trúc KB ngoài phạm vi; phái khác có thể dùng |
| 5 | Bài cho trẻ chưa đủ 16 tuổi | Chủ đề + việc nên làm của năm / giai đoạn lấy ô trẻ ở MỌI cung (trước chỉ Phu Thê, Tử Nữ); thêm `chu_de_nho` cho Tài Bạch, Quan Lộc; hộp cách cục Đào hoa phạm chủ không tới trẻ | Trẻ 10 tuổi không nhận "tăng thu nhập", "vị trí trong nghề" |
| 6 | Hai sao khác nhau gần trùng lời | Sửa bên sao mà nét ấy KHÔNG phải nét riêng (Phá Quân / Tử Nữ); cặp chỉ giống ý, khác chữ thì giữ | Giữ lời ở sao có căn cứ trong kho gốc |
| 7 | Ba cặp sát tinh dùng chung câu | Tách: mỗi sao một vế theo nghĩa riêng (Kình = va chạm lúc nóng, Đà = dây dưa…) | Hai sao khác nhau không nhận một lời |

## Việc còn mở

- **Bài cho trẻ chưa đủ 16 tuổi** — chủ dự án chọn phương án (a) 2026-12-15: bài Luận giải toàn bộ của trẻ bỏ chương việc
  làm, tiền bạc (Tử vi thêm chương đường bay) và hai dòng "Cần lưu ý" tiền bạc, công việc; chỗ mượn chương (hỏi đáp, Chân
  dung, Thời gian tới) giữ đủ. Đo trên 8 lá trẻ mẫu, bài Tử vi: "đầu tư", "lương", "sự nghiệp", "đổi việc", "kinh doanh"
  từ 4–8 bài xuống 0; "vay" 8 → 3; "thu nhập" 7 → 1. **Còn lại**: "đồng nghiệp" (chương Bạn bè, 8 / 8 bài) và "sếp" (lời
  cung Phụ Mẫu ở chương Gia đình, 8 / 8 bài) — hai chương này hợp tuổi nên giữ, lời vẫn là lời người lớn. Nợ ghi ở
  `engine/fixtures/golden/cua_kb_no.json`, chỉ được giảm.
- **Kho gốc chưa soát**: `tuvi_kb.json`, `tuvi_cach_cuc.json`, lời Việt của `tuvi_sach_ghi.json`, `suc_khoe_kb.json`,
  `chu_y_kb.json`, `tu_dien.json`. Lượt này mới đối chiếu VỚI chúng, chưa soát CHÚNG.
- 12 ô cửa 4 còn nghi (lời khen chủ đề mà câu sách có điều kiện chê) đã xem tay, không ngược hẳn — ghi ở sổ nợ.
- Bản tiếng Anh: 74 câu đã cập nhật theo; chờ người bản xứ đọc như cả tệp.

## 74 câu đã đổi

Cột *Hiện* = số bài trong 1.000 bài mẫu có câu này. *Đổi* = độ khác biệt máy đo (0–1).

| Loại | Đổi | Hiện | Đường dẫn | Trước | Sau |
|---|---|---|---|---|---|
| **Đổi nghĩa** | 0.98 | 27 | `hoa_linh_vuc/Quyền/Phúc Đức/loi_khuyen` | Mỗi ngày dành một khoảng không điện thoại, không việc, chỉ để đầu óc nghỉ. | Khi đang bế tắc, hỏi ý một người thân trước khi tự quyết một mình. |
| **Đổi nghĩa** | 0.98 | 0 | `sao_linh_vuc/Liêm Trinh/Tật Ách/ham/manh` | Bạn biết cơ thể mình cần gì khi chịu lắng nghe nó. | Bạn bền bỉ, đang mệt vẫn ráng làm cho xong phần việc đã nhận. |
| **Đổi nghĩa** | 0.96 | 0 | `hoa_linh_vuc/Lộc/Tật Ách/y` | Cơ thể bạn hồi lại khá nhanh sau những đợt mệt, miễn là bạn chịu nghỉ. | Sức của bạn nhìn chung giữ được đều; chỗ dễ vấp là ăn uống, nghỉ ngơi quá đà lúc đang thoải mái. |
| **Đổi nghĩa** | 0.96 | 40 | `sao_linh_vuc/Liêm Trinh/Nô Bộc/ham/loi_khuyen` | Khi bạn bè kể xấu về ai, nghe thôi, không kể lại và không đứng ra phân xử. | Hứa gì với người làm cùng thì ghi lại và làm đúng; tuần này rà một lời hứa còn treo và làm cho xong. |
| **Đổi nghĩa** | 0.96 | 0 | `sao_linh_vuc/Thiên Tướng/Phúc Đức/sang/loi_khuyen` | Mỗi tháng có một ngày không nhận lời giúp ai, chỉ làm việc mình thích. | Chọn một việc mới bạn đã định làm từ lâu, và trong tuần này làm bước đầu tiên trong mười lăm phút. |
| **Đổi nghĩa** | 0.96 | 9 | `sao_linh_vuc/Thái Âm/Nô Bộc/ham/manh` | Bạn có trực giác khá tốt về người, gặp vài lần là đoán được ai thật lòng, ai không. | Bạn chịu lắng nghe và chu đáo với bạn bè, ai tìm tới cũng được bạn dành thời gian. |
| **Đổi nghĩa** | 0.95 | 54 | `sao_linh_vuc/Thái Âm/Thiên Di/ham/loi_khuyen` | Mỗi lần tới nơi mới, chủ động bắt chuyện với một người trước, kể cả chỉ là hỏi chỗ ăn trưa gần đó. | Ở chỗ đông người, gặp chuyện bàn tán thì chỉ nghe, không thêm lời; việc quan trọng thì xác nhận lại bằng tin nhắn. |
| **Đổi nghĩa** | 0.95 | 0 | `sao_linh_vuc/Thất Sát/Tật Ách/ham/manh` | Bạn hồi sức khá nhanh khi chịu nghỉ đúng cách. | Bạn dứt khoát: đã quyết nghỉ là nghỉ hẳn, không vừa nghỉ vừa lo việc. |
| **Đổi nghĩa** | 0.93 | 1 | `luu_y_mang/tinh_cam/can_bang/luu_y` | Tình cảm có ngọt có va; hiểu nhịp của nhau thì êm hơn nhiều. | Tình cảm ở mức vừa: không vướng lớn, nhưng điều mình cần phải nói ra thì người kia mới biết. |
| **Đổi nghĩa** | 0.92 | 35 | `sao_linh_vuc/Thiên Đồng/Nô Bộc/sang/loi_khuyen` | Khi cần làm việc lớn, chọn người theo việc họ đã làm được, đừng chọn chỉ vì ngồi cùng thấy vui. | Việc đã giao cho người khác, hẹn sẵn một mốc giữa chừng để cùng họ xem lại, đừng đợi tới hạn mới kiểm. |
| **Đổi nghĩa** | 0.90 | 0 | `tuan_triet/Tật Ách/tuan` | Cơ thể bạn hồi sức chậm: mệt một đợt thì lâu lại sức hơn người khác. | Chuyện sức khoẻ của bạn hợp nhịp chậm mà đều: sau một đợt mệt, bạn cần cho mình đủ thời gian nghỉ rồi mới làm tiếp. |
| **Đổi nghĩa** | 0.88 | 26 | `sao_linh_vuc/Thất Sát/Điền Trạch/ham/de_vap` | Chỗ ở dễ thay đổi nhiều, sống tạm bợ lâu vì bạn thấy chưa cần ổn định. | Bạn dễ quyết chuyện chỗ ở nhanh và liều, chuyển đi hay ký thuê khi chưa tính kỹ, rồi ở tạm lâu hơn dự định. |
| **Đổi nghĩa** | 0.87 | 48 | `sao_linh_vuc/Cự Môn/Điền Trạch/ham/manh` | Bạn cẩn trọng với giấy tờ nhà đất, nhờ vậy tránh được nhiều rắc rối người khác hay gặp. | Bạn hay hỏi cho ra lẽ, nên khi đã ngồi xem giấy tờ nhà đất thì ít bỏ sót chỗ chưa rõ. |
| **Đổi nghĩa** | 0.86 | 27 | `hoa_linh_vuc/Khoa/Huynh Đệ/y` | Anh chị em ăn ở hoà nhã, hay được người ngoài khen, và biết góp ý đúng lúc. | Anh chị em hay bạn thân thường cho bạn lời khuyên đúng lúc, giúp về tinh thần nhiều hơn về tiền. |
| **Đổi nghĩa** | 0.83 | 71 | `hoa_linh_vuc/Quyền/Phụ Mẫu/y` | Cha mẹ hoặc sếp có tiếng nói mạnh, đôi khi bạn thấy mình bị quản nhiều. | Cha mẹ hoặc sếp là người nghiêm, có uy, hay đặt yêu cầu cao với bạn. |
| **Đổi nghĩa** | 0.81 | 27 | `hoa_linh_vuc/Quyền/Phúc Đức/y` | Bạn có ý chí giữ nếp nhà, nhưng đầu óc ít khi chịu nghỉ. | Bạn có ý chí mạnh, tự quyết chuyện tinh thần của mình và ít khi để người khác lay. |
| **Đổi nghĩa** | 0.81 | 0 | `sao_linh_vuc/Thái Dương/Tật Ách/sang/manh` | Bạn có sức bền, làm nhiều vẫn vui, và biết lấy lại sức nhanh nếu chịu nghỉ. | Bạn làm nhiều vẫn vui, và giữ được tinh thần cho cả những người xung quanh. |
| **Đổi nghĩa** | 0.80 | 25 | `luu_y_mang/tien_bac/can_bang/luu_y` | Tiền vào ra đều nhưng chưa dư; giữ được bao nhiêu tuỳ thói quen chi tiêu. | Tiền vào ra đều nhưng ít khi dư nhiều; chỗ dễ vấp là chưa rõ tiền hao vào đâu. |
| **Đổi nghĩa** | 0.79 | 42 | `sao_linh_vuc/Liêm Trinh/Phu Thê/sang/manh` | Bạn yêu hết lòng, chung thuỷ, và mong người ấy cũng giữ trọn như vậy. | Bạn yêu hết lòng, đã thương ai thì dồn cả tâm sức cho người ấy. |
| **Đổi nghĩa** | 0.75 | 0 | `van_han/nho/loc/Mệnh/nhan` | năm con lớn nhanh, vui khoẻ | năm con vui, nhiều sức |
| **Đổi nghĩa** | 0.74 | 0 | `sao_linh_vuc/Thái Dương/Tật Ách/sang/de_vap` | Bạn dễ làm quá sức vì không nỡ từ chối; sách xưa gắn mảng này với vùng đầu, đôi mắt và nhịp tim, nên chăm sóc phòng ngừa. | Bạn dễ làm quá sức vì không nỡ từ chối, thức khuya và nhìn màn hình nhiều mà quên cho mình nghỉ. |
| **Đổi nghĩa** | 0.74 | 28 | `sao_linh_vuc/Tử Vi/Phụ Mẫu/sang/loi_khuyen` | Trong bữa cơm với cha mẹ tuần này, hỏi họ một chuyện ngày xưa của họ và chỉ nghe, không góp ý. | Trong bữa cơm với cha mẹ tuần này, kể thật một chuyện nhỏ bạn đang giữ trong lòng, mở đầu bằng "con muốn kể bố mẹ nghe một chuyện". |
| **Đổi nghĩa** | 0.73 | 42 | `sao_linh_vuc/Liêm Trinh/Nô Bộc/sang/loi_khuyen` | Giữ rõ ranh giới: chuyện tiền và việc với bạn bè luôn có tin nhắn hoặc giấy tờ ghi lại. | Giữ rõ ranh giới: việc chung bàn trong giờ làm và có tin nhắn ghi lại, chuyện tình cảm riêng để ngoài chỗ làm. |
| **Đổi nghĩa** | 0.73 | 34 | `sao_linh_vuc/Thất Sát/Mệnh/ham/loi_khuyen` | Khi thấy mình nóng lên, ra khỏi phòng uống một cốc nước, đếm tới mười rồi mới trả lời. | Khi thấy mình nóng lên, nói 'cho tôi mười phút', đi một vòng cho hạ nhiệt rồi mới quay lại trả lời. |
| **Đổi nghĩa** | 0.73 | 0 | `suc_khoe/Tham Lang/bo_phan` | gan, thận và sinh lý | gan và thận |
| **Đổi nghĩa** | 0.72 | 600 | `nhom_sao_chi_tiet/Địa Không` | dễ có khoản hụt hoặc kế hoạch đổ giữa chừng | dễ có khoản hụt khi mạo hiểm |
| **Đổi nghĩa** | 0.71 | 60 | `sao_linh_vuc/Cự Môn/Phu Thê/sang/manh` | Trong tình cảm, bạn thích nói rõ ràng, và hai người có thể gỡ gần như mọi chuyện bằng cách ngồi nói với nhau. | Trong tình cảm, bạn thích nói rõ ràng, có chuyện gì cũng muốn ngồi xuống nói cho ra lẽ với người ấy. |
| **Đổi nghĩa** | 0.69 | 0 | `hoa_linh_vuc/Lộc/Tật Ách/loi_khuyen` | Ngủ bù đúng lúc thay vì cố thêm một ngày, nhất là sau những tuần dồn việc. | Giữ bữa ăn chừng mực cả lúc vui, và ngủ bù đúng lúc sau những tuần dồn việc. |
| **Đổi nghĩa** | 0.68 | 37 | `cach_cuc_doi_thuong/kinh_da_giap_menh` | Bạn hay thấy áp lực từ hai phía và phải tự lực nhiều; đổi lại bạn rèn được sự cứng cỏi ít ai có. | Bạn hay thấy áp lực từ hai phía và phải tự lực nhiều; chủ động giữ một khoảng riêng cho mình và có sẵn kế hoạch dự phòng cho việc lớn. |
| **Đổi nghĩa** | 0.67 | 26 | `sao_linh_vuc/Thất Sát/Huynh Đệ/ham/loi_khuyen` | Sau một trận cãi với anh chị em, chủ động nhắn một câu hỏi thăm trong vòng ba ngày, không cần nhắc lại chuyện cũ. | Sau một trận cãi với anh chị em, trong tuần đó rủ họ một bữa cơm hay một cốc cà phê, không nhắc lại chuyện cũ. |
| **Đổi nghĩa** | 0.66 | 1 | `sao_linh_vuc/Phá Quân/Tử Nữ/sang/de_vap` | Bạn dễ đổi cách dạy con liên tục, nay cứng mai mềm, khiến con khó biết điều gì là cố định. | Bạn dễ bỏ hẳn cách dạy con đang dùng để làm lại từ đầu mỗi khi thấy chưa ổn, khiến con khó biết điều gì là cố định. |
| **Đổi nghĩa** | 0.65 | 2 | `cach_cuc_doi_thuong/nhat_nguyet_tinh_minh` | Bạn cân bằng giữa lý trí và tình cảm, học hành thuận; người nhà, nhất là cha mẹ, thường là chỗ dựa. | Bạn cân bằng giữa lý trí và tình cảm, học hành thuận và dễ có tiếng tốt; rèn sâu một nghề thì tiếng ấy bền. |
| **Đổi nghĩa** | 0.65 | 2 | `cach_cuc_doi_thuong/quyen_sat_hoa_loc` | Bạn cứng cỏi, từng qua nhiều phen gian khó và biến áp lực thành uy tín; nhớ mềm mỏng với người thân. | Bạn cứng cỏi, càng qua việc khó càng có uy; nhớ mềm mỏng với người thân. |
| **Đổi nghĩa** | 0.65 | 80 | `hoa_linh_vuc/Khoa/Tài Bạch/y` | Tiền đến nhờ uy tín và chuyên môn hơn là nhờ liều; khi kẹt thường có người sẵn lòng cho mượn. | Tiền đến nhờ uy tín, chuyên môn, bằng cấp hơn là nhờ liều hay may rủi. |
| **Đổi nghĩa** | 0.65 | 21 | `sao_linh_vuc/Thiên Cơ/Mệnh/ham/de_vap` | Bạn dễ nóng vội, nghĩ ra cách mới là muốn làm ngay, rồi đổi ý giữa chừng khi gặp chuyện chưa vừa. | Bạn dễ nghĩ vòng vo, lo xa, tính mãi chưa chốt, rồi lại đổi ý giữa chừng khi gặp chuyện chưa vừa. |
| **Đổi nghĩa** | 0.64 | 288 | `luu_y_mang/con_cai/thuan/luu_y` | Với con bạn gần gũi và có nếp; chỗ dễ vấp là kỳ vọng cao hơn sức con. | Chuyện con cái, hay người nhỏ tuổi bạn dìu dắt, khá thuận; chỗ dễ vấp là kỳ vọng cao hơn sức con. |
| **Đổi nghĩa** | 0.64 | 38 | `sao_linh_vuc/Thái Dương/Tài Bạch/ham/de_vap` | Bạn dễ chi cho người khác trước, đến lúc chính mình cần thì lại hụt. | Bạn dễ làm vất vả mà tiền về chưa xứng công, lại hay chi cho người khác trước nên lúc mình cần thì hụt. |
| **Đổi nghĩa** | 0.62 | 0 | `sao_linh_vuc/Thất Sát/Tật Ách/sang/manh` | Bạn có thể lực tốt, chịu được những đợt làm việc cường độ cao mà vẫn đứng vững. | Bạn chịu áp lực tốt, trụ được qua những đợt làm việc cường độ cao mà nhiều người bỏ giữa chừng. |
| **Đổi nghĩa** | 0.60 | 39 | `sao_linh_vuc/Phá Quân/Điền Trạch/ham/de_vap` | Chỗ ở dễ chưa ổn, đồ đạc hay hỏng, bừa, hoặc bạn chưa tìm được nơi muốn ở lâu. | Chỗ ở của bạn dễ thiếu ổn định, nhà hay để bừa, việc sửa để dồn, hoặc bạn chưa tìm được nơi muốn ở lâu. |
| **Đổi nghĩa** | 0.57 | 1 | `cach_cuc_doi_thuong/minh_chau_xuat_hai` | Bạn thông minh, dễ thích nghi, hay được người xung quanh soi đường; chọn chỗ làm tốt là bạn lớn nhanh. | Bạn thông minh, dễ thích nghi và dễ có tiếng tốt, nhất là qua đường học hành; chọn chỗ học, chỗ làm tốt là bạn lớn nhanh. |
| **Đổi nghĩa** | 0.57 | 113 | `suc_khoe/Liêm Trinh/thoi_quen` | Căng thẳng dồn nén, giữ chuyện trong lòng, làm việc theo cảm hứng. | Căng thẳng dồn nén, giữ chuyện trong lòng, nóng lên thì khó hạ. |
| **Đổi nghĩa** | 0.54 | 0 | `sao_linh_vuc/Thái Âm/Tật Ách/ham/manh` | Bạn nhận ra sớm khi mình bắt đầu căng, chỉ cần chịu dừng lại một chút là hồi lại khá nhanh. | Bạn nhận ra sớm khi mình bắt đầu căng, và biết dừng lại một chút trước khi quá sức. |
| **Đổi nghĩa** | 0.52 | 573 | `nhom_sao_chi_tiet/Kình Dương` | việc bất ngờ thường là va chạm hoặc chuyện kéo dài | việc bất ngờ thường là va chạm lúc nóng vội |
| **Đổi nghĩa** | 0.52 | 543 | `nhom_sao_chi_tiet/Đà La` | việc bất ngờ thường là va chạm hoặc chuyện kéo dài | việc bất ngờ thường là chuyện dây dưa, kéo dài |
| **Đổi nghĩa** | 0.50 | 537 | `nhom_sao_chi_tiet/Linh Tinh` | chuyện thường bắt đầu từ lúc nóng vội hoặc lo ngầm | chuyện thường bắt đầu từ nỗi lo ngầm |
| **Đổi nghĩa** | 0.50 | 5 | `sao_linh_vuc/Tham Lang/Phụ Mẫu/ham/manh` | Bạn ít câu nệ với cha mẹ, nói chuyện thoải mái, nên họ thấy gần bạn. | Bạn ít câu nệ với cha mẹ, nói chuyện thoải mái, kể cả khi sống xa nhà. |
| **Đổi nghĩa** | 0.48 | 0 | `sao_linh_vuc/Phá Quân/Tật Ách/sang/de_vap` | Bạn dễ sống cường độ cao, thức khuya, làm dồn, rồi đuối sức một lần. | Bạn dễ sống cường độ cao, thức khuya, làm dồn, rồi có lúc đuối hẳn phải nghỉ dài. |
| **Đổi nghĩa** | 0.47 | 34 | `tuan_triet/Huynh Đệ/tuan` | Anh chị em ít khi giúp được bạn ngay lúc cần; tình thân rõ dần khi mọi người đã lớn và có gia đình riêng. | Sự giúp đỡ từ anh chị em thường đến chậm; tình thân rõ dần khi mọi người đã lớn và có gia đình riêng. |
| **Đổi nghĩa** | 0.45 | 12 | `sao_linh_vuc/Vũ Khúc/Điền Trạch/ham/de_vap` | Bạn dễ quyết mua bán nhà đất nhanh theo cảm tính, rồi kẹt tiền trả góp. | Bạn dễ quyết mua bán nhà đất nhanh, quá tay so với sức mình, rồi kẹt tiền trả góp. |
| **Đổi nghĩa** | 0.45 | 20 | `tuan_triet/Tử Nữ/tuan` | Chuyện con cái thường đến muộn hơn dự tính, hoặc con chậm lộ khả năng nhưng về sau tiến đều. | Chuyện con cái thường cần bạn kiên nhẫn hơn dự tính; con có thể chậm lộ khả năng nhưng về sau tiến đều. |
| **Đổi nghĩa** | 0.40 | 52 | `sao_linh_vuc/Vũ Khúc/Nô Bộc/sang/de_vap` | Bạn dễ chỉ nhìn hiệu quả, ít để ý cảm xúc của người làm cùng, nên khó giữ người lâu. | Bạn dễ chỉ nhìn hiệu quả, ít để ý cảm xúc của người làm cùng, nên người ta nghe lời bạn mà ít gần bạn. |
| **Đổi nghĩa** | 0.18 | 79 | `sao_linh_vuc/Thái Dương/Điền Trạch/sang/manh` | Nhà bạn thường sáng sủa, cửa mở đón khách, và bạn thường được nhờ phần nhà đất hay chỗ dựa của cha ông để lại, việc của bạn là giữ gìn và vun thêm. | Nhà bạn thường sáng sủa, cửa mở đón khách. Bạn cũng dễ được nhờ phần nhà đất hay chỗ dựa cha ông để lại; việc của bạn là giữ gìn và vun thêm. |
| **Đổi nghĩa** | 0.17 | 42 | `suc_khoe/Thiên Lương/thoi_quen` | Hay lo cho người khác, ôm nỗi lo vào người, bỏ bữa khi bận việc giúp ai đó. | Lo cho người khác nhiều, ôm nỗi lo vào người, bỏ bữa khi bận việc giúp ai đó. |
| **Đổi nghĩa** | 0.15 | 66 | `nhom_sao_linh_vuc/cat/Tử Nữ/y` | Con cái sáng dạ, dễ được người khác quý và nâng đỡ. | Con cái thường sáng dạ, dễ được người khác quý và nâng đỡ. |
| **Đổi nghĩa** | 0.11 | 84 | `van_han/ky_nhap/Tài Bạch/tre/y` | Tiền vào ra thất thường; khoản chi bất ngờ hay đến đúng lúc bạn vừa tiêu nhiều. | Tiền dễ vào ra thất thường; khoản chi bất ngờ hay đến đúng lúc bạn vừa tiêu nhiều. |
| Mới | 1.00 | 17 | `dai_han/Quan Lộc/chu_de_nho` |  | việc học và các hoạt động ở trường |
| Mới | 1.00 | 23 | `dai_han/Tài Bạch/chu_de_nho` |  | tiền tiêu vặt và cách dùng tiền |
| Sửa chữ | 0.41 | 102 | `luu_y_mang/con_cai/can_bang/luu_y` | Với con, bạn lo chu đáo nhưng dễ nghiêm hơn mình nghĩ. | Với con, hay người nhỏ tuổi bạn dìu dắt, bạn lo chu đáo nhưng dễ nghiêm hơn mình nghĩ. |
| Sửa chữ | 0.40 | 72 | `sao_linh_vuc/Cự Môn/Tài Bạch/sang/de_vap` | Trong làm ăn bạn dễ tin lời hứa miệng, rồi tranh cãi khi hai bên nhớ khác nhau. | Trong làm ăn bạn dễ chốt việc bằng lời nói, rồi tranh cãi khi hai bên nhớ khác nhau. |
| Sửa chữ | 0.38 | 601 | `nhom_sao_chi_tiet/Địa Kiếp` | dễ có khoản hụt hoặc kế hoạch đổ giữa chừng | dễ có khoản mất bất ngờ hoặc kế hoạch đổ giữa chừng |
| Sửa chữ | 0.32 | 124 | `sat_loi_khuyen/Nô Bộc/kinh_da` | Với người hay va chạm trong nhóm, nói chuyện trực tiếp một lần, có người thứ ba thì tốt hơn. | Với người hay va chạm trong nhóm, nói chuyện trực tiếp một lần, có thêm một người làm chứng thì tốt hơn. |
| Sửa chữ | 0.31 | 0 | `sao_linh_vuc/Cự Môn/Tật Ách/sang/manh` | Bạn chịu tìm hiểu kỹ về sức khoẻ của mình, hỏi đúng câu khi đi khám và làm theo có lý do. | Bạn chịu tìm hiểu kỹ về sức khoẻ của mình, hỏi đúng câu khi đi khám và hiểu vì sao mình cần làm theo. |
| Sửa chữ | 0.29 | 560 | `nhom_sao_chi_tiet/Hỏa Tinh` | chuyện thường bắt đầu từ lúc nóng vội hoặc lo ngầm | chuyện thường bắt đầu từ lúc nóng vội |
| Sửa chữ | 0.28 | 14 | `dai_han/Phu Thê/tuoi_nho` | Tuổi đi học, đây là lúc học cách làm bạn và cư xử với người khác giới. | Tuổi đi học, đây là lúc học cách làm bạn và cư xử với bạn cùng tuổi. |
| Sửa chữ | 0.27 | 31 | `sao_linh_vuc/Thiên Cơ/Phụ Mẫu/sang/loi_khuyen` | Khi cha mẹ hay sếp nhờ việc, hỏi lại một câu "mình muốn kết quả thế nào ạ?" trước khi làm. | Khi cha mẹ hay sếp nhờ việc, hỏi lại một câu "bố mẹ muốn kết quả thế nào ạ?" hoặc "anh chị muốn kết quả thế nào ạ?" trước khi làm. |
| Sửa chữ | 0.23 | 0 | `than_cu/Mệnh/y` | Thân và Mệnh cùng chỗ: con người bạn ít đổi theo tuổi, điểm mạnh và điểm vấp đi theo bạn suốt đời. | Con người bạn ít đổi theo tuổi: điểm mạnh và điểm vấp đi theo bạn suốt đời. |
| Sửa chữ | 0.19 | 41 | `suc_khoe/Thái Âm/loi_khuyen` | Tắt màn hình sớm trước giờ ngủ, giữ ấm cơ thể, khám mắt và nội tiết định kỳ. | Tắt màn hình sớm trước giờ ngủ, giữ ấm cơ thể; kiểm tra thận, khám mắt và nội tiết định kỳ. |
| Sửa chữ | 0.18 | 1 | `dai_han/Mệnh/can_bang` | Mười năm định hình nếp sống — chọn hai ba thói quen nền và giữ cho đều. | Lúc định hình nếp sống — chọn hai ba thói quen nền và giữ cho đều. |
| Sửa chữ | 0.18 | 14 | `sao_linh_vuc/Vũ Khúc/Tài Bạch/ham/loi_khuyen` | Ghi mọi khoản chi trong một tháng vào điện thoại, cuối tháng cắt bớt mục tiêu nhiều nhất. | Ghi mọi khoản chi trong một tháng vào điện thoại, cuối tháng cắt bớt khoản đã tiêu nhiều nhất. |
| Sửa chữ | 0.16 | 42 | `sao_linh_vuc/Cự Môn/Huynh Đệ/ham/loi_khuyen` | Có chuyện gì với anh chị em, nói trực tiếp với người đó, không kể qua người thứ ba. | Có chuyện gì với anh chị em, nói trực tiếp với người đó, không kể qua người khác. |
| Sửa chữ | 0.14 | 37 | `sao_linh_vuc/Cự Môn/Mệnh/ham/loi_khuyen` | Khi thấy nghi ai, kiểm chứng bằng một câu hỏi thẳng với chính người đó trước khi kể với người thứ ba. | Khi thấy nghi ai, kiểm chứng bằng một câu hỏi thẳng với chính người đó trước khi kể với người khác. |
| Sửa chữ | 0.12 | 0 | `dai_han/Mệnh/thuan` | Mười năm hợp để chọn hướng đi riêng và thử sức ở việc bạn thật sự muốn. | Hợp để chọn hướng đi riêng và thử sức ở việc bạn thật sự muốn. |
| Sửa chữ | 0.11 | 0 | `cach_cuc_doi_thuong/song_loc_giap_menh` | Bạn dễ được hưởng lợi từ gia đình, người thân hay môi trường, ít khi túng thiếu; dùng điều đó để làm việc lớn hơn. | Bạn dễ được hưởng lợi từ gia đình, người thân hay môi trường, ít khi túng thiếu kéo dài; dùng điều đó để làm việc lớn hơn. |
| Sửa chữ | 0.11 | 0 | `dai_han/Mệnh/can_chu_dong` | Mười năm dễ tự gồng — đặt ít mục tiêu hơn và nhờ người góp ý trước quyết định lớn. | Dễ tự gồng — đặt ít mục tiêu hơn và nhờ người góp ý trước quyết định lớn. |

Ngoài tệp này: gỡ 5 ghi chú `doi_chieu` ở `tuvi_sach_ghi.json` (Thái Dương / Tật Ách, Vũ Khúc / Nô Bộc, Liêm Trinh /
Phu Thê, Tham Lang / Phụ Mẫu, Cự Môn / Phu Thê) vì lời ô đã sửa cho hết ngược câu sách.

## Ghi duyệt

Chủ dự án đọc trang mẫu (mọi câu máy đo là đổi nghĩa + 3 % câu ngẫu nhiên theo độ phơi, đặt trong bài Luận giải thật) và duyệt
2026-12-15. Sổ duyệt ghi `may_soat_noi_dung` — không phải "đã thẩm định" (EEAT-1 giữ nguyên); nhãn `trang_thai` của tệp không đổi.

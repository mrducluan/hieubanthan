# DUYET-10 — soát kho Phong thuỷ (2026-12-21)

Đợt thứ hai của DUYET-10 (giao việc ghi ở `docs/soat/2026-12-kinhdich.md`). Bộ đo: 1.000 nhà mẫu + hỏi đáp golden + trang kiến
thức Phong thuỷ (`engine/scripts/do_phoi_kb.py`).

## Quy trình

- Tệp soát: `phongthuy_kb.json`, `phongthuy_sach_ghi.json`, `phongthuy_huyen_khong.json` (81 cặp sao), `phongthuy_cung_menh.json`,
  `phongthuy_tam_yeu.json`, `phongthuy_tham_thi_trach_van.json`, `phongthuy_do_thi.json`, `phongthuy_doi_song.json`,
  `phongthuy_hoi_gi_kb.json`, `bo_sung_dau_hieu.json` (23 trang dấu hiệu). `doanh_chu_mat_bang_kb.json` giữ sổ cũ.
- Vòng 1: hai lượt đọc hai vai (PT-A Huyền Không, PT-B Bát trạch / Tam Yếu / Thập Thư / hình thế), đối chiếu kho nguồn
  `phongthuy_co_thu`, `duong_trach_thap_thu`, `duong_trach_tam_yeu`, `phongthuy_huyen_khong_co_thu` và phép tính engine.
  → 59 đề xuất sửa, 21 chỗ nghi.
- Vòng 2: phản biện (48 đồng ý · 11 viết khác · 0 bác); tìm bằng chứng chỗ nghi (19 sửa kho · 2 giữ). Vòng 3: soát chung mọi ô
  81 cặp cho các lỗi lặp khuôn vòng 2 chỉ ra (27 câu).
- Áp 103 câu bản Việt (máy đo: 58 đổi nghĩa, 45 sửa chữ) + bản Anh cùng lỗi nội dung.

## Vai người xem thấy gì

- **Lặp (10 ô):** "Giữ sáng… Giữ đủ sáng" ở 6-8, 8-6, 8-2, 8-8; tiền bạc hai câu cùng ý ở 2-5, 5-2, 1-4, 4-1; một câu lưu ý lặp
  3–4 lần trong một chương (sửa ở mã, gộp theo phía).
- **Khó hiểu (22):** "tính sao dễ quá đà" ở 19 ô tỷ hoà; tên cặp 4-6 / 6-4 "Tứ Lục" trùng tên sao 4; "vị trí thoáng kim loại";
  "gò nước cắt xiên"; câu lệnh "Không đặt bếp, bàn ăn." không nói ở đâu.
- **Phán quá:** "tuyệt đối giữ yên", "sẽ tăng mạnh sinh khí".
- **NL-1:** một câu hoá giải gợi ý mua vật phẩm "rẻ"; lời khuyên sai thực tế (tinh dầu "hút ẩm").

## Vai chuyên gia thấy gì

- **Sao 2 ở vận 9 là sinh khí** (engine `trang_thai(2, 9) = "sinh"`) mà câu mẫu "hướng tinh 2… trì trệ, không mở rộng" ở 8 ô ý
  + 7 ô tiền bạc nói ngược; ô 8-2 nói "tiền trì trệ" ngược câu sách «財源大進» của chính ô. Viết lại theo vận hiện tại, giữ mặt
  cần để ý theo «二黑…餘運俱為病符».
- **Sai đối tượng câu sách:** 8-1 / 1-8 «土剋水仲子必凶» hại con giữa, không phải "trẻ nhỏ" / "giường trẻ nhỏ"; 4-6 / 6-4
  Càn – Tốn là cha với con gái lớn («巽為長女»), không phải "vợ chồng lớn tuổi"; bếp Khảm – cửa Đoài «傷中男中女少男少女» là đủ
  các con; 3-4 / 4-3 đọc sai «叠五黃立見»; 3-8 / 8-3 "càng xấu hơn" (rỗng) → nặng hơn cặp Bát – Tứ về trẻ nhỏ
  («八三之遇更惡»), theo SX-C3.
- **Sức khoẻ ngoài sách:** 9-6 "tim mạch, huyết áp" (sách «長房血症» là máu) → khám có xét nghiệm máu, khớp 6-9; 9-1 bỏ "sinh
  nhiều con trai" (CY-2, SX-C2) → khám thai đúng lịch; 6-3 bỏ "huyết áp, thần kinh".
- **Bát trạch:** 4 câu phòng nhóm Tây tứ mệnh bỏ sót gian Đông dãy Bắc, riêng Càn thêm ý "tránh gian giữa" không có trong câu Hán
  (568 bài); bếp Tốn – cửa Chấn chép nhầm câu thiên khác; câu sách "lấy tảng đá lớn chắn" là trấn (SX-C, không đưa vào lời);
  "khẩu khí" → "khí khẩu"; lời nói hệ thống "chưa làm tinh bàn" trái engine.
- **Thẩm thị:** quy tắc 0 khen vượng sơn vượng hướng không điều kiện hình thế (trái Q1 "hình thế là nền") → thêm điều kiện.
- **Ổn:** phép thế quái, linh thần / chính thần, mọi câu Hán `to_hop_81` là chuỗi con kho nguồn; bảng du niên `cung_menh` 0 lệch
  bảng Bát trạch; `phongthuy_doi_song`, `phongthuy_hoi_gi_kb`, `bo_sung_dau_hieu` (thực tế, có câu SK-1, không vật phẩm).

## Sửa ở engine — có đổi MỨC, anh xem lại

- **Mức sao + Thành Môn theo vận HIỆN TẠI** (trước theo vận xây trong khi lời viết theo vận 9): `phongthuy_doi_song.py`,
  `ung_dung_co_dien.py`, `phongthuy_api.py` (API Huyền Không thêm trường `thanh_mon_hien_tai`, `van_nay`; trường cũ giữ).
  Đo trên 200 chương golden: **5 chương "Ngôi nhà với bạn" đổi mức** (hai nhà thuận → cân bằng, một nhà cân bằng → cần chủ động,
  hai nhà cần chủ động → cân bằng); API Huyền Không đổi 4/36 ô lời. Đây là theo nguyên tắc sao vượng / suy theo vận đang đi.
- Lời cặp sao không đứng một mình (luôn kèm phía), tranh gộp theo phía và không lặp việc, đoạn chương không chép lại hộp phía
  cửa, hộp nhiều mảng và năm "nên chú ý" theo thứ tự năm, nhãn "Thẩm thị 1933" không gọi là nguyên văn. Test mới
  `tests/test_ghep_loi_phongthuy.py` (13 ca).

## Chưa làm / cần anh quyết

- ~~Xác nhận đổi mức 5 chương~~ — **chủ dự án quyết giữ cách mới 2026-12-21** (bàn lập theo vận xây, sao vượng / suy và Thành
  Môn đọc theo vận đang đi — đúng cách các thầy Huyền Không làm, khớp Cẩm nang mặt bằng CN-BV).
- ~~Web chưa đọc `thanh_mon_hien_tai` / `van_nay`~~ — DUYET-11: trang Huyền Không hiện dòng "Bàn lập theo vận {xây}. Nay
  đang là vận {nay}…", Thành Môn theo vận đang đi, kèm "Lúc xây (vận …): …" khi khác; lá bàn sáng cổng đang dùng được.
- Còn để ngỏ, chưa đủ bằng chứng: 2-8 "người trẻ nhất vất vả hơn" (câu sách nói vị trí cung Cấn); 4-7 / 7-4 gia đạo có "người
  thứ ba" ngoài hộp có căn cứ.
- Bài cho trẻ dưới 16 tuổi chưa đổi.

## Bảng câu đổi (bản Việt)


### `phongthuy_huyen_khong.json` — 76 câu (đổi nghĩa 45, sửa chữ 31)

| Chỗ | Câu cũ | Câu mới | Máy đo |
|---|---|---|---|
| `to_hop_81/1-8/luu_y` | Không đặt giường trẻ nhỏ ở đây lâu dài. | Hợp làm chỗ cất giữ hơn chỗ ngủ; giữ khô ráo, đủ sáng. | đổi nghĩa 1.0 |
| `to_hop_81/3-8/sach/nhom` | B | C | đổi nghĩa 1.0 |
| `to_hop_81/8-1/luu_y` | Không đặt giường trẻ nhỏ ở đây lâu dài. | Hợp làm chỗ cất giữ hơn chỗ ngủ; giữ khô ráo, đủ sáng. | đổi nghĩa 1.0 |
| `to_hop_81/8-3/sach/nhom` | B | C | đổi nghĩa 1.0 |
| `to_hop_81/1-2/linh_vuc/tien_bac` | Tiền bạc trì trệ, dễ hao vì chuyện nhà và sức khoẻ; chỉ nên tích góp chậm, không mở rộng ở phía này. | Vận 9 sao 2 là sinh khí nên tiền từ nhà đất, tích góp còn đà; sách xưa vẫn gọi sao 2 là sao bệnh nên mở rộng từng bước, để dành một khoản cho sức khoẻ. | đổi nghĩa 0.88 |
| `to_hop_81/2-2/linh_vuc/tien_bac` | Tiền bạc trì trệ, dễ hao vì chuyện nhà và sức khoẻ; chỉ nên tích góp chậm, không mở rộng ở phía này. | Vận 9 sao 2 là sinh khí nên tiền từ nhà đất, tích góp còn đà; nhưng hai sao 2 chồng nhau nên đi từng bước nhỏ, không động thổ lớn ở phía này. | đổi nghĩa 0.88 |
| `to_hop_81/3-2/linh_vuc/tien_bac` | Tiền bạc trì trệ, dễ hao vì chuyện nhà và sức khoẻ; chỉ nên tích góp chậm, không mở rộng ở phía này. | Vận 9 sao 2 là sinh khí nên tiền từ nhà đất, tích góp còn đà; sách xưa vẫn gọi sao 2 là sao bệnh nên mở rộng từng bước, để dành một khoản cho sức khoẻ. | đổi nghĩa 0.88 |
| `to_hop_81/4-2/linh_vuc/tien_bac` | Tiền bạc trì trệ, dễ hao vì chuyện nhà và sức khoẻ; chỉ nên tích góp chậm, không mở rộng ở phía này. | Vận 9 sao 2 là sinh khí nên tiền từ nhà đất, tích góp còn đà; sách xưa vẫn gọi sao 2 là sao bệnh nên mở rộng từng bước, để dành một khoản cho sức khoẻ. | đổi nghĩa 0.88 |
| `to_hop_81/6-2/linh_vuc/tien_bac` | Tiền bạc trì trệ, dễ hao vì chuyện nhà và sức khoẻ; chỉ nên tích góp chậm, không mở rộng ở phía này. | Vận 9 sao 2 là sinh khí nên tiền từ nhà đất, tích góp còn đà; sách xưa vẫn gọi sao 2 là sao bệnh nên mở rộng từng bước, để dành một khoản cho sức khoẻ. | đổi nghĩa 0.88 |
| `to_hop_81/7-2/linh_vuc/tien_bac` | Tiền bạc trì trệ, dễ hao vì chuyện nhà và sức khoẻ; chỉ nên tích góp chậm, không mở rộng ở phía này. | Vận 9 sao 2 là sinh khí nên tiền từ nhà đất, tích góp còn đà; sách xưa vẫn gọi sao 2 là sao bệnh nên mở rộng từng bước, để dành một khoản cho sức khoẻ. | đổi nghĩa 0.88 |
| `to_hop_81/9-2/linh_vuc/tien_bac` | Tiền bạc trì trệ, dễ hao vì chuyện nhà và sức khoẻ; chỉ nên tích góp chậm, không mở rộng ở phía này. | Vận 9 sao 2 là sinh khí nên tiền từ nhà đất, tích góp còn đà; sách xưa vẫn gọi sao 2 là sao bệnh nên mở rộng từng bước, để dành một khoản cho sức khoẻ. | đổi nghĩa 0.88 |
| `to_hop_81/3-8/sach/y` | Sách ghi: sao Bát (Bát Bạch) gặp sao Tam (Tam Bích) thì càng xấu hơn. | Sách ghi: sao Bát (Bát Bạch) gặp sao Tam (Tam Bích) còn nặng hơn cặp Bát – Tứ về chuyện trẻ nhỏ; nên để ý trẻ nhỏ trong nhà nhiều hơn và cho trẻ khám sức khoẻ đều đặn. | đổi nghĩa 0.74 |
| `to_hop_81/8-2/linh_vuc/tien_bac` | Của cải từ đất đai, tích góp chậm mà bền. Tiền bạc trì trệ, dễ hao vì chuyện nhà và sức khoẻ; chỉ nên tích góp chậm, không mở rộng ở phía này. | Của cải từ đất đai, tích góp chậm mà bền; tiền đi chậm nên hợp giữ và gom tài sản có tính toán, không hợp làm ăn chớp nhoáng. | đổi nghĩa 0.74 |
| `to_hop_81/8-3/sach/y` | Sách ghi: sao Bát (Bát Bạch) gặp sao Tam (Tam Bích) thì càng xấu hơn. | Sách ghi: sao Bát (Bát Bạch) gặp sao Tam (Tam Bích) còn nặng hơn cặp Bát – Tứ về chuyện trẻ nhỏ; nên để ý trẻ nhỏ trong nhà nhiều hơn và cho trẻ khám sức khoẻ đều đặn. | đổi nghĩa 0.74 |
| `to_hop_81/8-3/linh_vuc/gia_dao` | Trong nhà: người ở điềm đạm, ổn định; con cái, người trẻ trong nhà được lợi. | Trong nhà: người ở điềm đạm, ổn định; riêng trẻ nhỏ cần được để ý hơn — chăm việc học, giấc ngủ và khám sức khoẻ đều đặn. | đổi nghĩa 0.73 |
| `to_hop_81/8-4/linh_vuc/gia_dao` | Trong nhà: người ở điềm đạm, ổn định; con cái, người trẻ trong nhà được lợi. | Trong nhà: người ở điềm đạm, ổn định; riêng trẻ nhỏ cần được để ý hơn — chăm việc học, giấc ngủ và khám sức khoẻ đều đặn. | đổi nghĩa 0.73 |
| `to_hop_81/6-3/sach/viec` | Giữ phòng ngủ yên tĩnh và đi khám định kỳ để theo dõi huyết áp, thần kinh. | Giữ phòng ngủ yên tĩnh và đi khám khi hay ù đầu, đau đầu kéo dài. | đổi nghĩa 0.69 |
| `to_hop_81/1-8/linh_vuc/gia_dao` | Người nhỏ tuổi trong nhà cần được lắng nghe hơn; đừng để các em ngủ lâu ở phía này. | Người con giữa và người hay đi xa trong nhà cần được để ý hơn; đừng để họ ngủ lâu ở phía này. | đổi nghĩa 0.62 |
| `to_hop_81/4-6/ten` | Tứ Lục | Tứ Lục gặp Lục Bạch | đổi nghĩa 0.62 |
| `to_hop_81/6-4/ten` | Tứ Lục | Tứ Lục gặp Lục Bạch | đổi nghĩa 0.62 |
| `to_hop_81/8-1/linh_vuc/gia_dao` | Người nhỏ tuổi trong nhà cần được lắng nghe hơn; đừng để các em ngủ lâu ở phía này. | Người con giữa và người hay đi xa trong nhà cần được để ý hơn; đừng để họ ngủ lâu ở phía này. | đổi nghĩa 0.62 |
| `to_hop_81/1-9/sach/y` | Sách ghi: phương Ly, Nhâm hội cùng phương Tý, Quý (Cửu Tử phối Nhất Bạch) thì mừng sinh nhiều con trai. | Sách ghi: phương Ly, Nhâm hội cùng phương Tý, Quý (Cửu Tử phối Nhất Bạch) là thế sách xưa coi là mừng về đường con cái; lúc mang thai nên khám đúng lịch. | đổi nghĩa 0.58 |
| `to_hop_81/9-1/sach/y` | Sách ghi: phương Ly, Nhâm hội cùng phương Tý, Quý (Cửu Tử gặp Nhất Bạch) thì mừng sinh nhiều con trai. | Sách ghi: phương Ly, Nhâm hội cùng phương Tý, Quý (Cửu Tử gặp Nhất Bạch) là thế sách xưa coi là mừng về đường con cái; lúc mang thai nên khám đúng lịch. | đổi nghĩa 0.58 |
| `nguyen_tac_tham_thi_1933/thanh_mon/y_doi_thuong` | Thành Môn là hai cung kề hai bên cung Hướng; gặp sao đương vận thì mở cửa phụ/lối thoáng ở đó sẽ tăng mạnh sinh khí, còn gặp sao suy thì không nên dùng. | Thành Môn là hai cung kề hai bên cung Hướng; khi sao ở đó hợp vận và bên ngoài có lối, khoảng thoáng hay nước thì mở cửa phụ ở đó giúp đón thêm khí; sao suy thì không nên dùng. | đổi nghĩa 0.57 |
| `to_hop_81/6-9/sach/ham_y` | Nên chú ý giảm áp lực, tránh để khu vực này quá bí nóng và để ý sức khoẻ tim mạch, huyết áp. | Nên chú ý giảm áp lực, tránh để khu vực này quá bí nóng; người con trưởng nên khám sức khoẻ định kỳ, có làm xét nghiệm máu. | đổi nghĩa 0.55 |
| `to_hop_81/9-6/sach/ham_y` | Nên chú ý giảm áp lực, tránh để khu vực này quá bí nóng và để ý sức khoẻ tim mạch, huyết áp. | Nên chú ý giảm áp lực, tránh để khu vực này quá bí nóng; người con trưởng nên khám sức khoẻ định kỳ, có làm xét nghiệm máu. | đổi nghĩa 0.55 |
| `to_hop_81/6-8/luu_y` | Giữ sáng, gọn. Giữ đủ sáng và thoáng. | Giữ sáng, gọn, đủ thoáng. | đổi nghĩa 0.53 |
| `to_hop_81/8-6/luu_y` | Giữ sáng, gọn. Giữ đủ sáng và thoáng. | Giữ sáng, gọn, đủ thoáng. | đổi nghĩa 0.53 |
| `to_hop_81/8-8/luu_y` | Giữ gọn, sáng. Giữ đủ sáng và thoáng. | Giữ gọn, sáng, đủ thoáng. | đổi nghĩa 0.53 |
| `to_hop_81/8-2/y` | Hai Thổ: của cải từ đất đai, nhà cửa; người trẻ nhất trong nhà vất vả hơn. Sơn tinh 8 (Bát Bạch) nói về người ở: người ở điềm đạm, ổn định; con cái, người trẻ trong nhà được lợi; hướng tinh 2 (Nhị Hắc) nói về tiền bạc, công việc: tiền bạc trì trệ, dễ hao vì ch… | Hai Thổ: của cải từ đất đai, nhà cửa; tích góp chậm mà chắc. Sơn tinh 8 (Bát Bạch) nói về người ở: người ở điềm đạm, ổn định; con cái, người trẻ trong nhà được lợi; hướng tinh 2 (Nhị Hắc) nói về tiền bạc, công việc: tiền đi chậm; ở cặp này hợp giữ và gom tài s… | đổi nghĩa 0.5 |
| `to_hop_81/3-4/sach/y` | Sách ghi: Tam Bích, Tứ Lục gặp nhau là thế 'phong ma', tâm trí dễ rối loạn; ở cung khác thì chớ để gặp Liêm Trinh (Ngũ Hoàng). | Sách ghi: Tam Bích, Tứ Lục gặp nhau là thế 'phong ma', tâm trí dễ rối; nếu chồng thêm sao Ngũ Hoàng thì càng rõ. | đổi nghĩa 0.49 |
| `to_hop_81/4-3/sach/y` | Sách ghi: Tam Bích, Tứ Lục gặp nhau là thế 'phong ma', tâm trí dễ rối loạn; ở cung khác thì chớ để gặp Liêm Trinh (Ngũ Hoàng). | Sách ghi: Tam Bích, Tứ Lục gặp nhau là thế 'phong ma', tâm trí dễ rối; nếu chồng thêm sao Ngũ Hoàng thì càng rõ. | đổi nghĩa 0.49 |
| `to_hop_81/9-2/y` | Hoả nuôi Thổ nặng: cung nóng mà nặng, dễ bướng bỉnh, mệt mỏi kéo dài. Sơn tinh 9 (Cửu Tử) nói về người ở: người ở nổi bật, nhiệt tình; dễ nóng, vội, căng thẳng; hướng tinh 2 (Nhị Hắc) nói về tiền bạc, công việc: tiền bạc trì trệ, dễ hao vì chuyện nhà và sức kh… | Hoả nuôi Thổ nặng: cung nóng mà nặng, dễ bướng bỉnh, mệt mỏi kéo dài. Sơn tinh 9 (Cửu Tử) nói về người ở: người ở nổi bật, nhiệt tình; dễ nóng, vội, căng thẳng; hướng tinh 2 (Nhị Hắc) nói về tiền bạc, công việc: vận 9 sao 2 là sinh khí nên tiền từ nhà đất, tíc… | đổi nghĩa 0.47 |
| `to_hop_81/1-2/y` | Thổ ép Thuỷ: chuyện trong nhà dễ nặng nề, trì trệ; người phụ nữ lớn trong nhà hay mệt. Sơn tinh 1 (Nhất Bạch) nói về người ở: người ở sáng ý, hay đi lại, dễ có duyên; nhiều Thuỷ quá thì lạnh lẽo, trôi nổi; hướng tinh 2 (Nhị Hắc) nói về tiền bạc, công việc: tiề… | Thổ ép Thuỷ: chuyện trong nhà dễ nặng nề, trì trệ; người con giữa và người phụ nữ lớn trong nhà dễ mệt. Sơn tinh 1 (Nhất Bạch) nói về người ở: người ở sáng ý, hay đi lại, dễ có duyên; nhiều Thuỷ quá thì lạnh lẽo, trôi nổi; hướng tinh 2 (Nhị Hắc) nói về tiền bạ… | đổi nghĩa 0.45 |
| `to_hop_81/2-2/y` | Hai sao Thổ nặng: cung ì, dễ mệt mỏi, uể oải; sách xưa khuyên giữ yên. Sơn tinh 2 (Nhị Hắc) nói về người ở: người lớn tuổi và phụ nữ trong nhà dễ mệt, uể oải; không khí nhà nặng nề; hướng tinh 2 (Nhị Hắc) nói về tiền bạc, công việc: tiền bạc trì trệ, dễ hao vì… | Hai sao Thổ nặng: cung ì, dễ mệt mỏi, uể oải; sách xưa khuyên giữ yên. Sơn tinh 2 (Nhị Hắc) nói về người ở: người lớn tuổi và phụ nữ trong nhà dễ mệt, uể oải; không khí nhà nặng nề; hướng tinh 2 (Nhị Hắc) nói về tiền bạc, công việc: vận 9 sao 2 là sinh khí nên… | đổi nghĩa 0.45 |
| `to_hop_81/7-2/y` | Thổ sinh Kim nhưng 2 và 7 là 'số lửa tiên thiên': nóng nảy, miệng tiếng, cẩn thận bếp lửa, điện. Sơn tinh 7 (Thất Xích) nói về người ở: người ở hoạt ngôn, vui vẻ; dễ thị phi, miệng tiếng; hướng tinh 2 (Nhị Hắc) nói về tiền bạc, công việc: tiền bạc trì trệ, dễ … | Thổ sinh Kim nhưng 2 và 7 là 'số lửa tiên thiên': nóng nảy, miệng tiếng, cẩn thận bếp lửa, điện. Sơn tinh 7 (Thất Xích) nói về người ở: người ở hoạt ngôn, vui vẻ; dễ thị phi, miệng tiếng; hướng tinh 2 (Nhị Hắc) nói về tiền bạc, công việc: vận 9 sao 2 là sinh k… | đổi nghĩa 0.45 |
| `to_hop_81/3-2/y` | Mộc chạm Thổ, sách gọi 'đấu ngưu': dễ cãi vã, bất hoà giữa người lớn với người trẻ, kiện tụng. Sơn tinh 3 (Tam Bích) nói về người ở: người ở hoạt bát, nói thẳng; dễ lời qua tiếng lại, nóng vội; hướng tinh 2 (Nhị Hắc) nói về tiền bạc, công việc: tiền bạc trì tr… | Mộc chạm Thổ, sách gọi 'đấu ngưu': dễ cãi vã, bất hoà giữa người lớn với người trẻ, kiện tụng. Sơn tinh 3 (Tam Bích) nói về người ở: người ở hoạt bát, nói thẳng; dễ lời qua tiếng lại, nóng vội; hướng tinh 2 (Nhị Hắc) nói về tiền bạc, công việc: vận 9 sao 2 là … | đổi nghĩa 0.44 |
| `to_hop_81/6-2/y` | Thổ sinh Kim: hợp người lớn tuổi, việc bất động sản, tích góp; khi suy thì đơn độc, bảo thủ. Sơn tinh 6 (Lục Bạch) nói về người ở: người trụ cột, người cha có uy; khi sao suy thì cứng nhắc, cô độc; hướng tinh 2 (Nhị Hắc) nói về tiền bạc, công việc: tiền bạc tr… | Thổ sinh Kim: hợp người lớn tuổi, việc bất động sản, tích góp; khi suy thì đơn độc, bảo thủ. Sơn tinh 6 (Lục Bạch) nói về người ở: người trụ cột, người cha có uy; khi sao suy thì cứng nhắc, cô độc; hướng tinh 2 (Nhị Hắc) nói về tiền bạc, công việc: vận 9 sao 2… | đổi nghĩa 0.44 |
| `to_hop_81/4-2/y` | Mộc chạm Thổ: người phụ nữ lớn và người trẻ trong nhà dễ lệch ý; việc nhà lục đục nhẹ. Sơn tinh 4 (Tứ Lục) nói về người ở: người ở ham học, khéo giao thiệp; dễ bay bổng, sa đà chuyện tình cảm; hướng tinh 2 (Nhị Hắc) nói về tiền bạc, công việc: tiền bạc trì trệ… | Mộc chạm Thổ: người phụ nữ lớn và người trẻ trong nhà dễ lệch ý; việc nhà lục đục nhẹ. Sơn tinh 4 (Tứ Lục) nói về người ở: người ở ham học, khéo giao thiệp; dễ bay bổng, sa đà chuyện tình cảm; hướng tinh 2 (Nhị Hắc) nói về tiền bạc, công việc: vận 9 sao 2 là s… | đổi nghĩa 0.43 |
| `to_hop_81/5-2/y` | Hai Thổ nặng gặp nhau — cặp sách xưa coi là nặng nhất về sức khoẻ và hao tổn; cần tránh dùng làm chỗ ở chính. Sơn tinh 5 (Ngũ Hoàng) nói về người ở: người ở dễ mệt kéo dài, việc hay kẹt; cung này nên giữ yên, ít dùng; hướng tinh 2 (Nhị Hắc) nói về tiền bạc, cô… | Hai Thổ nặng gặp nhau — cặp sách xưa coi là nặng nhất về sức khoẻ và hao tổn; cần tránh dùng làm chỗ ở chính. Sơn tinh 5 (Ngũ Hoàng) nói về người ở: người ở dễ mệt kéo dài, việc hay kẹt; cung này nên giữ yên, ít dùng; hướng tinh 2 (Nhị Hắc) nói về tiền bạc, cô… | đổi nghĩa 0.4 |
| `to_hop_81/4-8/sach/y` | Sách ghi: sao Bát (Bát Bạch) gặp sao Tứ (Tứ Lục) thì trẻ nhỏ trong nhà bị tổn hại; sách dặn nên chăm con kỹ lúc còn nhỏ, khám sức khoẻ cho trẻ đều đặn. | Sách ghi: sao Bát (Bát Bạch) gặp sao Tứ (Tứ Lục) thì trẻ nhỏ trong nhà cần được để ý nhiều hơn; nên chăm con kỹ lúc còn nhỏ và cho trẻ khám sức khoẻ đều đặn. | đổi nghĩa 0.38 |
| `to_hop_81/8-4/sach/y` | Sách ghi: sao Bát (Bát Bạch) gặp sao Tứ (Tứ Lục) thì trẻ nhỏ trong nhà bị tổn hại; sách dặn nên chăm con kỹ lúc còn nhỏ, khám sức khoẻ cho trẻ đều đặn. | Sách ghi: sao Bát (Bát Bạch) gặp sao Tứ (Tứ Lục) thì trẻ nhỏ trong nhà cần được để ý nhiều hơn; nên chăm con kỹ lúc còn nhỏ và cho trẻ khám sức khoẻ đều đặn. | đổi nghĩa 0.38 |
| `to_hop_81/5-2/linh_vuc/tien_bac` | Tiền dễ hao vì sức khoẻ, kiện cáo hoặc quyết định vội; không ký việc lớn khi đang mệt. Tiền bạc trì trệ, dễ hao vì chuyện nhà và sức khoẻ; chỉ nên tích góp chậm, không mở rộng ở phía này. | Tiền dễ hao, trì trệ vì sức khoẻ, chuyện nhà, kiện cáo hoặc quyết định vội; không ký việc lớn khi đang mệt, chỉ tích góp chậm ở phía này. | đổi nghĩa 0.35 |
| `to_hop_81/8-4/y` | Mộc chạm Thổ: trẻ nhỏ học hành khó tập trung; sao 8 giữ phần của cải. Sơn tinh 8 (Bát Bạch) nói về người ở: người ở điềm đạm, ổn định; con cái, người trẻ trong nhà được lợi; hướng tinh 4 (Tứ Lục) nói về tiền bạc, công việc: tiền từ chữ nghĩa, quan hệ, tư vấn; … | Mộc chạm Thổ: trẻ nhỏ học hành khó tập trung; sao 8 giữ phần của cải. Sơn tinh 8 (Bát Bạch) nói về người ở: người ở điềm đạm, ổn định; riêng ở cặp này người nhỏ tuổi trong nhà cần được để ý hơn; hướng tinh 4 (Tứ Lục) nói về tiền bạc, công việc: tiền từ chữ ngh… | đổi nghĩa 0.23 |
| `to_hop_81/8-3/y` | Mộc chạm Thổ: trẻ con khó bảo, của cải hao; sao 8 còn khí nên không quá nặng. Sơn tinh 8 (Bát Bạch) nói về người ở: người ở điềm đạm, ổn định; con cái, người trẻ trong nhà được lợi; hướng tinh 3 (Tam Bích) nói về tiền bạc, công việc: có cơ hội mới nhưng dễ tra… | Mộc chạm Thổ: trẻ con khó bảo, của cải hao; sao 8 còn khí nên không quá nặng. Sơn tinh 8 (Bát Bạch) nói về người ở: người ở điềm đạm, ổn định; riêng ở cặp này người nhỏ tuổi trong nhà cần được để ý hơn; hướng tinh 3 (Tam Bích) nói về tiền bạc, công việc: có cơ… | đổi nghĩa 0.21 |
| `to_hop_81/4-6/linh_vuc/gia_dao` | Vợ chồng lớn tuổi dễ căng vì chuyện nhỏ; mỗi người một góc riêng. | Cha với con gái lớn dễ căng vì chuyện nhỏ; mỗi người một góc riêng. | sửa chữ 0.44 |
| `to_hop_81/6-4/linh_vuc/gia_dao` | Vợ chồng lớn tuổi dễ căng vì chuyện nhỏ; mỗi người một góc riêng. | Cha với con gái lớn dễ căng vì chuyện nhỏ; mỗi người một góc riêng. | sửa chữ 0.44 |
| `to_hop_81/4-1/linh_vuc/tien_bac` | Tiền từ tri thức, chuyên môn, tư vấn, thương hiệu cá nhân. Tiền đến từ trí tuệ, đi lại, giao thiệp; vận 9 sao 1 là sinh khí nên còn tốt. | Tiền từ tri thức, chuyên môn, tư vấn, đi lại và giao thiệp; vận 9 sao 1 là sinh khí nên còn tốt. | sửa chữ 0.35 |
| `to_hop_81/1-4/linh_vuc/tien_bac` | Tiền từ tri thức, chuyên môn, tư vấn, thương hiệu cá nhân. Tiền từ chữ nghĩa, quan hệ, tư vấn; thiếu thực tế thì trôi — chốt việc bằng văn bản. | Tiền từ tri thức, chuyên môn, tư vấn, quan hệ; thiếu thực tế thì trôi — chốt việc bằng văn bản. | sửa chữ 0.33 |
| `to_hop_81/1-1/linh_vuc/tam_ly` | Hai sao cùng hành nên tính sao dễ quá đà — vui thì vui quá, nặng thì nặng thêm; biết dừng là đủ. | Hai sao cùng hành nên nét của phía này dễ quá đà — vui thì vui quá, nặng thì nặng thêm; biết dừng là đủ. | sửa chữ 0.28 |
| `to_hop_81/2-2/linh_vuc/tam_ly` | Hai sao cùng hành nên tính sao dễ quá đà — vui thì vui quá, nặng thì nặng thêm; biết dừng là đủ. | Hai sao cùng hành nên nét của phía này dễ quá đà — vui thì vui quá, nặng thì nặng thêm; biết dừng là đủ. | sửa chữ 0.28 |
| `to_hop_81/2-5/linh_vuc/tam_ly` | Hai sao cùng hành nên tính sao dễ quá đà — vui thì vui quá, nặng thì nặng thêm; biết dừng là đủ. | Hai sao cùng hành nên nét của phía này dễ quá đà — vui thì vui quá, nặng thì nặng thêm; biết dừng là đủ. | sửa chữ 0.28 |
| `to_hop_81/2-8/linh_vuc/tam_ly` | Hai sao cùng hành nên tính sao dễ quá đà — vui thì vui quá, nặng thì nặng thêm; biết dừng là đủ. | Hai sao cùng hành nên nét của phía này dễ quá đà — vui thì vui quá, nặng thì nặng thêm; biết dừng là đủ. | sửa chữ 0.28 |
| `to_hop_81/3-3/linh_vuc/tam_ly` | Hai sao cùng hành nên tính sao dễ quá đà — vui thì vui quá, nặng thì nặng thêm; biết dừng là đủ. | Hai sao cùng hành nên nét của phía này dễ quá đà — vui thì vui quá, nặng thì nặng thêm; biết dừng là đủ. | sửa chữ 0.28 |
| `to_hop_81/3-4/linh_vuc/tam_ly` | Hai sao cùng hành nên tính sao dễ quá đà — vui thì vui quá, nặng thì nặng thêm; biết dừng là đủ. | Hai sao cùng hành nên nét của phía này dễ quá đà — vui thì vui quá, nặng thì nặng thêm; biết dừng là đủ. | sửa chữ 0.28 |
| `to_hop_81/4-3/linh_vuc/tam_ly` | Hai sao cùng hành nên tính sao dễ quá đà — vui thì vui quá, nặng thì nặng thêm; biết dừng là đủ. | Hai sao cùng hành nên nét của phía này dễ quá đà — vui thì vui quá, nặng thì nặng thêm; biết dừng là đủ. | sửa chữ 0.28 |
| `to_hop_81/4-4/linh_vuc/tam_ly` | Hai sao cùng hành nên tính sao dễ quá đà — vui thì vui quá, nặng thì nặng thêm; biết dừng là đủ. | Hai sao cùng hành nên nét của phía này dễ quá đà — vui thì vui quá, nặng thì nặng thêm; biết dừng là đủ. | sửa chữ 0.28 |
| `to_hop_81/5-2/linh_vuc/tam_ly` | Hai sao cùng hành nên tính sao dễ quá đà — vui thì vui quá, nặng thì nặng thêm; biết dừng là đủ. | Hai sao cùng hành nên nét của phía này dễ quá đà — vui thì vui quá, nặng thì nặng thêm; biết dừng là đủ. | sửa chữ 0.28 |
| `to_hop_81/5-5/linh_vuc/tam_ly` | Hai sao cùng hành nên tính sao dễ quá đà — vui thì vui quá, nặng thì nặng thêm; biết dừng là đủ. | Hai sao cùng hành nên nét của phía này dễ quá đà — vui thì vui quá, nặng thì nặng thêm; biết dừng là đủ. | sửa chữ 0.28 |
| `to_hop_81/5-8/linh_vuc/tam_ly` | Hai sao cùng hành nên tính sao dễ quá đà — vui thì vui quá, nặng thì nặng thêm; biết dừng là đủ. | Hai sao cùng hành nên nét của phía này dễ quá đà — vui thì vui quá, nặng thì nặng thêm; biết dừng là đủ. | sửa chữ 0.28 |
| `to_hop_81/6-6/linh_vuc/tam_ly` | Hai sao cùng hành nên tính sao dễ quá đà — vui thì vui quá, nặng thì nặng thêm; biết dừng là đủ. | Hai sao cùng hành nên nét của phía này dễ quá đà — vui thì vui quá, nặng thì nặng thêm; biết dừng là đủ. | sửa chữ 0.28 |
| `to_hop_81/6-7/linh_vuc/tam_ly` | Hai sao cùng hành nên tính sao dễ quá đà — vui thì vui quá, nặng thì nặng thêm; biết dừng là đủ. | Hai sao cùng hành nên nét của phía này dễ quá đà — vui thì vui quá, nặng thì nặng thêm; biết dừng là đủ. | sửa chữ 0.28 |
| `to_hop_81/7-6/linh_vuc/tam_ly` | Hai sao cùng hành nên tính sao dễ quá đà — vui thì vui quá, nặng thì nặng thêm; biết dừng là đủ. | Hai sao cùng hành nên nét của phía này dễ quá đà — vui thì vui quá, nặng thì nặng thêm; biết dừng là đủ. | sửa chữ 0.28 |
| `to_hop_81/7-7/linh_vuc/tam_ly` | Hai sao cùng hành nên tính sao dễ quá đà — vui thì vui quá, nặng thì nặng thêm; biết dừng là đủ. | Hai sao cùng hành nên nét của phía này dễ quá đà — vui thì vui quá, nặng thì nặng thêm; biết dừng là đủ. | sửa chữ 0.28 |
| `to_hop_81/8-2/linh_vuc/tam_ly` | Hai sao cùng hành nên tính sao dễ quá đà — vui thì vui quá, nặng thì nặng thêm; biết dừng là đủ. | Hai sao cùng hành nên nét của phía này dễ quá đà — vui thì vui quá, nặng thì nặng thêm; biết dừng là đủ. | sửa chữ 0.28 |
| `to_hop_81/8-5/linh_vuc/tam_ly` | Hai sao cùng hành nên tính sao dễ quá đà — vui thì vui quá, nặng thì nặng thêm; biết dừng là đủ. | Hai sao cùng hành nên nét của phía này dễ quá đà — vui thì vui quá, nặng thì nặng thêm; biết dừng là đủ. | sửa chữ 0.28 |
| `to_hop_81/8-8/linh_vuc/tam_ly` | Hai sao cùng hành nên tính sao dễ quá đà — vui thì vui quá, nặng thì nặng thêm; biết dừng là đủ. | Hai sao cùng hành nên nét của phía này dễ quá đà — vui thì vui quá, nặng thì nặng thêm; biết dừng là đủ. | sửa chữ 0.28 |
| `to_hop_81/9-9/linh_vuc/tam_ly` | Hai sao cùng hành nên tính sao dễ quá đà — vui thì vui quá, nặng thì nặng thêm; biết dừng là đủ. | Hai sao cùng hành nên nét của phía này dễ quá đà — vui thì vui quá, nặng thì nặng thêm; biết dừng là đủ. | sửa chữ 0.28 |
| `to_hop_81/8-2/luu_y` | Giữ gọn, sạch. Giữ đủ sáng và thoáng. | Giữ gọn, sạch, đủ sáng và thoáng. | sửa chữ 0.2 |
| `to_hop_81/2-5/linh_vuc/tien_bac` | Tiền dễ hao vì sức khoẻ, kiện cáo hoặc quyết định vội; không ký việc lớn khi đang mệt. Tiền dễ kẹt, hao bất ngờ; không mở rộng, không đầu tư lớn, không động thổ ở phía này. | Tiền dễ kẹt, hao bất ngờ vì sức khoẻ, kiện cáo hoặc quyết định vội; không ký việc lớn khi đang mệt, không mở rộng, không động thổ ở phía này. | sửa chữ 0.17 |
| `to_hop_81/8-1/y` | Thổ ép Thuỷ: sao 8 còn khí tốt về của cải, nhưng Thổ ép Thuỷ nên trẻ nhỏ, người nhỏ tuổi trong nhà cần được để ý. Sơn tinh 8 (Bát Bạch) nói về người ở: người ở điềm đạm, ổn định; con cái, người trẻ trong nhà được lợi; hướng tinh 1 (Nhất Bạch) nói về tiền bạc, … | Thổ ép Thuỷ: sao 8 còn khí tốt về của cải, nhưng Thổ ép Thuỷ nên người con giữa và người hay đi xa trong nhà cần được để ý. Sơn tinh 8 (Bát Bạch) nói về người ở: người ở điềm đạm, ổn định; con cái, người trẻ trong nhà được lợi; hướng tinh 1 (Nhất Bạch) nói về … | sửa chữ 0.15 |
| `to_hop_81/1-8/y` | Thổ ép Thuỷ: sao 8 còn khí tốt về của cải, nhưng Thổ ép Thuỷ nên trẻ nhỏ, người nhỏ tuổi trong nhà cần được để ý. Sơn tinh 1 (Nhất Bạch) nói về người ở: người ở sáng ý, hay đi lại, dễ có duyên; nhiều Thuỷ quá thì lạnh lẽo, trôi nổi; hướng tinh 8 (Bát Bạch) nói… | Thổ ép Thuỷ: sao 8 còn khí tốt về của cải, nhưng Thổ ép Thuỷ nên người con giữa và người hay đi xa trong nhà cần được để ý. Sơn tinh 1 (Nhất Bạch) nói về người ở: người ở sáng ý, hay đi lại, dễ có duyên; nhiều Thuỷ quá thì lạnh lẽo, trôi nổi; hướng tinh 8 (Bát… | sửa chữ 0.14 |
| `to_hop_81/6-3/sach/ham_y` | Nên chú ý hạ nhịp công việc buổi tối và chăm sóc giấc ngủ, huyết áp. | Nên chú ý hạ nhịp công việc buổi tối và chăm sóc giấc ngủ. | sửa chữ 0.13 |
| `to_hop_81/4-6/y` | Kim chặt Mộc: người phụ nữ lớn với người cha dễ căng; áp lực tinh thần khi cả hai suy. Sơn tinh 4 (Tứ Lục) nói về người ở: người ở ham học, khéo giao thiệp; dễ bay bổng, sa đà chuyện tình cảm; hướng tinh 6 (Lục Bạch) nói về tiền bạc, công việc: tiền từ quyền c… | Kim chặt Mộc: người cha với con gái lớn dễ căng; áp lực tinh thần khi cả hai suy. Sơn tinh 4 (Tứ Lục) nói về người ở: người ở ham học, khéo giao thiệp; dễ bay bổng, sa đà chuyện tình cảm; hướng tinh 6 (Lục Bạch) nói về tiền bạc, công việc: tiền từ quyền chức, … | sửa chữ 0.11 |
| `to_hop_81/6-4/y` | Kim chặt Mộc: người phụ nữ lớn với người cha dễ căng; áp lực tinh thần khi cả hai suy. Sơn tinh 6 (Lục Bạch) nói về người ở: người trụ cột, người cha có uy; khi sao suy thì cứng nhắc, cô độc; hướng tinh 4 (Tứ Lục) nói về tiền bạc, công việc: tiền từ chữ nghĩa,… | Kim chặt Mộc: người cha với con gái lớn dễ căng; áp lực tinh thần khi cả hai suy. Sơn tinh 6 (Lục Bạch) nói về người ở: người trụ cột, người cha có uy; khi sao suy thì cứng nhắc, cô độc; hướng tinh 4 (Tứ Lục) nói về tiền bạc, công việc: tiền từ chữ nghĩa, quan… | sửa chữ 0.11 |
| `to_hop_81/2-1/y` | Thổ ép Thuỷ: chuyện trong nhà dễ nặng nề, trì trệ; người phụ nữ lớn trong nhà hay mệt. Sơn tinh 2 (Nhị Hắc) nói về người ở: người lớn tuổi và phụ nữ trong nhà dễ mệt, uể oải; không khí nhà nặng nề; hướng tinh 1 (Nhất Bạch) nói về tiền bạc, công việc: tiền đến … | Thổ ép Thuỷ: chuyện trong nhà dễ nặng nề, trì trệ; người con giữa và người phụ nữ lớn trong nhà dễ mệt. Sơn tinh 2 (Nhị Hắc) nói về người ở: người lớn tuổi và phụ nữ trong nhà dễ mệt, uể oải; không khí nhà nặng nề; hướng tinh 1 (Nhất Bạch) nói về tiền bạc, côn… | sửa chữ 0.07 |

### `phongthuy_kb.json` — 10 câu (đổi nghĩa 4, sửa chữ 6)

| Chỗ | Câu cũ | Câu mới | Máy đo |
|---|---|---|---|
| `bo_tri/tu_linh/noi_dung` | Mô hình tứ linh: sau có Huyền Vũ (tựa), trước có Chu Tước (thoáng), trái (Thanh Long) nên cao hơn phải (Bạch Hổ). Với nhà phố: nhà bên trái cao hơn hoặc bằng là thuận. | Mô hình tứ linh: sau có Huyền Vũ (tựa), trước có Chu Tước (thoáng), hai bên Thanh Long (trái) và Bạch Hổ (phải) — trái phải tính khi đứng trong nhà nhìn ra. Thầy thời nay hay chuộng bên trái cao hơn hoặc bằng bên phải; Dương Trạch Thập Thư lại ghi nhà ở trái t… | đổi nghĩa 0.68 |
| `giai_thich/huyen_khong/noi_dung` | Trường phái xét 9 sao bay theo vận 20 năm và theo năm; ở đây hệ thống chỉ tính sao năm (Ngũ Hoàng) để tham khảo, chưa làm tinh bàn nhà theo vận. | Trường phái xét 9 sao bay theo vận 20 năm và theo năm; hệ thống lập tinh bàn nhà theo năm xây và hướng nhà, kèm sao năm, sao tháng để tham khảo. | đổi nghĩa 0.49 |
| `co_thu/sinh_khi/nghia` | Chôn cất là nương theo sinh khí. Đây là câu mở đầu Táng Thư — cả môn phong thuỷ xoay quanh việc tìm nơi khí tụ lại. | Chôn cất là nương theo sinh khí. Đây là câu mở đầu Táng Thư, sách về mộ phần; phong thuỷ nhà ở mượn cùng ý: tìm nơi khí tụ lại. | đổi nghĩa 0.46 |
| `bo_tri/ban_tho_gio_thoi/noi_dung` | Nhà chung cư hay đặt bàn thờ ở phòng khách ngay dưới quạt trần hoặc trước dàn lạnh. Dân gian gọi là 'phong xuy tán khí': gió thổi tạt nhang đèn, bay tàn. | Nhà chung cư hay đặt bàn thờ ở phòng khách ngay dưới quạt trần hoặc trước dàn lạnh. Người xem phong thuỷ ví với câu Táng Thư 'khí gặp gió thì tan': gió thổi tạt nhang đèn, bay tàn. | đổi nghĩa 0.45 |
| `bo_tri/wc_giua_nha/viec/1/lam` | Quạt hút công suất đủ, chạy hẹn giờ; nắp bồn cầu đóng khi xả; tinh dầu hoặc than hoạt tính hút ẩm. | Quạt hút công suất đủ, chạy hẹn giờ; nắp bồn cầu đóng khi xả; than hoạt tính khử mùi, gói hút ẩm cho góc kín. | sửa chữ 0.39 |
| `bo_tri/hoa_giai/goi_y` | Điều chỉnh bố trí trước; không cần mua vật phẩm đắt tiền. Hệ thống không giới thiệu vật phẩm. | Điều chỉnh bố trí trước; không cần mua vật phẩm nào. Hệ thống không giới thiệu vật phẩm. | sửa chữ 0.22 |
| `bo_tri/duong_lon_on/noi_dung` | Sách xưa nói nhà sát đường lớn, dòng xe chạy nhanh là 'khí đi gấp', khó giữ yên. Thực tế: ồn, bụi và rung là chuyện lớn nhất, nhất là phòng ngủ quay ra đường. | Thầy phong thuỷ hay nói nhà sát đường lớn, dòng xe chạy nhanh là 'khí đi gấp', khó giữ yên. Thực tế: ồn, bụi và rung là chuyện lớn nhất, nhất là phòng ngủ quay ra đường. | sửa chữ 0.17 |
| `co_thu/nha_la_goc/nghia` | Nhà là gốc của người. Người lấy nhà làm tổ ấm: ở yên thì nhà nhiều đời thịnh, ở không yên thì dòng họ sa sút. | Nhà là gốc của người. Người lấy nhà làm tổ ấm: ở yên thì nhà nhiều đời thịnh, ở không yên thì dòng họ suy dần. | sửa chữ 0.17 |
| `bo_tri/cua_hang/noi_dung` | Dương trạch áp dụng cho nơi kinh doanh: cửa (khẩu khí) thoáng, sáng, dễ nhận biết; quầy thu ngân vững, có tựa, nhìn được cửa. | Dương trạch áp dụng cho nơi kinh doanh: cửa (khí khẩu, chỗ đón khí) thoáng, sáng, dễ nhận biết; quầy thu ngân vững, có tựa, nhìn được cửa. | sửa chữ 0.16 |
| `bo_tri/nen_thap/noi_dung` | Sách xưa coi nền nhà trũng hơn đường trước mặt là 'nước dồn vào nhà', khí không tụ. Thực tế rõ nhất là mưa to nước tràn vào, nhà ẩm, đồ đạc chân tường mau hỏng. | Thầy phong thuỷ hay coi nền nhà trũng hơn đường trước mặt là 'nước dồn vào nhà', khí không tụ. Thực tế rõ nhất là mưa to nước tràn vào, nhà ẩm, đồ đạc chân tường mau hỏng. | sửa chữ 0.16 |

### `phongthuy_cung_menh.json` — 5 câu (đổi nghĩa 2, sửa chữ 3)

| Chỗ | Câu cũ | Câu mới | Máy đo |
|---|---|---|---|
| `cung/Càn/0/y` | Trong nhà nhiều dãy, nên ở dãy nhà phía Tây (hoặc tầng trên phía Tây); gian phía Tây của dãy Bắc hay dãy Nam cũng được. Sách dặn tránh gian chính giữa của dãy Bắc và dãy Nam. | Trong nhà nhiều dãy, nên ở dãy nhà phía Tây (hoặc tầng trên phía Tây); kế đến gian phía Tây hoặc phía Đông của dãy Bắc, gian phía Tây của dãy Nam cũng ở được. | đổi nghĩa 0.47 |
| `vo_chong_khac_nhom/y` | Vợ chồng khác nhóm mệnh thì sách xưa lấy người chồng làm chính để chọn nhà, rồi xếp gian ở cho người kia về phía hợp với họ. Ngày nay có thể hiểu là lấy người ở nhà nhiều nhất làm chính. | Vợ chồng khác nhóm mệnh thì sách xưa lấy người chồng làm chính để chọn nhà, rồi xếp gian ở cho người kia về phía hợp với họ. Ngày nay thường hiểu là lấy người trụ cột trong nhà làm chính. | đổi nghĩa 0.27 |
| `cung/Cấn/0/y` | Trong nhà nhiều dãy, nên ở dãy nhà phía Tây (hoặc tầng trên phía Tây); gian phía Tây của dãy Bắc hay dãy Nam cũng được. Sách dặn tránh gian chính giữa của dãy Bắc và dãy Nam. | Trong nhà nhiều dãy, nên ở dãy nhà phía Tây (hoặc tầng trên phía Tây); gian phía Tây hoặc phía Đông của dãy Bắc, gian phía Tây của dãy Nam cũng được. Sách dặn tránh gian chính giữa của dãy Bắc và dãy Nam. | sửa chữ 0.13 |
| `cung/Khôn/0/y` | Trong nhà nhiều dãy, nên ở dãy nhà phía Tây (hoặc tầng trên phía Tây); gian phía Tây của dãy Bắc hay dãy Nam cũng được. Sách dặn tránh gian chính giữa của dãy Bắc và dãy Nam. | Trong nhà nhiều dãy, nên ở dãy nhà phía Tây (hoặc tầng trên phía Tây); gian phía Tây hoặc phía Đông của dãy Bắc, gian phía Tây của dãy Nam cũng được. Sách dặn tránh gian chính giữa của dãy Bắc và dãy Nam. | sửa chữ 0.13 |
| `cung/Đoài/0/y` | Trong nhà nhiều dãy, nên ở dãy nhà phía Tây (hoặc tầng trên phía Tây); gian phía Tây của dãy Bắc hay dãy Nam cũng được. Sách dặn tránh gian chính giữa của dãy Bắc và dãy Nam. | Trong nhà nhiều dãy, nên ở dãy nhà phía Tây (hoặc tầng trên phía Tây); gian phía Tây hoặc phía Đông của dãy Bắc, gian phía Tây của dãy Nam cũng được. Sách dặn tránh gian chính giữa của dãy Bắc và dãy Nam. | sửa chữ 0.13 |

### `phongthuy_tam_yeu.json` — 3 câu (đổi nghĩa 1, sửa chữ 2)

| Chỗ | Câu cũ | Câu mới | Máy đo |
|---|---|---|---|
| `bep/Tốn_Chấn/y` | Hai gỗ thành rừng, cứng mềm hợp ý: sách ghi bếp này rất tươi tốt, người và của cùng phát, có danh có lợi; trong khoảng sáu năm là thấy điều lành. Sách dặn đừng coi kim lấn gỗ ở đây là xấu. | Hai gỗ thành rừng, cứng mềm hợp ý: sách ghi bếp này rất tươi tốt, người và của cùng phát, có danh có lợi; trong khoảng sáu năm là thấy điều lành. | đổi nghĩa 0.23 |
| `bep/Càn_Chấn/y` | Bếp Càn lấn cửa Chấn: sách xếp vào loại bếp nặng nhất. Cha con dễ bất hoà, con cả cháu cả cần để ý; nhà dễ mất mát, vướng việc quan; sách gắn với họng, phổi, gân xương, chừng bốn năm năm là thấy. | Bếp Càn lấn cửa Chấn: sách xếp vào loại bếp nặng nhất. Cha con dễ bất hoà, con cả cháu cả cần để ý; nhà dễ mất mát, vướng việc quan; phần cơ thể sách nhắc tới là họng, phổi, gân xương. | sửa chữ 0.31 |
| `bep/Khảm_Đoài/y` | Cửa Đoài rút sức bếp Khảm: con trai giữa là người cần được để ý. Sách ghi con cháu cần được kèm cặp kỹ, thai sản cần giữ gìn; nhà dễ hao của, kiện cáo, mất mát và có chuyện hẹn hò lén lút. | Bếp Khảm rút sức cửa Đoài: sách ghi các con trong nhà, nhất là con giữa và con út, cần được để ý; con cháu cần được kèm cặp kỹ, thai sản cần giữ gìn; nhà dễ hao của, kiện cáo, mất mát và có chuyện hẹn hò lén lút. | sửa chữ 0.31 |

### `phongthuy_tham_thi_trach_van.json` — 4 câu (đổi nghĩa 4, sửa chữ 0)

| Chỗ | Câu cũ | Câu mới | Máy đo |
|---|---|---|---|
| `quy_tac/3/nghia_doi_thuong` | Nếu hướng nhà ở sát ranh chuyển độ, hãy đo lại la bàn vài lần ở vị trí thoáng kim loại để xác định rõ ràng trước khi cải tạo. | Nếu hướng nhà nằm sát ranh giới hai sơn, hãy đo lại la bàn vài lần ở chỗ xa đồ sắt thép, xe máy, thiết bị điện rồi mới sửa nhà. | đổi nghĩa 0.76 |
| `quy_tac/0/mat_tich_cuc` | Nhà đạt cục Vượng Sơn Vượng Hướng có nền cân bằng tốt giữa sự yên ổn của người ở và khả năng đón cơ hội từ bên ngoài, thuận lợi cho cả an cư lẫn phát triển công việc. | Nhà đạt cục Vượng Sơn Vượng Hướng mà phía sau thật sự vững, phía trước thật sự thoáng thì cân bằng tốt giữa yên ổn của người ở và đón cơ hội từ bên ngoài. | đổi nghĩa 0.57 |
| `quy_tac/1/mat_tich_cuc` | Khi cung kề bên hướng cửa đạt Thành Môn hợp vận và có khoảng thoáng, lối đi hoặc ánh sáng tự nhiên, ngôi nhà có thêm lực mở khí bổ trợ rất tốt kể cả khi hướng chính chưa thật lý tưởng. | Khi cung kề cửa hướng đạt Thành Môn hợp vận và có khoảng thoáng, lối đi hoặc ánh sáng, nhà có thêm một chỗ đón khí bổ trợ cho hướng chính. | đổi nghĩa 0.52 |
| `quy_tac/4/mat_tieu_cuc_can_chu_y` | Khi gốc cung cửa đã có tổ hợp 2–5 mà năm xem lại gặp lưu niên 5 hoặc 2 bay vào, nhịp năm dễ phát sinh trục trặc nhỏ kéo dài về sức khỏe hoặc công việc nếu động thổ hay đổi kết cấu cửa; tuyệt đối giữ yên khu vực này trong năm. | Khi cung cửa đã có cặp 2–5 mà năm xem sao năm 5 hoặc 2 lại bay tới, phía này dễ có trục trặc nhỏ kéo dài về sức khoẻ hoặc công việc nếu động thổ, đổi kết cấu cửa; nên giữ yên khu vực này trong năm. | đổi nghĩa 0.5 |

### `phongthuy_sach_ghi.json` — 2 câu (đổi nghĩa 0, sửa chữ 2)

| Chỗ | Câu cũ | Câu mới | Máy đo |
|---|---|---|---|
| `dieu/72/y` | Sách ghi: đường lớn từ phía nam đâm thẳng vào cửa thì mau tránh luồng người đi thẳng tới, nên lấy tảng đá lớn chắn lại, kẻo người nhà về sau hay có tiếng khóc than. | Sách ghi: đường lớn từ phía nam đâm thẳng vào cửa thì nên mau tránh luồng người đi thẳng tới, kẻo người nhà về sau hay có tiếng khóc than. | sửa chữ 0.24 |
| `dieu/86/y` | Sách dặn: đặt cửa tránh đường đâm thẳng, góc nhọn, gò nước cắt xiên, vách đá, đường hiểm, đá dữ, núi vặn, núi lở, đỉnh lệch, cây khô, đền miếu — gọi là đón sát khí vào cửa; cửa nên đón nước, đón núi mới tốt. | Sách dặn: đặt cửa tránh đường đâm thẳng, góc nhọn, gò đất hay dòng nước cắt xiên, vách đá, đường hiểm, đá dữ, núi vặn, núi lở, đỉnh lệch, cây khô, đền miếu — gọi là đón sát khí vào cửa; cửa nên đón nước, đón núi mới tốt. | sửa chữ 0.09 |

### `bo_sung_dau_hieu.json` — 3 câu (đổi nghĩa 2, sửa chữ 1)

| Chỗ | Câu cũ | Câu mới | Máy đo |
|---|---|---|---|
| `trang/bep-doi-dien-cua-chinh/trich_dan/0/nghia` | Triệu Cửu Phong đặt cửa (môn), phòng chủ (chủ) và bếp (táo) làm ba yếu tố chính của nhà ở; bếp nên kín đáo, giữ lửa ổn định, không phơi ra trước cửa. | Triệu Cửu Phong đặt cửa (môn), phòng chủ (chủ) và bếp (táo) làm ba yếu tố chính của nhà ở; sách xét bếp theo chỗ đặt và hướng miệng bếp so với cửa. | đổi nghĩa 0.54 |
| `trang/duong-dam-thang-vao-nha/muc/2/doan` | Có, sách xưa gọi chung các lối thẳng dài dẫn vào cửa, kể cả hành lang trong nhà. Ở chung cư, hành lang dài khiến tiếng bước chân, tiếng thang máy và gió điều hoà chung dồn về cửa căn cuối. Cách xử lý gọn nhất nằm trong căn: một tủ giày cao hoặc vách lửng ngay … | Có. Sách xưa dặn tránh lối đâm thẳng vào cửa; thầy phong thuỷ thời nay tính cả hành lang dài trong toà nhà. Ở chung cư, hành lang dài khiến tiếng bước chân, tiếng thang máy và gió điều hoà chung dồn về cửa căn cuối. Cách xử lý gọn nhất nằm trong căn: một tủ gi… | đổi nghĩa 0.27 |
| `trang/cau-thang-doi-dien-cua-chinh/trich_dan/1/nghia` | Sách coi cửa là chỗ nhà tiếp khí, nên khoảng ngay sau cửa cần thoáng, có chỗ dừng trước khi đi sâu vào trong. | Sách coi cửa là chỗ nhà tiếp khí (khí khẩu). Người đời sau hiểu rộng ra: khoảng ngay sau cửa nên thoáng, có chỗ dừng trước khi đi sâu vào trong. | sửa chữ 0.35 |

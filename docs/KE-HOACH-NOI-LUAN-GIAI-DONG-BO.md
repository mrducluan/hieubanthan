# Kế hoạch Nâng cấp Đồng bộ: Bỏ Luận giải Trung tính (`NL-1`)

> **Ngày lập:** 2026-12-02 · **Mốc gốc:** `origin/main` (`f224fffd`, PR #428) · **Nhánh:** `feat/noi-luan-giai-dong-bo`
> **Chỉ đạo của chủ dự án:** Không để luận giải trung tính trên toàn bộ Môn/Tầng của engine và KB (trung tính khiến bài đọc nhạt, kém hấp dẫn, người dùng đọc không thấy điểm phải chú ý). Đồng bộ toàn hệ thống theo chuẩn nới đã chạy tốt ở **Lớp sách xưa (`SX-C3`, 24/11/2026)** và **Luận theo câu hỏi (`LH-1/2/3`, 17/11/2026)**, giữ ngưỡng người lớn **`TUOI-16` (24/11/2026)**, cập nhật đầy đủ vào `CLAUDE.md`.

---

## 1. Nguyên tắc cốt lõi của `NL-1` ("Nói thẳng có căn cứ — không trung tính nhạt, không phán bừa")

1. **Bỏ lối viết "ba phải / trung tính nhạt"**: Mỗi nhận định về thế lá số, cung, sao, quẻ, con số, hướng nhà phải nói **rõ hai chiều sắc nét**: mặt thuận nổi bật nhất VÀ điểm yếu / rủi ro cần chú ý rõ ràng nhất, kèm **điều kiện kích hoạt** và **việc cụ thể làm được ngay**.
2. **Chỉ nói sắc ở nơi có căn cứ (`source_id` / `sach_ghi` / dữ kiện đã tính)**:
   - Với cổ thư có chữ Hán: áp thống nhất chuẩn **`SX-C3`** (`sat: true`, nói sát nguyên văn, kèm `CAU_KET_TRICH`).
   - Với sách hiện đại (`luat_tom_y`, ghi số trang theo `TK-2`) và bài đọc đời sống (`doi_song_1`): nói thẳng **thế của lá số / quy tắc sách** như chuẩn **`LH-1/2/3`** ("thuộc nhóm dễ…", "thế lá số hay gặp…", luôn kèm điều kiện + hành động + "không phải việc đã định").
   - Với KB đang gắn nhãn `nhap_ai` chưa đối chiếu nguyên văn: chỉ đẩy sắc nét dựa trên **tín hiệu đã tính được** (độ sáng sao, Tứ Hoá, Vượng/Suy, Du niên, Phi tinh Vận 9, Chu kỳ đỉnh cao), không tự bịa lời phán không có cơ sở.
3. **Tách bạch 2 danh sách cấm** đang bị trộn lẫn trong `cum_cam`:
   - `cum_giong_ai` (LUÔN CHẶN): văn mẫu AI sáo rỗng ("hành trình", "chìa khoá vàng", "năng lượng vũ trụ", "tần số rung động", "phiên bản tốt nhất"…).
   - `cam_an_toan` (THEO `_CAM_SAT` + RÀNG BUỘC PHÁP LÝ): chỉ khóa nhóm phán cực nặng (chết, yểu, tự sát, bệnh hiểm nghèo, đoán kết quả thai, tù tội, bùa/vật phẩm giải hạn, khẳng định chắc chắn "bạn sẽ / 100%").

---

## 2. Báo cáo 3 Tầng Từ Nhạy Cảm (trình chủ dự án chốt trước Đợt 1)

### Tầng 1 — ĐỀ XUẤT GIỮ KHÓA CỨNG (pháp lý thật & an toàn người dùng)

| Nhóm từ / chủ đề | File đang giữ | Căn cứ pháp lý / an toàn | Cách xử lý khi gặp trong sách/dữ kiện |
|---|---|---|---|
| **Chết, yểu, tuổi thọ, năm mất, tự tử, tự sát** | `sach_ghi._CAM_SAT`, `an_toan.py`, `kiem_ai.py`, `cms/kiem-dinh.ts` | An toàn tính mạng, khủng hoảng; không có phép tính ra số tuổi | Khủng hoảng → lời hỗ trợ + 115; câu sách → nói giảm theo `_CAM_SAT` ("nên khám sức khoẻ định kỳ") |
| **Bệnh hiểm nghèo & chẩn đoán bệnh** (`ung thư`, `đột quỵ`, `suy thận`, `suy tim`, `tiểu đường`, `tai biến`, `chẩn đoán`, `sẽ ốm/mắc bệnh`) | `suc_khoe_kb.json`, `sach_ghi._CAM_SAT`, `kiem_ai.py`, `cms/kiem-dinh.ts` | Rủi ro y tế & quảng cáo chữa bệnh; giữ `SK-1/SK-2` | Chỉ nêu **hệ cơ quan** + 2–3 chứng hay gặp trong vế khuyên đi khám (`skn.bo_ve_benh`), luôn kèm câu không thay bác sĩ |
| **Đoán kết quả thai sản** (`sảy thai`, `đoạ thai`, `khó sinh`, `vô sinh`, `tuyệt tự`) | `sach_ghi._CAM_SAT`, `an_toan.py` | Gây hoang mang thai phụ (`SX-C2`) | Được nhắc giữ gìn thai sản & đi khám đúng lịch, không đoán kết quả thai |
| **Tù tội, ngồi tù, giết, cướp, trộm, hạ tiện, tàn tật, dâm/lăng loàn** | `sach_ghi._CAM_SAT` | Nhân phẩm, quy chụp hình sự | Nói theo hành vi/rủi ro: "dễ vướng tranh chấp giấy tờ, kiện tụng — làm gì cũng cần văn bản/luật sư"; "đào hoa, tình cảm nhiều ngả" |
| **Khẳng định tuyệt đối / định mệnh** (`bạn sẽ`, `chắc chắn sẽ`, `100%`, `số phận đã`, `tiền định`, `không thể tránh`) | `kiem_ai.py`, `hoi_van.py`, `luan_giai_van.py`, `cms/kiem-dinh.ts` | Luật Quảng cáo (cấm hứa chắc chắn kết quả) & ranh giới "hệ thống không tự phán" | Đổi sang ngôn ngữ thế lá số / xác suất có điều kiện ("lá số nghiêng mạnh về…", "thế này dễ dẫn tới… nếu không giữ…") |
| **Bùa chú, trấn yểm, cúng giải hạn, lô đề** (`bùa`, `ngải`, `trấn yểm`, `cúng sao`, `dâng sao`, `giải hạn`, `lô đề`, `xổ số`) | `sach_ghi._CAM_SAT`, `kiem_ai.py`, `an_toan.py`, `doi_song_khuon.py` | Luật Tín ngưỡng 2016 Đ.5, NĐ 38/2021 Đ.14, BLHS Đ.320, Luật QC | Không nạp bùa/trấn yểm/giải hạn; **chữ `"vật phẩm"` ĐÃ MỞ** theo chốt 2026-12-02 (đồng bộ `RY-4` CMS — vẫn cấm hứa vật phẩm đổi vận/giải hạn) |
| **Chữ `"phá sản"` (GIỮ CẤM theo chốt 2026-12-02)** | `tuvi_doi_song_kb.json`, `kinhdich_doi_song.json`, `phongthuy_doi_song.json`, `nhan_tuong_kb.json`, `sach_ghi._CAM_SAT` | Chủ dự án chốt tránh từ quá cực đoan về pháp lý doanh nghiệp | **Thay bằng cụm sắc nét nhưng an toàn:** *"làm ăn khả năng khó thu hồi vốn"*, *"rủi ro mất vốn nặng"*, *"dễ kẹt dòng tiền kéo dài"*, *"hao hụt tài sản lớn"*, *"cạn vốn lưu động"*, *"thua lỗ khó gượng dậy"*, *"đứt gãy nguồn vốn"* |
| **Từ vựng sàng lọc / phân biệt đối xử nhân sự** (`tuyển dụng`, `sa thải`, `chấm điểm nhân viên`, `nhảy việc`, `xếp lương`) | `tests/test_doanh_chu_quan_ly.py`, `doanh_chu_quan_ly.py` | **Bộ luật Lao động 2019 (Điều 8)** | Giữ khóa cứng riêng trên `/quan-ly-nhan-su` và `/hop-doi` công việc |

### Tầng 2 — ĐỀ XUẤT NỚI CÓ ĐIỀU KIỆN (hiện đang bị chặn oan làm bài đọc nhạt)

| Từ / cụm đang bị chặn | Đang bị khóa ở đâu | Vì sao đang làm bài đọc nhạt | Đề xuất nới theo `NL-1` |
|---|---|---|---|
| **`khắc`, `xung khắc`, `hình khắc`** | `tuvi_doi_song_kb.json`, `sach_ghi._CAM_CUM`, `nhan_tuong_kb.json` | Phải nói vòng vo thành "cần vun hơn", mất sắc thái đặc trưng của Tử vi/Bát tự/Phong thuỷ | **Nới** khi nói về *thế lá số / cặp hành / sách xưa ghi* ("xung khắc mạnh ở cung Phu Thê", "Thổ khắc Thuỷ gây áp lực tài chính"); chỉ vẫn cấm `"khắc chết"` / `"sát phu/sát thê"` gán cho người đọc |
| **`ly hôn`, `hai lần đò`, `đổ vỡ`, `người thứ ba`, `ngoại tình`** | `tuvi_doi_song_kb.json`, `kinhdich_doi_song.json`, `phongthuy_doi_song.json`, `nhan_tuong_kb.json` | `LH-1` đã nói thẳng "dễ hai lần đò" nhưng chương chính & các môn khác vẫn bị cấm | **Nới** ở người ≥ 16 tuổi khi đi kèm thế lá số + điều kiện + cách giữ ("thuộc nhóm dễ đổ vỡ / dễ có người thứ ba nếu thiếu ranh giới", không nói "bạn sẽ ly hôn") |
| **`phá sản`, `hao tài`, `mất tiền`, `nợ nần`, `chịu thiệt`, `sa sút`** | `tuvi_doi_song_kb.json`, `kinhdich_doi_song.json`, `phongthuy_doi_song.json`, `sach_ghi._CAM_CUM` | Làm mục Tài chính / Kinh doanh / Tam Yếu nghe quá nhẹ, user không cảnh giác | **Nới** thành rủi ro cụ thể ("rủi ro mất vốn / hao tài nặng / dễ chịu thiệt khi góp vốn miệng") kèm việc quản trị rủi ro; cấm "bạn sẽ phá sản" |
| **`tai nạn`, `va chạm`, `kiện tụng`, `tranh chấp`, `thị phi`, `tiểu nhân`** | `tuvi_doi_song_kb.json`, `kinhdich_doi_song.json`, `phongthuy_doi_song.json`, `nhan_tuong_kb.json` | User hỏi thẳng về đi lại, giấy tờ, tiểu nhân nhưng bài đọc chính bị chặn chữ | **Nới** theo hướng cảnh báo thế vận ("năm dễ vướng va chạm đi lại / tranh chấp hợp đồng / thị phi nơi làm việc") kèm biện pháp phòng ngừa |
| **`hung`, `cát`, `quẻ xấu`, `điềm xấu`, `vận rủi`, `xui`, `xui xẻo`, `đại hạn xấu`, `tướng xấu`, `tướng nghèo`** | `kinhdich_doi_song.json`, `phongthuy_doi_song.json`, `tarot_kb.json`, `nhan_tuong_kb.json`, `tuvi_doi_song_kb.json`, `kiem_pr_kb.py` (`_CUM_PHAN_HUNG`) | Bắt buộc dùng toàn chữ "cân bằng / cần lưu ý", mất tính cảnh báo rõ rệt | **Nới mức vừa**: cho phép dùng `"thế xấu / thế bất lợi / vận trắc trở / đại hạn nặng / cửa bất lợi / lá bài cảnh báo mạnh"` (và giữ `cát/hung` khi giải thích thuật ngữ sách); vẫn tránh `"đại hung / cực hung / vận đen / lời nguyền"` không điều kiện |
| **`nhãn huong="trung_tinh"` & câu mở `can_bang` ép nhẹ** | `tuvi_trung_chau_60_tinh_he.json` (47/60), `tuvi_trung_chau_cung.json` (280/660), `tuvi_phi_hoa_luong_672.json` (136/576), `thanso_hom_nay.json` (42/99), `battu_doi_song.py:976` | Quá nhiều mục rơi vào "trung tính / cân bằng" khiến bài đọc thiếu điểm nhấn | Chuyển phần lớn mục `trung_tinh` sang phân cực rõ **2 mặt sắc nét** (`thuan` khi hội cát / `can_chu_y` khi hội sát, hoặc nêu rõ điểm bùng nổ & điểm gãy); bỏ ép `can_bang` ở `battu_doi_song.tong_quan` |

### Tầng 3 — GIỮ CHẶN THUẦN VÌ CHẤT LƯỢNG VĂN BẢN (Giọng AI sáo rỗng)

- Giữ 100% danh sách chống văn mẫu AI trong `cum_giong_ai` (VI: `"hành trình"`, `"khám phá bản thân"`, `"năng lượng vũ trụ"`, `"chìa khoá vàng"`, `"thăng hoa"`, `"lan toả"`, `"kiến tạo"`, `"trao quyền"`, `"phiên bản tốt nhất"`, `"tần số rung động"`, `"nhiệm màu"`, `"điều kỳ diệu"`, `"tấm gương phản chiếu"`…; EN: `delve into`, `tapestry`, `beacon of`, `unlock your potential`, `game-changer`, `in conclusion`…).
- **Mục tiêu:** Bài đọc phải **sắc, thẳng, đời thường, có cảnh báo rõ** — tuyệt đối không quay lại kiểu văn mẫu sáo rỗng.

---

## 3. Vùng Đề Xuất GIỮ KHÓA CỨNG (không nới dù bật `NL-1`)

1. **`/quan-ly-nhan-su` & `/hop-doi` công việc**: giữ nguyên ranh giới Bộ luật Lao động 2019 Đ.8 (không chấm điểm/sàng lọc/sa thải nhân viên).
2. **Người dưới 16 tuổi (`TUOI-16` / `TUOI-16b`)**: không hiện nhóm C, không hiện `luan_hoi` người lớn, không chương tình cảm.
3. **Cổng an toàn trực tiếp (`an_toan.py` / `SK-1b`)**: khủng hoảng tự hại, hỏi năm mất/tuổi thọ, hỏi xác nhận bệnh hiểm nghèo, số lô đề.
4. **Trang đích quảng cáo & copy công khai Google/Meta Ads**: giữ sạch từ `"thầy"`, `"bói"`, `"giải hạn"`, `"đoán đúng 100%"` để không chết chiến dịch Ads.
5. **Tầng 4 LLM (`narrative/*`)**: giữ nguyên tắc bất biến "chỉ diễn đạt dữ kiện từ JSON tầng 1–3, cấm tự bịa thêm số/sao/dự đoán" — chỉ bỏ yêu cầu viết nhạt, cho phép giữ nguyên độ sắc nét của dữ kiện đầu vào.

---

## 4. Lộ trình 4 Đợt Triển khai Đồng bộ

| Đợt | Phạm vi | Sản phẩm đầu ra & Cổng kiểm |
|---|---|---|
| **Đợt 0 (Hiện tại)** | Worktree sạch `feat/noi-luan-giai-dong-bo` từ `origin/main` (`f224fffd`) | Tài liệu này (`docs/KE-HOACH-NOI-LUAN-GIAI-DONG-BO.md`) + bản nháp cập nhật `CLAUDE.md` (`NL-1`) + 5 mẫu đối chiếu Trước/Sau → **chờ chủ dự án chốt 3 tầng từ nhạy cảm** |
| **Đợt 1 (Hạ tầng & Luật kiểm)** | `doi_song_khuon.py`, `sach_ghi.py`, `kiem_ai.py`, `luan_giai_van.py`, `hoi_van.py`, `kinhdich_tra_loi.py`, `scripts/kiem_pr_kb.py`, gương `cms/src/kiem-dinh/kiem-dinh.ts`, `.claude/skills/*` | Tách `cum_cam` → `cum_giong_ai` + `cam_an_toan`; nới `sach_ghi.kiem_loi` theo chuẩn `SX-C3` cho KB sách hiện đại; cập nhật prompt LLM giữ độ sắc từ JSON; toàn bộ `pytest` & `cms test` xanh |
| **Đợt 2 (Pilot 3 môn lõi: Tử Vi · Bát Tự · Phong Thuỷ)** | `tuvi_doi_song_kb`, `tuvi_trung_chau_60_tinh_he`, `tuvi_trung_chau_cung`, `tuvi_phi_hoa_luong_672`, `tuvi_cach_cuc`, `tuvi_sao_luu_kb`, `battu_doi_song_kb`, `battu_doi_song.py` (`tong_quan`), `battu_ban_do_kb`, `phongthuy_tam_yeu` (bật `sat` 134 mục B+C), `phongthuy_doi_song`, `phongthuy_huyen_khong` (20 cặp còn lại), `sach_xua.py` | Hạ mạnh tỉ lệ `trung_tinh`, nâng độ sắc 2 chiều có căn cứ sách, giữ ngưỡng `TUOI-16`, đồng bộ bản `en/` + cập nhật golden VI/EN + `pytest` + `kiem_pr_kb.py` xanh 100% |
| **Đợt 3 (Nhân rộng 7 môn/khối còn lại + EN)** | Thần số (`thanso_linh_vuc`, `thanso_hom_nay`, `thanso_chaldean`, `thanso_cap_so` giữ trung tính vai nhưng tăng độ sắc va chạm), Kinh Dịch (`kinhdich_doi_song`, `kinhdich_tra_loi`, `kinhdich_dich_lam`), Tarot (`tarot_kb`), Nhân tướng (`nhan_tuong_kb`), Chỉ tay Tây (`chi_tay_tay_kb`), Chiêm tinh (`chiem_tinh_*`), Lịch/Sao hạn/Thời gian tới (`sao_han_kb`, `nam_tong_quan_kb`, `thoi_gian_lop_kb`), Hoàn cảnh (`hoan_canh_kb`) | Hoàn tất đồng bộ toàn hệ sinh thái VI + EN (132 tệp), rà `test_dau_ra_vi_bat_bien`, `test_dau_ra_en`, `e2e`, mở PR chuẩn từng đợt |

---

## 5. Năm Mẫu Đối Chiếu: Trước (Trung tính hiện tại trên `origin/main`) vs Sau (Đề xuất nới theo `NL-1`)

### Mẫu 1 — Bát Tự: Chương Tổng quan (`battu_doi_song_kb.json` + `battu_doi_song.py:976`)
- **Trước (hiện tại — bị ép `can_bang` trung tính):**
  > *"Bạn có điểm mạnh rõ và vài chỗ dễ vấp; hiểu cả hai thì dễ chọn đường."*
- **Sau (đề xuất nới `NL-1` — nói thẳng thế thân vượng/nhược + điểm gãy):**
  > *"Thế lá số của bạn thuộc nhóm Thân nhược gặp Thực Thương tiết khí mạnh: đầu óc nhạy, làm ra ý tưởng nhanh nhưng rất dễ đuối sức giữa chừng và hụt tiền mặt nếu ôm nhiều việc cùng lúc. Điểm cần chú ý nhất là không đứng tên gánh rủi ro một mình ở các năm tài tinh vượng — cần người giữ kỷ luật dòng tiền đi cùng."*

### Mẫu 2 — Tử Vi Trung Châu 60 Tinh Hệ: Tử Vi Phá Quân tại Sửu/Mùi (`tuvi_trung_chau_60_tinh_he.json`, `WTZ_SS_11`)
- **Trước (hiện tại — `huong: "trung_tinh"`, lọc qua `kiem_loi` cũ):**
  > *"Tính thích đổi mới, dám phá cũ làm mới rất mạnh; điều cần xem là đổi mới êm hay gây xáo trộn lớn cho các mối quan hệ. Có cát tinh kề bên thì đổi mới êm, nhẹ nhàng."*
- **Sau (đề xuất nới `NL-1` — phân cực rõ 2 chiều như Vương Đình Chi & `LH-1`):**
  > *"Cách cục Tử Phá tại Sửu–Mùi mang tính phá cũ lập mới rất quyết liệt: nếu gặp Tả Hữu, Lộc Tồn thì dám bỏ lối mòn để tạo bước nhảy lớn trong sự nghiệp; nhưng nếu hội Kình Đà, Hoả Linh hoặc Hoá Kỵ thì rất dễ tự tay phá bỏ thành quả đang yên, gây xung khắc nặng với cấp trên và bạn đời vì tính nóng muốn lật bàn. Nên chú ý: mọi quyết định bỏ việc hay đổi hướng lớn phải có đệm tài chính ít nhất 6 tháng, không cắt đứt quan hệ trong lúc bực."*

### Mẫu 3 — Phong Thuỷ Dương Trạch Tam Yếu: Cửa Khảm – Chủ Khảm (`phongthuy_tam_yeu.json`, `tom_y`, `nhom: "C"`, hiện `sat: 0`)
- **Trước (hiện tại — nói giảm theo `SX-C` cũ):**
  > *"Nước gặp nước: sách ghi lúc đầu làm ăn có lợi. Nhưng cửa và chủ đều cứng, sách ví như hai người đàn ông ở chung một nhà: về lâu người vợ và con nhỏ cần được để ý, chăm sóc nhiều hơn, chuyện con cái đến chậm, người ở lại dễ phải lo nhà một mình."*
- **Sau (đề xuất nới `NL-1` theo `SX-C3` — sát nghĩa sách + miễn trừ pháp lý + việc làm):**
  > *"Sách Dương Trạch Tam Yếu ghi ý: hai cung Khảm gặp nhau (Thuỷ trùng phùng), ban đầu làm ăn có lợi nhưng thuần dương thiếu âm nên về lâu dễ bất lợi cho người phụ nữ trong nhà, đường con cái muộn hoặc dễ xảy ra cảnh cô quả, lạnh lẽo gia đạo. Nên chú ý: tăng ánh sáng ấm, giữ nhà khô thoáng và chủ động chăm sóc sức khoẻ người nữ trong gia đình; không phải lời đoán riêng cho bạn."*

### Mẫu 4 — Thần Số Học: Số 4 mảng Tiền bạc (`thanso_linh_vuc.json`)
- **Trước (hiện tại — trung tính, nhẹ tay):**
  > *"Với tiền, số 4 thường tiết kiệm, có kế hoạch, thích tài sản hữu hình. Mặt tối: Dễ quá dè dặt, lỡ cơ hội vì sợ rủi ro; khó tiêu cho bản thân."*
- **Sau (đề xuất nới `NL-1` — 2 chiều sắc nét như `thanso_phillips_kb.json`):**
  > *"Điểm mạnh tiền bạc của số 4 là giữ của rất chắc, hợp tích sản dài hạn và kinh doanh nền tảng thật. Nhưng mặt tối rất rõ: vì quá sợ mất an toàn nên hay bỏ lỡ đúng thời điểm bứt lên, hoặc giữ khư khư tiền mặt khiến lạm phát bào mòn; khi bị ép vào thế đầu tư mạo hiểm lại dễ hoảng và cắt lỗ sai lúc. Nên chú ý: tách cứng 80% tích sản an toàn và 20% ngân sách thử cơ hội có trần cắt lỗ rõ."*

### Mẫu 5 — Sao hạn dân gian: Sao Thái Bạch (`sao_han_kb.json`)
- **Trước (hiện tại — trung tính hành vi):**
  > *"Dân gian xem là năm giữ chặt tiền, bớt mua sắm theo cảm hứng, kiểm kỹ trước khi đưa tiền cho ai."*
- **Sau (đề xuất nới `NL-1` — nói thẳng ý tập quán + cảnh báo rõ, không cúng/bùa):**
  > *"Tập quán dân gian xếp Thái Bạch là sao hao tài mạnh nhất trong Cửu Diệu ('Thái Bạch sạch cửa nhà'): ý nhắc năm này rất dễ mất tiền oan vì hùn hạp không rõ ràng, cho vay khó đòi, hoặc vướng giấy tờ tài chính. Không cần cúng dâng sao hay mua vật phẩm; việc cần làm ngay là không bảo lãnh vay hộ, không góp vốn miệng và khóa hạn mức chi lớn theo quy tắc chờ 72 giờ."*

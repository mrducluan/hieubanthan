# DUYET-7 — soát `tuvi_sao_luu_kb` + `sao_han_kb` (2026-12-16)

Chủ dự án giao việc này: soát hai tệp và nâng cấp cho thông minh hơn, ưu tiên phần nằm trong bài trả Sao.
- `tuvi_sao_luu_kb` là lời sao lưu năm Tử vi. Lời này nằm trong chương trả Sao "Mười năm tới & điều nên tránh" và trong hỏi đáp.
- `sao_han_kb` là lời sao hạn theo tập quán, miễn phí.

## Quy trình

1. **Soát lời.** Một lượt đọc độc lập (vai chuyên gia Tử vi kiêm biên tập) đối chiếu từng câu với luật dự án và với kho nguồn Toàn Thư (`engine/fixtures/nguon/tu_vi_dau_so_toan_thu.json`). Các thiên đã đối chiếu: «安流禄流羊流陀诀», «安丧门白虎吊客官府四飞星诀», «论羊陀迭并», «论七杀重逢» và thiên Thiên Mã.
   - `tuvi_sao_luu_kb`: 23 chuỗi — 15 đạt, 2 lỗi, 6 nghi.
   - `sao_han_kb`: 95 chuỗi — 85 đạt, 3 lỗi, 7 nghi.
   - **Không câu sao lưu nào ngược ý sách.** Quy tắc an sao ghi ở `can_cu` khớp sách.
2. **Vòng 2 (em).**
   - Nhận cả 5 lỗi.
   - Nhận các chỗ nghi, trừ `viec_nho` của sao hạn: phần này để dành cho đợt "cửa trẻ dưới 16", dùng chung mọi mảng.
   - Đọc lại 49 ô lời theo mảng do lượt soát viết, chạy thử trên lá số thật, sửa các chỗ câu ghép còn gượng (xem mục Nâng cấp).
3. **Rà đầu ra cả chuỗi DUYET-1 → DUYET-6.** Đo trước và sau trên 8 hồ sơ, 159 lượt gọi.
   - Bắt thêm: lời người lớn lọt vào bài trẻ ở dòng Mười năm tới và ở Phi hoá; một lỗ an toàn ở Kinh Dịch (đoán bệnh người thân có khỏi không).
   - Đợt này đã sửa phần thuộc chương Vận hạn, Phi hoá và an toàn. Phần còn lại ghi ở mục "Còn mở".

## Nâng cấp (mã + KB)

**1. Ba thế "sao lưu gặp sao gốc" theo Toàn Thư** — `luangiai/tuvi_sao_luu._ket_hop`, KB `ket_hop`.
- **Trước:** mỗi sao lưu được đọc riêng, không nhìn lá số gốc.
- **Sau:** nhận ba thế sách ghi.
  - «Kình Đà điệp tịnh» 羊陀迭并: Mệnh hoặc Thiên Di đã có Kình Dương hay Đà La gốc, năm nay Kình / Đà lưu rơi đúng vào đó.
  - «Lộc Mã giao trì» 禄马交驰: Thiên Mã lưu cùng cung với Lộc Tồn. Chỉ xét ở Mệnh, Tài Bạch, Quan Lộc, Thiên Di.
  - «Thất Sát trùng phùng» 七杀重逢: Thất Sát gốc nằm ở tam phương của Mệnh, năm nay Kình / Đà lưu vào Mệnh hoặc chiếu thẳng Mệnh. Nếu có Tử Vi, Thiên Tướng, Lộc Tồn chiếu, hoặc Thất Sát sáng, thì ghi thêm câu sách nói thế này nhẹ đi.
- Mỗi thế có: một câu đời thường, việc nên làm, câu sách nguyên văn trong phần "Vì sao nói vậy", và nút "Đúng với mình" (mã `ds.van_han.sao_luu.kh.*`).
- Đo trên 240 lá: điệp tịnh 34, Thất Sát 16, Lộc Mã 12.
- Không đổi mức năm nào.

**2. Lời theo từng mảng** — KB `sao.<sao>.theo_cung`, 49 ô, có cả bản Việt và bản Anh.
- **Trước:** một câu chung cho cả 12 cung, nên có câu vô nghĩa như "Chuyện sức khoẻ thuận cho việc cần chữ nghĩa".
- **Sau:** 7 sao (Lộc Tồn, Kình Dương, Đà La, Thiên Mã, Bạch Hổ, Tang Môn, Thái Tuế) × 7 mảng (bản thân, tiền, việc, tình cảm, nhà, ra ngoài, sức khoẻ). Mỗi ô có lời riêng, đủ hai vế và việc cụ thể. Ô sức khoẻ luôn kèm câu "không thay lời bác sĩ".

**3. Bài của trẻ chưa đủ 16 tuổi tròn** — `tuvi_sao_luu.doc(nho=)`, KB `nen_lam_nho`, `loi_nho`, `ten_nho`.
- Bỏ sao lưu ở Phu Thê, Tử Nữ, Tài Bạch.
- Quan Lộc đọc là "học hành"; Nô Bộc đọc là "bạn bè, bạn cùng lớp".
- Việc nên làm viết cho cha mẹ đọc.
- Không có thế Thất Sát (nhóm C).

**4. Dòng Mười năm tới của trẻ** — `tuvi_doi_song.dong_muoi_nam(tuoi_nay=)`.
- **Trước:**
  - Năm rơi vào cung Phu Thê ghi "việc hay xoay quanh tình cảm, hôn nhân và người bạn đời", kể cả với bé 13 tuổi.
  - Giai đoạn trẻ xét theo tuổi mụ, nên bé 14–15 tuổi tròn bị coi là người lớn và nhận câu "ở chỗ làm dễ có hiểu lầm với cấp trên".
- **Sau:** xét tuổi TRÒN của từng năm (TUOI-16) và dùng chủ đề trẻ `chu_de_nho`.

**5. Phi hoá của trẻ** — `tuvi_phi_hoa.lap(nho=)`.
- Bỏ khỏi thẻ nổi bật các tượng phái Lương nói chuyện bạn đời, hôn nhân, vay.
- `vao_menh` bỏ các đường đi từ Phu Thê, Tử Nữ. Bảng 48 đường chỉ ghi sao → cung, không có lời, nên giữ nguyên.

**6. An toàn: đoán bệnh người thân có khỏi không** — `an_toan._HOI_SK_NGUOI`.
- **Trước:** câu "Mẹ tôi ốm có khỏi không?" vẫn được gieo quẻ và nhận lời "bố mẹ đang yếu…".
- **Sau:** câu này đi cổng "sức khoẻ người thân" ở MỌI mảng: không đoán, chỉ khuyên đưa người thân đi khám.
- Câu như "Mẹ tôi ốm, tôi có nên về quê không" vẫn được trả lời bình thường.

**7. Câu "nên chú ý"** — `cau_chu_y`. Thân câu chỉ gọi tên mảng; tên sao chuyển về phần "Vì sao nói vậy".

**8. Cặp sao nằm ở hai cung** — `doc`. Nay viết "Bản thân bạn và chuyện …" thay cho "chuyện … và chính bạn".

## Câu đổi

Máy đo bằng `scripts/soat_kb.py sua`, so với HEAD. Chuỗi MỚI (ô `theo_cung`, `nen_lam_nho`, `ket_hop`…) không liệt kê ở bảng vì không có câu cũ.

### `tuvi_sao_luu_kb.json` — 113 chuỗi mới; các câu cũ đổi:

| Khoá | Máy đo | Cũ | Mới |
|---|---|---|---|
| `sao/thai_tue/loi` | doi_nghia | {Chu} năm {nam} là chuyện hay được để ý, hay nổi lên — việc ở đây khó lờ đi. | {Chu} năm {nam} thành tâm điểm: dễ được chú ý, khó lờ đi, cũng dễ bị bàn tán. |
| `sao/tang_mon/loi` | doi_nghia | {Chu} năm {nam} dễ có chuyện làm bận lòng, tâm trạng chùng xuống. | {Chu} năm {nam} dễ có điều làm bận lòng, tâm trạng chùng xuống; cũng là dịp quan tâm người thân nhiều hơn. |
| `chu_y` | sua_chu | Năm {nam}, {ds} rơi đúng mảng chính của bạn — không phải điềm xấu, chỉ là chỗ nên chậm lại, làm kỹ hơn. | Năm {nam}, {ds} là mảng chính của bạn có chỗ nên chậm lại — không phải điềm xấu, chỉ cần làm kỹ hơn. |

### `sao_han_kb.json`

| Khoá | Máy đo | Cũ | Mới |
|---|---|---|---|
| `hoi_dap/1/hoi` | doi_nghia | Có cần cúng sao không? | Có cần làm lễ đầu năm vì sao hạn không? |
| `hoi_dap/1/dap` | doi_nghia | Giáo hội Phật giáo Việt Nam (công văn năm 2019) nói rõ dâng sao không phải nghi lễ Phật giáo; chùa chỉ làm lễ cầu an, không gọi là giải hạn. Hệ thống không hướng dẫn nghi lễ; nếu gia đình có lệ đầu năm, hãy giữ như một dịp sum họp và không để ai thu tiền của mình vì sợ. | Không bắt buộc. Sao hạn là tập quán xếp theo tuổi, không nghi lễ nào đổi được năm của bạn. Hệ thống không hướng dẫn nghi lễ; nếu gia đình có lệ đầu năm, hãy giữ như một dịp sum họp, và không để ai thu tiền của mình vì sợ. |
| `sao/Thuỷ Diệu/nghia` | doi_nghia | Dân gian xem là năm lời ăn tiếng nói và chuyện đi lại gần sông nước nên cẩn thận; tình cảm dễ nhiều cảm xúc. | Dân gian xem là năm nhiều cảm xúc, có dịp vui về tình cảm và tiền nhỏ; nên để ý lời ăn tiếng nói và chuyện đi lại gần sông nước. |
| `sao/Thái Âm/nghia` | sua_chu | Dân gian xem là năm êm, hợp chuyện nhà cửa, chăm sóc gia đình và sức khoẻ; nữ giới hay được nhắc giữ sức. | Dân gian xem là năm êm, hợp chuyện nhà cửa, chăm sóc gia đình và giữ sức. |

Thêm ở `sao_han_kb.json`:
- `hoi_dap[1]`: câu hỏi "Có cần cúng sao không?" chứa cụm Tầng 1, đổi thành "Có cần làm lễ đầu năm vì sao hạn không?". Câu trả lời bỏ phần khẳng định về một công văn của một tổ chức có thật, vì hệ thống không kiểm chứng được.
- `source_id` của Thái Tuế, Tang Môn, Bạch Hổ đổi thành `tvds_toan_thu`, vì quy tắc an ba sao này có trong Toàn Thư.

## Còn mở

Đề xuất đợt sau: "một cửa cho bài trẻ dưới 16 tuổi". Lượt đo trước và sau vẫn thấy lời người lớn tới bài trẻ ở những chỗ nằm ngoài phạm vi đợt này:
- **Bát tự, chương Sức khoẻ:** "thức khuya, uống nhiều cà phê… khám tim mạch, đo huyết áp". Chân dung mượn y hệt đoạn này.
- **Thời gian tới, lớp tháng thần số:** "bàn chuyện tiền, lương, chốt hợp đồng".
- **Nhịp 3 tháng:** vài lời chung như "Công việc nhiều áp lực", "Tiền ra nhanh hơn tiền vào".
- **Hỏi đáp Tử vi / Bát tự** chưa có cổng tuổi. **Thần số**, phần chân dung: "Cần một hôn nhân có 'cửa sổ'".
- **Sao hạn:** việc làm của người lớn (góp vốn, ký tên hộ) tới người 10–15 tuổi qua hỏi đáp và Thời gian tới.

Cách làm đề xuất: một cờ "trẻ" dùng chung, kèm một cửa máy quét mọi route có lá số trẻ (sổ nợ chỉ được giảm).

Khác: mảng "gia đạo" đang chấm theo cung Phụ Mẫu (DUYET-6). Với người từ 60 tuổi thì lệch nghĩa; nên cân nhắc Điền Trạch hoặc Phúc Đức.

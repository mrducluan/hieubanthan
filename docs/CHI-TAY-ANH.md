# Chỉ tay từ ảnh bàn tay (CT-2) — thiết kế

Mục tiêu: người dùng chụp / tải ảnh lòng bàn tay của CHÍNH MÌNH → trang `/chi-tay` đặt **tám cung bát quái lên đúng bàn tay
của họ**, đo được hình dáng bàn tay – ngón tay, rồi đọc câu sách xưa (Thần Tướng Toàn Biên quyển 10) ứng với những gì đo được và
những gì họ tự xác nhận. Cùng nguyên tắc với ANH-3 (gương mặt): **ảnh không rời máy**, chỉ toạ độ điểm mốc lên engine.

## 1. Ba cách đã cân nhắc

| Cách | Làm gì | Vì sao chọn / không chọn |
|---|---|---|
| A. Máy tự dò ĐƯỜNG CHỈ (sinh đạo, trí đạo, tâm đạo) trên ảnh | lọc cạnh / mô hình phân đoạn đường chỉ | **Không chọn**: chưa có mô hình mở đáng tin; ảnh điện thoại (đèn, nếp da, vân tay) cho kết quả sai mà trông như thật → "độ chính xác giả". Dò đường chỉ trên máy chủ = đưa ảnh sinh trắc ra ngoài. |
| B. Gửi ảnh cho AI thị giác đọc | như ANH-1 | **Không chọn** (lúc này): ảnh lòng bàn tay là dữ liệu sinh trắc (Luật 91/2025), AI dễ bịa đường chỉ; lớp ANH-1 của gương mặt cũng đang tắt chờ luật sư. |
| **C. Điểm mốc bàn tay trên máy + người dùng tự xác nhận (chọn)** | MediaPipe Hand Landmarker (21 điểm, Apache-2.0, cùng gói `@mediapipe/tasks-vision` đã duyệt) chạy trong trình duyệt → engine đo tỉ lệ bàn tay / ngón + chiếu tám cung lên ảnh của người dùng → người dùng chạm từng cung, tự nói "gò đầy / trũng / có vân cắt", chọn hình vân giống tay mình | Thứ máy đo được (độ dài ngón so với bàn tay, ngón trỏ – ngón áp út) là hình học thật, kiểm được; thứ máy không đo được (gò dày mỏng, vân rối) thì người dùng tự nhìn trên ảnh đã có lưới cung. Ảnh không rời máy. |

## 2. Luồng trên trang `/chi-tay`

1. Khối "Chụp lòng bàn tay" đầu trang (trước đồ hình sách): chọn tay (trái / phải — sách xưa thường xem nam tay trái, nữ tay
   phải; người dùng chọn), nút **Chụp ảnh** (`<input capture="environment">`) / **Tải ảnh**; hướng dẫn hình: xoè tay, lòng bàn
   tay hướng vào máy, đủ sáng, cả cổ tay trong khung.
2. Ô đồng ý riêng (không tích sẵn) mã `ct1`: "Ảnh chỉ xử lý trên máy bạn; chỉ 21 toạ độ điểm mốc gửi lên để đo, không lưu".
   Rút được ở chỗ chụp và "Dữ liệu của tôi" (như `dm1`).
3. Trên máy: thu nhỏ ảnh (≤ 1280 px, bỏ EXIF) → Hand Landmarker chế độ IMAGE → 21 điểm. Không thấy tay / thấy mu bàn tay
   / tay nắm → nhắc chụp lại (lời do engine trả theo mã lỗi).
4. Gửi `POST /api/chi-tay/do-tay` → engine trả số đo, nhãn, câu sách theo số đo, **toạ độ tám cung + Minh Đường trên ảnh của
   người dùng**.
5. Web vẽ ảnh của họ + chấm 21 điểm mốc (mờ) + chín vòng cung có tên; bấm một cung → thẻ: cung nói về gì (sách), và 3–4 lựa
   chọn tự quan sát ("gò nổi đầy", "trũng / phẳng", "có vân cắt ngang, vết", "bình thường").
6. Nút **Xem sách xưa nói gì** gửi `POST /api/chi-tay/doc` gồm vân đã chọn (thư viện 67 hình) + lựa chọn từng cung + ngày sinh
   hồ sơ (để biết đủ 18 tuổi) → lời sách khuôn SX-C, như hiện tại.
7. Không lưu ảnh; nhớ trên máy CHỈ lựa chọn (mã) — không lưu toạ độ.

## 3. Hợp đồng API

### `POST /v1/chi-tay/do-tay`

```json
{ "dong_y": true, "tay": "trai" | "phai", "ty_le": 0.75,
  "diem": [[x, y], ... 21 cặp, thứ tự MediaPipe Hand: 0 cổ tay, 1–4 ngón cái, 5–8 trỏ, 9–12 giữa, 13–16 áp út, 17–20 út],
  "ngay_sinh": "1990-05-01" }
```

- `x, y` chuẩn hoá 0..1 theo khung ảnh; `ty_le` = rộng / cao ảnh (để đo bằng đơn vị thật). `dong_y` khác `true` → 422.
- Trả:

```json
{ "hop_le": true, "loi": null,
  "so_do": { "dai_long": 1.0, "rong_long": 0.86, "ngon": {"cai": 0.55, "tro": 0.72, "giua": 0.83, "ap_ut": 0.76, "ut": 0.6},
             "tro_ap_ut": 0.95 },
  "nhan": [ { "ma": "ngon_dai", "ten": "Ngón tay dài so với lòng bàn tay", "vua": false } ],
  "sach_ghi": [ { "ma": "...", "han": "...", "nhom": "A", "loi": "Sách xưa ghi «…» — …", "viec": "..." } ],
  "cung": [ { "ma": "ly", "han": "離", "ten": "Gò dưới ngón giữa (cung Ly)", "vt": [0.52, 0.41], "y": "...",
              "lua_chon": [ {"ma": "day", "ten": "Gò nổi đầy"}, ... ] } ],
  "bo_nhom_c": 0, "cau_ket": "..." }
```

- `hop_le: false` + `loi` (mã: `khong_du_diem`, `mu_ban_tay`, `tay_nam`, `nghieng_qua`) + `loi_nhac` (lời tiếng Việt nhắc chụp lại).
- `nhan[]` có thêm `truc`, `y`; `cung[]` có thêm `am` và `vai` (câu sách nói cung ấy là gì, «根基所屬»).
- Toạ độ phải lấy trên ảnh KHÔNG lật gương (camera sau hoặc ảnh tải lên); ảnh camera trước bị lật đọc thành tay kia → engine
  báo `mu_ban_tay` và lời nhắc gợi ý chọn đúng tay.
- Số đo: độ dài theo đơn vị "dài lòng bàn tay" (cổ tay → gốc ngón giữa = 1). Không đo độ dày, màu, đường chỉ.
- `cung[].vt` là toạ độ 0..1 TRÊN ẢNH người dùng, dựng từ khung bàn tay (cổ tay, gốc 5 ngón) — mỗi cung là một tổ hợp cố định
  của điểm mốc (bảng trong KB), không phụ thuộc tay trái / phải (bên ngón cái / bên ngón út).

### `POST /v1/chi-tay/doc` (mở rộng)

Thêm `cung: { "<ma cung>": "<ma lựa chọn>" }` (tuỳ chọn); `van` thành tuỳ chọn nhưng phải có ít nhất một trong `van`, `cung`.
Trả thêm `muc_cung` (riêng với `muc` của vân): câu sách theo cung + lựa chọn, lấy từ «根基所屬» (bài thơ từng cung trên BÀN
TAY, có cả vế gò đầy và vế trũng / vân phá) và «論手» cho Minh Đường, chung khuôn SX-C. Không dùng câu «玉掌記» cho cung: bản
Cổ Kim Đồ Thư chú nhỏ đặt tám cung trong câu ấy lên MẶT (乾〔右頤下〕…), trình bày như câu về bàn tay là không trung thực.

## 4. Câu sách theo số đo (đo được thật)

Từ «論手», «相指掌», «許負相手篇» (kho nguồn `than_tuong_toan_bien`): ngón dài thanh (指纖長者性慈… 聰俊), bàn tay dài
(掌長), «掌為虎指為龍只可龍吞虎不可虎吞龍» (ngón dài hơn lòng bàn tay là thuận), «二指長者平生近貴» (ngón trỏ dài),
«四指長者… 性不耐煩» (ngón áp út dài → nhóm B), «掌長指短…» (nhóm B/C). Ngưỡng là nhân trắc phổ biến, ghi
`can_doi_chieu`, có dải "vừa" (không gợi ý). Câu nặng nói giảm theo SX-C; chưa rõ tuổi / dưới 18 → không nhóm C.

## 5. Đã làm (15/11/2026)

- Engine `calc/chi_tay_do.py` (21 điểm → số đo, kiểm ảnh, chiếu chín cung), KB `do_tay` (ngưỡng `can_doi_chieu`, chưa hiệu
  chỉnh trên ảnh thật), `sach_do_tay` (8 câu «論手» / «相指掌»), `cung_tay` (chín cung × 4 lựa chọn).
- Web `ChupBanTay` (MediaPipe Hand Landmarker trên máy, đồng ý `ct1`, rút ở "Dữ liệu của tôi"), chính sách riêng tư `#anh-mat`.
- Chưa: thử trên điện thoại thật (CI không có camera; e2e dùng điểm giả), hiệu chỉnh ngưỡng bằng ảnh thật có đồng ý.

## 6. Ranh giới

- Chỉ tay của chính mình; không nhận dạng danh tính; không lưu ảnh / toạ độ; không điểm số; không "đọc đường đời / tuổi thọ".
- Thiếu mô hình / thiết bị yếu → vẫn dùng được phần tự chọn vân + chạm cung trên đồ hình sách (như hiện tại).
- Chính sách riêng tư mục ảnh (`#anh-mat`) thêm đoạn ảnh bàn tay.

## 7. CT-CV2 — audit + viết lại bộ dò ba đường chỉ (05/12/2026)

**Lỗi của bản CV-1** (`web/lib/duong-chi-tay-cv.ts` cũ) — tái hiện đúng hình trên site bằng chính ảnh chủ dự án gửi:

| # | Lỗi | Hậu quả thấy được |
|---|---|---|
| 1 | Đo trên khung ảnh gốc, bán kính lọc 3–9 px cố định | Ảnh xa / gần cho kết quả khác; lọc bắt vân da thay vì nếp chỉ |
| 2 | Dải tìm dịch theo MỘT vectơ cố định (cổ tay → gốc ngón giữa) cho cả ba đường | Đường Sinh thành nét thẳng đứng giữa lòng tay, không uốn quanh gò ngón cái |
| 3 | Dải đường Tâm (0,18–0,42 chiều dài lòng tay) và đường Trí chồng lên nhau, không ràng buộc trên / dưới | Hai đường bắt cùng một nếp hoặc đổi chỗ cho nhau |
| 4 | Điểm nếp = "tối hơn xung quanh" + max đạo hàm 4 hướng, không xét HƯỚNG nếp | Nếp cắt ngang, bóng, mép tay đều được tính |
| 5 | Quy hoạch động 14 bước × 11 mẫu, nhảy ±2 ô, đầu–cuối ép cố định | Nét gợn sóng răng cưa; đường ngắn vẫn bị kéo hết dải |
| 6 | Mặt nạ lòng tay = đa giác 7 điểm mốc (cắt mất mép ngón út, nơi đường Tâm bắt đầu) | Đầu đường Tâm / cuối đường Trí bị cụt |
| 7 | Luôn trả nét kể cả khi ảnh mờ / không có nếp (độ rõ 0,57 trên lòng tay trơn) | "Độ chính xác giả" — đúng điều CT-2 đã cảnh báo |

**Bản mới** (chi tiết trong đầu tệp): khung chuẩn lòng bàn tay từ điểm mốc (bất biến xoay / co giãn / soi gương) →
mặt nạ da theo màu → san phẳng ánh sáng → Hessian nhiều thang (độ mạnh + hướng nếp) → tích phân dọc hướng nếp (giữ rãnh dài,
hạ vân da) → mỗi đường một đường mẫu giải phẫu + quy hoạch động trên dải pháp tuyến có thưởng cos² hướng, đầu–cuối tự do,
cắt đầu yếu → thứ tự Sinh → Trí → Tâm (xoá đường đã chọn, Tâm luôn trên Trí) → không đủ chắc thì không vẽ. Vẫn là JS thuần
trên máy người dùng (~100–250 ms trên máy tính), **không thêm dependency, không mô hình mới, ảnh không rời máy**; khuôn số
gửi engine không đổi (engine không sửa). Giao diện: đường mờ không vẽ và được nêu tên để tự soi; không đường nào rõ → nhắc
chụp lại (hoặc "tay hơi nhỏ trong ảnh").

**QC trên ảnh thật** (2 ảnh lòng bàn tay chủ dự án gửi qua chat — KHÔNG đưa vào repo; ảnh 2 là ảnh chụp màn hình site đã xoá
lớp phủ cũ). Mắt người soi trên ảnh phóng to: bản mới bám đúng ba nếp (ảnh 1: cả ba; ảnh 2: Sinh + Trí đúng, đường Tâm đoạn mép
ngón út bị lớp phủ cũ che nên chỉ vẽ đoạn đầu). Kiểm bất biến: biến đổi ảnh → MediaPipe tìm lại điểm mốc → dò lại → đưa nét
về khung ảnh gốc, lệch trung bình (px, ảnh 960 px chiều ngang) so với nét trên ảnh gốc:

| Biến đổi (ảnh 1) | Bản cũ tâm / trí / sinh | Bản mới tâm / trí / sinh |
|---|---|---|
| xoay 25° | 149 / 93 / 37 | 1,6 / 1,3 / 3,0 |
| xoay −30° | 69 / 90 / 74 | 1,5 / 1,3 / 1,7 |
| soi gương (thành tay phải) | 76 / 90 / 25 | 1,5 / 1,1 / 5,1 |
| thu nhỏ 0,35 | 75 / 94 / 19 | 1,7 / 1,2 / 1,4 |
| tối 0,5 · sáng 1,35 | 73–68 / 83–88 / 23–15 | 1,2–2,0 / 1,3 / 6,0–6,2 |
| đèn vàng ấm | 74 / 85 / 57 | 2,2 / 1,4 / 1,7 |
| nhiễu σ 12 · JPEG q30 | 70 / 87–95 / 52–25 | 1,6–1,9 / 1,4–1,8 / 1,3–1,4 |
| mờ σ 3 · mờ σ 6 | 69 / 87 / 21 · không vẽ 2 đường | 2,3 / 1,7 / 7,5 · 4,3 / 8,2 / 16 |

(Bản cũ lệch 70–90 px ngay trên ảnh gốc so với nếp thật — các con số cột cũ chủ yếu đo độ sai, không phải độ dao động.)
Kiểm thử tự động `web/lib/duong-chi-tay-cv.test.mjs` dùng ảnh TỔNG HỢP (nếp biết trước toạ độ + vân da + đổ bóng): bản mới
qua 7/7 (lệch ≤ 5 px kể cả xoay ±35°, soi gương, thu nhỏ; nếp mờ 12 % giữa vân da dày; lòng tay không có nếp lớn → không vẽ);
bản cũ trượt 4/7 (lệch 55 px, vẽ bừa trên lòng tay trơn).

**Đối chiếu nét chủ dự án vẽ tay (05/12/2026, ảnh 1)**: ba nét đỏ máy chưa vẽ đều là nếp có thật (bản đồ nếp của máy có thấy,
độ mạnh 0,2–0,4 so với 0,55–1,2 của ba đường chính) nhưng KHÔNG thuộc ba đường chính: (1) nét dọc giữa lòng tay + (2) đoạn
dưới sát cổ tay = **đường Sự Nghiệp** đứt / so le → đã thêm dò đường này (thứ tư, `dinh_menh`; ảnh 1 hiện vẽ được nửa trên,
đoạn dưới quá mờ); (3) nét chéo lên phía ngón út = đường Thuỷ Tinh (Sức khoẻ) → không dò, TK-2 đã bỏ đường sức khoẻ. Thử thêm
4 ảnh tay khác chủ dự án gửi (2 ảnh chụp thật, 2 ảnh mẫu trên mạng): bản mới đúng dáng ở 3/4 ảnh; ảnh tay phải độ phân giải
cao nền gỗ còn lẫn đường Sinh với một nếp dọc, ảnh mẫu tay nghiêng thiếu đường Tâm → đúng là chỗ cần mô hình học máy.

**Giới hạn còn lại**: ngưỡng hiệu chỉnh trên 2 bàn tay thật + ảnh tổng hợp — cần thêm ảnh (nhiều màu da, ánh đèn, tay
nhiều nếp) và số "Khớp / Chưa khớp" thật (`chart_interacted{kind=duong_cv_phan_hoi}`) để chỉnh; vân da rất sâu (≥ 25 %)
có thể bị xâu thành đường giả; đường kép / đứt / "đường chỉ ngang" (Tâm + Trí nhập một) máy chỉ gán cho một đường, đường kia
để trống. Mô hình phân đoạn học sâu (U-Net…) chính xác hơn nhưng cần bộ ảnh có nhãn + giấy phép + thêm dung lượng tải —
chưa làm, chờ chủ dự án quyết.

## 8. CT-CV3 — đường phụ trên ảnh + đọc theo sách (05/12/2026)

Chủ dự án yêu cầu: ngoài ba đường chính phải nhận diện và vẽ cả đường phụ (Sự Nghiệp, Thái Dương, Thuỷ Tinh, vòng cổ tay…),
tự bổ sung đường còn thiếu, rà từ DB → engine → KB → giao diện.

**Rà soát**
- DB: không có bảng nào giữ đường chỉ (ảnh không rời máy, tín hiệu chỉ qua một lượt tính) — không cần migration.
- Engine: `chi_tay_do._lam_sach_duong_chi` chỉ nhận 4 khoá → nay `DUONG_CV` 10 khoá (khoá lạ vẫn bỏ). Lời kinh điển
  `chitay_phuong_tay_kinh_dien.json` chỉ có 4 đường → thêm 6 đường phụ; đường phụ mới chỉ hiện khi máy thấy rõ.
- KB tự soi phương Tây `chi_tay_tay_kb.json`: có Thái Dương, vạch tình cảm, vòng Kim Tinh; **thiếu** Thuỷ Tinh (bị loại ở
  TK-2), vòng cổ tay, Hoả Tinh, Trực giác, vòng Solomon, một đường ngang → đã thêm, câu trích nguyên văn Benham 1900 / Cheiro 1894.
- Giao diện: lớp phủ chỉ vẽ 4 đường, chú giải cố định → nay vẽ / chú giải đúng đường máy đang thấy.

**Đường máy dò thêm** (cùng phương pháp mục 7, mỗi đường một dải theo giải phẫu, dò SAU bốn đường trên):

| Đường | Dải tìm | Ràng buộc |
|---|---|---|
| Thái Dương (Apollo) | dọc dưới ngón áp út | phía ngón út so với trục ngón giữa; ≤ 2 đoạn |
| Thuỷ Tinh (Mercury) | chéo từ cổ tay phía ngón út lên gò ngón út | nửa lòng bàn tay phía ngón út; ≤ 2 đoạn |
| Hoả Tinh (Mars) | song song phía trong đường Sinh (về phía gốc ngón cái) | chỉ khi đường Sinh đủ chắc |
| Vòng Kim Tinh | cung giữa hai khe ngón, võng xuống | luôn trên đường Tâm |
| Vạch tình cảm | vạch ngắn ở mép ngón út | trên đường Tâm, sát mép; ≤ 3 vạch |
| Vòng cổ tay | ngang qua cổ tay quanh điểm 0 | chỉ dưới cổ tay; gần như thẳng (vạch cong là bóng gân); ≤ 3 vạch |
| Một đường ngang | (không vẽ riêng) | không thấy đường Tâm + đường Trí cao và dài → gợi ý tự soi |

Lấy thêm dải cổ tay dưới điểm 0 (L + 0,42 W) nhưng dải này KHÔNG vào chuẩn hoá nếp của lòng bàn tay → ba đường chính trên
6 ảnh thật lệch ≤ 0,008 khung so với bản CT-CV2.

**QC**: 12/12 ca ảnh tổng hợp (thêm: đủ đường phụ đúng chỗ ≤ 5 px; soi gương + xoay; ba lá chỉ có đường chính + vân da dày
không bịa đường phụ; một đường ngang). Ảnh thật: ảnh 1 vẽ đúng vạch cổ tay trên cùng (vạch cong theo gân bị loại); ảnh tay
nghiêng (ảnh 4) vẽ thêm Thuỷ Tinh / Hoả Tinh chưa chắc — người dùng bấm "Chưa khớp" để ẩn. Ngưỡng đường phụ chưa hiệu chỉnh
trên nhiều ảnh thật → bước sau là mô hình học máy.

**Đọc theo sách** — quyết định của chủ dự án (thay phần loại đường sức khoẻ của TK-2): đường Thuỷ Tinh và vòng cổ tay được
đọc, nhưng phần sức khoẻ chỉ là lời nhắc giữ sức + "lời sách không thay lời bác sĩ" (SK-1); phần sách gọi tên từng chứng và mốc
thời gian vẫn không đọc. Không đưa: vạch cổ tay vồng lên (sách dùng đoán sinh nở), số vạch = số năm sống (Benham tự bác),
vòng Thổ Tinh và Via Lasciva (chỉ phán xấu), vạch con cái, vạch du lịch.

**Thoả thuận** đổi bản `ct3` (bản `ct2` ghi "ba đường chỉ"): vẫn chỉ con số (độ rõ, độ dài, độ cong) mỗi đường, đường phụ chỉ
gửi khi máy thấy rõ. Chính sách riêng tư hiệu lực 05/12/2026.

## 9. ANH-THAT — chạy ảnh bàn tay thật qua trang (24/12/2026)

Em chạy một cặp ảnh hai bàn tay thật (được người trong ảnh gửi để thử) qua đúng luồng trên trang. **Ảnh và số đo của
người thật không ghi vào repo** — test dùng số dựng rơi đúng tình huống đã gặp.

Lỗi tìm ra và đã sửa:

1. **Hai thước đo cho cùng một con số.** Nhãn phương Đông dùng ngưỡng KB (`ngon_ngan` 0,91), còn nhóm bốn dáng tay
   (`tuong_fuzzy.cau_noi_chi_tay`) dùng mốc riêng 0,82 → một bàn tay có ngón giữa nằm giữa hai mốc vừa mang nhãn
   "ngón ngắn" vừa bị xếp "Bàn tay Thuỷ · ngón dài". Nay nhóm đọc cùng ngưỡng KB `chi_tay_kb.do_tay.nguong`.
2. **Lời về con người rút từ sai số góc chụp.** Hai tay của cùng một người đo lệch nhau vài phần trăm → ra hai nhóm →
   trang viết "bạn đã chủ động rèn luyện…". Xương hai bàn tay một người gần bằng nhau; lời mới nói rõ chênh này nhiều
   khả năng do góc chụp, mời chụp lại cùng tư thế.
3. **Chụp xa thì không tìm ra tay.** Giả lập bàn tay chiếm khoảng một phần ba khung ảnh 12 MP: bản cũ báo "chưa thấy
   bàn tay". `lib/tu-zoom.ts`: lượt 1 tìm trên cả khung → cắt sát bàn tay TỪ ẢNH GỐC → tìm lại; lượt 1 không thấy thì
   thử 5 vùng 60 % rồi 9 vùng 40 %. Sau sửa: tìm ra, số đo lệch ảnh chụp gần khoảng 0,01. Không dùng mô hình "tái tạo
   độ nét" (vẽ thêm nếp không có thật).

Còn mở: ngưỡng `ngon_ngan` 0,91 đặt theo mẫu tay tổng hợp (tâm 0,99); ảnh thật cho số thấp hơn mốc ấy, nên nhãn
"ngón ngắn" có thể đang gắn cho phần lớn bàn tay thật. Một người chưa đủ để dời ngưỡng — cần ảnh của nhiều người.

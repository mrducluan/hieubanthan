# ANH-1 — Tải ảnh chân dung để đọc tướng (có thoả thuận riêng)

**Ngày:** 2026-11-06 · Chủ dự án giao: "đầu trang Nhân tướng cần tính năng tải ảnh chân dung, góc mặt nếu cần, để hệ thống nhận dạng khuôn mặt và xem tướng — với điều kiện người dùng đồng ý thoả thuận với hieuban, để không dính dữ liệu cá nhân; nghiên cứu và cập nhật".

Khâu của vòng tăng trưởng: **THU HÚT** (lối vào nhanh nhất của trang Nhân tướng: ảnh → bài đọc trong một phút) + **QUAY LẠI** (ít rào cản hơn 31 câu). Đo: `chart_interacted{mo_dun=nhantuong, kind=doc_anh, so_anh, so_goi_y}` → `doc_anh_xac_nhan{so_goi_y}` → `bai_doc`; `consent_given/withdrawn{phien_ban=am1}`.

## 1. Pháp lý trước đã

Ảnh gương mặt dùng để nhận diện nét mặt = **dữ liệu sinh trắc** = dữ liệu cá nhân **nhạy cảm** (Luật BVDLCN 91/2025/QH15 + NĐ 356/2025). Không có cách "không dính" khi đã xử lý ảnh mặt; chỉ có cách xử lý **đúng luật và tối thiểu**:

| Yêu cầu | Cách làm trong ANH-1 |
|---|---|
| Đồng ý riêng, rõ ràng, theo mục đích, không tích sẵn, rút được | Thoả thuận riêng `am1` ngay cạnh ô tải ảnh (`lib/dong-y-anh-mat.ts`), ghi ngày đồng ý **trên máy người dùng**, rút ở chỗ tải ảnh hoặc "Dữ liệu của tôi"; đổi nội dung xử lý → đổi `PHIEN_BAN_DONG_Y_ANH` → hỏi lại |
| Máy chủ không xử lý khi chưa có đồng ý | `POST /v1/nhan-tuong/doc-anh` bắt buộc `dong_y: true` (422 nếu thiếu); web cũng từ chối |
| Tối thiểu hoá | Ảnh thu nhỏ ≤ 1280 px + bỏ EXIF **trên trình duyệt**; ≤ 3 ảnh; không lưu đĩa, không log, không Sentry, không trả tên mô hình |
| Không nhận dạng danh tính | Lời nhắc cấm "nhận ra người đó là ai"; đầu ra chỉ là mã lựa chọn của bộ câu khảo sát + cờ kiểm ảnh |
| Người dùng kiểm soát | Mọi nhãn `can_xac_nhan` — người dùng tích từng nét mới vào khảo sát |
| Minh bạch bên thứ ba / chuyển ra nước ngoài | Chính sách riêng tư `#anh-mat` nêu nhóm nhà cung cấp AI thị giác, máy chủ ngoài VN; hồ sơ đánh giá tác động `docs/ho-so-dlcn/` cần thêm mục sinh trắc (việc của chủ dự án) |
| Công tắc vận hành | Engine mặc định **TẮT** (`NHAN_TUONG_DOC_ANH=1` mới bật) — bật sau khi có ý kiến luật sư (VIEC-CUA-ANH 4z / 4aa) |

Trẻ em: thoả thuận ghi rõ người gửi đủ 18 tuổi; không có cách kiểm tuổi kỹ thuật — ghi nhận là giới hạn.

## 2. Ba phương án kỹ thuật

| | A. Nhận diện + đo điểm mốc **trên máy** (MediaPipe Face Landmarker WASM) | B. Mô hình thị giác ở máy chủ gắn nhãn (lớp `doc_anh_mat` đã có) | C. Lai: kiểm ảnh trên máy + B + người dùng xác nhận (**chọn**) |
|---|---|---|---|
| Cách làm | 468 điểm mốc tính trong trình duyệt → gửi **toạ độ chuẩn hoá** (không ảnh) → CALC engine tính tỉ lệ tam đình, ngũ quan, góc mày… → điền khảo sát | Ảnh (đã thu nhỏ) → OpenRouter mô hình thị giác → JSON mã lựa chọn + độ tin → hậu xử lý tất định | Trình duyệt đếm gương mặt (`FaceDetector` khi có), bỏ EXIF, 3 góc chụp có hướng dẫn; máy chủ kiểm "đúng một mặt / nhìn thẳng / đủ sáng" rồi gắn nhãn; người dùng tích xác nhận |
| Riêng tư | Ảnh không rời máy — nhưng **bộ điểm mốc gương mặt vẫn là mẫu sinh trắc** (luật không coi nhẹ hơn ảnh); vẫn cần thoả thuận | Ảnh đi ra bên thứ ba một lượt — rủi ro cao nhất, cần thoả thuận + hợp đồng xử lý | Như B về pháp lý; bớt lượt gửi ảnh hỏng (không mặt / nhiều người) nhờ kiểm trên máy |
| Đúng về tướng | Chỉ đo được **hình** (tỉ lệ, góc); không đọc được sắc, thần, nếp, nốt ruồi | Đọc được cả sắc / nếp / thần ở mức "nhìn thấy"; không đo chính xác tỉ lệ | B + ô "Đo ba đình trên ảnh" 4 điểm (đã có) cho phần tỉ lệ |
| Chi phí / phụ thuộc | Dependency mới `@mediapipe/tasks-vision` + WASM (`'wasm-unsafe-eval'` trong CSP-2) + mô hình ~3 MB từ CDN (`connect-src` mở thêm miền) — **cần chủ dự án duyệt dependency**; chạy chậm trên điện thoại yếu | Không dependency; mỗi lượt tốn hạn mức RL-1 (~0,001–0,003 USD/lượt) | Như B; `FaceDetector` là API có sẵn của trình duyệt (Chrome Android, Safari mới), không có thì bỏ qua |
| Kết | **Chưa làm** — làm GĐ2 nếu chủ dự án duyệt dependency; khi đó CALC `tam_dinh_tu_diem` mở rộng nhận 468 điểm | Nền của C | **Làm** |

Không làm: nhận dạng danh tính / so khớp khuôn mặt (khác mục đích, rủi ro pháp lý khác hẳn), lưu ảnh để "cải thiện mô hình", mô hình tự chấm điểm đẹp xấu.

## 3. Cái đã làm (C)

- **Engine** `narrative/doc_anh_mat.py`: ≤ 3 ảnh có `goc` (chính diện bắt buộc · nghiêng trái · nghiêng phải; lời nhắc nói góc nào đọc nét nào), mô hình trả thêm `kiem_tra {thay_mat, so_nguoi, nhin_thang, du_sang}` → `_kiem_tra()` ép về cờ tất định; không thấy đúng một mặt → `tra_loi = []` + lời cố định của hệ thống (không lấy chữ mô hình); nghiêng / tối → chỉ cảnh báo. API `DocAnhMatInput` bắt buộc `dong_y: true`, mỗi góc một ảnh, trần thân 5 MB. `KHONG_TU_ANH` giữ nguyên (giọng, dáng, sờ xương không đọc từ ảnh).
- **Web** `components/nhan-tuong/AnhChanDung.tsx` đặt ngay dưới đầu trang `/nhan-tuong` (ẩn khi đã có bài đọc): ba ô góc chụp (`capture="user"` cho chính diện), xem trước `blob:` trên máy, `FaceDetector` đếm mặt khi trình duyệt có, khối thoả thuận (ô không tích sẵn; đã đồng ý thì hiện ngày + "Rút thoả thuận"), nút "Đọc ảnh và gợi ý" chỉ bật khi đủ ảnh chính diện + thoả thuận + engine đã bật; kết quả = danh sách nét có tích (mặc định tích, bỏ được) → "Dùng N nét" → điền `hbt.nhan_tuong.v1` → "Xem bài đọc ngay". Engine tắt → khối báo "đang chờ bật" + lối tự soi gương. Khối `DocAnhMat` cũ trong khảo sát bỏ.
- Thoả thuận `lib/dong-y-anh-mat.ts` (bản `am1`), xoá theo `xoaHoSo()`; "Dữ liệu của tôi" có dòng rút; Chính sách riêng tư `#anh-mat` viết lại (3 góc, thoả thuận riêng, máy chủ từ chối lượt thiếu).
- Kiểm: engine `test_anh1_nhieu_goc_va_kiem_tra_mat` + API 422/200; e2e `anh-chan-dung.spec.ts` (engine tắt thật → chờ bật; bật giả lập bằng route mock: không tích sẵn, chưa đồng ý không gửi, thân gửi có `dong_y` + góc + jpeg đã thu nhỏ, lọc mã lạ, xác nhận → khảo sát, nhớ thoả thuận, rút); QC ảnh 1280 / 390.

## 4. Việc của chủ dự án

Mục 4aa `docs/VIEC-CUA-ANH.md`: bật `NHAN_TUONG_DOC_ANH=1` trên Render **sau** khi có ý kiến luật sư về dữ liệu sinh trắc (hợp đồng xử lý với nhà cung cấp AI, hồ sơ đánh giá tác động, chuyển dữ liệu ra nước ngoài); duyệt (hoặc không) dependency MediaPipe cho phương án A ở GĐ2.

## 5. ANH-2 — hệ thống tự đo, không dùng AI (2026-11-06, cách chính)

Chủ dự án hỏi: "nếu không cần công cụ AI có được không — người dùng tự tải ảnh lên, hệ thống hieuban tự luận giải". **Được**, với
một giới hạn nói thẳng: nhận ra *vị trí* mắt, mũi, miệng một cách tự động bắt buộc phải có một mô hình học máy (ở máy chủ hoặc
trên máy người dùng). Không dùng mô hình nào thì người dùng phải tự chấm điểm mốc — và đó là cách ANH-2 chọn.

| | Tự chấm điểm + hệ thống đo (**chọn**) | Mô hình điểm mốc chạy trên máy (MediaPipe) | Thị giác máy tính cổ điển ở máy chủ (OpenCV/dlib) |
|---|---|---|---|
| Có "AI" không | Không | Có (mô hình học máy, chạy trong trình duyệt) | Có (Haar/HOG + mô hình 68 điểm) |
| Ảnh đi đâu | Không rời máy; chỉ gửi toạ độ 20 điểm + tỉ lệ khung | Không rời máy | Lên máy chủ hieuban |
| Phụ thuộc | Không | `@mediapipe/tasks-vision` + WASM + mở CSP | `opencv`, `dlib`; mô hình 68 điểm iBUG **chỉ cho phi thương mại** |
| Độ đúng | Tuỳ người chấm (kéo chỉnh, nhích bằng phím); tỉ lệ có biên an toàn | Cao, tự động | Trung bình, kém với ảnh nghiêng / tối |
| Kết | **Làm** | Để sau nếu cần tự động hoá (dùng chung CALC ANH-2: chỉ thay bước chấm) | Không làm (giấy phép + đưa ảnh lên máy chủ) |

**Cách chạy**: ảnh hiện bằng `blob:` trên máy → người dùng chấm 20 điểm bắt buộc (đường viền mặt 8 · mắt mày 6 · mũi miệng 6)
+ 2 điểm tai tuỳ chọn theo hướng dẫn (hình mặt mẫu sáng đúng điểm đang chấm; chạm để đặt, kéo để chỉnh, mũi tên để nhích) →
thoả thuận **`dm1`** (riêng với thoả thuận gửi ảnh cho AI `am1`: khác người nhận) → `POST /v1/nhan-tuong/do-mat` {diem, ti_le, dong_y}.
CALC `calc/nhan_tuong_do.py` (test viết trước, 28 ca): đổi về cùng đơn vị theo tỉ lệ khung → xoay theo đường hai đuôi mắt →
kiểm thứ tự điểm (báo đúng điểm sai bằng tiếng Việt) → tỉ lệ "tam đình ngũ nhãn" (ba đình, cao/ngang gò má, trán/gò má,
hàm/gò má, mắt/ngang mặt, Ấn Đường/khoé mắt, cánh mũi/khoé mắt, miệng/cánh mũi, độ nghiêng đuôi mắt, khoé miệng, nhân trung,
lệch mũi, tai so với mày và chân mũi) → gợi ý cho 11 câu khảo sát theo ngưỡng KB `nhan_tuong_kb.do_anh` (ngưỡng biên tập,
`can_doi_chieu`). Mặt quay ngang → bỏ các phép đo hai bên + cảnh báo; đầu nghiêng → xoay lại + cảnh báo. Gợi ý → người dùng
tích xác nhận → điền khảo sát → bài đọc của RULES có sẵn. **Không đo**: sắc da, nếp nhăn, độ dày thịt, ánh mắt, giọng, dáng
(ảnh không đủ tin) — để Khảo sát hoặc tuỳ chọn máy AI (ANH-1, vẫn tắt mặc định, gập dưới phép đo).

Kiểm: engine `tests/test_nhan_tuong_do.py` (mặt mẫu dựng tay, từng ngưỡng, bất biến khi xoay 10° và khung 3:4, mặt quay ngang,
sai thứ tự, thiếu điểm, API 200/422); e2e `anh-chan-dung.spec.ts` chấm 20 điểm bằng chuột với **engine thật** → "mặt dài, trán
dài" → xác nhận → khảo sát → bài đọc; sai thứ tự → lời engine → kéo sửa; thân gửi không có ảnh; hai thoả thuận tách riêng.

## 6. ANH-3 — máy TỰ TÌM điểm mốc trên ảnh (2026-11-06, chủ dự án duyệt dependency)

Chủ dự án thử ANH-2 trên điện thoại: chấm 20 điểm bằng tay chậm, dễ lệch (điểm tai chấm vào mặt). Tìm vị trí mắt, mũi, miệng
tự động bắt buộc phải có mô hình nhận dạng điểm mốc — không viết tay được. So sánh:

| Phương án | Ảnh rời máy? | Chính xác | Chi phí |
|---|---|---|---|
| **A. Bộ tìm điểm mốc chạy trong trình duyệt (chọn)** — `@mediapipe/tasks-vision` (Apache-2.0), lưới 478 điểm | Không | Tốt với ảnh chính diện (≈ 0,1–0,5 giây/ảnh) | Dependency mới + ~7 MB nén tải lần đầu (cache 1 năm), CSP `'wasm-unsafe-eval'` |
| B. Chấm 4 điểm + dò cạnh / vùng tối bằng tay viết | Không | Kém (ánh sáng, kính, râu) | Không dependency |
| C. Mô hình ở máy chủ (OpenCV / dlib) | Có — ảnh sinh trắc lên máy chủ | Tốt | Mô hình 68 điểm phổ biến không cho dùng thương mại; trái "không lưu ảnh" về tinh thần |

Cách làm:
- `web/lib/diem-moc.ts` (hàm thuần): lưới → 19 điểm KB (viền mặt, mắt, mày, mũi, miệng; "mép trán ngang đuôi mày" = chỗ viền
  mặt cắt độ cao đuôi mày, sau khi xoay theo đường hai đuôi mắt); trái / phải gán theo vị trí trên ảnh (ảnh lật gương vẫn đúng).
  **Chân tóc** lưới không có → dò theo màu (lấy màu da trán, đi từ đỉnh trán của lưới lên theo trục mặt, dải đầu tiên hết giống
  da là chân tóc); không chắc (ảnh cắt sát trán, tóc mái phủ) → để người dùng chấm. **Tai** không có trong lưới → người dùng chấm
  nếu muốn (không bắt buộc).
- `web/lib/diem-moc-tu-dong.ts`: nạp bộ đo khi người dùng chọn ảnh (import động), vẽ ảnh vào canvas ≤ 1280 px (đúng chiều EXIF),
  0 mặt / > 1 mặt → báo, người dùng chấm tay. Chạy CPU (WebGL trên điện thoại cũ hay lỗi).
- `DoMatTrenAnh`: chọn ảnh → "Đang tìm điểm mốc trên máy bạn…" → đặt sẵn chấm (chân tóc viền nét đứt = cần kiểm) → người dùng
  kéo chấm lệch → đồng ý `dm1` → engine đo như ANH-2 (không đổi API). Nút "Tự tìm lại", "Chấm tay từ đầu".
- Tự phục vụ: `scripts/chep-mediapipe.mjs` (predev / prebuild) chép wasm từ node_modules + mô hình `web/mo-hinh/` (kiểm SHA-256,
  `lib/bo-do-mat.json`) vào `public/mediapipe/<phiên bản>/` (không vào git); proxy bỏ qua `/mediapipe/`; cache 1 năm.
- **Số liệu hiệu năng của thư viện**: bản 1.2.2 tự gửi số liệu sử dụng về máy chủ của nhà phát triển (`odml.pa.googleapis.com`).
  CSP `connect-src` không có tên miền đó → trình duyệt chặn; e2e kiểm không yêu cầu nào ra ngoài trong lúc đo. Thêm tên miền
  Google vào `CSP_THEM_MIEN` thì phải xem lại điểm này.
- Ngưỡng: "trên rộng dưới nhọn" 0,18 → **0,26** (đo theo viền mặt, trán ≈ 0,95–1,0 gò má, hàm ≈ 0,75–0,80 → mặt trung bình đã
  lệch ~0,19). Mọi ngưỡng `do_anh.nguong` vẫn chờ chuyên gia duyệt; nên chụp **mặt tự nhiên, không cười** (cười làm miệng
  "rộng khoé lên", mắt "nhỏ").

Kiểm: e2e `anh-tu-dong.spec.ts` (hàm thuần trên lưới / ảnh dựng tay; bộ đo thật trong Chromium trên ảnh chân dung mẫu công khai
của MediaPipe — tải lúc chạy, không vào git — tự đặt 20 điểm → engine đo; không có yêu cầu ra ngoài), engine test ngưỡng mới.

## 7. ANH-4 — ảnh nghiêng trái / phải cho phép đo (2026-11-06, chủ dự án duyệt)

Ảnh thẳng không thấy độ "nổi" của mặt. Một ảnh chụp ngang mặt (≈ 90°) cho đo thêm 5 câu khảo sát trên **đường viền**:
`tran` (gồ lồi / lõm-dẹt), `son_can` (cao liền / thấp gãy), `song_mui` (gồ / thấp / thẳng cao), `cam` (nhọn lẹm), `tai`.
Lưới điểm mốc vẽ theo khuôn mặt chuẩn nên độ sâu ước từ ảnh thẳng chủ yếu là "đoán theo khuôn" — không dùng.

- **Tuỳ chọn**: ảnh chính diện vẫn là ảnh chính; ảnh nghiêng gập trong khối "Thêm ảnh nghiêng (không bắt buộc)", một bên là đủ.
- **Người dùng chấm 9 điểm** trên đường viền (chân tóc, giữa trán, chỗ nhô giữa hai mày, gốc mũi, giữa sống mũi, đầu mũi,
  chân mũi, điểm nhô của cằm, đáy cằm) + 2 điểm tai tuỳ chọn, theo hình mẫu nhìn nghiêng. Chưa tự tìm: bộ tìm điểm mốc chỉ
  chắc với ảnh chính diện, và em chưa có ảnh nghiêng thật để hiệu chỉnh — **cần vài ảnh nghiêng (có đồng ý) để làm bước tự tìm**.
- **CALC `do_nghieng`** (`engine/app/calc/nhan_tuong_do.py`): trục mặt = chân tóc → đáy cằm; hướng "ra trước" tự suy (mặt quay
  trái hay phải đều được); chỉ dùng **góc và tỉ lệ** → bất biến khi lật, ngửa / cúi, đổi khung. Số đo: độ cong trán (giữa trán
  nhô khỏi dây chân tóc – đầu mày), góc trán–mũi ở gốc mũi, độ gồ sống mũi, độ nhô đầu mũi, góc lồi mặt (Ấn Đường – chân mũi –
  cằm), vị trí tai theo trục mặt. Ngưỡng `do_anh.nguong_nghieng` theo số đo nhân trắc phổ biến (góc trán–mũi 115–135°, góc lồi
  8–16°…) — **chờ chuyên gia duyệt**. Kiểm thứ tự điểm, đầu mũi phải nhô xa nhất, tai phải ở sau gốc mũi → sai thì báo đúng điểm.
- **Ghép** (`do_mat(..., nghieng)`): câu ảnh thẳng đã gợi ý (tai) → giữ ảnh thẳng; câu chỉ ảnh nghiêng đo được: có hai ảnh thì
  hai ảnh phải cùng lựa chọn mới gợi ý (khác / một ảnh không thấy → bỏ, có cảnh báo). Mỗi gợi ý ghi `anh` (thang / nghieng_*).
- API: `POST /v1/nhan-tuong/do-mat` thêm `nghieng: [{goc, diem, ti_le}]` (≤ 2, mỗi bên một) — vẫn chỉ toạ độ, cùng thoả thuận `dm1`.
- Kiểm: `engine/tests/test_nhan_tuong_nghieng.py` (mẫu dựng tay, từng ngưỡng, lật / xoay ±12° / khung 3:4, sai thứ tự, ghép hai ảnh,
  API), e2e `anh-chan-dung.spec.ts` (chấm 9 điểm → gửi kèm → "trán gồ"; thiếu điểm thì không gửi).

## 8. ANH-THAT — chạy ảnh mặt thật qua trang (24/12/2026)

Em chạy một ảnh chính diện thật (được người trong ảnh gửi để thử) qua đúng luồng trên trang. **Ảnh, toạ độ điểm mốc và
số đo của người thật không ghi vào repo** — test dùng mặt mẫu tổng hợp.

- Máy tự đặt đủ 20 điểm, đo ra 20 nét, bài đọc đủ chương. Luồng chạy trọn.
- **Chân tóc dò thấp khi có tóc mái thưa rủ xuống trán.** Bản cũ gộp một dải ngang giữa trán và coi da trong bóng tóc
  là "hết da" → phần trán đo ngắn → ra hai nét "trán ngắn rõ" và "trán hẹp hoặc thấp". `lib/diem-moc.timChanToc` nay
  dò riêng 15 cột, mỗi cột có mốc "tóc thưa" và mốc "mảng tóc dày", da trong bóng vẫn tính là da, lấy trung vị → điểm
  chân tóc lên cao hơn, sát chân tóc thật hơn (soi bằng mắt vẫn còn thấp một chút). Ảnh chụp từ dưới lên cũng làm trán
  ngắn lại — máy không sửa được góc chụp.
- **Vì vậy nét suy từ chân tóc máy dò mang nhãn "nên kiểm".** Web gửi `chan_toc_may = 1` khi người dùng chưa kéo điểm 1;
  engine gắn `do_tin: thap`, `ly_do_tin: chan_toc` cho ba đình và trán thấp, kèm một lời nhắc kéo điểm lên đúng chỗ.
- Biểu đồ năm cột ngũ hình chỉ vẽ khi có từ 3 nét trong bảng (`ngu_hinh.ve_cot`).
- Tự phóng (`lib/tu-zoom.ts`): mặt chiếm khoảng một phần ba khung đo ra cùng ba đình với ảnh gốc (e2e `anh-tu-dong`,
  dùng ảnh mẫu công khai).

Chưa kiểm được bằng một ảnh: các nét ước lượng 3D và sắc ảnh (cằm, đầu mũi, sắc da, nếp trán) — có nét soi bằng mắt
thấy chưa khớp; đều đã mang nhãn ước lượng và người dùng sửa được. Dời ngưỡng cần ảnh của nhiều người.

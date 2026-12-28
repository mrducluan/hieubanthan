# CD-1 — Chân dung tổng hợp: Tử vi · Bát tự · Nhân tướng cùng nhìn một con người

> **2026-12-28 — CD-3 thay phần lớn thiết kế dưới đây: xem mục 7.** Mục 1–6 giữ làm lịch sử.

**Ngày:** 2026-11-06 · Chủ dự án giao: "sự liên kết dữ liệu tổng hợp giữa Tử vi, Bát tự, Nhân tướng để có đánh giá tổng quan về con người — suy nghĩ sâu, 3 phương án, chọn phương án tốt nhất và làm".

Khâu của vòng tăng trưởng: **QUAY LẠI** (một bài đọc ghép mọi thứ đã có của chính người dùng — lý do quay về sau khi đã xem từng môn) + **NẠP Sao** (chương sau mở bằng Sao, cùng luồng Luận giải toàn bộ) + **THU HÚT** (từ khoá "tử vi bát tự nhân tướng kết hợp", trang `/chan-dung`). Đo: `reading_started/completed{mo_dun=chan_dung}`, `paywall_viewed/unlock_succeeded{mo_dun=chan_dung}`, phiếu `ds.chan_dung.*` + phiếu về môn gốc, Search Console `/chan-dung`.

## 1. Những gì đã có trước (không làm lại)

| Lớp | Ở đâu | Giới hạn |
|---|---|---|
| Nhất quán năm Tử vi ↔ Bát tự | `luangiai/nhat_quan.py` (EN-2), dùng ở Thời gian tới | chỉ cấp **năm**, chỉ hai môn |
| Khung "Cần lưu ý ở từng mảng" | `luangiai/luu_y_mang.py` (MT-ĐS B6) | trong **từng** báo cáo, không so giữa môn |
| Tướng và lá số | chương 7 báo cáo Nhân tướng (NT-1) | chỉ ngũ hình × dụng thần Bát tự |
| Tổng hợp ba phái thần số | `luangiai/tong_hop.py` + đồ thị `thanso_do_thi.json` | thần số, không phải ba môn phương Đông |
| Thẻ "Bản đồ 5 mảng" | CTA-1 | nhãn rời, không ghép |

Thiếu: một chỗ đặt **ba môn phương Đông cạnh nhau theo mảng đời** và nói rõ cùng / khác.

## 2. Ba phương án tiếp cận

| | A. Đồng thuận theo mảng đời (chọn) | B. Đồ thị "nét người" liên môn | C. Trục ngũ hành làm xương sống |
|---|---|---|---|
| Cách làm | Ma trận **mảng đời × môn**: mức mỗi ô lấy đúng từ chương đã chấm của báo cáo môn đó; luật tất định "N cách cùng thấy / nhìn khác nhau"; mượn nguyên hộp từng môn | Bảng ánh xạ KB: sao Mệnh (sáng/hãm), thập thần trội, 123 đặc điểm tướng, số chủ đạo → ~30 "nét người" (quyết đoán, giữ của, hay lo…); đếm nét được ≥ 2 môn độc lập chỉ ra | Lấy ngũ hành làm ngôn ngữ chung: hành Bát tự cần bù (hai cách), ngũ hình gương mặt, hành cục Mệnh Tử vi, hành của năm → bảng sinh / khắc + dòng thời gian "năm hành X tới" |
| Ưu | Đúng kiến trúc 5 tầng (chỉ RULES đọc RULES, một bộ tính); không điểm số; mọi hộp có mã kiểm chứng sẵn → phiếu về đúng môn; KB mới nhỏ (~40 câu); người đọc hiểu ngay "ba cách cùng thấy tiền bạc cần lưu ý" | Chân dung ở cấp **tính cách**, giàu nhất; cùng tinh thần `tong_hop.so_noi_bat` của thần số | Có cơ sở cổ điển một phần (NT-1 đã làm tướng × dụng thần); KB chỉ 5 × 5 quan hệ |
| Nhược | Độ phân giải 3 mức; "con người" không có mức nên chỉ xếp cạnh nhau | Cần KB ánh xạ ~300 mục do ban biên tập viết — nhãn "nét" là diễn giải, dễ **tạo độ chính xác giả** (sao Mệnh → "quyết đoán" không có nguồn tất định); duyệt lâu; mã kiểm chứng mới toàn bộ | Chỉ phủ mặt "năng lượng", không phủ mảng đời; cục Mệnh Tử vi × dáng mặt **không có trong cổ thư** → tự bịa luật; thần số không có hành |
| Kết | **Làm** (cả bài), lấy phần đã có của C làm chương "Hành lá số cần và dáng mặt" | Để sau khi có ≥ 30 phiếu/hộp ở A (biết nét nào người dùng xác nhận) | Chỉ phần đã có nguồn (chương 7 NT-1), không mở rộng sang cục Tử vi |

Thần số **chưa** vào chân dung: dùng dương lịch, không chấm mức theo mảng đời; ghép sau khi Bản đồ con số có mức theo mảng (hiện chỉ có chương, không có mức).

## 3. Kiến trúc (giữ 5 tầng)

```
la_so (giờ + giới tính + nơi sinh)  ──► tuvi_doi_song.lap  ─┐
                                    ──► battu_doi_song.lap ─┤  chỉ ĐỌC mức chương + mượn hộp (giữ ma_mau gốc)
tra_loi khảo sát NT (tuỳ chọn)      ──► nhan_tuong.bao_cao ─┘
                                            ▼
          RULES luangiai/chan_dung_tong_hop.py  (ma trận 6 mảng × 3 môn · dong_thuan() · 9 chương khuôn doi_song_1 — Ý2 thêm chương `da_xac_nhan`)
                                            ▼
          POST /v1/chan-dung  →  web /api/chan-dung (luanGiaiCoSao, mô-đun chan_dung)  →  /chan-dung (MaTranBaCach + BaoCaoDoiSongView)
```

- `dong_thuan(mảng, {môn: mức})`: ≥ 2 môn có mức. Cùng mức → hộp mang mức, mã `ds.chan_dung.<mảng>.cung.<mức>.<số môn>`; khác → hộp `loi_khuyen` không mức, nêu mặt từng môn nhìn (KB `mon.*.mat`) + "hai trong ba cách thấy…" khi có đa số, việc nên làm theo mức dè dặt nhất, mã `ds.chan_dung.<mảng>.khac.<tbc theo thứ tự tuvi·battu·nhantuong, x = thiếu>`.
- Hộp mượn: ≤ 1–2 hộp / môn / mảng, mỗi mã chỉ dùng một lần trong bài, `nhan = "Theo Tử vi"`…, `phai` của môn → phiếu "Đúng với mình" ghi về môn gốc (0017, không migration).
- Tám chương: Ba cách nhìn một con người (ma trận + mảng cùng thấy — **miễn phí**) · Con người bạn (hộp nổi nhất từng cách) · Công việc & tiền · Tình cảm & gia đình · Sức khoẻ (SK-1, miễn trừ) · Hành lá số cần và dáng mặt (mượn chương 7 NT-1) · Năm nay (`nhat_quan.nam` + hộp năm từng cách) · Việc nên làm (từ hộp tổng hợp, mảng cùng nhắc chậm trước).
- Thiếu Nhân tướng → hai môn, cột trống + mời khảo sát; thiếu giờ sinh → trang mời lập lá số (không gọi engine).
- Không điểm số, không đổi mức môn nào, không phán môn nào đúng (test cấm cụm), KB `chan_dung_kb.json` nháp ban biên tập. Không migration, không dependency, không đổi phép tính → không tăng `ENGINE_VERSION`. **Deploy engine trước web.**

## 4. Kiểm

Engine `tests/test_chan_dung_tong_hop.py` 20 ca (luật đồng thuận thuần + tất định, khuôn, mức đọc đúng từ báo cáo môn, mã không lặp + giữ mã gốc, chương 1 tự đứng, hai môn khi thiếu tướng, cấm điểm số/từ doạ, HỌC hạ hộp, API 200/422); golden mã kiểm chứng +85 mã `chan_dung` (mã cũ giữ). Web: typecheck; e2e `chan-dung.spec.ts` (mời lập lá số → hai cách → ba cách, ma trận 6 dòng × 3 chip, hub/sitemap/llms); QC ảnh 1280/390.

## 5. Bước sau (chưa làm)

- Phương án B khi đủ phiếu; thần số vào ma trận khi Bản đồ con số có mức theo mảng.
- Menu Huyền học đang đủ 12 mục con — `/chan-dung` vào từ hub, /ban-than, sổ trang; thêm vào menu khi bỏ một mục khác (chủ dự án quyết).


## 6. Ý2 + Ý4 (2026-11-09, theo `docs/DANH-GIA-HYBRID-TWO-TIER.md` mục 8)

**Ý2 — chương "Điều bạn đã xác nhận" (`da_xac_nhan`, sau "Năm nay", trước "Việc nên làm"; mở bằng Sao như mọi chương sau chương 1).**
`chan_dung_tong_hop.lap(..., ca_nhan=…)` đã nhận phiếu "Đúng / Chưa đúng" của chính người xem (web đọc RLS, chỉ MÃ hộp `ds.*`,
≤ 500 mã). Chương dựng bằng `luangiai/giao_thoa.lap([], ca_nhan=phiếu)` (ba luật A/B/C trên mã): ≥ 2 phiếu Đúng → tóm tắt + hộp giao
thoa (giữ `ma_mau` `ds.giao_thoa.*`, phái `giao_thoa_1`, `nguon = giao_thoa` → phiếu về đúng hộp qua 0017, không migration); khách /
< 2 phiếu → chỉ lời mời bấm "Đúng với mình", không hộp. Mã trùng hộp đã dùng trong bài thì bỏ. Không chữ người dùng (test quét).
Golden mã kiểm chứng chỉ THÊM 3 mã `ds.giao_thoa.*` vào nhóm `chan_dung` (ca có phiếu cố định).

**Ý4 — thước "đồng thuận liên môn" cho người duyệt.** `scripts/dong_thuan_lien_mon.py` lập báo cáo Tử vi + Bát tự (đúng hàm sản
phẩm) cho 1.000 đầu vào lá mẫu, đọc mức 6 mảng của ma trận bằng cùng `_muc_mon`, ghi `kb/data/dong_thuan_thong_ke.json`
(engine chỉ đọc: `GET|POST /v1/quan-tri/dong-thuan`, khung "Đồng thuận liên môn" ở `/quan-tri/hoc`). Kết quả 2026-11-09 (n = 1.000,
ngày xem 6/11/2026):

| Mảng | Cùng mức | Kỳ vọng ngẫu nhiên | Kappa |
|---|---|---|---|
| Công việc | 37,2 % | 38,1 % | −0,01 |
| Tiền bạc | 39,1 % | 39,5 % | −0,01 |
| Tình cảm | 38,8 % | 36,1 % | 0,04 |
| Gia đình | 29,5 % | 29,6 % | 0,00 |
| Sức khoẻ | 36,8 % | 37,4 % | −0,01 |
| Năm nay | 33,0 % | 34,9 % | −0,03 |

→ **Trên lá số mẫu, mức Tử vi và mức Bát tự của cùng một mảng độc lập với nhau** (kappa ≈ 0 ở cả 6 mảng): "cùng thấy" xảy ra
đúng bằng tần suất ngẫu nhiên (~1/3), nên hộp "N cách xem cùng thấy" KHÔNG được đọc như hai bằng chứng độc lập xác nhận nhau,
mà là "hai cách nhìn tình cờ gặp nhau ở mảng này — đáng nhìn kỹ hơn". Hệ quả đã làm: hộp "nhìn khác nhau" tự thêm câu
"Trên lá số mẫu, Tử vi và Bát tự hiếm khi trùng mức ở mảng …" khi kappa của mảng < 0,1 (KB `khac.hiem_trung`, chỉ lời + căn cứ;
mức, mã hộp, việc nên làm không đổi). Việc chờ người duyệt: đổi lời hộp "cùng thấy" (`cung.*`) cho đúng số (đang nói "cùng chỉ về
một hướng"), và cân nhắc ngưỡng "cùng thấy" cần thêm điều kiện (vd cùng mức VÀ cùng nhắc một việc) thay vì chỉ trùng nhãn mức.
Sinh lại tệp sau mỗi lần đổi luật chấm mức của Tử vi / Bát tự đời sống.

## 7. CD-3 (2026-12-28) — làm lại: "bạn là người thế nào", ghép theo nét người

Chủ dự án: "Chân dung tổng quan trùng luận giải, engine, luận giải không ý nghĩa… audit lại, đánh giá khắt khe, đề xuất 3 phương án, chọn 1 và làm".

### 7.1 Audit bản CD-1 (chụp thật 390 / 1280 px, lá 24/10/1988 08:30 nam Hà Nội + 16 lá khác)

| Điều đo | Kết quả |
|---|---|
| Hộp chép nguyên từ bài Tử vi / Bát tự / Nhân tướng | 458 / 645 (71 %) |
| Chữ nói về cách xem / khuôn chung thay vì về người đọc | khoảng một nửa |
| Tiêu đề "Điều quan trọng nhất" khác nhau trên 17 người | 10 (8 người cùng nhận "Tình cảm: 3 cách xem cùng thấy thuận") |
| Mức Tử vi ↔ Bát tự trùng nhau (mục 6) | 29–39 %, đúng bằng ngẫu nhiên → "3 cách cùng thấy" không mang thông tin |
| Chương "Điều bạn đã xác nhận" khi chưa có phiếu | rỗng, vẫn nằm trong phần mở bằng Sao |
| Số môn góp mặt | 3; Thần số và Chiêm tinh (hai môn nói nhiều nhất về tính người) vắng mặt |

Kết luận: trang trả lời "các môn có chấm giống nhau không". Người đọc hỏi "tôi là người thế nào".

### 7.2 Ba phương án

| | P1. Chân dung theo nét (**chọn**) | P2. Tự chấm mù | P3. Dòng đời liên môn |
|---|---|---|---|
| Cách làm | Năm cách xem cùng tả con người, gom quanh sáu cặp nét, ba lớp ngoài / cốt lõi / bên trong; nét nhiều cách cùng nhắc + độ hiếm đo được; chỗ nói ngược thành hai mặt | Người đọc tự trả lời 12 câu trước, các môn mới mở lời; xem môn nào hiểu mình nhất | Đại hạn × đại vận × đỉnh cao số học × chu kỳ hành tinh trên một trục đời |
| Ưu | Trả lời đúng câu hỏi; không trùng bài nào; dùng ngay, không phải nhập thêm | Trung thực nhất; tạo dữ liệu kiểm chứng tốt | Trực quan, dễ chia sẻ |
| Nhược | Cần KB lời mới (12 nét) phải duyệt | Bắt làm bài trước khi được đọc, dễ bỏ giữa chừng | Lặp "Mười năm tới" và "Thời gian tới"; không nói về con người |
| Kết | Làm | Để sau, ghép vào P1 (hỏi trước vài nét rồi mới hé lộ) | Để sau, thuộc trang Thời gian tới |

CD-1 từng loại phương án "nét người" vì dễ tạo độ chính xác giả. CD-3 gỡ lý do ấy bằng ba ràng buộc có test:
mỗi nét gắn với một **cụm từ có thật** trong câu của kho gốc (266 thẻ); đếm **cách xem**, không đếm câu, không cộng điểm; tỉ lệ
"cứ 100 người…" đo trên 3.000 ngày giờ sinh ngẫu nhiên, có vân tay của bộ thẻ (đổi thẻ mà quên đo lại thì test đỏ).

### 7.3 Kiến trúc

```
Tử vi (sao ở Mệnh, Thiên Di, Phúc Đức) · Bát tự (can ngày, cách cục) · Thần số (đường đời, linh hồn, nhân cách)
Chiêm tinh (Mặt Trời, Mặt Trăng, Cung Mọc) · Nhân tướng (dáng mặt, nếu có khảo sát)
      │  câu ĐÃ CÓ trong kho từng môn
      ▼
RULES luangiai/chan_dung_net.py  — tiếng nói → 12 nét (thẻ `chan_dung_net_kb._the`) → đếm cách xem → nét nổi · hai mặt · nét của lớp
      ▼
RULES luangiai/chan_dung_tong_hop.py `lap()` → 8 chương doi_song_1 + `chan_dung_net` (khối đầu bài) + `ma_tran` (phần phụ)
      ▼
web ChanDungNet (câu chân dung + bản đồ sáu cặp nét) · MaTranBaCach gập sẵn · BaoCaoDoiSongView
```

- **Chương**: Bạn là người thế nào · Ba lớp con người bạn · Hai mặt trong bạn (ba chương miễn phí) · Khi bạn làm việc · Khi bạn thương một
  người, khi ở nhà · Khi bạn mệt, khi bị dồn · Từng mảng đời, hai lá số trả lời · (Điều bạn đã xác nhận, khi ≥ 2 phiếu) · Việc hợp với chính bạn.
- **Nét nổi**: ≥ 2 cách cùng nhắc và nét đối yếu hẳn; xếp nét ít người có trước; tối đa ba. **Hai mặt**: cặp nét cả hai đầu đều có cách
  xem nhắc, tối đa hai; không chọn bên nào đúng.
- Dưới 16 tuổi: không có hai chương đi làm / thương một người. Từ 60 tuổi: không có chương đi làm. Không biết giờ sinh: bỏ Tử vi và Cung Mọc;
  Mặt Trăng đổi cung trong ngày thì cũng bỏ. Không họ tên: bỏ số linh hồn, nhân cách.
- Mã kiểm chứng `ds.chan_dung.{net,lop,hai_mat,cong_viec_tien,tinh_cam_gia_dinh,khi_met,loi_khuyen}.*`, phái `chan_dung_net_1`; ở Điểm
  giao thoa các mã này tính là "con người", không phải mức công việc / tình cảm.
- Lời KB mới (`chan_dung_net_kb.json`, vi + en) là **nháp máy viết, chờ chủ dự án đọc duyệt** (`nhap_ai_cho_duyet`).
- Trang chỉ mở ở bản Việt và Anh. Ba bản 繁體 · 简体 · 한국어 chỉ dùng phần mức mảng đời (khối "Hai lá số giống và khác ở đâu"); mở trang thì phải dịch
  thêm `chan_dung_net_kb.json`.

### 7.4 Số sau khi làm (40 người ngẫu nhiên)

Hộp chép 0 / 576 · câu chân dung 40 / 40 khác nhau (câu đầu 27 kiểu) · mọi người đều có ít nhất một nét từ hai cách xem trở lên · 39 / 40 có hai mặt.

### 7.5 Để sau

P2 ghép vào đầu trang; thẻ chia sẻ câu chân dung + bản đồ nét (mã ký, không ngày sinh); hiệu chỉnh thẻ khi có ≥ 30 phiếu mỗi nét.

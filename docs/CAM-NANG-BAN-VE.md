# CN-BV — Audit & làm lại "Cẩm nang 5 trụ" (/co-van-kinh-doanh, tab Mở rộng, Mặt bằng & Bài trí)

Ngày 2026-12-03. Khâu: THU HÚT chủ cơ sở → QUAY LẠI (sơ đồ mặt bằng là thứ người ta mở lại khi đi xem chỗ mới).
Đo: `chart_interacted{mo_dun=doanh_chu, kind=cam_nang_xem|cam_nang_o|cam_nang_do_huong, do_bang_may}`,
`reading_completed{mo_dun=cam_nang_kd}`. Mockup hai phương án: artifact "Cẩm nang mặt bằng — hai phương án".

## 1. Lỗi tìm thấy (đã sửa)

| # | Tầng | Lỗi | Sửa |
|---|---|---|---|
| 1 | Engine | **Thành Môn tính theo vận xây** (2016 → Vận 8 → "phía Nam") trong khi phép này lấy *sao đương vận*; đang Vận 9 thì Thành Môn là phía **Đông**. Phía Nam năm 2026 lại có sao năm 5 → lời "giữ phía Nam sáng, đông người" ngược lời "giữ yên phía Nam". | Tính theo vận hiện tại; nêu kết quả theo vận xây nếu khác; trùng sao năm 5/2 thì nhắc tránh khoan đục. |
| 2 | Engine | Nhà Vận 8 "vượng sơn vượng hướng" nói như còn nguyên ở Vận 9; thực tế sao hướng ở cửa (8) **đã lui**, sao vượng 9 ở phía Đông. | Trường `van_doi` (dùng chung `doanh_chu_mat_bang`, cả /quan-ly-nhan-su). |
| 3 | Engine | Nhãn "Tử vi Thiên Di / Nô Bộc / Điền Trạch" nhưng mức lấy từ **chương khác** (Công việc, Quan hệ); cung cân bằng bị nói "nhắc cẩn trọng". Bỏ qua chuẩn hoá giờ Tý muộn. | Đọc thẳng `cham_cung` ba cung (qua `chuan_sinh`); thêm lời mức cân bằng. |
| 4 | Engine | "Mô hình kinh doanh" (`nganh`) nhận vào nhưng **không dùng**. | Bỏ ô trên web (loại hình đã có ở từng mặt bằng). API vẫn nhận. |
| 5 | Engine | Ngày khai trương (chỉ phụ thuộc chủ) tính lại cho **mỗi** mặt bằng (Kỳ Môn nặng), rồi web **không hiện**. | Tính một lần ở cấp báo cáo; web hiện. |
| 6 | Engine | Hướng hợp mệnh ở trụ 4 không theo thứ hạng (cắt 3 phía đầu theo thứ tự dict, rơi mất Sinh Khí). | Xếp theo thứ hạng du niên. |
| 7 | KB | Nhãn "Lĩnh vực trợ lực Vận 9" sai nghĩa (danh sách theo hành lá số đang ít, không liên quan Vận 9); tên mũi nhọn chứa thuật ngữ; checklist loan đầu dùng "Minh đường", "Tả Thanh Long", "tuyệt đối". | Nhãn đúng + ghi "dân gian, tham khảo"; thuật ngữ xuống "Vì sao nói vậy"; checklist viết lại lời thường, thuật ngữ ở dòng giải thích. |
| 8 | Web | Ngày sinh **điền sẵn 1990-05-15** và mặt bằng mẫu "Điểm A 135°" cho khách lạ; số độ chỉ gõ tay; chữ 11–12px, ô nhập 12px (iOS tự phóng to). | Lấy từ hồ sơ; mẫu chỉ khi bấm "Xem thử với dữ liệu mẫu"; la bàn điện thoại / ảnh vệ tinh / 8 hướng / khoảng Vận; chữ ≥ 14px, ô nhập 16px. |
| 9 | Web | Engine trả `muc`, `nen_chu_y`, `can_cu` của khu, ngày khai trương — web bỏ. Không có hình. | Sơ đồ 9 ô + chi tiết ô; bảng so sánh; năm hành; ngày. |

## 2. Nhập liệu — như thầy đi xem mặt bằng

- **Thứ cần là hướng cửa nhìn ra (độ), không phải toạ độ.** Toạ độ chỉ dùng gián tiếp: ảnh vệ tinh (hai điểm: giữa mặt bằng → mặt đường) cho số đo chính xác nhất với nhà phố khung thép (la bàn điện thoại dễ lệch vì sắt thép). Cả hai đường đã có ở `DoHuongDienThoai` — nay dùng thẳng trong từng thẻ mặt bằng (`luuNha=false`, không ghi đè hồ sơ nhà ở).
- Năm xây chỉ cần **khoảng Vận** (20 năm). "Không rõ" → không lập bàn sao (không đoán).
- Hồ sơ cửa hàng (`hbt.mat_bang.v1`) dùng chung với "Mặt bằng & Khai trương" ở /quan-ly-nhan-su.

## 3. Hình theo luận giải (engine dựng dữ liệu, web chỉ vẽ)

- `so_do` (9 ô): sao núi · sao hướng · sao năm, trạng thái sao hướng theo vận hiện tại, du niên với mệnh chủ, khu engine đã đặt, mức tô màu, cửa, Thành Môn. Web xoay vòng 8 ô từng bước 45° để **cửa luôn ở cạnh dưới**, mũi tên chỉ Bắc thật.
- `bang_so_sanh` (≥ 2 mặt bằng): 5 tiêu chí × mặt bằng, mỗi ô một mức — **không cộng điểm, không xếp hạng**.
- `ngu_hanh`: thanh năm hành của lá số cho trụ thị trường.

## 4. Đã làm thêm (anh duyệt đề xuất 1 + 2, 2026-12-03)

1. **Kích thước thật** (`rong`, `sau` m, tuỳ chọn): Cửu cung chia đều trên khung bao như `calc/mat_bang` (Q2). Engine đặt
   luôn ô (hàng, cột) đã xoay theo cửa (`o_luoi`) — web không còn tự xoay; mỗi ô có khoảng mét từ cửa, mỗi khu có
   `vi_tri_m` ("cách cửa 0–6 m, sát tường bên phải"). Web vẽ khung đúng tỉ lệ (nhà ống quá dài thì thu gọn, ghi rõ).
2. **Nhà góc** (`mat_phu` = trái / phải nhìn từ cửa vào, `mat_phu_cua`): mặt phụ nhìn ra hướng cửa ± 90°; ba đoạn dọc mặt
   ấy (từ góc phố vào) = ba ô cột ngoài. Gợi ý mở lối: đoạn có Thành Môn trước; không có thì đoạn thuận / hợp mệnh, **không
   bao giờ vào ô bàn chủ**; trùng ô quầy thu ngân thì dặn đặt lối sát góc, quầy lùi vào; đoạn hợp mệnh nhưng có sao năm 5 / 2
   thì hoãn sang năm sau; không đoạn nào rõ thì chỉ dùng vách kính, biển hiệu. Luôn nhắc Thành Môn cần lối thật và kiểm tra
   đường đâm vào góc nhà.

## 5. Ba ý tưởng tiếp theo (anh duyệt 2026-12-03, đã làm)

1. **Thẻ chia sẻ "Sơ đồ cửa hàng"** — mã HMAC miền `ch|` (`kyMaCuaHang`): tên mặt bằng, hướng cửa (1/8), loại hình, năm,
   ≤ 6 khu [khu, phương, mức], phương Thành Môn. **Không** ngày sinh, độ la bàn, năm xây, kích thước, mệnh. Máy chủ gọi
   engine đọc lại đúng một mặt bằng rồi ký (`/api/chia-se/cua-hang`); trang nhận `/the/cua-hang/[mã]` (noindex), ảnh
   `/og/cua-hang` (QR + hieuban.com), `?tu=ch.` → khâu MỜI. Đo `share_created{kind=cua_hang}`.
2. **Nhắc Lập xuân — khu giữ yên đổi chỗ**: engine `doanh_chu_mat_bang.doi_khu_giu_yen` (sao năm 5 / 2 năm đang đi + năm tới,
   mốc Lập xuân giờ VN, nhắc khi phía cửa rơi vào khu giữ yên năm tới) → dòng `doi_nam` ở mỗi mặt bằng của Cẩm nang + nút
   "Nhắc tôi" (mốc trên máy + .ics, KC-4) + thẻ Hôm nay `KhuGiuYenSapDoi` khi còn ≤ 45 ngày (route `POST /v1/doanh-chu/khu-giu-yen`,
   chỉ nhận hướng cửa). Đo `chart_interacted{kind=khu_giu_yen_sap_doi}`.
3. **Sáu điều đi xem tận nơi lưu riêng từng mặt bằng** trên máy (`hbt.loan_dau.v1`, khoá = tên + hướng cửa, ≤ 10 mặt bằng);
   tab mặt bằng ghi "đã xem x/6"; xoá cùng hồ sơ và ở "Dữ liệu của tôi". Dữ liệu mẫu không lưu.

## 6. Chữ mới trong KB

Các khoá mới (`van_doi`, `so_sanh`, `loan_dau`, `thanh_mon.van_xay_khac*`, `thanh_mon.trung_sao_nam`, `thien_di.can_bang`,
`phuong_vi_thi_truong_nhan`, `mat_phu`, `vi_tri_m`) do AI viết — **chủ dự án đã đọc duyệt 2026-12-03** (tệp giữ mức `bien_tap`). Khoá `doi_nam` (thêm sau, ý 2) là nháp chờ duyệt.

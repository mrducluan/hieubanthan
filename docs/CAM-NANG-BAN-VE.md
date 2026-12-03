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

## 4. Đề xuất tiếp (chờ anh chọn)

1. **Vẽ đúng hình mặt bằng** (nhà ống 4×20 m): dùng lại sơ đồ tỉ lệ của "Đứng giữa nhà" (VT-1) để đặt Cửu cung trên khung thật thay lưới đều — nhà ống thì quầy "phía Đông" có thể chỉ là một góc nhỏ.
2. **Hai mặt tiền (nhà góc phố)**: hỏi cửa chính + mặt tiền phụ; mặt phụ đi thẳng vào phép Thành Môn (chỉ dùng khi phía ấy có lối thật).
3. **Thẻ chia sẻ "Sơ đồ cửa hàng"** (mã HMAC, chỉ hướng + khu, không ngày sinh) — chủ gửi thợ thi công / người góp vốn → khâu MỜI.
4. **Nhắc lịch theo năm**: sao năm đổi ở Lập xuân → Web Push "năm 2027 khu giữ yên của cửa hàng chuyển sang phía …" (dùng mốc giao tiết có sẵn).
5. **Checklist loan đầu lưu theo mặt bằng** (trên máy) để so khi đi xem nhiều nơi.

## 5. Chữ mới trong KB

Các khoá mới (`van_doi`, `so_sanh`, `loan_dau`, `thanh_mon.van_xay_khac*`, `thanh_mon.trung_sao_nam`, `thien_di.can_bang`,
`phuong_vi_thi_truong_nhan`) do AI viết — **nháp chờ chủ dự án đọc duyệt** (tệp vẫn ghi `bien_tap` vì phần cũ đã duyệt).

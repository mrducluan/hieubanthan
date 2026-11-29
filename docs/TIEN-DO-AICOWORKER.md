# Tiến độ & Bàn giao công việc AICoworker ↔ Claude Code

_Cập nhật: 2026-11-29 (GMT+7) · Gốc đối chiếu: `origin/main` @ `da05f93`_

Tài liệu này giúp các phiên làm việc (Claude Code và AICoworker) nắm nhanh những nhánh đã đẩy lên GitHub, những phần tri thức đã/chưa đưa vào Engine, và vùng tệp đang chạm để tránh làm trùng hoặc xung đột nhánh.

---

## 1. Các nhánh / PR gần nhất từ AICoworker (đã đẩy lên `origin`)

| Nhánh / PR | Commit HEAD | Gốc | Phạm vi chính | Trạng thái kiểm thử cục bộ | Ghi chú cho Claude Code |
| --- | --- | --- | --- | --- | --- |
| `feat/duong-trach-tam-yeu-nguon-do-hinh` | `bbcb665` | `origin/main` | Nạp nguồn cổ thư Dương Trạch Tam Yếu + API đồ hình & sơ đồ Cửa–Chủ–Bếp `/v1/phongthuy/tam-yeu/{do-hinh,do-hinh/{ma},so-do,bieu-do}` (sạch BM-1). | Pytest xanh, kiểm định công khai 0 lỗi | Nhánh nền cho `feat/tam-yeu-la-ban-24son-ui`. Chưa merge vào `main`. |
| `feat/tam-yeu-la-ban-24son-ui` | `a1bcfe4` | `feat/duong-trach-tam-yeu-nguon-do-hinh` | Vòng 24 Sơn từ Engine (`GET /v1/phongthuy/tam-yeu/la-ban-24-son`) trên `LaBan.tsx` & `DoHuongDienThoai.tsx`; UI `TamYeuCuaChuBep.tsx` song ngữ VI/EN + đồng bộ `hbt.nha.v1` deep-merge; mở hiển thị trên `/en/phong-thuy`. | Engine pytest 626/626, `tsc` 0 lỗi, `npm run build` 0 lỗi, Playwright E2E 20/20 pass | Chồng trên nhánh Tam Yếu phía trên. Chưa mở PR / chưa merge `main`. |
| `feat/tham-thi-huyen-khong-1933-nguon` | `0aa0f9e` | `origin/main` (`da05f93`) | Bổ sung nguồn chính văn Thẩm Trúc Nhưng (bản in 1933, chỉ trích phần chính văn công cộng, đọc bằng VLM nên gắn `can_doi_chieu=true` & mức `nhap_ai_cho_duyet` trong `do_tin.py`) cho Thế Quái 24 Sơn, Thành Môn Quyết & 5 nguyên tắc cốt lõi trong `phongthuy_huyen_khong.json`. | Pytest 572/572 pass (`test_tham_thi_1933_nguon.py`, `test_do_tin_kb.py`, `test_cong_khai.py`, Phong Thủy/Huyền Không) | Độc lập với 2 nhánh Tam Yếu. Chưa merge vào `main`. |
| `feat/chang-5-truc-quan-tu-hoc-quoc-te` (PR #383) | `3de2fcb` | `origin/main` (`da05f93`) | Hoàn thiện Chặng 5 + khóa kiểm schema SQL thật (`0004/0005/0022/0034`) & E2E proxy `422` tiếng Anh cho `/api/chiem-tinh/hop-doi`. | Đang chờ GitHub Actions CI cho commit `3de2fcb` | Theo dõi trực tiếp trên PR #383. |

---

## 2. Trạng thái Kho Tri Thức (Tài liệu cục bộ ↔ Engine KB)

### Đã nối vào Engine (`engine/app/kb/data/` & `engine/fixtures/nguon/`)
- **Phong Thủy — Huyền Không**: đã có 4 cổ thư công cộng (`phongthuy_huyen_khong_co_thu.json`, 61/81 cặp sao đối chiếu SX-C3) + nhánh `feat/tham-thi-huyen-khong-1933-nguon` bổ sung 10 mục chính văn cốt lõi bản 1933 (đang ở `nhap_ai_cho_duyet`, chờ chủ dự án soát thủ công).
- **Phong Thủy — Dương Trạch Tam Yếu**: đã có bộ cấu trúc + đồ hình & sơ đồ Cửa–Chủ–Bếp trên nhánh `feat/duong-trach-tam-yeu-nguon-do-hinh` + UI 24 Sơn trên `feat/tam-yeu-la-ban-24son-ui`.
- **Tử Vi / Bát Tự / Kinh Dịch / Kỳ Môn / Nhân Tướng / Chỉ Tay / Thần Số / Tarot / Chiêm Tinh / Hoàng Lịch**: đã tích hợp ở nhiều mức khác nhau (xem chi tiết từng tệp và mức độ tin trong `docs/DO-TIN-KHO-TRI-THUC.md`).

### Còn tồn đọng / chờ quyết định của Chủ dự án
1. **Duyệt 4 tệp KB Chặng 1–2**: `go_nut_doi_song_kb`, `ung_dung_co_dien_kb`, `co_van_tam_tai_kb`, `doanh_chu_cam_nang_kb` đang giữ trạng thái `nhap_ai_cho_duyet` trong `engine/app/kb/do_tin.py` chờ xác nhận duyệt.
2. **Sách bản 1933 (*Tăng Quảng Thẩm Thị Huyền Không Học*, 379 trang)**: mới nạp đợt 1 gồm 10 mục cốt lõi (Quyển 1–3). Các chương còn lại (*Luận La Kinh*, *Luận Tử Bạch*, toàn bộ Quyển 2 *Ngụy Pháp*, và các ca *Chương Trọng Sơn Trạch Đoạn* ở Quyển 3) chưa nạp — chờ chủ dự án quyết định có chạy tiếp theo từng lô hay không.
3. **20/81 cặp sao còn lại** trong `phongthuy_huyen_khong.json` (`to_hop_81`) chưa có nguyên văn cổ thư, vẫn giữ lời biên tập trung thực.
4. **Một số tài liệu báo cáo SEO/Backlink/Audit nội bộ** giữ ở máy cá nhân, không đẩy lên kho công khai để tuân thủ BM-1.

---

## 3. Quy ước phối hợp tránh xung đột

- **Không chạm trực tiếp** vào các nhánh đang có người/phiên khác phụ trách (ví dụ nhánh B2B `claude/b2b-*` của Claude Code). Mọi việc mới từ AICoworker luôn làm trên `git worktree` riêng tách từ `origin/main`.
- **Không đổi phép tính** mà không cập nhật `ENGINE_VERSION` theo `CLAUDE.md`.
- **Tuân thủ BM-1 & bản quyền kho công khai**: không đưa ảnh scan sách có bản quyền, bình chú hiện đại có bản quyền, đường dẫn máy cục bộ, hay tên kho dữ liệu nội bộ lên kho GitHub này.
- **Độ tin tri thức**: mọi nội dung đọc từ ảnh bản in cổ bằng AI/VLM đều gắn `can_doi_chieu: true` và mức `nhap_ai_cho_duyet` cho tới khi chủ dự án đối chiếu thủ công.

# Tiến độ & Bàn giao công việc AICoworker ↔ Claude Code

_Cập nhật: 2026-11-29 (GMT+7) · Gốc đối chiếu: `origin/main` @ `da05f93`_

Tài liệu này giúp các phiên làm việc (Claude Code và AICoworker) nắm nhanh những nhánh đã đẩy lên GitHub, trạng thái CI thực tế, những phần tri thức đã/chưa đưa vào Engine, và vùng nhánh đang chạm để tránh làm trùng hoặc xung đột.

---

## 1. Các nhánh / PR đang mở từ AICoworker (đối chiếu trực tiếp `origin` & GitHub)

| Nhánh / PR | Commit HEAD (đã xác minh `origin`) | Gốc | Phạm vi chính | Trạng thái kiểm thử / CI thực tế | Ghi chú cho Claude Code |
| --- | --- | --- | --- | --- | --- |
| `feat/duong-trach-tam-yeu-nguon-do-hinh` | `bbcb665` | `origin/main` | Nạp nguồn cổ thư Dương Trạch Tam Yếu + API đồ hình & sơ đồ Cửa–Chủ–Bếp `/v1/phongthuy/tam-yeu/{do-hinh,do-hinh/{ma},so-do,bieu-do}` (sạch BM-1). | Cục bộ: pytest xanh, kiểm định công khai 0 lỗi · Chưa mở PR | Nhánh nền cho `feat/tam-yeu-la-ban-24son-ui`. |
| `feat/tam-yeu-la-ban-24son-ui` | `a1bcfe4` | `feat/duong-trach-tam-yeu-nguon-do-hinh` | Vòng 24 Sơn từ Engine (`GET /v1/phongthuy/tam-yeu/la-ban-24-son`) trên `LaBan.tsx` & `DoHuongDienThoai.tsx`; UI `TamYeuCuaChuBep.tsx` song ngữ VI/EN + đồng bộ `hbt.nha.v1` deep-merge; mở hiển thị trên `/en/phong-thuy`. | Cục bộ: Engine pytest 626/626, `tsc` 0 lỗi, `npm run build` 0 lỗi, Playwright E2E 20/20 pass · Chưa mở PR | Chồng trên nhánh Tam Yếu phía trên. |
| `feat/tham-thi-huyen-khong-1933-nguon` | `0aa0f9e` | `origin/main` (`da05f93`) | Bổ sung chính văn Thẩm Trúc Nhưng (bản in 1933, chỉ trích phần chính văn công cộng, đọc bằng VLM nên gắn `can_doi_chieu=true`, `phien_am_ai=true` & mức `nhap_ai_cho_duyet` trong `do_tin.py`) cho Thế Quái 24 Sơn, Thành Môn Quyết & 5 nguyên tắc cốt lõi trong `phongthuy_huyen_khong.json`. | Cục bộ: pytest 572/572 pass (`test_tham_thi_1933_nguon.py`, `test_do_tin_kb.py`, `test_cong_khai.py`, Phong Thủy/Huyền Không) · Chưa mở PR | Độc lập với 2 nhánh Tam Yếu. Không ghi nhận là "đã đối chiếu thủ công". |
| `feat/chang-5-truc-quan-tu-hoc-quoc-te` (**PR #383**) | `3de2fcb` | `origin/main` (`da05f93`) | Hoàn thiện Chặng 5 + khóa kiểm schema SQL thật (`0004/0005/0022/0034`) & E2E proxy `422` tiếng Anh cho `/api/chiem-tinh/hop-doi`. | GitHub Actions: `e2e` **FAILED** trên `3de2fcb` (PR đang mở, cần xử lý lỗi `e2e` trước khi merge) | Theo dõi trực tiếp trên PR #383. |
| `feat/brandkit-v2-social-metaphysical` (**PR #385**) | `432bf0f` | `origin/main` | Bộ Social Media Banners Vector Huyền học & dọn nhãn kỹ thuật thừa. | GitHub Actions: `engine`/`web`/`sao-that`/`supabase`/CodeQL/Vercel xanh; `e2e` bị `CANCELLED` | PR đang mở trên GitHub. |

---

## 2. Trạng thái Kho Tri Thức (Tài liệu cục bộ ↔ Engine KB)

### Đã nối vào Engine (`engine/app/kb/data/` & `engine/fixtures/nguon/`)
- **Phong Thủy — Huyền Không**: đã có 4 cổ thư công cộng (`phongthuy_huyen_khong_co_thu.json`, 61/81 cặp sao đối chiếu SX-C3) + nhánh `feat/tham-thi-huyen-khong-1933-nguon` bổ sung 10 mục chính văn cốt lõi bản 1933 (đọc từ ảnh bằng VLM, giữ mức `nhap_ai_cho_duyet`, chờ chủ dự án soát thủ công).
- **Phong Thủy — Dương Trạch Tam Yếu**: đã có bộ cấu trúc + đồ hình & sơ đồ Cửa–Chủ–Bếp trên nhánh `feat/duong-trach-tam-yeu-nguon-do-hinh` + UI 24 Sơn trên `feat/tam-yeu-la-ban-24son-ui`.
- **Tử Vi / Bát Tự / Kinh Dịch / Kỳ Môn / Nhân Tướng / Chỉ Tay / Thần Số / Tarot / Chiêm Tinh / Hoàng Lịch**: đã tích hợp ở nhiều mức khác nhau (xem chi tiết từng tệp và mức độ tin trong `docs/DO-TIN-KHO-TRI-THUC.md`).

### Còn tồn đọng / chờ quyết định của Chủ dự án
1. **Duyệt 4 tệp KB Chặng 1–2**: `go_nut_doi_song_kb`, `ung_dung_co_dien_kb`, `co_van_tam_tai_kb`, `doanh_chu_cam_nang_kb` đang giữ trạng thái `nhap_ai_cho_duyet` trong `engine/app/kb/do_tin.py` chờ xác nhận duyệt.
2. **Sách bản 1933 (*Tăng Quảng Thẩm Thị Huyền Không Học*, 379 trang)**: mới nạp đợt 1 gồm 10 mục cốt lõi (Quyển 1–3). Các chương còn lại (*Luận La Kinh*, *Luận Tử Bạch*, toàn bộ Quyển 2 *Ngụy Pháp*, và các ca *Chương Trọng Sơn Trạch Đoạn* ở Quyển 3) chưa nạp — chờ chủ dự án quyết định có chạy tiếp theo từng lô hay không. (Lưu ý kỹ thuật nội bộ: bản lưu cục bộ chưa chuyển Giản thể do thiếu gói chuyển tự, chỉ ảnh hưởng tra cứu chữ Giản thể cục bộ, không ảnh hưởng Engine).
3. **20/81 cặp sao còn lại** trong `phongthuy_huyen_khong.json` (`to_hop_81`) chưa có nguyên văn cổ thư, vẫn giữ lời biên tập trung thực.
4. **Một số tài liệu báo cáo SEO/Backlink/Audit nội bộ** giữ ở máy cá nhân, không đẩy lên kho công khai để tuân thủ BM-1.

---

## 3. Quy ước phối hợp & ranh giới nhánh (bắt buộc)

- **Không đẩy/sửa chéo nhánh của nhau**: AICoworker **không** chạm nhánh `claude/b2b-mat-bang-khai-truong` (PR #329) hay `claude/b2b-lich-12-thang` (PR #328 — lưu ý kiểm tra lại phần sắp xếp `chon_ngay` nếu còn mở); mọi công việc mới của AICoworker luôn chạy trên `git worktree` độc lập tách từ `origin/main`, không chỉnh thư mục checkout làm việc chính của Claude Code.
- **Không đổi phép tính** mà không cập nhật `ENGINE_VERSION` theo `CLAUDE.md`.
- **Tuân thủ BM-1 & bản quyền kho công khai**: không đưa ảnh scan sách có bản quyền, bình chú hiện đại có bản quyền, đường dẫn máy cục bộ, tên máy, hay tên kho dữ liệu nội bộ lên kho GitHub này.
- **Độ tin tri thức**: mọi nội dung đọc từ ảnh bản in cổ bằng AI/VLM đều gắn `can_doi_chieu: true`, `phien_am_ai: true` và mức `nhap_ai_cho_duyet` cho tới khi chủ dự án đối chiếu thủ công.

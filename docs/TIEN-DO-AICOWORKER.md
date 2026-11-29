# Tiến độ & Bàn giao công việc AICoworker ↔ Claude Code

_Cập nhật: 2026-11-30 (GMT+7) · Gốc đối chiếu: `origin/main` @ `31436f0`_

Tài liệu này giúp các phiên làm việc (Claude Code và AICoworker) nắm nhanh những nhánh/PR đang mở trên GitHub, trạng thái kiểm thử & CI thực tế, những phần tri thức đã/chưa đưa vào Engine, và vùng nhánh đang chạy để tránh làm trùng hoặc xung đột.

---

## 1. Các nhánh / PR từ AICoworker (đối chiếu trực tiếp `origin` & GitHub)

### A. Nhóm sẵn sàng ghép (`MERGEABLE`, CI xanh toàn bộ)

| Nhánh / PR | Phạm vi chính | Trạng thái kiểm thử / CI thực tế | Ghi chú cho Claude Code |
| --- | --- | --- | --- |
| `docs/sync-tien-do-aicoworker` (**PR #390**) | Bảng tiến độ bàn giao này + 1 câu nhắc đọc đầu phiên trong `CLAUDE.md`. | Chỉ sửa tài liệu (`CLAUDE.md`, `docs/TIEN-DO-AICOWORKER.md`), sạch quy tắc công khai. | Nên ghép trước để các phiên sau đọc chung một sổ. |
| `feat/tham-thi-huyen-khong-1933-nguon` (**PR #391**) | Bổ sung chính văn Thẩm Trúc Nhưng (ấn bản thạch ấn 1933 công cộng) cho Thế Quái 24 Sơn, Thành Môn Quyết & nguyên tắc cốt lõi trong `phongthuy_huyen_khong.json` + `fixtures/nguon/tham_thi_huyen_khong_1933.json` (mức `nhap_ai_cho_duyet`, `can_doi_chieu=true`). | GitHub Actions xanh toàn bộ (`engine`, `web`, `cms`, `e2e`, `sao-that`, `supabase`, CodeQL). Đã đối chiếu chéo từng chữ đạt 754/757 chữ (99,6%, 7/9 mục khớp 100%). | Giữ nguyên `can_doi_chieu=true` cho tới khi người đọc chữ Hán ký duyệt cuối. |
| `feat/la-kinh-thau-giai-24son-phan-kim` (**PR #394**) | Nguồn chọn lọc 5 mục từ *《羅經透解》* (1823, Vương Đạo Hanh; đọc độc lập 2 lượt từ bản in lại 1926, bỏ sạch chú thích 1926): 24 Sơn Chính Ngũ Hành, 240 Phân Số, 120 Phân Kim & Sai Thác Không Vong — khóa lời giải toán học PT-NG3 (`1,5°/phần` → Nhị Bát Địa Bàn `3,0°`, Tam Thất Thiên Bàn `4,5°`). | GitHub Actions xanh toàn bộ (`engine`, `web`, `e2e`, `sao-that`, `supabase`, CodeQL). Đã kiểm thử gộp chung với #391 và #395 trên `origin/main` (10.603 điểm kiểm đầu ra VI/EN khớp 100%). | Hiện mới nạp ở tầng nguồn (`engine/fixtures/nguon/la_kinh_thau_giai.json`); chưa nối ra hộp giải thích UI đo hướng. |
| `feat/duong-trach-tam-yeu-qianlong-ocr-fix` (**PR #395**) | Sửa phẫu thuật 6 lỗi nhận chữ RapidOCR rõ ràng đợt 1 trên *《陽宅三要》* (`冒→居`, `義→父`, khôi phục chữ `巽` bị rớt, `陰逆數`...) đối chiếu trực tiếp bản khắc gỗ Càn Long 1787 công cộng (`ZJSLib-FLDB-2459-1`), đồng bộ 10/10 câu trích dẫn trong `phongthuy_tam_yeu.json`. | GitHub Actions xanh toàn bộ (`engine`, `web`, `cms`, `e2e`, `sao-that`, `supabase`, CodeQL). | Không trộn dị bản khác hệ thống bản khắc. |
| `feat/battu-trich-thien-tuy-bo-chu` (**PR #396**) | Nạp KB *Trích Thiên Tủy Bổ Chú* (Từ Lạc Ngô, 1937) + 14 quy tắc nguyên cục & Tuế Vận + 14 ca mẫu. | GitHub Actions xanh toàn bộ (`engine`, `web`, `cms`, `e2e`, `sao-that`, `supabase`, CodeQL). | Đã cập nhật ảnh chụp đầu ra Bát Tự đồng bộ. |
| `feat/kinhdich-luc-hao-luat-tom-y` (**PR #400**) | Bộ dò Lục Hào Thực Chiến & Ứng Kỳ 10 quy tắc (sửa điều kiện `nguyet_pha`/`am_dong`, bổ sung Phục Thần & Nhập Mộ). | GitHub Actions xanh toàn bộ (`engine`, `web`, `cms`, `e2e`, `sao-that`, `supabase`, CodeQL). | Sẵn sàng ghép độc lập. |

### B. Nhóm PR đang mở cần cập nhật nhỏ trước khi ghép

| Nhánh / PR | Phạm vi chính | Trạng thái CI hiện tại | Việc cần chốt trước khi ghép |
| --- | --- | --- | --- |
| `feat/thien-ly-tan-bien-kb` (**PR #397**) | Nâng *Thiên Lý Mệnh Cảo* lên `luat_tom_y` (10 quy tắc có trang) + nạp *Tử Vi Đẩu Số Tân Biên* 1956 (8 quy tắc Nam Phái). | `engine`/`web`/`cms`/`sao-that`/CodeQL xanh; `e2e` bị huỷ giữa chừng (`CANCELLED`). | Chạy lại `e2e` khi chuẩn bị ghép. |
| `feat/phongthuy-van9-tham-thi-trach-van` (**PR #399**) | Nâng cấp Phong Thủy Vận 9 từ *Thẩm Thị Huyền Không* & *Trạch Vận Tân Án* (`luat_tom_y` + Khí Khẩu Động). | `web`/`cms`/`e2e`/`sao-that`/CodeQL xanh; `engine` đang chờ kiểm lại sau khi cập nhật golden. | Kiểm lại job `engine` trên PR #399. |
| `feat/chang-5-truc-quan-tu-hoc-quoc-te` (**PR #383**) | Hệ biểu đồ tương tác Đêm sao (Bi-Wheel, Góc chiếu 13×13, Ptolemy, Composite, Tam Tài, Kỳ Môn), `/en/astrology` & vòng tự học DB → KB. | Đang mở; cần xử lý job `e2e` trước khi ghép. | Theo dõi trên PR #383. |
| `feat/brandkit-v2-social-metaphysical` (**PR #385**) | Bộ Social Media Banners Vector Huyền học & dọn nhãn kỹ thuật thừa. | `engine`/`web`/`sao-that`/`supabase`/CodeQL xanh; `e2e` bị huỷ giữa chừng (`CANCELLED`). | Chạy lại `e2e` khi cần ghép. |

### C. Nhánh đã hoàn thiện cục bộ / đang chờ chủ dự án duyệt mở PR (tránh đụng vùng tệp)

- **`feat/la-kinh-1823-phan-kim-ui` (`586d2aff` — nhánh cục bộ chưa đẩy GitHub, đang chờ chủ dự án duyệt giao diện Studio)**: gối trên PR #394, vượt 347 pytest + 100 web test + `tsc` 0 lỗi; nối *《羅經透解》* (1823) lên Engine (`engine/app/calc/la_kinh_phan_kim.py`, `GET /v1/phongthuy/la-kinh-phan-kim`) và giao diện La Bàn (`LaBan.tsx`, `DoHuongDienThoai.tsx`) — vòng 120 Phân Kim Nội/Ngoại bàn, đối chiếu ngưỡng `3,0°` vs `4,5°`, ghi chú biên tập Không Vong Tầng 35 và cảnh báo trung thực sai số la bàn điện thoại `±4,0°`.
- **`feat/tuvi-trung-chau-doi-tinh-tam-ngau` (`06ed8c32` — nhánh cục bộ chưa đẩy GitHub, đang chờ chủ dự án duyệt mở PR)**: vượt 17 pytest, không chạm bất kỳ tệp nào của `feat/tuvi-kb-zhongzhou-liang-upgrade` (chỉ thêm `engine/app/calc/tuvi_doi_tinh.py`, `test_tuvi_doi_tinh_tam_ngau.py` và 1 route độc lập `POST /v1/tuvi/doi-tinh-tam-ngau` trong `tuvi_v2_api.py`); tính trọn 8 cặp sao đôi Trung Châu trên lá số gốc + đếm cặp mở khóa nhờ *Tá cung an tinh* + kiểm tra *Bách quan triều củng* & bất đối xứng Vô Chính Diệu Sửu/Mùi.
- **`feat/tuvi-kb-zhongzhou-liang-upgrade`**: nâng cấp Tử Vi Trung Châu phái (ma trận 24 trục Vô Chính Diệu + nhóm Phụ/Tá/Sát cốt lõi) & Lương phái Phi Tinh (Song/Tam Kỵ tụ cung, Lộc tuỳ Kỵ tẩu, rà soát 576 tượng + nối sang Bản đồ 12 cung & Cố vấn Tam Tài). Chạm: `engine/app/{calc,kb,luangiai}/tuvi_*`, `web/components/huyen-hoc/{BanDoTuVi,PhiHoa}.tsx`.
- _(Lưu ý: 2 nhánh cũ `feat/duong-trach-tam-yeu-nguon-do-hinh` và `feat/tam-yeu-la-ban-24son-ui` đã nằm trong `origin/main` qua PR #331 & #360 — không mở lại PR.)_

---

## 2. Trạng thái Kho Tri Thức & Tồn đọng chờ quyết định Chủ dự án

1. **Duyệt 4 tệp KB Chặng 1–2**: `go_nut_doi_song_kb`, `ung_dung_co_dien_kb`, `co_van_tam_tai_kb`, `doanh_chu_cam_nang_kb` vẫn giữ mức `nhap_ai_cho_duyet` trong `engine/app/kb/do_tin.py` chờ chủ dự án xác nhận.
2. **20/81 cặp sao Phi Tinh còn thiếu câu cổ thư trực tiếp** (`phongthuy_huyen_khong.json` → `to_hop_81`): kiểm tra thực tế Quyển 1 *Luận La Kinh* & *Luận Tử Bạch* bản 1933 cho thấy 2 thiên này chỉ bàn nguyên lý nền, không liệt kê 81 cặp; hiện vẫn giữ lời biên tập trung thực cho 20 cặp này (chờ bổ sung từ *Tử Bạch Quyết* Hạ thiên hoặc Quyển 4–6 bản 1933).
3. **Nối nguồn *La Kinh Thấu Giải* (PR #394) lên giao diện**: dữ liệu nguồn 240 Phân Số / 120 Phân Kim đã khóa kiểm toán học ở `fixtures/nguon/la_kinh_thau_giai.json`, có thể nối thành hộp giải thích ngắn ("Vì sao có ngưỡng kiêm hướng 3° và 4,5°?") trên la bàn Phong Thủy ở bước tiếp theo.
4. **Cổ thư Nhân Tướng (*Ma Y Tướng Pháp*) & Bát Trạch (*Bát Trạch Minh Kính*)**: đã xác minh nguồn khắc gỗ công cộng đời Minh/Thanh từ Thư viện Quốc gia (NLC / Wikimedia Commons), sẵn sàng trích xuất chọn lọc theo quy trình đọc 2 lượt độc lập khi chủ dự án duyệt mở đợt tiếp theo.

---

## 3. Quy ước phối hợp & ranh giới nhánh (bắt buộc)

- **Không đẩy/sửa chéo nhánh của nhau**: AICoworker **không** chạm các nhánh `claude/*` (PR #328, #329, #398…); mọi công việc của AICoworker luôn chạy trên `git worktree` độc lập tách từ `origin/main` (và luôn `git rebase origin/main` trước khi mở PR để không làm trôi commit mới trên `main`).
- **Không đổi phép tính** mà không cập nhật `ENGINE_VERSION` theo `CLAUDE.md`.
- **Tuân thủ BM-1 & bản quyền kho công khai**: tuyệt đối không đưa ảnh scan sách hiện đại còn bản quyền, nguyên văn sách hiện đại (chỉ lưu lời tóm ý biên tập tự viết + số trang đối chiếu), đường dẫn máy cá nhân, tên máy hay tên kho SQLite cục bộ lên GitHub.
- **Độ tin tri thức (CT-1 & EEAT-1)**: mọi nội dung đọc từ ảnh bản in cổ bằng AI/VLM đều gắn `can_doi_chieu: true`, `phien_am_ai: true` và mức `nhap_ai_cho_duyet` — không bao giờ gắn nhãn `"đã thẩm định"` khi chưa có người đọc chữ Hán duyệt.

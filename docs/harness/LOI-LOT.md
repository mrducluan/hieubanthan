# Sổ lỗi lọt qua CI

Mỗi lỗi tới tay chủ dự án / người dùng dù CI xanh (hoặc lẽ ra phải bị chặn mà không) được ghi một dòng: lỗi gì, vì sao các
cửa không thấy, cửa nào được thêm. Luật (HARNESS.md, nguyên tắc 6): **mỗi lỗi lọt sinh một cửa mới**, hoặc ghi rõ vì sao
không tự động được và ai soát thay. Dòng "chưa tự động" là nợ của harness — đọc lại mỗi đợt.

Người soát (skill `soat-pr`) gặp lỗi lẽ ra cửa phải bắt thì đề xuất dòng mới ở đây.

| Ngày | Lỗi lọt | Vì sao CI không thấy | Cửa thêm | Tệp |
| --- | --- | --- | --- | --- |
| 2026-11-02 | Mọi lượt an sao Tử vi trên production lỗi 503: ảnh Docker thiếu `an_sao_lib.mjs` (SỰ CỐ-DOCKER) | pytest đọc thẳng thư mục mã, không chạy trong ảnh | Test dò import tương đối của tệp Node phải có dòng COPY; job dựng ảnh thật + gọi an sao | `engine/tests/test_dockerfile.py`, job `engine-docker` (`.github/workflows/ci.yml`) |
| 2026-11-02 | Vercel tạm dừng site: mỗi lượt xem sinh 40–100 lượt gọi máy chủ do `next/link` prefetch trang động (SỰ CỐ-VERCEL) | Không cửa nào đếm lượt gọi máy chủ | Cấm import `next/link` trực tiếp + đếm 0 prefetch | `web/e2e/khong-prefetch.spec.ts` |
| 2026-12-01 | Golden Thần số đổi khi sang tháng: `config.hom_nay_vn` import `datetime` trong hàm nên bộ đóng băng đồng hồ không thay được (CD-C3) | Golden chỉ sinh và so trong cùng tháng; bộ đóng băng chỉ thay tên `datetime` cấp module | Test AST: cấm đọc đồng hồ (`now` / `today`) qua `datetime` import trong thân hàm ở `engine/app`; ca dựng lại đúng hàm cũ | `engine/tests/test_harness_dong_ho.py` |
| 2026-12-01 | PR #421 ghi "deploy engine trước web" nhưng engine mới gửi `thuat_ngu` dạng mã chuỗi → web cũ ném `TypeError` | Không cửa nào thử web bản cũ với engine bản mới | Web đọc phòng vệ cả hai dạng; **chưa tự động** thứ tự deploy — người soát kiểm mục Deploy | `web/components/hoi/ThuatNgu.tsx`, `.claude/skills/soat-pr/SKILL.md` mục 5 |
| 2026-12-02 | Test Thần số so năm theo UTC → đỏ từ 17:00 UTC ngày 31/12 (AUDIT-W1, "bom giao thừa") | Test chỉ chạy ở giờ CI chạy, không thử biên giờ VN | Test AST cấm `date.today()` / `datetime.today()` trần trong `engine/app`; test dựng lại 31/12 18:00 UTC | `engine/tests/test_en1_ha_tang.py` |
| 2026-12-05 | PR #449: hộp giải nghĩa thuật ngữ vẫn tràn màn hình 360 / 390px (27 chỗ, có chỗ tràn mép trái) | e2e chỉ thử một thuật ngữ, không thử theo tính chất | Bấm MỌI thuật ngữ trên lá số mẫu ở 360 / 390px: hộp nằm trọn, không bị khung cắt / che | `web/e2e/cong-bo-cuc.spec.ts` (tooltip) |
| 2026-12-05 | PR #449: thêm độ đậm phông Hán làm CSS mọi trang +35 KB nén (216 khai báo phông) | Không cửa nào đo byte tải trang | Ngân sách CSS / JS bố cục gốc + số `@font-face` mỗi phông, sau build | `web/scripts/kiem-ngan-sach.mjs`, `web/ngan-sach.json` |
| 2026-12-05 | PR #449: migration 0044 thiếu test, dấu hiệu "đã chạy", mục việc cho chủ dự án | Migration chỉ được thử lên / xuống | Sổ đăng ký migration từ 0044 | `supabase/kiem_thu/kiem_dang_ky.py` |
| 2026-12-05 | PR #449: mô tả hứa kiểm "trên job e2e" mà không thêm test nào | Mô tả PR không được máy đọc | Mẫu PR 5 mục + cửa tuyên bố ↔ bằng chứng; **chưa tự động** việc bằng chứng có ĐÚNG không — skill `soat-pr` thử bác từng tuyên bố | `scripts/harness/kiem_mo_ta_pr.py`, `.claude/skills/soat-pr/SKILL.md` |
| 2026-12-05 | PR #449: ô chữ Hán mở rộng B hiện ô vuông (phông web không có chữ) | Không cửa nào quét chữ ngoài phông | Bảng dị thể ở lớp lọc đầu ra + test fail-closed: chữ mở rộng B+ mới trong KB phải vào bảng | `engine/app/kb/chu_di_the.py`, `engine/tests/test_chu_di_the.py` |
| 2026-12-05 | PR #460: mô tả ghi «đo: 2/3 test đỏ» khi đưa lỗi CD-C3 trở lại, thực tế 1/3 (lượt đo lẫn một test đang sai kỳ vọng) | Cửa mô tả chỉ kiểm CÓ số đo, không kiểm số ĐÚNG | **Chưa tự động** — skill `soat-pr` dựng lại phép đo và bắt được ở lượt soát đầu tiên | `.claude/skills/soat-pr/SKILL.md` |
| 2026-12-06 | PR #461: khối đầu trang /tu-vi, /bat-tu tràn ngang / nút nhỏ / web tự chấm mức mà CI xanh | Cửa bố cục + ảnh chụp chỉ mở trang CHƯA có hồ sơ → mọi giao diện sau khi lập lá số nằm ngoài cửa | `web/e2e/ux-td.spec.ts` mở hai trang CÓ hồ sơ ở 360 / 390px (không cuộn ngang, nút ≥ 24px) và so mức trên khối với mức engine trả. **Chưa tự động cho các trang có hồ sơ khác** (thần số, phong thuỷ…) | `web/e2e/ux-td.spec.ts` |
| 2026-12-06 | PR #462 (lượt đầu): luật nhận câu "kích tài lộc" so trên chữ bỏ dấu, nhận nhầm "tại", "tai nạn", "tam tai", "vướng", "đất nào", "đạt gì", "thăng tiến" → câu trả lời mở đầu sai chủ đề | Test của luật mới chỉ có 6 câu "không được khớp" do chính người viết chọn; golden không có câu nào chạm luật | Luật so trên câu CÓ dấu (`chung.khop_dau`), chỉ chèn khi điều hỏi thuộc mảng tiền; test quét toàn `fixtures/cau_hoi` — mọi câu luật nhận phải thật sự nói tới tài lộc. **Chưa tự động cho luật định tuyến khác** (mỗi luật mới cần test quét kho riêng) | `engine/tests/test_ux_td_kich_loc.py` |

## Thêm một dòng

1. Dựng lại lỗi bằng test, thấy đỏ trên mã có lỗi.
2. Viết cửa theo **loại** lỗi (tính chất trên nhiều trang / mọi tệp), không chỉ ca vừa gặp.
3. Đo cửa trên `main`; nợ cũ ghi tên vào sổ nợ của cửa (chỉ được giảm).
4. Ghi dòng ở bảng trên, trỏ tới tệp cửa có thật trong repo.

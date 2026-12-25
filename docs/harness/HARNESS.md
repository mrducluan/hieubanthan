# Harness của Hiểu Bản Thân

Harness là mọi thứ quanh agent (Claude Code, AICoworker) quyết định một thay đổi có được tới tay chủ dự án hay không:
cửa kiểm tự động, mẫu PR, lệnh chạy trước khi đẩy, chỉ dẫn cho agent. Kho tri thức đã có cửa chặt
(`engine/scripts/kiem_pr_kb.py`, golden đầu ra, sổ độ tin). Tài liệu này mở cùng cách đó sang web, migration và mô tả PR.

## Vì sao có (PR #449, 2026-12-05)

CI xanh 13/13 nhưng hai thay đổi UI chính chưa đạt điều PR tự mô tả: hộp giải nghĩa thuật ngữ vẫn tràn màn hình ở
390px (nay tràn cả mép trái), phông Hán thêm một độ đậm làm CSS mọi trang +35 KB nén, migration 0044 thiếu test / dấu
hiệu / mục việc, và mô tả hứa "sẽ được xác nhận trên job e2e" mà không thêm test nào. Không cửa nào đo được các điều này.

## Nguyên tắc

1. Môi trường xác nhận, agent không tự xác nhận: mọi "đã sửa X" phải có phép đo máy chạy được.
2. Luật thành test, không thành văn.
3. Kiểm tính chất trên nhiều trang, không kiểm từng ca.
4. Nợ cũ ghi tên, chỉ được giảm ("bánh cóc"): vượt sổ → đỏ; ít hơn sổ mà chưa hạ sổ → cũng đỏ.
5. Thứ mới mặc định khoá: phông mới, migration mới, tệp mới phải tự đăng ký.
6. Mỗi lỗi lọt qua CI sinh một cửa mới (hoặc ghi rõ vì sao không tự động được).

## Đợt 1 — sáu cửa (đang chạy)

| Cửa | Tệp | Chạy ở | Bắt gì | Sổ nợ |
| --- | --- | --- | --- | --- |
| Luật tĩnh web | `web/scripts/kiem-luat-web.mjs` | CI `web` | Tự viết `lang="zh-Hant"` thay vì `ChuHan` / `VanTron` / `CauHan`; `useEffect` gắn sự kiện / hẹn giờ / bộ quan sát không có mảng phụ thuộc | `web/scripts/luat-web-no.json` (theo tệp; `--ha-no` hạ sổ) |
| Ngân sách tải trang | `web/scripts/kiem-ngan-sach.mjs` | CI `web`, sau build | CSS + JS bố cục gốc (mọi trang tải) theo byte nén; số `@font-face` mỗi phông | `web/ngan-sach.json` (nới = sửa số trong chính PR, ghi lý do) |
| Bố cục | `web/e2e/cong-bo-cuc.spec.ts` | CI `e2e` | 23 trang ở 360 / 390 / 1280px: không cuộn ngang, không phần tử nào ra ngoài màn hình mà không bị khung cắt | `web/e2e/no-bo-cuc.json` `ra_ngoai` |
| Hình đầu trang | cùng tệp | CI `e2e` | 7 trang công cụ có hình × bản Việt và `/en`, 1024–1440px, thanh bên mở và thu gọn: hình cột phải cách mọi dòng chữ + khung "Trả lời nhanh" ≥ 16px, cột chữ không hẹp dưới 34rem | — |
| Thanh đầu trang | `web/e2e/cong-bo-cuc.spec.ts` | CI `e2e` | `/tu-vi`, `/en/zi-wei-dou-shu` ở 12 bề rộng 360 → 1280px: logo, mục menu, cụm nút không đè nhau; nhãn một dòng; menu máy tính HOẶC nút Menu + tab dưới | không có nợ |
| Vùng chạm | cùng tệp | CI `e2e` | Nút / tab ở 390px có vùng bấm ≥ 24×24px (WCAG 2.2 AA; lớp `vung-cham` được tính) | `vung_cham` (theo trang) |
| Tooltip thuật ngữ | cùng tệp | CI `e2e` | Bấm từng thuật ngữ trên lá số mẫu ở 360 / 390px: hộp giải nghĩa nằm trọn trong màn hình, không bị khung cha cắt hay nội dung khác che | `tooltip` (có / không: đang nợ thì test được kỳ vọng hỏng; sửa xong mà chưa gỡ nợ → đỏ) |
| Sổ đăng ký migration | `supabase/kiem_thu/kiem_dang_ky.py` | CI `supabase` | Từ 0044: rollback, test `thu_*NNNN*.sql` được `chay.sh` gọi, dấu hiệu ở `da_chay_chua.sql` + `web/lib/migration-qt.ts` (hoặc `-- dau-hieu: khong <lý do>`), mục ở `docs/VIEC-CUA-ANH.md`; mọi số: có rollback, không trùng, liền mạch | — |
| Mô tả PR | `scripts/harness/kiem_mo_ta_pr.py` + `.github/workflows/mo-ta-pr.yml` | Mỗi PR mở từ 2026-12-06 | Đủ 5 mục của `.github/pull_request_template.md`; mỗi dòng bảng Bằng chứng trỏ tới tệp trong diff / test có sẵn / «đo: <số>»; không hứa "sẽ được xác nhận" ngoài mục "Chưa kiểm được" | — |
| Cỡ PR lời | `scripts/harness/kiem_co_pr.py` + `.github/workflows/mo-ta-pr.yml` | Mỗi PR | Quá 100 câu lời tiếng Việt mới / đổi trong `engine/app/kb/data/*.json`; hoặc quá 20 câu lời đi cùng quá 60 dòng mã `engine/app` (tách PR mã và PR lời để golden còn nghĩa). Vượt có lý do: dòng `Ngoại lệ cỡ PR: <lý do>` trong mô tả | — |

Test của chính các cửa: `web/lib/kiem-luat-web.test.mjs`, `web/lib/kiem-ngan-sach.test.mjs`,
`engine/tests/test_harness_migration.py`, `engine/tests/test_harness_mo_ta_pr.py` — mỗi cửa có ca dựng lại đúng lỗi của PR #449.

Cửa mô tả PR chỉ kiểm CÓ bằng chứng, không kiểm bằng chứng ĐÚNG — phần đó là việc của người soát (đợt 2, skill `soat-pr`).

### Chạy trước khi đẩy

```bash
bash scripts/harness/truoc-khi-day.sh             # cửa của vùng đã đụng (engine / web / supabase)
bash scripts/harness/truoc-khi-day.sh --build     # thêm build web + ngân sách
bash scripts/harness/truoc-khi-day.sh --e2e       # thêm cửa bố cục (cần engine + web chạy được)
MO_TA=mo_ta.md bash scripts/harness/truoc-khi-day.sh   # thêm kiểm mô tả PR
```

### Thêm một cửa

Lỗi lọt qua CI → (1) viết test dựng lại đúng lỗi, thấy đỏ; (2) viết cửa tổng quát cho loại lỗi đó; (3) đo trên `main`, ghi
nợ cũ có tên vào sổ; (4) thêm dòng vào bảng trên; (5) nối vào CI và `truoc-khi-day.sh`.

## Đợt 2 — soát độc lập (đang chạy)

Cửa đợt 1 kiểm được CÓ bằng chứng; đợt 2 lo phần máy không tự kết luận được: bằng chứng có ĐÚNG không, giao diện trông ra sao.

| Phần | Tệp | Làm gì |
| --- | --- | --- |
| Skill soát PR | `.claude/skills/soat-pr/SKILL.md` | Chạy trong phiên con tách riêng (`context: fork`), chỉ nhận số PR: đọc diff + mô tả, thử BÁC từng tuyên bố bằng phép đo của mình (chạy test được trỏ, lật ngược thay đổi xem test có đỏ không, đo lại số), xem ảnh chụp, đối chiếu luật theo vùng diff đụng. Trả bảng ĐÚNG / SAI / CHƯA ĐO + kết luận merge. Không sửa mã, không đẩy, không bình luận GitHub. AICoworker làm theo cùng các bước bằng tay. |
| Ảnh chụp trang | `web/e2e/anh-chup.spec.ts` (danh sách trang: `web/e2e/trang-chinh.ts`) | Job `e2e` chụp 23 trang chính ở 390 và 1280px từ đầu trang tới ~6 màn hình (JPEG) + `index.html` hai cột, tải lên artifact `anh-chup-trang` (luôn tải, kể cả khi e2e đỏ; giữ 14 ngày). Không so ảnh — để người soát nhìn thật. |
| Hook trước `git push` | `.claude/settings.json` → `scripts/harness/hook-truoc-push.sh` | Lệnh Bash có `git push` → chạy `truoc-khi-day.sh`, đỏ → chặn lượt đẩy (mã 2) và đưa báo cáo lại cho phiên. Bỏ qua có chủ ý: `BO_QUA_HARNESS=1` trong lệnh đẩy + ghi lý do ở mục "Chưa kiểm được". Phiên chưa có `engine/.venv` thì cửa engine có thể đỏ vì thiếu môi trường. |
| Sổ lỗi lọt | `docs/harness/LOI-LOT.md` | Mỗi lỗi lọt qua CI một dòng: vì sao không thấy, cửa nào được thêm (hoặc "chưa tự động" + ai soát thay). Dựng ngược 10 lỗi từ 2026-11 tới nay. |
| Cửa đồng hồ trong hàm | `engine/tests/test_harness_dong_ho.py` | Lỗi lọt CD-C3: cấm đọc đồng hồ qua `datetime` import trong thân hàm (`engine/app`) — bộ đóng băng của golden không với tới. |

Khi nào soát: trước khi merge mọi PR do agent viết (`/soat-pr <số>` hoặc gọi skill). Người soát phát hiện lỗi lẽ ra cửa
phải bắt → thêm dòng vào sổ lỗi lọt và viết cửa.

## Đợt 3 — chỉ dẫn theo vùng (chưa làm, cần duyệt riêng)

Tách `CLAUDE.md` gốc thành phần chung ngắn + `CLAUDE.md` theo thư mục + bảng quyết định mỗi mục một tệp; `AGENTS.md`
cho AICoworker trỏ cùng nguồn. Làm khi không có PR nào đang mở.

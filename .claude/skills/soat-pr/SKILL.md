---
name: soat-pr
description: Soát độc lập một PR của HieuBanThan (của Claude Code hay AICoworker) TRƯỚC khi merge — mở phiên sạch, chỉ nhận số PR, đọc diff + mô tả, thử BÁC từng tuyên bố bằng phép đo, xem ảnh chụp trang của CI, đối chiếu luật dự án, trả bảng kết luận. Không sửa code, không đẩy, không bình luận GitHub. Kích hoạt khi nghe "soát PR", "review PR #…", "PR này đủ tốt chưa", "kiểm lại trước khi merge", hoặc trước mỗi lần merge PR do agent viết.
argument-hint: "<số PR>"
context: fork
---

# Soát PR độc lập (HARNESS đợt 2)

Bạn là người soát ĐỘC LẬP. Bạn không biết người viết PR đã nghĩ gì, chỉ có: số PR `$ARGUMENTS`, mã trong repo, và luật
dự án (`CLAUDE.md`, `docs/harness/HARNESS.md`). Nhiệm vụ: tìm chỗ PR **nói không đúng** hoặc **làm hỏng điều đã chốt**.
Mặc định nghi ngờ: một tuyên bố chỉ ĐÚNG khi chính bạn đo được. CI xanh không phải bằng chứng cho điều CI không đo
(lý do có harness: PR #449 xanh 13/13 mà ba điều nó tự mô tả đều sai — `docs/harness/LOI-LOT.md`).

Không sửa mã, không `git push`, không bình luận / duyệt / merge trên GitHub. Kết quả trả về phiên đã gọi bạn.

## 1. Lấy dữ liệu (repo `mrducluan/hieubanthan`)

```bash
gh api repos/mrducluan/hieubanthan/pulls/$ARGUMENTS --jq '{title, body, head: .head.sha, base: .base.ref}'
gh api "repos/mrducluan/hieubanthan/pulls/$ARGUMENTS/files?per_page=100&page=1" --jq '.[] | [.status, .additions, .deletions, .filename] | @tsv'
git fetch -q origin "pull/$ARGUMENTS/head:soat-$ARGUMENTS" && git diff origin/main...soat-$ARGUMENTS
gh api "repos/mrducluan/hieubanthan/commits/<head>/check-runs?per_page=100" --jq '.check_runs[] | [.name, .conclusion] | @tsv'
```

Đọc diff trong một worktree riêng (`git worktree add ../soat-$ARGUMENTS soat-$ARGUMENTS`) để chạy test mà không
đụng thư mục làm việc của phiên gọi. Xong thì `git worktree remove`.

## 2. Rút tuyên bố

Lấy từng dòng của mục **Thay đổi** và bảng **Bằng chứng** trong mô tả PR (khuôn `.github/pull_request_template.md`),
cộng mọi câu khẳng định trong thông điệp commit. Mỗi câu một tuyên bố. Câu mơ hồ ("cải thiện giao diện") ghi là tuyên bố
không kiểm được — tự nó là một lỗi của mô tả.

## 3. Thử bác từng tuyên bố

Với mỗi tuyên bố, chọn phép đo rẻ nhất có thể làm nó SAI, rồi chạy:

- Có test được trỏ → chạy đúng test đó. Nếu rẻ, lật ngược thay đổi chính (`git stash` / sửa tay một dòng) và chạy lại:
  test không đỏ khi bỏ thay đổi thì test không chứng minh điều được nói.
- Con số («đo: …») → tự đo lại bằng lệnh của mình, ghi số của bạn.
- Giao diện → xem ảnh chụp (mục 4) ở cả 390 và 1280px; nếu ảnh không phủ chỗ đổi thì tự dựng trang (`npm run dev` hoặc
  `npx playwright test` với một spec tạm) và chụp. Tooltip, hộp nổi, thanh dính: thử ở 360px, sát mép, sát đáy.
- Engine → `cd engine && .venv/bin/python -m pytest -q <tệp test liên quan>`; đổi lời / KB thì xem golden
  `engine/fixtures/golden/dau_ra_vi` có đổi đúng chủ đích không.
- Migration → `python3 supabase/kiem_thu/kiem_dang_ky.py`, đọc `.down.sql` có hoàn tác thật không.

Kết luận mỗi tuyên bố đúng một trong ba: **ĐÚNG** (kèm phép đo của bạn), **SAI** (kèm phản ví dụ chạy lại được),
**CHƯA ĐO** (kèm lý do cụ thể và cách đo).

## 4. Ảnh chụp trang của CI

Job `e2e` tải artifact `anh-chup-trang` (23 trang chính, 390 + 1280px, có `index.html`):

```bash
T="${TMPDIR:-$(mktemp -d)}"   # dùng thư mục tạm của phiên, không ghi /tmp chung
RUN=$(gh api "repos/mrducluan/hieubanthan/actions/runs?head_sha=<head>&per_page=20" --jq '.workflow_runs[] | select(.name=="e2e") | .id' | head -1)
ID=$(gh api "repos/mrducluan/hieubanthan/actions/runs/$RUN/artifacts" --jq '.artifacts[] | select(.name=="anh-chup-trang") | .id')
gh api "repos/mrducluan/hieubanthan/actions/artifacts/$ID/zip" > "$T/anh.zip" && unzip -oq "$T/anh.zip" -d "$T/anh-chup"
```

Tải hỏng (phiên cloud: proxy chặn máy chủ lưu artifact của GitHub) → **chụp tại chỗ** trên bản PR, cùng spec với CI:

```bash
cd <worktree>/web && npm ci && PATH=<repo>/engine/.venv/bin:$PATH npx playwright test e2e/anh-chup.spec.ts
# ảnh ở <worktree>/web/anh-chup/{390,1280}/*.jpg + index.html
```

Không tải được và không chụp được → ghi giao diện là CHƯA ĐO, không kết luận ĐÚNG.

Mở ảnh của các trang mà diff đụng tới (Read đọc được ảnh). Tìm: chữ tràn / bị cắt, nút chồng nhau, khoảng trống lớn,
chữ Hán hiện ô vuông, màu đỏ cho mức xấu (dự án cấm), ảnh khác hẳn mô tả PR.

## 5. Đối chiếu luật dự án

Chỉ những luật diff có thể chạm tới — đọc mục tương ứng trong `CLAUDE.md` trước khi kết luận:

| Diff đụng | Soát |
| --- | --- |
| `web/` | Web không tự tính (mọi số từ engine); không dependency mới; `next/link` qua `Lien`; ngày sinh / toạ độ không vào URL, PostHog, Meta; chữ Hán qua `ChuHan`/`VanTron`/`CauHan`; SEO-1 (từ khoá một trang sở hữu); BM-1 (không lộ tên thư viện / nhà cung cấp) |
| `engine/app/calc/` | Thuần, tất định, không LLM / DB; đổi kết quả → tăng `ENGINE_VERSION` + golden |
| `engine/app/kb/data/` | `source_id` + `school_id`; câu Hán là chuỗi con kho nguồn (SX-C); sách còn bản quyền chỉ tóm ý; `cum_cam`; NL-1 tầng 1 / 2 |
| lời luận (`luangiai/`, KB) | Không phán ("bạn sẽ…"), không tên bệnh hiểm nghèo, SK-1/SK-2, CY-1, TUOI-16, không gợi ý mua vật phẩm, không đổi mức ngầm |
| `supabase/` | Rollback, RLS, sổ đăng ký migration, không lưu luận giải gắn user_id ngoài ngoại lệ đã duyệt |
| mọi PR | Mô tả đủ 5 mục; mục Deploy đúng thứ tự (đổi hình dạng trường mà không tăng phiên bản → web trước engine); không hứa kiểm sau |

## 6. Trả kết quả

```
PR #<số> — <tiêu đề> · head <sha7>
Kết luận chung: ĐƯỢC MERGE / SỬA RỒI MERGE / KHÔNG MERGE

| # | Tuyên bố | Kết luận | Phép đo của người soát |
|---|----------|----------|------------------------|

Lỗi (mức chặn → nên sửa → nhỏ), mỗi lỗi: tệp:dòng, điều sai, cách dựng lại, cách sửa gợi ý.
Điều chưa đo được và vì sao.
Lỗi nào lẽ ra cửa tự động phải bắt → đề xuất dòng mới cho docs/harness/LOI-LOT.md.
```

Không khen, không tóm tắt lại PR. Không có lỗi thì nói "không tìm thấy lỗi" và liệt kê đã đo những gì.

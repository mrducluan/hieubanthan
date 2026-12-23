# Phối hợp AICoworker ↔ Claude Code

Tài liệu này chỉ giữ những điều **ít đổi**: quy ước làm chung, cách xem nhánh nào đang giữ vùng tệp nào, và thứ tự
phụ thuộc giữa các PR. Trạng thái CI, danh sách PR đang mở, số test xanh… **không chép vào đây** — chúng cũ đi sau vài
giờ; phiên nào cần thì hỏi thẳng GitHub (danh sách PR, check run của PR).

## 1. Quy ước làm chung (bắt buộc)

- **Không sửa chéo nhánh của nhau.** AICoworker không đẩy lên nhánh `claude/*`; Claude Code không đẩy lên nhánh
  `feat/*`, `fix/*`, `docs/*` của AICoworker khi chủ dự án chưa cho phép. Muốn sửa PR của bên kia: gộp nhánh đó vào
  nhánh của mình, sửa, mở PR mới ghi rõ "thay cho #…", để chủ dự án đóng PR cũ sau khi merge.
- Mỗi việc một nhánh tách từ `origin/main` mới nhất; trước khi mở PR thì cập nhật theo `main`.
- **Không đổi phép tính** mà không tăng `ENGINE_VERSION` (CLAUDE.md).
- **Kho nguồn cổ thư** (`engine/fixtures/nguon/`): chỉ nguyên văn sách công cộng, không dấu câu thời nay, có
  `source_id` + `school_id` + `ban`; chữ đọc bằng máy / AI giữ `can_doi_chieu: true` tới khi người đọc chữ Hán duyệt.
  Sửa chữ theo bản khắc thì sửa ở **script nạp** (bảng đính chính có ghi bản và đoạn), không chỉ sửa tay tệp JSON —
  nếu không, chạy lại script sẽ mất chữ đã sửa.
- **Sách hiện đại còn bản quyền**: chỉ quy tắc + số trang đối chiếu, lời tự viết, không chép nguyên văn (Kỷ luật Thép
  mục 1, KT-TT6). Không bao giờ ghi "đã thẩm định" khi chuyên gia chưa đọc (EEAT-1).
- **Không lộ nội bộ** (BM-1): không đường dẫn máy cá nhân, tên máy, tên kho dữ liệu cục bộ trong tệp đưa lên GitHub —
  kể cả trong test.
- **Harness (bắt buộc từ 2026-12-06)**: trước khi đẩy chạy `bash scripts/harness/truoc-khi-day.sh` (thêm `--build`
  khi đụng phông / CSS / bố cục gốc, `--e2e` khi đụng giao diện); mô tả PR theo `.github/pull_request_template.md` —
  mỗi tuyên bố trỏ tới test hoặc số đo, chưa kiểm thì ghi mục "Chưa kiểm được", không viết "sẽ được xác nhận trên CI".
  Sổ nợ (`web/scripts/luat-web-no.json`, `web/e2e/no-bo-cuc.json`, `web/ngan-sach.json`) chỉ được giảm. Chi tiết:
  `docs/harness/HARNESS.md`.
- **Soát độc lập (đợt 2)**: PR nào cũng được soát theo `.claude/skills/soat-pr/SKILL.md` trước khi merge — người soát
  thử bác từng dòng bảng Bằng chứng và xem ảnh chụp trang (artifact `anh-chup-trang` của job `e2e`). Viết bảng Bằng
  chứng sao cho một người không biết gì về phiên làm việc chạy lại được. Lỗi lọt ghi vào `docs/harness/LOI-LOT.md`.
- **PR lời phải nhỏ (từ 2026-12-23)**: tối đa 100 câu lời mới / đổi một PR, không trộn với sửa mã engine — cửa
  `scripts/harness/kiem_co_pr.py` chạy ở mọi PR. Lô lớn thì chia, hoặc ghi `Ngoại lệ cỡ PR: <lý do>` trong mô tả.
- **Mô tả PR nói đúng phạm vi**: nguồn mới không "giải đáp" một quyết định đang treo nếu sách đó không bàn đúng câu
  hỏi ấy (vd sách phái Tam Hợp về phân kim không phải căn cứ cho ngưỡng kiêm hướng Huyền Không — PT-NG3).

## 2. Vùng tệp hay đụng nhau

Trước khi mở nhánh mới, xem nhánh đang mở nào sửa cùng tệp:

```bash
git fetch origin
git diff --name-only origin/main...origin/<nhánh>
```

Các tệp **nhiều nhánh cùng sửa** (xung đột gần như chắc chắn nếu merge song song) — gom thay đổi vào một PR, hoặc merge
lần lượt và cập nhật nhánh sau theo `main` trước khi merge:

| Tệp | Vì sao hay đụng |
| --- | --- |
| `engine/app/kb/do_tin.py` + `docs/DO-TIN-KHO-TRI-THUC.md` | Mọi tệp KB mới phải vào sổ độ tin; báo cáo dựng lại bằng `scripts/do_tin_kb.py` |
| `engine/fixtures/golden/dau_ra_vi/*` + `engine/app/kb/data/ngay_cap_nhat.json` | Golden đầu ra / sổ ngày sinh lại sau mỗi lần đổi lời — sinh lại SAU khi cập nhật theo `main`, đừng gộp tay |
| `engine/app/kb/data/phongthuy_huyen_khong.json` | Nhiều đợt nguồn Huyền Không cùng ghi |
| `CLAUDE.md` (bảng "Quyết định đã chốt") | Mỗi PR thêm một dòng ở cuối bảng |

## 3. Thứ tự phụ thuộc

PR xếp chồng (nhánh sau gối lên nhánh trước) phải ghi rõ ở đầu mô tả: "**cần merge #… trước**". Khi PR gốc được sửa
hoặc thay bằng PR khác, PR xếp chồng phải cập nhật theo bản đã merge (lấy tệp chung từ `main`, không giữ bản cũ).

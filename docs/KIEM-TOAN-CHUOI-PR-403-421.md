# Kiểm toán độc lập chuỗi PR `#403–#421` & Tổng kết 4 đợt nâng cấp (`#423–#426`)

> Ngày kiểm toán: `2026-12-02` · Mốc đối chiếu: `origin/main@8c06e848`

## 1. Bốn PR nâng cấp đã triển khai & xác minh (RED→GREEN + Playwright E2E)

| Đợt | PR | Nhánh | Nội dung chính | Kiểm thử xác minh |
|---|---|---|---|---|
| **Đợt 1 (P0+P1)** | `#423` | `fix/audit-p0-p1-hotfixes` | Đính chính thứ tự deploy `#421` (web trước engine); gỡ bom giao thừa UTC/VN (`test_thanso_chan_dung`, `dong_thuan_thong_ke`, `phongthuy_hoi_gi`) + AST guard; khoá đủ 8 cổng `kiem_pr_kb` vào CI `pytest`; vá race condition/`AbortController`/lưu bài qua 0h VN ở `LuanGiaiToanBo`, `CachDoc`, `ThuatNgu`. | Full `pytest` **13.464 passed** (0 lệch golden), `kiem_pr_kb --all --tan-suat 1000` ĐẠT, `npm test` 133/133, `typecheck` 0 lỗi, Playwright E2E prod **23/23 passed**. |
| **Đợt 2 (Engine & Test)** | `#424` | `fix/audit-wave2-engine-tests` | Vá dead branch `phep == "the_quai"` ở `phongthuy_tham_thi_trach_van.py`; vá lỗi `all(()) == True` với Thổ ở `battu_bo_chu.py`; xoá cảnh báo FastAPI `Duplicate Operation ID` ở `quan_tri_api.py`; diệt Mutation 4 (tháng Sửu) & Mutation 5 (`_ve_cua_ban`); phủ `"cham"` & ngày biên 29/02, 31/12; khoá khớp 1-1 `THU_TU_CHUONG_HOI ↔ CHUONG`; hạ `TRAN_DINH_TUVI` về **190.000 B**; thêm E2E Bát tự SAO-2. | Targeted + golden **91 passed**, Mutation 4 & 5 = **CAUGHT**, 0 Duplicate OpID warnings, Playwright E2E prod `sao-2.spec.ts` **7/7 passed**. |
| **Đợt 3 (UI/UX & An toàn)** | `#425` | `feat/audit-wave3-ux-safety` | Audit UI khối `CachDoc.tsx` theo `better-interface` & `better-ui`, chấm điểm 3 phương án mockup và chọn **Phương án B (Quiet Editorial Stack, 9.3/10)**: concentric radius 20/12px, vạch trái theo `so_voi_muc` + chấm/nhãn (WCAG 1.4.1), nút `"Đọc trước"` & `"Thử lại"` ≥ 44px mobile (WCAG 2.5.8), chữ Hán đi qua `<CauHan lang="zh-Hant">`, ưu tiên BT-DC > tự học, `tachSach` bắt `"; nên "`; siết bộ lọc thẻ người lớn `<16` tuổi (`_la_the_nguoi_lon`). | Engine `pytest` **38/38 passed** (0 lệch golden), `npm test` 133/133, `typecheck` 0 lỗi, Playwright E2E prod `cach-doc.spec.ts` **3/3 passed** (đo thật `CauHan` & nút ≥ 44px ở 390px). |
| **Đợt 4 (Vệ sinh & Docs)** | `#426` | `docs/audit-wave4-sync` | Đồng bộ `PROJECT_STATE.yaml`, lưu tài liệu kiểm toán này vào `docs/`, rà PR `#402` và lập danh sách 9 PR cũ đã bị thay thế chờ chủ dự án xác nhận đóng. | Kiểm định cấu trúc YAML & diff sạch. |

## 2. Danh sách 9 PR cũ đã bị thay thế trên `main` (chờ chủ dự án duyệt đóng)

Các PR dưới đây đã được gộp toàn bộ nội dung (và nâng cấp sạch hơn) vào `#405` và `#415` trên `main`, không nên merge lại:

- **Đã bị thay thế bởi `#405` (Đợt 2 — khuôn chung `can_cu_sach`):** `#391`, `#396`, `#397`, `#399`, `#400`.
- **Đã bị thay thế bởi `#415` (Đợt 3 — Kỳ Môn + Tam Yếu + 8 cổng `kiem_pr_kb`):** `#406`, `#408`, `#409`, `#414`.

Lệnh đóng nhanh (chạy khi chủ dự án đồng ý):

```bash
for n in 391 396 397 399 400 406 408 409 414; do
  gh pr close "$n" --repo mrducluan/hieubanthan --comment "Đã được thay thế bởi #405 / #415 trên main (rà soát kiểm toán 2026-12-02)."
done
```

## 3. Đánh giá PR `#402` (*Đối tinh tầm ngẫu*, `+627 / -1`, 6 tệp)

- Là tính năng độc lập (8 cặp sao đôi + Giáp cung ±1 + Tá cung mở khoá trên `/tu-vi`), **chưa** nằm trong `#405` hay `#415`.
- Cần rebase lên `main` mới nhất (sau khi merge `#423–#425`), chạy qua đủ 8 cổng `kiem_pr_kb --all --tan-suat 1000` và kiểm tra ngân sách dung lượng `TRAN_DINH_TUVI = 190.000 B` trước khi quyết định merge.

# Độ phơi của kho tri thức

> Dựng bằng `engine/scripts/do_phoi_kb.py` — KHÔNG sửa tay. Mỗi câu KB được đếm số bài luận mẫu nó hiện ra.
> Ngày xem cố định 2026-11-10, bộ lá `fixtures/golden/lasotuvi_1000.json`. Câu dưới 6 âm tiết
> (nhãn, tên mục) không đo. Tệp không có trong bảng = chưa có bộ chạy, KHÔNG phải "không hiện".

Tầng: **nhiều** = hiện ở ≥ 5 % bài · **vừa** = ≥ 0,5 % · **hiếm** = có hiện · **không hiện** = 0 bài.
Soát theo tầng: nhiều → hai lượt độc lập; vừa → một lượt; hiếm → một lượt, mẫu nhỏ; không hiện → không soát,
xem là KB thừa hay engine thiếu nhánh.

## Luận giải Tử vi — 1000 bài (150 bài cho trẻ chưa đủ 16 tuổi)

| Tệp | Câu đo | Nhiều | Vừa | Hiếm | Không hiện | 80 % lượt hiện nằm ở | Câu ngắn (không đo) |
|---|---|---|---|---|---|---|---|
| `tuvi_doi_song_kb.json` | 1664 | 643 | 584 | 95 | 342 | 491 câu | 55 |
| `tuvi_luan_hoi_kb.json` | 501 | 388 | 26 | 4 | 83 | 208 câu | 327 |
| `tuvi_y_bo_sung.json` | 825 | 200 | 89 | 18 | 518 | 135 câu | 1153 |
| `tuvi_sach_ghi.json` | 1146 | 143 | 508 | 87 | 408 | 312 câu | 1576 |
| `chu_y_kb.json` | 245 | 24 | 9 | 2 | 210 | 12 câu | 260 |
| `suc_khoe_kb.json` | 51 | 23 | 4 | 0 | 24 | 10 câu | 116 |
| `tuvi_phi_hoa_kb.json` | 677 | 161 | 78 | 9 | 429 | 104 câu | 231 |
| `tuvi_sao_luu_kb.json` | 21 | 21 | 0 | 0 | 0 | 16 câu | 8 |
| `sao_han_kb.json` | 53 | 1 | 1 | 1 | 50 | 1 câu | 2 |
| `tuvi_trung_chau_cung.json` | 1322 | 660 | 285 | 126 | 251 | 410 câu | 5215 |
| `tuvi_kb.json` | 618 | 11 | 0 | 1 | 606 | 7 câu | 290 |
| `tuvi_cach_cuc.json` | 375 | 1 | 2 | 1 | 371 | 1 câu | 277 |

### Hộp bị bộ lọc Tầng 2 bỏ lúc chạy — bài người lớn: 0 lượt, 0 loại hộp

### Hộp bị bộ lọc Tầng 2 bỏ lúc chạy — bài cho trẻ chưa đủ 16 tuổi: 0 lượt, 0 loại hộp

## Luận giải Bát tự — 1000 bài (150 bài cho trẻ chưa đủ 16 tuổi)

| Tệp | Câu đo | Nhiều | Vừa | Hiếm | Không hiện | 80 % lượt hiện nằm ở | Câu ngắn (không đo) |
|---|---|---|---|---|---|---|---|
| `battu_doi_song_kb.json` | 865 | 670 | 135 | 17 | 43 | 338 câu | 225 |
| `battu_luan_hoi_kb.json` | 103 | 99 | 4 | 0 | 0 | 54 câu | 51 |

### Hộp bị bộ lọc Tầng 2 bỏ lúc chạy — bài người lớn: 0 lượt, 0 loại hộp

### Hộp bị bộ lọc Tầng 2 bỏ lúc chạy — bài cho trẻ chưa đủ 16 tuổi: 0 lượt, 0 loại hộp

## Lá số Tử vi (an sao) — 1000 bài (150 bài cho trẻ chưa đủ 16 tuổi)

| Tệp | Câu đo | Nhiều | Vừa | Hiếm | Không hiện | 80 % lượt hiện nằm ở | Câu ngắn (không đo) |
|---|---|---|---|---|---|---|---|
| `tuvi_kb.json` | 618 | 340 | 0 | 0 | 278 | 102 câu | 290 |
| `tuvi_cach_cuc.json` | 375 | 115 | 230 | 19 | 11 | 126 câu | 277 |

## Trang kiến thức Tử vi (mỗi trang là một bài) — 243 bài (0 bài cho trẻ chưa đủ 16 tuổi)

| Tệp | Câu đo | Nhiều | Vừa | Hiếm | Không hiện | 80 % lượt hiện nằm ở | Câu ngắn (không đo) |
|---|---|---|---|---|---|---|---|
| `tuvi_kb.json` | 618 | 28 | 223 | 113 | 254 | 196 câu | 290 |
| `tuvi_cach_cuc.json` | 375 | 1 | 25 | 64 | 285 | 39 câu | 277 |

## Hỏi đáp Tử vi (mỗi câu trả lời là một bài) — 1556 bài (0 bài cho trẻ chưa đủ 16 tuổi)

| Tệp | Câu đo | Nhiều | Vừa | Hiếm | Không hiện | 80 % lượt hiện nằm ở | Câu ngắn (không đo) |
|---|---|---|---|---|---|---|---|
| `tuvi_kb.json` | 618 | 78 | 196 | 199 | 145 | 113 câu | 290 |
| `tuvi_cach_cuc.json` | 375 | 3 | 130 | 61 | 181 | 102 câu | 277 |
| `tuvi_sach_ghi.json` | 1146 | 0 | 43 | 592 | 511 | 303 câu | 1576 |
| `tuvi_luan_hoi_kb.json` | 501 | 3 | 18 | 156 | 324 | 58 câu | 327 |
| `tuvi_doi_song_kb.json` | 1664 | 7 | 274 | 710 | 673 | 391 câu | 55 |
| `chu_y_kb.json` | 245 | 1 | 46 | 51 | 147 | 44 câu | 260 |
| `suc_khoe_kb.json` | 51 | 0 | 10 | 21 | 20 | 12 câu | 116 |
| `sao_han_kb.json` | 53 | 0 | 2 | 34 | 17 | 17 câu | 2 |

## Hỏi đáp Bát tự (mỗi câu trả lời là một bài) — 811 bài (0 bài cho trẻ chưa đủ 16 tuổi)

| Tệp | Câu đo | Nhiều | Vừa | Hiếm | Không hiện | 80 % lượt hiện nằm ở | Câu ngắn (không đo) |
|---|---|---|---|---|---|---|---|
| `battu_kb.json` | 397 | 46 | 183 | 22 | 146 | 103 câu | 102 |
| `battu_sach_ghi.json` | 321 | 3 | 35 | 37 | 246 | 25 câu | 275 |
| `battu_doi_song_kb.json` | 865 | 3 | 168 | 175 | 519 | 153 câu | 225 |
| `battu_luan_hoi_kb.json` | 103 | 0 | 10 | 18 | 75 | 12 câu | 51 |
| `chu_y_kb.json` | 245 | 1 | 47 | 59 | 138 | 47 câu | 260 |
| `suc_khoe_kb.json` | 51 | 0 | 23 | 1 | 27 | 14 câu | 116 |


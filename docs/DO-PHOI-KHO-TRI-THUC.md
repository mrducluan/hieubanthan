# Độ phơi của kho tri thức

> Dựng bằng `engine/scripts/do_phoi_kb.py` — KHÔNG sửa tay. Mỗi câu KB được đếm số bài luận mẫu nó hiện ra.
> Ngày xem cố định 2026-11-10, bộ lá `fixtures/golden/lasotuvi_1000.json`. Câu dưới 6 âm tiết
> (nhãn, tên mục) không đo. Tệp không có trong bảng = chưa có bộ chạy, KHÔNG phải "không hiện".

Tầng: **nhiều** = hiện ở ≥ 5 % bài · **vừa** = ≥ 0,5 % · **hiếm** = có hiện · **không hiện** = 0 bài.
Soát theo tầng: nhiều → hai lượt độc lập; vừa → một lượt; hiếm → một lượt, mẫu nhỏ; không hiện → không soát,
xem là KB thừa hay engine thiếu nhánh.

## Luận giải Tử vi — 1000 bài (150 bài cho trẻ chưa đủ 16 tuổi)

| Tệp | Câu đo | Nhiều | Vừa | Hiếm | Không hiện | 80 % lượt hiện nằm ở | Câu ngắn (không đo) | Câu hiện trong chương trả Sao |
|---|---|---|---|---|---|---|---|---|
| `tuvi_doi_song_kb.json` | 1664 | 648 | 579 | 95 | 342 | 494 câu | 55 | 1173 |
| `tuvi_luan_hoi_kb.json` | 509 | 390 | 29 | 5 | 85 | 209 câu | 327 | 424 |
| `tuvi_y_bo_sung.json` | 825 | 195 | 93 | 17 | 520 | 136 câu | 1146 | 230 |
| `tuvi_sach_ghi.json` | 1146 | 143 | 508 | 87 | 408 | 311 câu | 1576 | 624 |
| `chu_y_kb.json` | 246 | 24 | 9 | 2 | 211 | 11 câu | 259 | 35 |
| `suc_khoe_kb.json` | 50 | 23 | 5 | 0 | 22 | 10 câu | 115 | 28 |
| `tuvi_phi_hoa_kb.json` | 715 | 142 | 104 | 18 | 451 | 94 câu | 234 | 264 |
| `tuvi_sao_luu_kb.json` | 129 | 123 | 4 | 1 | 1 | 65 câu | 13 | 128 |
| `sao_han_kb.json` | 54 | 1 | 1 | 1 | 51 | 1 câu | 1 | 2 |
| `tuvi_trung_chau_cung.json` | 1322 | 660 | 274 | 112 | 276 | 409 câu | 5215 | 1046 |
| `tuvi_trung_chau_60_tinh_he.json` | 184 | 36 | 82 | 2 | 64 | 43 câu | 438 | 36 |
| `tuvi_phi_hoa_luong_672.json` | 1162 | 34 | 111 | 28 | 989 | 78 câu | 3991 | 149 |
| `tuvi_tu_van_thai_tue.json` | 23 | 17 | 2 | 0 | 4 | 11 câu | 3 | 19 |
| `tuvi_kb.json` | 618 | 11 | 0 | 1 | 606 | 7 câu | 290 | 11 |
| `tuvi_cach_cuc.json` | 375 | 1 | 2 | 1 | 371 | 1 câu | 277 | 1 |

### Hộp bị bộ lọc Tầng 2 bỏ lúc chạy — bài người lớn: 0 lượt, 0 loại hộp

### Hộp bị bộ lọc Tầng 2 bỏ lúc chạy — bài cho trẻ chưa đủ 16 tuổi: 0 lượt, 0 loại hộp

## Luận giải Bát tự — 1000 bài (150 bài cho trẻ chưa đủ 16 tuổi)

| Tệp | Câu đo | Nhiều | Vừa | Hiếm | Không hiện | 80 % lượt hiện nằm ở | Câu ngắn (không đo) | Câu hiện trong chương trả Sao |
|---|---|---|---|---|---|---|---|---|
| `battu_doi_song_kb.json` | 868 | 671 | 137 | 17 | 43 | 340 câu | 225 | 733 |
| `battu_luan_hoi_kb.json` | 104 | 100 | 4 | 0 | 0 | 55 câu | 51 | 104 |
| `battu_trich_thien_tuy_bo_chu.json` | 113 | 19 | 26 | 0 | 68 | 24 câu | 169 | 38 |
| `battu_thien_ly_menh_cao.json` | 41 | 21 | 7 | 4 | 9 | 16 câu | 11 | 28 |

### Hộp bị bộ lọc Tầng 2 bỏ lúc chạy — bài người lớn: 0 lượt, 0 loại hộp

### Hộp bị bộ lọc Tầng 2 bỏ lúc chạy — bài cho trẻ chưa đủ 16 tuổi: 0 lượt, 0 loại hộp

## Lá số Tử vi (an sao) — 1000 bài (150 bài cho trẻ chưa đủ 16 tuổi)

| Tệp | Câu đo | Nhiều | Vừa | Hiếm | Không hiện | 80 % lượt hiện nằm ở | Câu ngắn (không đo) | Câu hiện trong chương trả Sao |
|---|---|---|---|---|---|---|---|---|
| `tuvi_kb.json` | 618 | 340 | 0 | 0 | 278 | 102 câu | 290 | — |
| `tuvi_cach_cuc.json` | 375 | 115 | 230 | 19 | 11 | 126 câu | 277 | — |

## Trang kiến thức Tử vi (mỗi trang là một bài) — 243 bài (0 bài cho trẻ chưa đủ 16 tuổi)

| Tệp | Câu đo | Nhiều | Vừa | Hiếm | Không hiện | 80 % lượt hiện nằm ở | Câu ngắn (không đo) | Câu hiện trong chương trả Sao |
|---|---|---|---|---|---|---|---|---|
| `tuvi_kb.json` | 618 | 28 | 223 | 113 | 254 | 196 câu | 290 | — |
| `tuvi_cach_cuc.json` | 375 | 1 | 25 | 64 | 285 | 39 câu | 277 | — |

## Hỏi đáp Tử vi (mỗi câu trả lời là một bài) — 1556 bài (0 bài cho trẻ chưa đủ 16 tuổi)

| Tệp | Câu đo | Nhiều | Vừa | Hiếm | Không hiện | 80 % lượt hiện nằm ở | Câu ngắn (không đo) | Câu hiện trong chương trả Sao |
|---|---|---|---|---|---|---|---|---|
| `tuvi_kb.json` | 618 | 78 | 196 | 199 | 145 | 113 câu | 290 | — |
| `tuvi_cach_cuc.json` | 375 | 3 | 130 | 61 | 181 | 102 câu | 277 | — |
| `tuvi_sach_ghi.json` | 1146 | 0 | 43 | 592 | 511 | 303 câu | 1576 | — |
| `tuvi_luan_hoi_kb.json` | 509 | 3 | 18 | 157 | 331 | 58 câu | 327 | — |
| `tuvi_doi_song_kb.json` | 1664 | 7 | 274 | 711 | 672 | 391 câu | 55 | — |
| `chu_y_kb.json` | 246 | 1 | 46 | 50 | 149 | 43 câu | 259 | — |
| `suc_khoe_kb.json` | 50 | 0 | 10 | 21 | 19 | 12 câu | 115 | — |
| `sao_han_kb.json` | 54 | 0 | 2 | 34 | 18 | 17 câu | 1 | — |

## Hỏi đáp Bát tự (mỗi câu trả lời là một bài) — 811 bài (0 bài cho trẻ chưa đủ 16 tuổi)

| Tệp | Câu đo | Nhiều | Vừa | Hiếm | Không hiện | 80 % lượt hiện nằm ở | Câu ngắn (không đo) | Câu hiện trong chương trả Sao |
|---|---|---|---|---|---|---|---|---|
| `battu_kb.json` | 397 | 46 | 183 | 22 | 146 | 103 câu | 102 | — |
| `battu_sach_ghi.json` | 324 | 3 | 39 | 35 | 247 | 27 câu | 272 | — |
| `battu_doi_song_kb.json` | 868 | 3 | 168 | 175 | 522 | 153 câu | 225 | — |
| `battu_luan_hoi_kb.json` | 104 | 0 | 10 | 18 | 76 | 12 câu | 51 | — |
| `chu_y_kb.json` | 246 | 1 | 47 | 57 | 141 | 47 câu | 259 | — |
| `suc_khoe_kb.json` | 50 | 0 | 24 | 2 | 24 | 15 câu | 115 | — |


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
| `tuvi_doi_song_kb.json` | 1664 | 546 | 673 | 99 | 346 | 508 câu | 55 | 1175 |
| `tuvi_luan_hoi_kb.json` | 589 | 372 | 109 | 11 | 97 | 208 câu | 416 | 492 |
| `tuvi_y_bo_sung.json` | 825 | 156 | 128 | 19 | 522 | 129 câu | 1146 | 228 |
| `tuvi_sach_ghi.json` | 1146 | 139 | 495 | 101 | 411 | 297 câu | 1576 | 621 |
| `chu_y_kb.json` | 246 | 23 | 11 | 1 | 211 | 12 câu | 259 | 35 |
| `suc_khoe_kb.json` | 50 | 23 | 5 | 0 | 22 | 10 câu | 115 | 28 |
| `tuvi_phi_hoa_kb.json` | 715 | 123 | 121 | 20 | 451 | 86 câu | 238 | 264 |
| `tuvi_sao_luu_kb.json` | 129 | 110 | 17 | 1 | 1 | 63 câu | 13 | 128 |
| `sao_han_kb.json` | 54 | 1 | 1 | 2 | 50 | 1 câu | 1 | 2 |
| `tuvi_trung_chau_cung.json` | 1322 | 623 | 299 | 111 | 289 | 403 câu | 5215 | 1033 |
| `tuvi_trung_chau_60_tinh_he.json` | 184 | 34 | 85 | 1 | 64 | 54 câu | 438 | 36 |
| `tuvi_phi_hoa_luong_672.json` | 1162 | 17 | 127 | 30 | 988 | 75 câu | 3991 | 150 |
| `tuvi_tu_van_thai_tue.json` | 23 | 17 | 2 | 0 | 4 | 11 câu | 3 | 19 |
| `hoan_canh_kb.json` | 504 | 108 | 67 | 3 | 326 | 82 câu | 154 | 177 |
| `tuoi_cao_kb.json` | 861 | 317 | 179 | 15 | 350 | 199 câu | 263 | 471 |
| `tuvi_kb.json` | 618 | 9 | 2 | 1 | 606 | 6 câu | 290 | 11 |
| `tuvi_cach_cuc.json` | 375 | 1 | 2 | 1 | 371 | 1 câu | 277 | 1 |

### Hộp bị bộ lọc Tầng 2 bỏ lúc chạy — bài người lớn: 0 lượt, 0 loại hộp

### Hộp bị bộ lọc Tầng 2 bỏ lúc chạy — bài cho trẻ chưa đủ 16 tuổi: 0 lượt, 0 loại hộp

## Luận giải Bát tự — 1000 bài (150 bài cho trẻ chưa đủ 16 tuổi)

| Tệp | Câu đo | Nhiều | Vừa | Hiếm | Không hiện | 80 % lượt hiện nằm ở | Câu ngắn (không đo) | Câu hiện trong chương trả Sao |
|---|---|---|---|---|---|---|---|---|
| `battu_doi_song_kb.json` | 868 | 628 | 180 | 15 | 45 | 356 câu | 225 | 738 |
| `battu_luan_hoi_kb.json` | 117 | 92 | 24 | 0 | 1 | 57 câu | 51 | 116 |
| `battu_trich_thien_tuy_bo_chu.json` | 113 | 16 | 29 | 0 | 68 | 24 câu | 169 | 38 |
| `battu_thien_ly_menh_cao.json` | 41 | 12 | 16 | 4 | 9 | 15 câu | 11 | 28 |
| `battu_dieu_hau.json` | 170 | 0 | 159 | 11 | 0 | 116 câu | 366 | 170 |
| `hoan_canh_kb.json` | 504 | 114 | 64 | 4 | 322 | 82 câu | 154 | 182 |
| `tuoi_cao_kb.json` | 861 | 314 | 54 | 5 | 488 | 196 câu | 263 | 349 |

### Hộp bị bộ lọc Tầng 2 bỏ lúc chạy — bài người lớn: 0 lượt, 0 loại hộp

### Hộp bị bộ lọc Tầng 2 bỏ lúc chạy — bài cho trẻ chưa đủ 16 tuổi: 0 lượt, 0 loại hộp

## Lá số Tử vi (an sao) — 1000 bài (150 bài cho trẻ chưa đủ 16 tuổi)

| Tệp | Câu đo | Nhiều | Vừa | Hiếm | Không hiện | 80 % lượt hiện nằm ở | Câu ngắn (không đo) | Câu hiện trong chương trả Sao |
|---|---|---|---|---|---|---|---|---|
| `tuvi_kb.json` | 618 | 340 | 0 | 0 | 278 | 102 câu | 290 | — |
| `tuvi_cach_cuc.json` | 375 | 115 | 230 | 19 | 11 | 126 câu | 277 | — |
| `tuvi_cung_sao_menh_kb.json` | 6 | 5 | 0 | 0 | 1 | 3 câu | 3 | — |

## Trang kiến thức Tử vi (mỗi trang là một bài) — 243 bài (0 bài cho trẻ chưa đủ 16 tuổi)

| Tệp | Câu đo | Nhiều | Vừa | Hiếm | Không hiện | 80 % lượt hiện nằm ở | Câu ngắn (không đo) | Câu hiện trong chương trả Sao |
|---|---|---|---|---|---|---|---|---|
| `tuvi_kb.json` | 618 | 28 | 223 | 113 | 254 | 196 câu | 290 | — |
| `tuvi_cach_cuc.json` | 375 | 1 | 25 | 64 | 285 | 39 câu | 277 | — |
| `bo_sung_sao.json` | 476 | 56 | 25 | 395 | 0 | 28 câu | 126 | — |
| `bo_sung_cung.json` | 288 | 12 | 61 | 215 | 0 | 12 câu | 132 | — |
| `bo_sung_hoa_cung.json` | 2106 | 716 | 110 | 1280 | 0 | 546 câu | 1062 | — |
| `tuvi_co_thu.json` | 373 | 1 | 68 | 215 | 89 | 170 câu | 551 | — |
| `su_kien_kb.json` | 15 | 8 | 0 | 0 | 7 | 5 câu | 30 | — |

## Bản đồ 12 cung Tử vi — 1000 bài (150 bài cho trẻ chưa đủ 16 tuổi)

| Tệp | Câu đo | Nhiều | Vừa | Hiếm | Không hiện | 80 % lượt hiện nằm ở | Câu ngắn (không đo) | Câu hiện trong chương trả Sao |
|---|---|---|---|---|---|---|---|---|
| `tuvi_ban_do_kb.json` | 72 | 66 | 0 | 0 | 6 | 38 câu | 62 | — |

## Xem lá số 2 người (người kia ghép có hạt giống) — 1000 bài (150 bài cho trẻ chưa đủ 16 tuổi)

| Tệp | Câu đo | Nhiều | Vừa | Hiếm | Không hiện | 80 % lượt hiện nằm ở | Câu ngắn (không đo) | Câu hiện trong chương trả Sao |
|---|---|---|---|---|---|---|---|---|
| `tuvi_hai_nguoi_kb.json` | 299 | 135 | 154 | 4 | 6 | 126 câu | 15 | — |

## Lá số Bát tự — 1000 bài (150 bài cho trẻ chưa đủ 16 tuổi)

| Tệp | Câu đo | Nhiều | Vừa | Hiếm | Không hiện | 80 % lượt hiện nằm ở | Câu ngắn (không đo) | Câu hiện trong chương trả Sao |
|---|---|---|---|---|---|---|---|---|
| `battu_ngay_gio.json` | 244 | 0 | 204 | 40 | 0 | 158 câu | 360 | — |
| `battu_dieu_hau.json` | 170 | 0 | 48 | 2 | 120 | 35 câu | 366 | — |

## Bản đồ lá số Bát tự — 1000 bài (150 bài cho trẻ chưa đủ 16 tuổi)

| Tệp | Câu đo | Nhiều | Vừa | Hiếm | Không hiện | 80 % lượt hiện nằm ở | Câu ngắn (không đo) | Câu hiện trong chương trả Sao |
|---|---|---|---|---|---|---|---|---|
| `battu_ban_do_kb.json` | 153 | 131 | 7 | 0 | 15 | 67 câu | 61 | — |

## Trang kiến thức Bát tự (mỗi trang là một bài) — 20 bài (0 bài cho trẻ chưa đủ 16 tuổi)

| Tệp | Câu đo | Nhiều | Vừa | Hiếm | Không hiện | 80 % lượt hiện nằm ở | Câu ngắn (không đo) | Câu hiện trong chương trả Sao |
|---|---|---|---|---|---|---|---|---|
| `bo_sung_nhat_chu.json` | 434 | 434 | 0 | 0 | 0 | 139 câu | 444 | — |
| `bo_sung_thap_than.json` | 245 | 245 | 0 | 0 | 0 | 149 câu | 569 | — |

## Công cụ chủ doanh nghiệp (đội ngũ, bản cá nhân, lịch 12 tháng, góp vốn) — 832 bài (0 bài cho trẻ chưa đủ 16 tuổi)

| Tệp | Câu đo | Nhiều | Vừa | Hiếm | Không hiện | 80 % lượt hiện nằm ở | Câu ngắn (không đo) | Câu hiện trong chương trả Sao |
|---|---|---|---|---|---|---|---|---|
| `doanh_chu_lich_kb.json` | 32 | 29 | 1 | 0 | 2 | 16 câu | 8 | — |
| `doanh_chu_quan_ly_kb.json` | 154 | 134 | 14 | 6 | 0 | 71 câu | 22 | — |
| `doanh_chu_gop_von_kb.json` | 23 | 20 | 1 | 0 | 2 | 13 câu | 6 | — |

## Kỳ Môn — một lượt xem bàn (thời điểm, việc ngẫu nhiên có hạt giống) + danh mục trang — 1000 bài (150 bài cho trẻ chưa đủ 16 tuổi)

| Tệp | Câu đo | Nhiều | Vừa | Hiếm | Không hiện | 80 % lượt hiện nằm ở | Câu ngắn (không đo) | Câu hiện trong chương trả Sao |
|---|---|---|---|---|---|---|---|---|
| `ky_mon_kb.json` | 287 | 212 | 23 | 10 | 42 | 77 câu | 331 | — |
| `ky_mon_bi_kip_cuu_don.json` | 60 | 13 | 17 | 2 | 28 | 15 câu | 42 | — |
| `chuyen_nghia_kb.json` | 132 | 88 | 0 | 43 | 1 | 49 câu | 144 | — |

## Xem ngày, tuổi, năm — các trang một người xem (ngày, việc, năm ngẫu nhiên có hạt giống) — 1000 bài (150 bài cho trẻ chưa đủ 16 tuổi)

| Tệp | Câu đo | Nhiều | Vừa | Hiếm | Không hiện | 80 % lượt hiện nằm ở | Câu ngắn (không đo) | Câu hiện trong chương trả Sao |
|---|---|---|---|---|---|---|---|---|
| `hoang_lich_kb.json` | 189 | 126 | 28 | 2 | 33 | 59 câu | 709 | — |
| `tuoi_dan_gian_kb.json` | 22 | 18 | 0 | 0 | 4 | 11 câu | 28 | — |
| `nam_tong_quan_kb.json` | 47 | 6 | 20 | 17 | 4 | 9 câu | 17 | — |

## Nhà Tôi — một nhà 2–5 người ghép có hạt giống — 1000 bài (150 bài cho trẻ chưa đủ 16 tuổi)

| Tệp | Câu đo | Nhiều | Vừa | Hiếm | Không hiện | 80 % lượt hiện nằm ở | Câu ngắn (không đo) | Câu hiện trong chương trả Sao |
|---|---|---|---|---|---|---|---|---|
| `gia_dinh_kb.json` | 113 | 86 | 11 | 3 | 13 | 45 câu | 50 | — |

## Thời gian tới + Việc bạn định làm của một người — 1000 bài (150 bài cho trẻ chưa đủ 16 tuổi)

| Tệp | Câu đo | Nhiều | Vừa | Hiếm | Không hiện | 80 % lượt hiện nằm ở | Câu ngắn (không đo) | Câu hiện trong chương trả Sao |
|---|---|---|---|---|---|---|---|---|
| `tuoi_cao_kb.json` | 861 | 87 | 131 | 25 | 618 | 72 câu | 263 | — |
| `thoi_gian_lop_kb.json` | 35 | 27 | 2 | 0 | 6 | 19 câu | 14 | — |
| `ke_hoach_thang_kb.json` | 67 | 60 | 3 | 0 | 4 | 36 câu | 42 | — |
| `nhat_quan_kb.json` | 17 | 14 | 0 | 0 | 3 | 7 câu | 0 | — |

## Chân dung tổng hợp + Điểm giao thoa + thông báo đầu tháng của một người — 1000 bài (150 bài cho trẻ chưa đủ 16 tuổi)

| Tệp | Câu đo | Nhiều | Vừa | Hiếm | Không hiện | 80 % lượt hiện nằm ở | Câu ngắn (không đo) | Câu hiện trong chương trả Sao |
|---|---|---|---|---|---|---|---|---|
| `chan_dung_kb.json` | 88 | 85 | 2 | 0 | 1 | 47 câu | 18 | — |
| `giao_thoa_kb.json` | 39 | 16 | 11 | 5 | 7 | 9 câu | 39 | — |
| `nhat_quan_kb.json` | 17 | 14 | 0 | 0 | 3 | 8 câu | 0 | — |
| `push_sang_nay.json` | 19 | 6 | 1 | 1 | 11 | 4 câu | 36 | — |

## Hôm nay, Tuần này, Hôm nay của hai người, Đọc tiếp về bạn, thông báo buổi sáng — 1000 bài (150 bài cho trẻ chưa đủ 16 tuổi)

| Tệp | Câu đo | Nhiều | Vừa | Hiếm | Không hiện | 80 % lượt hiện nằm ở | Câu ngắn (không đo) | Câu hiện trong chương trả Sao |
|---|---|---|---|---|---|---|---|---|
| `goi_y_cheo_kb.json` | 92 | 79 | 3 | 0 | 10 | 50 câu | 54 | — |
| `tuan_hai_nguoi_kb.json` | 59 | 55 | 2 | 0 | 2 | 27 câu | 29 | — |
| `push_sang_nay.json` | 19 | 3 | 3 | 1 | 12 | 3 câu | 36 | — |

## Từ điển + từ điển ý định (mỗi lượt gọi của golden đầu ra là một bài) — 62 bài (0 bài cho trẻ chưa đủ 16 tuổi)

| Tệp | Câu đo | Nhiều | Vừa | Hiếm | Không hiện | 80 % lượt hiện nằm ở | Câu ngắn (không đo) | Câu hiện trong chương trả Sao |
|---|---|---|---|---|---|---|---|---|
| `tu_dien.json` | 259 | 0 | 259 | 0 | 0 | 208 câu | 801 | — |
| `y_dinh_chung.json` | 84 | 55 | 12 | 0 | 17 | 49 câu | 278 | — |

## Hỏi đáp Tử vi (mỗi câu trả lời là một bài) — 1556 bài (0 bài cho trẻ chưa đủ 16 tuổi)

| Tệp | Câu đo | Nhiều | Vừa | Hiếm | Không hiện | 80 % lượt hiện nằm ở | Câu ngắn (không đo) | Câu hiện trong chương trả Sao |
|---|---|---|---|---|---|---|---|---|
| `tuvi_kb.json` | 618 | 78 | 196 | 199 | 145 | 114 câu | 290 | — |
| `tuvi_cach_cuc.json` | 375 | 3 | 130 | 61 | 181 | 102 câu | 277 | — |
| `tuvi_sach_ghi.json` | 1146 | 0 | 35 | 591 | 520 | 313 câu | 1576 | — |
| `tuvi_luan_hoi_kb.json` | 587 | 3 | 17 | 145 | 422 | 48 câu | 413 | — |
| `tuvi_doi_song_kb.json` | 1664 | 7 | 268 | 717 | 672 | 391 câu | 55 | — |
| `chu_y_kb.json` | 246 | 1 | 48 | 49 | 148 | 43 câu | 259 | — |
| `suc_khoe_kb.json` | 50 | 0 | 10 | 21 | 19 | 12 câu | 115 | — |
| `sao_han_kb.json` | 54 | 0 | 2 | 34 | 18 | 17 câu | 1 | — |

## Hỏi đáp Bát tự (mỗi câu trả lời là một bài) — 811 bài (0 bài cho trẻ chưa đủ 16 tuổi)

| Tệp | Câu đo | Nhiều | Vừa | Hiếm | Không hiện | 80 % lượt hiện nằm ở | Câu ngắn (không đo) | Câu hiện trong chương trả Sao |
|---|---|---|---|---|---|---|---|---|
| `battu_kb.json` | 397 | 46 | 183 | 22 | 146 | 103 câu | 102 | — |
| `battu_sach_ghi.json` | 324 | 3 | 39 | 35 | 247 | 27 câu | 272 | — |
| `battu_doi_song_kb.json` | 868 | 3 | 167 | 171 | 527 | 152 câu | 225 | — |
| `battu_luan_hoi_kb.json` | 117 | 0 | 9 | 22 | 86 | 15 câu | 51 | — |
| `chu_y_kb.json` | 246 | 1 | 47 | 54 | 144 | 46 câu | 259 | — |
| `suc_khoe_kb.json` | 50 | 0 | 24 | 2 | 24 | 15 câu | 115 | — |

## Thần số — bài xem của một người (luận giải, tổng hợp, bản đồ con số, Chaldea, Phillips, nỗi đau, hôm nay, tuần, chu kỳ) — 1000 bài (150 bài cho trẻ chưa đủ 16 tuổi)

| Tệp | Câu đo | Nhiều | Vừa | Hiếm | Không hiện | 80 % lượt hiện nằm ở | Câu ngắn (không đo) | Câu hiện trong chương trả Sao |
|---|---|---|---|---|---|---|---|---|
| `bo_sung_cap_so.json` | 1738 | 1 | 1 | 0 | 1736 | 1 câu | 558 | — |
| `bo_sung_nam_ca_nhan.json` | 248 | 0 | 0 | 0 | 248 | 0 câu | 360 | — |
| `bo_sung_nghe.json` | 387 | 11 | 0 | 0 | 376 | 9 câu | 75 | — |
| `bo_sung_no_nghiep.json` | 160 | 0 | 0 | 3 | 157 | 2 câu | 37 | — |
| `bo_sung_so.json` | 451 | 1 | 0 | 8 | 442 | 1 câu | 110 | — |
| `bo_sung_so_kep.json` | 1381 | 45 | 1 | 1 | 1334 | 30 câu | 356 | — |
| `bo_sung_tinh_yeu.json` | 521 | 1 | 0 | 0 | 520 | 1 câu | 149 | — |
| `thanso_ban_do.json` | 78 | 61 | 16 | 0 | 1 | 38 câu | 67 | — |
| `thanso_bieu_do.json` | 83 | 27 | 9 | 0 | 47 | 19 câu | 10 | — |
| `thanso_cap_so.json` | 135 | 0 | 0 | 0 | 135 | 0 câu | 0 | — |
| `thanso_chaldean.json` | 218 | 189 | 29 | 0 | 0 | 101 câu | 128 | — |
| `thanso_chan_dung.json` | 305 | 251 | 54 | 0 | 0 | 162 câu | 47 | — |
| `thanso_chi_so_phu.json` | 101 | 64 | 35 | 1 | 1 | 43 câu | 19 | — |
| `thanso_chi_so_ten.json` | 142 | 107 | 23 | 0 | 12 | 60 câu | 5 | — |
| `thanso_da_phai_kb.json` | 42 | 1 | 0 | 0 | 41 | 1 câu | 14 | — |
| `thanso_depth.json` | 104 | 97 | 0 | 0 | 7 | 71 câu | 12 | — |
| `thanso_do_thi.json` | 15 | 10 | 0 | 0 | 5 | 5 câu | 20 | — |
| `thanso_doi_chieu.json` | 16 | 15 | 1 | 0 | 0 | 10 câu | 0 | — |
| `thanso_giai_thich.json` | 55 | 0 | 0 | 0 | 55 | 0 câu | 7 | — |
| `thanso_hom_nay.json` | 298 | 75 | 204 | 11 | 8 | 53 câu | 176 | — |
| `thanso_linh_vuc.json` | 528 | 53 | 14 | 0 | 461 | 41 câu | 11 | — |
| `thanso_meanings.json` | 31 | 28 | 0 | 0 | 3 | 17 câu | 5 | — |
| `thanso_noi_dau.json` | 60 | 56 | 0 | 0 | 4 | 45 câu | 202 | — |
| `thanso_phillips_kb.json` | 113 | 101 | 12 | 0 | 0 | 59 câu | 25 | — |
| `thanso_quan_he.json` | 193 | 0 | 0 | 0 | 193 | 0 câu | 7 | — |
| `thanso_sach_co_dien.json` | 60 | 43 | 0 | 0 | 17 | 25 câu | 25 | — |
| `thanso_xu_ly.json` | 14 | 0 | 0 | 0 | 14 | 0 câu | 0 | — |

## Trang kiến thức Thần số (mỗi trang là một bài) — 137 bài (0 bài cho trẻ chưa đủ 16 tuổi)

| Tệp | Câu đo | Nhiều | Vừa | Hiếm | Không hiện | 80 % lượt hiện nằm ở | Câu ngắn (không đo) | Câu hiện trong chương trả Sao |
|---|---|---|---|---|---|---|---|---|
| `bo_sung_cap_so.json` | 1738 | 123 | 1615 | 0 | 0 | 311 câu | 558 | — |
| `bo_sung_nam_ca_nhan.json` | 248 | 9 | 239 | 0 | 0 | 26 câu | 360 | — |
| `bo_sung_nghe.json` | 387 | 23 | 364 | 0 | 0 | 80 câu | 75 | — |
| `bo_sung_no_nghiep.json` | 160 | 12 | 148 | 0 | 0 | 21 câu | 37 | — |
| `bo_sung_so.json` | 451 | 42 | 409 | 0 | 0 | 45 câu | 110 | — |
| `bo_sung_so_kep.json` | 1381 | 182 | 1199 | 0 | 0 | 185 câu | 356 | — |
| `bo_sung_tinh_yeu.json` | 521 | 36 | 485 | 0 | 0 | 136 câu | 149 | — |
| `thanso_ban_do.json` | 78 | 0 | 0 | 0 | 78 | 0 câu | 67 | — |
| `thanso_bieu_do.json` | 83 | 0 | 0 | 0 | 83 | 0 câu | 10 | — |
| `thanso_cap_so.json` | 135 | 0 | 135 | 0 | 0 | 104 câu | 0 | — |
| `thanso_chaldean.json` | 218 | 4 | 183 | 0 | 31 | 100 câu | 128 | — |
| `thanso_chan_dung.json` | 305 | 0 | 160 | 0 | 145 | 128 câu | 47 | — |
| `thanso_chi_so_phu.json` | 101 | 0 | 8 | 0 | 93 | 7 câu | 19 | — |
| `thanso_chi_so_ten.json` | 142 | 0 | 0 | 0 | 142 | 0 câu | 5 | — |
| `thanso_da_phai_kb.json` | 42 | 1 | 3 | 0 | 38 | 1 câu | 14 | — |
| `thanso_depth.json` | 104 | 0 | 101 | 0 | 3 | 76 câu | 12 | — |
| `thanso_do_thi.json` | 15 | 0 | 0 | 0 | 15 | 0 câu | 20 | — |
| `thanso_doi_chieu.json` | 16 | 0 | 0 | 0 | 16 | 0 câu | 0 | — |
| `thanso_giai_thich.json` | 55 | 1 | 0 | 0 | 54 | 1 câu | 7 | — |
| `thanso_hom_nay.json` | 298 | 0 | 2 | 0 | 296 | 2 câu | 176 | — |
| `thanso_linh_vuc.json` | 528 | 4 | 106 | 0 | 418 | 79 câu | 11 | — |
| `thanso_meanings.json` | 31 | 5 | 24 | 0 | 2 | 13 câu | 5 | — |
| `thanso_noi_dau.json` | 60 | 0 | 0 | 0 | 60 | 0 câu | 202 | — |
| `thanso_phillips_kb.json` | 113 | 0 | 0 | 0 | 113 | 0 câu | 25 | — |
| `thanso_quan_he.json` | 193 | 36 | 1 | 0 | 156 | 29 câu | 7 | — |
| `thanso_sach_co_dien.json` | 60 | 0 | 1 | 0 | 59 | 1 câu | 25 | — |
| `thanso_xu_ly.json` | 14 | 0 | 0 | 0 | 14 | 0 câu | 0 | — |

## Hỏi đáp Thần số (mỗi câu trả lời là một bài) — 2626 bài (0 bài cho trẻ chưa đủ 16 tuổi)

| Tệp | Câu đo | Nhiều | Vừa | Hiếm | Không hiện | 80 % lượt hiện nằm ở | Câu ngắn (không đo) | Câu hiện trong chương trả Sao |
|---|---|---|---|---|---|---|---|---|
| `bo_sung_cap_so.json` | 1738 | 0 | 1 | 29 | 1708 | 18 câu | 558 | — |
| `bo_sung_nam_ca_nhan.json` | 248 | 0 | 0 | 0 | 248 | 0 câu | 360 | — |
| `bo_sung_nghe.json` | 387 | 0 | 10 | 0 | 377 | 8 câu | 75 | — |
| `bo_sung_no_nghiep.json` | 160 | 0 | 4 | 0 | 156 | 4 câu | 37 | — |
| `bo_sung_so.json` | 451 | 0 | 0 | 0 | 451 | 0 câu | 110 | — |
| `bo_sung_so_kep.json` | 1381 | 1 | 54 | 7 | 1319 | 37 câu | 356 | — |
| `bo_sung_tinh_yeu.json` | 521 | 0 | 1 | 22 | 498 | 15 câu | 149 | — |
| `thanso_ban_do.json` | 78 | 0 | 0 | 0 | 78 | 0 câu | 67 | — |
| `thanso_bieu_do.json` | 83 | 0 | 24 | 28 | 31 | 22 câu | 10 | — |
| `thanso_cap_so.json` | 135 | 0 | 0 | 135 | 0 | 90 câu | 0 | — |
| `thanso_chaldean.json` | 218 | 8 | 142 | 13 | 55 | 86 câu | 128 | — |
| `thanso_chan_dung.json` | 305 | 0 | 198 | 71 | 36 | 141 câu | 47 | — |
| `thanso_chi_so_phu.json` | 101 | 0 | 18 | 70 | 13 | 41 câu | 19 | — |
| `thanso_chi_so_ten.json` | 142 | 0 | 0 | 0 | 142 | 0 câu | 5 | — |
| `thanso_da_phai_kb.json` | 42 | 1 | 0 | 0 | 41 | 1 câu | 14 | — |
| `thanso_depth.json` | 104 | 0 | 73 | 20 | 11 | 51 câu | 12 | — |
| `thanso_do_thi.json` | 15 | 0 | 12 | 3 | 0 | 9 câu | 20 | — |
| `thanso_doi_chieu.json` | 16 | 0 | 0 | 2 | 14 | 2 câu | 0 | — |
| `thanso_giai_thich.json` | 55 | 0 | 4 | 47 | 4 | 16 câu | 7 | — |
| `thanso_hom_nay.json` | 298 | 0 | 0 | 1 | 297 | 1 câu | 176 | — |
| `thanso_linh_vuc.json` | 528 | 25 | 203 | 268 | 32 | 151 câu | 11 | — |
| `thanso_meanings.json` | 31 | 1 | 17 | 0 | 13 | 13 câu | 5 | — |
| `thanso_noi_dau.json` | 60 | 42 | 8 | 0 | 10 | 30 câu | 202 | — |
| `thanso_phillips_kb.json` | 113 | 0 | 0 | 0 | 113 | 0 câu | 25 | — |
| `thanso_quan_he.json` | 193 | 0 | 36 | 47 | 110 | 28 câu | 7 | — |
| `thanso_sach_co_dien.json` | 60 | 0 | 0 | 0 | 60 | 0 câu | 25 | — |
| `thanso_xu_ly.json` | 14 | 2 | 7 | 2 | 3 | 6 câu | 0 | — |

## Kinh Dịch — một lượt gieo quẻ (câu hỏi + sáu hào ngẫu nhiên có hạt giống) — 1000 bài (0 bài cho trẻ chưa đủ 16 tuổi)

| Tệp | Câu đo | Nhiều | Vừa | Hiếm | Không hiện | 80 % lượt hiện nằm ở | Câu ngắn (không đo) | Câu hiện trong chương trả Sao |
|---|---|---|---|---|---|---|---|---|
| `bo_sung_que.json` | 1072 | 51 | 8 | 0 | 1013 | 43 câu | 1488 | — |
| `kinhdich_dich_lam.json` | 0 | 0 | 0 | 0 | 0 | 0 câu | 4160 | — |
| `kinhdich_doi_song.json` | 346 | 166 | 150 | 0 | 30 | 177 câu | 90 | — |
| `kinhdich_hao.json` | 1389 | 0 | 347 | 914 | 128 | 637 câu | 793 | — |
| `kinhdich_kb.json` | 514 | 12 | 405 | 65 | 32 | 243 câu | 530 | — |
| `kinhdich_legge.json` | 205 | 0 | 0 | 0 | 205 | 0 câu | 2 | — |
| `kinhdich_luc_hao_thuc_chien.json` | 75 | 33 | 20 | 0 | 22 | 26 câu | 3 | — |
| `kinhdich_tra_loi.json` | 162 | 69 | 63 | 12 | 18 | 57 câu | 895 | — |
| `kinhdich_truyen_nghia.json` | 2838 | 0 | 188 | 688 | 1962 | 508 câu | 25 | — |

## Trang kiến thức Kinh Dịch (mỗi trang là một bài) — 64 bài (0 bài cho trẻ chưa đủ 16 tuổi)

| Tệp | Câu đo | Nhiều | Vừa | Hiếm | Không hiện | 80 % lượt hiện nằm ở | Câu ngắn (không đo) | Câu hiện trong chương trả Sao |
|---|---|---|---|---|---|---|---|---|
| `bo_sung_que.json` | 1072 | 228 | 844 | 0 | 0 | 172 câu | 1488 | — |
| `kinhdich_dich_lam.json` | 0 | 0 | 0 | 0 | 0 | 0 câu | 4160 | — |
| `kinhdich_doi_song.json` | 346 | 0 | 0 | 0 | 346 | 0 câu | 90 | — |
| `kinhdich_hao.json` | 1389 | 0 | 1385 | 0 | 4 | 1107 câu | 793 | — |
| `kinhdich_kb.json` | 514 | 0 | 469 | 0 | 45 | 376 câu | 530 | — |
| `kinhdich_legge.json` | 205 | 0 | 0 | 0 | 205 | 0 câu | 2 | — |
| `kinhdich_luc_hao_thuc_chien.json` | 75 | 0 | 0 | 0 | 75 | 0 câu | 3 | — |
| `kinhdich_tra_loi.json` | 162 | 2 | 0 | 0 | 160 | 2 câu | 895 | — |
| `kinhdich_truyen_nghia.json` | 2838 | 3 | 751 | 0 | 2084 | 600 câu | 25 | — |

## Hỏi đáp Kinh Dịch (mỗi câu trả lời là một bài) — 1166 bài (0 bài cho trẻ chưa đủ 16 tuổi)

| Tệp | Câu đo | Nhiều | Vừa | Hiếm | Không hiện | 80 % lượt hiện nằm ở | Câu ngắn (không đo) | Câu hiện trong chương trả Sao |
|---|---|---|---|---|---|---|---|---|
| `bo_sung_que.json` | 1072 | 3 | 4 | 0 | 1065 | 3 câu | 1488 | — |
| `kinhdich_dich_lam.json` | 0 | 0 | 0 | 0 | 0 | 0 câu | 4160 | — |
| `kinhdich_doi_song.json` | 346 | 27 | 234 | 59 | 26 | 90 câu | 90 | — |
| `kinhdich_hao.json` | 1389 | 30 | 238 | 15 | 1106 | 132 câu | 793 | — |
| `kinhdich_kb.json` | 514 | 49 | 293 | 157 | 15 | 105 câu | 530 | — |
| `kinhdich_legge.json` | 205 | 0 | 0 | 0 | 205 | 0 câu | 2 | — |
| `kinhdich_luc_hao_thuc_chien.json` | 75 | 22 | 22 | 8 | 23 | 24 câu | 3 | — |
| `kinhdich_tra_loi.json` | 162 | 22 | 62 | 20 | 58 | 33 câu | 895 | — |
| `kinhdich_truyen_nghia.json` | 2838 | 13 | 78 | 11 | 2736 | 40 câu | 25 | — |

## Phong thuỷ — luận nhà + mệnh quái của một người (hướng, năm xây ngẫu nhiên có hạt giống) — 1000 bài (150 bài cho trẻ chưa đủ 16 tuổi)

| Tệp | Câu đo | Nhiều | Vừa | Hiếm | Không hiện | 80 % lượt hiện nằm ở | Câu ngắn (không đo) | Câu hiện trong chương trả Sao |
|---|---|---|---|---|---|---|---|---|
| `bo_sung_dau_hieu.json` | 612 | 0 | 0 | 0 | 612 | 0 câu | 237 | — |
| `doanh_chu_mat_bang_kb.json` | 43 | 0 | 0 | 0 | 43 | 0 câu | 18 | — |
| `phongthuy_cung_menh.json` | 97 | 96 | 0 | 0 | 1 | 55 câu | 422 | — |
| `phongthuy_do_thi.json` | 5 | 0 | 0 | 0 | 5 | 0 câu | 115 | — |
| `phongthuy_doi_song.json` | 34 | 23 | 0 | 0 | 11 | 16 câu | 16 | — |
| `phongthuy_hoi_gi_kb.json` | 80 | 1 | 0 | 0 | 79 | 1 câu | 34 | — |
| `phongthuy_huyen_khong.json` | 856 | 526 | 121 | 3 | 206 | 260 câu | 504 | — |
| `phongthuy_kb.json` | 564 | 28 | 0 | 0 | 536 | 22 câu | 402 | — |
| `phongthuy_sach_ghi.json` | 470 | 0 | 0 | 0 | 470 | 0 câu | 499 | — |
| `phongthuy_tam_yeu.json` | 703 | 0 | 0 | 0 | 703 | 0 câu | 1292 | — |
| `phongthuy_tham_thi_trach_van.json` | 28 | 11 | 3 | 0 | 14 | 8 câu | 21 | — |

## Trang kiến thức Phong thuỷ (mỗi trang là một bài) — 23 bài (0 bài cho trẻ chưa đủ 16 tuổi)

| Tệp | Câu đo | Nhiều | Vừa | Hiếm | Không hiện | 80 % lượt hiện nằm ở | Câu ngắn (không đo) | Câu hiện trong chương trả Sao |
|---|---|---|---|---|---|---|---|---|
| `bo_sung_dau_hieu.json` | 612 | 17 | 595 | 0 | 0 | 448 câu | 237 | — |
| `doanh_chu_mat_bang_kb.json` | 43 | 0 | 0 | 0 | 43 | 0 câu | 18 | — |
| `phongthuy_cung_menh.json` | 97 | 0 | 0 | 0 | 97 | 0 câu | 422 | — |
| `phongthuy_do_thi.json` | 5 | 0 | 0 | 0 | 5 | 0 câu | 115 | — |
| `phongthuy_doi_song.json` | 34 | 0 | 0 | 0 | 34 | 0 câu | 16 | — |
| `phongthuy_hoi_gi_kb.json` | 80 | 0 | 0 | 0 | 80 | 0 câu | 34 | — |
| `phongthuy_huyen_khong.json` | 856 | 0 | 0 | 0 | 856 | 0 câu | 504 | — |
| `phongthuy_kb.json` | 564 | 13 | 148 | 0 | 403 | 121 câu | 402 | — |
| `phongthuy_sach_ghi.json` | 470 | 0 | 0 | 0 | 470 | 0 câu | 499 | — |
| `phongthuy_tam_yeu.json` | 703 | 0 | 1 | 0 | 702 | 1 câu | 1292 | — |
| `phongthuy_tham_thi_trach_van.json` | 28 | 0 | 1 | 0 | 27 | 1 câu | 21 | — |

## Hỏi đáp Phong thuỷ (mỗi câu trả lời là một bài) — 944 bài (0 bài cho trẻ chưa đủ 16 tuổi)

| Tệp | Câu đo | Nhiều | Vừa | Hiếm | Không hiện | 80 % lượt hiện nằm ở | Câu ngắn (không đo) | Câu hiện trong chương trả Sao |
|---|---|---|---|---|---|---|---|---|
| `bo_sung_dau_hieu.json` | 612 | 0 | 1 | 1 | 610 | 2 câu | 237 | — |
| `doanh_chu_mat_bang_kb.json` | 43 | 0 | 0 | 0 | 43 | 0 câu | 18 | — |
| `phongthuy_cung_menh.json` | 97 | 16 | 0 | 0 | 81 | 13 câu | 422 | — |
| `phongthuy_do_thi.json` | 5 | 0 | 0 | 0 | 5 | 0 câu | 115 | — |
| `phongthuy_doi_song.json` | 34 | 3 | 0 | 0 | 31 | 3 câu | 16 | — |
| `phongthuy_hoi_gi_kb.json` | 80 | 1 | 0 | 0 | 79 | 1 câu | 34 | — |
| `phongthuy_huyen_khong.json` | 856 | 0 | 0 | 3 | 853 | 3 câu | 504 | — |
| `phongthuy_kb.json` | 564 | 16 | 148 | 213 | 187 | 67 câu | 402 | — |
| `phongthuy_sach_ghi.json` | 470 | 0 | 20 | 68 | 382 | 45 câu | 499 | — |
| `phongthuy_tam_yeu.json` | 703 | 0 | 1 | 144 | 558 | 114 câu | 1292 | — |
| `phongthuy_tham_thi_trach_van.json` | 28 | 0 | 0 | 0 | 28 | 0 câu | 21 | — |

## Nhân tướng + chỉ tay — một bộ câu trả lời khảo sát (ngẫu nhiên có hạt giống) — 1000 bài (150 bài cho trẻ chưa đủ 16 tuổi)

| Tệp | Câu đo | Nhiều | Vừa | Hiếm | Không hiện | 80 % lượt hiện nằm ở | Câu ngắn (không đo) | Câu hiện trong chương trả Sao |
|---|---|---|---|---|---|---|---|---|
| `chi_tay_kb.json` | 326 | 70 | 115 | 0 | 141 | 93 câu | 604 | — |
| `chi_tay_tay_kb.json` | 284 | 0 | 0 | 0 | 284 | 0 câu | 145 | — |
| `chitay_phuong_tay_kinh_dien.json` | 67 | 0 | 0 | 0 | 67 | 0 câu | 5 | — |
| `nhan_tuong_do_hinh.json` | 307 | 3 | 1 | 0 | 303 | 3 câu | 777 | — |
| `nhan_tuong_kb.json` | 797 | 504 | 85 | 10 | 198 | 315 câu | 1802 | — |
| `nhan_tuong_kieu_hinh.json` | 363 | 0 | 0 | 0 | 363 | 0 câu | 586 | — |
| `nhan_tuong_lieu_trang.json` | 442 | 3 | 3 | 0 | 436 | 2 câu | 592 | — |
| `nhan_tuong_sach_ghi.json` | 214 | 162 | 0 | 0 | 52 | 102 câu | 245 | — |
| `nhantuong_ngu_hanh_va_co_thu.json` | 250 | 137 | 17 | 0 | 96 | 99 câu | 330 | — |
| `tuong_do_anh_kb.json` | 121 | 0 | 0 | 0 | 121 | 0 câu | 24 | — |
| `tuong_menh_doi_chieu_kb.json` | 28 | 0 | 0 | 0 | 28 | 0 câu | 0 | — |

## Trang kiến thức Nhân tướng (mỗi trang là một bài) — 25 bài (0 bài cho trẻ chưa đủ 16 tuổi)

| Tệp | Câu đo | Nhiều | Vừa | Hiếm | Không hiện | 80 % lượt hiện nằm ở | Câu ngắn (không đo) | Câu hiện trong chương trả Sao |
|---|---|---|---|---|---|---|---|---|
| `chi_tay_kb.json` | 326 | 0 | 0 | 0 | 326 | 0 câu | 604 | — |
| `chi_tay_tay_kb.json` | 284 | 0 | 0 | 0 | 284 | 0 câu | 145 | — |
| `chitay_phuong_tay_kinh_dien.json` | 67 | 0 | 0 | 0 | 67 | 0 câu | 5 | — |
| `nhan_tuong_do_hinh.json` | 307 | 1 | 6 | 0 | 300 | 6 câu | 777 | — |
| `nhan_tuong_kb.json` | 797 | 16 | 532 | 0 | 249 | 420 câu | 1802 | — |
| `nhan_tuong_kieu_hinh.json` | 363 | 2 | 177 | 0 | 184 | 143 câu | 586 | — |
| `nhan_tuong_lieu_trang.json` | 442 | 0 | 25 | 0 | 417 | 20 câu | 592 | — |
| `nhan_tuong_sach_ghi.json` | 214 | 0 | 1 | 0 | 213 | 1 câu | 245 | — |
| `nhantuong_ngu_hanh_va_co_thu.json` | 250 | 0 | 0 | 0 | 250 | 0 câu | 330 | — |
| `tuong_do_anh_kb.json` | 121 | 0 | 0 | 0 | 121 | 0 câu | 24 | — |
| `tuong_menh_doi_chieu_kb.json` | 28 | 0 | 0 | 0 | 28 | 0 câu | 0 | — |

## Tarot — một lượt rút bài (trải bài, lá, xuôi / ngược ngẫu nhiên có hạt giống) — 1000 bài (150 bài cho trẻ chưa đủ 16 tuổi)

| Tệp | Câu đo | Nhiều | Vừa | Hiếm | Không hiện | 80 % lượt hiện nằm ở | Câu ngắn (không đo) | Câu hiện trong chương trả Sao |
|---|---|---|---|---|---|---|---|---|
| `tarot_an_phu_nguoc_kb.json` | 299 | 3 | 53 | 0 | 243 | 43 câu | 162 | — |
| `tarot_greer_nguoc.json` | 45 | 1 | 44 | 0 | 0 | 29 câu | 24 | — |
| `tarot_kb.json` | 3320 | 573 | 726 | 864 | 1157 | 570 câu | 2266 | — |

## Trang kiến thức Tarot (mỗi trang là một bài) — 78 bài (0 bài cho trẻ chưa đủ 16 tuổi)

| Tệp | Câu đo | Nhiều | Vừa | Hiếm | Không hiện | 80 % lượt hiện nằm ở | Câu ngắn (không đo) | Câu hiện trong chương trả Sao |
|---|---|---|---|---|---|---|---|---|
| `tarot_an_phu_nguoc_kb.json` | 299 | 0 | 113 | 0 | 186 | 91 câu | 162 | — |
| `tarot_greer_nguoc.json` | 45 | 0 | 0 | 0 | 45 | 0 câu | 24 | — |
| `tarot_kb.json` | 3320 | 33 | 1802 | 0 | 1485 | 1388 câu | 2266 | — |


# Yêu cầu nạp sách cho khối "Các cách đọc" (Tử vi · Bát tự)

Ngày 30/11/2026. Chủ dự án chốt **phương án C**: bài luận giữ MỘT gốc chấm mức (phép cổ điển), mỗi chương có thêm khối
"Các cách đọc khác" — mỗi thẻ là một trường phái đọc cùng chỗ ấy, ghi rõ nguồn, có nút "Đúng với mình" riêng.

Engine và giao diện **đã làm xong và đã chạy** với kho đang có. Tài liệu này dành cho agent nhận việc nạp thêm tri thức để
khối ấy dày lên. Đọc hết mục 1–3 trước khi làm.

---

## 1. Hiện trạng (để agent biết mình nạp vào đâu)

| Thẻ | Trường phái | Mô-đun engine | Kho KB | Đã có | Còn thiếu |
|---|---|---|---|---|---|
| Sách xưa (Tử vi) | Tử Vi Đẩu Số Toàn Thư | `luangiai/tuvi_cach_doc.py` `the_sach_xua` | `tuvi_sach_ghi.json` | 434 câu nguyên văn | Thẻ chỉ hiện khi còn câu chưa gắn vào hộp — trung bình 2 thẻ / bài, nhiều chương không có |
| Tổ hợp sao (Tử vi) | Trung Châu phái — Vương Đình Chi | `the_to_hop` | `tuvi_trung_chau_60_tinh_he.json` (cung Mệnh) + **`tuvi_trung_chau_cung.json` (cung khác, đang RỖNG)** | 60 tinh hệ cung Mệnh | **Toàn bộ 11 cung còn lại** → hiện chỉ chương "Con người bạn" có thẻ này |
| Đường bay (Tử vi) | Phi tinh — Lương Nhược Du | `the_duong_bay` | `tuvi_phi_hoa_luong_672.json` | 576 tượng (đủ 12 cung × 4 hoá × 12 đích) | Không thiếu dữ liệu; chỉ cần soát lời (mục 6) |
| Cân sức (Bát tự) | Trích Thiên Tủy — phù ức | `luangiai/battu_cach_doc.py` `the_can_suc` | `battu_kb.json` → **`co_van_phu_uc` (chưa có)** | lời dựng từ số sức thân | Câu nguyên văn theo sức thân |
| Theo tháng sinh (Bát tự) | Tử Bình Chân Thuyên | `the_thang_sinh` | `battu_kb.json` → `cach_cuc_tbct.cach.<mã>` | tóm ý + hỷ / kỵ | **Câu nguyên văn của từng cách** (`trich`) — đang tạm dùng câu Uyên Hải về thập thần |
| Theo mùa sinh (Bát tự) | Cùng Thông Bảo Giám | `the_theo_mua` | `battu_dieu_hau.json` | 120 ô can + nguyên văn | **Nghĩa Việt từng ô** (`y`) |

Engine đã viết sẵn chỗ đọc cho mọi trường còn thiếu: **nạp dữ liệu đúng khuôn là thẻ tự hiện, không cần sửa mã**.

## 2. Quy tắc bắt buộc

1. **Bản quyền** (CLAUDE.md "Kỷ luật Thép" mục 1, và `docs/SACH-CAN-NAP-KB.md`):
   - Cổ thư (Toàn Thư, Tử Bình Chân Thuyên, Trích Thiên Tủy, Cùng Thông Bảo Giám): **chép nguyên văn** vào kho nguồn
     `engine/fixtures/nguon/`, câu trong KB phải là **chuỗi con** của kho nguồn (test bắt).
   - Sách hiện đại còn bản quyền (Vương Đình Chi, Lương Nhược Du, các bản dịch Việt hiện đại): **chỉ tóm ý bằng lời của
     ban biên tập, ghi số trang**, không chép câu, không dịch sát, không đưa tệp PDF vào repo (repo công khai).
     Chủ dự án nói đã có giấy phép, nhưng **chưa xác nhận giấy phép cho phép đăng công khai** — tới khi có xác nhận bằng
     văn bản, vẫn theo quy tắc tóm ý.
2. **Lời**: đời thường, câu ngắn, không thuật ngữ trong `y_chinh` / `y` (thuật ngữ chỉ ở tên tinh hệ); không cụm giọng AI
   (`cum_cam` trong KB); không phán ("sẽ ly hôn", "sẽ phá sản"); mỗi mục kèm **một việc nên làm**.
3. **Sức khoẻ, người thân, con cái** (SK-1, SX-C3): nói "Nên chú ý … + việc giữ gìn"; có ý về sức khoẻ thì kèm đi khám;
   không tên bệnh hiểm nghèo, không tuổi thọ, không đoán thai.
4. **Mỗi mục bắt buộc** `source_id` + `school_id` ở cấp tệp (đã có trong tệp), `trang` ở từng mục sách hiện đại.
5. **Sổ độ tin**: tệp đang ở mức `truyen_thong` (rỗng). Nạp xong, mọi mục có `trang` → đổi sang `luat_tom_y` trong
   `engine/app/kb/do_tin.py` rồi chạy `PYTHONPATH=. python scripts/do_tin_kb.py`.
6. Không đổi mức, hộp, mã kiểm chứng cũ. Không thêm dependency. **Không cần migration / DB**: phiếu "Đúng với mình" dùng
   bảng `kiem_chung_phieu` sẵn có (mã `ds.*` hợp regex 0017).

## 2b. Hai chế độ với sách hiện đại còn bản quyền (chủ dự án duyệt 30/11/2026)

**Chế độ 1 — mặc định, dùng ngay.** Repo công khai chỉ giữ Ý của sách, viết lại hoàn toàn bằng lời ban biên tập, ghi trang.
Không một câu nguyên văn, kể cả câu ngắn (test `test_do_tin_kb` chặn chữ Hán trong tệp mức `luat_tom_y`). Có thể truyền
tải phần lớn nội dung quan trọng của sách, vì luật bản quyền bảo vệ CÂU CHỮ, không bảo vệ ý / quy tắc — với điều kiện
viết lại thật, không phải sửa vài chữ trên câu gốc. Quy trình bắt buộc:

1. **Rút ý trước, viết sau.** Đọc mục sách, ghi ra quy tắc dạng dữ liệu: điều kiện (sao, cung, hoá) → ý chính (một
   dòng gạch đầu, chữ của mình) → hướng (`thuan` / `trung_tinh` / `can_chu_y`) → trang. Đóng sách. Viết `y_chinh` từ
   dòng ghi ấy, không nhìn lại câu gốc.
2. **Không theo cấu trúc câu, thứ tự ý, ví dụ, hình ảnh so sánh riêng của tác giả.** Thêm một việc nên làm cụ thể (sách
   thường không có) — lời của mình khác sách ngay từ khuôn.
3. **Đo trước khi gộp**: có kho riêng (mục dưới) thì chạy
   `KB_RIENG_DIR=… PYTHONPATH=. python scripts/kiem_viet_lai.py --chi-loi`. Mục vượt ngưỡng (≥ 8 chữ / từ liền nhau
   giống gốc, hoặc ≥ 35 % cụm 4 chữ trùng) phải viết lại. Script không in nguyên văn ra log.

**Chế độ 2 — chỉ khi có giấy phép bằng văn bản.** Nguyên văn nằm NGOÀI repo, trong thư mục riêng; engine đọc qua biến
môi trường `KB_RIENG_DIR` (trên Render: Secret Files, hoặc bản sao một repo riêng tư lúc deploy). Thẻ "Các cách đọc" có thêm
nút gập "Đọc nguyên văn của sách", kèm dòng "Trích theo giấy phép <số văn bản>". Khuôn tệp (`engine/app/kb/ban_quyen.py`):

```
<KB_RIENG_DIR>/giay_phep.json
  {"tuvi_phi_hoa_luong_672": {"van_ban": "số / tên văn bản", "ngay_ky": "2026-12-01", "het_han": "2028-12-01" (bỏ trống = không hạn),
     "cho_dang_truc_tuyen": true, "cho_thuong_mai": true, "pham_vi": ["ban_goc", "ban_dich"], "ban_hien": "ban_dich",
     "don_vi_duoc_cap": "Hieu Ban Co Ltd"}}
<KB_RIENG_DIR>/nguyen_van/tuvi_phi_hoa_luong_672.json
  {"Mệnh|Lộc|Quan Lộc": {"van_ban": "…", "trang": "tr. 18"}, …}          (khoá giống kho `tuong`)
<KB_RIENG_DIR>/nguyen_van/tuvi_trung_chau_60_tinh_he.json   {"WTZ_SS_01": {...}}
<KB_RIENG_DIR>/nguyen_van/tuvi_trung_chau_cung.json         {"TCC_…": {...}}
```

Engine chỉ hiện nguyên văn khi hồ sơ có đủ: cho đăng trực tuyến, cho thương mại, đúng bản đang hiện (gốc hay dịch), cấp
cho đơn vị vận hành site, đang trong hạn, có số văn bản. Thiếu một điều hoặc hết hạn → tự về chế độ 1, không lỗi.
**Không bao giờ** đưa hai tệp trên vào repo (`.gitignore` chặn `kb_rieng/`, `giay_phep.json`; test
`test_repo_khong_chua_kho_rieng` bắt).

## 3. Việc A — Trung Châu theo cung (ưu tiên cao nhất)

**Kết quả cần**: thẻ "Tổ hợp sao" hiện ở các chương Công việc, Tiền bạc, Tình cảm, Gia đình, Sức khoẻ, Bạn bè, Nhà cửa.

**Sách cần chủ dự án gửi**: giáo trình Trung Châu phái của Vương Đình Chi — phần giảng **14 chính tinh / tinh hệ ở 12 cung**
(mỗi cung một mục). Anh có bản nào (bản gốc phồn thể hay bản dịch) thì gửi bản ấy, kèm **tên sách, tập, năm in** để ghi
nguồn. PDF có lớp chữ là tốt nhất; ảnh quét vẫn dùng được.

**Ghi vào**: `engine/app/kb/data/tuvi_trung_chau_cung.json`, mảng `tinh_he_cung`. Khuôn từng mục (đã ghi trong tệp ở
`_khuon_muc`):

```json
{
  "ma": "TCC_QUAN_LOC_01",
  "cung": "Quan Lộc",
  "chinh_tinh": ["Tham Lang"],
  "cung_chi": ["Dần", "Thân"],
  "ten": "Tham Lang độc toạ tại Dần, Thân ở cung Quan Lộc",
  "y_chinh": "2–4 câu tóm ý: điều cần phân biệt khi đọc + một việc nên làm.",
  "linh_vuc": ["cong_viec"],
  "huong": "trung_tinh",
  "trang": "tr. 112–114"
}
```

- `cung`: tên Việt, một trong 11 cung ngoài Mệnh. `chinh_tinh`: **đúng bộ** chính tinh đứng ở cung (khớp bằng tập hợp).
  `cung_chi`: các địa chi tinh hệ đứng — engine khớp cung + bộ sao + chi, không khớp thì không hiện.
- Lời cho mục cung Phu Thê / Tử Nữ: báo cáo của người chưa đủ 16 tuổi không hiện chương Tình cảm và bỏ thẻ nói chuyện
  vợ chồng, cờ bạc, đầu cơ — vẫn viết bình thường cho người lớn.
- `linh_vuc` phải chứa ít nhất một giá trị chương nhận (bảng `LINH_VUC_CHUONG` trong `tuvi_cach_doc.py`):
  Quan Lộc → `cong_viec`/`hoc_hanh` · Tài Bạch, Điền Trạch (chương tiền) → `tien_bac` · Phu Thê → `tinh_cam` ·
  Phụ Mẫu, Tử Nữ, Huynh Đệ → `gia_dao`/`con_cai` · Tật Ách → `suc_khoe` · Thiên Di, Nô Bộc → `ban_be`/`di_lai`/`cong_viec` ·
  Điền Trạch (chương nhà) → `nha_cua`/`gia_dao` · Phúc Đức (đọc ở chương "Con người bạn") → `tinh_net`.
  Sai lĩnh vực thì thẻ bị bỏ (test `test_tu_vung_linh_vuc_cua_khuon_kb_khop_ma` bắt từ lạ).
- `huong`: `thuan` | `trung_tinh` | `can_chu_y` — theo ý chính của sách cho tinh hệ ở cung ấy (không theo cảm nhận).
- **Thứ tự nạp** (theo số người đọc chương): Quan Lộc → Tài Bạch → Phu Thê → Tật Ách → Thiên Di → Điền Trạch → Nô Bộc →
  Tử Nữ → Phụ Mẫu → Huynh Đệ → Phúc Đức. Mỗi cung khoảng 60 tinh hệ × 2 chi (như kho cung Mệnh).
- Nạp từng cung một, mỗi cung một commit, chạy test sau mỗi cung.

**Test phải thêm** (`engine/tests/test_trung_chau_cung.py`): mọi mục đủ trường; `trang` khớp `tr. N`; không chữ Hán trong
`y_chinh`; không trùng (cung, bộ sao, chi); `linh_vuc` ⊂ từ vựng; lời qua `kiem_giong_van` / `cum_cam`; và **đo độ phủ** trên
200 lá mẫu: tỉ lệ chương Công việc / Tiền bạc / Tình cảm có thẻ "Tổ hợp sao" ≥ 80 % khi đủ 11 cung.

## 4. Việc B — Toàn Thư: thêm câu cho thẻ "Sách xưa" (ưu tiên vừa)

Câu Toàn Thư của chính tinh thường đã gắn vào hộp trước, nên thẻ "Sách xưa" chỉ hiện ở khoảng 2 chương mỗi bài. Muốn thẻ này hiện đều:

- Nạp thêm câu Toàn Thư (quyển 1–3, phần luận chính tinh ở từng cung) vào `tuvi_sach_ghi.json` theo đúng khuôn SX-C của tệp
  (`khi`, `han`, `am`, `y`, `nhom`, `chu_de`, `nguon`; nhóm B / C có `ham_y`, `viec`). Kho nguồn: `tu_vi_dau_so_toan_thu` đã có.
- Test có sẵn `tests/test_sx_c_sach_ghi.py` bắt câu không khớp nguyên văn.
- Không cần chủ dự án gửi gì (kho nguồn đã có).

## 5. Việc C — Bát tự: câu sách cho ba thẻ (ưu tiên vừa)

Ba tệp kho nguồn đã có trong `engine/fixtures/nguon/`: `tu_binh_chan_thuyen.json`, `trich_thien_tuy.json`,
`cung_thong_bao_giam.json`. **Không cần chủ dự án gửi gì.**

- **C1 · Tử Bình Chân Thuyên theo cách** — `battu_kb.json` → `cach_cuc_tbct.cach.<mã cách>.trich`: danh sách
  `[{"han": "<câu nguyên văn>", "y": "<nghĩa Việt, lời ban biên tập>"}]`, câu lấy từ thiên luận đúng cách ấy
  (vd «論偏官» cho `that_sat`). Engine lấy phần tử đầu.
- **C2 · Trích Thiên Tủy theo sức thân** — `battu_kb.json` → `co_van_phu_uc`:
  `{"manh": {"han", "y"}, "yeu": {"han", "y"}, "can_bang": {"han", "y"}}` (thiên «衰旺», «中和»).
- **C3 · Cùng Thông Bảo Giám nghĩa từng ô** — `battu_dieu_hau.json` → khoá mới `y`: `{"<can>": {"<chi>": "<nghĩa Việt>"}}`
  cho đủ 120 ô, cùng cấu trúc với `trich`. Nghĩa phải theo đúng thứ tự can của chính ô (không mượn câu mùa chung của nhật chủ
  — có ô sách chọn khác câu ấy).
- Câu có ý phán nặng (nghèo, yểu, hình khắc) → theo khuôn SX-C3: nói sát nghĩa + câu kết "lời trích nguyên văn…", hoặc bỏ.
- **Test phải thêm**: mỗi `han` là chuỗi con kho nguồn tương ứng (theo mẫu `tests/test_kt_tt_kho_nguon.py`); C3 đủ 120 ô.
- Ghi sổ độ tin: phần `co_van_phu_uc`, `cach_cuc_tbct` (nếu toàn bộ có trích) → `nguyen_van` kèm kho + tên test.

## 6. Việc D — soát lời 576 tượng Lương (ưu tiên thấp, làm khi có sách)

`tuvi_phi_hoa_luong_672.json` đủ dữ liệu nhưng lời là tóm ý chưa ai đối chiếu với sách. Khi chủ dự án gửi sách Lương Nhược Du:
đối chiếu ngẫu nhiên 60 tượng, sửa lời lệch ý, sửa `huong` sai, ghi lại tỉ lệ lệch trong commit. Không thêm tượng mới.

## 7. Sau mỗi việc

```bash
cd engine
PYTHONPATH=. python -m pytest -q tests/test_cach_doc.py tests/test_do_tin_kb.py tests/test_pr320_phai_hien_dai.py
PYTHONPATH=. python scripts/sinh_ma_mau_golden.py      # mã kiểm chứng: chỉ được THÊM, không mất mã cũ
PYTHONPATH=. python scripts/chup_dau_ra.py             # golden đầu ra bản Việt — chỉ các lượt Tử vi / Bát tự đổi
PYTHONPATH=. python scripts/do_tin_kb.py
```

PR ghi rõ: số mục nạp, độ phủ trước / sau, số mã kiểm chứng thêm, và **"tóm ý, không nguyên văn"** cho sách hiện đại.

## 8. Chủ dự án cần gửi

| Việc | Cần gửi | Định dạng |
|---|---|---|
| A | Giáo trình Trung Châu phái của Vương Đình Chi, phần luận chính tinh ở 12 cung | PDF (có lớp chữ thì tốt), kèm tên sách, tập, năm in |
| D | Sách phi tinh của Lương Nhược Du (bản đầy đủ 672 tượng) | PDF |
| — | Xác nhận bằng văn bản: giấy phép có cho **đăng công khai** nguyên văn sách hiện đại không | Một dòng trả lời là đủ |

Việc B và C không cần gửi gì: kho nguồn cổ thư đã có trong repo.

## 9. Bản 2 — các điều kiện bổ sung bắt buộc (rút từ đợt soát PR #410)

Mọi đợt nạp sách mới cho khối "Các cách đọc" phải tuân thủ thêm 7 điều sau:

1. **Quy tắc cho bản tiếng Anh (`test_dau_ra_en.py`)**: trường nghĩa Việt mới thêm vào KB Bát tự / Tử vi (như `cach_cuc_tbct.cach.<mã>.trich[].y`, `battu_dieu_hau.y`) không được rò chữ Việt sang route `/en`. Bản Anh giữ câu Hán (nguyên văn) và để trống/bỏ nghĩa Việt nếu chưa có bản phủ `kb/data/en/`, đồng thời giữ đúng khung dữ kiện (`khung(dv) == khung(de)`).
2. **Ngân sách byte**: từ 2026-11-30 thẻ của khối KHÔNG nằm trong bài luận — bài chỉ mang phần tóm (`luangiai/cach_doc_tai.py`), thẻ tải khi người đọc mở khối qua `/v1/<tuvi|battu>/luan-giai/cach-doc` (web kiểm quyền chương theo SAO-2). Nạp thêm sách không làm bài vượt vạch `TRAN_DINH_TUVI` nữa, nhưng route thẻ vẫn phải gọn: mỗi thẻ giữ `y_chinh` ~160–240 ký tự, trần thẻ cả bài `TOI_DA_PT_BAI = 5`, `TOI_DA_TC_BAI = 5` (ưu tiên Công việc / Tiền bạc / Tình cảm và thẻ khác mức chương); web hiện tối đa 3 thẻ một chương, phần còn lại sau nút "Xem thêm".
3. **Luật dừng khi soát mẫu**: khi soát mẫu ngẫu nhiên (như 60 mục ở Việc D) mà tỉ lệ lệch **> 10 %**, không dừng ở bản mẫu — phải mở rộng soát toàn bộ tập dữ liệu (chia lô theo cung/nhóm) để chốt sạch.
4. **Quy trình hai bước tách người rút ý và người viết**: với sách hiện đại còn bản quyền, bước 1 rút bảng ý chính/điều kiện trung lập (không giữ câu gốc), bước 2 người/lượt khác viết `y_chinh` bằng lời đời thường Việt Nam từ bảng ý đó để tránh dịch sát.
5. **Nộp bảng số đo độ trùng (chỉ con số)**: chạy `KB_RIENG_DIR=<kho_riêng> PYTHONPATH=. python scripts/kiem_viet_lai.py` và đính kèm bảng tổng hợp **chỉ gồm con số** (`so_muc`, `vuot_nguong`, `chuoi_max`, `ty_le_cum_max`) vào mô tả PR — tuyệt đối không dán nguyên văn sách.
6. **Mức độ tin mặc định (Kỷ luật Thép 1c)**: tệp KB mới do AI biên soạn từ sách hiện đại phải bắt đầu ở mức `nhap_ai_cho_duyet` trong `engine/app/kb/do_tin.py` (và thêm vào danh sách kiểm trong `tests/test_do_tin_kb.py`); chỉ nâng sang `luat_tom_y` sau khi chủ dự án duyệt mẫu và kiểm số trang.
7. **Kiểm kiểu dấu chính tả thống nhất (`hoà, thuỷ`)**: toàn bộ chuỗi tiếng Việt mới nạp tuân thủ kiểu đặt dấu cũ của dự án (`hoà`, `hoá`, `hoả`, `khoá`, `toả`, `thoả`, `thuỷ`, `tuỳ`, `huỷ`, `khoẻ`) — không trộn `hòa`, `thủy`, `khóa`, `khỏe`.


# Duyệt kho tri thức theo độ phơi (DUYET-2)

Chủ dự án không đọc hết được 105 tệp lời AI viết. Quy trình này để máy làm phần máy làm được, và người chỉ đọc phần chỉ
người quyết được. Chạy thử trên `tuvi_doi_song_kb.json`: `docs/soat/2026-12-tuvi_doi_song_kb.md`.

## Bảy bước cho một tệp

1. **Kho gốc trước.** Mỗi mảng soát tệp gốc trước (`do_tin.GOC`: nghĩa sao, cung, quẻ, thập thần, câu sách đã chọn), rồi
   mới tới tệp lời đời thường. Tệp dẫn xuất soát khi gốc chưa soát thì sổ duyệt ghi rõ "gốc chưa soát".
2. **Năm cửa máy** (`engine/scripts/cua_kb.py`, CI: `engine/tests/test_cua_kb.py`) chạy cả kho, không tốn token:
   hộp bị bộ lọc Tầng 2 bỏ oan · hai chỗ trùng nguyên một câu · câu không bao giờ hiện · lời khen điều câu sách chê ·
   bài cho trẻ còn chuyện người lớn. Nợ cũ ở `engine/fixtures/golden/cua_kb_no.json`, chỉ giảm.
3. **Đo độ phơi** (`engine/scripts/do_phoi_kb.py`, 1.000 lá, vài phút cho mỗi bộ chạy): mỗi câu KB hiện ở bao nhiêu bài —
   bài luận, lá số (`tuvi_la_so`), trang kiến thức (`tuvi_trang`), hỏi đáp (`*_hoi`); năm mảng còn lại đo bài xem qua API,
   hỏi đáp và trang kiến thức (DUYET-8).
   Bảng: `docs/DO-PHOI-KHO-TRI-THUC.md`. Câu không hiện → không soát. Tệp chưa có bộ chạy → viết bộ chạy trước.
4. **Soát theo tầng.** Câu hiện ở ≥ 5 % bài: hai lượt đọc độc lập (một lượt bỏ sót khoảng 4 %). Câu ≥ 0,5 %: một lượt +
   phản biện câu đề xuất. Câu hiếm: một lượt. Mỗi lỗi phải kèm bằng chứng: câu sách trong kho nguồn, kho nghĩa gốc, hoặc
   luật dự án. Không có bằng chứng thì không sửa.
5. **Người quyết luật, không quyết câu.** Câu nghi mà không đủ bằng chứng gom thành câu hỏi chung (tệp chạy thử: 23 câu
   → 7 câu hỏi). Chủ dự án trả lời một lần, áp cho cả mảng; ghi vào báo cáo soát.
6. **Đổi nghĩa do máy đo** (`engine/scripts/soat_kb.py sua`): câu mới khác câu cũ từ 0,45, hoặc đổi một từ lật chiều →
   "đổi nghĩa". Không dùng nhãn của agent (hai agent lệch nhau 16 / 61 câu ở lượt chạy thử).
7. **Chủ dự án đọc mẫu trong bài thật** (`engine/scripts/soat_kb.py mau`): mọi câu đổi nghĩa + 3 % câu ngẫu nhiên theo độ
   phơi, đặt trong vài bài Luận giải thật có tô màu. Đọc xong thì ghi sổ duyệt.

## Hai loại con dấu

- `may_soat_noi_dung` — tệp có nguồn để đối chiếu (ghi `doi_chieu_voi`). Tử vi, Bát tự, Kinh Dịch, Nhân tướng, Phong thuỷ.
- `may_soat_luat` — tệp không có nguồn nào (câu khung, phần lớn Thần số): máy chỉ nói được lời có đúng luật dự án và
  giọng văn không, **không nói được lời đúng hay sai về học thuật**.

Cả hai bắt buộc ngày, tỉ lệ mẫu chủ dự án đã đọc, và báo cáo soát là tệp trong `docs/soat/`. Không cái nào là "đã thẩm định"
(EEAT-1).

## Con dấu thứ ba: uỷ quyền (DUYET-11, 2026-12-21)

- `uy_quyen` — chủ dự án uỷ quyền cho máy duyệt thay, không đọc từng câu ("em tự duyệt cho anh khi đạt yêu cầu"). Chỉ ghi
  được khi tệp qua `do_tin.yeu_cau_uy_quyen()` (test `test_uy_quyen_moi_dong_dat_yeu_cau`): lời uỷ quyền nguyên văn + ngày
  (`do_tin.UY_QUYEN`), báo cáo soát có thật và nêu tên tệp, ≥ 2 vòng soát, tệp không ở mức nháp AI, sổ nợ Tầng 2 ở bài người
  lớn bằng 0. Cửa trùng lời, câu không hiện, sách ngược, bài trẻ khoá "chỉ giảm" cho cả kho (`test_cua_kb.py`).
- Tệp chủ dự án tự đọc vẫn ghi `chu_du_an`; uỷ quyền không ghi đè. Các dòng trước đây ghi `chu_du_an` nhưng thực ra là
  "giao duyệt khi giao việc" (DUYET-6, CUA-TRE, DUYET-10) chuyển sang `uy_quyen` cho sổ nói đúng sự thật.
- Muốn nâng một mảng lên `chu_du_an`: chủ dự án đọc trang mẫu (`scripts/soat_kb.py mau`) rồi báo duyệt.

## Thứ tự cho phần còn lại (chủ dự án đồng ý 2026-12-15)

| Đợt | Việc | Vì sao trước |
|---|---|---|
| 1 | Kho gốc Tử vi: `tuvi_kb`, `tuvi_cach_cuc`, lời Việt `tuvi_sach_ghi` — **đã soát** (DUYET-3, `docs/soat/2026-12-tuvi-goc.md`), chờ chủ dự án đọc bảng câu đổi | Đã có bộ chạy + câu sách; gỡ "gốc chưa soát" cho tệp vừa làm |
| 2 | `battu_doi_song_kb` + gốc Bát tự | 674 / 865 câu hiện ở ≥ 5 % bài — độ phơi cao nhất kho |
| 3 | `tuvi_luan_hoi_kb`, `tuvi_y_bo_sung`, `tuvi_phi_hoa_kb` | Cùng bộ chạy, đã có số đo |
| 4 | Viết bộ chạy cho Thần số, Kinh Dịch, Phong thuỷ, Nhân tướng, Tarot rồi lặp lại — **bộ chạy đã có** (DUYET-8: bài xem 1.000 lượt + hỏi đáp + trang kiến thức mỗi mảng); **Thần số đã soát** (`docs/soat/2026-12-thanso.md`), chờ chủ dự án đọc bảng câu đổi; tiếp: Kinh Dịch, Phong thuỷ, Nhân tướng, Tarot | Chưa đo thì chưa biết soát câu nào |
| 5 | 17 tệp còn lại của Tử vi + Bát tự — **đã soát, ghi uỷ quyền** (DUYET-12, `docs/soat/2026-12-tuvi-battu-con-lai.md`) | Hai mảng có báo cáo trả Sao |
| 6 | 17 tệp cuối: Kỳ Môn, lịch – tuổi, dùng chung — **đã soát, ghi uỷ quyền** (DUYET-13, `docs/soat/2026-12-17-tep-cuoi.md`) | Tệp dùng chung hiện ở nhiều mảng |
| Song song | Quyết hướng cho bài của trẻ chưa đủ 16 tuổi | Nợ lớn nhất cửa máy tìm ra, đụng mọi tệp đời sống |

## Sau khi soát: trọng tài, kho chưa nối, người rành nghề (2026-12-23)

Báo cáo tự phê 13 đợt soát chỉ ra: máy viết, máy soát, máy duyệt; đo "số tệp chưa duyệt" chứ không đo người đọc. Bốn thứ bù vào:

1. **Phiếu làm trọng tài** (`/quan-tri/hoc`, khung "Nên viết lại trước"): xếp lời theo cận trên khoảng tin cậy Wilson 95 % của tỉ lệ
   "Đúng với mình", ít phiếu thì gộp theo chương. Trước khi đưa bản sửa lên, tải **mốc số phiếu**; vài tuần sau mở lại tệp ấy để so
   trước ↔ sau (chỉ tính phiếu mới, cần 30 phiếu mỗi bên). PR sửa lời nên dẫn con số này thay cho "đã soát".
2. **Kho chưa nối** (`engine/scripts/loi_chua_noi.py` → `docs/LOI-CHUA-NOI.md`): đo lời engine thật sự đọc, thay con số "10.338 câu
   chết" của cửa 3 vốn báo thừa. Trước khi xoá hay viết thêm, xem bảng này.
3. **Người rành nghề** (`engine/scripts/phieu_nguoi_doc.py` → `docs/phieu/50-hop-cho-nguoi-ranh-nghe.md`): 50 hộp nhiều người gặp nhất,
   kèm căn cứ, đọc trong khoảng một giờ. Mức `uy_quyen` nay hiện là "Máy soát theo uỷ quyền, CHƯA có người đọc".
4. **PR lời nhỏ**: tối đa 100 câu, tách khỏi PR mã (`scripts/harness/kiem_co_pr.py`).

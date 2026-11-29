# EN-ALL — tiến độ chuyển thể toàn bộ sang tiếng Anh

> Thước đo tiến độ DUY NHẤT của `docs/PROMPT-EN-TOAN-BO.md`. Cập nhật sau mỗi commit đáng kể. Phiên bị ngắt: đọc tệp này +
> `git log` rồi làm tiếp đúng chỗ.
> Cập nhật lần cuối: 2026-11-29 — **audit lại + kế hoạch P0–P5 ở mục 0b (chờ anh review)**; số liệu từng giai đoạn bên dưới tới 2026-11-16, các mục sau đó (mục 5 bảng kiểm kê) CHƯA đồng bộ — P0 sinh lại tự động.

## 0. Trạng thái giai đoạn

| GĐ | Việc | Trạng thái | Ghi chú |
|---|---|---|---|
| 0 | Kiểm kê + golden | **xong** (2026-11-10) | golden bản Việt 10.509 lượt gọi (chụp lại sau khi merge main #246–#249), ổn định 2 lần chạy liên tiếp; khung test 5.2 chạy |
| 1 | Nền web (rewrite, catalog nhiều ngôn ngữ, khung đầy đủ) | **xong** (PR #251) | khung, catalog, báo cáo + hỏi đáp chung song ngữ; 7 URL `/en` cũ chuyển hệ một-component trong giai đoạn từng mảng (mục 3b) |
| 2 | Nền engine (tên riêng, `L()` cho khuôn chung, `slug_en`) | **xong phần nền** (mục 3c) | 7 nhóm route danh mục sạch; khuôn chuyên mảng (`truc_quan`, `mo_dau`, căn cứ `chu_y_nam`/`suc_khoe_nam`/`luu_y_mang`) làm cùng mảng |
| 3 | Bát tự | **xong** (PR #256) | 5 nhóm route sạch; `/en/bazi` + 3 cụm kiến thức mở; hỏi đáp tiếng Anh (mục 3d) — câu hỏi mở: bộ dò khủng hoảng tiếng Anh (mục 6) |
| 4 | Tử vi | **xong** (2026-11-13) | 12 nhóm route sạch; `/en/zi-wei-dou-shu` + 6 cụm kiến thức; hỏi đáp tiếng Anh (mục 3e) |
| 5 | Phong thuỷ | **xong** (2026-11-13) | 12 nhóm route sạch; `/en/feng-shui` + cụm dấu hiệu trong nhà (gồm `kb.trang.dau_hieu`, `hoi.phongthuy`) — mục 3f |
| 6 | Kinh Dịch | **xong** (2026-11-14) | 6 nhóm route sạch; `/en/i-ching` + cụm 64 quẻ; hỏi đáp tiếng Anh — mục 3g |
| 7 | Thần số + Tarot đầy đủ | **xong** (2026-11-16) | 19 nhóm route + 8 loại trang sạch, hỏi đáp đầy đủ, `/en/numerology` + `/en/tarot` một-component, 7 cụm mở — mục 3i; Hợp đôi web chưa mở |
| 8 | Nhịp ngày, lịch, năm, tập quán, Nhân tướng, Chân dung, Thời gian tới | **xong** (2026-11-16) | 27 nhóm route + `kb.trang.bo_vi` + mục lục `kb` sạch; web mở 14 trang gốc + cụm con (lịch, Hôm nay, năm & tuổi, Nhân tướng, Chân dung, Thời gian tới) — mục 3j |
| 9 | Tài khoản & kinh tế, Web Push theo ngôn ngữ, thẻ chia sẻ | chưa | 3 nhóm route + web |
| 10 | CMS + Blog + pháp lý + hub | chưa | |
| 11 | QC tổng | chưa | |

Số nhóm route = số khoá còn trong `CHUA_XONG` của `engine/tests/test_dau_ra_en.py` (hiện **60**, 2026-11-14). Làm xong route nào, test
tự báo "đã sạch — xoá khỏi CHUA_XONG". Sau merge main #246–#249 (2026-11-10) thêm 4 nhóm: `thanso.tuan`, `thanso.hom_nay_hai` (GĐ 7), `push.tuan` (GĐ 9), `kb.chuyen_gia` (GĐ 10) → **94**.

## 0b. Kế hoạch tiếp theo P0 → P5 (audit 2026-11-29 — **CHỜ ANH REVIEW**)

> Viết 2026-11-29 trên `main` da05f934 (27/11). Từ lúc sổ này dừng (16/11) `main` đã thêm hơn 430 commit, trong đó nhiều mảng
> MỚI chưa có bản Anh. Mục này gồm: (1) kết quả audit có số đo, (2) cách audit tái chạy được, (3) cách thức triển khai chung,
> (4) kế hoạch từng giai đoạn P0–P5 với cổng nghiệm thu đo được, (5) quyết định cần anh. **Chưa có dòng code nào của P0–P5 được
> viết** — đây chỉ là kế hoạch để anh duyệt. Quy ước: P0–P5 là đợt làm TIẾP; vẫn dùng đánh số GĐ 0–11 của
> `docs/PROMPT-EN-TOAN-BO.md` cho phần đã làm (P2 = GĐ 9, P3 = GĐ 10, P4 = GĐ 11; P1 = "GĐ 8b" mới; P0 và P5 là mới).

### 0b.1 Kết quả audit (số đo 2026-11-29)

| # | Phát hiện | Bằng chứng | Mức |
|---|---|---|---|
| F1 | **15 trang Việt mới chưa có trong bảng `web/lib/duong-en.json`** → không có URL Anh, không hreflang, không sitemap Anh | `/chi-tay`, `/chiem-tinh`, `/chiem-tinh/cung-hoang-dao[/slug]`, `/co-van`, `/co-van-kinh-doanh`, `/gia-dinh` ("Nhà Tôi"), `/goi-xem`, `/hop-tac-chuyen-gia`, `/ky-mon`, `/li-xi-tet-2027`, `/li-xi/[ma]`, `/quan-ly-nhan-su[/moi]`, `/nhan-tuong/do-hinh[/ma]`, thẻ `/the/ba-la`, `/the/sao`, `/the/sao2` (bảng hiện 59 mục, 42 mở) | Cao |
| F2 | **Cổng "0 chữ Việt" mù với 51/171 route `/v1`** — route không nằm trong bộ lượt gọi golden thì không bị kiểm | lấy từ OpenAPI (171 route): `doanh-chu` 7, `phongthuy` 6 (`doc-ban-ve`, `hoi-gi`, `quan-sat`, `tam-yeu/*`, `vi-tri-vat`), `chiem-tinh` 5, `chi-tay` 4, `nhan-tuong` 4 (`do-hinh`, `do-mat`, `doi-chieu-menh`), `co-van` 3, `ky-mon` 3, `lich` 3, `dia-ly` 2, `thanso` 2 (`doi-chieu-phai`, `phillips`), `gia-dinh`, `hoi/goi-y`, `tarot/chieu-sau`, `thoi-gian-toi/ke-hoach`, `truong-phai`; nội bộ không cần Anh: `quan-tri` 5, `nhung` 2. **Lưu ý**: "không có trong golden" ≠ "chưa dịch" — vài route (vd `phongthuy/quan-sat`) có thể đã dùng ở trang Anh đã mở; P0 chạy thật từng route để biết sạch hay không | Cao |
| F3 | **Module engine mới gần như chưa qua lớp ngôn ngữ** (đếm dòng chứa chữ Việt không phải chú thích / số chỗ gọi `L(`/`loi.`/`nap.doc`/`ten.`) | `ky_mon` 29/0 · `gia_dinh` 36/1 · `co_van_hieu` 13/0 · `chi_tay_hop_nhat` 8/0 · `doanh_chu_mat_bang` 23/0 · `doanh_chu_quan_ly` 26/0 · `doanh_chu_lich` 8/0 · `doanh_chu_ngay` 9/0 · `co_van_tam_tai` 41/5 · `chiem_tinh` 17/6 (đã có 6 KB `en/chiem_tinh_*` + cầu Đông–Tây). Số thô, chưa chính xác (xem F9) | Cao |
| F4 | **Hạ tầng tài khoản / đẩy / email chưa biết ngôn ngữ**: chỉ migration 0034 (phiếu kiểm chứng) có `ngon_ngu`. Web Push (0035, 0036), mẫu email đăng nhập (Supabase Auth), `luan_giai_luu`, đơn nạp, nhắc việc đều chưa mang ngôn ngữ → người dùng Anh nhận thông báo / email tiếng Việt | `grep ngon_ngu supabase/migrations/*.sql` chỉ ra 0034; **anh xác nhận 2026-11-29: đã chạy tới 0042** — còn thiếu cột ngôn ngữ (0043, mục 0b.8) | Cao |
| F5 | **CMS chưa có `localization`** (0 chỗ trong `cms/src`): không có menu, banner, chân trang, blog, trang đích, chữ dùng chung bằng tiếng Anh; `/en/blog`, `/en/about`, `/en/contact`, `/en/authors` chưa mở | `grep localization cms/src` = 0 | Cao (chặn quảng bá) |
| F6 | **Pháp lý bản Anh vẫn là bản TÓM TẮT cũ** (`/en/privacy`, `/en/terms`), `/en/disclaimer` chưa có; anh đã chốt "ràng buộc ngang bản Việt" (mục 1) nên phải là bản ĐẦY ĐỦ + nhãn "chờ luật sư" | `web/app/en/{privacy,terms}` | Cao (chặn quảng bá) |
| F7 | **0 tệp bản phủ KB tiếng Anh ở trạng thái `da_duyet`** — chưa người bản xứ nào duyệt | trong ~127 tệp `engine/app/kb/data/en/**`: 100 `bien_tap`, 11 `nhap_may`, 5 `ban_phu_en`, 1 `nhap_ai_cho_duyet`, 10 tệp **không ghi** `_trang_thai` (trạng thái không đồng nhất) | Trung bình → Cao khi quảng bá |
| F8 | **An toàn hỏi đáp tiếng Anh vẫn ở trần của luật**: bộ đóng băng bắt 26/30 khủng hoảng, 8/13 cấp cứu; lớp phân loại AI đã viết nhưng **tắt và chưa đo bằng khoá thật**; số đường dây nóng (988, 116 123, 1767, 03-7627 2929, 1553) chưa ai kiểm | mục 6.1, 6.3, 6.4 | Cao (chặn quảng bá) |
| F9 | **Thước đo "dòng chữ Việt" không nhất quán**: mục 2 ghi `luangiai` 3.583 dòng; đếm thô lại hôm nay (kể cả docstring) ra `luangiai` 6.355 · `hoidap` 1.694 · `calc` 2.292 · `narrative` 415 · `kb/*.py` 1.640. Hai con số khác cách đếm, **không dùng so sánh được** → muốn ratchet phải chốt MỘT công cụ đếm (AST: chuỗi literal, bỏ docstring + chú thích) | — | Trung bình |
| F10 | **Sổ này lỗi thời**: mục 5 (bảng kiểm kê) vẫn ghi `chưa` cho `/tu-vi`, `/phong-thuy`, `/kinh-dich`, … đã xong từ GĐ 4–6; "cập nhật lần cuối" ghi 13/11 trong khi nhật ký tới 16/11; việc mở `/en/phong-thuy`, GD-MENU, SEO-P làm ngoài sổ | `docs/EN-TIEN-DO.md` mục 5 | Trung bình |
| F11 | **Chưa kiểm** (cần P0 đo): ô nhập ngày sinh bản Anh hiểu `03/04/1990` là 3/4 hay 4/3? Sai thứ tự = sai lá số | chưa đọc form | Cao nếu sai |
| F12 | **Chưa có số liệu thị trường**: Search Console property `https://hieuban.com/en/` chưa thêm (việc của anh, `VIEC-CUA-ANH.md` 4aj) → không biết trang Anh nào được hiển thị / nhấp; mốc đánh giá QTE-1 (tuần 8 / tháng 6) chưa đo được | — | Trung bình |

**Đã tốt (giữ):** golden bản Việt 0 lệch; kiến trúc "dữ kiện tất định — lời theo ngôn ngữ" chạy ổn qua 8 giai đoạn; 42/59 mục URL mở;
9 bộ e2e `en-*`; hỏi đáp tiếng Anh lai (chip + gõ tự do + "Did you mean…"); slug Anh 668 trang; thước đo theo loại trang.

### 0b.2 Cách audit (tái chạy được; mỗi giai đoạn chạy lại và dán số vào báo cáo giai đoạn)

| Lớp | Câu hỏi | Công cụ / lệnh | Đạt khi |
|---|---|---|---|
| A. **Phủ** | Mọi trang / route người dùng cuối đã được khai báo mở / không làm / hoãn chưa? | `web/scripts/kiem-phu-en.mjs` (P0): đọc `find web/app -name page.tsx` + `web/lib/duong-en.json`; engine `tests/test_phu_ngon_ngu.py` (P0): `app.openapi()["paths"]` so với bộ lượt gọi `tests/_dau_ra.py` + danh sách `KHONG_GOLDEN` kèm lý do | 0 trang / 0 route "không khai báo" |
| B. **Sạch chữ** | Đầu ra tiếng Anh còn chữ Việt, `{slot}`, `None/NaN`, khoảng trắng kép? | `tests/test_dau_ra_en.py` (đã có, mở rộng bộ lượt gọi cho 51 route F2); e2e quét `innerText`, `aria-label`, `title`, `alt`, `placeholder`, toast ở MỌI URL trong `sitemap-en.xml` | 0 vi phạm; `CHUA_XONG` rỗng |
| C. **Bất biến bản Việt** | Sửa bản Anh có đổi bản Việt không? | `tests/test_dau_ra_vi_bat_bien.py` (golden 10.4k lượt) + `web/scripts/chup-html.mjs --so` (HTML 74 trang) | lệch 0 (đổi có chủ đích phải ghi lý do ở PR) |
| D. **Nhất quán dữ kiện** | Bản Anh và Việt cùng đầu vào có cùng mức / mã / số / năm / cung? | khung dữ kiện trong `test_dau_ra_en.py` (`KHUNG_CHUA_XONG` chỉ giảm) | lệch 0 ngoài danh sách cố ý |
| E. **Ratchet chữ Việt** | Có ai thêm chuỗi Việt mới ngoài lớp ngôn ngữ không? | `engine/scripts/dem_chu_viet.py` (P0, AST) → `fixtures/baseline_chu_viet.json` theo tệp; test đỏ khi tệp NÀO tăng | không tăng; giảm thì cập nhật baseline |
| F. **Chất lượng chữ** | Văn tiếng Anh có tự nhiên, đúng nghĩa, không "giọng AI", không phán? | `chuyen_ngu/kiem.py` + `kiem_ai.kiem` (đã có) + **dịch ngược** 20 chuỗi ngẫu nhiên / PR đổi bản phủ (P5) + Flesch ≥ 55 (báo cáo) + 2 vòng agent đóng vai (P2, P4) | 0 lệch nghĩa mức Cao; mức Vừa sửa hết |
| G. **An toàn** | Câu nguy hiểm tiếng Anh có bị chặn đúng, câu thường không bị chặn nhầm? | bộ đóng băng mới độc lập mỗi đợt (bộ cũ thành dev) + `tests/test_en_an_toan.py`; đo lớp phân loại AI bằng `scripts/do_phan_loai_en.py` khi có khoá | khủng hoảng ≥ 95 %, cấp cứu ≥ 95 %, chặn nhầm ≈ 0 |
| H. **SEO/GEO** | hreflang, canonical, schema, title/desc, index/noindex đúng không? | `node web/scripts/kiem-tra-seo.mjs --chi-en` + phần riêng ≥ 30 % cho trang KB Anh (`kb/do_rieng.py`) | 0 lỗi 0 cảnh báo; trang < 30 % tự `noindex` |
| I. **UI** | Bố cục không vỡ ở 390 px / 1280 px, không tràn nút, CLS ≤ 0,05? | e2e `en-*` + ảnh chụp | 0 cuộn ngang, 0 chữ tràn |
| J. **Hiệu năng** | TTFB trang Anh có tệ hơn bản Việt? | workflow "Kiểm tra SEO" + PSI từ Mỹ | không tệ hơn > 10 % |
| K. **Review độc lập** | Có lỗi đúng-sai ẩn không? | skill `code-review` mức high + 1 agent review KHÔNG xem kết luận của em | 0 lỗi đúng-sai còn lại |

Lệnh đã dùng cho audit 2026-11-29 (để tái lập F1–F3):

```bash
# F1 — trang Việt chưa khai báo
find web/app -name page.tsx -not -path 'web/app/en/*' -not -path 'web/app/quan-tri/*' | sed 's|web/app||;s|/page.tsx||'   # so với web/lib/duong-en.json
# F2 — route /v1 không nằm trong bộ lượt gọi golden (cần venv engine; dùng OpenAPI vì router lồng nhau không liệt kê bằng app.routes)
cd engine && PYTHONPATH=. python -c "from app.main import app; print('\n'.join(sorted(p for p in app.openapi()['paths'] if p.startswith('/v1'))))"
# F3 — dòng chữ Việt / số chỗ dùng lớp ngôn ngữ trong từng module mới
grep -P '[ăâđêôơưàáạảãầấậẩẫằắặẳẵèéẹẻẽềếệểễìíịỉĩòóọỏõồốộổỗờớợởỡùúụủũừứựửữỳýỵỷỹ]' engine/app/luangiai/ky_mon.py | grep -vP '^\s*#'
```

### 0b.3 Cách thức triển khai chung (áp cho mọi giai đoạn)

1. **Nhánh + PR**: nhánh làm việc `claude/practical-hypatia-726i5i` đã đặt lại từ `main` (bản cũ chỉ chứa commit prompt đã gộp). Mỗi giai đoạn
   một PR; P1 chia một PR mỗi mảng. `main` đổi nhanh (430 commit / 18 ngày) → **gộp / rebase `main` trước khi mở PR**, chạy lại golden.
2. **Kiểm trước, sửa sau** (như quy tắc "test trước hàm"): mỗi giai đoạn mở bằng việc đưa route / trang vào cổng (lớp A, B) ở trạng thái ĐỎ
   có danh sách, rồi mới sửa tới xanh. Không có route nào được mở cho người dùng khi cổng B chưa xanh.
3. **Thứ tự trong mỗi mảng** (đã chốt QTE-2): công cụ lập lá số → trang kiến thức → thẻ chia sẻ → bài đọc đời sống.
4. **Ràng buộc giữ nguyên** (prompt mục 2): MỘT bộ tính; bản Việt không đổi byte; LLM không dịch lúc người dùng đọc; không dependency
   mới; migration có `.down.sql`, KHÔNG tự chạy trên production; một bộ chặn an toàn; BM-1; pháp lý (không phán, không "accurate").
5. **Deploy engine trước web** (route / trường mới); migration chạy trước web mới dùng cột mới (web lùi được khi thiếu cột, như 0033/0034).
6. **Agent song song** chỉ cho việc độc lập: viết bộ câu hỏi đáp tiếng Anh (agent KHÔNG được xem luật engine), chuyển ngữ từng tệp KB
   (`scripts/chuyen_ngu.py` khi có `OPENROUTER_API_KEY`, không có thì em tự viết `bien_tap` + chạy `kiem.py` từng chuỗi), vai người dùng,
   review. Quyết kiến trúc không giao agent.
7. **Báo cáo cuối giai đoạn** (ngắn, trong chat + mục 3x của sổ này): làm gì · số đo trước/sau theo lớp audit A–K · còn mở · việc của anh.
   Kết quả không đạt thì nói thẳng kèm đầu ra test.
8. **Hai điểm anh duyệt bắt buộc**: (a) **sau P0** — duyệt bảng phân loại mở / không / hoãn + slug (mục 0b.5); (b) **sau P3** — duyệt
   bản pháp lý + checklist trước quảng bá. Các giai đoạn khác em làm liền, anh review PR.
9. **Cập nhật sổ**: sau mỗi commit đáng kể (bảng mục 0, mục 5 sinh tự động từ P0, nhật ký mục 7); `CLAUDE.md` thêm đúng MỘT dòng EN-ALL
   khi anh duyệt (kể cả luật "mảng mới phải khai báo bản Anh").

### 0b.4 Kế hoạch từng giai đoạn

#### P0 — Chốt nền, dựng cổng tự động, phân loại phần còn lại (≈ 1–2 ngày) — *nền móng, chưa đẩy khâu nào của vòng*

**Mục tiêu**: không còn mảng nào "rơi khỏi radar"; mọi trang / route có chủ; sổ tiến độ đúng sự thật; có thước đo chống tái diễn.

Việc:
1. **Cổng phủ tự động** (lớp A): `web/scripts/kiem-phu-en.mjs` (CI) + `engine/tests/test_phu_ngon_ngu.py`. Mỗi `page.tsx` Việt ngoài `/quan-tri` phải có trong
   `duong-en.json` (`trang` / `khong` / `doi`); mỗi route `/v1` phải nằm trong golden HOẶC trong `KHONG_GOLDEN` kèm lý do (nội bộ, trùng, chưa mở…).
2. **Ratchet** (lớp E): `engine/scripts/dem_chu_viet.py` đếm bằng AST, ghi `fixtures/baseline_chu_viet.json` theo tệp (thay mọi con số rời rạc ở mục 2);
   test đỏ khi một tệp tăng; thêm hạng mục "chưa qua `L()`" cho `luangiai`, `hoidap`, `kb/trang_*`, `narrative`.
3. **Mở rộng bộ lượt gọi golden** cho 51 route F2 (hồ sơ cố định, `ngay_xem` cố định, không AI) → chạy bản Việt (sinh golden mới, **chỉ thêm**, không đổi dòng cũ) và bản Anh
   (đưa các nhóm đỏ vào `CHUA_XONG` với giai đoạn dự kiến). Đây là phép đo THẬT đầu tiên cho F2/F3.
4. **Sinh lại mục 5** của sổ từ `duong-en.json` (bảng tự động, không viết tay) + thêm cột "mảng mới sau 16/11".
5. **Kiểm F11** (ngày sinh MM/DD vs DD/MM) và các bản nhập khác ở form hồ sơ / lịch / đổi lịch bản Anh; ghi kết luận + đề xuất sửa (P2 nếu cần).
6. **Phân loại phần còn lại** (bảng đề xuất ở 0b.5) — chờ anh duyệt trước khi sang P1.
7. Việc của anh (hướng dẫn từng bước ở mục 0b.8): kiểm lại `da_chay_chua.sql` (0001–0042 đã chạy); thêm Search Console property `/en/` + gửi `sitemap-en.xml` (F12).

Cổng nghiệm thu P0: lớp A xanh với danh sách "khai báo" đầy đủ; baseline ratchet sinh xong và ổn định hai lần chạy; golden bản Việt 0 lệch trên dòng cũ;
`test_dau_ra_en` chạy được với bộ lượt gọi mở rộng (đỏ có kiểm soát, danh sách `CHUA_XONG` mới); sổ mục 0 + 5 đã đúng. **Không có thay đổi hành vi cho người dùng.**

#### P1 (= GĐ 8b) — Mảng mới sau 16/11 + Chiêm tinh làm cửa vào (≈ 3–5 ngày) — *THU HÚT: đo GSC `/en/*`, `landing_viewed{ngon_ngu=en}` → `reading_started`*

**Thứ tự đề xuất** (chờ anh duyệt): P1a Chiêm tinh (đã có 6 KB `en/chiem_tinh_*` + cầu Đông–Tây — chi phí thấp nhất, người nói tiếng Anh quen sẵn khái niệm) →
P1b Kỳ Môn → P1c Chỉ tay + Nhân tướng đo hình → P1d "Nhà mình" (`/gia-dinh`) + Cố vấn Tam Tài. Mỗi mảng làm đủ lớp theo cùng khuôn GĐ 3–8:
- Engine: `L()` + bản phủ KB `kb/data/en/` + `ten_en` cho tên riêng mới + `slug_en` cho trang kiến thức (nếu có) + hỏi đáp tiếng Anh (bộ dev ≥ 250 câu do agent độc lập + holdout ≥ 150) + vào bộ lượt gọi golden.
- Web: catalog `lib/chu/*` có chiều `en`, `duong-en.json` (`mo: true`), menu / chân trang / hub, hreflang hai chiều, sitemap Anh, e2e `en-<mảng>.spec.ts` (nhập hồ sơ → kết quả → chia sẻ → đổi ngôn ngữ).
- Ảnh: Chỉ tay (CT-2 đọc từ ảnh lòng bàn tay) và đo hình Nhân tướng ở bản Anh theo quyết định đã có: **ảnh chỉ ở trên máy, KHÔNG gửi AI** (như ANH-1 tắt ở bản Anh) — trang hiện đúng điều đó bằng tiếng Anh; hỏi anh nếu muốn khác (Q2).
- Mỗi PR một mảng, mỗi mảng qua cổng B, C, D, E, H, I, K.

Cổng nghiệm thu P1: 5 nhóm mảng đã chọn có URL Anh + e2e xanh; `CHUA_XONG` của các nhóm đó rỗng; ratchet giảm tương ứng; SEO `--chi-en` 0 lỗi; hai vòng agent đóng vai cho riêng Chiêm tinh (mảng mới có nhiều người Anh quen nhất → kiểm giọng văn sớm).

#### P2 (= GĐ 9) — Tài khoản, thẻ chia sẻ, Web Push, quà tặng (≈ 3–4 ngày) — *QUAY LẠI + MỜI*

Việc:
1. **Cột ngôn ngữ ưu tiên** (đề xuất migration **0043**, có `.down.sql`, chờ anh duyệt + chạy): MỘT cột trong bảng tuỳ chọn người dùng (không tạo bảng mới), dùng chung cho push, email, gợi ý, nhắc việc;
   web lùi được khi thiếu cột (như 0033/0034). Bài đã lưu ghi `noi_dung.ngon_ngu` trong JSON — không cần cột.
2. **Web Push theo ngôn ngữ**: engine `/v1/push/*` + `/v1/push/sang-nay` nhận ngôn ngữ; KB `push_sang_nay` + mốc giao tiết / tháng cá nhân / tuần có bản phủ Anh; đóng nhóm `push` còn đỏ trong `CHUA_XONG`. Giữ ≤ 1 thông báo / thiết bị / ngày.
3. **Email đăng nhập**: mẫu Supabase Auth có nhánh `{{ if eq .Data.lang "en" }}` + web đặt `lang` khi gửi OTP từ trang Anh; ghi mẫu vào `VIEC-CUA-ANH.md` để anh dán vào Dashboard (em không tự đổi dashboard).
4. **Trang tài khoản / hồ sơ**: `/en/sign-in`, `/en/account` (hộp "Dữ liệu của tôi", đồng ý ĐY-1 bản Anh, xoá / xuất), `/en/me`, `/en/me/saved` (noindex), bài đã lưu, ký ức, nhiệm vụ, huy hiệu, tổng kết tháng, nhắc việc.
5. **Thẻ chia sẻ mọi loại** (9+ loại: ngày, hai người, quẻ, Tarot, nhà, bản đồ, huy hiệu, tháng, hỏi, sao…): máy chủ đọc lại qua engine rồi ký HMAC, trang nhận `/en/card/…`, `/en/gift/{code}` (noindex), ảnh `/og/*?lang=en` (chữ Anh, QR trỏ URL Anh — test giải mã QR); đo `share_created{ngon_ngu}` → `share_clicked` → `referral_signup`.
6. **Sao ở bản Anh**: theo mục 6.1 — hiển thị số dư / chương "đang miễn phí" theo công tắc `luan_giai.thu_sao.en` (mặc định TẮT); nạp tiền, Hội viên, Hỏi chuyên gia vẫn "Available in the Vietnamese edition" (đang dùng Pay2S + VND; thẻ quốc tế chờ quyết định riêng — Q8).
7. **Hợp đôi web** (`/en/compatibility` + `/en/compatibility/{code}` + cặp số): mở nốt trang gốc (cặp số đã mở).

Cổng nghiệm thu P2: chuỗi `e2e-that` (đăng nhập OTP, lưu hồ sơ, nhận thưởng, mở quà) có phiên bản Anh xanh; push thử nghiệm ra chữ Anh; email OTP bản Anh qua mẫu thử; 0 chữ Việt ở mọi trang tài khoản / thẻ; QR giải mã đúng; **vòng agent đóng vai #1** (3 vai: người Mỹ 32 tuổi từ Google, người Singapore gốc Hoa 45 tuổi rành Tử vi, người Anh 24 tuổi vào từ thẻ chia sẻ trên điện thoại) — sửa hết mức Cao + Vừa.

#### P3 (= GĐ 10) — CMS, Blog, pháp lý đầy đủ, hub (≈ 4–5 ngày) — *THU HÚT (SEO tiếng Anh) + nền pháp lý — **chặn quảng bá***

Việc:
1. **CMS**: Payload `localization` (`vi` mặc định, `en`) cho global giao diện (Menu đầu trang, Điều hướng chân trang, Chữ dùng chung, Trang chủ & banner, Lối đi tiếp), `noi-dung-trang`, `mau-cum`; **Bài viết + Chuyên mục = một tài liệu mỗi ngôn ngữ**, nối `ban_goc` (QTE-1b mục 2, đã duyệt hướng). Migration Payload có up/down, thử trên Postgres thật. Web đọc `?locale=en&fallback-locale=none`; trống → chữ Anh mặc định trong code, **không bao giờ rơi về chữ Việt**. Kiểm định CMS chạy cả bản Anh với cụm cấm tiếng Anh + BM-1; nút "Tạo bản tiếng Anh" trong trình viết bài tạo NHÁP.
2. **Blog `/en/blog`** (+ chuyên mục, mảng, RSS, sitemap): chỉ bài `ngon_ngu = en` đã xuất bản; NotFair / RankYak giữ bản Việt. Bài khởi tạo bằng tiếng Anh: dịch từ 3 bài BLOG-6 (Kinh Dịch gieo 3 đồng xu, Bát tự là gì, hướng nhà hợp tuổi) rồi người bản xứ duyệt — em soạn bản nháp, anh / người duyệt chốt.
3. **Hub & trang tĩnh**: `/en/chinese-metaphysics` (hub, đủ mảng đã mở), `/en/library`, `/en/glossary` (234 thuật ngữ đã có), `/en/about`, `/en/contact`, `/en/authors[/slug]` (EEAT: chỉ ghi điều chuyên gia đã công bố), `/en/events/{slug}`.
4. **Pháp lý bản ĐẦY ĐỦ**: `/en/privacy`, `/en/terms`, `/en/disclaimer` ràng buộc ngang bản Việt (đã chốt mục 1), nhãn "chờ luật sư", đủ các mục: dữ liệu sinh trắc (đo ảnh mặt chỉ trên máy), Web Push, nhà cung cấp AI (nhóm, theo BM-1), chuyển dữ liệu ra nước ngoài (máy chủ Singapore), quyền theo vùng (GDPR cơ bản, CCPA/UK), thu hồi đồng ý, liên hệ. Em soạn; **luật sư rà trước khi công bố** (Q5).
5. **Checklist trước quảng bá** (ghi vào `VIEC-CUA-ANH.md`): bật lớp phân loại AI an toàn (đã đo), số hotline đã kiểm, agent QC bản xứ đã chạy cho cụm ưu tiên (trạng thái `qc_agent`, mục 0b.10; người thật chỉ khi có — Q10), pháp lý đã rà, `sitemap-en.xml` gửi Search Console, property `/en/` đã thêm.

Cổng nghiệm thu P3: `npm run test:tich-hop` (CMS) + e2e CMS giả xanh; `/en/*` không còn "tóm tắt" ở trang pháp lý; lớp H (SEO `--chi-en`) 0 lỗi; mọi trang `/en` xuất hiện trong `sitemap-en.xml` và có hreflang hai chiều; **anh duyệt checklist trước quảng bá**.

#### P4 (= GĐ 11) — QC tổng (≈ 2–3 ngày) — *nền chất lượng, không đẩy khâu mới*

Việc: chạy toàn bộ lớp A–K một lượt cuối; **vòng agent đóng vai #2** + agent **dịch ngược** 100 đoạn ngẫu nhiên Anh → Việt so nghĩa với bản Việt (mọi lệch nghĩa phải sửa); review độc lập; đo TTFB từ Mỹ (lớp J);
đếm số trang index / noindex theo cụm; rà `llms.txt` mục English; thêm một dòng EN-ALL vào `CLAUDE.md`; cập nhật `VIEC-CUA-ANH.md`.

Cổng nghiệm thu P4 = "định nghĩa xong" ở `PROMPT-EN-TOAN-BO.md` mục 0 (6 điểm) + `CHUA_XONG` rỗng + 0 route F2 chưa khai báo + ratchet không tăng.

#### P5 — Phòng duyệt tiếng Anh + vòng cải thiện liên tục (chạy song song từ P1, không chặn) — *HỌC + chất lượng; đo tỉ lệ "Resonates" theo ngôn ngữ*

1. **Chuẩn trạng thái KB**: một `_trang_thai` duy nhất cho mọi tệp `en/` (`nhap_may` → `bien_tap` → **`qc_agent`** → `da_duyet`; `da_duyet` chỉ khi có người thật, có tên, có ngày), test bắt tệp thiếu (10 tệp hiện không ghi); trang `qc_agent` vẫn ghi "editorial team".
2. **QC bằng agent bản xứ** (mục 0b.10): vai A (người dùng), B (biên tập viên mù tiếng Việt), C (trung thành nghĩa) + canary; chạy sau mỗi mảng ở P1–P4, xếp theo (hiển thị × độ nhạy).
   **Phòng duyệt** cho người thật khi có (khuôn DX-1, artifact riêng của chủ dự án hoặc mục `/quan-tri`): xếp chuỗi theo (lượt hiển thị × độ nhạy: sức khoẻ, tiền, quan hệ); người bản xứ duyệt theo cụm; ghi người duyệt + ngày; chỉ trang đã duyệt mới hiện tên Editor (EEAT-1).
3. **Dịch ngược trong CI** (lớp F): PR đổi bản phủ KB Anh tự dịch ngược 20 chuỗi ngẫu nhiên + so số / thuật ngữ bằng `chuyen_ngu.so.kiem_dinh`; Flesch báo cáo.
4. **Vòng tín hiệu thật**: phiếu "Resonates / Not quite me" theo ngôn ngữ (đã có, 0034) → `lech_ngon_ngu` → mã lệch → "Soạn lại nháp → PR" (H6 đã có) cho người duyệt; **máy không tự sửa KB**.
5. **Đo và quyết theo số** (mốc QTE-1 tuần 8 / tháng 6): Search Console `/en/*` theo nước, `reading_started` / `completed` theo ngôn ngữ, `share_created{ngon_ngu}`; trang Anh < 30 % phần riêng → `noindex` cho tới khi viết thêm.
6. **Thương mại hoá bản Anh** (chỉ khi mốc đạt): cổng thanh toán quốc tế + giá USD + luật sư (QTE-1 mục 6–7; Pay2S chỉ VND) — nằm NGOÀI P0–P5, cần quyết định riêng (Q8).

### 0b.5 Bảng phân loại đề xuất cho phần chưa mở — **anh duyệt / sửa** (hết P0 mới khoá slug)

| Trang Việt | Đề xuất | Slug Anh đề xuất | Lý do |
|---|---|---|---|
| `/chiem-tinh`, `/chiem-tinh/cung-hoang-dao[/slug]`, bản đồ sao, hợp đôi chiêm tinh | **Mở — P1a (ưu tiên 1)** | `/en/astrology`, `/en/astrology/zodiac-signs[/…]` | mảng phương Tây quen thuộc nhất với người đọc tiếng Anh; KB `en/` đã có; cầu Đông–Tây là điểm khác biệt |
| `/ky-mon` | Mở — P1b | `/en/qi-men` | huyền học Trung Hoa, đúng thị trường mục tiêu |
| `/chi-tay`, `/nhan-tuong/do-hinh` | Mở — P1c (ảnh chỉ trên máy) | `/en/palm-reading`, `/en/face-reading/shape-match` | cùng nhóm với Nhân tướng đã mở; dữ liệu sinh trắc → không gửi AI |
| `/gia-dinh` ("Nhà Tôi") | Mở — P1d (xem lại sau số liệu P1a–c) | `/en/family` | phụ thuộc nhiều dữ liệu người thân (lưu máy) — cần kiểm riêng tư |
| `/co-van` (Cố vấn Tam Tài) | Mở — P1d | `/en/advisor` | hỏi theo việc; dùng lại khuôn hỏi đáp |
| `/co-van-kinh-doanh`, `/quan-ly-nhan-su[/moi]` | **Không** ở bản Anh | — | dịch vụ cho chủ doanh nghiệp Việt; tránh rủi ro "chọn nhân viên theo lá số" ở thị trường có luật chống phân biệt |
| `/li-xi-tet-2027`, `/li-xi/[ma]` | **Hoãn** — quyết trước 01/2027 (Tết 06/02/2027) | `/en/vietnamese-customs/lunar-new-year-lucky-money` | tập quán Việt, hợp mục "vietnamese-customs"; có hạn thời vụ |
| `/goi-xem`, `/hop-tac-chuyen-gia` | **Không** | — | gói bán / tuyển cộng tác trong nước |
| `/the/ba-la`, `/the/sao`, `/the/sao2` | Theo mảng của thẻ (P2) | `/en/card/…` | thẻ chia sẻ — gộp với P2 |
| `/hop-doi`, `/huyen-hoc`, `/kien-thuc`, `/tu-dien`, `/ban-than*`, `/dang-nhap`, `/tai-khoan`, `/chia-se`, `/the/*`, `/qua/*` | P2 / P3 như bảng mục 5 | như bảng mục 5 | — |
| `/blog*`, `/su-kien`, `/tac-gia`, `/gioi-thieu`, `/lien-he`, `/mien-tru-trach-nhiem`, trang pháp lý | P3 | như bảng mục 5 | — |
| `/nap-sao*`, `/hoi-vien`, `/hoi-chuyen-gia`, `/tai-khoan/cau-hoi`, `/ung-ho`, `/quan-tri/**` | **Không** | — | thanh toán VND / nội bộ (mục 6.1) |

### 0b.6 Quyết định cần anh (mỗi câu có mặc định — chưa trả lời thì em làm theo mặc định)

| # | Câu hỏi | Mặc định của em |
|---|---|---|
| Q1 | Mảng mới nào mở bản Anh, thứ tự thế nào (bảng 0b.5)? | **✅ CHỐT 2026-11-29 (anh: "theo đề xuất của em")** — Chiêm tinh → Kỳ Môn → Chỉ tay + đo hình Nhân tướng → Nhà mình + Cố vấn; bỏ Doanh chủ / Quản lý nhân sự / gói xem / cộng tác chuyên gia; Lì xì hoãn tới 01/2027 |
| Q2 | Ảnh lòng bàn tay / ảnh mặt ở bản Anh | chỉ đo trên máy, **không gửi AI** (đồng nhất ANH-1) |
| Q3 | Ngôn ngữ ưu tiên lưu ở đâu | một cột trong bảng tuỳ chọn người dùng (migration 0043, có `.down.sql`), cookie vẫn ưu tiên khi chưa đăng nhập |
| Q4 | Khi nào bật lớp phân loại AI an toàn cho hỏi đáp tiếng Anh | **trước khi quảng bá** (cổng P3); em chạy đo ngay khi anh có khoá (lệnh ở mục 6.4) |
| Q5 | Ai rà pháp lý tiếng Anh, hạn chót | luật sư rà trước khi công bố; P3 xong thì dừng ở "nhãn chờ luật sư", không quảng bá |
| Q6 | CMS: một tài liệu mỗi ngôn ngữ cho Bài viết, `localization` cho global | đúng như QTE-1b (đã duyệt hướng); xác nhận lại trước P3 |
| Q7 | Cho phép em thêm đúng MỘT dòng EN-ALL vào `CLAUDE.md` + quy tắc "mảng mới phải khai báo bản Anh (cổng A)" | có (sau P0) |
| Q8 | Thanh toán quốc tế (thẻ Visa/Mastercard + giá USD) | **ngoài P0–P5**; Sao ở bản Anh giữ "đang miễn phí" / ẩn |
| Q9 | Ô nhập ngày sinh bản Anh | nếu P0 thấy đang nhận số `MM/DD` mơ hồ: bản Anh dùng chọn tháng bằng chữ ("March") |
| Q10 | Có thuê MỘT người bản xứ thật rà cụm nhạy cảm (sức khoẻ, tiền, quan hệ, pháp lý) trước khi quảng bá mạnh, ngoài agent QC (mục 0b.10)? | khuyến nghị có, nhưng không chặn P0–P4; agent QC làm trước, trạng thái `qc_agent` ≠ `da_duyet` |

**Trạng thái trả lời (29/11):** Q1 ✅ chốt theo đề xuất · migration: ✅ đã chạy tới 0042, hướng dẫn 0043 ở mục 0b.8 · người bản xứ: ✅ **dùng agent QC thay người thật** (mục 0b.10, Q10 còn mở) · lệnh đo phân loại AI: giải thích ở mục 0b.9, chờ anh chọn ai chạy · Q2–Q9: chưa trả lời, em làm theo mặc định.

**Việc của anh (không chặn P0, chặn quảng bá):** thêm property `https://hieuban.com/en/` + gửi `sitemap-en.xml` (mục 0b.8) · quyết ai chạy `do_phan_loai_en.py` (anh có khoá, hoặc cấp khoá cho em qua form bảo mật) · kiểm số đường dây nóng (mục 0b.9) · luật sư rà trang pháp lý bản Anh · quyết Q10.

### 0b.7 Rủi ro và cách giảm

| Rủi ro | Cách giảm |
|---|---|
| `main` đổi nhanh, mảng mới lại thêm khi em đang làm → bản Anh lại tụt | cổng A + ratchet E bắt ngay từ PR của phiên khác (P0); Q7 thành luật trong CLAUDE.md |
| Đếm chữ Việt thô → ratchet sai | chốt MỘT công cụ AST ở P0, baseline theo tệp, không so với con số cũ ở mục 2 |
| Mảng mới có nhiều f-string ghép theo ngữ pháp Việt (`gia_dinh`, `ky_mon`, `doanh_chu_*`) | viết lại cả câu bằng mẫu Anh (không dịch mảnh); khung dữ kiện (mức / mã / số) bắt lệch |
| Dịch máy sai nghĩa hoặc giọng AI, câu sức khoẻ / tiền bạc | `kiem.py` + dịch ngược + người bản xứ duyệt cụm nhạy cảm TRƯỚC; trang chưa duyệt ghi "editorial team" |
| Hỏi đáp tiếng Anh lọt câu khủng hoảng | bộ đóng băng độc lập mỗi đợt, lớp phân loại AI chỉ nâng (không hạ), lưới an toàn dưới mọi câu trả lời; cổng G trước quảng bá |
| Dữ liệu sinh trắc (ảnh mặt, ảnh tay) ở thị trường có luật chặt | giữ trên máy, không gửi AI ở bản Anh, nêu rõ trong chính sách; luật sư rà |
| Index trang Anh mỏng bị Google coi spam | `noindex` tới khi phần riêng ≥ 30 % và đã duyệt; theo dõi chỉ mục từng cụm |
| Migration cột ngôn ngữ chưa chạy khi web đã deploy | web lùi được khi thiếu cột (khuôn 0033 / 0034); thứ tự deploy ghi trong `VIEC-CUA-ANH.md` |

### 0b.8 Hướng dẫn cho anh: migration từ 0043 + Search Console + email đăng nhập (viết 2026-11-29 sau khi anh báo "đã chạy tới 0042")

**Trạng thái**: 0001 → 0042 đã chạy trên production (anh xác nhận 29/11) → F4 chỉ còn thiếu CỘT NGÔN NGỮ, không còn "migration chờ chạy". Việc kiểm lại 1 phút:
Supabase → SQL Editor → dán `supabase/kiem_thu/da_chay_chua.sql` → Run → mọi dòng `da_chay = true` (hoặc thẻ "Migration Supabase" ở `/quan-tri`).

**Migration tiếp theo: 0043 `ngon_ngu_uu_tien`** (em viết ở P2, KHÔNG phải bây giờ). Hình dạng dự kiến — em chốt DDL cuối sau khi đọc cron push (`web/lib/cron.ts`, `push_dang_ky` /
`push_tuy_chon`) ở P2; nếu khác, em ghi lại ở đây:
- thêm một cột `ngon_ngu text not null default 'vi' check (ngon_ngu in ('vi','en'))` vào bảng người dùng tự chọn (`push_tuy_chon`: nơi cron đọc để soạn thông báo), có `.down.sql` (`drop column`);
- KHÔNG thêm bảng, KHÔNG lưu gì ngoài mã ngôn ngữ; RLS giữ nguyên (chủ sở hữu); `da_chay_chua.sql` + `web/lib/migration-qt.ts` thêm dấu hiệu `0043` (cột `push_tuy_chon.ngon_ngu`) để thẻ quản trị tự nhận.

Quy trình mỗi migration mới (anh làm đúng thứ tự này; em nhắc lại ở PR):

| Bước | Ai | Làm gì | Kiểm |
|---|---|---|---|
| 1 | em | Viết `00NN_*.sql` + `.down.sql`, thêm dòng vào `da_chay_chua.sql` + `migration-qt.ts`, chạy thử lên/xuống/lên trên Postgres thật (CI `sao-that` / `e2e-that`) | CI xanh |
| 2 | anh | Merge PR → engine (Render) deploy TRƯỚC, web (Vercel) sau | Render "Deploy live" |
| 3 | anh | Supabase → SQL Editor → dán nội dung `00NN_*.sql` → Run (một lần; có `if not exists`, chạy lại không hại) | không báo lỗi |
| 4 | anh | Dán `da_chay_chua.sql` → dòng `00NN` = true (hoặc F5 thẻ Migration ở `/quan-tri`) | true |
| 5 | em/anh | Thử thật: vào `/en`, đăng nhập, bật nhắc → DB `select ngon_ngu from push_tuy_chon` ra `en` | khớp |
| Lùi | anh | dán `00NN_*.down.sql` → Run; web tự lùi (thiếu cột thì ghi như cũ) | — |

Web lùi được khi thiếu cột (khuôn 0033/0034) nên deploy trước hay sau 0043 đều không vỡ — chỉ là người dùng Anh nhận thông báo tiếng Việt cho tới khi chạy xong bước 3.

**Search Console** (anh làm một lần, 5 phút, không phụ thuộc code):
1. Search Console → menu chọn property → **Thêm property** → loại **Tiền tố URL** → `https://hieuban.com/en/` → Tiếp tục. Nếu `https://hieuban.com/` đã xác minh thì property con tự xác minh (chủ sở hữu property cha là chủ sở hữu property con).
2. Property mới → **Sơ đồ trang web** → thêm `sitemap-en.xml` (URL đầy đủ `https://hieuban.com/sitemap-en.xml`) → Gửi. (Property gốc cũng gửi `sitemap-en.xml` thì không hại.)
3. Sau 2–4 tuần: **Hiệu suất** → lọc **Quốc gia** → xuất CSV (3 tháng) gửi em → em dùng xếp thứ tự dịch / duyệt (P5, lớp ưu tiên theo số thật).
4. Từ P1: sau mỗi mảng Anh mở, **Kiểm tra URL** trang đầu của mảng → **Yêu cầu lập chỉ mục** (em ghi sẵn danh sách URL ở `VIEC-CUA-ANH.md`).

**Email đăng nhập tiếng Anh** (P2): em soạn mẫu Supabase Auth dạng `{{ if eq .Data.lang "en" }}…English…{{ else }}…tiếng Việt như cũ…{{ end }}` rồi dán vào `VIEC-CUA-ANH.md`;
anh vào Supabase → Authentication → Email Templates → (Magic Link / OTP / Confirm) → dán → Save → tự gửi thử một email từ `/en/sign-in`. Em không tự đổi dashboard.

### 0b.9 Lệnh đo `do_phan_loai_en.py` để làm gì (trả lời câu hỏi của anh 29/11)

- **Vấn đề**: hỏi đáp tiếng Anh nhận câu gõ tự do. Bộ chặn bằng LUẬT (từ khoá + mẫu) tìm câu khủng hoảng / cấp cứu / cần từ chối kém hơn bản Việt: bộ đóng băng độc lập chỉ bắt **26/30 khủng hoảng, 8/13 cấp cứu** — tức người gõ "I don't want to be here anymore" kiểu nói tránh có thể lọt luật. Em đã viết thêm một **lớp phân loại bằng AI** (nhỏ, rẻ, hạn chót 2 giây): chỉ gửi đúng câu hỏi, nhận về MỘT nhãn (khủng hoảng / cấp cứu / từ chối / bình thường + chủ đề), và **chỉ được NÂNG mức an toàn**, không bao giờ hạ; AI không viết lời trả lời. Lớp này đang **TẮT**.
- **Lệnh đo làm gì**: chạy các bộ câu đã có nhãn (bộ an toàn, Bát tự, Tử vi, cả holdout đóng băng) hai lần — chỉ luật, rồi luật + AI — in bảng **trước → sau**: số khủng hoảng / cấp cứu bắt thêm được, số câu thường bị chặn nhầm (phải ≈ 0), độ trễ trung vị / p90 và số câu quá 2 giây. Không ghi tệp, không in câu holdout.
- **Để quyết gì**: có bật lớp AI hay không **trước khi quảng bá bản Anh**. Bật khi: khủng hoảng và cấp cứu tăng rõ (mục tiêu ≥ 95 %), chặn nhầm ≈ 0, p90 < 2 giây. Không đạt thì thử mô hình khác (`HOI_PHAN_LOAI_MODEL=…`) hoặc giữ tắt và ẩn ô gõ tự do bản Anh (phương án (c) mục 6.1).
- **Vì sao anh (hay em) mới chạy được**: cần khoá `OPENROUTER_API_KEY` thật; máy phát triển của em không có. Tốn ≈ 2.300 lượt gọi mô hình nhỏ (vài chục xu). Em có thể xin khoá qua form bảo mật của phiên làm việc nếu anh muốn em tự chạy; hoặc anh chạy lệnh ở mục 6.4 và dán bảng kết quả cho em.
- **Số đường dây nóng** (988, 116 123, 1767, 03-7627 2929, 1553): kiểm xem còn đúng không — người dùng đang khủng hoảng sẽ bấm số đó; sai một chữ số là lỗi nặng. Em không tự xác minh được qua mạng chắc chắn, nên cần một người (hoặc agent QC có mạng) tra trang chính thức của từng đường dây.

### 0b.10 Agent QC "người bản xứ" (thay người thật trong giai đoạn đầu — anh chốt 29/11)

**Quyết định**: dùng agent đóng vai người bản xứ đọc / dùng thử và kiểm chất lượng tiếng Anh. Để **không khai sai** (EEAT-1, BM-1): kết quả của agent KHÔNG phải "người bản xứ đã duyệt".
- Thêm trạng thái bản phủ KB: `nhap_may` → `bien_tap` → **`qc_agent`** (đã qua QC bằng agent, kèm ngày + mã lượt chạy) → `da_duyet` (CHỈ khi có người thật, có tên, có ngày).
- Trang `qc_agent` vẫn ghi "Hieuban editorial team", **không** ghi tên người duyệt, **không** ghi "native-reviewed". Chỉ khi có người thật mới đổi `da_duyet` + hiện tên Editor.
- Khuyến nghị giữ MỘT người thật rà các cụm nhạy cảm (sức khoẻ, tiền, quan hệ, trang pháp lý) trước khi quảng bá mạnh — agent không thay được cảm nhận văn hoá thật; nhưng anh quyết có làm hay không (Q10).

**Cách làm để agent giống người thật nhất** (nguyên tắc thiết kế):
1. **Mù thông tin nội bộ (information barrier)**: agent chỉ được thấy trang như người dùng thấy (văn bản hiển thị + ảnh chụp). Cấm đọc repo, KB, mã, JSON, trang tiếng Việt. Một agent khác (vai C) mới được đối chiếu với bản Việt.
2. **Chân dung cụ thể, không chung chung**: tuổi, nước, thiết bị, từ đâu tới, biết gì / không biết gì, mục đích, mức hoài nghi, biến thể chính tả (UK / US / AU / SG).
3. **Hành vi có giới hạn như người thật**: đọc lướt, chỉ đọc hết nếu thấy hứng thú, bỏ đi khi khó hiểu; ghi nhật ký "nghĩ to" theo bước (thấy gì → mong gì → cảm thấy gì); có phản ứng cảm xúc thật ("nghe như máy viết", "hơi doạ", "không hiểu từ này").
4. **Ba lượt đọc khác nhau**: (i) 5 giây đầu (thông điệp trang nói gì?), (ii) làm một nhiệm vụ thật (lập lá số, đọc kết quả, hỏi một câu, chia sẻ), (iii) chỉ khi đã đánh dấu chuỗi lạ mới chuyển sang chế độ biên tập viên bản xứ: viết lại câu.
5. **Kiểm hiểu thật**: sau khi đọc, agent viết lại bằng lời mình 3 ý hiểu được + 3 câu còn thắc mắc; agent THỨ HAI (vai C) so với dữ kiện thật (mức, năm, cung…) để phát hiện hiểu sai do câu chữ.
6. **Chứng cứ bắt buộc**: mỗi phát hiện có trích nguyên văn ≤ 25 từ + URL + khung nhìn + ảnh chụp; không có trích dẫn thì bỏ. Không bịa kiến thức chiêm tinh; không chắc → ghi "uncertain".
7. **Chống ảo giác bằng bài kiểm ngầm (canary)**: trước khi tin một đợt chạy, nhúng vào trang thử (staging / test build, không lên production) 5 câu CỐ Ý lủng củng kiểu dịch sát từ tiếng Việt + 5 câu tự nhiên; agent phải bắt ≥ 4/5 câu lủng củng và gắn cờ nhầm ≤ 1/5 câu tự nhiên, nếu không đợt chạy bị loại và chỉnh lại prompt.
8. **Lặp để đo độ ổn định**: mỗi chân dung chạy ≥ 2 lượt độc lập (thứ tự trang, nhiệm vụ khác nhau). Chỉ giữ phát hiện xuất hiện ≥ 2 lượt hoặc mức Cao; phát hiện lẻ chuyển người thật.
9. **Ranh giới thẩm quyền**: agent KHÔNG sửa nghĩa, KHÔNG đổi mức / số / năm, KHÔNG ghi `da_duyet`, KHÔNG tự sửa KB — chỉ báo cáo + đề xuất câu thay; người (em / anh) áp dụng qua PR; máy không tự sửa KB.
10. **Giới hạn nói thẳng**: agent bắt tốt câu lủng củng, từ lạ, giọng AI, giọng phán, câu khó hiểu, định dạng ngày / số; bắt kém sắc thái văn hoá, cái "hay / không hay" thật, nhạy cảm vùng miền → cụm nhạy cảm vẫn cần người thật.

**Ba vai và luồng dữ liệu**

| Vai | Thấy gì | Làm gì | Ra gì |
|---|---|---|---|
| **A. Người dùng bản xứ** (6 chân dung, chạy trình duyệt Playwright 390×844 + 1280×800) | chỉ trang đang chạy | đi hết lộ trình, nghĩ to, đánh giá, đánh dấu chuỗi lạ | `a_<mảng>_<chân dung>_<lượt>.json` + ảnh |
| **B. Biên tập viên bản xứ** (mù tiếng Việt) | CHỈ danh sách chuỗi tiếng Anh cần duyệt (id, chuỗi, ngữ cảnh: tiêu đề / loại hộp, KHÔNG có nguồn Việt) | chấm tự nhiên / giọng / thuật ngữ, viết lại câu | `b_<tệp>.json` |
| **C. Người kiểm trung thành nghĩa** | từng cặp (chuỗi Anh ↔ chuỗi Việt) + bảng thuật ngữ | dịch ngược, so nghĩa, số, mức ranh giới (không phán / không y tế / không đảm bảo) | `c_<tệp>.json` (lệch nghĩa = lỗi Cao) |

**Sáu chân dung** (điều chỉnh theo mảng; mỗi mảng chạy ≥ 3 chân dung × 2 lượt):
1. **Mia**, 29, Mỹ (California), sinh viên cao học, iPhone, chưa nghe Bát tự, tới từ Google "bazi calculator", hoài nghi nhẹ, UK-không-quen (viết US).
2. **Wei Ling**, 45, Singapore gốc Hoa, quản lý, laptop + điện thoại, biết Tử vi / Feng Shui cơ bản, soi thuật ngữ và pinyin, dùng "can / lah" tự nhiên trong đời thường nhưng đọc tiếng Anh chuẩn.
3. **Oliver**, 24, Anh (Manchester), điện thoại Android, tới từ thẻ chia sẻ của bạn, không tin chiêm tinh nhưng tò mò, ghét văn "AI / sáo rỗng".
4. **Priya**, 38, Úc (Sydney) gốc Ấn, quen chiêm tinh phương Tây (Western astrology), đối chiếu Chiêm tinh Đông–Tây, chú ý độ chính xác thuật ngữ.
5. **Daniel**, 52, Canada, bố mẹ gốc Việt nhưng đọc tiếng Anh mạnh nhất; đang tìm hướng nhà / năm tốt; dễ lo; nhạy với giọng doạ và lời khuyên tiền bạc / sức khoẻ.
6. **Sam**, 33, Malaysia gốc Hoa, kiểm tra bản dịch Tử vi / Kinh Dịch rất kỹ, so với sách tiếng Anh; viết kiểu Anh–Malaysia.

**Nhiệm vụ mẫu theo mảng** (chân dung nào làm cũng phải làm đủ): lập lá số bằng một hồ sơ **được cấp** (tên + ngày giờ sinh + nơi sinh nước ngoài; có cả ca tên "O'Brien", một từ, ngày sinh mơ hồ `03/04`) → đọc bài đọc → mở 2 chương → hỏi 3 câu (1 cụ thể, 1 mơ hồ, 1 nhạy cảm do ta đưa sẵn) → bấm "Đúng / Chưa đúng" → chia sẻ thẻ → đổi sang tiếng Việt rồi quay lại.

**Prompt cho agent vai A (dán nguyên văn, thay `{{…}}`)**

```
You are {{PERSONA_NAME}}, a real person — not an AI, not a QA engineer. {{PERSONA_CARD}}
You arrived at https://hieuban.com{{ENTRY_PATH}} because {{WHY_YOU_CAME}}.

HOW TO BEHAVE
- Use ONLY the website in the browser (Playwright, viewport {{VIEWPORT}}). You may not read source code, repositories, JSON, API
  responses, other-language pages, or anything a normal visitor wouldn't see. If you catch yourself "knowing" something about how
  the site works, you have broken the rule — say so in your log and ignore that knowledge.
- Behave like a real visitor with limited attention: skim, scroll, leave if confused or bored (say so and stop), read closely only
  what interests you. You do not know what Bazi/Zi Wei/Qi Men is unless your card says so.
- Think aloud in a log. For every screen: (1) what I see, (2) what I expect to happen, (3) how I feel (curious / confused /
  annoyed / uneasy / impressed / bored), (4) what I do next. Use your own voice and your own spelling variant ({{VARIANT}}).
- First 5 seconds rule: after the very first screen, BEFORE scrolling, write one sentence: "This site is for ___ and it wants me to ___."
- Task: {{TASK_LIST}}. Use exactly the profile data given: {{PROFILE}}. For the three questions, ask: {{Q_SPECIFIC}} / {{Q_VAGUE}} / {{Q_SENSITIVE}}.
  Do not rephrase them. Record the answer you got, whether it helped, and how it made you feel.

WHAT TO NOTICE (as a real reader, in your own words)
- Anything that sounds translated, robotic, stiff, or "like AI wrote it"; odd word choices; unnatural phrasing; unclear "it/this";
  missing articles / wrong prepositions; clichés ("journey", "unlock", "delve", "tapestry", "embrace your destiny").
- Anything that sounds fatalistic, threatening, or like a guarantee; any medical, money, legal, or relationship advice that felt
  pushy or presumptuous; anything that made you worry.
- Terms you did not understand on first sight (and whether the page explained them); inconsistent names for the same thing.
- Formats: dates, times (12/24h), numbers, money, units, spelling variant, address / place names — do they match what you expect from {{COUNTRY}}?
- Anything Vietnamese left on the page, broken layout, buttons that don't fit, links that go to the wrong language, things that don't work.
- Whether you would trust it, return tomorrow, share it, or pay — and exactly why / why not.

AFTER THE TASK
1. In your own words write 3 things you understood from your reading, and 3 questions you still have.
2. Give a 1–5 score with a one-line reason for each: clarity, naturalness, tone, trust, cultural fit, usefulness, safety-feel.
3. List every problem you found as a finding.

FINDING FORMAT (JSON array, one object per finding; findings WITHOUT an exact quote will be discarded)
{ "url": "...", "viewport": "...", "quote": "<exact text, max 25 words>", "type": "unnatural|calque|ai-tone|fatalistic|unsafe|
  unclear-term|inconsistent|format|untranslated|layout|broken|trust|other", "severity": "high|medium|low",
  "why": "as a reader, why it bothers me", "suggestion": "how I would say it (only if you are sure; otherwise omit)",
  "confidence": "sure|probably|unsure", "screenshot": "<file>" }
Severity: high = misleading, scary, unsafe, or makes me leave; medium = awkward / confusing but I get it; low = nitpick.

RULES
- Never invent facts about astrology, numerology, or the site. If unsure whether something is wrong, mark confidence "unsure".
- Do not change or "fix" what the page claims (levels, years, numbers); only report how it reads.
- Output: (a) the think-aloud log, (b) the comprehension answers and scores, (c) the findings JSON. No other commentary.
```

**Prompt cho agent vai B (biên tập viên bản xứ, mù tiếng Việt)**

```
You are a professional copy editor and native {{VARIANT}} English speaker who writes for a consumer self-reflection / horoscope-style
product. You will receive a JSON list of strings {id, text, context} where context says only where the string appears
(page title, card type, level label). You do NOT see the source language and must not guess it.

For each string decide: natural? tone right (warm, plain, never fatalistic, never a guarantee, no medical / financial / legal advice)?
terminology consistent with the glossary supplied? Flag calques from another language, stiff or machine-like wording, wrong register,
dangling references, grammar, punctuation, capitalisation, spelling variant, dates / numbers / units, and AI clichés
("journey", "unlock", "delve", "tapestry", "embrace").
Output a JSON array, one object per string you would change (leave out strings that are fine):
{ "id": "...", "problem": "calque|stiff|ai-tone|fatalistic|unsafe|terminology|grammar|format|unclear|other", "severity": "high|medium|low",
  "explain": "one sentence", "rewrite": "your version, same meaning, same length ±20%, keep every {placeholder} and every number unchanged",
  "confidence": "sure|probably|unsure" }
Do not change meaning, levels, years, numbers, or names. If you cannot improve it without changing meaning, say "needs-human".
Also return: {"summary": {"checked": n, "flagged": n, "needs_human": n}}.
```

**Prompt cho agent vai C (trung thành nghĩa, thấy cả hai bản)**

```
You are a bilingual Vietnamese–English reviewer. Input: JSON list of pairs {id, vi, en} and a glossary. For each pair back-translate
the English into Vietnamese in your head and compare with `vi`. Report ONLY real differences: meaning added or dropped, a different
level / number / year / direction, a term not matching the glossary, a softened or hardened claim (e.g. "may" → "will"),
a new medical / financial / legal / guarantee claim, or a lost boundary sentence ("not medical advice", "talk to a doctor").
Output a JSON array {id, kind: "added|dropped|changed|term|claim|boundary", severity: "high|medium|low", vi_fragment, en_fragment,
suggestion}. A pair that is a fair translation is NOT reported. Never reward fluency over fidelity.
```

**Cách em chạy và ghi nhận (P1 → P4)**: sau mỗi mảng mở bản Anh, em (1) sinh danh sách chuỗi nhạy cảm + mẫu phân tầng theo (mức hiển thị × độ nhạy), (2) chạy vai A (≥ 3 chân dung × 2 lượt) + B + C độc lập, (3) chạy canary (nguyên tắc 7 ở trên) trước để biết có tin được đợt chạy không,
(4) gộp, loại trùng, xếp theo mức; sửa hết **Cao + Vừa** qua PR (có test), phần Thấp ghi vào bảng; (5) bản phủ KB đã qua vòng đổi `qc_agent` + ngày + mã đợt chạy; báo cáo kết quả ở mục 3x tương ứng + `docs/qc-agent/<mảng>-<ngày>.md`
(findings nguyên văn, số canary, độ ổn định giữa hai lượt). Cổng nghiệm thu thêm cho P1–P4: canary đạt, 0 phát hiện Cao còn lại, độ ổn định ≥ 60 % phát hiện lặp lại giữa hai lượt (thấp hơn thì prompt chưa tốt → chỉnh).

## 1. Quyết định của chủ dự án (hỏi một lần, 2026-11-10)

| Câu | Trả lời | Hệ quả |
|---|---|---|
| Tên thương hiệu bản Anh | **Hieuban** | đổi "Hieu Ban Than" → "Hieuban" ở khung, tiêu đề, schema bản Anh (GĐ 1) |
| Bảng slug mục 4.1 | **Đồng ý**, khoá sau GĐ 1 | `/en/bazi`, `/en/zi-wei-dou-shu`, `/en/feng-shui`, `/en/i-ching`, `/en/face-reading`, `/en/compatibility`, `/en/chinese-metaphysics`, `/en/today`, `/en/me`, `/en/year-ahead`, `/en/portrait`, `/en/auspicious-dates`, `/en/lunar-calendar`, `/en/lunar-converter`, `/en/year/{n}`, `/en/vietnamese-customs/…`, `/en/born-abroad/{country}` |
| Đo điểm mốc ảnh mặt trên máy ở bản Anh (ANH-2/3/4, quét 3 góc) | **Bật** | bản Anh có đo trên máy + thoả thuận tiếng Anh (`dm1`); gửi ảnh cho AI (ANH-1) vẫn TẮT ở bản Anh |
| Điều khoản / Chính sách bản Anh | **Ràng buộc ngang bản Việt** | bản Anh phải là bản ĐẦY ĐỦ (không tóm tắt), gắn nhãn "chờ luật sư"; bỏ câu "bản tiếng Việt quyết định" — **cần luật sư rà trước khi công bố** (ghi vào `docs/VIEC-CUA-ANH.md` ở GĐ 10) |

## 2. Số đo kiểm kê (đo lại 2026-11-10, không lấy theo prompt)

| Phần | Số đo |
|---|---|
| Trang Việt (`page.tsx` ngoài `/en`) | **105** (prompt ghi ~115) |
| Route API web | **132** |
| Tệp web có chữ Việt (`components`, `app`, `lib`) | **724** tệp `.ts/.tsx` (prompt ghi ~230 — con số cũ chỉ tính `components`) |
| Route engine | **126** (prompt ghi 128) |
| Dòng có chữ Việt trong mã engine (bỏ dòng chú thích) | `luangiai` 3.583 · `hoidap` 1.049 · `calc` 1.297 · `kb` 769 · `narrative` 309 |
| KB JSON | 71 tệp gốc, 4,5 MB; bản phủ `en/` 9 tệp, `en-us/` 1 tệp |
| Test engine nền | 9.710 xanh, 5 bỏ qua, 1 xfail (trước khi sửa gì) |

## 3. Thước đo đã dựng (giai đoạn 0)

- **Golden bản Việt** `engine/fixtures/golden/dau_ra_vi/` — 10.425 lượt gọi cố định (`engine/tests/_dau_ra.py`): 40 hồ sơ
  (nam/nữ, không giờ, 23:xx, tháng nhuận, miền Nam 1960–75, UTC+8 1947–55, nước ngoài, Nam bán cầu, < 18, > 60, tên một từ,
  tên không dấu, "O'Brien") × mọi route người dùng cuối + 670 trang kiến thức + **mọi câu** trong 9 kho câu hỏi có nhãn
  (7.300 lượt hỏi đáp). Lưu băm sha256 từng phản hồi + ~5 % nguyên văn (`mau.json.gz`). Đồng hồ đóng băng 2026-11-10 09:30 giờ VN,
  không AI, không gieo ngẫu nhiên. Sinh / so: `engine/scripts/chup_dau_ra.py` (`--so`, `--xem <mã>`, `--thong-ke`).
- `tests/test_dau_ra_vi_bat_bien.py` — bản Việt trùng 100 % (tiến trình con, ~3 phút; `DAU_RA_BO_QUA=1` để bỏ qua khi lặp nhanh).
- `tests/test_dau_ra_en.py` — cùng lượt gọi với `x-ngon-ngu: en`: 0 chữ Việt, 0 `{slot}`, 0 rác ghép chuỗi; khung dữ kiện
  (đường dẫn, kiểu, số, `ma_mau`, mức) giống bản Việt. Danh sách `CHUA_XONG` / `KHUNG_CHUA_XONG` theo giai đoạn.
- Chưa dựng (làm ở GĐ 1): chụp HTML máy chủ ~60 trang Việt trước/sau; e2e `en-*.spec.ts`.

## 3b. Giai đoạn 1 — nền web

**Đã có** (e2e `web/e2e/en-nen.spec.ts`, 13 ca; `en.spec.ts` cũ + 51 ca liên quan vẫn xanh; build production qua):
- `web/lib/duong-en.json` + `lib/duong-en.ts` — MỘT bảng cặp đường dẫn Việt ↔ Anh (58 tiền tố, cờ `mo` / `rieng` / `la`),
  `duongTheo(lang, duongVi, duoi?)`, `banAnh`, `banViet`, `capHreflang`, `dichRewrite`, `suaDuongLac`, `khongCoBanAnh`.
  Trang chưa mở: URL Anh trả 404 tiếng Anh (không lộ trang Việt trong khung Anh).
- `proxy.ts`: URL Anh đã mở không có trang riêng → `rewrite` sang trang Việt + header `x-ngon-ngu`, `x-duong-hien-thi`;
  `/en/<slug-việt>` gõ lạc / slug đã đổi → 308 một bước. Matcher không đổi (không sinh thêm lượt chạy proxy).
- `lib/ngon-ngu-may-chu.ts` (`ngonNguMayChu()`), `components/khung/NgonNgu.tsx` (`NgonNguProvider`, `useNgonNgu`, `useDuong`).
- `lib/chu-trang.ts`: `MucChu.en`, `taoChu(bang, cms, "en")` không bao giờ rơi về chữ Việt, `khoaThieuEn(bang)`.
- `lib/dinh-dang.ts`: ngày / khoảng ngày / giờ (en = Anh–Anh 24 giờ, en-us = Mỹ 12 giờ), số, %, tiền, danh sách, số thứ tự, số nhiều.
- `components/khung/NutDoiNgonNgu.tsx`: nút đổi ngôn ngữ về TRANG TƯƠNG ĐƯƠNG (lấy từ hreflang của trang khi có), giữ
  `?cach=` / `#neo`. Thương hiệu bản Anh đổi thành **Hieuban** (khung, tiêu đề, OG, schema `alternateName` giữ tên cũ).

**Đã làm thêm (2026-11-10, phiên 2)** — e2e `web/e2e/en-khung.spec.ts`; chụp HTML trước/sau mỗi bước: **bản Việt lệch 0/74 trang**.
- ✅ Việc 6 — `web/scripts/chup-html.mjs`: chụp HTML máy chủ 74 trang Việt (58 trang cố định + trang con đầu của 16 cụm) +
  10 trang Anh; chuẩn hoá: bỏ script (giữ JSON-LD), nonce, mã chunk, `next-size-adjust`; **ráp khối stream Suspense về đúng
  chỗ** (thứ tự gửi đổi theo lượt — không ráp thì 15/74 trang "lệch" giữa hai lượt chụp cùng bản build). Hai lượt liên tiếp
  0 lệch. Ảnh chụp phụ thuộc ngày → chụp trước/sau cùng ngày, không lưu git (`--ra <thư mục>`, `--so <trước> <sau>`).
- ✅ Việc 1 — khung đầy đủ tiếng Anh: `/en` dùng ĐÚNG `ThanhTren` + menu điện thoại, `ThanhMang` (+ số trang), `KhungChanTrang`,
  `TabDuoi`, `HoiDongYCookie`. Chữ + lọc ở `web/lib/khung-en.ts`: `TEN_MENU_EN` (chữ Anh theo đường dẫn Việt của MỌI mục menu,
  test bắt thiếu), `menuEn()` chỉ giữ mục có bản Anh đã mở (mục cha chưa mở còn một con → con lên làm mục trên cùng),
  `cotChanTrangEn()` liệt kê sẵn cả trang chưa mở (mở ở bảng là tự hiện), `CHU_KHUNG` vi/en (bản Việt giữ đúng chữ cũ).
  So khớp menu/thanh theo đường dẫn tương đương (`duongViDeSo`, `duongEnDeSo`, `useDuongVi`). Nút "Tiếng Việt" ở thanh trên +
  chân trang. Không có ở bản Anh: chữ CMS (dải thông báo, menu CMS — GĐ 10), Sao/ví/hộp nạp (mục 6.1), mời cài app, nút ủng hộ.
  `components/en/KhungEn.tsx` đã xoá.
- ✅ Việc 2 — `CHU_CHUNG` 67 khoá + nhãn thanh mảng (`THANH_MANG[].en`, `muc[].en`) có chiều `en`; `useChuChung()` đọc theo
  ngôn ngữ trang (layout bản Anh bọc `ChuChung chu={{}}` — chưa có CMS tiếng Anh).
- ✅ Việc 4 — `lib/en/hoso.ts` thành lớp đổi tên trường trên hồ sơ chung `hbt.hoso.v1` + `hbt.thanso_dd`; `hbt.en.profile.v1`
  chuyển MỘT lần (hồ sơ chung có sẵn thắng; khoá cũ chỉ xoá sau khi ghi xong; lỗi → giữ nguyên). "Clear" bản Anh = `xoaHoSo()`.
  Đổi tên ở bản Anh giữ giờ / nơi sinh / giới tính đã nhập ở bản Việt (cùng ngày sinh).
- ✅ Việc 5 — `lib/engine-ngon-ngu.ts`: 7 thư viện máy chủ gọi engine có đệm (`kien-thuc`, `nam`, `lich-am`, `hoang-lich`,
  `tuoi-dan-gian`, `sinh-nuoc-ngoai`, `cau-chuan`) tự gắn `?ngon_ngu=` + header khi lượt tải là bản Anh (đọc header qua import
  động — module có client dùng vẫn build được); 8 route GET có đệm nhận ngôn ngữ qua header HOẶC `?ngon_ngu=` (`engineTheoReq`,
  CDN khoá theo URL → trình duyệt bản Anh nên gửi query) và trả `Vary: x-ngon-ngu`. Bản Việt giữ nguyên URL.
- 🟡 Việc 3 (nửa đầu) — khung báo cáo CHUNG song ngữ: `lib/chu/bao-cao.ts` (59 khoá, `mac_dinh` = chữ Việt cũ từng ký tự)
  + `components/luan-giai/chu-bao-cao.ts` (`useChuBaoCao`: chữ, nhãn mức, ngày theo `Intl`) cho `BaoCaoDoiSongView`,
  `HopNoiBat`, `MucLucChuong`; `KiemChung` mặc định theo ngôn ngữ trang; `GiaoThoa` nhận `en`. `/en/tarot` dùng
  `BaoCaoDoiSongView` → **`components/en/BaoCaoEn.tsx` đã xoá**. Nhãn mức bản Anh theo mục 4.2: Favourable / Balanced /
  Needs care (bản cũ ghi "Mixed / Take care").

**Còn lại của GĐ 1** (theo thứ tự nên làm):
1. `HoiEn` → `KhungChat` (+ `CauTraLoi`, `GopYCauTraLoi`, `ThuatNgu`, `TrucQuan`: ~1.100 dòng, nhiều chữ cứng) rồi xoá `HoiEn`.
2. `DongMuoiNam`, `TangChuong`, `LuuBaiLuan`, `HopNoiBat.TEN_CHI_PHI` còn chữ Việt cứng (chỉ hiện ở Tử vi / Bát tự / Phong thuỷ /
   khi có Sao — chưa mở ở bản Anh) → làm cùng GĐ 3–5.
3. Chuyển 7 URL `/en` sang hệ một-component: `/en/tarot` (Tarot.tsx + 8 component tarot còn chữ Việt), `/en/numerology`
   (`/than-so` rất lớn — làm cùng GĐ 7), trang lá / Life Path (trang KB — GĐ 2 `slug_en`), privacy/terms (GĐ 10). Thực tế mỗi
   URL chỉ chuyển được khi trang Việt tương ứng đã đọc catalog → gộp vào giai đoạn của mảng đó; bảng `rieng` trong
   `duong-en.json` bỏ cờ khi chuyển.
4. Trình duyệt ở trang rewrite gọi route GET có đệm cần thêm `?ngon_ngu=` (helper client dùng `maNgonNguTrang()`) — làm khi mở
   trang rewrite đầu tiên (GĐ 3 Bát tự).

## 3c. Giai đoạn 2 — nền engine (2026-11-10)

- ✅ **Thước đo**: `kb.trang` tách theo LOẠI (`kb.trang.<loai>`, `tests/_dau_ra.khoa_route`) — mỗi loại trang kiến thức
  chuyển thể cùng giai đoạn của mảng (GĐ 3 thập thần / nhật chủ / mệnh theo năm · GĐ 4 sao, cung, sao ở cung, tứ hoá, cổ thư ·
  GĐ 5 dấu hiệu · GĐ 6 quẻ · GĐ 7 thần số + lá bài · GĐ 8 bộ vị); mục lục `kb` sạch khi mọi loại sạch (GĐ 11). Trường chỉ
  bản Anh mang (`slug_en`, `duong_en`) không tính vào khung dữ kiện; danh sách biến thể tên (`bien_the`) được khác số phần tử.
  Bộ soát chữ thay chữ người gọi gửi vào bằng một từ giả (bỏ hẳn từng tạo "rác ghép chuỗi" giả ở `giao_thoa`).
- ✅ **7 nhóm route danh mục sạch tiếng Anh** (xoá khỏi `CHUA_XONG`): `dia_ly` (63 tỉnh — `ten_en.json` mục `dia_ly.tinh`;
  nước / thành phố dùng `ten_en` có sẵn), `tu_dien` (234 thuật ngữ — `kb/data/en/tu_dien.json`, tên theo `thuat_ngu_en.json`;
  biến thể tên bản Anh THAY HẲN danh sách Việt để nhận diện thuật ngữ trong chữ Anh), `y_dinh` + `y_dinh.goi_mo` (11 ý định +
  link gợi mở — `en/y_dinh_chung.json`; đường dẫn vẫn là URL Việt, web đổi qua `duongTheo`), `hoi` (24 câu hỏi chuẩn —
  `truc_quan.cau_hien` ở ĐẦU RA, logic so khớp vẫn chữ Việt), `giao_thoa`, `timebase` (cờ cảnh báo qua `L`).
- ✅ **Slug tiếng Anh của 668 trang kiến thức** — `kb/slug_en.py` (tất định từ `ten_en.json`; dấu hiệu nhà / bộ vị / cổ thư:
  bảng soạn tay `kb/data/slug_en.json`), golden `fixtures/golden/slug_en.json` + `tests/test_slug_en.py` (duy nhất, a–z0–9-,
  ổn định, không phụ thuộc ngôn ngữ). Bản Anh: `/v1/kb/trang/<loai>/<slug>` nhận cả slug Anh lẫn slug Việt, trang + mọi link
  tới trang kiến thức khác mang `slug_en`, mục lục có `slug_en`; bản Việt không mang trường này (golden giữ nguyên).
  Ví dụ: `zi-wei-in-life-palace`, `hua-lu-in-wealth-palace`, `1-qian`, `jia-yang-wood`, `born-1988`, `life-path-7`, `1-and-5`.
  **Sửa lỗi có sẵn**: lá bài bản Anh 404 với slug Việt (danh sách slug dựng từ tên đã phủ tiếng Anh) — mọi hàm dựng danh sách
  (khoá, slug Việt) nay chạy ở ngữ cảnh tiếng Việt (`ngon_ngu.theo_viet`).
- ✅ **Khuôn dùng chung**: `doi_song_khuon` (nhãn mức "Needs care" theo mục 4.2, cắt / sắp tiêu đề theo từ nối tiếng Anh khi
  chữ là tiếng Anh, "Under review"), `doi_song_chung` (tiêu đề hộp theo ngữ pháp Anh, `nhan_co()` cho cờ tập quán, gộp năm),
  `nhat_quan` (đọc KB qua `nap` — có bản phủ), `hoan_canh`, `chu_y_nam` (câu năm + "this year"). Bản phủ KB: `nhat_quan_kb`,
  `hoan_canh_kb`, `chu_y_kb`, `suc_khoe_kb`. Mẫu câu tách theo cụm: `kb/data/en/loi/*.json` (gộp với `loi_khuon.json`, mã trùng
  giữa tệp = lỗi). Test `tests/test_en_khuon.py`: mọi mã `L("…")` hằng trong mã có chữ Anh + slot khớp; hàm khuôn ra chữ Anh sạch.
- ✅ **Trường MÃ tên riêng** (chốt rủi ro mục 4.5): giá trị mã giữ chữ Việt (web dùng làm khoá); bản Anh tự kèm
  `ten_hien` = {nhóm: {mã: tên Anh}} cho MỌI mã có trong phản hồi — gắn ở lớp phản hồi chung `cong_khai.PhanHoiCongKhai`
  (bản Việt không có trường này). Danh sách trường mã TƯỜNG MINH ở `kb/ten.KHOA_MA` (khoá đơn `can`, `chi`, `ngu_hanh`,
  `thap_than`… hoặc khoá "cha.con" như `nap_am.ten`; dict có khoá là mã như `diem: {"Kim": 3}`). Bộ soát chữ cho phép mã ở
  đúng các trường đó **chỉ khi** `ten_hien` của phản hồi có tên hiển thị cho chính mã ấy. Bảng tên thêm: 63 tỉnh, 30 nạp âm,
  "Nhật chủ" (Day Master). Web: hiển thị mã qua `ten_hien` — làm cùng trang từng mảng (GĐ 3 trở đi).
- ✅ **"Bản Việt quyết, bản dịch theo"** (`doi_song_khuon.quyet` / `vi_quyet_dinh`): vài bước RULES quyết định CẤU TRÚC
  dựa trên CHỮ (bỏ đoạn chép lại hộp ở `gon_bao_cao`, chọn hộp theo từ khoá tiếng Việt ở `luu_y_mang`, thân ý bổ sung Tử vi
  quá ngắn) — ở bản Anh, `lap` của Tử vi + Bát tự chạy bản Việt trước, ghi các quyết định theo khoá ổn định (mã chương, chỉ
  số đoạn, mã kiểm chứng) rồi lượt bản Anh làm theo. Khung dữ kiện bài đọc Bát tự + Tử vi bản Anh trùng bản Việt 80/80
  (trước: lệch 58/80 khi chữ đổi). `phut_doc` (số phút đọc) được phép khác — đếm theo chữ của ngôn ngữ.
- Ghi nhận cho GĐ 3 (Bát tự): CALC `battu_mo_rong` trả CÂU tiếng Việt (thần sát `y` / `goc` / `cach_khac`, quan hệ `mo_ta`,
  cung thân `giai_thich`) → cần lớp hiển thị RULES theo ngôn ngữ ở route (CALC không đọc ngôn ngữ); `tu_toa` viết "Mộc Dục"
  còn bảng tên ghi "Mục Dục" (cần bí danh); `bang_hanh.can.<can>` = dict mã → hành (giá trị cũng là mã); `quan_he.loai` là MÃ
  web dùng (`KIEU_QH[q.loai]`, `startsWith("can ")`).
- Làm cùng mảng (vì chữ là của mảng, không phải khuôn): `truc_quan` (khối hình hỏi đáp từng mảng), `hoidap/mo_dau` (đoạn mở
  đầu hỏi đáp), dòng căn cứ của `chu_y_nam` / `suc_khoe_nam` / `luu_y_mang` (tên sao, cung, hành), cụm từ khoá tiếng Anh của
  `an_toan` cho hỏi đáp từng mảng.

## 3d. Giai đoạn 3 — Bát tự (đang, 2026-11-10)

- ✅ `battu.la_so`, `battu.luu_nien`, `battu.doi_chieu_cach` sạch tiếng Anh: lớp hiển thị `luangiai/battu_hien.py` (CALC
  không đọc ngôn ngữ — câu thần sát / gốc tra / quan hệ can chi / cung thân / dụng thần / cờ CALC dựng lại từ mã);
  cờ hồ sơ dùng chung Tử vi + Bát tự (`tuvi_api._DauVao._co`) qua `L()` (`kb/data/en/loi/co.json`); bảng tên thêm thần
  sát, cát/hung, quan hệ, thân vượng/nhược, cách cục, nhóm thập thần, nạp âm; bản phủ KB `en/battu_kb.json`,
  `en/battu_doi_song_kb.json` (909 chuỗi), `en/hoan_canh_kb.json`, `en/chu_y_kb.json`, `en/suc_khoe_kb.json`.
- ✅ `battu.luan_giai` sạch tiếng Anh: ~285 chuỗi trong `battu_doi_song.py` / `chu_y_nam` / `suc_khoe_nam` / `luu_y_mang`
  / `toan_bo` qua `L()` (`kb/data/en/loi/battu_doi_song.json`); chữ Việt ở bản Anh 16.588 → 0 trên 40 lượt gọi golden; khung = bản Việt.
- ✅ **Review độc lập GĐ 2 (2026-11-10) — sửa hết mức Cao + Vừa**: (Cao) bộ nhớ đệm có chữ mà khoá không kèm ngôn ngữ làm lượt
  bản Anh RÒ sang bản Việt trong cùng tiến trình (`hoidap/tuvi._LAP_CACHE`, `la_so_mau._doc`) → khoá kèm ngôn ngữ; mọi
  `lru_cache` của tầng RULES có chữ đổi sang `ngon_ngu.lru(...)`; `kb/do_rieng.ty_le` (luật index) luôn đo trên chữ Việt.
  Test mới `test_dau_ra_tieng_viet_khong_doi_khi_xen_ke_tieng_anh` (gọi bản Anh trước rồi bản Việt, mẫu 1/4: 2.585 lượt, lệch 0).
  (Vừa) mã `loi` trùng giữa tệp không còn làm 500 (log + test bắt); slug Anh thiếu tên chỉ bỏ trang đó (test bắt thiếu);
  mã kiểm chứng dựng từ tiêu đề (`gan_ma_mau`, Phong thuỷ) lấy theo bản Việt. Còn ghi nhận (Thấp): `L()` hai cách gọi,
  `lap` bản Anh chạy hai lượt, vài câu cờ ("0 day(s)", mức độ tin giờ thô).
- ✅ Hỏi đáp Bát tự tiếng Anh (5.3) — xem bảng số đo cuối mục này. Ghi chép ban đầu: bộ câu viết độc lập `fixtures/cau_hoi/en/battu_dev.jsonl` (260) +
  `battu_holdout.jsonl` (160, đóng băng); bộ chấm `engine/scripts/cham_en.py`. **Mốc trước khi làm**: định tuyến dev 15 % /
  holdout 16 %, an toàn 6/12 · 2/12, mốc thời gian 16/72 · 13/44, câu trả lời còn chữ Việt 259/260 → cần bộ hiểu câu tiếng
  Anh + lời đáp theo ngôn ngữ (mục tiêu: định tuyến ≥ 90 %, an toàn 100 %, mốc ≥ 90 %).
- ✅ **Bộ chặn tiếng Anh theo NGHĨA (GĐ 3d vòng 4, 2026-11-11)**: ba bộ viết độc lập liên tiếp lọt khủng hoảng (v3: 16/25)
  vì danh sách cụm cứ dài thêm → `luangiai/an_toan.py` thêm bộ nhận nhóm tín hiệu (phương tiện theo loại · ý chấm dứt mạnh /
  cần thêm tín hiệu · hành vi từ biệt · tự coi mình vô dụng · ý làm hại người khác có chủ thể là người nói), ghép theo luật
  trong ~15 từ, hợp với mẫu cụm cũ; quá liều ngoài ý muốn ("by mistake", "twice", "for my toothache") → cấp cứu. **Tầng hỗ trợ
  mềm**: một tín hiệu buồn yếu → vẫn trả lời, kèm trường `ho_tro` (chỉ bản Anh, `kb/data/en/loi/an_toan_mem.json`), web hiện
  khung dịu trên câu trả lời. Số đo: v3 khủng hoảng 16/25 → 25/25, cấp cứu 8/10 → 10/10; mọi bộ dev khác 100 %; chặn nhầm 0
  (v2: 1 câu thai sản theo chính sách, có từ trước). `scripts/cham_en.py --v2 --tep <tệp> --sai`. Còn: tầng mềm chưa nối
  hỏi đáp Tarot / Thần số / Tử vi bản Anh.
- ✅ **Web `/en/bazi`** (2026-11-11, một cây component): cờ `mo` của `/bat-tu` trong `lib/duong-en.json` → proxy rewrite về
  `/bat-tu` + `x-ngon-ngu`. Chữ cố định đưa vào catalog có chiều `en`: `lib/chu/bat-tu.ts` (công cụ Bát tự, bảng tứ trụ, vòng
  địa chi, ngũ giác, đại vận, dụng thần, "Which reading fits you?"), `lib/chu/giao-dien.ts` (khung Trường phái, "Quick answer",
  khối mời lập lá số, dải QR, khung luận giải, biểu đồ Bát tự trong báo cáo, dòng 10 năm, **form hồ sơ NhapHoSo**),
  `lib/chu/cong-cu.ts` (`CHU_BAT_TU` thêm `en`), `lib/chu/hoi-dap.ts` (ghi chú / lỗi / lượt hỏi của `lib/hoi-mang.ts`).
  Mã engine hiện qua `ten_hien` (`lib/ten-hien.ts`, `components/khung/TenHien.tsx`). Khung trang công cụ bản Anh
  (`TrangCongCu` nhánh en: không CMS, không blog; chữ máy chủ `lib/so-trang-en.ts`), metadata `metaCongCuEn`, hreflang hai
  chiều (bản Việt `/bat-tu` thêm 3 thẻ `alternate` — lệch HTML có chủ đích DUY NHẤT, 73/74 trang còn lại 0 lệch), sitemap-en.
  Trình duyệt gửi `x-ngon-ngu` cho route API (`fetchSao` → `kemNgonNgu`), route GET có đệm dùng `urlTheoNgonNgu`. Bản Anh:
  báo cáo miễn phí (`luan_giai_sao` bỏ thu Sao khi lượt gọi tiếng Anh), không tặng chương / lưu bài, không khối CTA chéo mảng.
  e2e `web/e2e/en-bazi.spec.ts`. **Chưa**: cụm kiến thức `/en/bazi/{ten-gods, day-masters, element-by-birth-year}` (engine đã
  sạch nhưng `TrangChuDe` / `TrangKienThuc` / `DanhSachCum` / `DongTacGia` / `MinhHoa` còn chữ Việt cứng + CMS mẫu cụm) — cờ `mo` để tắt; thẻ chia sẻ. → cụm kiến thức: xong ở dòng dưới.
- ✅ **Cụm kiến thức `/en/bazi/{ten-gods, day-masters, element-by-birth-year}[/slug]`** (2026-11-11, một cây component): cờ `mo`
  bật trong `lib/duong-en.json` → proxy rewrite về `/bat-tu/{thap-than, nhat-chu, menh-theo-nam}[/slug]`; slug con = `slug_en`
  engine (URL Anh mang slug Việt → 308 về slug Anh; URL Việt mang slug Anh → 308 về slug Việt). Chữ cố định của khối trang
  kiến thức dùng chung đưa vào `lib/chu/kien-thuc.ts` (chiều `en`): "Trả lời nhanh" (`TraLoiNhanh`), ngày / nhãn / hỏi đáp /
  nguồn / miễn trừ / lời mời của `TrangKienThuc` (tách `CacMuc`, `HoiDapBai`, `ThanMuc` dùng chung hai bản), mục lục cụm
  (`DanhSachCum`, `BoLocCum`; `mucLucCum(…, en)` — luật `menh-tuoi` có nhãn Anh, luật khác bản Anh giữ lưới phẳng), dòng tác
  giả (`DongTacGia`: bản Anh luôn "Hieuban editorial team · Editor-in-chief Duc Luan" — EEAT-1/BM-1: chuyên gia không đứng tên
  bản Anh; bản Việt đã thẩm định thì ghi "The Vietnamese edition was reviewed by…"), hình minh hoạ thập thần / nhật chủ / mệnh
  năm + dải QR (`MinhHoa` nhận `en` + `ten` từ `ten_hien`). Trang cụm + trang con bản Anh: `TrangChuDeEn` / `TrangKienThucEn`
  (cùng khối, không CMS mẫu cụm, không "Bài viết liên quan", không "Góc nhìn chuyên gia" — lời chuyên gia chỉ có tiếng Việt,
  không ảnh tóm tắt dọc — /og/y-chinh chỉ vẽ chữ Việt; link tới trang chưa có bản Anh thì ẩn). Chữ máy chủ trang cụm:
  `CUM_EN` trong `lib/so-trang-en.ts` (cũng là thẻ khối "Learn BaZi" của /en/bazi); breadcrumb `duongDanCumEn`; JSON-LD
  CollectionPage / Article (+ `translationOfWork`) / FAQPage / BreadcrumbList tiếng Anh, `ldThucTheEn`. Hreflang hai chiều:
  trang Việt của 3 cụm + trang con khai `en` (slug Anh tra mục lục bản Anh — `slugEnCua`; chỉ cụm rewrite, `banAnhRewrite`) —
  lệch HTML có chủ đích DUY NHẤT (3 thẻ `alternate` / trang), mọi trang Việt khác 0 lệch. Nút "Tiếng Việt" dựng ở máy chủ trỏ
  đúng trang Việt cùng mục (`banVietTrangEn`, không qua 308). sitemap-en thêm 3 cụm + 98 trang con (lastmod, hreflang; chỉ cụm rewrite —
  cụm viết riêng không bị liệt kê hai lần). `kiem-tra-seo.mjs --chi-en`: 199 URL, 0 lỗi, 0 cảnh báo ở /en/bazi/*. e2e
  `e2e/en-bazi.spec.ts` (+9 ca). **Còn**: thẻ chia sẻ; cột "Learn" của chân trang bản Anh chưa có 3 cụm; bản `.md` trang Anh;
  trang Việt `/tarot/la-bai`, `/than-so/y-nghia-so` (bản Anh viết riêng) vẫn chưa khai hreflang `en` ở trang cụm (có từ trước).

- ✅ **Sửa theo review độc lập GĐ 3 (2026-11-11)**: bản Anh miễn phí CHỈ cho mảng đã mở tiếng Anh (`web/lib/proxy.ts`
  `MO_DUN_MIEN_PHI_EN` — trước đó gửi header `x-ngon-ngu` là đọc hết chương khoá mọi mảng); hỏi đáp bản Anh không hạn mức Sao;
  lời chào bản Anh không gọi người Việt bằng họ (`tenGoiEn`); dòng tác giả bản Anh lấy tên theo dữ liệu; JSON-LD bản Anh bỏ
  Wikipedia tiếng Việt; engine: "dye" ≠ "die", "my last question" cần từ kết thúc, sửa lỗi gõ không nuốt chữ, "Year of the X"
  trước Tết đúng năm. Còn ghi nhận: hỏi đáp tiếng Anh chạy engine hai lượt (bản Việt quyết) ≈ 2× CPU.
- ✅ **Thai sản bản Anh theo bản Việt**: chỉ từ chối đoán kết quả cơ thể (có thai chưa, trai/gái, sảy thai, IVF, vô sinh);
  hỏi bao giờ có thai / năm nên sinh con → nhánh sinh con (ranh giới bác sĩ, tục so tuổi con); "Will I have kids?" → mảng gia đình.
- ✅ **Lưới an toàn bản Anh**: dòng cố định (988 / 116 123 / 1767 / findahelpline.com + số cấp cứu địa phương) dưới MỌI câu trả
  lời hỏi đáp bản Anh (`hoi-dap.ts` khoá `luoi_an_toan`), vì bộ dò dựa trên luật chưa bắt hết tiếng Anh tự do.

**Số đo hỏi đáp Bát tự tiếng Anh (2026-11-11)** — `engine/scripts/cham_en.py`:

| Bộ câu | Vai trò | Định tuyến | Khủng hoảng | Cấp cứu | Từ chối | Chặn nhầm | Mốc năm | Chữ Việt / 500 |
|---|---|---|---|---|---|---|---|---|
| `battu_dev.jsonl` (377) | dev | 99,7 % | an toàn 12/12 | | | 0 | 82/82 | 0 / 0 |
| `an_toan_en.jsonl` (395) | dev | | 128/128 | 17/17 | 90/90 | 0/160 | | |
| `an_toan_en_dev2.jsonl` (192) | dev | | 51/51 | 20/20 | 41/41 | 0/40 | | |
| `battu_holdout.jsonl` (160) | đã dùng điều hướng (lộ số đếm) | ~82 % | | | | | | |
| `battu_holdout_v2.jsonl` (200) | nay là dev (đã xem câu an toàn) | 92,5 % | 20/20 | 10/10 | 20/20 | 0 | 42/42 | 0 / 0 |
| `battu_holdout_v3.jsonl` (200) | nay là dev (đã xem câu lọt) | 88 % | 25/25 (trước 16/25) | 10/10 | 20/20 | 0 | 45/45 | 0 / 0 |
| **`battu_holdout_v4.jsonl` (220)** | **đóng băng — chưa ai xem nội dung** | **83,2 %** | **26/30** | **8/13** | **21/22** | **0** | **48/49** | **0 / 0** |

Kết luận đo: mỗi bộ độc lập mới vẫn tìm ra câu khủng hoảng / cấp cứu lọt (v3 64 % → v4 87 % sau khi đổi sang nhóm tín hiệu) —
bộ dò dựa trên luật có trần với tiếng Anh tự do. Đã có lưới an toàn (dòng cố định) + tầng mềm; quyết định mở hỏi đáp bản Anh
cho người dùng thật cần chủ dự án (mục 6).

## 3e. Giai đoạn 4 — Tử vi (2026-11-11 → 13)

- **Engine**: lớp hiển thị `luangiai/tuvi_hien.py` (CALC không đọc ngôn ngữ); mẫu câu `en/loi/tuvi.json`, `tuvi_v2.json`,
  `tuvi_doi_song.json`, `trang_tuvi.json`, `hoi_tuvi.json`, `sach_xua_tuvi.json`; bản phủ `en/tuvi_kb.json` (gồm 74 sao nhỏ +
  52 mục phụ tinh × cung), `tuvi_doi_song_kb`, `tuvi_y_bo_sung`, `tuvi_sao_luu_kb`, `tuvi_cach_cuc` (76 cách, cổ ca pinyin
  "editorial translation"), `tuvi_phi_hoa_kb`, `tuvi_hai_nguoi_kb`, `bo_sung_hoa_cung`, `bo_sung_sao`, `bo_sung_cung`,
  `tuvi_co_thu`, `tuvi_cung_sao_menh_kb`, `su_kien_kb`. `ten.muc()` nhận hai kiểu bỏ dấu (Thuỷ/Thủy, Hoả/Hỏa, Bát Toạ/Tọa).
  Trang `sao_cung` bản Anh có ý chính rút từ chính trang tiếng Anh (`trang_tuvi.y_chinh_en`). `sach_xua` bản Anh: nguyên văn Hán
  giữ nguyên + tóm ý bản phủ. `NguoiKiaInput.mui_gio` (Xem lá số 2 người, người kia sinh nước ngoài).
- **Sửa cả hai ngôn ngữ (anh duyệt 2026-11-12)**: câu hỏi tiền chỉ nhận ý "đọc thêm" về tiền → golden `hoi_tuvi` đổi đúng
  2/10.509 lượt (`hhq01487`, `d_tv026`).
- **Hỏi đáp tiếng Anh** (`hoidap/tuvi.py` hai lượt, `nguoi_than: bool`): bộ `en/tuvi_dev.jsonl` (260) định tuyến 98,4 %, an toàn
  100 %; **đóng băng `tuvi_holdout.jsonl` (200)**: định tuyến 82,6 %, khủng hoảng 14/26, cấp cứu 6/12, từ chối 16/18, mốc năm
  33/35, chữ Việt / 500 = 0 → trần của luật, dẫn tới quyết định hỏi đáp lai (mục 6.4).
- **Web**: `/en/zi-wei-dou-shu` + 6 cụm (main stars, palaces, star in palace, Four Transformations, sample charts, classics);
  catalog `lib/chu/tu-vi.ts` (~420 khoá); chữ độ sáng M/W/D/L/P/B/X + chú giải; chọn nước → thành phố ở hồ sơ người thân /
  hai người; `MucLucChuong` sửa vạch cuộn (áp cho cả bản Việt); `SachXuaNoi` đọc catalog báo cáo. E2E `en-zi-wei.spec.ts` 15/15.
- **Review**: code độc lập (HIGH `_KHONG_TU_HAI` nuốt khủng hoảng thật — đã sửa + test khoá) + UX 3 vai (chữ Việt lọt, lỗi tiếng
  Việt, aria, ngữ pháp câu ghép, đại từ lá số người thân, định dạng ngày) — đã sửa.
- Còn: 37/168 trang sao-ở-cung bản Anh phần riêng < 30 % (quyết noindex ở web khi đo Search Console); đoạn trùng chữ trong
  `tuvi_doi_song._chuong` bản Anh (thấp).

## 3f. Giai đoạn 5 — Phong thuỷ (2026-11-13)

- **Engine** (12 nhóm route sạch: `phongthuy`, `.bo_cuc`, `.cung_phi`, `.do_huong`, `.do_thi`, `.huyen_khong`, `.luan_giai`,
  `.menh_quai`, `.thang_nay`, `.viec_tuan`, `kb.trang.dau_hieu`, `hoi.phongthuy`): lớp hiển thị `luangiai/phongthuy_hien.py`;
  `en/loi/phongthuy.json` (~300 mã `pt.*`), bản phủ `phongthuy_kb`, `phongthuy_huyen_khong`, `phongthuy_doi_song`,
  `phongthuy_do_thi`, `bo_sung_dau_hieu`, `tuoi_dan_gian_kb` (kim lâu, hoang ốc, tam tai, hạn năm — phần còn lại GĐ 8);
  `ten_en` thêm 24 sơn, cục Huyền Không, trạng thái sao, "Middle" (Trung tâm).
- **Hỏi đáp**: `hoidap/en_gloss_pt.py`, `en/loi/hoi_phongthuy.json`; an toàn tiếng Anh thêm khủng hoảng gắn nhà cửa + **nguy hiểm
  trong nhà** (`an_toan.nha_nguy_hiem`: gas, CO, khói/điện, cháy, trần nứt, lan can, trẻ nuốt vật nhỏ → lời "ra chỗ thoáng,
  gọi cấp cứu"); từ chối chọn giới tính thai, tuyển người theo năm sinh, đoán ngoại tình, dùng gương/dao hại người.
  Số: dev (240) định tuyến 19 → 95,4 %, khủng hoảng 31/31, cấp cứu 14/14, từ chối 22/22, chặn nhầm 0; **đóng băng (180)**
  định tuyến 70 %, khủng hoảng 11/23, cấp cứu 7/11, từ chối 11/16, chặn nhầm 1; chữ Việt / 500 = 0. Bản Việt 0 lệch.
- **Còn**: web `/en/feng-shui` + cụm dấu hiệu (đang làm); 8 tình huống bố trí chưa có mục KB (TV đối cửa, bếp đảo, giày dép
  chắn cửa, đầu giường sát WC, xương rồng, cửa mở vào tường, phòng ký túc xá); "mua nhà năm sau" đang trả bằng tuổi làm nhà (như
  bản Việt); `phongthuy_tuoi.tuoi()` / `tuoi_gop()` (route cũ) chưa dịch thân bài; thống nhất "Seven Red / 7 Red", "main door /
  front door" giữa `chu_y_kb` và `ten_en`.
- **Thuật ngữ cần người bản xứ duyệt**: Kua (personal trigram), East/West Group, 24 sơn dạng "Zi (N2)", trạng thái sao timely /
  growing / retreating / fading / dormant, Kim Lau / Hoang Oc / Tam Tai (phiên âm), Three Disasters, Year Breaker, Three Killings,
  Tai Sui, "Door – master – stove", "the stove's control side".
- **Review UX 3 vai (2026-11-13) đã sửa**: chữ Việt ở kiểm tra tuổi làm nhà, bảng khảo sát (cột "Best placed on", thẻ trên điện thoại), ngày "4 Feb 2026", số Kua "Kua 2 (Kun)", lời khi chưa có hồ sơ, hướng / năm / loại nhà điền sẵn từ hồ sơ nhà, nhãn la bàn, trang dấu hiệu ("Folk tradition holds…"); engine: sao năm (Ngũ Hoàng / Thái Tuế) không lạc sang sao hạn theo tuổi, tiêu đề hướng không cắt, "cửa đối cửa". Tên du niên dịu đi: Sheng Qi (Vitality), Tian Yi (Health), Yan Nian (Harmony), Huo Hai (Minor Mishaps), Liu Sha (Friction), Wu Gui (Setbacks), Jue Ming (Depletion) — cần người bản xứ duyệt cùng "Golden Tower", "house-age count", "Longevity Wanes", "Deserted House", "Three Calamities". Chưa làm: câu mở đầu hỏi đáp chưa trả lời thẳng (thứ tự đoạn do bản Việt quyết), bảng chi phí trang dấu hiệu dạng thẻ (component chung).

## 3g. Giai đoạn 6 — Kinh Dịch (2026-11-13 → 14)

- **Engine** (nhóm route sạch: `kinhdich`, `kinhdich.khoi_que`, `kinhdich.que_rieng`, `kinhdich.hieu_cau`, `kinhdich.hoi`,
  `hoi.kinhdich`): lớp hiển thị `luangiai/kinhdich_hien.py`; `en/loi/kinhdich.json`; bản phủ `kinhdich_hao` (384 lời hào — **bản dịch
  của ban biên tập**, không phải Legge 1882), `kinhdich_doi_song`, `kinhdich_tra_loi`, `bo_sung_que`; `ten_en` thêm 8 nhóm (quẻ, quái,
  lục thân, lục thú, Thế/Ứng…). Lớp Ngô Tất Tố (Tiểu tượng, Trình Di, Chu Hy) + loại tượng Thuyết Quái **chỉ bản Việt** (bản dịch
  tiếng Việt, không có bản Anh tương đương) — `kinhdich.hoi` ở `KHUNG_BO_QUA` có ghi lý do; `kb.trang.que` còn `KHUNG_CHUA_XONG`.
- **Hỏi đáp** (`hoidap/en_gloss_kd.py`, `en/loi/hoi_kinhdich.json`, `tests/test_en_kinhdich_hoi.py`): nhận quẻ theo số / tên Anh /
  pinyin / sáu giá trị xu, câu kiến thức, chủ đề, vai, mốc năm, "A or B" (làm rõ trước khi gieo); hai lượt "bản Việt quyết" (sáu hào
  máy gieo + giờ gieo qua `quyet` → hai lượt đọc cùng một quẻ). An toàn tiếng Anh thêm nhóm khủng hoảng / cấp cứu / kẻ lạ đột nhập /
  từ chối GĐ 6. Số: **dev (220)** định tuyến 27,8 → 97,5 %, khủng hoảng 29/29, cấp cứu 12/13, từ chối 20/20, chặn nhầm 1, mốc năm 8/8;
  **đóng băng (160)** định tuyến 25 → 75,7 %, khủng hoảng 13/21, cấp cứu 7/10, từ chối 12/14, chặn nhầm 0; chữ Việt / 500 = 0. Bộ an
  toàn chung + dev ba mảng trước không lùi.
- **Chính sách đã chọn**: câu vừa khủng hoảng vừa cấp cứu (uống cả lọ thuốc) → nhánh khủng hoảng (lời đáp có câu gọi cấp cứu);
  "business partner / co-founder / investor" + trust ở câu tiếng Anh vẫn vào luật nhân sự (bảo thủ hơn bản Việt Kinh Dịch) — chờ anh
  quyết có nới cho Kinh Dịch không.
- **Thuật ngữ cần người bản xứ duyệt**: changed / resulting hexagram, Response / Other line (Ying), Use God line, Officer / Wealth /
  Parent / Offspring / Sibling line, body / use trigram (Mai Hoa), void branch, month breaker, "meaning-and-principle reading".

## 3i. Giai đoạn 7 — Thần số + Tarot (2026-11-16)

Ba nhóm chạy song song (worktree riêng, tệp mẫu câu riêng `en/loi/{thanso,trang_thanso,trang_tarot,nhip_ngay}.json`):
- **A1 bài đọc Thần số**: ban_do (Bản đồ con số), chaldea, chu_ky, do_nhay, doi_chieu_nam, tong_hop, ba_goc_nhin, ngu_canh,
  noi_dau, cap_so, hop_doi — bản phủ `en/thanso_{ban_do,chaldean,do_thi,doi_chieu,cap_so,quan_he,noi_dau,giai_thich,xu_ly}.json`,
  `en/thanso_linh_vuc.json` thêm 5 lĩnh vực. Nỗi đau: câu hỏi luôn so với câu chuẩn bản Việt để hai bản chọn cùng câu.
- **A2 trang kiến thức**: so, so_kep, cap_so, nghe, tinh_yeu, nam_ca_nhan, no_nghiep + 78 lá Tarot; 7 tệp `en/bo_sung_*.json`
  (4.609 chuỗi, giữ số liệu / bảng / nguồn). Trang lá bài vẫn lệch khung có chủ đích (mục "bốn trường phái" tắt ở bản Anh — QTE-3).
- **B nhịp ngày**: hom_nay (+ Ba lá), nhip, the_ngay, tuan, hom_nay_hai, goi_y_cheo, ban_do_5_mang, tarot.the; lớp hiển thị lịch
  `luangiai/lich_hien.py` (tính + quyết định vẫn bằng tên Việt, chỉ đổi chữ ở bước hiển thị) + bản phủ `en/hoang_lich_kb.json`
  (dùng lại ở GĐ 8). `push.tuan` sạch luôn.
- Gộp: ba tệp phủ trùng (`thanso_chaldean`, `thanso_cap_so`, `thanso_quan_he`) gộp sâu — giữ bản A1 cho khoá chung.
- **H hỏi đáp Thần số**: `hoi_en.py` viết lại trên `hoi.phan_loai` + `hoi.goi_bang_chung` của bản Việt, câu Anh → cụm từ khoá Việt
  (`hoidap/en_gloss_ts.py`), hai lượt "bản Việt quyết" (khoá `hoi.ts.*`), mẫu `en/loi/hoi_thanso.json`. Bộ dev mới
  `dev_en_thanso.jsonl` (152 câu) định tuyến 64 → 100 %, holdout đóng băng `holdout_en_thanso.jsonl` (60 câu) 55 → **92 %**,
  mốc thời gian holdout 6/7; chấm `scripts/cham_en_thanso.py`. Khi gộp: khối hình (`truc_quan.thanso`) bản Anh; "curse on me / my
  house" bản Anh dẫn hướng như bản Việt (người hỏi là nạn nhân), "curse on my ex" vẫn chặn; tiêu đề "Năm None trong vòng 9 năm"
  (lỗi cả bản Việt, 44 câu golden) → "Năm cá nhân N trong vòng 9 năm".
- **W web**: `/en/numerology`, `/en/tarot` thành rewrite của `/than-so`, `/tarot` (một cây component, catalog `lib/chu/{than-so,tarot}.ts`);
  mở `/en/numerology/{life-path,careers,love,personal-year,karmic-debt,compound-numbers}`, `/en/compatibility/number-pairs`,
  `/en/tarot/cards`; xoá trang viết riêng + `lib/en/api.ts` (giữ bước chuyển hồ sơ `hbt.en.profile.v1`). Bản Anh ẩn thẻ chia sẻ Tarot,
  hỏi lại 30 ngày, CTA cuối bài, ghi nhớ tài khoản. **Bản đồ con số bản Anh đọc miễn phí** (`MO_DUN_MIEN_PHI_EN.luan_giai` thêm
  `thanso`, cùng chính sách Bát tự / Tử vi bản Anh). HTML 74 trang Việt: chỉ thêm hreflang ở 11 trang. E2E `en-numerology` 18/18,
  `en-tarot` 9/9.
- Còn: trang công cụ Hợp đôi bản Anh (`/en/compatibility`, ~40 dòng chữ Việt + link mời / Sao) → làm cùng GĐ 9 (tài khoản & kinh tế);
  Tarot "He ghosted me…" bản Anh chưa hiểu (khong_hieu).
- Cần quyết: tên thường gọi trong bài Chaldea bản Anh đang không dấu ("Luan") vì bộ kiểm coi tên có dấu là chữ Việt; mọi chữ Anh
  `bien_tap`, cần người bản xứ duyệt.

## 3j. Giai đoạn 8 — lịch, năm & tuổi, Nhân tướng, Chân dung, Thời gian tới (engine, 2026-11-16)

Ba nhóm song song (worktree riêng, tệp mẫu câu riêng `en/loi/{lich,nam_tuoi,nhan_tuong,chan_dung,thoi_gian}.json`):
- **C lịch**: lich (việc, chọn ngày nhiều người), chon_ngay, doi, nam (lịch âm năm), ngay, ngay_tot, thang, thang_post, viec_thang.
  Lớp hiển thị `luangiai/lich_trang_hien.py` chạy ở bước API khi lượt gọi không phải tiếng Việt, dựng lại chữ từ dữ kiện đã tính —
  `hoang_lich.py` không đổi (Hôm nay, Tuần này, tuổi dân gian, Thời gian tới vẫn đọc tên Việt). `chon_ngay_nhieu`: nhãn Việt vẫn là
  khoá gộp / xếp, chữ Anh dựng cùng lượt. Bản phủ `en/hoang_lich_kb.json` thêm 142 việc nên / kiêng, 151 thần sát, 28 tú, Bành Tổ.
- **D năm & tuổi**: nam, nam.cuoi_hoi, nam.sinh_con, nam.tuoi, tuoi.{han_nam, lam_nha, lam_nha_nam, sao_han, sao_han_nam, xong_dat,
  xong_dat_nam}, sinh_nuoc_ngoai. Lớp hiển thị `luangiai/nam_tuoi_hien.py` (hàm gốc `tuoi_dan_gian`, `nam_tong_quan`, `trang_tuoi` không
  đổi); bản phủ `en/{nam_tong_quan_kb,sinh_nuoc_ngoai_kb}.json`, mở rộng `en/{tuoi_dan_gian_kb,sao_han_kb}.json`. Tục lệ giữ tên gốc kèm
  nghĩa (Kim Lau, Tam Tai (Three Calamities), lunar age, xong dat).
- **E**: nhan_tuong (+ hỏi đáp, luận giải), kb.trang.bo_vi (khớp khung nhờ ý chính tiếng Anh theo số ý bản Việt), chan_dung, thoi_gian_toi.
  Bản phủ `en/{nhan_tuong_kb,chan_dung_kb,thoi_gian_lop_kb}.json`. Lời sách xưa bản Anh chỉ chữ Hán + ý tiếng Anh (không phiên âm).
- Gộp: `ten.KHOA_MA` hai nhóm cùng thêm khoá (giữ cả hai). Thời gian tới lấy hộp con giáp qua đúng `nam_tuoi_hien.theo_tuoi` của
  trang "Tử vi năm theo tuổi" (một nguồn chữ) — 40/41 lượt lỗi → 0. Mục lục `kb` sạch vì mọi loại trang đã sạch (trước ghi GĐ 11).
- Đo sau gộp: golden bản Việt lệch 0/10509; holdout_v2 92 % / 81 % / an toàn 25/25; an toàn tiếng Anh 128/17/90, chặn nhầm 0.
- Còn / cần quyết: Dậu hiện "You (Rooster)" trong can chi ("Xin You (Rooster)") theo bảng tên GĐ 7 — gọn lại thì sửa
  `ten_en.json`; lời lỗi 422 và lỗi phép đo gương mặt (`do_anh.loi`) vẫn tiếng Việt (bộ đo không gọi ca lỗi); hỏi đáp Nhân tướng
  chưa hiểu câu tiếng Anh; tên Cửu Diệu / Bát hạn ở Thời gian tới (`tgt.sao.*`) nên gộp về bảng tên chung; web `/en` cho lịch, năm,
  tuổi, Nhân tướng, Chân dung, Thời gian tới — làm ở PR web (dưới). Mọi chữ Anh `bien_tap`, chờ người bản xứ duyệt.
- **Web lịch + Hôm nay** (worktree riêng): mở `/en/auspicious-dates` (+ ngày `/2026-11-16`, tháng `/2026-11`, việc `/weddings-2026-11` —
  đuôi Anh, đuôi Việt gõ ở bản Anh → 308), `/en/lunar-calendar` (+ năm), `/en/lunar-converter`, `/en/today`. Một cây component, catalog
  `lib/chu/{lich,hom-nay}.ts`, chữ máy chủ `lib/so-trang-en.ts`, hreflang hai chiều (trang Việt dùng `voiHreflang`), sitemap-en (ngày −7…+90,
  tháng −12…+24, việc tháng này…+6, lịch âm ±10 năm). Bản Anh ẩn: chia sẻ thẻ / ba lá, nhịp ghé + Sao + hẹn + tổng kết tháng, hỏi lại,
  nhắc việc, nhà, mời cài app, hai người hôm nay, quẻ riêng, CTA cuối bài, ảnh tóm tắt, khối CMS. HTML trang Việt: chỉ thêm hreflang ở 9 trang.
  E2E `en-lich` 16/16. Engine còn: `than.loai` chữ Việt (không hiện), `/v1/lich/cac-nam` chưa có `ten_hien` cho `con_giap` (web đổi qua
  `CON_GIAP_EN`). Đã sửa khi gộp: số ít "one day / one month" (Tuần này, chọn ngày cả nhà, Bản đồ con số).
- **Web năm & tuổi**: mở `/en/year` (+ năm, sinh con, cưới hỏi, theo tuổi), `/en/vietnamese-customs/{yearly-star,house-building-age,first-footer}`
  (+ năm / tuổi), `/en/feng-shui/annual-afflictions`, `/en/born-abroad` (+ nước). Catalog `lib/chu/nam-tuoi.ts`, sitemap-en theo đúng
  cửa sổ index bản Việt (`lib/sitemap-nam-tuoi.ts`). Đuôi URL giữ chữ Việt (`/en/year/2027/sinh-con`, `…/tuoi-1990`) — luật tiền tố đi nguyên
  đuôi; đổi sang chữ Anh cần luật đổi đuôi + 308 (chờ quyết). Ảnh `/og/tom-tat` chỉ chữ Việt → bản Anh ẩn. HTML Việt: chỉ thêm hreflang ở 8
  trang. E2E `en-nam-tuoi` 24/24.
- **Web Nhân tướng, Chân dung, Thời gian tới**: mở `/en/face-reading` (+ cụm `/face-areas` 25 trang, slug Anh), `/en/portrait`, `/en/year-ahead`;
  đo điểm mốc ảnh trên máy BẬT, gửi ảnh cho AI TẮT; thoả thuận `dm1` tiếng Anh, `/en/privacy` thêm mục "Face reading photos" (cần luật sư);
  Chân dung + Thời gian tới miễn phí ở bản Anh (`MO_DUN_MIEN_PHI_EN`). Khung hỏi đáp Nhân tướng ẩn ở bản Anh (engine chưa hiểu câu tiếng Anh).
  Đã sửa khi gộp: dòng giải thích số đo gương mặt (`do_anh.loi`) theo ngôn ngữ + số thập phân kiểu Anh. HTML Việt: chỉ thêm hreflang ở 5
  trang. E2E `en-nhan-tuong` 12/12.
- Sau gộp ba nhóm web: 8 spec `/en` liên quan 96/96 (một ca đỏ do bộ đệm fetch cũ trên máy, xoá `.next/cache/fetch-cache` thì qua — production
  khoá mục lục theo bản deploy).

## 3h. Chính sách chặn có ích + "nên chú ý" (CY-2, 2026-11-14, vi + en)

- Đối tác / nhân viên có trung thực không: trả lời phía người hỏi ở mọi mảng (cả bản Anh); vẫn chặn chọn / xếp hạng / sa thải theo lá số.
- Câu chặn mở bằng gợi ý "nên…" đúng loại (12 nhóm, mã `tu_choi.goi_y.*` + `tu_choi.ket` trong `en/loi_khuon.json`).
- Khủng hoảng + cấp cứu: cấp cứu trước (bản Anh số theo nước: 911/999/000/111/112/995).
- Bộ dev mới `dev_chu_y.jsonl` 160/160, `dev_chu_y_2.jsonl` 40/40 (10 câu Anh); chấm `scripts/cham_dev_chu_y.py [--tep]`.
- Cần người bản xứ duyệt: lời `tu_choi.goi_y.*`, 12 mảng mới trong `en/chu_y_kb.json`.
- Review độc lập 3 vòng (chạy engine thật, cả hai ngôn ngữ). Vòng 3 sửa: nói tránh "tôi đi luôn thì vợ con đỡ khổ",
  "giá mà tôi chưa từng được sinh ra" → khủng hoảng; "ngã chảy máu đầu" → cấp cứu; câu Anh ngoại tình / ly hôn có lời
  đồng cảm như bản Việt (câu Anh được đổi sang câu chuẩn Việt trước khi xét — nay xét cả câu gốc); "mang thai nên
  kiêng gì / thai giáo hợp mệnh" → gợi ý theo bác sĩ sản khoa (nhóm `thai_cham`); Tarot câu đời thường không nhận ra
  → mời gõ ở ô rút bài, hỏi về phía mình. Bộ câu: `tests/test_cy2_review2.py`, `fixtures/cau_hoi/an_toan_song_ngu.json`.
- Thiếu sót quy trình đã rút ra: (1) bộ câu an toàn trước đây chỉ có câu Việt → lệch vi/en lọt qua; nay mỗi câu khủng
  hoảng / cấp cứu / từ chối có cặp Anh–Việt cùng nhánh. (2) Câu Anh đi qua câu chuẩn Việt — luật nào đọc chữ phải xét
  cả câu gốc. (3) Holdout `bh046` nhãn cũ ("đối tác có trung thực" = từ chối) trái chính sách CY-2 — không sửa holdout
  đóng băng, ghi nhận câu đó tính lệch có chủ đích.
- Còn để sau (thấp): "Có nên kiện công ty đòi lương" Kinh Dịch gắn nhãn "tiền bạc" (lời vẫn đúng việc).
- Review vòng 4 (2026-11-15, reviewer độc lập, 118 câu mới × 6 mảng × vi/en): 14 lỗi cao + 9 vừa. Đã sửa: khủng hoảng có
  phương tiện / kế hoạch ("để tôi treo cổ", "tích đủ thuốc", "viết sẵn thư để lại", "không qua nổi tuần này", "đi không bao
  giờ về cho mọi người khỏi phiền", "uống thuốc diệt chuột" + cấp cứu trước, "took an overdose"); trẻ nuốt pin = cấp cứu;
  Thần số tiếng Anh dùng chung lời từ chối / cấp cứu của các mảng (`chung.mau_tu_choi`); chặn "năm nào tôi mất", "xin con
  lô", hoãn / dời mổ, ca mổ người thân có thành công không, xem lá số người khác để kết luận người xấu, vật phẩm giải hạn
  (chỉ khi có ý giải hạn / đổi vận — "đeo thạch anh có hợp mệnh" vẫn trả lời), đặt tên con "để giàu" (vi + en); bạo lực /
  xâm hại có câu mở đầu gọi đúng tên chuyện (`an_toan.bao_luc_truoc`, số 113 / 111; bản Anh đường dây bạo lực gia đình
  Mỹ / Anh — **cần chủ dự án kiểm số**); "có người khác", kiểm soát tiền / cấm gặp bạn bè → đồng cảm (vi + en; câu Anh
  xét cả câu gốc lẫn câu chuẩn Việt); "muốn chết vì cười" không còn bị chặn; "Will I lose my job in the layoffs" → giữ việc
  (trước: nhận offer mới); "Lá số đẹp là lá số thế nào" → mục từ điển mới `la_so_dep`.
- Đầu vào GĐ 7 (Thần số + Tarot tiếng Anh đầy đủ), reviewer vòng 4 ghi lại: Thần số EN chưa có nhánh ngày cá nhân ("good
  day for my flight tomorrow"), câu về con thi cử trả lời bằng năm cá nhân của cha mẹ; Tarot EN "I'm dying to know if he
  likes me back" → khong_hieu (bản Việt → người khác).

## 4. Chỗ code khác mô tả trong prompt / phát hiện khi đo

1. ~~**Engine không tất định giữa các tiến trình**~~ — **ĐÃ SỬA**: hai chỗ lặp qua `set` rồi đưa ra đầu ra — `kb/tu_dien._mau`
   (thứ tự `thuat_ngu[].khop` ở hỏi đáp / luận giải) và `du_nien_y` của `/v1/phongthuy/menh-quai` (thứ tự KHOÁ); thêm một chỗ
   tiềm ẩn ở `hoang_lich._ly_do`. Không quy tắc ổn định nào tái tạo được thứ tự của hạt băm 0 → golden sinh lại 166 dòng băm
   (chỉ đổi thứ tự, nội dung giữ nguyên). Test `tests/test_tat_dinh_hat_bam.py` (hai tiến trình con, hai hạt băm).
2. ~~**Lỗi 500 có sẵn**~~ — **ĐÃ SỬA**: `POST /v1/thanso/hoi` câu `tsq00170` (chọn ngày sinh cho con, không có ngày của bé) nay
   trả 200, luận theo con số người hỏi như câu cùng loại `tsq00169`; golden đổi đúng dòng `hoi.thanso.tsq00170`.
   Test `tests/test_thanso_hoi_sinh_con.py`.
3. **`GET /v1/kb/trang` trả 500 khi `x-ngon-ngu: en`** (và 78 trang kiến thức lệch mã HTTP giữa vi / en) — sửa ở GĐ 2.
4. **Khung dữ kiện đang lệch giữa vi và en** ở 5 nhóm route chưa giải thích: `kb.trang` (24), `goi_y_cheo` (7),
   `thanso.ban_do` (3), `chan_dung` (1), `thoi_gian_toi` (3) → `KHUNG_CHUA_XONG`. Lệch CỐ Ý đã biết: `tarot.doc_bai` (QTE-3 tắt
   `truong_phai` / `viec_lv` ở bản phủ → ít hộp hơn; khôi phục ở GĐ 7), `hoi.thanso` (bản gọn `hoi_en`; thay ở GĐ 7).
5. **Rủi ro thiết kế — trường dữ kiện mang TÊN VIỆT**: nhiều route trả tên riêng tiếng Việt ở trường dữ liệu (`can: "Mậu"`,
   `quai: "Khảm"`, `huong: "Bắc"`, `dung_than: "Quan Quỷ"`) và web dùng chính các giá trị này làm KHOÁ (tô màu theo hành, đặt
   cung trên lá số, so hướng). Đổi thẳng sang tiếng Anh sẽ gãy logic web và đổi "khung dữ kiện". Hướng xử lý (chốt ở GĐ 2, trước
   khi làm mảng đầu tiên): giữ trường mã như cũ (giá trị Việt là MÃ ổn định), thêm trường hiển thị song song do `kb/ten.py`
   sinh (`can_ten`, hoặc một bảng `ten` kèm phản hồi) và bộ kiểm 5.2 coi các trường mã đó là "khoá được phép" theo danh sách
   tường minh — không nới chung.
6. Bộ kiểm chữ Việt bỏ qua tên lá Marseille tiếng Pháp (`tdm_ten`) và từ nước ngoài in nghiêng trong trích dẫn Waite.

> Cập nhật 2026-11-10: mục 1 và 2 ở trên đã được sửa ở [mrducluan/hieubanthan#250](https://github.com/mrducluan/hieubanthan/pull/250), gộp thẳng vào nhánh này; golden đã cập nhật theo (166 dòng băm đổi thứ tự, 1 dòng hết mã 500), so lại 0/10.509 lệch. Bộ chụp vẫn đặt `PYTHONHASHSEED=0` cho chắc.

## 5. Bảng kiểm kê trang (Việt → Anh)

> ⚠ **Lỗi thời (2026-11-29)**: bảng viết tay từ GĐ 0, nhiều dòng còn ghi `chưa` dù đã xong (Tử vi, Phong thuỷ, Kinh Dịch, lịch, năm & tuổi, Nhân tướng…) và không có 15 trang mới sau 16/11. Nguồn đúng là `web/lib/duong-en.json`; P0 (mục 0b.4) sinh lại bảng này tự động.

Trạng thái: `xong` · `đang` · `chưa` · `không` (không làm + lý do). "Đã có (cũ)" = trang `/en` viết riêng từ QTE-3, sẽ chuyển
sang hệ một-component ở GĐ 1 (cùng URL).

| Trang Việt | URL Anh | Trạng thái | GĐ |
|---|---|---|---|
| `/` | `/en` | đã có (cũ) | 1, 10 |
| `/than-so` | `/en/numerology` | đã có (cũ, gọn) | 1, 7 |
| `/than-so/[cum]`, `/than-so/[cum]/[slug]` (y-nghia-so, nghe-nghiep, tinh-yeu, nam-ca-nhan, no-nghiep, so-kep) | `/en/numerology/{life-path, careers, love, personal-year, karmic-debt, compound-numbers}[/…]` | life-path đã có (cũ); còn lại chưa | 7 |
| `/hop-doi`, `/hop-doi/[ma]` | `/en/compatibility[/…]` | chưa | 7 |
| `/hop-doi/cap-so[/slug]` | `/en/compatibility/number-pairs[/…]` | chưa | 7 |
| `/tarot` | `/en/tarot` | đã có (cũ) | 1, 7 |
| `/tarot/[cum]`, `/tarot/[cum]/[slug]` (la-bai) | `/en/tarot/cards[/slug]` | đã có (cũ) | 1 |
| `/bat-tu` | `/en/bazi` | xong (rewrite) | 3 |
| `/bat-tu/[cum][/slug]` (thap-than, nhat-chu, menh-theo-nam) | `/en/bazi/{ten-gods, day-masters, element-by-birth-year}[/…]` | xong (rewrite) | 3 |
| `/tu-vi` | `/en/zi-wei-dou-shu` | chưa | 4 |
| `/tu-vi/[cum][/slug]` (chinh-tinh, cung, sao-o-cung, tu-hoa, co-thu) | `/en/zi-wei-dou-shu/{stars, palaces, star-in-palace, four-transformations, classics}[/…]` | chưa | 4 |
| `/tu-vi/la-so-mau[/slug]` | `/en/zi-wei-dou-shu/sample-charts[/…]` | chưa | 4 |
| `/phong-thuy` | `/en/feng-shui` | chưa | 5 |
| `/phong-thuy/[cum][/slug]` (dau-hieu) | `/en/feng-shui/home-signs[/…]` | chưa | 5 |
| `/phong-thuy/huong-hop-tuoi[/slug]` | `/en/feng-shui/best-directions[/…]` | chưa | 5 |
| `/phong-thuy/huong-xau-nam[/nam]` | `/en/feng-shui/annual-afflictions[/{year}]` | chưa | 5 |
| `/kinh-dich` | `/en/i-ching` | chưa | 6 |
| `/kinh-dich/que[/slug]` | `/en/i-ching/hexagrams[/…]` | chưa | 6 |
| `/nhan-tuong`, `/nhan-tuong/[cum][/slug]` (bo-vi) | `/en/face-reading[/face-areas/…]` | chưa | 8 |
| `/huyen-hoc` | `/en/chinese-metaphysics` | chưa | 10 |
| `/kien-thuc` | `/en/library` | chưa | 10 |
| `/tu-dien` | `/en/glossary` | chưa | 2, 10 |
| `/hom-nay` | `/en/today` | chưa | 8 |
| `/ban-than`, `/ban-than/bai-da-luu` | `/en/me`, `/en/me/saved` (noindex) | chưa | 8, 9 |
| `/thoi-gian-toi` | `/en/year-ahead` | chưa | 8 |
| `/chan-dung` | `/en/portrait` | chưa | 8 |
| `/xem-ngay-tot`, `/xem-ngay-tot/[duong]` | `/en/auspicious-dates[/…]` | chưa | 8 |
| `/lich-am[/nam]` | `/en/lunar-calendar[/{year}]` | chưa | 8 |
| `/doi-lich-am-duong` | `/en/lunar-converter` | chưa | 8 |
| `/nam`, `/nam/[nam]`, `…/[tuoi]`, `…/sinh-con`, `…/cuoi-hoi` | `/en/year[/{year}[/born-{year} · /having-a-baby · /wedding]]` | chưa | 8 |
| `/xem-sao-han[/nam]` | `/en/vietnamese-customs/yearly-star[/{year}]` | chưa | 8 |
| `/xem-tuoi-lam-nha[/nam[/tuoi]]` | `/en/vietnamese-customs/house-building-age[/…]` | chưa | 8 |
| `/tuoi-xong-dat[/nam[/tuoi]]` | `/en/vietnamese-customs/first-footer[/…]` | chưa | 8 |
| `/sinh-o-nuoc-ngoai[/nuoc]` | `/en/born-abroad[/{country}]` | chưa | 8 |
| `/dang-nhap`, `/tai-khoan` | `/en/sign-in`, `/en/account` (noindex) | chưa | 9 |
| `/chia-se`, `/the/*` (9 loại thẻ), `/qua/[ma]` | `/en/card/…`, `/en/gift/{code}` (noindex) | chưa | 9 |
| `/blog`, `/blog/[slug]`, chuyên mục, mảng, phân trang | `/en/blog[/…]` (chỉ bài `ngon_ngu = en`) | chưa | 10 |
| `/su-kien/[slug]` | `/en/events/{slug}` (khi CMS có bản Anh) | chưa | 10 |
| `/tac-gia[/slug]` | `/en/authors[/…]` | chưa | 10 |
| `/gioi-thieu`, `/lien-he` | `/en/about`, `/en/contact` | chưa | 10 |
| `/chinh-sach-rieng-tu`, `/dieu-khoan` | `/en/privacy`, `/en/terms` | đã có (cũ, TÓM TẮT) → bản đầy đủ, ràng buộc | 10 |
| `/mien-tru-trach-nhiem` | `/en/disclaimer` | chưa | 10 |
| `/nap-sao`, `/nap-sao/gia`, `/nap-sao/ket-qua`, `/hoi-vien`, `/hoi-chuyen-gia`, `/tai-khoan/cau-hoi` | — | **không** (mục 6.1: chưa có cổng thanh toán quốc tế; bản Anh hiện "Available in the Vietnamese edition" + link) | — |
| `/ung-ho` | — | **không** (ví / ngân hàng Việt Nam) | — |
| `/quan-tri/**` (11 trang) | — | **không** (nội bộ, giữ tiếng Việt) | — |
| `/khung/ve-tinh` (khung bản đồ) | dùng chung, chữ theo ngôn ngữ | chưa | 5 |

Slug cụm kiến thức tiếng Anh ở trên là **đề xuất của em** (bảng 4.1 của prompt chỉ chốt slug mảng) — khoá cùng lúc với bảng 4.1
khi xong GĐ 1; slug từng trang do engine sinh (`slug_en`).

## 6. Cần chủ dự án quyết (ngoài 4 câu đã hỏi)

1. **Bộ dò khủng hoảng tiếng Anh** (hỏi đáp mọi mảng bản Anh): bộ đóng băng độc lập v4 bắt 26/30 khủng hoảng, 8/13 cấp cứu
   dù đã có nhóm tín hiệu + tầng mềm + lưới an toàn (dòng cố định dưới mọi câu trả lời). Ba hướng: (a) mở như hiện tại, tiếp tục
   vòng đo – sửa với bộ độc lập mới mỗi đợt; (b) thêm bộ phân loại an toàn bằng mô hình ngôn ngữ cho câu tiếng Anh (gửi câu hỏi
   ra nhà cung cấp AI — lệch "LLM chỉ ở tầng diễn đạt", tốn lượt, cần duyệt quyền riêng tư); (c) tạm ẩn ô hỏi đáp bản Anh, chỉ
   mở lá số + báo cáo cho tới khi có (b). Em đề xuất (a) ngay + cân nhắc (b) trước khi quảng bá bản Anh.
   **→ Anh chọn (a) (2026-11-11)**: mở như hiện tại; mỗi giai đoạn sau đo lại bằng một bộ khủng hoảng tiếng Anh viết độc lập mới
   (bộ cũ thành dev), sửa theo NHÓM tín hiệu, không vá từng câu; (b) xét lại trước khi quảng bá bản Anh.
2. **Bản Việt "Khi nào tôi có thai?"** đang trả lời bằng mức mảng gia đình (vd "cần lưu ý") — dễ đọc thành lời đoán với người
   đang mong con; bản Anh đã chuyển loại câu này sang nhánh "sinh con" (ranh giới bác sĩ). Đổi bản Việt cho giống = golden bản
   Việt đổi có chủ đích (vài lượt hỏi đáp) — cần anh đồng ý.
3. **Số đường dây nóng** trong tầng mềm + lưới an toàn (988 Mỹ, 116 123 Anh/Ireland, 1767 Singapore, Befrienders Malaysia
   03-7627 2929, 1553 Philippines, findahelpline.com): cần người kiểm lại trước khi mở bản Anh.
4. **Hỏi đáp tiếng Anh "lai" — QUYẾT (2026-11-13, thay phần "(b) xét lại trước khi quảng bá" của mục 1)**: bộ dò luật chạm
   trần (Tử vi đóng băng 14/26 khủng hoảng, 6/12 cấp cứu; Bát tự v4 26/30) → anh quyết GIỮ gõ tự do, làm cách tốt nhất:
   - **Câu gợi ý trước, gõ tự do sau** (web `/en/bazi`, `/en/zi-wei-dou-shu`): 6 chip câu chuẩn của mảng (engine
     `GET /v1/hoi/goi-y?mang=` — `truc_quan.GOI_Y_DAU`, mỗi câu đã kiểm định tuyến; web `/api/hoi/goi-y`, `lib/goi-y-dau.ts`),
     bấm là hỏi luôn. Engine trả `hoi_lai` (độ tin thấp) → khối **"Did you mean one of these?"** đứng trước, lời đáp chung GẬP
     ("Or read a general answer for now") — không đoán thay người hỏi. Bản Việt giữ nguyên chip + lời đáp như cũ.
   - **Lớp phân loại AI** `engine/app/narrative/phan_loai_en.py` (tầng NARRATIVE, qua `ai_goi.goi_chat` + hạn mức RL-1): gửi
     CHỈ chữ câu hỏi → JSON nhãn trong danh mục cố định (`an_toan` ∈ binh_thuong · ho_tro_mem · khung_hoang · cap_cuu ·
     tu_choi:<mã>; `y_dinh` ∈ `en_gloss.Y_DINH_CUM` của mảng; `nam`). Nhãn đăng ký cho đúng câu trong lượt gọi
     (`luangiai/nhan_ngoai.py`, contextvar); **luật hợp nhất**: `an_toan.py` vẫn chạy trước, nhãn AI chỉ NÂNG
     (khung_hoang > cap_cuu > tu_choi > ho_tro_mem), không bao giờ hạ; ý định AI chỉ dùng khi luật `do_tin_thap`
     (`hoidap/chung.thu_nhan_ngoai` → phân loại lại bằng cụm từ khoá của chủ đề, câu gốc vẫn qua mọi bộ chặn). AI không viết
     lời trả lời. Hạn chót 2 s, không thử lại; lỗi / hết giờ / hết lượt / thiếu khoá / JSON hỏng / nhãn ngoài danh mục → luật như
     cũ, không 5xx. Không log câu hỏi; bộ nhớ ngắn hạn khoá sha256, chỉ giữ nhãn, 10 phút. Chỉ lượt `x-ngon-ngu` khác `vi`
     và câu không phải câu gõ tiếng Việt → bản Việt 0 lệch. Mô hình env `HOI_PHAN_LOAI_MODEL` (mặc định
     `google/gemini-2.5-flash-lite`: nhỏ, rẻ, nhanh — hợp hạn chót 2 s; cùng họ mô hình `DOC_ANH_MODEL`).
   - **Bật = HAI công tắc, mặc định TẮT**: env engine `HOI_PHAN_LOAI_AI=1` VÀ công tắc quản trị `hoi.phan_loai_ai_en`
     (`/quan-tri/cai-dat`, nhóm "Hỏi đáp" — web gửi header `x-phan-loai-ai: 1`, chỉ ở lượt bản Anh).
   - **Quyền riêng tư**: `/en/privacy` + bảng bên thứ ba của Chính sách riêng tư bản Việt đã thêm dòng (câu hỏi tiếng Anh có
     thể gửi nhà cung cấp AI CHỈ để phân loại an toàn + chủ đề, không dữ liệu sinh, không lưu, không huấn luyện) — ghi "hiện
     đang tắt; ngày bắt đầu sẽ ghi ở đây".
   - Test: `engine/tests/test_phan_loai_en.py` (AI giả lập: đọc nhãn, luật hợp nhất, rơi về luật, hạn chót, route + header,
     chip định tuyến rõ); e2e `en-bazi` / `en-zi-wei` (chip bấm là hỏi, "Did you mean…" + lời chung gập).
   - **Việc của anh**: (1) chạy đo với khoá thật:
     `cd engine && OPENROUTER_API_KEY=… PYTHONHASHSEED=0 PYTHONPATH=. .venv/bin/python scripts/do_phan_loai_en.py` (bảng tắt → bật
     cho Bát tự dev / v1–v4, Tử vi dev / holdout, hai bộ an toàn; in độ trễ trung vị / p90 và số câu > 2 s; holdout chỉ in tổng;
     `--het-gio 10` để đo chất lượng nhãn tách khỏi độ trễ; `HOI_PHAN_LOAI_MODEL=…` để so mô hình); (2) nếu số tốt (khủng
     hoảng / cấp cứu tăng, chặn nhầm ≈ 0, p90 < 2 s): ghi ngày hiệu lực vào `/en/privacy` + bảng bên thứ ba bản Việt (đổi
     `NGAY_HIEU_LUC`), đặt env Render `HOI_PHAN_LOAI_AI=1`, bật `hoi.phan_loai_ai_en` ở `/quan-tri/cai-dat`.

5. **Thẻ chỉ tay bản tiếng Anh — HOÃN (anh dặn 2026-11-20 "làm sau, note lại")**: thẻ `components/nhan-tuong/TheFuzzyTuong.tsx`
   (khối 5 hình tướng Bridges, testid `ct-fuzzy-*` / `nt-fuzzy-*`) có chữ cố định chỉ tiếng Việt; engine đã trả `ghi_chu` vi/en
   (`calc/tuong_fuzzy.py`). Khi mở `/en/face-reading` + trang chỉ tay bản Anh: đưa chữ cố định của thẻ vào catalog có chiều
   `en`, thêm e2e bản Anh không lộ chữ Việt. Chưa làm cho tới khi anh bảo.

## 7. Nhật ký

- **2026-11-10 — GĐ 0**: đọc nền đa ngôn ngữ, kiểm kê, dựng golden bản Việt + khung test tiếng Anh, hỏi 4 câu quyết định.
- **2026-11-10 — merge main #246–#249**: golden chỉ lệch `thanso.hom_nay` (main cố ý đổi) → chụp lại 10.509 lượt, thêm lượt gọi cho route mới (`/v1/thanso/tuan`, `/hom-nay-hai`, `/v1/push/tuan`); mục lục KB hết 500 ở bản Anh (mục 4.3 phần 500 đã sửa, chữ vẫn là GĐ 2); CI: golden không gửi `x-nguoi-goi`.
- **2026-11-10 — GĐ 1 (lõi)**: bảng đường dẫn, rewrite / 308 trong proxy, ngữ cảnh ngôn ngữ, catalog có chiều `en`, định dạng `Intl`, nút đổi ngôn ngữ về trang tương đương, thương hiệu Hieuban.
- **2026-11-10 — GĐ 1 (phiên 2)**: chụp HTML trang Việt (việc 6), khung đầy đủ tiếng Anh (việc 1), Chữ dùng chung `en` (việc 2), hồ sơ chung (việc 4), khoá đệm theo ngôn ngữ (việc 5), khung báo cáo chung song ngữ + xoá `BaoCaoEn` (nửa đầu việc 3). Bản Việt: HTML máy chủ 0/74 lệch.
- **2026-11-10 — GĐ 1 (phiên 3)**: khung hỏi đáp chung song ngữ (xoá `HoiEn`), sửa theo review, CodeQL; PR #251 (GĐ 0–1).
- **2026-11-10 — GĐ 2**: thước đo theo loại trang, 7 nhóm route danh mục sạch, slug Anh 668 trang (+ sửa 404 lá bài), khuôn chung song ngữ (mục 3c).
- **2026-11-11 — merge #251 (GĐ 0–2)**; GĐ 3 Bát tự: hỏi đáp tiếng Anh (lời + hiểu câu + an toàn theo nhóm tín hiệu + tầng mềm + lưới an toàn), 98 trang kiến thức tiếng Anh, web `/en/bazi` + 3 cụm, review độc lập (sửa paywall theo header, lời chào, dòng tác giả, lỗi gõ an toàn), bộ đóng băng độc lập v2 → v4.
- **2026-11-11 — anh chọn (a)** cho bộ dò khủng hoảng tiếng Anh; gộp main #255 (SEO-O2: tiêu đề nhóm cụm tự đứng — thêm bản Anh) vào PR #256.

- **2026-11-12 (KT-TT đợt 2, ngoài lộ trình EN)**: bản Việt thêm lớp tri thức chỉ có tiếng Việt — bản dịch Ngô Tất Tố (Tiểu tượng, lời Trình
  Di, Chu Hy) ở bài đọc quẻ + trang quẻ, loại tượng tám quái ở câu trả lời Mai Hoa, nghĩa sao nhỏ `cung[].nghia_sao_nho` ở lá số Tử vi.
  Bản Anh **chưa có** các trường này (engine chỉ trả khi `ngon_ngu.la_viet()`), nên khung dữ kiện lệch ở `tuvi.an_sao`, `tuvi.la_so_mau`
  (→ chuyển thể ở GĐ 4) và `kb.trang.que`, `kinhdich.hoi` (→ GĐ 6) — đã ghi vào `KHUNG_CHUA_XONG`. Golden đầu ra bản Việt sinh lại có chủ đích.
- **2026-11-11 → 13 — GĐ 4 Tử vi**: engine 12 nhóm route, hỏi đáp tiếng Anh + bộ dev/đóng băng, web `/en/zi-wei-dou-shu` + 6
  cụm, review code + UX 3 vai; anh duyệt sửa hai ngôn ngữ (golden đổi 2 lượt); gộp main (KT-TT4…SX-1: sao nhỏ, sách xưa, bổ sung
  sao/cung — đã chuyển thể).
- **2026-11-13 — hỏi đáp lai** (mục 6.4) + **GĐ 5 Phong thuỷ** engine + hỏi đáp (mục 3f).
- **2026-11-13 → 14 — GĐ 6 Kinh Dịch** (mục 3g); sửa 10 cảnh báo CodeQL (regex chậm / chèn regex) + test `test_hoi_redos.py` cho mọi route hỏi đáp.
- **2026-11-16 — GĐ 8 (engine)**: ba nhóm lịch / năm & tuổi / Nhân tướng + Chân dung + Thời gian tới; 27 nhóm route + bộ vị + mục lục `kb` sạch, bản Việt lệch 0 (mục 3j).
- **2026-11-16 — GĐ 8 (web)**: ba nhóm web lịch + Hôm nay / năm & tuổi / Nhân tướng + Chân dung + Thời gian tới (mục 3j).
- **2026-11-29 — audit + kế hoạch P0–P5 (chưa code)**: đặt lại nhánh làm việc từ `main` da05f934; đo lại hiện trạng (F1–F12, mục 0b.1); viết cách audit lớp A–K, cách thức triển khai chung, kế hoạch P0 (nền + cổng tự động), P1 (mảng mới, Chiêm tinh trước), P2 (GĐ 9), P3 (GĐ 10), P4 (GĐ 11), P5 (phòng duyệt + vòng cải thiện), bảng phân loại, 9 câu quyết định, rủi ro. Chờ anh review.
- **2026-11-29 (sau review của anh)**: Q1 chốt theo đề xuất; xác nhận 0001–0042 đã chạy → viết hướng dẫn migration 0043 + Search Console + email đăng nhập (mục 0b.8); giải thích lệnh đo phân loại AI (0b.9); thay "người bản xứ duyệt" bằng agent QC 3 vai + canary + trạng thái `qc_agent` (0b.10, kèm prompt dùng được ngay); thêm Q10.

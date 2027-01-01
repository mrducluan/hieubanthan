# Thành phần mã nguồn mở và nguồn đối chiếu — NỘI BỘ

> BM-1 (2026-10-09): danh mục này trước đây nằm trên trang `/gioi-thieu#nguon`. Chủ dự án coi cách hệ thống được dựng là
> bí mật kinh doanh, nên bảng chuyển về đây. **Không đưa nội dung file này lên web.**
>
> Giấy phép MIT yêu cầu giữ thông báo bản quyền khi **phân phối** phần mềm. Dịch vụ chỉ chạy trên máy chủ (người dùng
> không nhận bản sao mã) nên không bắt buộc công bố trên web; vẫn giữ ghi công đầy đủ ở đây và trong `package-lock` /
> thư mục vendor. Nếu sau này phát hành app di động hay gói tải về có kèm các thư viện này → phải đưa thông báo giấy phép
> vào app (màn hình "Giấy phép").

| Thành phần | Dùng vào | Giấy phép / cách dùng |
|---|---|---|
| iztro 2.6.0 (SylarLong) | An sao Tử vi, chạy trong engine qua Node | MIT — chạy runtime |
| Thuật toán âm lịch Hồ Ngọc Đức | Đổi âm–dương lịch theo múi giờ Việt Nam (gồm miền Nam 1960–1975) | Thuật toán công bố, tự cài đặt |
| lasotuvi 0.1.2 (doanguyen) | Golden độ sáng sao, Hoả Linh, vòng Thái Tuế lối Việt | MIT — chỉ sinh dữ liệu đối chiếu |
| lunar-typescript | Golden tiết khí, can chi cho Bát tự | Chỉ đối chiếu, không chạy runtime |
| lunar-python 1.4.8 (6tail) | Bảng hoàng lịch: nghi/kỵ, thần sát, 28 tú, Bành Tổ, hướng thần (`calc/hoang_lich_vendor.py`) + golden 898 ngày | MIT — bảng chép nguyên văn kèm bản quyền; thư viện chỉ làm oracle, không chạy runtime |
| shunshi-bazi-core 0.2.0 | Golden 5.000 tứ trụ cho thần sát tham khảo Bát tự (Kim Thần, Địa Võng trụ ngày, Chính Học Đường — `fixtures/_generate_than_sat_tham_khao.mjs`) | MIT — chỉ sinh dữ liệu đối chiếu, không chép mã, không chạy runtime |
| kinqimen 0.0.6.6 (Ken Tang) | Golden đối chiếu 400 thời điểm × hai phép định cục cho phép lập bàn Kỳ Môn (`engine/scripts/_generate_ky_mon_oracle.py` → `fixtures/golden/ky_mon_doi_chieu.json`) | PyPI ghi MIT (kho mã không có tệp LICENSE riêng — kiểm 2026-11-18) — chỉ sinh dữ liệu đối chiếu trong môi trường tạm, không chép mã, không chạy runtime, không phải dependency |
| Kanseki Repository (kanripo) | Bản số hoá Tứ khố toàn thư: *Tam Mệnh Thông Hội*, *Hiệp Kỷ Biện Phương Thư* — đọc nguyên văn để đối chiếu (`docs/QUYET-DINH-EN5-EN6.md`) | Cổ thư công cộng; chỉ trích ngắn quy tắc, không chép bản số hoá vào repo |
| horosa-skill (Horace-Maxwell) | Chỉ đọc danh mục kỹ thuật để đánh giá thiếu hụt (`docs/DANH-GIA-ENGINE-HUYEN-HOC.md`) | **AGPL — KHÔNG chép mã/dữ liệu** |
| VSOP87 rút gọn | Tiết khí cho Bát tự (sai ≤ 0,63 phút) | Mô hình thiên văn công bố, tự cài đặt |
| NASA JPL Horizons DE441 & Meeus ELP2000-82 | Lịch hành tinh, Mặt Trăng, Nút thực & Chiron cho Chiêm tinh phương Tây (`calc/data/jpl_de441_ephem.json` + `calc/chiem_tinh_lich.py`). Lưới: Thuỷ → Diêm Vương + Chiron, nút 1925-01-01 00:00 → 2051-01-01 00:00 **giờ UT** (Horizons `TIME_TYPE='UT'`: UTC từ 1962, UT1 trước đó — kiểm bằng phần dư: đọc theo TT thì Thuỷ/Kim lệch có hệ thống 2–3″), QUANTITIES 31 (kinh độ hoàng đạo biểu kiến địa tâm của ngày), lưu 0,001°; API nhận năm 1926–2049. Tạo lại / đối chiếu: `engine/scripts/_generate_jpl_de441_ephem.py` (golden 36 mốc: `fixtures/golden/jpl_horizons_chiem_tinh.json`). Sai số đo được: hành tinh ≤ 5,5″, Mặt Trăng ≤ 13,5″, Mặt Trời ≤ 0,8″. Nút thực La Hầu chưa có golden độc lập | Dữ liệu thiên văn chính phủ Hoa Kỳ thuộc phạm vi công cộng (17 U.S.C. § 105) + công thức Jean Meeus tự cài đặt (không dùng `pyswisseph` AGPL) |
| TuViMCP (© 2026 Manh Ha Nguyen) | Danh mục cách cục Tử vi để đối chiếu | MIT |
| opencode-tianji 0.6.0 | Bản số hoá nguyên văn Chu Dịch (quái từ, hào từ) | MIT |
| anko-ki-maya (Mahesh Koria) | Khung mục chân dung thần số (không chép nội dung) | MIT |
| @mediapipe/tasks-vision 1.2.2 (Google) + mô hình Face Landmarker float16 v1 | ANH-3: tìm điểm mốc gương mặt NGAY TRÊN MÁY người dùng (WebAssembly, tự phục vụ ở `/mediapipe/`, `web/lib/diem-moc-tu-dong.ts`); chỉ ra toạ độ, phép đo vẫn ở engine | Apache-2.0 — chạy runtime trong trình duyệt. Thư viện có đoạn gửi số liệu hiệu năng về Google: CSP `connect-src` không mở tên miền đó → bị chặn, không gì rời máy |
| GeoNames `cities15000` (geonames.org), tải 2026-11-16 | NS-QT: gợi ý nơi sinh ngoài Việt Nam (tên, tên khác Latin, bang, nước, toạ độ, mã vùng IANA) — `engine/app/calc/data/dia_danh.json`, dựng bằng `engine/scripts/nap_geonames.py` | **CC BY 4.0 — bắt buộc ghi công**: dòng "Dữ liệu địa danh: GeoNames (CC BY 4.0)" ở trang Giới thiệu, mục nguồn |
| GeoNames tên địa phương (`alternatenames`), lấy qua gói PyPI `geonamescache` 2026-12-29 (chỉ lúc dựng, không thêm vào engine) | BA-11: tên thành phố bằng chữ Hàn / Hán để gõ và hiện ở ô nơi sinh — `engine/app/calc/data/dia_danh_ban_dia.json`, dựng bằng `engine/scripts/nap_ten_ban_dia.py` | **CC BY 4.0 — bắt buộc ghi công**: trang Giới thiệu của bản Việt và ba bản Hàn, Hoa | 
| Natural Earth 1:110m (naturalearthdata.com), qua gói `world-atlas` 2 (chỉ dùng lúc vẽ, không vào dự án) | UI-6: đường bờ biển của quả địa cầu ở mục 繁體中文 — `web/public/co/zh.svg` | Phạm vi công cộng — không bắt buộc ghi công |
| aov.cc | Oracle đối chiếu lá số khi phát triển | Không chạy runtime |
| Cổ thư (ctext.org) | Nguyên văn Kinh Dịch, Tử Vi Đẩu Số Toàn Thư, Tử Bình Chân Thuyên… | Phạm vi công cộng; ctext cấm cào tự động |
| Wikisource 紫微斗數全書/全覽 (oldid 850734, bản đóng băng) | Nguyên văn Đẩu Số Cốt Tuỷ Phú (`kb/data/tuvi_co_thu.json`, `docs/CO-THU-COT-TUY-PHU.md`) | Văn bản đời Minh công cộng; lớp trang Wikisource CC BY-SA — chỉ dùng chữ của cổ văn |
| iztro-docs (SylarLong) · tianzhi-classics | Bản phồn thể đối chiếu chéo Cốt Tuỷ Phú (1.522/1.522 chữ) | MIT — chỉ đối chiếu |
| tianzhi-classics (zaoxu001), commit 047b827 | KT-TT 2026-11-12: bảng điều hậu 120 ô đã soát nguyên văn Cùng Thông Bảo Giám (đối chiếu `battu_dieu_hau.json`, lệch 26 ô); Tử Vi Đẩu Số Toàn Thư q.1–3 đã cắt theo thiên — dự kiến làm kho nguồn (`docs/KIEM-TOAN-TRI-THUC-2026-11.md`) | Mã + metadata MIT; nguyên văn cổ thư công cộng. Lời dịch hiện đại của kho đó không chép. Bảng "packaged" / "modeled" chưa soát → không dùng |
| Kanseki Repository `KR1a0091` 周易傳義大全 (commit fccff29) | KT-TT 2026-11-12: kho nguồn `engine/fixtures/nguon/chu_dich_truyen_nghia.json` — kinh văn + Trình Di truyện + Chu Hy bản nghĩa, cắt theo quẻ / hào (`engine/scripts/nap_truyen_nghia.py`); dùng soát `kinhdich_hao.json` | Cổ thư công cộng (bản Tứ khố). Chủ dự án giao nạp 2026-11-12 — thay dòng "không chép bản số hoá vào repo" cho RIÊNG sách này; chữ nhỏ của các nhà Tống – Nguyên chưa chép |
| Thư mục Drive chủ dự án gửi 2026-11-12 (9 tệp) | Ngô Tất Tố *Kinh Dịch*; *Tử Bình Chân Thuyên* 3 bản; *Trích Thiên Tuỷ* (bản dịch Việt); *Tử vi đẩu số tân biên*; *Tử vi tổng hợp*; *Tam Mệnh Thông Hội*; *Uyên Hải Tử Bình* | Cổ thư: nguyên văn dùng được. Sách / bản dịch hiện đại: **chỉ tóm ý + ghi nguồn, không đưa tệp hay đoạn dài vào repo (repo công khai)** |
| Wikisource tiếng Trung — 增刪卜易 (Tăng San Bốc Dịch, đời Thanh) | 4 chương nguyên văn trong `engine/fixtures/nguon/tang_san_boc_dich.json` (KT-TT5) | Cổ thư công cộng (trang ghi PD-old); bản gõ lại → `can_doi_chieu` |
| *Kinh Dịch* — Ngô Tất Tố dịch (1943; dịch giả mất 1954 → hết bản quyền ở VN) | KB `kinhdich_truyen_nghia.json`: dịch âm, dịch nghĩa, Truyện của Trình Di, Bản nghĩa của Chu Hy ghép theo chữ Hán (`scripts/ghep_ngo_tat_to.py`) | Tác phẩm thuộc công chúng; bản điện tử lấy từ PDF chủ dự án gửi, còn lỗi gõ; lời bàn của Tiên Nho không lấy |
| *Tử vi đẩu số tân biên* — Vân Đằng Thái Thứ Lang (1956) | Nghĩa 53 sao nhỏ `tuvi_kb.sao_nho` | **Chỉ tóm ý, viết lại** — không chép câu, không đưa tệp vào repo |
| tianzhi-classics: Tử Vi Đẩu Số Toàn Thư + Cùng Thông Bảo Giám | Kho nguồn `fixtures/nguon/tu_vi_dau_so_toan_thu.json`, `cung_thong_bao_giam.json`; bảng điều hậu `battu_dieu_hau.json` | Chỉ lấy cổ văn + danh sách can; không lấy lời dịch / ghi chú hiện đại của bộ dữ liệu |
| ziwei-doushu (Renhuai123) | Đọc mã làm đặc tả để đối chiếu lá số (`docs/DOI-CHIEU-ZIWEI-DOUSHU.md`); KHÔNG chạy mã | MIT (mã) — bộ dữ liệu CC BY 4.0 không dùng; "cổ thư" trong repo là văn hiện đại → không dùng |
| Bài giảng Tử vi tam hợp hiện đại (CC BY-NC-SA) | Chỉ rút Ý / quy tắc, viết lại hoàn toàn (`kb/data/tuvi_y_bo_sung.json`, `docs/DE-XUAT-Y-TUVI-BO-SUNG.md`) | Không trích, không dịch sát, không nêu tên người giảng công khai; chủ dự án duyệt 2026-11-04 |
| hanhchinhvn 1.6.0 (madnh) + sub-vn 0.0.2 | Tên quận / huyện theo tỉnh, hợp hai bản 2019 và 2021 → `engine/app/calc/data/huyen_vn.json` (gợi ý nơi sinh, NS-VN) | MIT — chỉ đọc JSON một lần khi dựng dữ liệu, không thành dependency |

**Không dùng**: mã/dữ liệu GPL, AGPL (horosa, mingyu-core, gr8monk3ys/numerology, iching-shifa) hoặc không giấy phép
(tuvi-neo, Ultimate-SoulCodex, tuongotpho/tuvi, kabalavn/La-So-Tu-Vi). Xem bảng quyết định trong `CLAUDE.md`.

Danh sách nhà cung cấp xử lý dữ liệu (trả lời khi người dùng yêu cầu theo Chính sách quyền riêng tư): Vercel (web,
Singapore) · Render (engine, Singapore) · Supabase (DB + đăng nhập, Singapore) · OpenRouter (diễn đạt AI, Hoa Kỳ) ·
PostHog (đo lường ẩn danh) · Google Tag Manager/Analytics · Sentry (báo lỗi).

**Tranh 78 lá Tarot (TR-5, 2026-11-10)** — `web/public/tarot/rws/*.webp`: tranh bộ Rider–Waite in năm 1909 (Pamela Colman
Smith vẽ, A. E. Waite chỉ đạo; phạm vi công cộng: VN đời tác giả + 50 năm, Mỹ in trước 1929). Bản quét lấy từ archive.org
mục `rider-waite-small-jpeg` (Public Domain Mark 1.0), thu về 360 px, webp. **Không** dùng bản tô màu lại năm 1971 của
U.S. Games Systems (còn bản quyền) hay bộ "Universal / Radiant Waite". Nếu có khiếu nại: đổi sang nét đen trắng trong sách
*The Pictorial Key to the Tarot* (1910, Project Gutenberg #43548) — chỉ cần thay tệp ảnh, mã không đổi.

**Mô hình Từ trường Thế giới WMM2025 (LECH-TU, 2026-12-05)** — `engine/app/calc/data/wmm_2025.cof`: tệp hệ số WMM.COF của
NOAA NCEI + BGS (công trình của chính phủ Mỹ — phạm vi công cộng), hiệu lực 2025.0–2030.0. Thuật toán tự cài trong
`calc/tu_truong.py` theo báo cáo kỹ thuật WMM. Oracle: số mẫu trong tài liệu gói pygeomag 1.1.0 (MIT) — chỉ đọc số, không
chạy, không cài. Năm 2030 cần thay tệp WMM2030 + chạy lại `tests/test_tu_truong.py` (mốc Seattle đổi theo tài liệu mới).

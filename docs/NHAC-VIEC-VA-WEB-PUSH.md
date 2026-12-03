# Nhắc việc opt-in và Web Push — nghiên cứu + lộ trình (KC-4, 2026-10-21)

Chủ dự án duyệt: "Ứng kỳ → nhắc việc opt-in … nghiên cứu có thể bắn notification web app để nhắc users".

## 1. Đã làm (GĐ0 — không cần máy chủ, không dependency)

| Việc | Ở đâu | Dữ liệu |
|---|---|---|
| Nút **"Nhắc tôi hôm đó"** ở ứng kỳ Lục Hào (Kinh Dịch) và tháng thuận sửa nhà (Phong thuỷ → `tu_ngay` tháng tiết) | `components/khung/NhacToi.tsx` | chỉ `ngay + mã + nhãn do engine/web soạn + đường dẫn trong site`; không câu hỏi, không lá số |
| Lưu **trên máy** (`localStorage` `hbt.nhac.v1`, ≤ 50 mốc) | `lib/nhac-viec.ts` | |
| Hiện ở **Hôm nay**: hôm nay / hôm qua / 7 ngày tới, xoá được | `components/khung/NhacHomNay.tsx` | |
| **"Vào lịch"**: tải tệp `.ics` một sự kiện cả ngày, báo 9:00 sáng → điện thoại/máy tính tự nhắc bằng ứng dụng Lịch (không cần Web Push, không cần tài khoản) | `icsCho()` | |
| Tài khoản (tuỳ chọn, người dùng bấm "cả trên tài khoản"): bảng `nhac_viec` **migration 0018** (RLS chủ sở hữu, ≤ 50, dọn sau 400 ngày) | `lib/tai-khoan-nhac.ts` | |

Đo: `chart_interacted{kind=nhac_viec}`; sau 2 tuần nhìn tỉ lệ người bấm nhắc quay lại Hôm nay đúng ngày (D-mốc).

## 2. Web Push — có làm được không, làm thế nào

**Cơ chế**: trình duyệt cấp một *subscription* (endpoint + khoá) khi người dùng bấm "Cho phép thông báo" → máy chủ lưu
subscription → khi tới ngày, máy chủ gửi gói đã mã hoá tới endpoint (Google/Apple/Mozilla relay) → **service worker** của
site nhận và hiện thông báo, kể cả khi tab đã đóng.

| Nền tảng | Hỗ trợ | Ghi chú |
|---|---|---|
| Android Chrome/Edge/Samsung, máy tính Chrome/Edge/Firefox | ✅ | Hoạt động ngay trên web, không cần cài |
| iOS/iPadOS Safari 16.4+ | ⚠️ chỉ khi người dùng **"Thêm vào màn hình chính"** (PWA) rồi bấm cho phép trong app đó | Trang đã có `manifest.ts`; cần thêm service worker + hướng dẫn 2 bước cho người dùng iPhone |
| macOS Safari 16+ | ✅ | |

**Cần làm (GĐ1, ~3–4 ngày)**:
1. **Service worker** `public/sw.js` (nhận `push`, hiện `showNotification`, bấm → mở `duong`). CSP hiện dùng nonce + `strict-dynamic`
   → đăng ký SW bằng script có nonce; thêm `worker-src 'self'` vào `lib/csp.ts`, kiểm bằng `e2e/csp.spec.ts`.
2. **Khoá VAPID** (cặp khoá ES256, tạo một lần) — env `VAPID_PUBLIC_KEY` (public, đưa xuống trình duyệt), `VAPID_PRIVATE_KEY`,
   `VAPID_SUBJECT=mailto:contact@hieuban.com`. Không hardcode.
3. **Bảng `push_dang_ky`** (migration 0019, chờ duyệt): `user_id` (bắt buộc đăng nhập — để xoá được, không lưu ẩn danh),
   `endpoint`, `p256dh`, `auth`, `tao_luc`, `lan_cuoi_gui`; RLS chủ sở hữu; xoá khi 410 Gone. Không lưu nội dung nhắc trong
   bảng này (nội dung lấy từ `nhac_viec` lúc gửi).
4. **Gửi**: cron ngày (`/api/cron/nhac-day`, service role) — mỗi sáng 8:00 giờ VN gom `nhac_viec` có `ngay = hôm nay`
   của người có `push_dang_ky` → gửi `{title: nhãn, body: "Mốc bạn đã đánh dấu — nhịp gợi ý", url: duong}`. Giới hạn 1 thông báo/ngày/người.
5. **Mã hoá gói**: RFC 8291 (aes128gcm) + JWT VAPID (RFC 8292). Hai lựa chọn:
   - **Dependency `web-push` (MIT, ~0 dep ngoài)** — chuẩn, ít lỗi. **Cần anh duyệt dependency** (CLAUDE.md).
   - Tự viết bằng `node:crypto` (ECDH P-256 + HKDF + AES-128-GCM + ES256) — không thêm gói, ~200 dòng, phải có test vector.
     Em khuyên dùng `web-push` để giảm rủi ro mã hoá sai.
6. **Giao diện**: nút "Bật nhắc trên điện thoại" ở Hôm nay (chỉ khi đã đăng nhập), hướng dẫn riêng cho iPhone; trang Tài khoản
   có "Tắt nhắc" (xoá subscription). Không tự hỏi quyền khi vừa mở trang — chỉ khi người dùng bấm.

**Không làm**: gửi quảng cáo/khuyến mãi qua push; push ẩn danh không gắn tài khoản (không xoá được); hơn 1 thông báo/ngày.

**Thay thế rẻ hơn nếu chưa muốn Web Push**: email nhắc (SMTP/Resend, cũng cần dependency hoặc REST), hoặc chỉ `.ics` như hiện tại.

## 2b. GĐ1 — đã làm (chủ dự án duyệt 2026-10-21)

| Việc | Ở đâu |
|---|---|
| Mã hoá RFC 8291 (aes128gcm) + JWT VAPID ES256 bằng `node:crypto` — **không thêm dependency**: gói `web-push` thực tế là **MPL-2.0** (không phải MIT) và kéo 5 gói con. Khớp từng byte test vector RFC 8291 phụ lục A; đã đối chiếu `web-push` 3.6.7 / `http_ece` làm oracle ngoài repo | `web/lib/web-push.ts`, test `web/e2e/web-push.spec.ts` |
| Service worker chỉ cho push (không chặn fetch, không cache); chỉ đăng ký khi người dùng bấm "Bật nhắc" | `web/public/sw.js`, `web/lib/web-push-trinh-duyet.ts` |
| Bảng `push_dang_ky` **migration 0019**: bắt buộc đăng nhập, RLS chủ sở hữu (xem/xoá), ghi qua `dang_ky_push()`; endpoint chỉ nhận máy chủ push của Google/Mozilla/Apple/Microsoft (CHECK trong DB + kiểm lại khi gửi); ≤ 5 thiết bị/người; 404/410 hoặc lỗi 5 lần liền → xoá | `supabase/migrations/0019_push_dang_ky.sql`, test `supabase/kiem_thu/thu_push_0019.sql` |
| Cron 8:03 sáng giờ VN `/api/cron/hang-ngay` (Bearer `CRON_SECRET`; **Vercel Hobby chỉ cho 2 cron** nên gộp gửi nhắc + dọn dữ liệu hết hạn vào một route; chạy tay từng việc: `/api/cron/nhac-day`, `/api/cron/don-du-lieu-hoc`): `push_hang_doi(ngày)` → gửi → `push_ket_qua()`; ≤ 1 thông báo/người/ngày (chạy lại không trùng); nội dung = nhãn mốc + đường dẫn trong site | `web/lib/cron.ts`, `web/app/api/cron/hang-ngay/route.ts`, `web/vercel.json` |
| Khoá công khai `GET /api/push/khoa` (chưa đặt env → 404, nút tự ẩn) | `web/app/api/push/khoa/route.ts` |
| Nút "Bật nhắc trên điện thoại" dưới "Mốc bạn đã đánh dấu" (Hôm nay) và trong Tài khoản; chưa đăng nhập → mời đăng nhập; iPhone chưa cài → hướng dẫn 2 bước; bị chặn → chỉ cách mở lại. Bật = chép mốc sắp tới lên tài khoản; sau đó "Nhắc tôi" tự lưu lên tài khoản. Đăng xuất / xoá tài khoản → huỷ đăng ký thiết bị | `web/components/khung/BatNhacPush.tsx` |
| Sửa kèm: mã nhắc có dấu ("kd.ungky.tý") bị từ chối → bỏ dấu (`maKhongDau`) | `web/lib/nhac-viec.ts` |

Đo: `chart_interacted{kind=push_bat|push_tat|push_mo}` (`push_mo` = mở trang từ thông báo, link mang `?tu=push`).
Env: `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT` (tạo bằng `node web/scripts/tao-khoa-vapid.mjs`).

## 2c. GĐ2 — đã làm (2026-10-22): sáng nay · mốc lịch · hỏi lại hôm qua · mời cài app

Chi tiết + kế hoạch tiếp: `docs/DE-XUAT-WEB-PUSH-VA-DOANH-THU.md` mục 4. Migration **0020** `push_tuy_chon` (tuỳ chọn nhận,
RLS chủ sở hữu, không tích sẵn) + `push_hang_doi_v2` (thêm NGÀY-THÁNG sinh 'dd-mm' chỉ khi người đó bật sáng nay / tháng cá
nhân); chưa chạy 0020 → cron tự lùi về hàng đợi 0019 (chỉ mốc tự đánh dấu). Engine `/v1/push/sang-nay` (một lời gọi mỗi lượt
cron). Ý định hôm qua KHÔNG lên máy chủ: IndexedDB `hbt/kv/y_dinh`, trả lời = phiếu kiểm chứng `ds.hn.*` (0017).

## 2d. PUSH-2 — app cài kẹt bản cũ + thông báo "giàu" (2026-12-03)

**Vì sao app cài vẫn bản cũ.** sw.js không cache trang, nhưng app trên điện thoại / máy tính *mở lại từ bộ nhớ* (iOS, Android,
Chrome app trên Mac đều "tiếp tục" trang cũ, không tải lại); bấm link nội bộ vẫn chạy mã JS cũ → giao diện cũ hàng tuần (ảnh chủ
dự án gửi còn menu "Khám phá", "Hỏi đáp cùng AI" — trước HH-1). Trình duyệt cũng chỉ kiểm sw.js mới tối đa 24 giờ / lần.
Sửa: mã bản build `NEXT_PUBLIC_BAN_BUILD` + `GET /api/phien-ban`; `components/khung/CapNhatApp.tsx` kiểm khi trang hiện lại,
khi khôi phục bfcache và 30 phút / lần → app vừa mở lại sau ≥ 10 phút ở nền (không đang gõ) **tự tải lại**; còn lại dải
"Đã có bản mới · Cập nhật" và lần bấm link tiếp theo là tải trang thật. `/sw.js` gửi `no-cache`, đăng ký `updateViaCache: "none"`,
mỗi lần mở trang gọi `registration.update()`.

**Vì sao "không hoạt động".** (1) Chưa tích mục nào thì máy chủ chỉ gửi vào ngày có mốc tự đánh dấu — nay có nhắc rõ. (2) Không
có cách thử ngay — nay bật xong tự gửi một thông báo thử; khung "Kiểm tra" có **Xem thử trên máy** (không qua máy chủ: thấy = máy
cho phép) và **Gửi thử từ máy chủ** (`POST /api/push/thu`, 3 lần / 10 phút, kết quả từng thiết bị: nhóm máy chủ + mã HTTP, thiết bị
đã huỷ tự xoá). (3) `VAPID_SUBJECT` thiếu `mailto:` → Apple 403 cho mọi iPhone / Safari — nay tự thêm tiền tố. (4) Cron ghi
`ma_loi` theo nhóm máy chủ để nhìn log là biết. (5) Hướng dẫn bật thông báo theo hệ điều hành (Mac: Cài đặt hệ thống → Thông báo →
Chrome; Windows: Hỗ trợ tập trung; Android: tối ưu pin; iPhone: mở từ màn hình chính).

**Thông báo giàu.** Ảnh banner 2:1 `/og/thong-bao?loai=&d=&so=` (8 loại: ngày, tháng, tuần, giao tiết, Lập xuân, hai lá số, mốc,
thử — chữ trong ảnh chỉ từ danh mục cố định + con số + ngày); `badge` đơn sắc `/bieu-tuong/badge` (thanh trạng thái Android);
rung, `renotify`, tiếng mặc định của máy; nút "Xem ngay"; chấm số trên biểu tượng app (Badging API, xoá khi mở app); trang đang
mở nhận `push_toi` → thẻ trượt có ảnh + **chuông hai nốt tự tổng hợp** (tắt được, nhớ trên máy). Web Push **không cho chọn tiếng
riêng** cho thông báo hệ thống. Máy nào hiện gì: Android + Windows có ảnh lớn; macOS + iPhone chỉ biểu tượng + chữ.
Mockup: artifact "Thông báo Hiểu Bản Thân".

**Ý tưởng tiếp (chờ duyệt — cần migration hoặc quyết định).**
1. *Giờ nhận theo người dùng* (6h / 7h / 8h / 12h / 20h, theo múi giờ nơi ở — người Việt ở nước ngoài đang nhận 8h giờ VN):
   cột `push_tuy_chon.gio` + cron mỗi giờ (Vercel Hobby chỉ 2 cron/ngày → cần Pro hoặc gom theo giờ).
2. *Hỏi lại sau 30 ngày qua thông báo* (Q7 `kiem_chung_sau`: hộp "Đúng" của Tử vi, quẻ, Tarot, giao thoa) — hiện chỉ hỏi khi người
   dùng tự mở Hôm nay; gửi đúng ngày đáo hạn sẽ tăng phiếu kiểm chứng cho vòng HỌC.
3. *Ngày lớn của việc bạn định làm* (KH-1 "Việc bạn định làm: tháng nào hợp"): đầu tháng hợp việc → một thông báo "Tháng này hợp
   việc X — ngày đẹp đầu tiên …" (một bộ tính với Xem ngày tốt, chỉ mã việc lưu tài khoản).
4. *Giờ thuận Kỳ Môn* cho việc đã đánh dấu: sáng ngày hẹn, thông báo kèm khung giờ + hướng hợp mệnh (đã có `/v1/ky-mon/ngay`).
5. *Banner cá nhân hơn*: ảnh tuần tô đúng ngày thuận nhất (cần engine trả chỉ số ngày có cấu trúc trong `push_tuan`), ảnh lá
   Tarot của ngày khi đã có muối `LA_NGAY_MUOI`.

## 2e. PUSH-3 — ý 2 + ý 4 đã làm (2026-12-03, chủ dự án duyệt)
- **Ý2 hỏi lại sau 30 ngày qua thông báo** — không migration. Trang chép các hộp đã bấm "Đúng" mà chưa trả lời (mã + nhãn
  đã có trên máy + ngày bấm, ≤ 8 hộp) từ localStorage `hbt.kc_sau.v1` sang IndexedDB `hbt/kv/kc_sau` (`lib/nhac-sau.ts`,
  gọi mỗi lần hàng chờ đổi và mỗi lần mở khối hỏi lại). Sáng có thông báo trỏ Hôm nay mà không có câu hỏi lại hôm qua → `sw.js`
  nối MỘT câu "N ngày trước bạn thấy đúng: “…”. Giờ thế nào? Chạm để trả lời." (quẻ / lá bài / giao thoa có lời riêng; quẻ và
  lá bài bỏ phần chủ đề — thông báo hiện trên màn hình khoá), mở `/hom-nay?kc=<mã>#hoi-sau-30` → khối hỏi lại hỏi đúng hộp ấy.
  Hai câu ba mức cần mở trang (thông báo chỉ có 2 nút). Mỗi hộp chỉ nhắc qua thông báo MỘT lần; khối trên trang vẫn hỏi tới
  khi trả lời / bỏ qua. **Giới hạn**: chỉ đi kèm ngày có thông báo (người đã tích "Sáng nay" thì gần như mỗi ngày); muốn gửi
  đúng ngày đáo hạn cho người không tích gì → cần migration lưu ngày đáo hạn lên máy chủ (chưa làm).
- **Ý4 giờ thuận Kỳ Môn** cho ngày có mốc tự đánh dấu: cron gọi engine `POST /v1/push/ky-mon` MỘT lần (chỉ ngày — bàn Kỳ
  Môn là của thời điểm), `ky_mon.gio_thuan_ngan` rút ≤ 2 khung giờ ban ngày (05–23h) có hướng thuận từ đúng `doc_ngay`
  (giờ có thế nổi bật trước), nối dòng "Giờ thuận hôm nay (Kỳ Môn): Thìn 7–9h về phía Đông; …". Hướng hợp mệnh RIÊNG không
  làm được ở cron (chỉ có ngày-tháng sinh) — trang `/ky-mon` vẫn đánh dấu theo hồ sơ trên máy.

## 3. Thứ tự đề xuất
GĐ0 (xong) → đo 2–4 tuần → nếu ≥ 10% người có hồ sơ bấm "Nhắc tôi" → GĐ1 Web Push (anh duyệt `web-push` + migration 0019 + VAPID env).

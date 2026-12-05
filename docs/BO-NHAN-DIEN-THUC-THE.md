# Bộ nhận diện thực thể — Hiểu Bản Thân (Hieuban)

> ENT-1, 2026-12-05. Mục tiêu: Google và các AI (ChatGPT, Perplexity, Copilot…) coi "Hiểu Bản Thân / Hieuban" là **một
> thương hiệu** (thực thể), không phải cụm từ thông thường "hiểu bản thân" (= know yourself), và nối được thương hiệu với
> người sáng lập Đức Luân và với các chủ đề thần số học, Tử vi, Bát tự…
>
> Nguyên tắc: **một cách gọi, một câu định nghĩa, giống hệt nhau ở mọi nơi.** Lệch nhau còn hại hơn không có.

## 0. Đang ở đâu

| Bậc | Trạng thái 2026-12-05 |
|---|---|
| 1. Khai báo (schema, `@id`, `sameAs`) | Xong — Organization, WebSite, Person có `@id` nối nhau; `/gioi-thieu` là AboutPage có `mainEntity` = tổ chức; `/tac-gia/duc-luan` là ProfilePage của Person |
| 2. Củng cố (nguồn độc lập) | Mới có kênh tự tạo (Facebook, TikTok, YouTube, X, Facebook + LinkedIn của Đức Luân) — **chưa có nguồn độc lập** |
| 3. Phân biệt | Đã có câu định nghĩa cố định (mục 1) — cần dán lên mọi kênh |
| 4–6 | Chưa |

**Phần code đã làm (ENT-1):**
- Hằng `DINH_NGHIA_THUONG_HIEU` (+ bản Anh) trong `web/lib/seo.ts` → Organization `disambiguatingDescription`, đầu trang
  `/gioi-thieu`, `llms.txt`. Organization có `mainEntityOfPage` = `/gioi-thieu`.
- `/gioi-thieu`: JSON-LD `AboutPage` → `mainEntity` = `#to-chuc`; mục mới **"Thông tin nhận diện & kênh chính thức"**
  (tên, tên gọi khác, người sáng lập, liên hệ, danh sách kênh chính thức có `rel="me"`, lời cảnh báo tài khoản mạo danh).
  Site xác nhận ngược các kênh → quan hệ hai chiều site ↔ kênh.
- Person Đức Luân: `sameAs` thêm LinkedIn, `alternateName` "Duc Luan", `mainEntityOfPage`.
- Env mới **`THUC_THE_SAME_AS`** (chỉ vào schema, không thành nút chân trang): dán link Wikidata, trang tra cứu đăng ký
  kinh doanh, Crunchbase… khi có. Không cần sửa code.
- `llms.txt` có câu định nghĩa + danh sách kênh chính thức.

## 1. Câu định nghĩa cố định (dán NGUYÊN VĂN)

**Tiếng Việt (đầy đủ):**
> Hiểu Bản Thân (Hieuban, hieuban.com) là nền tảng huyền học tiếng Việt do Đức Luân sáng lập: tính thần số học, lá số Tử
> vi, Bát tự, quẻ Kinh Dịch, phong thuỷ, nhân tướng, Tarot, Kỳ Môn và chiêm tinh, diễn giải có nguồn để tự soi — tham
> khảo văn hoá, không phải lời phán.

**Tiếng Việt (ngắn, cho ô bio giới hạn ký tự ~150):**
> Hiểu Bản Thân (Hieuban) — nền tảng huyền học tiếng Việt: thần số học, Tử vi, Bát tự, Kinh Dịch, phong thuỷ. hieuban.com

**Tiếng Anh:**
> Hieuban (hieuban.com, Vietnamese name: Hieu Ban Than) is a metaphysics platform founded by Duc Luan that calculates
> numerology, Zi Wei Dou Shu, BaZi, I Ching, feng shui, face reading, tarot, Qimen and astrology charts, with sourced
> interpretations for self-reflection — cultural reference, not prediction.

Đổi câu này thì đổi cả `DINH_NGHIA_THUONG_HIEU` trong code và bio mọi kênh cùng lúc.

**Cách viết tên:** luôn "Hiểu Bản Thân" (viết hoa ba chữ) kèm "Hieuban" hoặc "hieuban.com" ở lần nhắc đầu. Không dùng
"HieuBanThan", "Hiểu bản thân" (viết thường), "HBT". Bản tiếng Anh gọi "Hieuban".

## 2. Bio từng kênh (việc 3)

| Kênh | Tên hiển thị | Bio / giới thiệu | Link |
|---|---|---|---|
| Facebook Page | Hiểu Bản Thân (Hieuban) | câu đầy đủ | hieuban.com/gioi-thieu |
| TikTok | Hiểu Bản Thân · Hieuban | câu ngắn | hieuban.com |
| YouTube | Hiểu Bản Thân (Hieuban) | câu đầy đủ ở "Giới thiệu" + link "Trang web" | hieuban.com |
| X | Hiểu Bản Thân (Hieuban) | câu ngắn | hieuban.com |
| LinkedIn Company Page `linkedin.com/company/hieuban` (đã tạo) | Hiểu Bản Thân (Hieuban) | câu đầy đủ; ngành "Online Media / Internet Publishing" | hieuban.com |
| Zalo OA (nếu có) | Hiểu Bản Thân (Hieuban) | câu ngắn | hieuban.com |

LinkedIn Company Page `https://www.linkedin.com/company/hieuban/` đã nằm sẵn trong code (`MXH_MAC_DINH` ở
`web/lib/van-hanh.ts` → `sameAs` tổ chức + nút chân trang); env `MXH_LINKEDIN` chỉ để ghi đè. Hồ sơ cá nhân
`https://www.linkedin.com/in/luan-duc-7a0544454/` nằm ở Person Đức Luân (`web/lib/chuyen-gia.ts`) — **không** vào `MXH_LINKEDIN`.

Ảnh đại diện: dùng đúng một logo (`docs/brand/Hieuban-Brand-Kit.zip`, avatar 512) ở mọi kênh.

## 3. Trang "nhà" của thực thể (việc 4) — đã làm

- Tổ chức: **https://hieuban.com/gioi-thieu** — mọi bài báo, danh bạ, hồ sơ nên link về đây (hoặc trang chủ).
- Người sáng lập: **https://hieuban.com/tac-gia/duc-luan**.

## 4. Nguồn độc lập (việc 5) — anh làm, theo thứ tự hiệu quả

Nguồn độc lập = nơi **không phải anh tự đăng**. Kênh mạng xã hội của mình không tính.

1. **Đăng ký kinh doanh thật** (cổng đăng ký doanh nghiệp + các trang tra mã số thuế tự có bản ghi) — nguồn mạnh nhất ở
   Việt Nam. Có rồi thì đặt `THONG_TIN_CHU_SO_HUU`, `THONG_TIN_MA_SO`, `THONG_TIN_DIA_CHI` và thêm link trang tra cứu vào
   `THUC_THE_SAME_AS`. **Lưu ý:** site đang ghi "Hieu Ban Co Ltd"; nếu chưa có công ty đăng ký thì đây là dữ
   kiện Google không đối chiếu được — chốt pháp nhân rồi dùng ĐÚNG tên đăng ký ở mọi nơi.
2. **Google Business Profile** tên "Hiểu Bản Thân (hieuban.com)" → env `MXH_GOOGLE`. Thêm **Bing Places** (Copilot và
   ChatGPT tìm kiếm dựa vào Bing).
3. **Báo chí / trang chuyên ngành** — 2–3 bài là đủ để mở được Wikidata. Góc dễ được đăng (có số liệu thật từ engine):
   - "Bảng tuổi xông đất / sao hạn Tết 2027" (mùa Tết, báo đời sống hay đăng).
   - "Cùng một ngày sinh, hai cách cộng ra hai con số đường đời: 13,8 % người sinh 1940–2010 bị lệch" (số thật KW-6T).
   - Câu chuyện người sáng lập: nền tảng huyền học không bán vật phẩm, không phán hung, ghi nguồn cổ thư.
   Bài nhắc tên "Hiểu Bản Thân (hieuban.com)" kể cả không có link vẫn có tác dụng.
4. **Phỏng vấn / podcast / livestream** có tên Đức Luân + Hiểu Bản Thân (củng cố cả hai thực thể cùng lúc).
5. Danh bạ: Trang Vàng Việt Nam, Crunchbase (bản Anh), Product Hunt khi ra mắt `/en`.

Mỗi nơi: tên + câu định nghĩa + link giống mục 1. Ghi lại danh sách nơi đã đăng ở cuối tệp này.

## 5. Wikidata (việc 6) — CHƯA tạo, chuẩn bị sẵn

Wikidata xoá mục không có nguồn đáng tin (quy tắc nổi bật WD:N). **Chỉ tạo khi đã có ít nhất 1–2 nguồn độc lập ở mục 4
(bài báo hoặc bản ghi đăng ký kinh doanh).** Tạo sớm bị xoá còn để lại dấu xấu.

Nháp khai báo (kiểm lại mã thuộc tính khi tạo):

| Thuộc tính | Giá trị |
|---|---|
| Nhãn vi / en | Hiểu Bản Thân / Hieuban |
| Tên khác (alias) | Hieuban, hieuban.com, Hieu Ban Than |
| Mô tả vi | nền tảng huyền học tiếng Việt |
| Mô tả en | Vietnamese metaphysics platform |
| P31 là một | website (Q35127) |
| P856 trang chính thức | https://hieuban.com |
| P17 quốc gia | Việt Nam (Q881) |
| P407 ngôn ngữ | tiếng Việt (Q9199), tiếng Anh |
| P571 thành lập | 2026 (ngày ra mắt công khai 08/10/2026) |
| P921 chủ đề chính | thần số học (Q140732), Tử vi Đẩu Số (Q1056680), Bát tự (Q843288), Kinh Dịch (Q181937), phong thuỷ (Q170537) |
| P2013 Facebook | hieubancom |
| P7085 TikTok | hieuban.com |
| P2397 YouTube channel | UCwyhRov1_kH18zf3-6gF7pg |
| P2002 X | hieubancom |
| Nguồn (reference) | link bài báo / bản ghi đăng ký ở mục 4 |

Không tạo mục Wikidata cho Đức Luân trước khi có bài phỏng vấn / báo nói về anh. Tạo xong mục thương hiệu: dán link
`https://www.wikidata.org/wiki/Q…` vào env `THUC_THE_SAME_AS` → Redeploy web.

## 6. Thực thể người sáng lập Đức Luân (việc 7)

Đã có: Person `@id` = `/tac-gia/duc-luan#nguoi`, ảnh, `worksFor` + Organization `founder` trỏ cùng `@id`, `sameAs`
Facebook + LinkedIn, tên khác "Duc Luan".

Anh làm trên LinkedIn để hai chiều khớp nhau:
- Tiêu đề: "Người sáng lập Hiểu Bản Thân (Hieuban) · nghiên cứu thần số học, Tử vi, Bát tự".
- Kinh nghiệm: "Founder — Hiểu Bản Thân (Hieuban)", gắn với LinkedIn Company Page (mục 2).
- Mục "Liên hệ / Website": https://hieuban.com/tac-gia/duc-luan.
- Facebook cá nhân: phần Giới thiệu ghi cùng dòng tiêu đề + link hồ sơ trên.
- Kênh mới của anh (YouTube riêng, podcast…): đặt env `CHUYEN_GIA_SAME_AS_DUC_LUAN` (link https, cách nhau dấu phẩy).

Chỉ ghi điều anh đã công bố (EEAT-1): không thêm học vị, thầy, giải thưởng chưa có.

## 7. Theo dõi

- Search Console → Hiệu suất → lọc truy vấn chứa "hieuban" / "hiểu bản thân": số hiển thị truy vấn thương hiệu tăng là
  dấu hiệu bậc 3 đang lên.
- Tìm "Hiểu Bản Thân hieuban" mỗi tháng: có khung bên phải (Knowledge Panel) = đã lên bậc 4–5. Có panel thì bấm "Xác nhận
  quyền sở hữu" (claim) bằng tài khoản Google gắn Search Console.

## 8. Nơi đã đăng (anh ghi tiếp)

- …

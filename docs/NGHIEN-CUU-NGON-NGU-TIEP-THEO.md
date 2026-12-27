# Ngôn ngữ tiếp theo sau Việt / Anh: thị trường, kiến trúc, có nên dùng Rust (26/12/2026)

> Chủ dự án đã trả lời một phần ngày 26/12/2026 (mục 8). Phần nền bước A đã làm lượt đầu (mục 9). Khâu vòng tăng trưởng: THU HÚT (thị trường mới) → NẠP. Đo bằng hiển thị / nhấp Search
> Console theo ngôn ngữ, `reading_completed` theo `ngon_ngu`, `payment_succeeded` theo nước. Kế thừa `KE-HOACH-QUOC-TE.md`
> (QTE-1) và `DANH-GIA-KIEN-TRUC-DA-NGON-NGU.md` (QTE-2).

## 1. Kết luận

1. **Ngôn ngữ tiếp theo nên là tiếng Hoa phồn thể (Đài Loan + Hồng Kông).** Độ tin vừa phải, khoảng 60 %. Đây **không** phải thị trường đông nhất. Em
   chọn vì khớp sản phẩm nhất, kho của mình tái dùng được nhiều nhất, Google chiếm 81–90 % tìm kiếm, và trang nội địa đã bán đúng kiểu báo cáo mình bán, giá bằng hoặc cao hơn mình.
2. **Thứ hai: tiếng Hàn hoặc tiếng Bồ Đào Nha (Brazil).** Hàn có bằng chứng trả tiền mạnh nhất nhưng tăng trưởng đến từ mạng xã hội. Brazil đông và tìm "mapa astral" nhiều nhưng giá quảng cáo rất thấp. Cần số từ khoá để chọn.
3. **Chưa nên mở ngay.** Ba cửa phải qua trước: có cổng thu tiền quốc tế nhận ngành này; bản Anh có số liệu; Google chịu giữ thêm trang. Trong lúc chờ, làm phần nền kỹ thuật vì bản Anh cũng cần.
4. **Kiến trúc: giữ hướng "dữ kiện tất định, lời theo ngôn ngữ", nhưng phải bỏ kiểu "Việt / không phải Việt".** Hiện 455 dòng engine và khoảng 1.000 chỗ ở web chỉ biết hai ngôn ngữ.
5. **Rust: không viết lại engine, không áp vào DB.** Phép tính lá số Bát tự mất 0,1–4 ms trong khi cả bài luận mất 95 ms; đổi phần tính sang Rust gần như không ai thấy khác. Có một trường hợp đáng dùng Rust: khi làm app tính lá số ngay trên máy người dùng (mục 6).

## 2. Độ tin của số liệu

- Mạng của phiên này chặn trang nghiên cứu. **Mọi số thị trường lấy từ trích đoạn kết quả tìm kiếm, chưa mở được trang gốc.** Trước khi dùng để công bố hay chi tiền, mở lại link.
- Bốn thước đo khác nhau, **không so chéo**: tin · từng dùng · dùng trong 12 tháng · từng trả tiền.
- Không dùng số của các hãng bán báo cáo thị trường ("huyền học toàn cầu X tỉ USD"): không nêu phương pháp.
- **Chỗ trống lớn nhất: lượng tìm từ khoá** ở Đài Loan, Hàn, Nhật và tỉ lệ từng trả tiền ở mọi nước trừ Hàn, Ý. Em tìm mà không ra số công khai.

## 3. Thị trường

### 3.1 Bao nhiêu người dùng huyền học (cùng một câu hỏi, Pew 2023–2024)

Câu hỏi: có "tìm tới thầy bói, tử vi – chiêm tinh hoặc cách khác để biết tương lai" không. Cột cuối = người dùng mạng × tỉ lệ, **chỉ để thấy cỡ**: lấy
tỉ lệ người lớn nhân với mọi người dùng mạng nên cao hơn thật.

| Nước | Có dùng | Người dùng mạng (triệu) | Cỡ (triệu) |
|---|---|---|---|
| Ấn Độ | 45 % | 1.030 | ~460 |
| Thái Lan | 29 % | 67,8 | ~20 |
| Philippines | 22 % | 98 | ~22 |
| **Hàn Quốc** | 20 % (câu hỏi khác: **38 %** đi xem trong 12 tháng) | 50,6 | ~10–19 |
| Nhật Bản | 19 % | 107 | ~20 |
| Singapore | 19 % | 5,8 | ~1 |
| Argentina · Mexico · Colombia · Tây Ban Nha | 14 · 12 · 11 · 11 % | 41,6 · 110 · 41,7 · ~46 | ~29 cộng lại |
| Pháp | 13 % | ~63 | ~8 |
| Brazil | 10 % | 185 | ~18 |
| Malaysia | 10 % | 35,4 | ~3,5 |
| Mỹ | 9 % (Pew hỏi riêng chiêm tinh / tarot / thầy bói: **30 %** mỗi năm) | – | – |
| Đức · Thổ Nhĩ Kỳ · Indonesia | 7 % | ~79 · – · 230 | ~5,5 · – · ~16 |
| **Đài Loan** | Pew không hỏi câu này. ~30 % từng xem (nhiều đợt 1984–2019); 12 tháng: 19 % tuổi 18–34, 6 % người lớn hơn | 22,3 | ~2 (12 tháng, em ước) đến ~7 (từng xem) |
| Hồng Kông | không tìm được số dùng được | 7,2 | – |

Mỹ ra 9 % với câu "biết tương lai" nhưng 30 % khi hỏi thẳng chiêm tinh / tarot. Vậy câu này **đếm thiếu nhóm "khám phá bản thân"** ở mọi nước; dùng để xếp hạng, không dùng để tính doanh thu.

Nguồn: [Pew 05/2025](https://www.pewresearch.org/religion/2025/05/06/spells-curses-and-ways-to-see-the-future/), [Pew so sánh Mỹ 06/2025](https://www.pewresearch.org/religion/2025/06/25/spirituality-and-religion-us-comparison-to-other-countries/),
[Visual Capitalist dẫn Pew (Mỹ Latin)](https://www.visualcapitalist.com/cp/countries-where-horoscopes-fortune-telling-most-popular/), [Pew Đông Á 2024](https://www.pewresearch.org/religion/2024/06/17/practices/), [Pew Mỹ](https://www.pewresearch.org/religion/2025/05/21/3-in-10-americans-consult-astrology-tarot-cards-or-fortune-tellers/),
[Đài Loan, nguồn thứ cấp](https://vocus.cc/article/620534fdfd897800013bc08d), [DataReportal 2026](https://datareportal.com/reports/digital-2026-taiwan).

### 3.2 Có sẵn sàng trả tiền không

| Nước | Bằng chứng | Đọc thế nào |
|---|---|---|
| **Hàn** | Gallup Korea 3/2026: 40 % tin; ~40 % từng trả tiền ([Gallup](https://www.gallup.co.kr/gallupdb/reportContent.asp?seqNo=1639), [MT](https://www.mt.co.kr/society/2026/05/01/2026050108361664957)). HORI AI: 3 tỉ won, 350 nghìn người dùng trong 10 tháng ([công ty công bố](https://platum.kr/archives/301497)). 사주아이 bán **990 won / báo cáo** (~0,7 USD) | Cầu mạnh, đúng kiểu bán báo cáo; nhưng giá sàn thấp hơn mình 5–6 lần |
| **Đài Loan** | Bộ Tài chính: doanh số ngành đăng ký ~290 triệu TWD năm 2024, tăng khoảng bốn lần trong 5 năm ([UDN](https://udn.com/news/story/7241/9225714)). Báo cáo web: [299 TWD](https://starkami.com/) (~9 USD), [990+ TWD hoặc 290 / tháng](https://life-asking.com/) | Thị trường đăng ký nhỏ (~9 triệu USD, chưa tính cá thể và app); **giá chịu được cao hơn mình** |
| **Nhật** | Dịch vụ xem bói của doanh nghiệp 99,7 tỉ yên năm 2023 ([Yano](https://www.yano.co.jp/press-release/show/press_id/3662)) | Lớn nhất có số tin được; doanh thu công ty niêm yết đang đi ngang hoặc giảm ([Media Kobo](https://www.nikkei.com/article/DGXZRST0571521Q5A011C2000000/)) |
| **Ấn Độ** | Astrotalk 1.823 crore rupee năm tài chính 2026, +55 % ([Entrackr](https://entrackr.com/fintrackr/astrotalks-profit-jumps-10x-to-rs-222-cr-in-fy26-overseas-biz-grows-26x-12761666)) | Tiền trả cho **gọi thầy trực tiếp**, không phải báo cáo viết |
| **Brazil** | Astrolink bán bản đồ tình yêu 69,90 real, gói 6 tháng 71,90 real ([App Store](https://apps.apple.com/br/app/astrolink-mapa-astral/id1598327566)) | Quen mua lẻ + gói năm; giá quảng cáo "mapa astral" chỉ ~0,02 USD / nhấp ([Semrush](https://www.semrush.com/website/astrolink.com.br/overview/)) → mỗi lượt vào ít tiền |
| **Thái** | 47 % Gen Z chi ≤ 500 baht / năm ([Krungsri](https://www.krungsri.com/th/research/research-intelligence/muteluh-2024)) | Dùng nhiều, chi ít |

Tỉ giá quy đổi là em làm tròn, chưa tra ngày hôm nay.

### 3.3 Mỗi nơi xem gì, mình có hợp không

| Thị trường | Người ta xem | Mình đã có | Mình thiếu | Hợp |
|---|---|---|---|---|
| Đài Loan, Hồng Kông | phong thuỷ, bát tự, tarot, tay – mặt, số sinh mệnh ([DailyView](https://dailyview.tw/daily/4440)), tử vi | gần như tất cả | tính danh học, Human Design, xin xăm | **Rất cao** |
| Hàn | saju (bát tự), gunghap (hợp đôi), tarot, gwansang (nhân tướng) | bốn thứ chính | Tojeong Bigyeol (sách bói đầu năm), đặt tên, thói quen lịch giờ Hàn | Cao |
| Nhật | chỉ tay 48 %, tarot 37 %, tứ trụ 21 % (505 người từng trả tiền) | cả ba | tính danh, Lục tinh chiêm thuật; tử vi không thấy trong bảng | Vừa |
| Brazil, Mỹ Latin | bản đồ sao, tarot, thần số; "horóscopo chino" ở Tây Ban Nha ngữ | cả ba (kho chiêm tinh, tarot, thần số vốn gốc phương Tây) | Human Design | Khá; cạnh tranh trực diện với trang lớn |
| Thái | bài, chỉ tay, chiêm tinh Thái | hai | hệ Thái (bảy số, Maha Thaksa) | Thấp |
| Ấn Độ | kundli, panchang (hệ Vệ Đà) | không | cả một engine khác | Rất thấp |

Một tín hiệu lạ đáng kiểm: trang bazi-calculator.com có 36 % khách máy tính đến từ Brazil ([Similarweb](https://www.similarweb.com/website/bazi-calculator.com/)). Chỉ là một trang nhỏ.

### 3.4 Loại vì luật

- **Trung Quốc đại lục**: chiến dịch 2026 nêu đích danh bói toán online ([Global Times](https://www.globaltimes.cn/page/202612/1376684.shtml)). Giữ quyết định không làm.
- **Thổ Nhĩ Kỳ**: bắt người sáng lập Faladdin, chặn 26 trang ([Turkish Minute](https://www.turkishminute.com/2025/07/16/turkey-detains-faladdin-founder-seizes-assets-over-ai-powered-fortune-telling-gains/)).
- **Nga**: thẻ không dùng được ngoài nước, Yandex chiếm phần lớn tìm kiếm. **Tiếng Ả Rập**: có nơi bắt người, không có số cầu.

### 3.5 Lọc qua ba điều anh hỏi: thích khám phá · dân đông · chịu trả

| | Thích | Đông | Chịu trả cho **báo cáo viết** | Hợp kho mình | Tới được bằng Google | Kết |
|---|---|---|---|---|---|---|
| **Phồn thể** | vừa | **thấp** (~30 triệu) | có, giá cao | **rất cao** | 81–90 % | **1** |
| **Hàn** | **cao** | vừa | **rõ nhất**, giá thấp | cao | ~55 %, Naver 36 % | **2** nếu chịu làm mạng xã hội |
| **Bồ (Brazil)** | vừa | **cao** | có, giá thấp | khá | 87 % | **2** nếu chỉ đi bằng SEO |
| Tây Ban Nha | vừa | **cao** | chưa có số | khá | 87–92 % | 4 |
| Nhật | vừa | cao | cao nhưng đi ngang | vừa | ~60 % | 5 |
| Thái | cao | vừa | thấp | thấp | ~99 % | để sau |
| Hindi | **rất cao** | **rất cao** | trả cho gọi thầy | không | – | sai sản phẩm |

**Nếu anh coi "dân đông" là tiêu chí số một** thì thứ tự đổi: Brazil trước, phồn thể sau. Đây là câu hỏi 1 ở mục 8.

**Vì sao phồn thể trước Hàn dù Hàn mạnh hơn.** Làm phồn thể xong, cột chữ Hán và bảng thuật ngữ đó dùng tiếp cho tiếng Hàn và Nhật. Làm Hàn trước thì không
được chiều ngược lại. Đối thủ Hàn HORI cũng đã vào Đài Loan tháng 5/2026, và đó là dấu hiệu thị trường có thật chứ không trống.

**Điều gì làm em đổi ý:** lượng tìm "사주 / 궁합" trên Google ở Hàn gấp nhiều lần "紫微斗數 / 八字" ở Đài Loan; hoặc anh sẵn sàng chi cho Instagram / X ở Hàn.

## 4. Ba cửa phải qua trước khi mở ngôn ngữ thứ ba

| Cửa | Hiện trạng | Qua khi |
|---|---|---|
| **Thu tiền quốc tế** | Pay2S chỉ nhận chuyển khoản Việt Nam. Paddle **cấm** ngành này. Cổng thẻ Việt Nam đòi đăng ký kinh doanh. Stripe cấm ngành này nếu đăng ký ở Thái, Mexico (và Nhật theo nguồn thứ ba) | Có một nhà cung cấp trả lời **bằng văn bản** là nhận |
| **Bản Anh có số** | Mở được khoảng bảy tuần, chưa có người bản xứ thật đọc, em chưa thấy số Search Console | Đạt mốc QTE-1: ≥ 1.000 lượt tự nhiên / tuần, `reading_started` không kém bản Việt |
| **Google chịu giữ thêm trang** | Tên miền 78 ngày, 0 link ngoài, ~2.360 địa chỉ đang xin lập chỉ mục (`AUDIT-INDEX-BLOG-2026-12.md`) | Blog Việt ≥ 60 % vào chỉ mục (cửa IDX-1 đang chạy) |

Mở cả bản phồn thể ngay sẽ thêm hơn 1.000 địa chỉ vào hàng chờ đang tắc và làm chậm cả bản Việt. Google không cấm dịch bằng máy, nhưng coi trang làm hàng loạt mà ít giá trị là spam
([phân tích của Glenn Gabe](https://www.gsqi.com/marketing-blog/auto-translating-content-google-scaled-content-abuse/)).

**Bản thử đề xuất: tối đa 60 địa chỉ.** Công cụ lá số Tử vi, công cụ Bát tự, bài luận Bát tự, 14 chính tinh, 12 cung, 10 thập thần, 10 nhật chủ. Không blog, không trang dựng theo mẫu, không ô hỏi tự do.

## 5. Kiến trúc cho N ngôn ngữ

### 5.1 Đã đo trên mã hôm nay

| Đo | Kết quả | Ý nghĩa |
|---|---|---|
| Bật thử `zh-hant` trên 170 lượt gọi | 170 / 170 trả về 200; ~90 % chữ là **tiếng Việt**, ~15.000 ký tự là **tiếng Anh** | Chạy được, nhưng thiếu bản dịch thì rơi về tiếng Việt và nhánh "không phải Việt" trả tiếng Anh |
| Dòng `la_viet()` trong engine | 455 | Câu hỏi hiện là "có phải Việt không", không phải "ngôn ngữ nào" |
| Mẫu câu qua `L()` | 3.029 mã, 3.518 chỗ gọi | Nền tốt, thêm ngôn ngữ = thêm tệp |
| Câu tiếng Anh viết thẳng trong Python | ~630 | Phải rút ra tệp dữ liệu |
| Chỗ `en ? "…" : "…"` ở web | ~990 (đếm theo mẫu, có thể lẫn chuỗi không phải lời) | Phải rút vào bảng chữ |
| Kho lời bản Anh | 162 tệp, ~733.000 từ | Cỡ công dịch cho một ngôn ngữ **đầy đủ** |
| Bảng tên riêng có chữ Hán | 543 / 795 | Tên sao, cung, quẻ, can chi cho phồn thể **gần như có sẵn** |
| Kho nguồn cổ thư | 12,8 MB, phần lớn chữ Hán | Bản phồn thể trích thẳng nguyên văn, không cần dịch câu sách |

### 5.2 Lỗi có thật đang ảnh hưởng cả bản Anh

`kb/nap.gop` ghép danh sách **theo vị trí**. Em thử: gốc `["MỤC MỚI", "một", "hai"]` với bản dịch `["one", "two"]` cho ra `["one", "two", "hai"]`. Nghĩa là chèn một mục
vào giữa danh sách tiếng Việt thì mọi mục sau mang nhầm bản dịch, không báo gì. Cửa `test_kb_en_phu` chỉ bắt chuỗi **thiếu**, không bắt chuỗi **lệch** hay câu gốc **đã đổi nghĩa**.
Càng nhiều ngôn ngữ càng nguy hiểm. **Nên sửa trước mọi việc khác.**

### 5.3 Thiết kế

```
CALC (một bộ tính, không biết ngôn ngữ)
   │ mã + con số + mức + ma_mau
RULES chọn hộp ── không còn "nếu là tiếng Việt"
   │
   ├─ sổ ngôn ngữ   ngon_ngu.json: lịch mặc định, cách viết ngày, nối danh sách, thứ tự họ tên, số cấp cứu, tính năng được mở
   ├─ tên riêng     một mã → { han, en, ko, … }; cột Hán dùng chung cho Hoa, Hàn, Nhật
   ├─ mẫu câu L()   mỗi ngôn ngữ một thư mục
   └─ kho lời       vi (gốc) + bản phủ từng ngôn ngữ, mỗi câu kèm dấu vân tay của câu gốc
```

| Phần | Đổi gì |
|---|---|
| **Engine** | (1) `ngon_ngu.json` là một nguồn cho cả engine và web. (2) 455 dòng `la_viet()` chia bốn loại: chọn lời → `L()`; tên → `kb.ten`; ngữ pháp (a/an, viết hoa, nối câu) → bộ ngữ pháp theo ngôn ngữ; nội dung chỉ một bản có → cờ tính năng trong sổ. (3) **Thiếu bản dịch thì route không mở**, không rơi về tiếng Việt. Chỉ `vi` là gốc |
| **Kho tri thức** | (1) Mỗi câu dịch ghi vân tay (băm) câu gốc; gốc đổi → câu dịch thành "cần xem lại". (2) Danh sách ghép theo mã mục, không theo vị trí. (3) Máy dịch nhận **cả bản Việt, bản Anh đã duyệt và cột chữ Hán**; hai bản lệch nghĩa thì đưa người đọc. (4) Câu sách xưa: phồn thể hiện thẳng nguyên văn đã có trong kho nguồn |
| **DB (Supabase)** | Giữ nguyên, **không đưa lời vào DB**. Phiếu kiểm chứng (0034) đã nhận `zh-hant`. Cần một migration: cột `push_dang_ky.ngon_ngu` và hàm `dang_ky_push` đang chỉ nhận `vi`, `en`. Đơn hàng cần thêm tiền tệ khi có cổng quốc tế |
| **CMS** | Thêm locale: một migration đổi kiểu liệt kê `_locales`. Chỉ làm khi mở blog tiếng Hoa |
| **Web** | Kiểu `"vi" \| "en"` → danh sách từ sổ. Bảng đường dẫn hai cột → nhiều cột. Bảng chữ tách theo ngôn ngữ và **chỉ tải ngôn ngữ đang xem**. hreflang, sitemap riêng từng ngôn ngữ, mỗi sitemap có cửa chỉ mục |
| **Hỏi đáp** | Đắt nhất: riêng bản Anh có gần 2.700 dòng luật và bảng từ. Bản thử chỉ có **câu hỏi bấm sẵn**. Ô gõ tự do mở sau, khi bộ nhận diện khủng hoảng tiếng bản xứ và số đường dây hỗ trợ đã được người bản xứ kiểm |
| **Tự học** | Phiếu "Đúng với mình" theo ngôn ngữ đã có. Mã nào bản Hoa thấp hơn hẳn bản Việt → câu dịch hỏng → máy đề xuất, người duyệt. Đây là chỗ tận dụng tốt nhất dữ liệu đang có |

**Làm theo cách này thì ngôn ngữ thứ tư chủ yếu là thêm dữ liệu,** không phải sửa mã.

### 5.4 Riêng bản phồn thể phải tránh

- **Bản quyền.** Bốn tệp Tử vi rút ý từ sách của tác giả Đài Loan, Hồng Kông: `tuvi_phi_hoa_luong_672` (梁若瑜), `tuvi_trung_chau_60_tinh_he` và `tuvi_trung_chau_cung` (王亭之),
  `tuvi_tu_van_thai_tue` (紫雲). Dịch bản tóm ý ngược về đúng thứ tiếng của sách, bán ở đúng thị trường của sách, có thể ra gần nguyên văn. **Đề xuất: tắt bốn tệp này ở bản phồn thể** cho tới khi luật sư xem hoặc có giấy phép.
- **Giọng.** Người đọc Đài Loan rành tử vi hơn người đọc Việt. Sai một thuật ngữ là mất tin. Chữ Hán trong kho là của cổ thư, không phải văn ngày nay, nên vẫn cần người bản xứ rành nghề.
- **Lịch.** Mặc định lịch Trung Quốc (`lich: "trung"`, đã có). Phần riêng Việt Nam (lì xì, tục Việt, tuổi Mèo) không mở.
- **Người Hoa ở Malaysia, Singapore** phần lớn đọc giản thể (kiến thức nền, chưa kiểm). Có thể chuyển từ phồn thể sang sau, vẫn không nhắm đại lục.

### 5.5 Thứ tự và công sức

| Bước | Việc | Phụ thuộc |
|---|---|---|
| **A. Nền** (làm được ngay, bản Anh cũng lợi) | A1 vân tay câu gốc + ghép danh sách theo mã · A2 sổ ngôn ngữ · A3 gỡ `la_viet()` từng mảng, bắt đầu từ Bát tự, golden bản Việt không đổi một byte · A4 web tách bảng chữ | anh duyệt |
| **B. Kiểm cầu** | số từ khoá, thư trả lời của cổng thanh toán, tìm người bản xứ | **việc của anh** |
| **C. Bản thử phồn thể** | ≤ 60 địa chỉ, miễn phí | qua ba cửa mục 4 |
| **D. Đánh giá sau 8 tuần** | hiển thị, đọc xong, tỉ lệ "Đúng với mình" so với bản Việt | số liệu |
| **E. Mở rộng hoặc sang Hàn / Brazil** | thu tiền, thêm mảng | D đạt |

Chi phí lớn nhất là **người đọc duyệt**, không phải máy dịch. Bát tự bản Anh có ~37.000 từ, Tử vi ~113.000, chiêm tinh ~103.000. Nếu lấy giá giả định 0,03–0,05 USD / từ (em chưa
hỏi giá thật), bản thử khoảng 45.000 từ tốn 1.400–2.300 USD, còn cả kho 733.000 từ là 22.000–37.000 USD. Vì vậy phải thử nhỏ trước.

## 6. Rust: đánh giá

Nói rõ trước: Rust bản 1.0 ra năm 2015 nên không ai có 40 năm kinh nghiệm Rust. Em đánh giá bằng số đo, theo tiêu chí của một kiến trúc sư hệ thống.

### 6.1 Số đo

Máy phiên này, một tiến trình, gọi qua TestClient; máy Render thật sẽ chậm hơn.

| Phép đo | Python hiện tại | Ghi chú |
|---|---|---|
| Tính tứ trụ Bát tự (`battu.la_so`) | **0,08 ms** khi mốc tiết khí đã nhớ, **3,9 ms** khi tính từ đầu | phần tính |
| Cả bài luận Bát tự | **95 ms** | phần còn lại là chọn hộp, ghép lời, lọc chữ |
| Cả bài luận Tử vi | 250 ms lượt đầu, 178 ms khi lá số đã nhớ | |
| Lá số Tử vi | 61 ms → 24 ms khi đã nhớ | chênh ~37 ms là phần an sao, chủ yếu qua Node |
| Lượt gọi rỗng `/health` | 6 ms | |
| Tính một mốc tiết khí (VSOP87) | **102 µs** | bản Rust em viết thử: **11 µs, nhanh hơn ~9 lần, khớp từng giây 4.824 / 4.824 mốc** 1900–2100 |

Vậy Rust đúng là nhanh hơn, và cho kết quả giống hệt. Nhưng nó tăng tốc phần chiếm **0,1–4 %** thời gian của bài Bát tự.

### 6.2 Từng lớp

| Lớp | Dùng Rust? | Lý do |
|---|---|---|
| Phép tính (11.700 dòng) | Chưa | Đã nhanh; golden đang khoá Python |
| Ghép lời, hỏi đáp (55.800 dòng) | **Không** | Đây là nơi tốn thời gian, nhưng cũng là nơi đổi hằng ngày. Viết lại nghĩa là làm lại tầng có nhiều test nhất, trong khi vòng "sửa câu → chạy test" chậm đi |
| Kho tri thức | Không | Là JSON trong git |
| Cơ sở dữ liệu | **Không áp dụng** | Postgres do Supabase quản lý. Tiện ích Postgres viết bằng Rust cần tự chạy máy chủ DB, và luật dự án không cho phép tính nằm trong DB |
| Web, CMS | Không | Next.js, Payload |
| An sao Tử vi (đang nhờ Node) | **Theo dõi** | Đã có hai bản Rust giấy phép MIT: [`iztro`](https://crates.io/crates/iztro) và [`x-iztro`](https://crates.io/crates/x-iztro) (có gói Python). Nếu khớp golden thì bỏ được Node khỏi ảnh Docker. Cả hai mới ra năm nay, vài trăm lượt tải. **Em chưa chạy thử** |
| **App / tính trên máy người dùng** | **Đáng nhất** | Một lõi Rust dịch được sang WebAssembly, iOS, Android và gọi được từ Python. Ngày sinh không rời máy, chạy khi mất mạng, và vẫn **một bộ tính duy nhất** vì Python cũng gọi lõi đó |

### 6.3 Khi nào mở lại câu hỏi Rust

Một trong ba: (a) quyết định làm app có tính lá số ngoại tuyến; (b) phần tính vượt 30 % thời gian xử lý trên máy thật; (c) bản Rust của iztro qua đủ golden và ổn định trên sáu tháng.
Khi đó đi từng mô-đun sau golden đang có (tiết khí → âm lịch → tứ trụ), Python làm đối chứng, không viết lại một lần.

### 6.4 Cách nhanh hơn mà rẻ hơn

Bài luận Bát tự gọi lần hai với cùng đầu vào vẫn mất 95 ms: **kết quả chưa được nhớ lại**. Trên cùng một lá số, bài luận được dựng lại ở báo cáo, hỏi đáp, Chân dung, Thời gian tới.
Nhớ kết quả ngắn hạn trong bộ nhớ (khoá băm, vài phút, không ghi đĩa) là việc nhỏ, có thể lợi hơn Rust nhiều. Em chưa đo tỉ lệ trùng trên máy thật nên đây là việc đo trước, làm sau.

## 7. Rủi ro lớn nhất của đề xuất này

- Đài Loan nhỏ. Dù thắng, doanh thu có trần. Giá trị thật nằm ở **nền dùng lại cho Hàn, Nhật** và uy tín với người rành nghề.
- Công cụ lá số miễn phí ở đó rất nhiều; [fate.windada.com](https://www.similarweb.com/website/fate.windada.com/) khoảng 557.000 lượt / tháng. Mình phải thắng bằng bài luận dễ hiểu và "Các cách đọc khác", không phải bằng bảng lá số.
- Mở ngôn ngữ mới khi bản Việt và bản Anh chưa có đà là chia sức. Vì vậy mới có ba cửa ở mục 4.

## 8. Câu hỏi và câu trả lời của chủ dự án (26/12/2026)

- **Làm phần nền ngay:** có → mục 9.
- **Sách đã mua đều có bản quyền** → bốn tệp ở mục 5.4 **không tắt** ở bản phồn thể. Còn một điểm phải kiểm trước khi mở bản phồn thể: mua sách là
  quyền sở hữu cuốn sách; quyền dịch và bán nội dung rút từ sách ở Đài Loan là giấy phép riêng. Có văn bản thì gửi để đối chiếu theo `app/kb/ban_quyen.py`.
- **Pháp nhân quốc tế chưa có, tạm dùng ủng hộ tự nguyện** → bản Anh hiện thẻ ủng hộ dẫn tới `/en/support` khi đã đặt `UNG_HO_PAYPAL`
  hoặc `UNG_HO_VI`. Ủng hộ là quà: không mở chương, không đổi Sao. Cửa "thu tiền quốc tế" ở mục 4 vì vậy vẫn chưa qua cho việc *bán*.
- **Sẽ làm app điện thoại trong 12 tháng, Rust đảm nhận** → mục 10.
- **Còn chờ:** tiêu chí đứng đầu (câu 1) và ngân sách người bản xứ (câu 5).

Câu hỏi gốc:

1. **Tiêu chí nào đứng đầu?** (a) khớp sản phẩm, đánh chắc → phồn thể (em chọn); (b) đông người → Brazil; (c) chịu trả tiền, chấp nhận làm mạng xã hội → Hàn.
2. **Cho em làm bước A (nền) ngay không?** Người dùng không thấy khác gì, nhưng sửa lỗi lệch bản dịch đang có.
3. **Bốn tệp rút ý từ sách Đài Loan, Hồng Kông**: đồng ý tắt ở bản phồn thể không, hay anh sẽ xin phép tác giả?
4. **Pháp nhân để thu tiền quốc tế**: anh định mở hộ kinh doanh / công ty ở Việt Nam, hay ở nước khác (vd Singapore)? Câu này quyết định cổng nào nhận.
5. **Ngân sách người bản xứ**: vẫn 300–500 USD / tháng như QTE-1, hay có khoản riêng cho bản thử?
6. **Có định làm app điện thoại trong 12 tháng tới không?** Có thì câu trả lời về Rust đổi.

## 9. Phần nền đã làm (NN-1, 26/12/2026)

| Điểm yếu | Đo được | Đã vá |
|---|---|---|
| Câu Việt viết lại, câu Anh giữ ý cũ mà không ai biết | Dựng lại lịch sử git từng câu: **303 câu Anh** đi với câu Việt đã đổi; 45 câu nói khác ý | Đọc hết 303, dịch lại 45. Mỗi câu dịch (48.744 câu) nay nhớ dấu vân tay câu Việt; câu Việt đổi mà câu dịch chưa đổi thì CI đỏ |
| Chèn / xoá một mục giữa danh sách làm mọi câu dịch phía sau nhảy chỗ | Dựng lại được lỗi; kho hiện tại **chưa** có danh sách nào bị lệch | `scripts/khoa_dich.py --dong-bo` dời bản dịch theo **nội dung** câu Việt, mục mới để trống. Thử 300 lượt chèn, xoá, xáo ngẫu nhiên: không câu nào gán nhầm mà không bị báo |
| Ngôn ngữ chưa có bản dịch vẫn trả lời người ngoài bằng chữ Việt | 170 / 170 lượt gọi phồn thể | Sổ `engine/app/ngon_ngu.json`: ngôn ngữ `mo: false` không phục vụ người ngoài |
| Ngày, số, chữ nối viết cứng hai kiểu ở từng mô-đun | 11 mô-đun tự giữ bảng tháng tiếng Anh | `kb/dinh_dang.py` + `kb/loi.danh_sach` đọc sổ; 9 mô-đun đã chuyển |
| Mã "Việt / không phải Việt" cứ tăng | 422 lời gọi `la_viet()` ở engine, 1.258 cặp chữ Việt / Anh viết cứng ở web | Hai sổ nợ **chỉ giảm**, thêm chỗ mới là CI đỏ |

Cách dùng khi sửa kho Việt: sửa câu Việt → sửa câu Anh tương ứng → `cd engine && PYTHONPATH=. python scripts/khoa_dich.py --dong-bo`. Câu Anh vẫn đúng ý
thì đọc xong rồi `--xac-nhan tệp:đường`. Máy không bao giờ tự nhận một câu cũ là đúng.

Còn lại của bước A: gỡ dần 422 + 1.258 chỗ theo từng mảng (Bát tự trước), tách bảng chữ web theo ngôn ngữ. Làm tới đâu hạ sổ tới đó.

## 10. App điện thoại bằng Rust — hướng kiến trúc

Quyết định của chủ dự án: Rust đảm nhận app. Câu trả lời ở mục 6 vì vậy đổi ở **một** chỗ: phần tính được chuyển dần sang lõi Rust, còn web, kho lời và DB giữ nguyên.

```
            lõi Rust (chỉ CALC: tiết khí → âm lịch → tứ trụ → an sao → quẻ → bản đồ sao)
           /            |                 \
  Python engine     app iOS / Android    WebAssembly (tuỳ chọn)
  (gọi qua PyO3)    (tính trên máy)
        │
  RULES + kho lời + hỏi đáp: vẫn ở Python, app gọi API
```

- **Giữ luật "một bộ tính duy nhất".** Mô-đun nào chuyển sang Rust thì Python gọi chính lõi đó, không nuôi hai bản. Trong lúc chuyển, Python là đối chứng.
- **Cửa nghiệm thu đã có sẵn:** golden dạng JSON trong `engine/fixtures/golden` (5.000 tứ trụ, 1.000 lá Tử vi, âm lịch 1901–2099, chiêm tinh…). Rust phải trùng từng số. Mẫu thử tiết khí đã trùng 4.824 / 4.824 mốc.
- **An sao Tử vi** hiện là thư viện JavaScript. Trước khi tự viết, kiểm hai bản Rust giấy phép MIT đã có (mục 6.2) với golden, gồm cả chỗ dự án thay lịch Trung Quốc bằng lịch Việt.
- **Lời luận trên app** tải từ engine. Muốn đọc khi mất mạng thì lưu bài đã mở trên máy, không chép kho lời vào app (kho lời đổi hằng tuần, và là phần có giá trị nhất).
- **Chưa chốt:** giao diện viết bằng Rust luôn (Tauri, Dioxus) hay bằng Swift / Kotlin gọi lõi Rust. Cần thử camera (tướng mặt, chỉ tay), la bàn, thông báo và mua trong app trên máy thật rồi mới chọn.
- **Tiền trong app:** Apple và Google có luật riêng cho nội dung số mở bằng tiền; "ủng hộ" trong app cũng bị ràng buộc. Phải đọc chính sách hiện hành trước khi thiết kế cách thu.
- **Thứ tự:** (1) lõi lịch + tiết khí + tứ trụ, chạy song song Python trong CI; (2) an sao; (3) app thử một mảng; (4) phần còn lại.

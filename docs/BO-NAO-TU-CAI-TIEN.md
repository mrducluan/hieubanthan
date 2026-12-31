# BN-1 — Bộ não tự cải tiến của Hiểu Bản Thân (bản thiết kế)

**Ngày:** 2026-12-30 · **Trạng thái:** thiết kế, chủ dự án duyệt hướng ("theo đề xuất của em"); từng đợt mã vẫn duyệt riêng qua PR.
**Khâu vòng tăng trưởng:** nền móng cho QUAY LẠI + NẠP (lời luận đúng hơn → tin → quay lại → mở khoá).
**Chỉ số chính:** tỉ lệ "Đúng với mình" toàn site theo tuần; phụ: số mục hàng đợi được khép / tuần, tỉ lệ quyết định "đạt chỉ số".

Tài liệu này nối tiếp `docs/VONG-TU-CAI-THIEN.md` (vòng học từ phiếu) và `docs/harness/HARNESS.md` (vòng học từ lỗi của
agent). Nó KHÔNG thay ranh giới nào đã chốt.

## 1. Hiện trạng (rà trên `origin/main` ngày 2026-12-30)

| Vòng | Đã có | Chỗ hở |
|---|---|---|
| 1. Người dùng → KB | Phiếu `kiem_chung_phieu`, phiếu sau 30 ngày `kiem_chung_sau`, `de_xuat_luat`, lệch ngôn ngữ, `/quan-tri/hoc`, `kb-cua-ma.ts` | Ngưỡng 30 / 100 phiếu **mỗi mã** — hàng nghìn mã, ít mã chạm ngưỡng. Sửa KB hoàn toàn bằng tay. Không giữ lịch sử theo tuần. |
| 2. Câu hỏi → hỏi đáp | Skill `thanso-tu-cai-thien`, `huyenhoc-tu-cai-thien`, `do-y-dinh`; bộ giữ kín; sổ `lich_su_do*.jsonl` | Chạy khi có người gọi (Huyền học đo gần nhất 02/11, Thần số 19/12). Học từ câu tự viết: 0031 + `NHAT_KY_KHOA` chưa đánh dấu xong. |
| 3. Lỗi agent → cửa kiểm | Harness đợt 1–2, sổ lỗi lọt 37 dòng, `soat-pr`, hook trước khi đẩy | 8 dòng "chưa tự động". Chỉ học lỗi kỹ thuật. |
| 4. Quyết định → kết quả | Mỗi quyết định ghi "đo bằng chỉ số X" | Không ai quay lại đo. 465 quyết định, 0 dòng kết quả. |

Ngoài vòng: `CLAUDE.md` 891 KB nạp mọi phiên (đợt 3 harness chưa làm); `docs/VIEC-CUA-ANH.md` 370 mục chưa đánh dấu.

## 2. Các lựa chọn đã chốt cho bản thiết kế này

| Câu hỏi | Chọn | Lý do |
|---|---|---|
| Lượng phiếu / câu hỏi mỗi tuần | Chưa biết → thiết kế cho lượng THẤP, đợt 1 đo số thật | Không đoán |
| Agent chạy định kỳ | Có, mỗi tuần một phiên, chỉ mở **PR nháp** | Anh vẫn là người merge |
| Tự merge | **Không** trong 4 tuần đầu. Sau đó xét riêng loại "chỉ thêm test / câu giữ kín" | Cần số liệu về độ tin của `soat-pr` trước |
| Nơi lưu số tổng | Bảng Supabase riêng, chỉ service role, có migration + rollback | Repo công khai (CHANG-5b đã bác đưa số lên PR) |
| Thời gian duyệt của anh | Lô ≤ 5 mục / tuần, đọc trong ~30 phút | Bớt nút cổ chai |
| Ưu tiên | Lời luận đúng hơn trước, rồi mới tới nạp Sao | Đúng thì mới bán được chương hai |
| AI ngoại tuyến | **Chưa** ở đợt 1–3. Gom cụm câu hỏi bằng vectơ `bam512_v1` có sẵn trong engine | Không gửi câu hỏi ra ngoài khi chưa rà Chính sách riêng tư |

## 3. Kiến trúc

```
 NGUỒN (đã có)                     SỔ TÍN HIỆU            TRỌNG TÀI             HÀNG ĐỢI
 phiếu · phiếu sau 30 ngày  ─┐
 nhật ký hỏi (đã lọc)        ├─►  bn_tin_hieu_tuan  ─►  luật xếp hạng  ─►  bn_hang_doi (≤ 5 mục / tuần)
 lệch ngôn ngữ · PostHog     │    (chỉ số tổng,          tất định,                │
 Search Console · sổ lỗi lọt ┘     không dòng cá nhân)   công khai                ▼
                                                                         PHIÊN AGENT HẰNG TUẦN
        SỔ KẾT QUẢ  ◄── tới ngày kiểm, máy điền số thật ◄── PR đã merge ◄── đo trước → sửa → đo sau → PR nháp
        bn_ket_qua        đạt / không đạt / chưa đủ mẫu                       → soat-pr → anh duyệt cả lô
              │
              └── "không đạt" quay lại hàng đợi · bài học ghi vào luật theo vùng
```

### 3.1 Sổ tín hiệu (`bn_tin_hieu_tuan`)

Mỗi tuần cron ngày (đã có `/api/cron/hang-ngay`, không thêm cron Vercel) chụp một dòng cho mỗi cặp (nguồn, khoá):

- `phieu`: theo **câu KB** (xem 3.3) — số phiếu, số đúng.
- `phieu_sau`: theo mã — số phiếu, số "đã làm", số "thấy khác".
- `hoi`: theo (mảng, loại) — tổng, không phủ, cần thêm dữ kiện, không hữu ích.
- `lech`: mã lệch theo ngôn ngữ đã qua z-test.
- `pheu`: năm tỉ lệ cổng của `tinhGate` theo mảng.
- `gsc`: hiển thị / nhấp theo cụm sitemap.
- `harness`: số dòng lỗi lọt mới, số dòng "chưa tự động".

Chỉ số tổng. Không user_id, không câu hỏi, không mã thẻ. Giữ 104 tuần.

### 3.2 Trọng tài (RULES, Python, có test)

`engine/app/luangiai/bo_nao.py` nhận sổ tín hiệu của 4 tuần gần nhất, trả hàng đợi đã xếp hạng. Luật công khai, không AI:

| Loại mục | Điều kiện vào hàng đợi | Việc agent làm |
|---|---|---|
| `kb_viet_lai` | Cận dưới tỉ lệ đúng của câu KB < 40 % (xem 3.3) | Soạn lại câu theo skill KB, kèm câu sách nếu có; PR lời ≤ 100 câu |
| `dinh_tuyen` | (mảng, loại) không phủ ≥ 5 lượt / tuần, hai tuần liền | Viết câu giữ kín mới trước, rồi sửa luật; đo trước / sau |
| `thieu_tri_thuc` | Cụm câu hỏi (vectơ gần nhau) lặp ≥ 5 lượt mà kho không có mục | Đề xuất mục KB mới cho anh — KHÔNG tự viết lời luận |
| `quyet_dinh_truot` | Dòng `bn_ket_qua` "không đạt" | Viết một trang: giả thuyết, số thật, ba hướng (giữ / sửa / gỡ) |
| `cua_thieu` | Dòng sổ lỗi lọt "chưa tự động" > 30 ngày | Viết cửa theo quy trình HARNESS |

Điểm xếp hạng = số người chạm mỗi tuần × độ nặng của loại; hoà thì việc rẻ hơn trước. Mỗi mục ghi rõ vì sao được xếp.

### 3.3 Gộp phiếu theo câu KB (cần anh duyệt riêng — đổi luật LG-ĐS)

Hôm nay phiếu đếm theo mã hộp; cùng một câu KB sinh ra nhiều mã (theo mức, theo tuổi, theo ngôn ngữ). Đề xuất:

- Engine trả bảng `mã → khoá câu KB` (mở rộng `kb-cua-ma.ts`, chuyển nguồn về engine).
- Trọng tài dùng **cận dưới Wilson 90 %** của tỉ lệ đúng thay ngưỡng cứng: 12 phiếu mà 2 đúng đã đủ vào hàng đợi; 3 phiếu thì chưa.
- Chỉ dùng để XẾP HÀNG ĐỢI cho người duyệt. Luật máy tự hạ hộp (≥ 100 phiếu & < 40 %) và con số công khai (≥ 30 phiếu) **giữ nguyên**.

### 3.4 Phiên agent hằng tuần

Một tác vụ định kỳ (sáng thứ Hai) chạy skill mới `bo-nao-tuan`:

1. Đọc hàng đợi (qua route quản trị có khoá `ENGINE_QUAN_TRI_KEY`, chỉ số tổng).
2. Mỗi mục: một nhánh, đo trước, sửa, đo sau, PR nháp theo mẫu harness, ghi dòng `bn_ket_qua` (giả thuyết, chỉ số, ngày kiểm).
3. Gọi `soat-pr` cho từng PR.
4. Viết MỘT bản tóm tắt lô cho anh: mỗi mục ba dòng — vì sao, đổi gì, số trước / sau — kèm kết luận của người soát.

Agent không merge, không chạy migration, không đụng mức / phép tính / ranh giới an toàn / giá.

### 3.5 Sổ kết quả (`bn_ket_qua`)

Mỗi PR có khâu vòng tăng trưởng ghi một dòng: mã quyết định, giả thuyết, tên chỉ số (phải là chỉ số sổ tín hiệu đo được),
mốc trước, ngày merge, ngày kiểm (mặc định +28 ngày). Tới ngày, cron điền số thật và kết luận:

- **đạt**: đổi đúng hướng, vượt nhiễu của 4 tuần trước đó;
- **không đạt**: không đổi hoặc ngược hướng → vào hàng đợi loại `quyet_dinh_truot`;
- **chưa đủ mẫu**: lùi ngày kiểm 28 ngày, tối đa hai lần.

Cửa harness mới: mô tả PR có mục "đo bằng chỉ số" thì tên chỉ số phải thuộc danh mục — không còn chỉ số không ai đo được.

### 3.6 Bộ nhớ của agent

- Làm **đợt 3 harness**: `CLAUDE.md` gốc còn phần chung (< 20 KB) + `CLAUDE.md` theo thư mục + bảng quyết định mỗi mục một tệp trong `docs/quyet-dinh/`, có mục lục để tra theo vùng tệp. `AGENTS.md` cho AICoworker trỏ cùng nguồn.
- Cuối mỗi phiên agent: bước "rút bài học" — lỗi lọt → sổ lỗi lọt; bẫy của vùng mã → `CLAUDE.md` của thư mục đó; không ghi nhật ký việc đã làm.
- Quyết định bị `bn_ket_qua` chấm "không đạt" được gắn cờ trong tệp của nó, để phiên sau không lặp lại hướng ấy.

## 4. Ranh giới giữ nguyên

Máy không sinh câu luận mới thành lời người dùng thấy mà không qua PR; không tự sửa KB; không tự bật luật; chữ người dùng
không vào lời nhắc AI; phiếu không dùng huấn luyện; engine không chạm DB (web máy chủ đọc Supabase rồi truyền số vào
engine); số liệu không lên repo công khai; không "đã thẩm định" khi chuyên gia chưa đọc.

## 5. Chia đợt

| Đợt | Làm gì | Xong khi | Cần anh |
|---|---|---|---|
| **BN-0** (việc của anh, ~20 phút) | Chạy 0031, đặt `NHAT_KY_KHOA`, `NHAT_KY_HOI=1`, bấm "Dựng kho vectơ" | Hỏi một câu trên site → có dòng mới trong nhật ký | Làm tay |
| **BN-1** Sổ tín hiệu (**đã làm**, migration 0046: nguồn DB — phiếu, phiếu sau 30 ngày, câu hỏi, góp ý thần số; PostHog / Search Console / sổ lỗi lọt để BN-1b) | Migration `bn_tin_hieu_tuan`, bước chụp trong cron ngày, khung "Sổ tín hiệu theo tuần" ở `/quan-tri/hoc` | Có 2 tuần số liệu; biết số phiếu / câu hỏi thật | Chạy migration |
| **BN-2** Trọng tài + hàng đợi (**đã làm**, migration 0047: gộp theo tiền tố mã và đếm theo người thay cho "theo câu KB" — không cần bảng nối mã ↔ câu KB của từng mảng; hai loại mục `kb_viet_lai`, `dinh_tuyen`) | `bo_nao.py` (test trước), bảng `mã → câu KB` từ engine, khung hàng đợi ở quản trị | Hàng đợi tuần đầu có lý do từng mục; anh đọc thấy hợp lý | Duyệt mục 3.3 |
| **BN-3** Phiên hằng tuần (**đã làm**: skill + `engine/scripts/bo_nao_tuan.py`; đọc số qua kết nối DB của người vận hành thay cho route quản trị; PR lời không tự merge) | Skill `bo-nao-tuan`, tác vụ định kỳ, bản tóm tắt lô | 2 tuần liền có lô ≤ 5 PR nháp đã qua `soat-pr` | Duyệt lô |
| **BN-4** Sổ kết quả (**đã làm**, migration 0048: mốc trước / sau đếm thẳng từ phiếu theo nhóm mã, luật chấm ở engine `bo_nao.cham_ket_qua`; cửa harness "chỉ số phải đo được" và nối PostHog / Search Console chưa làm) | Migration `bn_ket_qua`, cửa harness "chỉ số phải đo được", cron chấm | 10 quyết định gần nhất có dòng kết quả | Chạy migration |
| **BN-5** Bộ nhớ | Đợt 3 harness (tách `CLAUDE.md`) | Phiên mới nạp < 20 KB luật chung; test khoá mục lục quyết định | Làm lúc không có PR mở |
| **BN-6** (xét sau 4 tuần) | Tự merge loại "chỉ thêm test"; AI ngoại tuyến gom cụm câu hỏi | Theo số liệu của BN-3, BN-4 | Quyết riêng |

Thứ tự: BN-0 → BN-1 → BN-2 → BN-3 → BN-4; BN-5 chen vào lúc repo yên.

## 6. Rủi ro

- **Lượng truy cập quá thấp**: sổ tín hiệu vẫn có ích cho vòng 2 và vòng 4; vòng 1 chờ mẫu. BN-1 trả lời câu này trước khi làm tiếp.
- **Tối ưu nhầm thứ dễ đo**: tỉ lệ "Đúng với mình" có thể tăng nhờ lời chung chung. Đối trọng: bộ đo độ riêng của bài (`do_rieng_bai.py`) là chỉ số chặn — câu viết lại không được kém riêng hơn câu cũ.
- **Agent sinh việc nhanh hơn anh duyệt**: trần cứng 5 mục / tuần; lô chưa duyệt thì tuần sau không mở lô mới.

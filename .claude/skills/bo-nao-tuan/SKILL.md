---
name: bo-nao-tuan
description: Phiên hằng tuần của "bộ não tự cải tiến" HieuBanThan — đọc con số tổng tuần qua (phiếu Đúng với mình, câu hỏi kho chưa trả lời được), xếp hàng đợi ≤ 5 mục bằng luật của engine, đọc lại lời người đọc đã thấy, mở PR nháp có số trước / sau, soát độc lập, rồi viết MỘT bản tóm tắt lô cho chủ dự án. Kích hoạt khi nghe "phiên tuần", "bộ não tuần này", "hàng đợi tuần này", "chạy BN-3", hoặc theo lịch sáng thứ Hai.
---

# Phiên tuần của bộ não (BN-3)

Thiết kế: `docs/BO-NAO-TU-CAI-TIEN.md`. Mục tiêu mỗi phiên: người đọc thấy lời **đúng với mình hơn** ở đúng chỗ đang bị
bấm "Chưa đúng" nhiều nhất, và chủ dự án chỉ cần đọc **một** bản tóm tắt.

## Hợp đồng (không thương lượng)

- **Máy xếp hàng đợi, người đọc lời.** Không sinh câu luận mới tự động trong sản phẩm, không tự bật luật, chữ người dùng
  không vào lời nhắc AI, phiếu không dùng huấn luyện (CLAUDE.md, tầng HỌC).
- **Tối đa 5 mục một tuần.** Lô tuần trước còn PR lời chưa được đọc → tuần này KHÔNG mở PR lời mới (chỉ nhắc lại lô cũ).
- **Số liệu thật không vào repo** (repo công khai): không ghi số phiếu, số người, số câu hỏi vào tệp, thông điệp commit,
  mô tả PR. Số chỉ nằm trong bản tóm tắt lô (trả lời trong phiên) và trong DB. Tệp số tạm để ở thư mục tạm, xoá khi xong.
- **Không sửa nhãn / ngưỡng cho đẹp số.** Ngưỡng của trọng tài (`engine/app/luangiai/bo_nao.py`) chỉ đổi bằng PR riêng có
  lý do, không đổi trong phiên tuần.
- **Không đụng**: mức, phép tính (`ENGINE_VERSION`), ranh giới an toàn, giá / Sao, migration. Gặp mục cần các thứ ấy →
  ghi vào bản tóm tắt là "cần chủ dự án quyết", không làm.
- Mỗi mục một nhánh từ `origin/main` mới nhất, một PR theo `.github/pull_request_template.md`; chạy
  `bash scripts/harness/truoc-khi-day.sh` trước khi đẩy; soát bằng skill `soat-pr`.

## Ai merge

| Loại PR | Merge |
|---|---|
| Chỉ mã + test, không đổi lời người đọc thấy (định tuyến câu hỏi, cửa harness, thêm câu giữ kín) | CI xanh hết **và** `soat-pr` không có dòng SAI → tự merge kiểu squash (chủ dự án cho phép 2026-12-30) |
| Siết điều kiện sinh hộp (`hop_dai_tra`: chỉ ẩn / hiện hộp) | Tự merge kiểu squash (chủ dự án cho phép 2026-12-31) khi ĐỦ: CI xanh hết · `soat-pr` không có dòng SAI và mọi "lỗi nên sửa" đã sửa · điểm + mức chương trước / sau trùng trên ≥ 1.000 lá · có test tần suất · sổ nợ giảm · không đổi lời KB. Thiếu một điều → để PR mở cho chủ dự án |
| Đổi lời trong kho tri thức (`engine/app/kb/data/*.json`) | **Không tự merge.** Để PR mở (không nháp), đưa vào bản tóm tắt cho chủ dự án đọc — đọc lời là việc của người duyệt |

## Chạy ở đâu

Phiên chạy được cả trên máy người vận hành lẫn trên phiên đám mây (tác vụ định kỳ). Trên **đám mây**:
- `gh` chỉ dùng được REST: `gh pr list / create / merge / checks / view` (GraphQL) bị từ chối. Thay bằng
  `gh api 'repos/mrducluan/hieubanthan/pulls?state=open&per_page=100'` (lọc nhánh `claude/bn-tuan-*`),
  mở PR `gh api repos/mrducluan/hieubanthan/pulls -f title=… -f head=… -f base=main -F body=@<tệp>`,
  xem CI `gh api repos/mrducluan/hieubanthan/commits/<sha>/check-runs --jq '.check_runs[] | [.name, .status, .conclusion] | @tsv'`,
  merge `gh api -X PUT repos/mrducluan/hieubanthan/pulls/<số>/merge -f merge_method=squash`.
- Python: gọi `python3.12 -m venv engine/.venv` rồi `pip install -r requirements.txt`; `npm ci` trong `engine/ziwei`.
- Không có thư mục tạm của máy người vận hành: tệp số tạm đặt trong thư mục tạm của phiên, không trong repo.

## Các bước

1. **Chuẩn bị.** `git fetch origin main`; làm trong một worktree riêng tách từ `origin/main` (đừng đổi nhánh thư mục
   chính — có thể đang có việc khác). Xem lô tuần trước: `gh pr list --search "head:claude/bn-tuan-" --state open`.
2. **Đọc số** qua kết nối Supabase (dự án `hieubanthan`, chỉ ĐỌC; không có kết nối → dừng, nói rõ thiếu gì):
   ```sql
   select public.bn_chup_tin_hieu();                                  -- chụp lại hai tuần gần nhất (chạy lại không trùng)
   select * from public.bn_tin_hieu_tuan where tuan >= current_date - 63 order by tuan desc, nguon, khoa;
   select * from public.bn_phieu_theo_nhom(5);                         -- phiếu gộp theo nhóm mã, đếm theo người
   select mo_dun, loai, count(*) as so from (
     select 'thanso' as mo_dun, linh_vuc || '/' || y_dinh as loai, do_phu, created_at from public.thanso_hoi_nhat_ky
     union all select mo_dun, loai, do_phu, created_at from public.huyenhoc_hoi_nhat_ky) x
   where do_phu <> 'day_du' and created_at > now() - interval '30 days' group by 1, 2 order by 3 desc limit 100;
   ```
   Ghi kết quả câu 3 và 4 thành tệp `{"nhom": [...], "hoi": [...]}` trong thư mục tạm của phiên (KHÔNG trong repo).
   Không đọc bảng phiếu thô, không đọc cột `khoa`, không đọc `cau_hoi_da_loc` ở bước này.
   Đọc thêm **sổ kết quả** (BN-4, migration 0048) để biết thay đổi trước đây đã được chấm thế nào:
   ```sql
   select ma, nhom, ngay_ap, ngay_kiem, lan_lui, truoc_nguoi, truoc_kd, sau_nguoi, sau_kd, ket_luan
   from public.bn_ket_qua order by ngay_ap desc limit 60;
   ```
   Dòng `xau_di` là việc ƯU TIÊN SỐ MỘT của tuần (đứng trước hàng đợi): đọc lại thay đổi ấy, chẩn đoán vì sao, đề xuất
   sửa hoặc trả về như cũ. Dòng `dat` / `khong_doi` chỉ ghi vào bản tóm tắt.
3. **Xếp hàng đợi** bằng đúng luật engine:
   `cd engine && PYTHONPATH=. .venv/bin/python scripts/bo_nao_tuan.py hang-doi <tệp số>`.
   Hàng đợi trống → sang bước 7, bản tóm tắt ghi "tuần này chưa nhóm nào đủ chắc".
4. **Với mục `kb_viet_lai`** (một nhóm mã bị nhiều người bấm "Chưa đúng"):
   1. Xem lời người đọc đã thấy: `scripts/bo_nao_tuan.py loi <nhóm> --toi-da 12`.
   2. **Đo tần suất trước khi đọc câu chữ** (Bát tự: `scripts/bo_nao_tuan.py tan-suat <mã hộp>`; mảng khác: đếm trên bộ
      lá mẫu của mảng). Một hộp nói điều CỤ THỂ mà phát cho quá ~25 % lá số là hộp chung chung: lỗi ở ĐIỀU KIỆN sinh hộp
      → loại (d), sửa câu chữ không chữa được. Xem thêm hộp rơi vào nhóm nào (vd theo sức tự thân) có đúng ý sách không.
   3. Tìm nơi sinh ra lời (tệp `tep_kb` hàng đợi gợi ý + mã RULES của chương) và **chẩn đoán trước khi sửa**, xếp vào
      đúng một loại: (a) lời chung chung, ai đọc cũng như nhau; (b) lời nói quá chắc / quá nặng so với căn cứ; (c) lời
      đúng nhưng khó hiểu, thuật ngữ lộ ra ngoài "Vì sao nói vậy"; (d) lời ổn — vấn đề nằm ở LUẬT chọn hộp hay ở mức
      (không sửa lời; ghi "cần chủ dự án quyết"); (e) chưa đủ căn cứ để kết luận (ghi lại, không sửa).
   4. Chỉ loại (a)–(c) mới sửa lời, theo skill kho tri thức của mảng (`huyenhoc-kb`, `thanso-kb`) và quy tắc NL-1,
      SX-C, SK-1, CY-1 trong CLAUDE.md. Giữ nguyên **mã kiểm chứng** (đổi mã = mất phiếu cũ). ≤ 100 câu một PR, không trộn
      sửa mã engine. Câu viết lại không được kém riêng hơn câu cũ (`scripts/do_rieng_bai.py`).
   5. Đổi một câu Việt kéo theo: bản dịch của câu ấy ở `kb/data/{en,ko,zh-hant,zh-hans}/` + khoá dịch
      (`scripts/khoa_dich.py`, test `test_khoa_dich.py`) và golden đầu ra (sinh lại có chủ đích, nói rõ trong PR). Tính
      đủ các việc này vào cỡ của mục trước khi nhận làm.
   6. Hộp nói về một NĂM CHƯA TỚI: người đọc chưa kiểm được nên phiếu ở đó không nói lời đúng hay sai — không sửa lời
      theo phiếu; ghi "cần chủ dự án quyết" (bỏ nút kiểm chứng ở năm chưa tới, hay hỏi câu khác).
5. **Với mục `dinh_tuyen`** (loại câu hỏi kho chưa trả lời đầy đủ): làm theo skill `huyenhoc-tu-cai-thien` hoặc
   `thanso-tu-cai-thien` — viết câu giữ kín MỚI trước (tự soạn theo loại, không chép câu thật của người dùng), đo trước,
   sửa luật / bổ sung KB, đo sau, không lùi.
5b. **Với mục `hop_dai_tra`** (BN-3b — hộp cụ thể phát cho > 25 % lá số; lấy từ sổ nợ
   `engine/fixtures/bo_nao/hop_dai_tra.json` (Bát tự) và `hop_dai_tra_tuvi.json` (Tử vi) khi phiếu chưa đủ 5 mục,
   KHÔNG cần phiếu):
   1. Đọc điều kiện sinh hộp trong RULES và lời hộp (`loi <mã>`). Hỏi: điều kiện này có đúng ý sách không, hay chỉ là
      "có mặt" (nhị phân, ai cũng có)? Hộp điểm mạnh có rơi vào nhóm mà sách coi là gánh nặng không (`tan-suat <mã>`)?
   2. Chỉ siết khi có lý do theo sách hoặc theo số đo (vd ngưỡng "đậm" thay "có mặt"); mục tiêu 10–20 % người nhận.
      **Chỉ ẩn / hiện hộp — điểm, mức chương, mã kiểm chứng, lời KB không đổi** (so điểm + mức 1.000 lá trước / sau phải
      trùng). Chương ra "cần lưu ý" phải còn ít nhất một hộp lưu ý; điểm cộng / trừ phải còn dòng căn cứ (bài học #613).
   3. Xong thì `kiem-ke --mang <battu|tuvi> --ghi` (sổ nợ giảm; Tử vi cần `npm ci` trong `engine/ziwei`), sinh lại golden có chủ đích, test tần suất cho hộp vừa siết.
   4. Mỗi tuần tối đa HAI hộp loại này; hộp nào không tìm ra lý do siết thì ghi "giữ, vì …" vào bản tóm tắt.
6. **PR + soát.** Nhánh `claude/bn-tuan-<yyyy-mm-dd>-<n>`. Mô tả PR ghi: nhóm mã, loại chẩn đoán, đổi gì — **không ghi
   số phiếu / số người**. Gọi `soat-pr <số PR>`; có dòng SAI thì sửa rồi soát lại. Merge theo bảng "Ai merge".
6b. **Ghi sổ kết quả.** Mỗi PR của phiên làm đổi thứ NGƯỜI ĐỌC thấy (lời, hộp hiện / ẩn) sau khi MERGE phải có dòng
   trong sổ, để 28 ngày sau máy tự chấm (đây là lệnh GHI duy nhất phiên được chạy, ngoài `bn_chup_tin_hieu`):
   ```sql
   select public.bn_ghi_ket_qua('<mã quyết định, vd bn_t1>', '<nhóm mã phiếu sẽ đo>', '<ngày merge yyyy-mm-dd>');
   ```
   Ghi NGAY trong phiên vừa merge (ghi muộn thì phiếu người dùng đổi ý sau thay đổi rời khỏi mốc "trước").
   Một thay đổi ghi 1–3 dòng: nhóm mã của chính hộp / câu đã sửa, và nhóm cấp chương chứa nó (mẫu lớn hơn). Mã quyết
   định: chữ thường, số, gạch dưới (vd `bn_tuan_20270104_1`). PR chỉ mã + test không đổi gì người đọc thấy thì không ghi.
7. **Bản tóm tắt lô** (trả lời cuối phiên, không ghi vào repo), theo khuôn:
   ```
   Tuần <ngày thứ Hai> — bộ não
   Số tuần qua: <phiếu> phiếu (<% đúng>), <câu hỏi> câu hỏi (<% phủ đủ>); so với 4 tuần trước: …
   Kết quả lô trước: <PR nào đã merge / còn chờ đọc>
   Sổ kết quả: <n> đạt · <n> chưa thấy khác biệt · <n> xấu đi (nêu tên từng thay đổi xấu đi) · <n> đang chờ ngày kiểm
   Hàng đợi tuần này:
   1. <nhóm> — <người> / <không đồng ý> — chẩn đoán (a…e) — <đã làm gì> — PR #… (<đã merge | chờ anh đọc>)
   …
   Cần anh quyết: <mục loại (d), mục đụng mức / phép tính / an toàn / giá>
   Việc của anh tuần này: đọc <n> PR lời (khoảng <phút> phút): #…, #…
   ```
8. **Dọn.** Xoá tệp số tạm, gỡ worktree đã xong. Bài học của phiên (bẫy, luật mới của vùng mã) ghi vào đúng chỗ: lỗi lọt
   → `docs/harness/LOI-LOT.md`; quy ước của skill → chính tệp này, qua PR.
   **Bắt buộc tự hỏi cuối phiên**: (a) bước nào của skill này hôm nay sai hoặc thiếu? (b) người soát bắt được lỗi gì mà một
   test / cửa có thể bắt trước? (c) có tín hiệu nào đáng lẽ máy phải tự thấy? Có câu trả lời thì mở MỘT PR sửa skill / thêm
   cửa (loại "chỉ mã + test") ngay trong phiên — phiên sau phải thông minh hơn phiên này.

## Khi nào dừng sớm

- Không đọc được DB, hoặc sổ tín hiệu chưa có tuần mới (cron chưa chạy) → chạy `bn_chup_tin_hieu()` một lần rồi thử lại;
  vẫn không được thì báo, không đoán số.
- CI của `main` đang đỏ → không mở PR mới, báo trước.
- Một mục cần hơn ~2 giờ làm → cắt nhỏ, làm phần đo + chẩn đoán, để phần còn lại cho tuần sau (ghi vào bản tóm tắt).

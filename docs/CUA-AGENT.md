# Cửa cho agent (ĐO-6)

Một đường duy nhất để bot bình luận, AICoworker hay agent sau này hỏi tri thức của Hiểu Bản Thân. Mục đích: bot không còn
đọc kho riêng (`vendor/modern-kbs/`) rồi tự luận, vì cách đó nói lệch trang web và bỏ qua bộ chặn an toàn.

## Bật cửa

1. Đặt env `ENGINE_AGENT_KEY` (chuỗi ngẫu nhiên ≥ 32 ký tự) trên dịch vụ engine (Render). Chưa đặt thì cửa đóng (404).
2. Agent gửi kèm hai header: `x-engine-key` (khoá dịch vụ chung, như web) và `x-agent-key` (khoá trên).
3. Hạn mức riêng: `AGENT_LUOT_PHUT` (mặc định 30 câu / phút cho một khoá), tách khỏi hạn mức của web.

## Ba route

| Route | Dùng khi |
|---|---|
| `POST /v1/agent/hoi` | Trả lời một câu. Thân: `cau_hoi`, tuỳ chọn `mon`, `la_so` (khuôn lá số Tử vi / Bát tự), `than_so` (`ho_ten`, `ngay`, `thang`, `nam`). |
| `GET /v1/agent/thuc-the?q=` | Tra nghĩa ngắn + đường dẫn trang của một sao, cung, quẻ, lá bài, thuật ngữ… (sổ thực thể). |
| `GET /v1/agent/y-dinh` | Sổ ý định chung: 11 ý định, mã riêng từng môn, điểm vào từng trang. |

`/v1/agent/hoi` chọn môn như sau: agent nêu `mon` thì theo đó; có `la_so` thì Tử vi (câu về nhà cửa → Phong thuỷ); chỉ có
`than_so` thì Thần số; không có gì thì Kinh Dịch (máy gieo quẻ cho việc đang hỏi). Engine gọi ĐÚNG route hỏi đáp của môn
đó, nên câu khủng hoảng, câu hỏi tuổi thọ, lô đề… vẫn qua cùng bộ chặn như trên web, và câu hỏi vào cùng nhật ký hỏi ẩn
danh mà người duyệt đọc ở `/quan-tri`.

Phản hồi có `chua_tra_loi: true` khi thiếu dữ kiện (`can_them` nói thiếu gì, vd `la_so`). Agent nên xin người hỏi ngày
giờ sinh rồi hỏi lại, không tự luận thay. Ảnh bản đồ sao, ảnh lá số chụp màn hình: engine không đọc — agent xin ngày giờ
sinh thay vì luận từ ảnh.

## Ranh giới

- Chỉ phần miễn phí (hỏi đáp + tri thức công khai). Không có route trả chương mở bằng Sao.
- Engine không lưu ngày giờ sinh; nhật ký hỏi đã lọc tên, ngày, số liên lạc như mọi câu hỏi web.
- Bot gốc (repo chưa biết) chưa được nối: cần chủ dự án cho biết repo / dịch vụ để đổi đường gọi.

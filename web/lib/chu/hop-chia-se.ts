// Chữ song ngữ của HỘP CHIA SẺ (HopChiaSe / GuiLink / KhungTaoThe) — tách khỏi `the-chia-se.ts` vì `GuiLink` nằm trong
// bố cục gốc (HopThoaiSao → LoiMoSao): tệp lớn kia không được kéo vào JS mọi trang phải tải (cửa ngân sách).
// Sáu chữ của `ChepTay` (thứ duy nhất bố cục gốc dùng) nằm riêng ở `chep-tay.ts`.
import type { BangChu } from "@/lib/chu-trang";
import type { Kenh, ThiTruong } from "@/lib/kenh-chia-se";
import { CHU_CHEP_TAY } from "@/lib/chu/chep-tay";

const CS = "Hộp chia sẻ";

export const CHU_HOP_CHIA_SE = {
  ...CHU_CHEP_TAY,
  "cs.xem_truoc_alt": { nhom: CS, nhan: "Alt ảnh xem trước", mac_dinh: "Ảnh bạn bè sẽ thấy khi nhận link", en: "Preview image your friends will see" },
  "cs.xem_truoc_cap": { nhom: CS, nhan: "Chú thích ảnh xem trước", mac_dinh: "Bạn bè sẽ thấy ảnh này khi nhận link — không có ngày sinh của bạn.", en: "Friends will see this preview — never your birth date." },
  "cs.nhan_giu": { nhom: CS, nhan: "Nhắc nhấn giữ trên điện thoại", mac_dinh: " Nhấn giữ ảnh để lưu.", en: " Press and hold the image to save." },
  "cs.loi_nhan_td": { nhom: CS, nhan: "Nhãn lời nhắn", mac_dinh: "Lời nhắn gửi kèm", en: "Message to include" },
  "cs.thu_gon": { nhom: CS, nhan: "Thu gọn", mac_dinh: "Thu gọn", en: "Hide" },
  "cs.doi_loi": { nhom: CS, nhan: "Đổi lời ({so})", mac_dinh: "Đổi lời ({so})", en: "Other captions ({so})" },
  "cs.sua": { nhom: CS, nhan: "Sửa", mac_dinh: "Sửa", en: "Edit" },
  "cs.o_loi_aria": { nhom: CS, nhan: "Aria ô lời nhắn", mac_dinh: "Lời nhắn của bạn", en: "Your message" },
  "cs.chon_loi_aria": { nhom: CS, nhan: "Aria chọn lời", mac_dinh: "Chọn lời nhắn", en: "Choose a message" },
  "cs.loi_share_fallback": { nhom: CS, nhan: "Fallback share", mac_dinh: "Máy chưa mở được hộp chia sẻ — đã chép lời nhắn và link, bạn dán vào ứng dụng muốn gửi.", en: "Could not open the share menu — copied your message and link so you can paste it anywhere." },
  "cs.chep_zalo": { nhom: CS, nhan: "Chép cho Zalo", mac_dinh: "Đã chép lời nhắn và link — mở Zalo rồi dán vào cuộc trò chuyện.", en: "Copied message and link — paste it into your chat." },
  "cs.da_chep_full": { nhom: CS, nhan: "Đã chép lời nhắn + link", mac_dinh: "Đã chép lời nhắn và link.", en: "Message and link copied." },
  "cs.chep_link": { nhom: CS, nhan: "Chép link", mac_dinh: "Chép link", en: "Copy link" },
  "cs.dang_chuan_bi": { nhom: CS, nhan: "Đang chuẩn bị thẻ", mac_dinh: "Đang chuẩn bị thẻ…", en: "Preparing your card…" },
  "cs.ten_ph": { nhom: CS, nhan: "Placeholder tên", mac_dinh: "Bạn", en: "You" },
  "cs.cap_nhat_ten": { nhom: CS, nhan: "Nút cập nhật tên", mac_dinh: "Cập nhật tên", en: "Update name" },
  "cs.dang_tao_the": { nhom: CS, nhan: "Đang tạo thẻ", mac_dinh: "Đang tạo thẻ…", en: "Creating card…" },
  "cs.loi_tao_the": { nhom: CS, nhan: "Lỗi tạo thẻ", mac_dinh: "Chưa tạo được thẻ.", en: "Could not create the card." },
  // CS-BAN — nhãn kênh chung + chữ của thẻ vẽ tại máy (ba bản Hàn / Hoa đọc lớp phủ `cs`)
  "cs.k_anh": { nhom: CS, nhan: "Kênh: gửi ảnh", mac_dinh: "Gửi ảnh", en: "Share image" },
  "cs.k_chep": { nhom: CS, nhan: "Kênh: chép lời + link", mac_dinh: "Chép lời nhắn + link", en: "Copy message + link" },
  "cs.k_luu_anh": { nhom: CS, nhan: "Kênh: lưu ảnh", mac_dinh: "Lưu ảnh", en: "Save image" },
  "cs.k_khac": { nhom: CS, nhan: "Kênh: ứng dụng khác", mac_dinh: "Ứng dụng khác", en: "More apps" },
  "cs.chep_dan": { nhom: CS, nhan: "Đã chép — dán vào cuộc trò chuyện", mac_dinh: "Đã chép lời nhắn và link — dán vào cuộc trò chuyện.", en: "Copied message and link — paste it into your chat." },
  "cs.anh_may_cap": { nhom: CS, nhan: "Chú thích ảnh vẽ tại máy", mac_dinh: "Ảnh được vẽ ngay trên máy bạn — không có ngày sinh, không tải lên đâu cả.", en: "This image is drawn on your device — no birth date on it, nothing uploaded." },
  "cs.anh_may_alt": { nhom: CS, nhan: "Alt ảnh vẽ tại máy", mac_dinh: "Thẻ kết quả của bạn", en: "Your result card" },
  "cs.dang_ve": { nhom: CS, nhan: "Đang vẽ thẻ", mac_dinh: "Đang vẽ thẻ…", en: "Drawing your card…" },
  "cs.loi_ve": { nhom: CS, nhan: "Chưa vẽ được thẻ", mac_dinh: "Chưa vẽ được ảnh — bạn vẫn gửi được link bên dưới.", en: "The image could not be drawn — you can still send the link below." },
  "cs.ten_tren_the": { nhom: CS, nhan: "Nhãn ô tên trên thẻ", mac_dinh: "Tên trên thẻ (không bắt buộc)", en: "Name on the card (optional)" },
  "cs.ve_lai": { nhom: CS, nhan: "Nút vẽ lại", mac_dinh: "Vẽ lại", en: "Redraw" },
} as const satisfies BangChu;

/** Tên riêng của app nhắn tin — không dịch; riêng KakaoTalk và WeChat viết theo cách người dùng ở đó gọi. */
export const TEN_KENH: Partial<Record<Kenh, string>> = { zalo: "Zalo", messenger: "Messenger", facebook: "Facebook", line: "LINE", whatsapp: "WhatsApp", x: "X", threads: "Threads", kakao: "KakaoTalk", wechat: "WeChat" };
export const TEN_KENH_RIENG: Partial<Record<ThiTruong, Partial<Record<Kenh, string>>>> = { ko: { kakao: "카카오톡" }, zh: { wechat: "微信" }, hans: { wechat: "微信" } };

export const NHAN_KENH_EN: Record<Kenh, string> = {
  zalo: "Zalo",
  messenger: "Messenger",
  facebook: "Facebook",
  anh: "Share image",
  chep: "Copy message + link",
  luu_anh: "Save image",
  khac: "More apps",
  kakao: "KakaoTalk", line: "LINE", whatsapp: "WhatsApp", x: "X", threads: "Threads", wechat: "WeChat",
};

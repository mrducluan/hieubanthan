// Chữ song ngữ của HỘP CHIA SẺ (HopChiaSe / GuiLink / KhungTaoThe) — tách khỏi `the-chia-se.ts` vì `GuiLink` nằm trong
// bố cục gốc (HopThoaiSao → LoiMoSao): tệp lớn kia không được kéo vào JS mọi trang phải tải (cửa ngân sách).
// Sáu chữ của `ChepTay` (thứ duy nhất bố cục gốc dùng) nằm riêng ở `chep-tay.ts`.
import type { BangChu } from "@/lib/chu-trang";
import type { Kenh } from "@/lib/kenh-chia-se";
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

} as const satisfies BangChu;

export const NHAN_KENH_EN: Record<Kenh, string> = {
  zalo: "Zalo",
  messenger: "Messenger",
  facebook: "Facebook",
  anh: "Share image",
  chep: "Copy message + link",
  luu_anh: "Save image",
  khac: "More apps",
};

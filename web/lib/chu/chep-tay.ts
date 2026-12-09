// Chữ song ngữ của `ChepTay` (components/chia-se/GuiLink.tsx). Tệp RIÊNG và nhỏ: `GuiLink` nằm trong JS bố cục gốc
// (HopThoaiSao → LoiMoSao) nên mỗi chữ thêm ở đây là byte mọi trang phải tải — đừng thêm khoá không thuộc `ChepTay`.
import type { BangChu } from "@/lib/chu-trang";

const CS = "Hộp chia sẻ";

export const CHU_CHEP_TAY = {
  "cs.link_aria": { nhom: CS, nhan: "Aria ô link", mac_dinh: "Link chia sẻ", en: "Share link" },
  "cs.da_chep": { nhom: CS, nhan: "Đã chép", mac_dinh: "Đã chép", en: "Copied" },
  "cs.chep": { nhom: CS, nhan: "Chép", mac_dinh: "Chép", en: "Copy" },
  "cs.chep_tay_url": { nhom: CS, nhan: "Chép tay có URL", mac_dinh: "Máy chưa cho chép tự động — bạn chép link dưới đây nhé:", en: "Automatic copy was blocked — copy the link below:" },
  "cs.chep_tay_ko": { nhom: CS, nhan: "Chép tay không URL", mac_dinh: "Máy chưa cho chép tự động — bấm vào ô link rồi chép nhé.", en: "Automatic copy was blocked — tap the link field to copy." },
  "cs.chep_tay_tu": { nhom: CS, nhan: "Nhắc nhấn giữ chép", mac_dinh: "Link đã được chọn sẵn — nhấn giữ vào ô rồi chọn “Sao chép”.", en: "The link is selected — press and hold the field, then choose “Copy”." },
} as const satisfies BangChu;

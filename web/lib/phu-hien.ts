// UI-6 — lớp chữ phủ của trang đang mở (ba bản Hán / Hàn) cho hàm KHÔNG phải component. Chỉ đặt ở trình duyệt: một trang một ngôn ngữ.
// Tệp nằm trong JS của mọi trang nên chỉ giữ kho; bảng tên dự phòng nặng ở lib/ten-hien.ts (chỉ trang lá số tải).
type Phu = Partial<Record<string, Record<string, string>>>;
let ma = "", bang: Phu = {};
/** Bản Việt / Anh và máy chủ → undefined. */
export const phuHien = (khoa: string): Record<string, string> | undefined => bang[khoa];
export const maPhu = () => ma;
/** Provider gọi khi dựng; trang nạp thêm chữ (lịch) thì gộp vào bản đang mở. */
export function datPhu(m: string, phu: Phu | undefined) {
  if (typeof window === "undefined") return;
  if (m !== ma) { ma = m; bang = {}; }
  if (phu) bang = { ...bang, ...phu, cau: { ...bang.cau, ...phu.cau } };
}

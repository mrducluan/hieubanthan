// HCS-1 — kênh gửi của hộp chia sẻ chung (hàm thuần, test được). Không SDK bên thứ ba: Facebook dùng link chia sẻ công khai
// (sharer.php), Messenger dùng deep link của app (chỉ điện thoại), Zalo đi qua hộp chia sẻ của máy (Zalo luôn có trong đó
// trên điện thoại) — máy tính không có hộp chia sẻ thì chép sẵn lời nhắn + link để dán vào Zalo PC.
import type { AppNhung } from "@/lib/trinh-duyet-nhung";

export type Kenh = "anh" | "zalo" | "messenger" | "facebook" | "chep" | "luu_anh" | "khac"
  // CS-BAN — kênh theo thị trường của bản Anh và ba bản Hàn / Hoa (vẫn không SDK: link chia sẻ công khai hoặc hộp chia sẻ của máy)
  | "kakao" | "line" | "whatsapp" | "x" | "threads" | "wechat";
/** Thị trường của trang đang mở: quyết định kênh nào đứng trước. "zh" = phồn thể (Đài Loan, Hồng Kông), "hans" = giản thể ngoài đại lục. */
export type ThiTruong = "vi" | "en" | "ko" | "zh" | "hans";

/** Link chia sẻ công khai của Facebook (không cần app id). */
export const urlFacebook = (url: string) => `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`;

/** Deep link mở Messenger với link điền sẵn — chỉ dùng trên điện thoại (máy tính không có scheme này). */
export const urlMessenger = (url: string) => `fb-messenger://share/?link=${encodeURIComponent(url)}`;

/** LINE: link chia sẻ công khai, chạy cả điện thoại lẫn máy tính. */
export const urlLine = (chu: string, url: string) => `https://line.me/R/share?text=${encodeURIComponent(ghepLoiNhan(chu, url))}`;
/** WhatsApp: wa.me mở app trên điện thoại, WhatsApp Web trên máy tính. */
export const urlWhatsApp = (chu: string, url: string) => `https://wa.me/?text=${encodeURIComponent(ghepLoiNhan(chu, url))}`;
export const urlX = (chu: string, url: string) => `https://x.com/intent/post?text=${encodeURIComponent(chu.trim())}&url=${encodeURIComponent(url)}`;
export const urlThreads = (chu: string, url: string) => `https://www.threads.net/intent/post?text=${encodeURIComponent(ghepLoiNhan(chu, url))}`;

export function laDienThoai(ua: string | null | undefined): boolean {
  return Boolean(ua && /Android|iPhone|iPad|iPod|Mobile/i.test(ua));
}

/** Thứ tự kênh theo nơi người dùng đang đứng. `coGuiTep`: máy gửi được TỆP ảnh qua hộp chia sẻ (Web Share Level 2). */
export function thuTuKenh(d: { dienThoai: boolean; app: AppNhung; coGuiTep: boolean; coAnh: boolean; thiTruong?: ThiTruong }): Kenh[] {
  const ds: Kenh[] = [];
  const anh = d.coAnh && d.coGuiTep;
  const tt = d.thiTruong ?? "vi", guiAnh: Kenh[] = anh ? ["anh"] : [];
  // Ba bản Hàn / Hoa và bản Anh: app nhắn tin quen nhất của nơi ấy đứng đầu, rồi "Gửi ảnh" (thẻ là ảnh — hợp Story), rồi mạng xã hội.
  // KakaoTalk và WeChat không có link chia sẻ công khai: đi qua hộp chia sẻ của máy (điện thoại) hoặc chép sẵn lời + link (máy tính).
  if (tt === "ko") ds.push("kakao", ...guiAnh, "x", "facebook");
  else if (tt === "zh") ds.push("line", ...guiAnh, "threads", "facebook");
  else if (tt === "hans") ds.push("whatsapp", ...guiAnh, "wechat", "facebook");
  else if (tt === "en") ds.push("whatsapp", ...guiAnh, ...(d.dienThoai ? (["messenger"] as Kenh[]) : []), "x", "facebook");
  else if (d.app === "zalo") ds.push("zalo", ...(anh ? (["anh"] as Kenh[]) : []), "facebook");
  else if (d.app === "facebook" || d.app === "instagram") ds.push(...(anh ? (["anh"] as Kenh[]) : []), "messenger", "facebook", "zalo");
  else if (d.dienThoai) ds.push("zalo", "messenger", ...(anh ? (["anh"] as Kenh[]) : []), "facebook");
  else ds.push("zalo", "facebook");
  ds.push("chep");
  if (d.coAnh) ds.push("luu_anh");
  if (d.dienThoai) ds.push("khac");
  return [...new Set(ds)];
}

/** Lời nhắn + link — chuỗi đi vào ô chép và vào hộp chia sẻ của máy (nhiều app bỏ trường url khi gửi kèm tệp). */
export const ghepLoiNhan = (chu: string, url: string) => `${chu.trim()} ${url}`.trim();

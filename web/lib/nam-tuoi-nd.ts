// EN-ALL GĐ 8 — nội dung CMS của trang năm & tuổi theo ngôn ngữ: bản Việt đọc CMS như cũ; bản Anh chỉ lấy CHỮ TRÊN TRANG
// tiếng Anh (ô `chu`, locale en — LANG-2), còn lại rỗng (không khối CMS, không chữ CMS tiếng Việt lọt vào trang Anh).
import "server-only";
import { gopNoiDung, layChuTrangEn, layNoiDungTrang, type NoiDungTrang } from "@/lib/noi-dung-trang";

export const noiDungTheo = (en: boolean, duong: string, bien: Record<string, string> = {}): Promise<NoiDungTrang> =>
  en ? layChuTrangEn(duong).then((chu) => ({ ...gopNoiDung(duong, {}, null, null), chu })) : layNoiDungTrang(duong, bien);

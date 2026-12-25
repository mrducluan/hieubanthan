// Luật ranh giới nội dung cho phần ghép từ khối / ô chữ ngắn: trang sự kiện, dải thông báo, banner, menu. Cùng bộ luật với bài
// viết và Trang website (kiem-dinh.ts kiemRanhGioi) — trước đây các chỗ này lưu thẳng, không qua kiểm.
import { APIError } from "payload";
import { kiemRanhGioi } from "../kiem-dinh/kiem-dinh";
import { chuTrongKhoi } from "./noi-dung-trang";

const van = (v: unknown[]) => v.filter((x): x is string => typeof x === "string" && Boolean(x.trim())).join("\n");

/** Có lỗi chặn → ném lỗi 400 với lời tiếng Việt. `loiMoi`: khối là lời mời / quảng bá (luật riêng về cách mời). */
export function chanKhoi(dau: string, { ngoai = [], khoi, loiMoi = false, locale }: {
  ngoai?: unknown[]; khoi?: unknown; loiMoi?: boolean; locale?: string | null }): void {
  const muc = [...kiemRanhGioi(van(ngoai), { locale }), ...kiemRanhGioi(van(chuTrongKhoi(khoi)), { loiMoi, locale })];
  // "Còn sót chữ Việt" ở locale en: ô chưa dịch được form điền chữ Việt dự phòng → dịch menu / banner từng phần vẫn phải lưu được.
  const chan = [...new Set(muc.filter((m) => m.chan && m.ma !== "con_tieng_viet").map((m) => m.thong_diep))];
  if (chan.length) throw new APIError(`${dau} — ${chan.join(" · ")}`, 400, null, true);
}

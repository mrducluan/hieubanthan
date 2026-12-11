// BLOG-EN ý 5 — mọi bài (không chỉ bài NotFair / RankYak qua nút Chuẩn hoá) tự có mục "Nguồn tham khảo" khi thân bài đã
// dẫn link tới trang uy tín (bách khoa, đại học, kho sách cổ). Không bịa nguồn: chỉ lấy link CÓ SẴN trong bài (nguonTuThanBai,
// cùng luật BLOG-10). Chỉ chạy lúc Gửi duyệt / Xuất bản và khi mục Nguồn đang trống — tự lưu nháp không đổi gì, biên tập đã
// tự ghi nguồn thì không đụng. Khớp với chữ ký cuối bài: bài có mục Nguồn mới được ghi "nguồn ghi ở mục Nguồn tham khảo".
import type { CollectionBeforeChangeHook } from "payload";
import { nguonTuThanBai } from "../lib/chuan-hoa-bai.ts";
import type { NutLexical } from "../lib/html-lexical.ts";

type BaiNguon = {
  nguon?: { ten?: unknown }[] | null; notfair_lien_ket?: string[] | null;
  noi_dung?: { root?: { children?: NutLexical[] } } | null;
};

/** Nguồn gợi ý cho bài đang trống mục Nguồn (rỗng = không có gì để gợi ý / bài đã có nguồn). */
export function nguonGoiY(bai: BaiNguon): { ten: string; url: string }[] {
  if ((bai.nguon ?? []).some((n) => typeof n?.ten === "string" && n.ten.trim())) return [];
  const khoi = bai.noi_dung?.root?.children ?? [];
  return khoi.length ? nguonTuThanBai(khoi as never, bai.notfair_lien_ket ?? []) : [];
}

export const goiYNguon: CollectionBeforeChangeHook = ({ data, originalDoc }) => {
  const xuatBan = data._status === "published";
  const guiDuyet = data.trang_thai_duyet === "cho_duyet" && originalDoc?.trang_thai_duyet !== "cho_duyet";
  if (!xuatBan && !guiDuyet) return data;
  const ng = nguonGoiY({ ...(originalDoc ?? {}), ...data } as BaiNguon);
  if (ng.length) data.nguon = ng;
  return data;
};

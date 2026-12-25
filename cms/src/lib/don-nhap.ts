// Bấm "Tạo mới" là Payload tự lưu ngay một bản nháp trống (cần có tài liệu để tự lưu tiếp) → mở rồi thoát để lại "(Chưa đặt tiêu
// đề)" trong danh sách. Job ngày xoá hẳn những nháp THẬT SỰ trống, đã để yên hơn 1 ngày. Có bất kỳ chữ / ảnh nào → giữ.
import type { Payload } from "payload";
import { docLexical, TIEU_DE_TAM } from "../kiem-dinh/kiem-dinh";

const co = (v: unknown): boolean => (typeof v === "string" ? v.trim() !== "" : Array.isArray(v) ? v.length > 0 : v != null);

export function baiRong(d: Record<string, unknown>): boolean {
  const t = String(d.tieu_de ?? "").trim();
  if (d._status === "published" || d.publishedAt || (t && t !== TIEU_DE_TAM)) return false;
  if (["mo_ta_ngan", "tra_loi_nhanh", "anh_bia", "hoi_dap", "nguon", "tu_khoa_chinh", "tu_khoa_phu", "the", "chuyen_muc", "ban_goc",
    "bai_lien_quan", "slug_cu", "rankyak_id", "ghi_chu_duyet"].some((k) => co(d[k]))) return false;
  const m = (d.meta ?? {}) as Record<string, unknown>;
  if (co(m.title) || co(m.description) || co(m.image)) return false;
  // Ảnh, video, bảng trong thân bài không có chữ → so cả số nút con: trống = nhiều nhất một đoạn rỗng.
  const con = ((d.noi_dung as { root?: { children?: { type?: string; children?: unknown[] }[] } } | null)?.root?.children ?? []);
  return !docLexical(d.noi_dung).van.trim() && con.every((c) => c.type === "paragraph" && !(c.children?.length));
}
export function trangDichRong(d: Record<string, unknown>): boolean {
  return d._status !== "published" && !["tieu_de", "mo_ta_seo", "anh_chia_se", "khoi", "het_han"].some((k) => co(d[k]));
}

/** Trả số tài liệu đã xoá. `truocMs`: chỉ xét tài liệu để yên ít nhất ngần ấy (mặc định 24 giờ). */
export async function donNhapRong(payload: Payload, { truocMs = 86_400_000 } = {}): Promise<{ bai: number; trang: number }> {
  const moc = new Date(Date.now() - truocMs).toISOString();
  const kq = { bai: 0, trang: 0 };
  for (const [collection, rong, khoa] of [["bai-viet", baiRong, "bai"], ["trang-dich", trangDichRong, "trang"]] as const) {
    const ds = await payload.find({ collection, draft: true, overrideAccess: true, depth: 0, limit: 200, sort: "-updatedAt",
      where: { and: [{ _status: { equals: "draft" } }, { updatedAt: { less_than: moc } },
        { or: [{ tieu_de: { equals: TIEU_DE_TAM } }, { tieu_de: { exists: false } }, { tieu_de: { equals: "" } }] }] } });
    for (const d of ds.docs as unknown as (Record<string, unknown> & { id: number })[]) {
      if (!rong(d)) continue;
      // Từng xuất bản rồi gỡ → không phải nháp rác.
      const pb = await payload.countVersions({ collection, overrideAccess: true, where: { and: [{ parent: { equals: d.id } }, { "version._status": { equals: "published" } }] } });
      if (pb.totalDocs) continue;
      await payload.delete({ collection, id: d.id, overrideAccess: true, context: { boQuaLamMoi: true } });
      kq[khoa]++;
    }
  }
  return kq;
}

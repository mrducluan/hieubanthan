// BV-2 (chủ dự án duyệt 2026-12-14: "làm theo đúng thứ tự trên, trong một PR") — đợt 2 của audit blog tiếng Việt
// (docs/AUDIT-BLOG-VI-2026-12.md): VIẾT LẠI 13 bài trụ BV-1 đã gom cụm. Thân bài mới ở src/bai-khoi-tao/tru-dot-2/*.json
// (git là nguồn, HTML đơn giản → Lexical bằng bộ đọc có sẵn), số liệu lá số / con số / hướng / quẻ lấy từ hộp dữ kiện
// engine (src/bai-khoi-tao/hop/tru-*.json, test khoá mọi số trong bài ⊂ hộp hoặc danh sách `so_ngoai_hop` có ghi rõ).
// - Giữ: slug, slug_cu (308 của bài đã gộp), bài liên quan, ảnh bìa, chữ ký (Ban biên tập — không ký chuyên gia thay).
// - Ảnh trong thân cũ (đã vẽ lại ở NF-BT / BLOG-6) giữ, đặt lại đúng chỗ bằng đoạn giữ chỗ {{anh:N}} (N = ảnh thứ N trong
//   thân bài cũ); thêm một biểu đồ số liệu vẽ từ hộp khi bài có `bieu_do`.
// - Ghi thành BẢN NHÁP rồi tự xuất bản khi đạt luật BLOG-10 (`tuXuatBanNeuDat`: điểm ≥ 85, không lỗi chặn, không trùng ý
//   định / nội dung). Không đạt → bản đang xuất bản giữ nguyên, nháp "Gửi duyệt" kèm lý do (chủ dự án chọn 2026-12-11).
// - Không đè bản nháp Chủ biên đang sửa; bài đã có dấu BV-2 không đổi thêm. Down khôi phục bản đã xuất bản trước BV-2.
import type { Payload, PayloadRequest } from "payload";
import { chenAnh, veAnhTrongBai } from "../bai-khoi-tao/tao";
import { tuXuatBanNeuDat } from "./tu-dong-notfair";
import { anhCu, DAU_BV2, docBaiTru, LO_TRU, thanMoi, type BaiTru } from "./blog-vi-tru-thuan";

export { DAU_BV2 } from "./blog-vi-tru-thuan";

/** Bản nháp mới hơn bản đang xuất bản và khác nội dung = Chủ biên đang sửa dở → không đè. */
export async function coNhapDangSua(payload: Payload, id: number | string, xuatBan: Record<string, unknown>): Promise<boolean> {
  const v = await payload.findVersions({ collection: "bai-viet", where: { parent: { equals: id } }, sort: "-updatedAt", limit: 1,
    depth: 0, overrideAccess: true });
  const moi = (v.docs[0] as unknown as { version?: Record<string, unknown> } | undefined)?.version;
  if (moi?._status !== "draft") return false;
  return JSON.stringify(moi.noi_dung ?? null) !== JSON.stringify(xuatBan.noi_dung ?? null);
}

export type KetQuaBv2 = { slug: string; ok: boolean; xuat_ban?: boolean; ly_do?: string };

const loiCua = (e: unknown) => String((e as Error)?.message ?? e).slice(0, 300);

const ghiChu = (cu: unknown, dong: string) => [dong, String(cu ?? "")].filter(Boolean).join("\n").slice(0, 2000);

export async function vietLaiTru(payload: Payload, req?: PayloadRequest, ds: BaiTru[] = docBaiTru()): Promise<KetQuaBv2[]> {
  const kq: KetQuaBv2[] = [];
  const kho = { loi: false };
  for (const b of ds) {
    try {
      const r = await payload.find({ collection: "bai-viet", where: { slug: { equals: b.slug } }, limit: 1, depth: 0,
        overrideAccess: true, req });
      const bai = r.docs[0] as unknown as Record<string, any> | undefined; // eslint-disable-line @typescript-eslint/no-explicit-any
      if (!bai) { kq.push({ slug: b.slug, ok: false, ly_do: "không thấy bài" }); continue; }
      if (bai._status !== "published") { kq.push({ slug: b.slug, ok: false, ly_do: "bài chưa xuất bản — không đụng" }); continue; }
      if (String(bai.ghi_chu_duyet ?? "").includes(DAU_BV2)) { kq.push({ slug: b.slug, ok: true, ly_do: "đã viết lại từ trước" }); continue; }
      if (await coNhapDangSua(payload, bai.id, bai)) { kq.push({ slug: b.slug, ok: false, ly_do: "có bản nháp đang sửa — không đè" }); continue; }

      const { khoi } = thanMoi(b.html, anhCu(bai.noi_dung));
      // Biểu đồ số liệu từ hộp dữ kiện (chỉ biểu đồ — ảnh tóm tắt / hỏi đáp cũ của bài đã có và được giữ).
      const moi = b.bieu_do ? await veAnhTrongBai(payload, { ...b, html: "", hoi_dap: [] }, LO_TRU, kho) : [];
      const data: Record<string, unknown> = {
        tieu_de: b.tieu_de, loai_bai: b.loai_bai, mang: b.mang,
        mo_ta_ngan: b.mo_ta_ngan, tra_loi_nhanh: b.tra_loi_nhanh,
        noi_dung: chenAnh(khoi, moi),
        hoi_dap: b.hoi_dap, nguon: b.nguon.map((n) => ({ ten: n.ten, ...(n.url ? { url: n.url } : {}) })),
        tu_khoa_chinh: b.tu_khoa_chinh, tu_khoa_phu: b.tu_khoa_phu, the: b.the,
        meta: { ...(bai.meta ?? {}), title: b.meta.title, description: b.meta.description },
        trang_thai_duyet: "cho_duyet",
        ghi_chu_duyet: ghiChu(bai.ghi_chu_duyet, `${DAU_BV2} ${new Date().toISOString().slice(0, 10)}: ${LO_TRU.ghiChu}`),
      };
      await payload.update({ collection: "bai-viet", id: bai.id, draft: true, overrideAccess: true, req,
        context: { giuSlugGoc: true, boQuaLamMoi: true }, data: { ...data, _status: "draft" } as never });
      const xb = await tuXuatBanNeuDat(payload, req, bai.id, kho.loi ? { kho_loi: "chưa vẽ được biểu đồ" } : {});
      if (!xb.xuat_ban) {
        await payload.update({ collection: "bai-viet", id: bai.id, draft: true, overrideAccess: true, req,
          context: { giuSlugGoc: true, boQuaLamMoi: true },
          data: { ghi_chu_duyet: ghiChu(data.ghi_chu_duyet, `${DAU_BV2}: chưa tự xuất bản — ${xb.ly_do ?? "không rõ"}; bản đang đăng giữ nguyên.`) } as never });
      }
      kq.push({ slug: b.slug, ok: true, xuat_ban: xb.xuat_ban, ...(xb.ly_do ? { ly_do: xb.ly_do } : {}) });
    } catch (e) {
      kq.push({ slug: b.slug, ok: false, ly_do: loiCua(e) });
    }
  }
  return kq;
}

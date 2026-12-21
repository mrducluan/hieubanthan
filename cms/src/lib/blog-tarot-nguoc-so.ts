// 2026-12-21 — sửa số liệu hai bài BLOG-HOP đợt 2 "lá Tarot ngược" (vi + en) sau lượt soát kho tri thức Tarot theo Waite 1910
// (engine/app/kb/data/tarot_kb.json: 5 Gậy, 8 Kiếm ngược vẫn nặng; 8 Kiếm ngược thành "chưa nên vội"…). Hộp dữ kiện
// src/bai-khoi-tao/hop/tarot-nguoc.json đã sinh lại bằng engine/scripts/hop_du_kien_blog.py; nguồn JSON hai bài đã sửa theo
// hộp mới. Việc ở đây: đưa nguồn mới lên BÀI ĐÃ XUẤT BẢN.
// - Cập nhật: thân bài, Trả lời nhanh, mô tả ngắn, hỏi đáp, tiêu đề + mô tả SEO. Giữ: slug, tiêu đề, ảnh bìa, từ khoá, nguồn,
//   chữ ký, trạng thái duyệt.
// - Ảnh trong thân: ảnh cũ (sơ đồ các phần, câu hỏi thường gặp — chữ không đổi) giữ đúng chỗ; ảnh biểu đồ số liệu cũ (số sai)
//   bỏ khỏi thân bài, vẽ lại từ `bieu_do` mới bằng đúng hàm của đợt 2 (`veAnhTrongBai`). Ảnh cũ giữ trong Thư viện ảnh.
// - Không đụng: bài chưa xuất bản, bài Chủ biên đã "Đã duyệt" (có công biên tập — sửa tay), bài có bản nháp đang sửa dở, bài đã
//   có dấu `DAU_TAROT_NGUOC` (chạy lại không đổi thêm).
// - Kiểm định có lỗi chặn → ghi thành bản nháp kèm lý do, bản đang đăng giữ nguyên.
import type { Payload, PayloadRequest } from "payload";
import { chenAnh, docBaiKhoiTao, LO_HOP2_EN, LO_HOP2_VI, veAnhTrongBai, type LoBai } from "../bai-khoi-tao/tao";
import { htmlSangKhoi, type NutLexical } from "./html-lexical";
import { kiemDinhBai } from "../kiem-dinh/kiem-dinh";
import { coNhapDangSua } from "./blog-vi-tru";

export const DAU_TAROT_NGUOC = "BLOG-HOP-TAROT-NGUOC-SO";
export const SLUG_TAROT_NGUOC = ["la-tarot-nguoc-co-phai-dieu-xau", "are-reversed-tarot-cards-bad"];

const chuNut = (n: NutLexical): string => {
  const con = (n as { children?: NutLexical[] }).children ?? [];
  return [(n as { text?: string }).text ?? "", ...con.map(chuNut)].join("");
};

const idAnh = (n: NutLexical): number | string | null => {
  const v = (n as { value?: unknown }).value;
  if (v && typeof v === "object") return ((v as { id?: number | string }).id ?? null);
  return (v as number | string | undefined) ?? null;
};

/** Ảnh "upload" của thân bài cũ, gom theo chữ tiêu đề (h2/h3) đứng ngay trước ảnh ("" = trước mọi tiêu đề). */
function anhTheoTieuDe(noiDung: unknown): Map<string, NutLexical[]> {
  const ra = new Map<string, NutLexical[]>();
  let tieuDe = "";
  const them = (n: NutLexical) => { const ds = ra.get(tieuDe) ?? []; ds.push(n); ra.set(tieuDe, ds); };
  const di = (n: NutLexical) => {
    if (n.type === "upload") { them(n); return; }
    for (const c of (n as { children?: NutLexical[] }).children ?? []) di(c);
  };
  for (const n of ((noiDung as { root?: { children?: NutLexical[] } })?.root?.children ?? [])) {
    if (n.type === "heading") { tieuDe = chuNut(n).trim(); continue; }
    di(n);
  }
  return ra;
}

/** Đặt lại ảnh cũ (trừ `bo`) vào thân mới: sau đúng tiêu đề cũ; tiêu đề không còn → cuối bài. Trả số ảnh rơi xuống cuối. */
export function datLaiAnhCu(khoi: NutLexical[], noiDungCu: unknown, bo: Set<string>): { khoi: NutLexical[]; cuoi: number } {
  const theo = anhTheoTieuDe(noiDungCu);
  const giu = (ds: NutLexical[] | undefined) => (ds ?? []).filter((n) => !bo.has(String(idAnh(n))));
  const ra: NutLexical[] = [...giu(theo.get(""))];
  const daDat = new Set<string>([""]);
  for (const k of khoi) {
    ra.push(k);
    if (k.type !== "heading") continue;
    const t = chuNut(k).trim();
    if (daDat.has(t)) continue;
    daDat.add(t);
    ra.push(...giu(theo.get(t)));
  }
  let cuoi = 0;
  for (const [t, ds] of theo) {
    if (daDat.has(t)) continue;
    const con = giu(ds);
    cuoi += con.length;
    ra.push(...con);
  }
  return { khoi: ra, cuoi };
}

export type KetQuaTarotNguoc = { slug: string; ok: boolean; xuat_ban?: boolean; ly_do?: string };

const ghiChu = (cu: unknown, dong: string) => [dong, String(cu ?? "")].filter(Boolean).join("\n").slice(0, 2000);

export async function capNhatTarotNguoc(payload: Payload, req?: PayloadRequest): Promise<KetQuaTarotNguoc[]> {
  const kq: KetQuaTarotNguoc[] = [];
  const kho = { loi: false };
  const lo: [LoBai, string][] = [[LO_HOP2_VI, SLUG_TAROT_NGUOC[0]!], [LO_HOP2_EN, SLUG_TAROT_NGUOC[1]!]];
  for (const [l, slug] of lo) {
    try {
      const b = docBaiKhoiTao(l).find((x) => x.slug === slug);
      if (!b) { kq.push({ slug, ok: false, ly_do: "không thấy nguồn JSON" }); continue; }
      const r = await payload.find({ collection: "bai-viet", where: { slug: { equals: slug } }, limit: 1, depth: 0,
        overrideAccess: true, req });
      const bai = r.docs[0] as unknown as Record<string, any> | undefined; // eslint-disable-line @typescript-eslint/no-explicit-any
      if (!bai) { kq.push({ slug, ok: false, ly_do: "không thấy bài" }); continue; }
      if (bai._status !== "published") { kq.push({ slug, ok: false, ly_do: "bài chưa xuất bản — không đụng" }); continue; }
      if (String(bai.ghi_chu_duyet ?? "").includes(DAU_TAROT_NGUOC)) { kq.push({ slug, ok: true, ly_do: "đã cập nhật từ trước" }); continue; }
      if (bai.trang_thai_duyet === "da_duyet") { kq.push({ slug, ok: false, ly_do: "Chủ biên đã duyệt (có thể đã sửa tay) — sửa số tay theo nguồn JSON" }); continue; }
      if (await coNhapDangSua(payload, bai.id, bai)) { kq.push({ slug, ok: false, ly_do: "có bản nháp đang sửa — không đè" }); continue; }

      // Ảnh biểu đồ số liệu cũ của lô (tên tệp "so-lieu-…", Payload có thể đổi đuôi / thêm hậu tố) → bỏ khỏi thân bài.
      const bo = new Set<string>();
      for (const ds of anhTheoTieuDe(bai.noi_dung).values()) {
        for (const n of ds) {
          const id = idAnh(n);
          if (id == null) continue;
          const m = await payload.findByID({ collection: "media", id, depth: 0, overrideAccess: true, req }).catch(() => null) as
            { filename?: string | null; nguon_anh?: string | null } | null;
          if (m && m.nguon_anh === l.nguonAnh && String(m.filename ?? "").startsWith("so-lieu-")) bo.add(String(id));
        }
      }
      // Chỉ biểu đồ (không html, không hỏi đáp → không vẽ lại sơ đồ / ảnh hỏi đáp, ảnh cũ của hai loại này vẫn đúng).
      const moi = b.bieu_do ? await veAnhTrongBai(payload, { ...b, html: "", hoi_dap: [] }, l, kho) : [];
      const khoi = htmlSangKhoi(b.html).filter((k): k is NutLexical => k.type !== "__anh");
      const { khoi: dat, cuoi } = datLaiAnhCu(khoi, bai.noi_dung, bo);
      const dong = `${DAU_TAROT_NGUOC} ${new Date().toISOString().slice(0, 10)}: số liệu lá ngược sửa theo lượt soát kho Tarot `
        + "(Waite 1910) — thân bài, Trả lời nhanh, hỏi đáp, SEO, biểu đồ cập nhật từ hộp tarot-nguoc."
        + (b.bieu_do && !moi.length ? " Chưa vẽ lại được biểu đồ (kho ảnh lỗi) — biểu đồ cũ đã bỏ khỏi thân bài, vẽ tay nếu cần." : "")
        + (cuoi ? ` ${cuoi} ảnh cũ không tìm được tiêu đề — đặt ở cuối bài, Chủ biên dời lại.` : "");
      const data: Record<string, unknown> = {
        mo_ta_ngan: b.mo_ta_ngan, tra_loi_nhanh: b.tra_loi_nhanh,
        noi_dung: chenAnh(dat, moi),
        hoi_dap: b.hoi_dap,
        meta: { ...(bai.meta ?? {}), title: b.meta.title, description: b.meta.description },
        ghi_chu_duyet: ghiChu(bai.ghi_chu_duyet, dong),
      };
      const kd = kiemDinhBai({ ...bai, ...data } as never);
      if (kd.loi_chan.length) {
        const ly_do = `lỗi chặn: ${kd.loi_chan.map((m) => m.thong_diep).join(" · ")}`.slice(0, 300);
        await payload.update({ collection: "bai-viet", id: bai.id, draft: true, overrideAccess: true, req,
          context: { giuSlugGoc: true, boQuaLamMoi: true },
          data: { ...data, _status: "draft",
            ghi_chu_duyet: ghiChu(data.ghi_chu_duyet, `${DAU_TAROT_NGUOC}: chưa xuất bản — ${ly_do}; bản đang đăng giữ nguyên.`) } as never });
        kq.push({ slug, ok: true, xuat_ban: false, ly_do });
        continue;
      }
      await payload.update({ collection: "bai-viet", id: bai.id, overrideAccess: true, req, context: { giuSlugGoc: true },
        data: { ...data, _status: "published" } as never });
      kq.push({ slug, ok: true, xuat_ban: true });
    } catch (e) {
      kq.push({ slug, ok: false, ly_do: String((e as Error)?.message ?? e).slice(0, 300) });
    }
  }
  return kq;
}

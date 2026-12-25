// CMS-11 — nạp dữ liệu cho bàn làm việc + bản đồ từ khoá: bài đang chạy lấy ở dòng chính, bản sửa đang chờ lấy ở phiên bản mới nhất.
import { sql } from "@payloadcms/db-postgres";
import type { Payload } from "payload";
import { docLexical, TIEU_DE_TAM } from "../kiem-dinh/kiem-dinh";
import { maTrongBai } from "../so-lieu/index.ts";
import type { BaiTom } from "./ban-lam-viec.ts";
import { tinhTrang } from "./tim-toan-site";

type Dong = Record<string, unknown> & { id: number | string };
export async function napBai(payload: Payload): Promise<BaiTom[]> {
  const select = { tieu_de: true, slug: true, ngon_ngu: true, _status: true, trang_thai_duyet: true, nguon_goc: true, tu_khoa_chinh: true, meta: true,
    mang: true, mo_ta_ngan: true, tra_loi_nhanh: true, nguon: true, canonical: true, noindex: true, diem_kiem_dinh: true, ghi_chu_duyet: true, slug_cu: true, publishedAt: true } as const;
  // Thân bài chỉ nạp cho bài có khối số liệu hoặc có khoảng ngày (soát tháng âm): phần lớn bài không cần.
  const nangQ = (payload.db as unknown as { drizzle: { execute: (q: unknown) => Promise<{ rows: { id: number; noi_dung: unknown }[] }> } }).drizzle
    .execute(sql`select id, noi_dung from "cms"."bai_viet" where _status = 'published' and deleted_at is null and noi_dung::text ~ '"so_lieu"|[0-9]/[0-9]{1,2}/20[0-9]{2}'`)
    .catch((e: Error) => { console.error("[cms] bàn làm việc: không đọc được thân bài", e.message); return { rows: [] }; });
  const [chinh, moi, nang] = await Promise.all([
    payload.find({ collection: "bai-viet", limit: 0, pagination: false, depth: 0, overrideAccess: true, select }),
    payload.findVersions({ collection: "bai-viet", limit: 0, pagination: false, depth: 0, overrideAccess: true, select: { parent: true },
      where: { and: [{ latest: { equals: true } }, { "version._status": { equals: "draft" } }] } }), nangQ,
  ]);
  const than = new Map(nang.rows.map((r) => [String(r.id), typeof r.noi_dung === "string" ? JSON.parse(r.noi_dung) : r.noi_dung]));
  const cho = new Set(moi.docs.map((v) => String((v as { parent: unknown }).parent)));
  return (chinh.docs as unknown as Dong[]).filter((d) => d.tieu_de !== TIEU_DE_TAM).map((d): BaiTom => {
    const chay = d._status === "published";
    return { id: d.id, slug: String(d.slug ?? ""), tieu_de: String(d.tieu_de ?? ""), ngon_ngu: d.ngon_ngu === "en" ? "en" : "vi", dang_chay: chay, nhap_cho: chay && cho.has(String(d.id)),
      trang_thai_duyet: d.trang_thai_duyet as string, nguon_goc: d.nguon_goc as string, tu_khoa_chinh: d.tu_khoa_chinh as string,
      tieu_de_seo: (d.meta as { title?: string } | null)?.title, so_nguon: Array.isArray(d.nguon) ? d.nguon.length : 0, canonical: d.canonical as string,
      noindex: d.noindex as boolean, diem: d.diem_kiem_dinh as number, mang: d.mang as string, slug_cu: d.slug_cu as string[], ngay_dang: d.publishedAt as string, mo_dau: `${d.mo_ta_ngan ?? ""} ${d.tra_loi_nhanh ?? ""}`,
      ...(than.has(String(d.id)) ? { so_lieu: maTrongBai(than.get(String(d.id))), than: docLexical(than.get(String(d.id))).van } : {}),
      ly_do: /BLOG-10: chưa tự xuất bản: ([^\n]*)/.exec(String(d.ghi_chu_duyet ?? ""))?.[1]?.replace(/ — sửa rồi bấm Xuất bản tay\.?$/, "").slice(0, 160) };
  });
}
export async function napTrang(payload: Payload): Promise<{ ten: string; mo: string; nhap: number }[]> {
  const ra = await Promise.all((["noi-dung-trang", "mau-cum"] as const).map(async (c) => {
    const [tt, ds] = await Promise.all([tinhTrang(payload, c, "vi"), payload.find({ collection: c, limit: 0, pagination: false, depth: 0, overrideAccess: true, select: { ten: true } as never })]);
    return (ds.docs as unknown as Dong[]).map((d) => ({ ten: String(d.ten ?? ""), mo: `/admin/collections/${c}/${d.id}`, nhap: tt[String(d.id)]?.nhap ?? 0 }));
  }));
  return ra.flat();
}

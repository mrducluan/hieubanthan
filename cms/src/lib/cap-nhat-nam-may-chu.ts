// CMS-14 — nút "Soạn bản 2027": từ bài ĐANG CHẠY tạo một bản NHÁP cho năm mới (web vẫn hiện bản cũ tới khi có người bấm Xuất bản).
import type { Payload, PayloadRequest } from "payload";
import { doiNam, slugBoNam, type BaiNam, type Nut } from "../so-lieu/cap-nhat-nam.ts";
import { maTrongBai } from "../so-lieu/index.ts";
import { namCuCuaBai, namDich } from "./ban-lam-viec.ts";
import { NGUON_ANH, veLaiAnh } from "./kw6t-bai-cu";
import { trungYDinh } from "./so-tu-khoa.ts";

export class LoiSoanNam extends Error {}
const ANH_VE = /^(Tóm tắt nhanh|Lộ trình bài viết|Câu hỏi thường gặp)/;
type Bai = BaiNam & Record<string, unknown> & { id: number | string; tieu_de: string; slug: string };
const maAnh = (v: unknown) => (v && typeof v === "object" ? (v as { id: number | string }).id : (v as number | string | null | undefined));

export async function soanBanNam(payload: Payload, req: PayloadRequest, id: string, now = new Date()) {
  const bai = (await payload.findByID({ collection: "bai-viet", id, depth: 0, overrideAccess: true, req, disableErrors: true })) as unknown as (Bai & { _status?: string }) | null;
  if (!bai || bai._status !== "published") throw new LoiSoanNam("Bài chưa lên web, mở bài để sửa thẳng.");
  const moi = (await payload.findByID({ collection: "bai-viet", id, depth: 0, draft: true, overrideAccess: true, req, select: { _status: true } })) as { _status?: string };
  if (moi._status !== "published") throw new LoiSoanNam("Bài đang có bản sửa chưa xuất bản. Xử lý bản đó trước.");
  const den = namDich(now), en = bai.ngon_ngu === "en";
  const tu = namCuCuaBai({ tieu_de: bai.tieu_de, tieu_de_seo: bai.meta?.title, so_lieu: maTrongBai(bai.noi_dung) }, now);
  if (!tu || tu >= den) throw new LoiSoanNam("Bài này không có năm sắp cũ.");

  const idAnh = [...new Set([maAnh(bai.anh_bia), ...((bai.noi_dung as { root?: Nut } | null)?.root?.children ?? []).filter((n) => n.type === "upload").map((n) => maAnh(n.value))].filter((x) => x != null))];
  const anh = idAnh.length ? ((await payload.find({ collection: "media", where: { id: { in: idAnh } }, limit: idAnh.length, depth: 0, overrideAccess: true, req })).docs as unknown as { id: number | string; alt?: string; nguon_anh?: string }[]) : [];
  const alt = Object.fromEntries(anh.filter((a) => !(ANH_VE.test(a.alt ?? "") && !en)).map((a) => [String(a.id), a.alt ?? ""]));
  const kq = doiNam(bai, tu, den, alt);
  const data = kq.data as Record<string, unknown> & { tieu_de: string };

  // Bỏ năm khỏi đường dẫn; trùng bài khác thì giữ đường dẫn cũ. Link cũ tự chuyển hướng (slug_cu) khi xuất bản.
  const slug = slugBoNam(bai.slug, tu);
  if (slug !== bai.slug) {
    const co = await payload.count({ collection: "bai-viet", overrideAccess: true, req, trash: true, where: { and: [{ id: { not_equals: bai.id } }, { or: [{ slug: { equals: slug } }, { slug_cu: { in: [slug] } }] }] } });
    if (!co.totalDocs) data.slug = slug;
  }
  // Ảnh do CMS vẽ có in tiêu đề → vẽ lại; ảnh khác nói về năm cũ thì nhắc thay.
  const bia = anh.find((a) => a.id === maAnh(bai.anh_bia));
  const biaCu = bia && (bia.nguon_anh === NGUON_ANH || (bia.alt ?? "").includes(String(tu)));
  if (biaCu && !en) {
    const v = await veLaiAnh(payload, { ...bai, ...data, slug: data.slug ?? bai.slug }, data.noi_dung as { root: Nut } as never);
    data.anh_bia = v.bia;
    const m = data.meta as { image?: unknown } | undefined;
    if (m && maAnh(m.image) === bia.id) m.image = v.bia;
  } else if (biaCu) kq.can_doc.push({ cho: "Ảnh bìa", ly_do: `ảnh có chữ ${tu}, thay ảnh mới` });

  const ds = (await payload.find({ collection: "bai-viet", overrideAccess: true, req, limit: 0, pagination: false, depth: 0, select: { tieu_de: true, slug: true, tu_khoa_chinh: true, ngon_ngu: true },
    where: { and: [{ _status: { equals: "published" } }, { id: { not_equals: bai.id } }, { ngon_ngu: { equals: en ? "en" : "vi" } }] } })).docs as never[];
  const trung = trungYDinh({ tieu_de: data.tieu_de, slug: String(data.slug ?? bai.slug), tu_khoa_chinh: data.tu_khoa_chinh as string, ngon_ngu: en ? "en" : "vi" }, ds);
  if (trung) kq.can_doc.push({ cho: "Từ khoá", ly_do: `trùng ý với ${trung.chu}, cân nhắc gộp hai bài` });

  const ghi = [`CMS-14: máy soạn bản ${den} từ bài ${tu}, đổi ${kq.da_doi} chỗ (năm, can chi, ngày âm).`,
    ...(kq.lech_lich ? [`Bài cũ ghi lệch ${kq.lech_lich} mốc tháng âm, bản này đã dùng ngày đúng theo lịch Việt Nam.`] : []),
    ...(kq.can_doc.length ? [`Cần đọc lại ${kq.can_doc.length} chỗ:`, ...kq.can_doc.map((x) => `- ${x.cho}: ${x.ly_do}`)] : ["Không có đoạn nào máy ngờ, vẫn nên đọc lướt trước khi xuất bản."])].join("\n");
  await payload.update({ collection: "bai-viet", id: bai.id, draft: true, overrideAccess: false, user: req.user, req,
    data: { ...data, _status: "draft", trang_thai_duyet: "dang_viet", ghi_chu_duyet: ghi } as never });
  return { id: bai.id, tu, den, da_doi: kq.da_doi, lech_lich: kq.lech_lich, can_doc: kq.can_doc };
}

// Lexical → HTML phía CMS (web nhận HTML trong trường noi_dung_html, rồi lọc lại bằng allowlist ở web/lib/cms-html.ts).
import { AsyncLocalStorage } from "node:async_hooks";
import { LinkHTMLConverterAsync, type HTMLConvertersFunctionAsync } from "@payloadcms/richtext-lexical/html-async";
import type { Field } from "payload";
import { CONG_CU } from "../blocks";
import { htmlSoLieu } from "../so-lieu/index.ts";
import { giayBatDau, maYoutube } from "./video";

const thoat = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (c) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const doan = (s: unknown) => thoat(s).split(/\n{2,}/).map((p) => `<p>${p.replace(/\n/g, "<br>")}</p>`).join("");

const TEN_GHI_CHU: Record<string, string> = { luu_y: "Lưu ý", meo: "Mẹo", tu_soi: "Tự soi", tom_tat: "Tóm tắt" };
const TEN_GHI_CHU_EN: Record<string, string> = { luu_y: "Note", meo: "Tip", tu_soi: "Self-reflection", tom_tat: "Summary" };
const CONG_CU_EN: Record<string, string> = {
  "/than-so": "/en/numerology",
  "/hom-nay": "/en/today",
  "/hop-doi": "/en/compatibility",
  "/tu-vi": "/en/zi-wei-dou-shu",
  "/bat-tu": "/en/bazi",
  "/kinh-dich": "/en/i-ching",
  "/phong-thuy": "/en/feng-shui",
};

const nguCanhNgonNgu = new AsyncLocalStorage<"vi" | "en">();
export const ngonNguHtmlHienTai = (): "vi" | "en" => nguCanhNgonNgu.getStore() ?? "vi";

export function voiNgonNguHtml<T>(ngonNgu: unknown, fn: () => T): T {
  return nguCanhNgonNgu.run(ngonNgu === "en" ? "en" : "vi", fn);
}

/** Bọc mọi hook của lexicalHTMLField để truyền đúng ngôn ngữ của tài liệu/locale vào converter khi render HTML. */
export function bocTruongHtml(
  field: Field,
  layNgonNgu: (args: { data?: Record<string, unknown>; siblingData?: Record<string, unknown>; req?: { locale?: string } }) => "vi" | "en",
): Field {
  const f = field as unknown as { hooks?: Record<string, Array<(args: Record<string, unknown>) => unknown>> };
  if (!f.hooks) return field;
  const hooksMoi: Record<string, Array<(args: Record<string, unknown>) => unknown>> = {};
  for (const [k, ds] of Object.entries(f.hooks)) {
    if (!Array.isArray(ds)) continue;
    hooksMoi[k] = ds.map((h) => (args: Record<string, unknown>) => voiNgonNguHtml(layNgonNgu(args as never), () => h(args)));
  }
  return { ...(field as unknown as Record<string, unknown>), hooks: hooksMoi } as unknown as Field;
}

type AnhDoc = { url?: string; alt?: string; chu_thich?: string; mimeType?: string; width?: number; height?: number;
  sizes?: Record<string, { url?: string | null; width?: number | null; height?: number | null }> };

export function taoBoChuyenHtml(ngonNgu?: "vi" | "en"): HTMLConvertersFunctionAsync {
  const nn = () => ngonNgu ?? ngonNguHtmlHienTai();
  return ({ defaultConverters }) => ({
    ...defaultConverters,
    // Ảnh trong bài: <figure><img srcset (nhỏ/vừa/gốc)> + chú thích. Không dùng <picture> mặc định của Payload
    // (nó đưa cả cỡ "og" đã cắt 1200×630 vào, màn hình nhỏ sẽ thấy ảnh bị cắt).
    upload: async ({ node, populate }: { node: { value: unknown; relationTo: string; fields?: { alt?: string } };
      populate?: (a: { collectionSlug: string; id: number | string }) => Promise<unknown> }) => {
      let doc = node.value as AnhDoc | number | string | undefined;
      if ((typeof doc === "number" || typeof doc === "string") && populate) {
        doc = (await populate({ collectionSlug: node.relationTo, id: doc })) as AnhDoc | undefined;
      }
      if (!doc || typeof doc !== "object" || !doc.url || !String(doc.mimeType ?? "").startsWith("image")) return "";
      const co = [doc.sizes?.nho, doc.sizes?.vua, doc.sizes?.lon, { url: doc.url, width: doc.width }]
        .filter((c): c is { url: string; width: number } => Boolean(c && c.url && c.width));
      const rong = new Set<number>();
      const nguon = co.filter((c) => !rong.has(c.width) && rong.add(c.width)).map((c) => `${thoat(c.url)} ${c.width}w`);
      const alt = thoat(node.fields?.alt || doc.alt || "");
      const img = `<img src="${thoat(doc.sizes?.vua?.url || doc.url)}"${nguon.length > 1 ? ` srcset="${nguon.join(", ")}" sizes="(max-width: 768px) 100vw, 768px"` : ""} alt="${alt}"${doc.width && doc.height ? ` width="${doc.width}" height="${doc.height}"` : ""}>`;
      return `<figure>${img}${doc.chu_thich ? `<figcaption>${thoat(doc.chu_thich)}</figcaption>` : ""}</figure>`;
    },
    blocks: {
      so_lieu: ({ node }: { node: { fields: unknown } }) => htmlSoLieu(node.fields as { ma?: unknown; kieu?: unknown }, nn()),
      ghi_chu: ({ node }: { node: { fields: unknown } }) => {
        const f = node.fields as { kieu?: string; tieu_de?: string; noi_dung?: string };
        const en = nn() === "en";
        const tenBang = en ? TEN_GHI_CHU_EN : TEN_GHI_CHU;
        const kieu = tenBang[f.kieu ?? ""] ? f.kieu! : "luu_y";
        return `<aside class="hbt-ghi-chu hbt-ghi-chu-${kieu}"><p class="hbt-ghi-chu-tieu-de">${thoat(f.tieu_de || tenBang[kieu])}</p>${doan(f.noi_dung)}</aside>`;
      },
      keu_goi: ({ node }: { node: { fields: unknown } }) => {
        const f = node.fields as { cong_cu?: string; loi_moi?: string; nut?: string };
        const cc = CONG_CU.find((c) => c.value === f.cong_cu);
        if (!cc) return "";
        const en = nn() === "en";
        const href = en ? (CONG_CU_EN[cc.value] ?? cc.value) : cc.value;
        const nut = en ? (!f.nut || f.nut === "Xem của tôi" ? "See mine" : f.nut) : (f.nut || "Xem của tôi");
        return `<aside class="hbt-keu-goi"><p>${thoat(f.loi_moi)}</p><p><a href="${href}">${thoat(nut)}</a></p></aside>`;
      },
      trich_dan: ({ node }: { node: { fields: unknown } }) => {
        const f = node.fields as { cau?: string; nguon?: string; dich_nghia?: string };
        return `<figure class="hbt-trich-dan"><blockquote>${doan(f.cau)}</blockquote><figcaption>${thoat(f.nguon)}</figcaption>${f.dich_nghia ? `<div class="hbt-dich-nghia">${doan(f.dich_nghia)}</div>` : ""}</figure>`;
      },
      video: ({ node }: { node: { fields: unknown } }) => {
        const f = node.fields as { url?: string; tieu_de?: string; chu_thich?: string };
        const ma = maYoutube(f.url);
        if (!ma) return "";
        const t = giayBatDau(f.url);
        // Link Shorts (video dọc) → khung dọc 9:16 (web: lớp hbt-video-doc), tránh viền đen hai bên trong khung ngang.
        const doc = /youtube\.com\/shorts\//.test(String(f.url ?? ""));
        return `<figure class="hbt-video${doc ? " hbt-video-doc" : ""}"><iframe src="https://www.youtube-nocookie.com/embed/${ma}${t ? `?start=${t}` : ""}" title="${thoat(f.tieu_de || "Video")}" loading="lazy" allowfullscreen></iframe>${f.chu_thich ? `<figcaption>${thoat(f.chu_thich)}</figcaption>` : ""}</figure>`;
      },
    },
    // Link nội bộ tới bài khác trong CMS → /blog/{slug} (vi) hoặc /en/blog/{slug} (en).
    ...LinkHTMLConverterAsync({
      internalDocToHref: (({ linkNode, populate }: {
        linkNode: { fields: { doc?: { relationTo?: string; value?: unknown } } };
        populate?: (a: { collectionSlug: string; id: number | string }) => Promise<unknown>;
      }) => linkNoiBo({ linkNode, populate, ngonNgu })) as never,
    }),
  });
}

export const boChuyenHtml: HTMLConvertersFunctionAsync = taoBoChuyenHtml();

/** Link nội bộ (chọn bài trong CMS) → đường dẫn trên web. */
export async function linkNoiBo({ linkNode, populate, ngonNgu }: {
  linkNode: { fields: { doc?: { relationTo?: string; value?: unknown } } };
  populate?: (a: { collectionSlug: string; id: number | string }) => Promise<unknown>;
  ngonNgu?: "vi" | "en";
}): Promise<string> {
  const d = linkNode.fields.doc;
  if (!d) return "#";
  let v = d.value as { slug?: string; ngon_ngu?: string } | number | string | undefined;
  if ((typeof v === "number" || typeof v === "string") && populate && d.relationTo) {
    v = (await populate({ collectionSlug: d.relationTo, id: v })) as { slug?: string; ngon_ngu?: string } | undefined;
  }
  const slug = v && typeof v === "object" ? v.slug : undefined;
  if (!slug) return "#";
  const laEn = (v && typeof v === "object" && v.ngon_ngu === "en") || (ngonNgu ?? ngonNguHtmlHienTai()) === "en";
  return d.relationTo === "bai-viet" ? `${laEn ? "/en" : ""}/blog/${slug}` : "#";
}

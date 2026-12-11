// BLOG-EN — một bài blog tiếng Anh (CMS, ngon_ngu = en). Bố cục như bài Việt (BaiCms): H1 → sapo → ngày / phút đọc → ảnh bìa →
// Quick answer → mục lục dính → thân bài (HTML CMS lọc lại ở web) → FAQ (FAQPage) → Sources → chữ ký → CTA công cụ bản Anh
// của đúng môn → bài cùng chủ đề. Chữ ký theo EEAT-1 / BM-1 / DX-1: chưa thẩm định = ban biên tập (author = Organization);
// chỉ khi CMS ghi tác giả / thẩm định (có ngày) mới đứng tên người. Không chữ Việt trong thuộc tính (e2e/en-visual-gate).
import Lien from "@/components/khung/Lien";
import { ArrowRight, BookOpen, CalendarDays, Clock, Eye, ShieldCheck } from "lucide-react";
import { JsonLd } from "@/components/seo/JsonLd";
import { KhungBaiDoc, MucLucGon, THAN_BAI_ID } from "@/components/blog/KhungBaiDoc";
import { MocDocXong } from "@/components/khung/MocDocXong";
import { nguoiKy } from "@/components/blog/KhungKyBai";
import { CHU_DE_EN, duongBaiEn, duongChuDeEn, ngayEn, phutDocEn } from "@/lib/blog-en-chu-de";
import { mangBaiEn, type BaiEn as Bai, type BaiEnTomTat } from "@/lib/blog-en";
import { anhCms, srcSetCms, SIZES_ANH_BAI, cacChuyenMuc, KIEU_LD, type NguoiCms, type TinhNangCms } from "@/lib/cms";
import { locHtmlCms } from "@/lib/cms-html";
import { CHUYEN_GIA, idChuyenGia } from "@/lib/chuyen-gia";
import { banAnh } from "@/lib/duong-en";
import { ldDuongDanEn } from "@/lib/en/seo";
import { ldThucThe, siteUrl, urlDayDu, type MangAnh } from "@/lib/seo";
import nf from "@/app/blog/notfair-article.module.css";
import st from "@/app/blog/cms-bai.module.css";

const NHAN_LOAI_EN = { bai_viet: "Article", tin_tuc: "News", huong_dan: "Guide" } as const;

/** Tên tiếng Anh của người ký (chuyên gia nội bộ → tên không dấu như trang About; người ngoài → tên CMS). */
const tenEn = (n: NguoiCms) => (n.slug === "duc-luan" ? "Duc Luan" : n.ten);

function ldNguoiEn(n: NguoiCms) {
  const cg = n.slug ? CHUYEN_GIA[n.slug] : undefined;
  if (cg) return { "@type": "Person", "@id": idChuyenGia(cg.slug), name: tenEn(n) };
  return { "@type": "Person", name: n.ten, ...(n.trang_ho_so ? { url: urlDayDu(n.trang_ho_so) } : {}), ...(n.lien_ket?.length ? { sameAs: n.lien_ket.map((l) => l.url) } : {}) };
}

export function BaiEn({ bai, tn, lienQuan, nhap, slugVi }: {
  bai: Bai; tn: TinhNangCms; lienQuan: BaiEnTomTat[]; nhap: boolean; /** bài Việt tương ứng (hreflang) */ slugVi: string | null;
}) {
  const duong = duongBaiEn(bai.slug);
  const { html, mucLuc } = locHtmlCms(bai.noi_dung_html);
  const anh = anhCms(bai.anh_bia, "vua");
  const anhOg = anhCms(bai.meta?.image ?? bai.anh_bia, "og");
  const ky = nguoiKy(bai);
  const hd = (bai.hoi_dap ?? []).filter((h) => h.cau_hoi && h.tra_loi);
  const nguon = (bai.nguon ?? []).filter((n) => n.ten);
  const mang = mangBaiEn(bai);
  const cd = CHU_DE_EN[mang];
  const loai = bai.loai_bai ?? "bai_viet";
  const cm = cacChuyenMuc(bai)[0];
  const phut = phutDocEn(bai.noi_dung_html);
  const xb = ngayEn(bai.publishedAt), sua = ngayEn(bai.updatedAt);
  const congCu = banAnh(cd.congCu);
  const kienThuc = cd.kienThuc.map(([vi, ten]) => ({ ten, href: banAnh(vi) })).filter((x): x is { ten: string; href: string } => Boolean(x.href));
  const duongVi = slugVi ? `/blog/${slugVi}` : null;
  const soTu = html.replace(/<[^>]+>/g, " ").trim().split(/\s+/).filter(Boolean).length;

  return (
    <KhungBaiDoc mucLuc={tn.muc_luc ? mucLuc : []} tieuDe={bai.tieu_de} nguon="cms" phut={phut} en
      ben={congCu ? (
        <div className="rounded-2xl border border-gold/30 bg-gold/5 p-4 text-sm">
          <p className="font-medium text-fg">{cd.ten}</p>
          <p className="mt-1 text-fg-muted">{cd.cta.loi}</p>
          <Lien href={congCu} className="mt-3 inline-flex items-center gap-1 text-gold hover:underline">{cd.cta.nut} <ArrowRight className="size-3.5" aria-hidden /></Lien>
        </div>
      ) : undefined}>
    <article data-mang-bai={mang} lang="en">
      {!nhap && <JsonLd data={{
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": KIEU_LD[loai] ?? "BlogPosting",
            "@id": `${urlDayDu(duong)}#bai`,
            headline: bai.tieu_de,
            ...(bai.meta?.description || bai.mo_ta_ngan ? { description: bai.meta?.description || bai.mo_ta_ngan } : {}),
            ...(anhOg ? { image: { "@type": "ImageObject", url: anhOg.src, width: anhOg.w, height: anhOg.h } } : {}),
            inLanguage: "en",
            ...(bai.publishedAt ? { datePublished: bai.publishedAt } : {}),
            dateModified: bai.updatedAt,
            mainEntityOfPage: urlDayDu(duong),
            author: ky ? ldNguoiEn(ky.n) : { "@id": `${siteUrl()}/#to-chuc` },
            ...(ky?.vai === "tham_dinh" ? { reviewedBy: ldNguoiEn(ky.n) } : {}),
            publisher: { "@id": `${siteUrl()}/#to-chuc` },
            isPartOf: { "@id": `${urlDayDu("/en/blog")}#blog` },
            articleSection: cd.ten,
            ...(cd.thucThe ? { about: ldThucThe(cd.thucThe as MangAnh) } : {}),
            ...(bai.tu_khoa_chinh || bai.the?.length ? { keywords: [bai.tu_khoa_chinh, ...(bai.tu_khoa_phu ?? []), ...(bai.the ?? [])].filter(Boolean).join(", ") } : {}),
            ...(nguon.length ? { citation: nguon.map((n) => (n.url ? { "@type": "CreativeWork", name: n.ten, url: n.url } : n.ten)) } : {}),
            // GEO: nối hai bản ngôn ngữ — AI / Google biết bài này là bản tiếng Anh của bài Việt nào.
            ...(duongVi ? { translationOfWork: { "@id": `${urlDayDu(duongVi)}#bai`, url: urlDayDu(duongVi), inLanguage: "vi-VN" } } : {}),
            wordCount: soTu,
            timeRequired: `PT${phut}M`,
          },
          ...(hd.length ? [{ "@type": "FAQPage", inLanguage: "en", mainEntity: hd.map((h) => ({ "@type": "Question", name: h.cau_hoi, acceptedAnswer: { "@type": "Answer", text: h.tra_loi } })) }] : []),
        ],
      }} />}
      {!nhap && <JsonLd data={ldDuongDanEn([{ ten: "Blog", duong: "/en/blog" }, { ten: cd.ten, duong: duongChuDeEn(mang) }, { ten: bai.tieu_de, duong }])} />}

      {nhap && (
        <div role="status" data-testid="dang-xem-nhap" className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gold/50 bg-gold/10 p-4 text-sm">
          <span className="inline-flex items-center gap-2"><Eye className="size-4" aria-hidden /> Previewing a <b>draft</b>: readers cannot see this version yet.</span>
          <a href={`/api/cms/thoat-xem-truoc?slug=${bai.slug}`} className="text-gold underline">Exit preview</a>
        </div>
      )}

      <nav aria-label="Breadcrumb" className="text-xs text-fg-faint">
        <ol className="flex flex-wrap gap-1.5">
          <li><Lien href="/en/blog" className="hover:text-fg">Blog</Lien> ›</li>
          <li>{cm ? <Lien href={`/en/blog/category/${cm.slug}`} className="hover:text-fg">{cm.ten}</Lien> : <Lien href={duongChuDeEn(mang)} className="hover:text-fg">{cd.ten}</Lien>}</li>
        </ol>
      </nav>
      {loai !== "bai_viet" && <p className="mt-4"><span className="rounded-full bg-gold/15 px-2.5 py-0.5 text-xs font-medium text-gold">{NHAN_LOAI_EN[loai]}</span></p>}

      <h1 className="mt-4 text-3xl leading-tight sm:text-5xl">{bai.tieu_de}</h1>
      {bai.mo_ta_ngan && <p className="mt-4 text-lg text-fg-muted">{bai.mo_ta_ngan}</p>}

      <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-fg-faint">
        {xb && <span className="inline-flex items-center gap-1"><CalendarDays className="size-3.5" aria-hidden />Published <time dateTime={bai.publishedAt!}>{xb}</time></span>}
        {sua && sua !== xb && <span>· Updated <time dateTime={bai.updatedAt}>{sua}</time></span>}
        <span className="inline-flex items-center gap-1"><Clock className="size-3.5" aria-hidden />{phut} min read</span>
        {duongVi && <Lien href={duongVi} hrefLang="vi" className="underline underline-offset-2 hover:text-fg" data-testid="doc-ban-viet">Read in Vietnamese</Lien>}
      </div>

      {bai.tra_loi_nhanh && (
        <section aria-label="Quick answer" className="mt-6 rounded-2xl border border-gold/30 bg-gold/5 p-5" data-testid="tra-loi-nhanh">
          <p className="eyebrow">Quick answer</p>
          <p className="mt-2 leading-relaxed text-fg">{bai.tra_loi_nhanh}</p>
        </section>
      )}
      {anh && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={anh.src} alt={anh.alt || bai.tieu_de} width={anh.w} height={anh.h} srcSet={srcSetCms(bai.anh_bia)} sizes={SIZES_ANH_BAI} fetchPriority="high" className="anh-sang mt-6 aspect-video w-full rounded-2xl object-cover" />
      )}

      {tn.muc_luc && <MucLucGon mucLuc={mucLuc} tieuDe={bai.tieu_de} phut={phut} en />}

      <div id={THAN_BAI_ID} className={`mt-8 ${nf.articleContent} ${st.noiDung}`} dangerouslySetInnerHTML={{ __html: html }} />
      {!nhap && <MocDocXong moDun="blog" them={{ mang, ngon_ngu: "en" }} />}

      {hd.length > 0 && (
        <section aria-labelledby="faq" className="mt-12">
          <h2 id="faq" className="text-2xl">Frequently asked questions</h2>
          <div className="mt-4 space-y-3">
            {hd.map((h) => (
              <details key={h.cau_hoi} className="group rounded-2xl border border-line/70 p-4 open:border-gold/40">
                <summary className="cursor-pointer list-none font-medium text-fg marker:hidden">{h.cau_hoi}</summary>
                <p className="mt-2 whitespace-pre-line text-fg-muted">{h.tra_loi}</p>
              </details>
            ))}
          </div>
        </section>
      )}

      {nguon.length > 0 && (
        <section aria-labelledby="sources" className="mt-10 text-sm text-fg-muted">
          <h2 id="sources" className="text-lg text-fg">Sources</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            {nguon.map((n) => <li key={n.ten}>{n.url ? <a href={n.url} rel="noopener noreferrer" target="_blank" className="underline underline-offset-2">{n.ten}</a> : n.ten}</li>)}
          </ul>
        </section>
      )}

      <KyBaiEn ky={ky} ngayThamDinh={bai.ngay_tham_dinh} coNguon={nguon.length > 0} />

      {tn.keu_goi_cong_cu && congCu && (
        <section aria-labelledby="cta-en" className="mt-12 rounded-3xl border border-gold/30 bg-gradient-to-br from-gold/10 to-transparent p-6 sm:p-8" data-testid="cta-blog-en">
          <h2 id="cta-en" className="text-2xl">{cd.cta.tieuDe}</h2>
          <p className="mt-2 text-fg-muted">{cd.cta.loi}</p>
          <Lien href={congCu} className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-full bg-gold px-5 font-medium text-[rgb(var(--gold-fg))] hover:opacity-90"
            data-cta="blog_en" data-den={congCu}>{cd.cta.nut} <ArrowRight className="size-4" aria-hidden /></Lien>
          {kienThuc.length > 0 && (
            <p className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-sm">
              <span className="text-fg-faint">Learn more:</span>
              {kienThuc.map((x) => <Lien key={x.href} href={x.href} className="text-gold hover:underline">{x.ten}</Lien>)}
            </p>
          )}
        </section>
      )}

      {tn.bai_lien_quan && lienQuan.length > 0 && (
        <section aria-labelledby="related" className="mt-12">
          <h2 id="related" className="text-2xl">Related articles</h2>
          <ul className="mt-4 grid gap-3 sm:grid-cols-3">
            {lienQuan.map((b) => (
              <li key={b.slug}>
                <Lien href={duongBaiEn(b.slug)} className="glass block h-full rounded-2xl p-4 text-sm hover:border-gold/50">
                  <span className="font-medium text-fg">{b.tieu_de}</span>
                  {b.mo_ta_ngan && <span className="mt-1 line-clamp-2 block text-fg-faint">{b.mo_ta_ngan}</span>}
                </Lien>
              </li>
            ))}
          </ul>
        </section>
      )}

      <footer className="mt-10 border-t border-line/60 pt-5 text-xs leading-relaxed text-fg-faint">
        <p>This article is cultural reference for self-reflection, not a prediction of fate and not a substitute for medical, legal or financial advice.</p>
        <Lien href="/en/blog" className="mt-2 inline-block text-gold hover:underline">← All articles</Lien>
      </footer>
    </article>
    </KhungBaiDoc>
  );
}

/** Chữ ký cuối bài (bản Anh của KhungKyBai): <details> thuần HTML, thu gọn 2 dòng. "with sources listed" CHỈ khi bài có mục
 *  Sources (audit BLOG-EN 3.3: lời hứa trên trang phải khớp nội dung). */
function KyBaiEn({ ky, ngayThamDinh, coNguon }: { ky: ReturnType<typeof nguoiKy>; ngayThamDinh?: string | null; coNguon: boolean }) {
  const ngay = ngayEn(ngayThamDinh);
  const dong = ky?.vai === "tac_gia" ? <>Written by <b className="font-medium text-fg">{tenEn(ky.n)}</b></>
    : ky?.vai === "tham_dinh" ? <>Prepared by the Hieuban editorial team · Reviewed by <b className="font-medium text-fg">{tenEn(ky.n)}</b>{ngay ? ` on ${ngay}` : ""}</>
    : <>Prepared by the Hieuban editorial team · Published under editor-in-chief <b className="font-medium text-fg">Duc Luan</b></>;
  const Icon = ky?.vai === "tham_dinh" ? ShieldCheck : BookOpen;
  return (
    <details className="group mt-10 rounded-2xl border border-line/70 bg-surface/40 p-4 text-sm" data-testid="ky-bai-en">
      <summary className="flex min-h-11 cursor-pointer list-none items-start gap-3 marker:hidden">
        <Icon className="mt-0.5 size-5 shrink-0 text-gold" aria-hidden />
        <span className="text-fg-muted">{dong}<span className="mt-1 block text-xs text-gold">About this article ⌄</span></span>
      </summary>
      <div className="mt-3 space-y-2 pl-8 text-fg-muted">
        <p>{ky?.vai === "tham_dinh" ? "Reviewed by a named expert, who checked the content against the classical sources." : ky?.vai === "tac_gia" ? "Written by the named expert." : `Compiled from classical texts and reference books${coNguon ? ", with the sources listed above" : ""}. Not yet reviewed by a named expert.`}</p>
        <p>Every calculation on Hieuban comes from one deterministic engine; language models only smooth the wording and never add facts. <Lien href="/en/about" className="text-gold hover:underline">Our method and sources</Lien>.</p>
      </div>
    </details>
  );
}

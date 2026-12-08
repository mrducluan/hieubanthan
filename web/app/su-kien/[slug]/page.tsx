// CMS-3 — trang đích /su-kien/{slug}: ban biên tập ghép khối trong CMS (Trang đích) — chiến dịch mời bạn, dịp lễ,
// mùa thi… không cần sửa code. Hết hạn → báo đã kết thúc + noindex. Schema WebPage (+ FAQPage nếu có khối hỏi đáp).
// Bản Anh (/en/events/{slug}): đọc CMS với `ngonNgu: "en"` (locale=en&fallback-locale=none), không rơi về chữ Việt.
import type { Metadata } from "next";
import Link from "@/components/khung/Lien";
import { notFound } from "next/navigation";
import { ArrowRight, Gift } from "lucide-react";
import { JsonLd } from "@/components/seo/JsonLd";
import { KhoiTrangDichView } from "@/components/trang-dich/KhoiTrangDich";
import { HinhMang, type KieuMang } from "@/components/minh-hoa/TrangTri";
import { anhCms, baiMoiCms, daHetHan, duongLienKet, trangDichCms, type BaiCmsTomTat, type KhoiTrangDich } from "@/lib/cms";
import { duongBlog } from "@/lib/blog-gop";
import { lopCot } from "@/lib/the-lap";
import { catMoTa, goiLd, ldDuongDan, ldHoiDap, metaTrang, urlDayDu } from "@/lib/seo";
import { ldDuongDanEn, metaEn, TEN_SITE_EN, themHreflangVi, tieuDeVua } from "@/lib/en/seo";
import { ngonNguMayChu } from "@/lib/ngon-ngu-may-chu";
import { CHU_BLOG_EN, duongBlogTheo } from "@/lib/chu/blog-en";

type Props = { params: Promise<{ slug: string }> };

const KIEU_CONG_CU: Record<string, KieuMang> = {
  than_so: "than-so", hom_nay: "than-so", hop_doi: "than-so",
  tu_vi: "tu-vi", bat_tu: "bat-tu", kinh_dich: "kinh-dich", phong_thuy: "phong-thuy",
};

async function KhoiTrangDichEn({ k, h1 }: { k: KhoiTrangDich; h1: boolean }) {
  const E = CHU_BLOG_EN.events;
  switch (k.blockType) {
    case "dau_trang": {
      const anh = anhCms(k.anh, "vua");
      const link = k.nut_link ? duongLienKet({ nhan: "", loai: "duong_dan", duong_dan: k.nut_link }, "en") : null;
      const T = h1 ? "h1" : "h2";
      return (
        <section className="grid items-center gap-8 md:grid-cols-[1.2fr_1fr]" data-khoi="dau_trang">
          <div>
            {k.nhan && <p className="eyebrow">{k.nhan}</p>}
            <T className="mt-3 text-4xl leading-tight sm:text-5xl">{k.tieu_de}</T>
            {k.mo_ta && <p className="mt-4 max-w-xl text-lg text-fg-muted">{k.mo_ta}</p>}
            {link && k.nut_chu && (
              <Link href={link} className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-full bg-gold px-6 font-medium text-bg transition-transform hover:-translate-y-0.5">
                {k.nut_chu} <ArrowRight className="size-4" aria-hidden />
              </Link>
            )}
          </div>
          {anh && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={anh.src} alt={anh.alt || k.tieu_de} width={anh.w} height={anh.h} className="aspect-video w-full rounded-3xl object-cover" />
          )}
        </section>
      );
    }
    case "cong_cu": {
      const items = k.ds.map((ma) => (E.tools[ma] ? { ma, ...E.tools[ma]!, kieu: KIEU_CONG_CU[ma] ?? "than-so" } : null)).filter(Boolean);
      if (!items.length) return null;
      return (
        <section data-khoi="cong_cu">
          {k.tieu_de && <h2 className="text-2xl">{k.tieu_de}</h2>}
          <div className={`mt-5 grid gap-3 ${lopCot(items.length, 4)}`}>
            {items.map((c) => (
              <Link key={c!.href} href={c!.href} className="glass group flex flex-col rounded-2xl p-4 hover:border-gold/50 sm:p-5">
                <HinhMang kieu={c!.kieu} className="h-12 self-start" />
                <p className="mt-3 font-serif text-lg">{c!.ten}</p>
                <p className="mt-1 text-sm text-fg-muted">{c!.mo}</p>
              </Link>
            ))}
          </div>
        </section>
      );
    }
    case "bai_viet": {
      const chon = (k.bai ?? []).filter((b): b is BaiCmsTomTat => typeof b === "object" && !!b?.slug && b.ngon_ngu === "en");
      const ds = chon.length ? chon : await baiMoiCms(k.mang && k.mang !== "tat_ca" ? k.mang : null, Math.max(1, Math.min(6, k.so_bai ?? 3)), "en");
      if (!ds.length) return null;
      return (
        <section data-khoi="bai_viet">
          <h2 className="text-2xl">{k.tieu_de || E.articlesFallbackTitle}</h2>
          <ul className={`mt-5 grid gap-4 ${lopCot(ds.length, 3)}`}>
            {ds.map((b) => {
              const a = anhCms(b.anh_bia, "nho") ?? anhCms(b.anh_bia, "vua");
              return (
                <li key={b.slug}>
                  <Link href={duongBlogTheo("en", duongBlog(b.slug))} className="glass flex h-full flex-col overflow-hidden rounded-2xl hover:border-gold/50">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {a && <img src={a.src} alt={a.alt || b.tieu_de} width={a.w} height={a.h} loading="lazy" className="aspect-video w-full object-cover" />}
                    <span className="p-4 font-serif text-lg leading-snug">{b.tieu_de}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      );
    }
    case "hoi_dap":
      return (
        <section data-khoi="hoi_dap">
          <h2 className="text-2xl">{k.tieu_de || E.faqFallbackTitle}</h2>
          <div className="mt-4 space-y-3">
            {k.ds.map((h) => (
              <details key={h.cau_hoi} className="glass rounded-2xl p-4 open:border-gold/40">
                <summary className="cursor-pointer font-medium">{h.cau_hoi}</summary>
                <p className="mt-2 whitespace-pre-line text-fg-muted">{h.tra_loi}</p>
              </details>
            ))}
          </div>
        </section>
      );
    case "loi_moi":
      return (
        <section data-khoi="loi_moi" className="glass vach-sang flex flex-col items-start gap-4 rounded-3xl p-6 sm:flex-row sm:items-center sm:p-8">
          <Gift className="size-10 shrink-0 text-gold" aria-hidden />
          <div className="flex-1">
            <h2 className="text-2xl">{k.tieu_de}</h2>
            {k.mo_ta && <p className="mt-1 text-fg-muted">{k.mo_ta}</p>}
          </div>
          <Link href="/en/compatibility" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-gold px-6 font-medium text-bg">
            {k.nut_chu || E.inviteFallbackBtn}
          </Link>
        </section>
      );
    case "van_ban":
      return (
        <section data-khoi="van_ban" className="max-w-3xl">
          {k.tieu_de && <h2 className="text-2xl">{k.tieu_de}</h2>}
          <div className="mt-3 space-y-3 leading-relaxed text-fg-muted">
            {k.noi_dung.split(/\n\s*\n/).map((d, i) => <p key={i} className="whitespace-pre-line">{d.trim()}</p>)}
          </div>
        </section>
      );
    default:
      return null;
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const [{ ngonNgu }, p] = await Promise.all([ngonNguMayChu(), params]);
  const en = ngonNgu === "en";
  const t = await trangDichCms(p.slug, ngonNgu);
  if (!t) return { title: en ? CHU_BLOG_EN.notFound : "Không tìm thấy", robots: { index: false } };
  const duongVi = `/su-kien/${t.slug}`;
  const anh = anhCms(t.anh_chia_se, "og");
  if (en) {
    return metaEn({
      title: tieuDeVua([`${t.tieu_de} · ${TEN_SITE_EN}`, t.tieu_de]),
      description: t.mo_ta_seo || t.tieu_de,
      path: duongBlogTheo("en", duongVi),
      vi: duongVi,
      noindex: Boolean(t.noindex || daHetHan(t)),
      anh: anh?.src,
    });
  }
  const m = metaTrang({ tieuDe: t.tieu_de, moTa: t.mo_ta_seo || t.tieu_de, duong: duongVi });
  return themHreflangVi({
    ...m,
    ...(anh ? { openGraph: { ...m.openGraph, images: [anh.src] }, twitter: { ...m.twitter, images: [anh.src] } } : {}),
    ...(t.noindex || daHetHan(t) ? { robots: { index: false, follow: true } } : {}),
  }, duongVi);
}

export default async function Page({ params }: Props) {
  const [{ ngonNgu }, p] = await Promise.all([ngonNguMayChu(), params]);
  const en = ngonNgu === "en";
  const t = await trangDichCms(p.slug, ngonNgu);
  if (!t) notFound();
  const duongVi = `/su-kien/${t.slug}`;
  const duong = duongBlogTheo(ngonNgu, duongVi);
  const khoi = t.khoi ?? [];
  const coH1 = khoi[0]?.blockType === "dau_trang";
  const hd = khoi.flatMap((k) => (k.blockType === "hoi_dap" ? k.ds.map((x) => ({ hoi: x.cau_hoi, dap: x.tra_loi })) : []));
  return (
    <div className="mx-auto max-w-5xl space-y-14" data-testid="trang-dich">
      <JsonLd data={goiLd(
        {
          "@type": "WebPage", name: t.tieu_de, description: catMoTa(t.mo_ta_seo || t.tieu_de),
          url: urlDayDu(duong), inLanguage: en ? "en" : "vi-VN", dateModified: t.updatedAt,
        },
        en
          ? ldDuongDanEn([{ ten: t.tieu_de, duong }])
          : ldDuongDan([{ ten: "Trang chủ", duong: "/" }, { ten: t.tieu_de, duong: duongVi }]),
        ...(hd.length ? [ldHoiDap(hd)] : []),
      )} />
      {daHetHan(t) && (
        <p role="status" className="rounded-2xl border border-line p-4 text-fg-muted" data-testid="da-ket-thuc">
          {en
            ? <>{CHU_BLOG_EN.events.expiredPrefix} <Link href="/en/chinese-metaphysics" className="text-gold underline">{CHU_BLOG_EN.events.expiredCta}</Link>.</>
            : <>Chương trình này đã kết thúc. Các công cụ vẫn dùng miễn phí — <Link href="/huyen-hoc" className="text-gold underline">khám phá ngay</Link>.</>}
        </p>
      )}
      {!coH1 && <h1 className="text-4xl sm:text-5xl">{t.tieu_de}</h1>}
      {khoi.map((k, i) => (en
        ? <KhoiTrangDichEn key={k.id ?? i} k={k} h1={coH1 && i === 0} />
        : <KhoiTrangDichView key={k.id ?? i} k={k} h1={coH1 && i === 0} />))}
    </div>
  );
}

// EEAT-1 — đội ngũ chuyên gia (hiện có chủ biên; chuyên gia cộng đồng thêm theo docs/LO-TRINH-CHUYEN-GIA.md).
import { AnhTacGia } from "@/components/khung/AnhTacGia";
import type { Metadata } from "next";
import Link from "@/components/khung/Lien";
import { ArrowRight } from "lucide-react";
import { JsonLd } from "@/components/seo/JsonLd";
import { anhChuyenGia, CHUYEN_GIA, duongChuyenGia, ldNguoi, sameAsChuyenGia } from "@/lib/chuyen-gia";
import { goiLd, ldDuongDan, siteUrl, urlDayDu } from "@/lib/seo";
import { ldDuongDanEn, metaEn, themHreflangVi } from "@/lib/en/seo";
import { KhoiCms } from "@/components/cms/KhoiCms";
import { layNoiDungTrang } from "@/lib/noi-dung-trang";
import { ngonNguMayChu } from "@/lib/ngon-ngu-may-chu";
import { CHU_BLOG_EN, CHUYEN_GIA_EN, duongBlogTheo } from "@/lib/chu/blog-en";

const META_VI: Metadata = {
  title: "Đội ngũ chuyên gia",
  description: "Những người chịu trách nhiệm nội dung Hiểu Bản Thân: vai trò, lĩnh vực, bài đã viết và đã thẩm định.",
  alternates: { canonical: "/tac-gia" },
};

export async function generateMetadata(): Promise<Metadata> {
  if ((await ngonNguMayChu()).ngonNgu === "en") {
    return metaEn({
      title: CHU_BLOG_EN.authors.listSeoTitle,
      description: CHU_BLOG_EN.authors.listSeoDesc,
      path: "/en/authors",
      vi: "/tac-gia",
    });
  }
  return themHreflangVi(META_VI, "/tac-gia");
}

export default async function Page() {
  const { ngonNgu } = await ngonNguMayChu();
  const en = ngonNgu === "en";
  const ds = Object.values(CHUYEN_GIA);

  if (en) {
    const A = CHU_BLOG_EN.authors;
    const ldEn = goiLd(
      {
        "@type": "CollectionPage",
        "@id": `${urlDayDu("/en/authors")}#trang`,
        url: urlDayDu("/en/authors"),
        name: A.listH1,
        description: A.listSeoDesc,
        inLanguage: "en",
        isPartOf: { "@id": `${siteUrl()}/#website` },
      },
      ...ds.map((cg) => {
        const e = CHUYEN_GIA_EN[cg.slug];
        const pPath = duongBlogTheo("en", duongChuyenGia(cg.slug));
        const img = anhChuyenGia(cg.slug);
        return {
          "@type": "Person",
          "@id": `${urlDayDu(pPath)}#nguoi`,
          name: e?.ten ?? cg.tenKhac?.[0] ?? cg.ten,
          url: urlDayDu(pPath),
          mainEntityOfPage: urlDayDu(pPath),
          jobTitle: e?.vaiTro ?? A.viReviewerBadge,
          description: e?.tomTat ?? "",
          ...(e?.linhVuc?.length ? { knowsAbout: e.linhVuc } : {}),
          ...(img ? { image: { "@type": "ImageObject", url: urlDayDu(img.jpg), width: 512, height: 512 } } : {}),
          worksFor: { "@id": `${siteUrl()}/#to-chuc` },
          ...(sameAsChuyenGia(cg).length ? { sameAs: sameAsChuyenGia(cg) } : {}),
        };
      }),
      ldDuongDanEn([{ ten: A.breadcrumbList, duong: "/en/authors" }]),
    );

    return (
      <div className="mx-auto max-w-3xl">
        <JsonLd data={ldEn} />
        <p className="eyebrow">{A.eyebrow}</p>
        <h1 className="mt-1 text-4xl sm:text-5xl">{A.listH1}</h1>
        <p className="mt-3 leading-relaxed text-fg-muted">{A.listIntro}</p>
        <ul className="mt-8 space-y-3">
          {ds.map((cg) => {
            const e = CHUYEN_GIA_EN[cg.slug];
            const ten = e?.ten ?? cg.tenKhac?.[0] ?? cg.ten;
            return (
              <li key={cg.slug}>
                <Link href={duongBlogTheo("en", duongChuyenGia(cg.slug))} className="glass flex items-center gap-4 rounded-2xl p-5 hover:border-gold/50">
                  <AnhTacGia cg={cg} ten={ten} alt={A.portraitAlt(ten)} lop="size-14 text-xl" px={56} />
                  <span className="min-w-0 flex-1">
                    <span className="block text-lg text-fg">{ten}</span>
                    <span className="block text-xs text-fg-faint">{e?.vaiTro ?? A.viReviewerBadge}</span>
                    {e?.tomTat && <span className="mt-1 block text-sm text-fg-muted">{e.tomTat}</span>}
                  </span>
                  <ArrowRight className="size-5 shrink-0 text-gold/70" aria-hidden />
                </Link>
              </li>
            );
          })}
        </ul>
        <div className="mt-6 rounded-2xl border border-gold/25 bg-gold/[0.04] p-5">
          <p className="text-sm font-medium text-fg">{A.collabTitle}</p>
          <p className="mt-1 text-sm text-fg-muted">{A.collabBody}</p>
          <Link href="/en/contact" className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-gold underline-offset-4 hover:underline">
            {A.collabCta} <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>
      </div>
    );
  }

  const nd = await layNoiDungTrang("/tac-gia");   // ND-7: CMS chỉ thêm khối cuối trang
  return (
    <div className="mx-auto max-w-3xl">
      <JsonLd data={goiLd(...ds.map(ldNguoi), ldDuongDan([{ ten: "Trang chủ", duong: "/" }, { ten: "Đội ngũ", duong: "/tac-gia" }]))} />
      <p className="eyebrow">Về nội dung</p>
      <h1 className="mt-1 text-4xl sm:text-5xl">Đội ngũ chuyên gia</h1>
      <p className="mt-3 leading-relaxed text-fg-muted">Mỗi bài kiến thức ghi rõ ai chịu trách nhiệm, ai viết và ai đã thẩm định.
        Phần tính toán do hệ thống tính toán riêng thực hiện; phần diễn giải do Ban biên tập biên soạn, chuyên gia thẩm định.</p>
      <ul className="mt-8 space-y-3">
        {ds.map((cg) => (
          <li key={cg.slug}>
            <Link href={duongChuyenGia(cg.slug)} className="glass flex items-center gap-4 rounded-2xl p-5 hover:border-gold/50">
              <AnhTacGia cg={cg} lop="size-14 text-xl" px={56} />
              <span className="min-w-0 flex-1">
                <span className="block text-lg text-fg">{cg.ten}</span>
                <span className="block text-xs text-fg-faint">{cg.vaiTro}</span>
                <span className="mt-1 block text-sm text-fg-muted">{cg.tomTat}</span>
              </span>
              <ArrowRight className="size-5 shrink-0 text-gold/70" aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
      {(
        <div className="mt-6 rounded-2xl border border-gold/25 bg-gold/[0.04] p-5">
          <p className="text-sm font-medium text-fg">Cộng tác chuyên gia</p>
          <p className="mt-1 text-sm text-fg-muted">
            Bạn làm nghề nghiêm túc về Tử vi, Bát tự, Phong thuỷ, Kinh Dịch hoặc Thần số học? Cùng viết, thẩm định bài và trả lời câu hỏi của khách.
          </p>
          <Link href="/hop-tac-chuyen-gia" className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-gold underline-offset-4 hover:underline">
            Xem cách cộng tác <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>
      )}
      <KhoiCms ds={nd.khoi.cuoi} duong="/tac-gia" viTri="cuoi" className="mt-10" />
    </div>
  );
}

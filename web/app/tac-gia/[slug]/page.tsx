// EEAT-1 — hồ sơ chuyên gia: ai đứng sau nội dung, làm vai trò gì, đã viết / thẩm định những bài nào, quy trình ra sao.
// Schema ProfilePage + Person (Google: trang hồ sơ tác giả là tín hiệu "Who" của E-E-A-T). Chỉ ghi điều đã công bố.
import { AnhTacGia } from "@/components/khung/AnhTacGia";
import { lopCot } from "@/lib/luoi";
import type { Metadata } from "next";
import Link from "@/components/khung/Lien";
import { notFound } from "next/navigation";
import { ArrowRight, BookOpenCheck, Feather, ShieldCheck } from "lucide-react";
import { JsonLd } from "@/components/seo/JsonLd";
import { anhChuyenGia, CHUYEN_GIA, duongChuyenGia, ldNguoi, ngayVN, sameAsChuyenGia, tenHoSo } from "@/lib/chuyen-gia";
import { duongTrang, mucLuc, soTrangChuyenGia, type LoaiTrang } from "@/lib/kien-thuc";
import { catMoTa, goiLd, ldDuongDan, siteUrl, urlDayDu } from "@/lib/seo";
import { ldDuongDanEn, metaEn, TEN_SITE_EN, themHreflangVi, tieuDeVua } from "@/lib/en/seo";
import { banAnh } from "@/lib/duong-en";
import { vanHanh } from "@/lib/van-hanh";
import { KhoiCms } from "@/components/cms/KhoiCms";
import { layNoiDungTrang } from "@/lib/noi-dung-trang";
import { ngonNguMayChu } from "@/lib/ngon-ngu-may-chu";
import { CHU_BLOG_EN, CHUYEN_GIA_EN, duongBlogTheo, ngayEn } from "@/lib/chu/blog-en";

export const revalidate = 21600;

type Props = { params: Promise<{ slug: string }> };

const CO_DAU_VI = /[ăđơưảãạẻẽẹỉĩịỏõọủũụỷỹỵấầẩẫậắằẳẵặếềểễệốồổỗộớờởỡợứừửữự]/i;

export function generateStaticParams() {
  return Object.keys(CHUYEN_GIA).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const [{ ngonNgu }, p] = await Promise.all([ngonNguMayChu(), params]);
  const en = ngonNgu === "en";
  const cg = CHUYEN_GIA[p.slug];
  if (!cg) return { title: en ? CHU_BLOG_EN.notFound : "Không tìm thấy", robots: { index: false } };
  const duong = duongChuyenGia(cg.slug);
  if (en) {
    const e = CHUYEN_GIA_EN[cg.slug];
    const ten = e?.ten ?? cg.tenKhac?.[0] ?? cg.ten;
    const role = e?.vaiTro ?? CHU_BLOG_EN.authors.viReviewerBadge;
    const summary = e?.tomTat ?? "";
    const enPath = duongBlogTheo("en", duong);
    const base = metaEn({
      title: tieuDeVua([`${ten} — ${role} · ${TEN_SITE_EN}`, `${ten} — Editor-in-Chief · ${TEN_SITE_EN}`]),
      description: CHU_BLOG_EN.authors.profileSeoDesc(ten, summary),
      path: enPath,
      vi: duong,
    });
    return {
      ...base,
      openGraph: { ...(base.openGraph ?? {}), type: "profile", locale: "en_US" } as Metadata["openGraph"],
    };
  }
  const tieuDe = `${cg.ten} — ${cg.vaiTro}`;
  return themHreflangVi({
    title: tieuDe,
    description: catMoTa(`${cg.ten}: ${cg.tomTat} Chủ biên Hiểu Bản Thân — bài đã viết, đã thẩm định, quy trình biên soạn.`),
    alternates: { canonical: duong },
    openGraph: { type: "profile", title: tieuDe, description: cg.tomTat, url: duong, locale: "vi_VN",
      images: [`/og?tieu_de=${encodeURIComponent(cg.ten)}`] },
    twitter: { card: "summary_large_image", title: tieuDe, description: cg.tomTat },
  }, duong);
}

export default async function Page({ params }: Props) {
  const [{ ngonNgu }, p] = await Promise.all([ngonNguMayChu(), params]);
  const en = ngonNgu === "en";
  const { slug } = p;
  const cg = CHUYEN_GIA[slug];
  if (!cg) notFound();
  const duong = duongChuyenGia(slug);
  const vh = vanHanh();

  if (en) {
    const A = CHU_BLOG_EN.authors;
    const e = CHUYEN_GIA_EN[slug];
    const ten = e?.ten ?? cg.tenKhac?.[0] ?? cg.ten;
    const role = e?.vaiTro ?? A.viReviewerBadge;
    const summary = e?.tomTat ?? "";
    const areas = e?.linhVuc ?? [];
    const bio = e?.gioiThieu ?? [];
    const enPath = duongBlogTheo("en", duong);
    const [so, ml] = await Promise.all([soTrangChuyenGia(slug), mucLuc()]);
    const img = anhChuyenGia(slug);

    const mlMap = new Map(ml.map((m) => [`${m.loai}:${m.slug}`, m]));
    const resolveEnItem = (loai: LoaiTrang, itemSlug: string, fallbackTitle: string) => {
      const m = mlMap.get(`${loai}:${itemSlug}`);
      const title = m?.tieu_de ?? fallbackTitle;
      if (!title || CO_DAU_VI.test(title)) return null;
      const viUrl = duongTrang(loai, itemSlug);
      let enUrl: string | null = null;
      if (loai === "so") {
        const num = itemSlug.match(/^so-(\d{1,2})$/)?.[1];
        enUrl = num ? `/en/numerology/life-path/${num}` : null;
      } else if (m?.slug_en) {
        const cluster = viUrl.slice(0, viUrl.lastIndexOf("/"));
        enUrl = banAnh(cluster, `/${m.slug_en}`);
      }
      if (!enUrl || !enUrl.startsWith("/en/")) return null;
      return { href: enUrl, title };
    };

    const authoredEn = (so?.tac_gia ?? [])
      .map((t) => resolveEnItem(t.loai, t.slug, t.tieu_de))
      .filter((x): x is { href: string; title: string } => Boolean(x));
    const reviewedEn = (so?.tham_dinh_gan_day ?? [])
      .map((t) => {
        const resolved = resolveEnItem(t.loai, t.slug, t.tieu_de);
        return resolved ? { ...resolved, date: t.tham_dinh.ngay } : null;
      })
      .filter((x): x is { href: string; title: string; date: string } => Boolean(x));

    const ldEn = goiLd(
      {
        "@type": "ProfilePage",
        "@id": `${urlDayDu(enPath)}#trang`,
        url: urlDayDu(enPath),
        name: `${ten} — ${role}`,
        inLanguage: "en",
        isPartOf: { "@id": `${siteUrl()}/#website` },
        mainEntity: { "@id": `${urlDayDu(enPath)}#nguoi` },
      },
      {
        "@type": "Person",
        "@id": `${urlDayDu(enPath)}#nguoi`,
        name: ten,
        url: urlDayDu(enPath),
        mainEntityOfPage: urlDayDu(enPath),
        jobTitle: role,
        description: summary,
        ...(areas.length ? { knowsAbout: areas } : {}),
        ...(img ? { image: { "@type": "ImageObject", url: urlDayDu(img.jpg), width: 512, height: 512 } } : {}),
        worksFor: { "@id": `${siteUrl()}/#to-chuc` },
        ...(sameAsChuyenGia(cg).length ? { sameAs: sameAsChuyenGia(cg) } : {}),
      },
      ldDuongDanEn([{ ten: A.breadcrumbList, duong: "/en/authors" }, { ten, duong: enPath }]),
    );

    const stats = so ? [
      { so: so.so_trang.chu_bien, nhan: A.statChief },
      { so: so.so_trang.tac_gia, nhan: A.statAuthored },
      ...(so.so_trang.tham_dinh > 0 ? [{ so: so.so_trang.tham_dinh, nhan: A.statReviewed }] : []),
    ] : [];

    return (
      <article className="mx-auto max-w-3xl">
        <JsonLd data={ldEn} />
        <nav aria-label={CHU_BLOG_EN.breadcrumbAria} className="text-xs text-fg-faint">
          <ol className="flex flex-wrap gap-1.5">
            <li><Link href="/en/authors" className="hover:text-fg">{A.breadcrumbList}</Link> ›</li>
          </ol>
        </nav>

        <header className="mt-4 flex flex-col gap-5 sm:flex-row sm:items-center">
          <AnhTacGia cg={cg} ten={ten} alt={A.portraitAlt(ten)} lop="size-24 text-4xl" px={96} />
          <div>
            <p className="eyebrow">{role}</p>
            <h1 className="mt-1 text-4xl leading-tight sm:text-5xl">{ten}</h1>
            {summary && <p className="mt-2 text-fg-muted">{summary}</p>}
            {areas.length > 0 && (
              <ul className="mt-3 flex flex-wrap gap-2" aria-label={A.areasAria}>
                {areas.map((l) => <li key={l} className="rounded-full border border-line px-3 py-1 text-xs text-fg-muted">{l}</li>)}
              </ul>
            )}
            {sameAsChuyenGia(cg).length > 0 && (
              <p className="mt-3 flex flex-wrap gap-3 text-sm" data-testid="ho-so-mxh">
                {sameAsChuyenGia(cg).map((u) => (
                  <a key={u} href={u} rel="me noopener" target="_blank" className="text-gold underline underline-offset-4">
                    {A.socialPrefix(ten, tenHoSo(u))}
                  </a>
                ))}
              </p>
            )}
          </div>
        </header>

        {bio.length > 0 && (
          <section className="mt-10" aria-labelledby="gioi-thieu">
            <h2 id="gioi-thieu" className="text-2xl">{A.aboutHeading}</h2>
            <div className="mt-3 space-y-3 leading-relaxed text-fg-muted">{bio.map((para) => <p key={para}>{para}</p>)}</div>
          </section>
        )}

        {stats.length > 0 && (
          <section className="mt-10" aria-labelledby="dong-gop">
            <h2 id="dong-gop" className="text-2xl">{A.contributionsHeading}</h2>
            <p className="mt-2 text-sm text-fg-muted">{A.viEditionNote}</p>
            <dl className={`mt-4 grid gap-3 ${lopCot(stats.length)}`}>
              {stats.map((x) => (
                <div key={x.nhan} className="glass rounded-2xl p-4">
                  <dt className="text-xs text-fg-faint">{x.nhan}</dt>
                  <dd className="mt-1 font-serif text-3xl text-gold">{x.so}</dd>
                </div>
              ))}
            </dl>
          </section>
        )}

        {authoredEn.length > 0 && (
          <nav className="mt-10" aria-labelledby="bai-viet">
            <h2 id="bai-viet" className="flex items-center gap-2 text-2xl"><Feather className="size-5 text-gold" aria-hidden /> {A.authoredHeading}</h2>
            <ul className="mt-4 grid gap-2 sm:grid-cols-2">
              {authoredEn.map((t) => (
                <li key={t.href}>
                  <Link href={t.href} className="glass flex items-center justify-between rounded-xl px-4 py-3 text-sm text-fg-muted hover:border-gold/50 hover:text-fg">
                    {t.title}<ArrowRight className="size-4 shrink-0 text-gold/70" aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        )}

        {reviewedEn.length > 0 && (
          <nav className="mt-10" aria-labelledby="tham-dinh">
            <h2 id="tham-dinh" className="flex items-center gap-2 text-2xl"><ShieldCheck className="size-5 text-jade" aria-hidden /> {A.reviewedHeading}</h2>
            <ul className="mt-4 space-y-2">
              {reviewedEn.map((t) => (
                <li key={t.href}>
                  <Link href={t.href} className="flex justify-between gap-3 rounded-xl border border-line/70 px-4 py-3 text-sm text-fg-muted hover:border-gold/50 hover:text-fg">
                    <span>{t.title}</span>
                    <time dateTime={t.date} className="shrink-0 text-fg-faint">{ngayEn(t.date) ?? t.date}</time>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        )}

        <section className="mt-10" aria-labelledby="quy-trinh">
          <h2 id="quy-trinh" className="flex items-center gap-2 text-2xl"><BookOpenCheck className="size-5 text-gold" aria-hidden /> {A.processHeading}</h2>
          <ol className="mt-4 list-decimal space-y-2 pl-5 leading-relaxed text-fg-muted">
            {A.processSteps.map((s) => (
              <li key={s.title}><b className="text-fg">{s.title}</b> {s.body}</li>
            ))}
          </ol>
        </section>

        <section className="mt-10 rounded-2xl border border-line/70 p-5 text-sm leading-relaxed text-fg-muted" aria-labelledby="lien-he">
          <h2 id="lien-he" className="text-xl text-fg">{A.feedbackHeading}</h2>
          <p className="mt-2">
            {A.feedbackBefore} <Link href="/en/contact" className="text-gold underline">{A.feedbackContactLink}</Link>
            {vh.email ? <> {A.feedbackOrEmail} <a href={`mailto:${vh.email}`} className="text-gold underline">{vh.email}</a></> : null} {A.feedbackAfter}
          </p>
        </section>
      </article>
    );
  }

  // ND-7: hồ sơ giữ trong code (E-E-A-T) — CMS chỉ thêm khối cuối trang (Trang website của URL hoặc mẫu cụm /tac-gia/{slug}).
  const [so, nd] = await Promise.all([soTrangChuyenGia(slug), layNoiDungTrang(duong, { slug })]);

  const ld = goiLd(
    {
      "@type": "ProfilePage",
      "@id": `${urlDayDu(duong)}#trang`,
      url: urlDayDu(duong),
      name: `${cg.ten} — ${cg.vaiTro}`,
      inLanguage: "vi-VN",
      isPartOf: { "@id": `${siteUrl()}/#website` },
      mainEntity: { "@id": `${urlDayDu(duong)}#nguoi` },
    },
    ldNguoi(cg),
    ldDuongDan([{ ten: "Trang chủ", duong: "/" }, { ten: "Đội ngũ", duong: "/tac-gia" }, { ten: cg.ten, duong }]),
  );

  const the = so ? [
    { so: so.so_trang.chu_bien, nhan: "bài do anh làm chủ biên" },
    { so: so.so_trang.tac_gia, nhan: "bài anh tự biên soạn" },
    // BM-1: chỉ hiện số bài đã thẩm định khi đã có (con số 0 trên hồ sơ công khai không giúp người đọc).
    ...(so.so_trang.tham_dinh > 0 ? [{ so: so.so_trang.tham_dinh, nhan: "bài anh đã thẩm định" }] : []),
  ] : [];

  return (
    <article className="mx-auto max-w-3xl">
      <JsonLd data={ld} />
      <nav aria-label="Đường dẫn" className="text-xs text-fg-faint">
        <ol className="flex flex-wrap gap-1.5"><li><Link href="/tac-gia" className="hover:text-fg">Đội ngũ</Link> ›</li></ol>
      </nav>

      <header className="mt-4 flex flex-col gap-5 sm:flex-row sm:items-center">
        <AnhTacGia cg={cg} lop="size-24 text-4xl" px={96} />
        <div>
          <p className="eyebrow">{cg.vaiTro}</p>
          <h1 className="mt-1 text-4xl leading-tight sm:text-5xl">{cg.ten}</h1>
          <p className="mt-2 text-fg-muted">{cg.tomTat}</p>
          <ul className="mt-3 flex flex-wrap gap-2" aria-label="Lĩnh vực">
            {cg.linhVuc.map((l) => <li key={l} className="rounded-full border border-line px-3 py-1 text-xs text-fg-muted">{l}</li>)}
          </ul>
          {/* EEAT: hồ sơ công khai của chính chuyên gia (rel="me" — cùng một người; schema Person sameAs dùng chung danh sách). */}
          {sameAsChuyenGia(cg).length > 0 && (
            <p className="mt-3 flex flex-wrap gap-3 text-sm" data-testid="ho-so-mxh">
              {sameAsChuyenGia(cg).map((u) => (
                <a key={u} href={u} rel="me noopener" target="_blank" className="text-gold underline underline-offset-4">{cg.ten} trên {tenHoSo(u)}</a>
              ))}
            </p>
          )}
        </div>
      </header>

      <section className="mt-10" aria-labelledby="gioi-thieu">
        <h2 id="gioi-thieu" className="text-2xl">Giới thiệu</h2>
        <div className="mt-3 space-y-3 leading-relaxed text-fg-muted">{cg.gioiThieu.map((p) => <p key={p}>{p}</p>)}</div>
      </section>

      {the.length > 0 && (
        <section className="mt-10" aria-labelledby="dong-gop">
          <h2 id="dong-gop" className="text-2xl">Đóng góp trên Hiểu Bản Thân</h2>
          <dl className={`mt-4 grid gap-3 ${lopCot(the.length)}`}>
            {the.map((x) => (
              <div key={x.nhan} className="glass rounded-2xl p-4">
                <dt className="text-xs text-fg-faint">{x.nhan}</dt>
                <dd className="mt-1 font-serif text-3xl text-gold">{x.so}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      {so && so.tac_gia.length > 0 && (
        <nav className="mt-10" aria-labelledby="bai-viet">
          <h2 id="bai-viet" className="flex items-center gap-2 text-2xl"><Feather className="size-5 text-gold" aria-hidden /> Bài anh biên soạn</h2>
          <ul className="mt-4 grid gap-2 sm:grid-cols-2">
            {so.tac_gia.map((t) => (
              <li key={t.slug}><Link href={duongTrang(t.loai, t.slug)} className="glass flex items-center justify-between rounded-xl px-4 py-3 text-sm text-fg-muted hover:border-gold/50 hover:text-fg">{t.tieu_de}<ArrowRight className="size-4 shrink-0 text-gold/70" aria-hidden /></Link></li>
            ))}
          </ul>
        </nav>
      )}

      {so && so.tham_dinh_gan_day.length > 0 && (
        <nav className="mt-10" aria-labelledby="tham-dinh">
          <h2 id="tham-dinh" className="flex items-center gap-2 text-2xl"><ShieldCheck className="size-5 text-jade" aria-hidden /> Thẩm định gần đây</h2>
          <ul className="mt-4 space-y-2">
            {so.tham_dinh_gan_day.map((t) => (
              <li key={t.slug}><Link href={duongTrang(t.loai, t.slug)} className="flex justify-between gap-3 rounded-xl border border-line/70 px-4 py-3 text-sm text-fg-muted hover:border-gold/50 hover:text-fg">
                <span>{t.tieu_de}</span><time dateTime={t.tham_dinh.ngay} className="shrink-0 text-fg-faint">{ngayVN(t.tham_dinh.ngay)}</time></Link></li>
            ))}
          </ul>
        </nav>
      )}

      <section className="mt-10" aria-labelledby="quy-trinh">
        <h2 id="quy-trinh" className="flex items-center gap-2 text-2xl"><BookOpenCheck className="size-5 text-gold" aria-hidden /> Cách một bài được làm ra</h2>
        <ol className="mt-4 list-decimal space-y-2 pl-5 leading-relaxed text-fg-muted">
          <li><b className="text-fg">Tính toán chính xác:</b> con số, lá số, tứ trụ, quẻ, hướng do hệ thống tính toán riêng thực hiện, đã đối chiếu với các lá số mẫu.</li>
          <li><b className="text-fg">Ban biên tập biên soạn:</b> phần diễn giải được soạn từ cổ thư (nguyên văn công cộng) và tài liệu tham khảo, ghi nguồn và trường phái, theo bộ quy tắc biên tập của chủ biên (không phán định mệnh, luôn có mặt tối và câu tự soi).</li>
          <li><b className="text-fg">Chuyên gia thẩm định:</b> {cg.ten} đọc, sửa và duyệt từng bài. Bài đã duyệt ghi tên người thẩm định và ngày.</li>
        </ol>
      </section>

      <section className="mt-10 rounded-2xl border border-line/70 p-5 text-sm leading-relaxed text-fg-muted" aria-labelledby="lien-he">
        <h2 id="lien-he" className="text-xl text-fg">Góp ý nội dung</h2>
        <p className="mt-2">Thấy một bài chưa đúng hoặc thiếu nguồn? Xin gửi qua trang <Link href="/lien-he" className="text-gold underline">Liên hệ</Link>
          {vh.email ? <> hoặc email <a href={`mailto:${vh.email}`} className="text-gold underline">{vh.email}</a></> : null} — bài được sửa sẽ cập nhật ngày thẩm định.</p>
      </section>
      <KhoiCms ds={nd.khoi.cuoi} duong={duong} viTri="cuoi" className="mt-10" />
    </article>
  );
}

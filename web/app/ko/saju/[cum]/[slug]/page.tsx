import type { Metadata } from "next";
import { cache } from "react";
import { notFound } from "next/navigation";
import Lien from "@/components/khung/Lien";
import { ChuHan } from "@/components/huyen-hoc/CauHan";
import { JsonLd } from "@/components/seo/JsonLd";
import { DuongDanKo, HoiDapKo } from "@/components/ko/Chung";
import { trangKo } from "@/lib/ko/engine";
import { CUM_KO, cumTuKo, duongCumKo, duongMucKo, GOC_KO, ldDuongDanKo, ldHoiDapKo, metaKo, SAJU } from "@/lib/ko/goc";
import { urlDayDu } from "@/lib/seo";

type P = { params: Promise<{ cum: string; slug: string }> };
const lay = cache(async (cum: string, slug: string) => {
  const c = cumTuKo(cum), t = c ? await trangKo(c, slug) : null;
  return c && t ? { c, t } : null;
});
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const p = await params, x = await lay(p.cum, p.slug);
  return x ? metaKo({ title: x.t.tieu_de, description: x.t.mo_ta, path: duongMucKo(x.c, x.t.slug) }) : {};
}

export default async function Page({ params }: P) {
  const p = await params, x = await lay(p.cum, p.slug);
  if (!x) notFound();
  const { c, t } = x, duong = duongMucKo(c, t.slug), anh = urlDayDu("/thuong-hieu/avatar-512.png");
  const cap = [{ ten: "사주 보기", duong: SAJU }, { ten: CUM_KO[c].ten, duong: duongCumKo(c) }, { ten: t.ten, duong }];
  return (
    <article className="mx-auto max-w-3xl">
      <JsonLd data={ldDuongDanKo(cap)} />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "Article", headline: t.h1, description: t.mo_ta, inLanguage: "ko", mainEntityOfPage: urlDayDu(duong), image: anh,
        author: { "@type": "Organization", name: "Hieuban 편집부", url: urlDayDu(`${GOC_KO}/about`) }, publisher: { "@type": "Organization", name: "Hieuban", url: urlDayDu("/"), logo: anh } }} />
      <JsonLd data={ldHoiDapKo(t.hoi_dap)} />
      <DuongDanKo cap={cap} />
      <h1 className="text-3xl">{t.h1}</h1>
      <p className="mt-4 rounded-2xl border-l-4 border-jade bg-surface p-4 text-lg" data-testid="tra-loi-ko">{t.tra_loi}</p>
      {t.muc.map((m, i) => (
        <section key={m.h2} className="mt-8"><h2 className="text-xl sm:text-2xl">{m.h2}</h2>{m.doan.map((d) => <p key={d} className="mt-3">{d}</p>)}
          {i === 1 && <p className="mt-6 rounded-2xl bg-surface-2 p-4">{c === "nhat_chu" ? `내 일간도 ${t.ten}인지 궁금하다면` : `내 사주에도 ${t.ten}${(t.ten.charCodeAt(t.ten.length - 1) - 0xac00) % 28 ? "이" : "가"} 있는지 궁금하다면`} <Lien className="inline-flex min-h-9 items-center font-semibold text-jade underline" href={SAJU}>무료로 사주 보기</Lien></p>}
        </section>
      ))}
      {t.sach && <figure className="mt-8 rounded-2xl border border-line bg-surface p-5"><blockquote className="text-lg"><ChuHan>{t.sach.han}</ChuHan></blockquote><figcaption className="mt-2 text-fg-muted">{t.sach.ten_sach}. {t.sach.y}</figcaption></figure>}
      <HoiDapKo ds={t.hoi_dap} />
      <nav aria-label="이어서 읽기" className="mt-10 flex flex-wrap justify-between gap-3 border-t border-line pt-4">{t.ke.map((n, i) => <Lien key={n.slug} className="inline-flex min-h-11 items-center underline" href={duongMucKo(c, n.slug)}>{i === 0 ? "← " : ""}{n.ten}{i === 1 ? " →" : ""}</Lien>)}</nav>
      <p className="mt-6 text-sm text-fg-faint">Hieuban 편집부 정리. 나를 돌아보고 전통문화를 이해하기 위한 글이며 전문가의 조언을 대신하지 않아요.</p>
    </article>
  );
}

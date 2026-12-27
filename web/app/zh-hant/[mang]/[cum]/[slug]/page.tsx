import type { Metadata } from "next";
import { cache } from "react";
import { notFound } from "next/navigation";
import Lien from "@/components/khung/Lien";
import { JsonLd } from "@/components/seo/JsonLd";
import { DuongDanZh, HoiDapZh } from "@/components/zh/Chung";
import { trangZh } from "@/lib/zh/engine";
import { CUM_ZH, cumTu, duongCum, duongMuc, GOC_ZH, ldDuongDanZh, ldHoiDap, metaZh } from "@/lib/zh/goc";
import { urlDayDu } from "@/lib/seo";
import css from "@/components/zh/zh.module.css";

type P = { params: Promise<{ mang: string; cum: string; slug: string }> };
const lay = cache(async (mang: string, cum: string, slug: string) => {
  const c = cumTu(mang, cum);
  const t = c ? await trangZh(c, slug) : null;
  return c && t ? { c, t } : null;
});

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const p = await params, x = await lay(p.mang, p.cum, p.slug);
  return x ? metaZh({ title: x.t.tieu_de, description: x.t.mo_ta, path: duongMuc(x.c, x.t.slug) }) : {};
}

export default async function Page({ params }: P) {
  const p = await params, x = await lay(p.mang, p.cum, p.slug);
  if (!x) notFound();
  const { c, t } = x, k = CUM_ZH[c], duong = duongMuc(c, t.slug);
  const congCu = k.mang === "ziwei" ? "紫微斗數排盤" : "八字排盤";
  const cap = [{ ten: congCu, duong: `${GOC_ZH}/${k.mang}` }, { ten: k.ten, duong: duongCum(c) }, { ten: t.ten, duong }];
  const kia = c === "sao" ? "cung" : "sao";
  return (
    <article className="mx-auto max-w-3xl">
      <JsonLd data={ldDuongDanZh(cap)} />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "Article", headline: t.h1, description: t.mo_ta, inLanguage: "zh-Hant", mainEntityOfPage: urlDayDu(duong), image: urlDayDu("/thuong-hieu/avatar-512.png"),
        author: { "@type": "Organization", name: "Hieuban 編輯部", url: urlDayDu(`${GOC_ZH}/about`) }, publisher: { "@type": "Organization", name: "Hieuban", url: urlDayDu("/"), logo: urlDayDu("/thuong-hieu/avatar-512.png") } }} />
      <JsonLd data={ldHoiDap(t.hoi_dap)} />
      <DuongDanZh cap={cap} />
      <h1 className="text-3xl">{t.h1}</h1>
      <p className="mt-4 rounded-2xl border-l-4 border-jade bg-surface p-4 text-lg" data-testid="tra-loi-zh">{t.tra_loi}</p>
      {t.muc.map((m, i) => (
        <section key={m.h2} className="mt-8"><h2 className="text-xl sm:text-2xl">{m.h2}</h2>{m.doan.map((d) => <p key={d} className="mt-3">{d}</p>)}
          {i === 1 && <p className="mt-6 rounded-2xl bg-surface-2 p-4">{c === "nhat_chu" ? `想知道自己是不是${t.ten}日主？` : c === "cung" ? `想知道自己的${t.ten}有哪些星？` : `想知道自己的命盤裡${t.ten}在哪裡？`}<Lien className="ml-1 inline-flex min-h-9 items-center font-semibold text-jade underline" href={`${GOC_ZH}/${k.mang}`}>免費{congCu}</Lien></p>}
        </section>
      ))}
      {t.sach && <figure className="mt-8 rounded-2xl border border-line bg-surface p-5"><blockquote className={`${css.sach} text-lg`}>「{t.sach.han}」</blockquote><figcaption className="mt-2 text-fg-muted">《{t.sach.ten_sach}》。{t.sach.y}</figcaption></figure>}
      {t.bang && <section className="mt-10"><h2 className="text-xl sm:text-2xl">{c === "sao" ? `${t.ten}在十二宮的意思` : `十四主星在${t.ten}的意思`}</h2>
        <ul className="mt-3 space-y-3">{t.bang.map((b) => <li key={b.slug} className="glass rounded-2xl p-4"><h3 className="text-base"><Lien className="inline-flex min-h-9 items-center underline" href={duongMuc(kia, b.slug)}>{b.ten}</Lien></h3>
          <p>{b.hay}</p><p className="mt-1 text-fg-muted"><b className="text-[rgb(var(--chuy-chu))]">留意</b>　{b.luu}</p><p className="mt-1 text-fg-muted"><b className="text-gold">試試看</b>　{b.viec}</p></li>)}</ul></section>}
      {t.nhac && <p className="mt-4 text-sm text-fg-muted">{c === "sao" ? t.nhac.replace("這一宮", "疾厄宮") : t.nhac}</p>}
      <HoiDapZh ds={t.hoi_dap} />
      <nav aria-label="同類文章" className="mt-10 flex flex-wrap justify-between gap-3 border-t border-line pt-4">{t.ke.map((n, i) => <Lien key={n.slug} className="inline-flex min-h-11 items-center underline" href={duongMuc(c, n.slug)}>{i === 0 ? "← " : ""}{n.ten}{i === 1 ? " →" : ""}</Lien>)}</nav>
      <p className="mt-6 text-sm text-fg-faint">Hieuban 編輯部整理。內容供你認識自己、了解傳統文化，不能代替專業意見。</p>
    </article>
  );
}

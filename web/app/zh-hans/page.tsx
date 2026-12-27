/* SINH TỰ ĐỘNG từ bản phồn thể (engine/scripts/sinh_gian_the.py) — không sửa tay. */
import type { Metadata } from "next";
import Lien from "@/components/khung/Lien";
import { JsonLd } from "@/components/seo/JsonLd";
import { HoiDapZh } from "@/components/zh-hans/Chung";
import { CUM_ZH, duongCum, GOC_ZH, ldHoiDap, metaZh, MO_TA_SITE_ZH, type MaCum } from "@/lib/zh-hans/goc";
import { urlDayDu } from "@/lib/seo";

export const metadata: Metadata = metaZh({ title: "免费紫微斗数、八字排盘与白话解说", description: MO_TA_SITE_ZH, path: GOC_ZH });

const HOI = [
  { hoi: "需要注册或付费吗？", dap: "不用。紫微斗数和八字排盘都免费，不需要姓名、电子邮件或账号，输入出生日期、时间、性别和出生地就能看结果。" },
  { hoi: "不知道出生时间怎么办？", dap: "可以先看出生证明（报生纸）上有没有写时间，或问问家人。紫微斗数和八字的时柱都要靠出生时间，如果只知道大概，可以用前后两个时辰各排一次，看哪一张比较像自己。" },
  { hoi: "紫微斗数和八字，该看哪一个？", dap: "想知道感情、工作、金钱各方面的样子，先看紫微斗数，它把生活分成十二个宫位。想知道自己的个性底子和每十年的节奏，先看八字。两个方法角度不同，说法不一样很正常。" },
  { hoi: "这里会告诉我未来会发生什么事吗？", dap: "不会。命盘说的是倾向和节奏，我们只写长处、该留意的地方和可以做的小事，不预测意外、疾病或寿命。" },
];

export default function Page() {
  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "WebPage", inLanguage: "zh-Hans", name: "Hieuban 中文版", url: urlDayDu(GOC_ZH), description: MO_TA_SITE_ZH }} />
      <JsonLd data={ldHoiDap(HOI)} />
      <h1 className="text-3xl sm:text-4xl">把命盘说成听得懂的话</h1>
      <p className="mt-3 max-w-2xl text-lg text-fg-muted">免费排紫微斗数和八字。每一段都告诉你长处、该留意的地方，还有今天就做得到的一件小事。</p>
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <Lien href={`${GOC_ZH}/ziwei`} className="glass block rounded-3xl p-6 hover:border-jade"><h2 className="text-2xl">紫微斗数排盘</h2><p className="mt-2 text-fg-muted">十二宫命盘、命宫主星、目前大限与流年。适合想看感情、工作、金钱各是什么样子的人。</p><span className="mt-4 inline-block font-semibold text-jade">开始排盘 →</span></Lien>
        <Lien href={`${GOC_ZH}/bazi`} className="glass block rounded-3xl p-6 hover:border-jade"><h2 className="text-2xl">八字排盘</h2><p className="mt-2 text-fg-muted">四柱、日主、五行强弱、十神、大运与流年。适合想了解自己的底子和每十年节奏的人。</p><span className="mt-4 inline-block font-semibold text-jade">开始排盘 →</span></Lien>
      </div>
      <h2 className="mt-12 text-2xl">先认识这些名词</h2>
      <ul className="mt-3 grid gap-3 sm:grid-cols-2">{(Object.keys(CUM_ZH) as MaCum[]).map((k) => <li key={k}><Lien href={duongCum(k)} className="glass block h-full rounded-2xl p-4 hover:border-jade"><span className="font-semibold">{CUM_ZH[k].ten}</span><span className="mt-1 block text-fg-muted">{CUM_ZH[k].dan}</span></Lien></li>)}</ul>
      <HoiDapZh ds={HOI} />
    </>
  );
}

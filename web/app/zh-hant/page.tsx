import type { Metadata } from "next";
import Lien from "@/components/khung/Lien";
import { JsonLd } from "@/components/seo/JsonLd";
import { HoiDapZh } from "@/components/zh/Chung";
import { CUM_ZH, duongCum, GOC_ZH, ldHoiDap, metaZh, MO_TA_SITE_ZH, type MaCum } from "@/lib/zh/goc";
import { urlDayDu } from "@/lib/seo";

export const metadata: Metadata = metaZh({ title: "免費紫微斗數、八字排盤與白話解說", description: MO_TA_SITE_ZH, path: GOC_ZH });

const HOI = [
  { hoi: "需要註冊或付費嗎？", dap: "不用。紫微斗數和八字排盤都免費，不需要姓名、電子郵件或帳號，輸入出生日期、時間、性別和出生地就能看結果。" },
  { hoi: "不知道出生時間怎麼辦？", dap: "在台灣可以向戶政事務所申請當年的出生證明書影本，或問問家人。紫微斗數和八字的時柱都要靠出生時間，如果只知道大概，可以用前後兩個時辰各排一次，看哪一張比較像自己。" },
  { hoi: "紫微斗數和八字，該看哪一個？", dap: "想知道感情、工作、金錢各方面的樣子，先看紫微斗數，它把生活分成十二個宮位。想知道自己的個性底子和每十年的節奏，先看八字。兩個方法角度不同，說法不一樣很正常。" },
  { hoi: "這裡會告訴我未來會發生什麼事嗎？", dap: "不會。命盤說的是傾向和節奏，我們只寫長處、該留意的地方和可以做的小事，不預測意外、疾病或壽命。" },
];

export default function Page() {
  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "WebPage", inLanguage: "zh-Hant", name: "Hieuban 中文版", url: urlDayDu(GOC_ZH), description: MO_TA_SITE_ZH }} />
      <JsonLd data={ldHoiDap(HOI)} />
      <h1 className="text-3xl sm:text-4xl">把命盤說成聽得懂的話</h1>
      <p className="mt-3 max-w-2xl text-lg text-fg-muted">免費排紫微斗數和八字。每一段都告訴你長處、該留意的地方，還有今天就做得到的一件小事。</p>
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <Lien href={`${GOC_ZH}/ziwei`} className="glass block rounded-3xl p-6 hover:border-jade"><h2 className="text-2xl">紫微斗數排盤</h2><p className="mt-2 text-fg-muted">十二宮命盤、命宮主星、目前大限與流年。適合想看感情、工作、金錢各是什麼樣子的人。</p><span className="mt-4 inline-block font-semibold text-jade">開始排盤 →</span></Lien>
        <Lien href={`${GOC_ZH}/bazi`} className="glass block rounded-3xl p-6 hover:border-jade"><h2 className="text-2xl">八字排盤</h2><p className="mt-2 text-fg-muted">四柱、日主、五行強弱、十神、大運與流年。適合想了解自己的底子和每十年節奏的人。</p><span className="mt-4 inline-block font-semibold text-jade">開始排盤 →</span></Lien>
      </div>
      <h2 className="mt-12 text-2xl">先認識這些名詞</h2>
      <ul className="mt-3 grid gap-3 sm:grid-cols-2">{(Object.keys(CUM_ZH) as MaCum[]).map((k) => <li key={k}><Lien href={duongCum(k)} className="glass block h-full rounded-2xl p-4 hover:border-jade"><span className="font-semibold">{CUM_ZH[k].ten}</span><span className="mt-1 block text-fg-muted">{CUM_ZH[k].dan}</span></Lien></li>)}</ul>
      <HoiDapZh ds={HOI} />
    </>
  );
}

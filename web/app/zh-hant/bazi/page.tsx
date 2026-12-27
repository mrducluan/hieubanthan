import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/JsonLd";
import { DuongDanZh, HoiDapZh, LuoiMuc } from "@/components/zh/Chung";
import { BatTuZh } from "@/components/zh/BatTuZh";
import { mucLucZh } from "@/lib/zh/engine";
import { CUM_ZH, GOC_ZH, ldDuongDanZh, ldHoiDap, metaZh, type MaCum } from "@/lib/zh/goc";
import { urlDayDu } from "@/lib/seo";

const DUONG = `${GOC_ZH}/bazi`;
const MO_TA = "輸入國曆生日與出生時間，免費排出八字四柱，看日主個性、五行強弱、十神，以及目前大運和今年、明年流年的白話說明。";
export const metadata: Metadata = metaZh({ title: "免費八字排盤：日主、五行、十神與大運", description: MO_TA, path: DUONG });
const CUM: MaCum[] = ["nhat_chu", "thap_than"];
const HOI = [
  { hoi: "八字缺某一個五行，要補嗎？", dap: "不一定。缺某一行，只表示那方面的特質要多花點力氣培養，不等於不好。要先看日主強弱和出生季節，才知道多用哪一行對你比較順。" },
  { hoi: "八字是以農曆新年還是立春換年？", dap: "以立春換年，大約在每年二月四日。一月和立春前出生的人，年柱還算前一年，所以生肖可能和你平常說的不一樣。" },
  { hoi: "身強比較好，還是身弱比較好？", dap: "沒有哪個比較好。身強的人適合把力氣用出去，身弱的人適合先把支持和休息安排好，重點是用對方向。" },
  { hoi: "為什麼同一個八字，不同老師說要補的五行不一樣？", dap: "因為取用神（挑出對你最有幫助的五行）的方法不只一種，有人看日主強弱，有人先看出生季節的寒暖。我們把兩種看法並列出來，不替你選。" },
];

export default async function Page() {
  const ml = await mucLucZh();
  return (
    <>
      <JsonLd data={ldDuongDanZh([{ ten: "八字排盤", duong: DUONG }])} />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "Service", name: "八字排盤", serviceType: "八字排盤", inLanguage: "zh-Hant", url: urlDayDu(DUONG), description: MO_TA, isAccessibleForFree: true, provider: { "@type": "Organization", name: "Hieuban", url: urlDayDu("/") } }} />
      <JsonLd data={ldHoiDap(HOI)} />
      <DuongDanZh cap={[{ ten: "八字排盤", duong: DUONG }]} />
      <h1 className="text-3xl sm:text-4xl">八字排盤：你是哪一種日主？</h1>
      <p className="mb-6 mt-3 max-w-2xl text-lg text-fg-muted">四柱八個字，先看日柱的天干，那就是你自己。其他七個字，是你身邊的人和事。</p>
      <BatTuZh noiSinh={ml.noi_sinh} />
      {CUM.map((c) => <section key={c} className="mt-12"><h2 className="mb-3 text-2xl">{CUM_ZH[c].ten}</h2><LuoiMuc cum={c} ds={ml.cum[c]} /></section>)}
      <HoiDapZh ds={HOI} />
    </>
  );
}

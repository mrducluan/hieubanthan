import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/JsonLd";
import { DuongDanZh, HoiDapZh, LuoiMuc } from "@/components/zh/Chung";
import { TuViZh } from "@/components/zh/TuViZh";
import { mucLucZh } from "@/lib/zh/engine";
import { CUM_ZH, GOC_ZH, ldDuongDanZh, ldHoiDap, metaZh, type MaCum } from "@/lib/zh/goc";
import { urlDayDu } from "@/lib/seo";

const DUONG = `${GOC_ZH}/ziwei`;
const MO_TA = "輸入國曆生日與出生時間，免費排出紫微斗數十二宮命盤，看命宮主星、夫妻宮、財帛宮、官祿宮，以及目前大限與流年的白話說明。";
export const metadata: Metadata = metaZh({ title: "免費紫微斗數排盤：十二宮命盤白話解說", description: MO_TA, path: DUONG });
const CUM: MaCum[] = ["cung", "sao"];
const HOI = [
  { hoi: "紫微斗數排盤要用國曆還是農曆生日？", dap: "這裡輸入國曆（西曆）生日就好，系統會自動換算成農曆再排盤。如果你只記得農曆生日，請先查萬年曆換成國曆。" },
  { hoi: "半夜 11 點以後出生，算哪一天？", dap: "紫微斗數把 23:00 之後算作隔天的子時，所以會用隔天的農曆日期來排。這是常見的做法之一，也有派別仍算當天，結果頁會提醒你。" },
  { hoi: "命宮沒有主星是不好嗎？", dap: "不是。沒有主星叫空宮，看的時候會借對宮（遷移宮）的主星來參考，這樣的人比較容易受環境影響，也比較有彈性。命宮空宮的人相當常見。" },
  { hoi: "為什麼這裡的星曜位置和別的網站有一點不同？", dap: "主星和四化多半一樣，差別常出在火星、鈴星和閏月，還有戊年、庚年、壬年出生的人的四化，各派別的排法不同。結果頁最下方寫了我們用的是哪一種。" },
];

export default async function Page() {
  const ml = await mucLucZh();
  return (
    <>
      <JsonLd data={ldDuongDanZh([{ ten: "紫微斗數排盤", duong: DUONG }])} />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "Service", name: "紫微斗數排盤", serviceType: "紫微斗數排盤", inLanguage: "zh-Hant", url: urlDayDu(DUONG), description: MO_TA, isAccessibleForFree: true, provider: { "@type": "Organization", name: "Hieuban", url: urlDayDu("/") } }} />
      <JsonLd data={ldHoiDap(HOI)} />
      <DuongDanZh cap={[{ ten: "紫微斗數排盤", duong: DUONG }]} />
      <h1 className="text-3xl sm:text-4xl">紫微斗數排盤：你的十二宮各在說什麼？</h1>
      <p className="mb-6 mt-3 max-w-2xl text-lg text-fg-muted">排出命盤後，點任何一個宮位，就會看到那裡的星在說什麼、該留意什麼。</p>
      <TuViZh noiSinh={ml.noi_sinh} />
      {CUM.map((c) => <section key={c} className="mt-12"><h2 className="mb-3 text-2xl">{CUM_ZH[c].ten}</h2><LuoiMuc cum={c} ds={ml.cum[c]} /></section>)}
      <HoiDapZh ds={HOI} />
    </>
  );
}

/* SINH TỰ ĐỘNG từ bản phồn thể (engine/scripts/sinh_gian_the.py) — không sửa tay. */
import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/JsonLd";
import { DuongDanZh, HoiDapZh, LuoiMuc } from "@/components/zh-hans/Chung";
import { TuViZh } from "@/components/zh-hans/TuViZh";
import { mucLucZh } from "@/lib/zh-hans/engine";
import { CUM_ZH, GOC_ZH, ldDuongDanZh, ldHoiDap, metaZh, type MaCum } from "@/lib/zh-hans/goc";
import { urlDayDu } from "@/lib/seo";

const DUONG = `${GOC_ZH}/ziwei`;
const MO_TA = "输入公历生日与出生时间，免费排出紫微斗数十二宫命盘，看命宫主星、夫妻宫、财帛宫、官禄宫，以及目前大限与流年的白话说明。";
export const metadata: Metadata = metaZh({ title: "免费紫微斗数排盘：十二宫命盘白话解说", description: MO_TA, path: DUONG });
const CUM: MaCum[] = ["cung", "sao"];
const HOI = [
  { hoi: "紫微斗数排盘要用公历还是农历生日？", dap: "这里输入公历（西历）生日就好，系统会自动换算成农历再排盘。如果你只记得农历生日，请先查万年历换成公历。" },
  { hoi: "半夜 11 点以后出生，算哪一天？", dap: "紫微斗数把 23:00 之后算作隔天的子时，所以会用隔天的农历日期来排。这是常见的做法之一，也有派别仍算当天，结果页会提醒你。" },
  { hoi: "命宫没有主星是不好吗？", dap: "不是。没有主星叫空宫，看的时候会借对宫（迁移宫）的主星来参考，这样的人比较容易受环境影响，也比较有弹性。命宫空宫的人相当常见。" },
  { hoi: "为什么这里的星曜位置和别的网站有一点不同？", dap: "主星和四化多半一样，差别常出在火星、铃星和闰月，还有戊年、庚年、壬年出生的人的四化，各派别的排法不同。结果页最下方写了我们用的是哪一种。" },
];

export default async function Page() {
  const ml = await mucLucZh();
  return (
    <>
      <JsonLd data={ldDuongDanZh([{ ten: "紫微斗数排盘", duong: DUONG }])} />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "Service", name: "紫微斗数排盘", serviceType: "紫微斗数排盘", inLanguage: "zh-Hans", url: urlDayDu(DUONG), description: MO_TA, isAccessibleForFree: true, provider: { "@type": "Organization", name: "Hieuban", url: urlDayDu("/") } }} />
      <JsonLd data={ldHoiDap(HOI)} />
      <DuongDanZh cap={[{ ten: "紫微斗数排盘", duong: DUONG }]} />
      <h1 className="text-3xl sm:text-4xl">紫微斗数排盘：你的十二宫各在说什么？</h1>
      <p className="mb-6 mt-3 max-w-2xl text-lg text-fg-muted">排出命盘后，点任何一个宫位，就会看到那里的星在说什么、该留意什么。</p>
      <TuViZh noiSinh={ml.noi_sinh} />
      {CUM.map((c) => <section key={c} className="mt-12"><h2 className="mb-3 text-2xl">{CUM_ZH[c].ten}</h2><LuoiMuc cum={c} ds={ml.cum[c]} /></section>)}
      <HoiDapZh ds={HOI} />
    </>
  );
}

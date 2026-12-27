/* SINH TỰ ĐỘNG từ bản phồn thể (engine/scripts/sinh_gian_the.py) — không sửa tay. */
import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/JsonLd";
import { DuongDanZh, HoiDapZh, LuoiMuc } from "@/components/zh-hans/Chung";
import { BatTuZh } from "@/components/zh-hans/BatTuZh";
import { mucLucZh } from "@/lib/zh-hans/engine";
import { CUM_ZH, GOC_ZH, ldDuongDanZh, ldHoiDap, metaZh, type MaCum } from "@/lib/zh-hans/goc";
import { urlDayDu } from "@/lib/seo";

const DUONG = `${GOC_ZH}/bazi`;
const MO_TA = "输入公历生日与出生时间，免费排出八字四柱，看日主个性、五行强弱、十神，以及目前大运和今年、明年流年的白话说明。";
export const metadata: Metadata = metaZh({ title: "免费八字排盘：日主、五行、十神与大运", description: MO_TA, path: DUONG });
const CUM: MaCum[] = ["nhat_chu", "thap_than"];
const HOI = [
  { hoi: "八字缺某一个五行，要补吗？", dap: "不一定。缺某一行，只表示那方面的特质要多花点力气培养，不等于不好。要先看日主强弱和出生季节，才知道多用哪一行对你比较顺。" },
  { hoi: "八字是以农历新年还是立春换年？", dap: "以立春换年，大约在每年二月四日。一月和立春前出生的人，年柱还算前一年，所以生肖可能和你平常说的不一样。" },
  { hoi: "身强比较好，还是身弱比较好？", dap: "没有哪个比较好。身强的人适合把力气用出去，身弱的人适合先把支持和休息安排好，重点是用对方向。" },
  { hoi: "为什么同一个八字，不同老师说要补的五行不一样？", dap: "因为取用神（挑出对你最有帮助的五行）的方法不止一种，有人看日主强弱，有人先看出生季节的寒暖。我们把两种看法并列出来，不替你选。" },
];

export default async function Page() {
  const ml = await mucLucZh();
  return (
    <>
      <JsonLd data={ldDuongDanZh([{ ten: "八字排盘", duong: DUONG }])} />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "Service", name: "八字排盘", serviceType: "八字排盘", inLanguage: "zh-Hans", url: urlDayDu(DUONG), description: MO_TA, isAccessibleForFree: true, provider: { "@type": "Organization", name: "Hieuban", url: urlDayDu("/") } }} />
      <JsonLd data={ldHoiDap(HOI)} />
      <DuongDanZh cap={[{ ten: "八字排盘", duong: DUONG }]} />
      <h1 className="text-3xl sm:text-4xl">八字排盘：你是哪一种日主？</h1>
      <p className="mb-6 mt-3 max-w-2xl text-lg text-fg-muted">四柱八个字，先看日柱的天干，那就是你自己。其他七个字，是你身边的人和事。</p>
      <BatTuZh noiSinh={ml.noi_sinh} />
      {CUM.map((c) => <section key={c} className="mt-12"><h2 className="mb-3 text-2xl">{CUM_ZH[c].ten}</h2><LuoiMuc cum={c} ds={ml.cum[c]} /></section>)}
      <HoiDapZh ds={HOI} />
    </>
  );
}

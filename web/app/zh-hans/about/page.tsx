/* SINH TỰ ĐỘNG từ bản phồn thể (engine/scripts/sinh_gian_the.py) — không sửa tay. */
import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/JsonLd";
import { DuongDanBan } from "@/components/ban/Chung";
import { TD } from "@/lib/ban/zh-hans";
import { BAN, GOC_ZH, ldDuongDanZh, metaZh } from "@/lib/zh-hans/goc";
import { vanHanh } from "@/lib/van-hanh";

const D = `${GOC_ZH}/about`;
export const metadata: Metadata = metaZh({ title: "关于 Hieuban：推算方式与资料来源", description: "Hieuban 是来自越南的命理网站。这一页说明紫微斗数与八字怎么推算、解说从哪里来，以及我们不做哪些事。", path: D });

export default function Page() {
  const { email } = vanHanh();
  return (
    <article className="mx-auto max-w-3xl space-y-4">
      <JsonLd data={ldDuongDanZh([{ ten: "关于我们", duong: D }])} />
      <DuongDanBan td={TD} goc={BAN} cap={[{ ten: "关于我们", duong: D }]} />
      <h1 className="text-3xl">关于 Hieuban</h1>
      <p>Hieuban 是一个来自越南的命理与自我认识网站。中文版可以免费使用紫微斗数、八字、塔罗、面相、手相、风水、易经、奇门遁甲、生命灵数、占星和黄历择日。目前还是试用版，会依读者的意见继续修改。</p>
      <h2 className="pt-4 text-xl">命盘怎么推算</h2>
      <p>排盘由程序依固定规则计算，同样的资料每次都得到同样的结果。紫微斗数依农历排星，四化照年干；八字以节气交接的时刻换月，以立春换年，并依出生地的时区与夏令时调整。</p>
      <p>派别之间有不同排法的地方，例如子时换日、火星铃星、闰月，结果页会写明我们用的是哪一种。</p>
      <h2 className="pt-4 text-xl">解说从哪里来</h2>
      <p>解说由编辑部依传统理论撰写，初稿有电脑辅助，古籍原文取自《斗数骨髓赋》《三命通会》《滴天髓》《神相全编》《周易》等已进入公有领域的古籍。中文版还没有请台湾的专业老师逐页审订，看到不对的地方，欢迎告诉我们。</p>
      <h2 className="pt-4 text-xl">我们不做的事</h2>
      <ul className="list-disc space-y-1 pl-6"><li>不预测意外、疾病、寿命或感情结局。</li><li>不售卖开光物品，也不推销任何仪式。</li><li>不要求电话或注册；姓名只在生命灵数里使用，不会保存在服务器。</li></ul>
      <p className="text-xs text-fg-faint">海外城市资料：<a className="underline" href="https://www.geonames.org" rel="noopener">GeoNames</a>（CC BY 4.0）</p>
      {email && <p>联系邮箱：<a className="underline" href={`mailto:${email}`}>{email}</a></p>}
    </article>
  );
}

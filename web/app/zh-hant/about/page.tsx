import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/JsonLd";
import { DuongDanBan } from "@/components/ban/Chung";
import { TD } from "@/lib/ban/zh-hant";
import { BAN, GOC_ZH, ldDuongDanZh, metaZh } from "@/lib/zh/goc";
import { vanHanh } from "@/lib/van-hanh";

const D = `${GOC_ZH}/about`;
export const metadata: Metadata = metaZh({ title: "關於 Hieuban：推算方式與資料來源", description: "Hieuban 是來自越南的命理網站。這一頁說明紫微斗數與八字怎麼推算、解說從哪裡來，以及我們不做哪些事。", path: D });

export default function Page() {
  const { email } = vanHanh();
  return (
    <article className="mx-auto max-w-3xl space-y-4">
      <JsonLd data={ldDuongDanZh([{ ten: "關於我們", duong: D }])} />
      <DuongDanBan td={TD} goc={BAN} cap={[{ ten: "關於我們", duong: D }]} />
      <h1 className="text-3xl">關於 Hieuban</h1>
      <p>Hieuban 是一個來自越南的命理與自我認識網站。中文版可以免費使用紫微斗數、八字、塔羅、面相、手相、風水、易經、奇門遁甲、生命靈數、占星和黃曆擇日。目前還是試用版，會依讀者的意見繼續修改。</p>
      <h2 className="pt-4 text-xl">命盤怎麼推算</h2>
      <p>排盤由程式依固定規則計算，同樣的資料每次都得到同樣的結果。紫微斗數依農曆排星，四化照年干；八字以節氣交接的時刻換月，以立春換年，並依出生地的時區與日光節約時間調整。</p>
      <p>派別之間有不同排法的地方，例如子時換日、火星鈴星、閏月，結果頁會寫明我們用的是哪一種。</p>
      <h2 className="pt-4 text-xl">解說從哪裡來</h2>
      <p>解說由編輯部依傳統理論撰寫，初稿有電腦輔助，古籍原文取自《斗數骨髓賦》《三命通會》《滴天髓》《神相全編》《周易》等公版書。中文版還沒有請台灣的專業老師逐頁審訂，看到不對的地方，歡迎告訴我們。</p>
      <h2 className="pt-4 text-xl">我們不做的事</h2>
      <ul className="list-disc space-y-1 pl-6"><li>不預測意外、疾病、壽命或感情結局。</li><li>不販售開光物品，也不推銷任何儀式。</li><li>不要求電話或註冊；姓名只在生命靈數裡使用，不會儲存在伺服器。</li></ul>
      <p className="text-xs text-fg-faint">海外城市資料：<a className="underline" href="https://www.geonames.org" rel="noopener">GeoNames</a>（CC BY 4.0）</p>
      {email && <p>聯絡信箱：<a className="underline" href={`mailto:${email}`}>{email}</a></p>}
    </article>
  );
}

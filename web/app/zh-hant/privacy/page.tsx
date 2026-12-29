import type { Metadata } from "next";
import Lien from "@/components/khung/Lien";
import { JsonLd } from "@/components/seo/JsonLd";
import { DuongDanBan } from "@/components/ban/Chung";
import { XoaMay } from "@/components/ban/XoaMay";
import { TD } from "@/lib/ban/zh-hant";
import { BAN, GOC_ZH, ldDuongDanZh, metaZh } from "@/lib/zh/goc";
import { vanHanh } from "@/lib/van-hanh";

const D = `${GOC_ZH}/privacy`;
export const metadata: Metadata = metaZh({ title: "隱私說明", description: "中文版排盤會用到哪些資料、怎麼使用、會不會儲存，以及網站統計使用的工具。出生資料只用來計算當次結果，不會儲存。", path: D });

export default function Page() {
  const { emailDuLieu } = vanHanh();
  return (
    <article className="mx-auto max-w-3xl space-y-4">
      <JsonLd data={ldDuongDanZh([{ ten: "隱私說明", duong: D }])} />
      <DuongDanBan td={TD} goc={BAN} cap={[{ ten: "隱私說明", duong: D }]} />
      <h1 className="text-3xl">隱私說明</h1>
      <h2 className="pt-2 text-xl">八字、紫微斗數、流年用到的資料</h2>
      <p>出生日期、出生時間、性別、出生地。這些資料送到我們的伺服器計算命盤，算完就丟棄，不寫入資料庫，也不留在你的裝置上。重新整理頁面後，需要再輸入一次。</p>
      <h2 className="pt-2 text-xl">塔羅用到的資料</h2>
      <p>你寫下的問題會送到伺服器，只用來產生這一次的回答，不會儲存。抽到的牌和問題只留在你現在用的裝置上，方便日後回頭看，在塔羅頁面隨時可以刪除。</p>
      <h2 className="pt-2 text-xl">風水、面相、易經占卦用到的資料</h2>
      <p>在風水、面相和生命靈數頁面存下的姓名和出生資料，只留在你現在用的裝置上，三個工具共用；占星頁面也會帶入這份資料，省得你再填一次。雙人合盤時填的對方資料，裝置上也不會留下。生命靈數用的姓名拼音也只留在裝置上。住家方位和平面圖、對著鏡子選的答案、選過的掌紋、占過的卦，也只留在裝置上。計算結果時會送到伺服器，但不會儲存。按下面的按鈕，就能把裝置上的紀錄全部刪除。</p>
      <p>你在八字、紫微斗數和流年頁面選的近況（感情、子女、工作），以及回顧過去幾年時選的答案，只在看那一頁的時候使用，裝置上也不會留下。按下「說中我了」這類按鈕時，我們會儲存那句話的編號、你選的答案，以及一組由 IP 位址換算、無法還原的代碼（避免同一個人重複計算），只用來改進內容，不含姓名和出生資料。你選擇先看哪一種讀法，只留在裝置上。</p>
      <XoaMay nut="刪除這台裝置上的紀錄" xong="已經全部刪除。" />
      <h2 id="anh-mat" className="scroll-mt-24 pt-2 text-xl">臉部和手掌的照片</h2>
      <p>在面相和手相頁面，你可以選擇用照片測量自己的臉或手掌。照片只在你裝置的瀏覽器裡開啟，不會傳出去，相機也不錄影。</p>
      <p>你親自勾選同意並按下測量之後，只有數字會傳送一次到計算伺服器。臉部：標記點座標、照片長寬比，以及裝置從照片算出的最多 40 個數值（鼻子、顴骨、額頭的相對立體程度，拍照時的表情，臉頰、眼下、嘴唇的顏色統計，額頭的清晰度）。手掌：每隻手 21 個標記點的座標、照片長寬比，以及估算掌紋的清晰度、長度和彎度。這些是從一張照片估出來的，不符合的項目可以取消或修改。</p>
      <p>這些數字不儲存、不轉交第三方，也不用來辨認你是誰；照片也不會送到人工智慧服務。臉部照片必須是你本人，而且你已滿 18 歲。你可以隨時在同一頁撤回同意；按上面的刪除按鈕，同意紀錄也會一併清掉。</p>
      <h2 className="pt-2 text-xl">網站統計</h2>
      <p>我們用 Google Analytics 與 PostHog 了解哪些頁面有人看、有沒有讀完。統計資料不包含你的出生資料。Google Analytics 會使用 Cookie，你可以在瀏覽器設定裡封鎖，網站功能不受影響。</p>
      <h2 className="pt-2 text-xl">伺服器與第三方</h2>
      <p>網站與計算伺服器由雲端服務商代管，資料會傳送到台灣以外的地方處理。我們不出售任何資料。</p>
      <h2 className="pt-2 text-xl">你的權利</h2>
      <p>因為伺服器不儲存出生資料，我們這邊沒有檔案可以調閱或刪除。對統計資料有疑問，或想了解更多，請來信。</p>
      {emailDuLieu && <p><a className="underline" href={`mailto:${emailDuLieu}`}>{emailDuLieu}</a></p>}
      <p className="text-sm text-fg-muted">這一頁說明中文版的情形。完整政策請見<Lien href="/en/privacy" hrefLang="en" className="underline">英文版隱私政策</Lien>。</p>
    </article>
  );
}

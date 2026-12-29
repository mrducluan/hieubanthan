/* SINH TỰ ĐỘNG từ bản phồn thể (engine/scripts/sinh_gian_the.py) — không sửa tay. */
import type { Metadata } from "next";
import Lien from "@/components/khung/Lien";
import { JsonLd } from "@/components/seo/JsonLd";
import { DuongDanBan } from "@/components/ban/Chung";
import { XoaMay } from "@/components/ban/XoaMay";
import { TD } from "@/lib/ban/zh-hans";
import { BAN, GOC_ZH, ldDuongDanZh, metaZh } from "@/lib/zh-hans/goc";
import { vanHanh } from "@/lib/van-hanh";

const D = `${GOC_ZH}/privacy`;
export const metadata: Metadata = metaZh({ title: "隐私说明", description: "中文版排盘会用到哪些资料、怎么使用、会不会保存，以及网站统计使用的工具。出生资料只用来计算当次结果，不会保存。", path: D });

export default function Page() {
  const { emailDuLieu } = vanHanh();
  return (
    <article className="mx-auto max-w-3xl space-y-4">
      <JsonLd data={ldDuongDanZh([{ ten: "隐私说明", duong: D }])} />
      <DuongDanBan td={TD} goc={BAN} cap={[{ ten: "隐私说明", duong: D }]} />
      <h1 className="text-3xl">隐私说明</h1>
      <h2 className="pt-2 text-xl">八字、紫微斗数、流年用到的资料</h2>
      <p>出生日期、出生时间、性别、出生地。这些资料送到我们的服务器计算命盘，算完就丢弃，不写入数据库，也不留在你的设备上。刷新页面后，需要再输入一次。</p>
      <h2 className="pt-2 text-xl">塔罗用到的资料</h2>
      <p>你写下的问题会送到服务器，只用来产生这一次的回答，不会保存。抽到的牌和问题只留在你现在用的设备上，方便日后回头看，在塔罗页面随时可以删除。</p>
      <h2 className="pt-2 text-xl">风水、面相、易经占卦用到的资料</h2>
      <p>在风水、面相和生命灵数页面存下的姓名和出生资料，只留在你现在用的设备上，三个工具共用；占星页面也会带入这份资料，省得你再填一次。双人合盘时填的对方资料，设备上也不会留下。生命灵数用的姓名拼音也只留在设备上。住家方位和平面图、对着镜子选的答案、选过的掌纹、占过的卦，也只留在设备上。计算结果时会送到服务器，但不会保存。按下面的按钮，就能把设备上的记录全部删除。</p>
      <p>你在八字、紫微斗数和流年页面选的近况（感情、子女、工作），以及回顾过去几年时选的答案，只在看那一页的时候使用，设备上也不会留下。按下“说中我了”这类按钮时，我们会保存那句话的编号、你选的答案，以及一组由 IP 位址换算、无法还原的代码（避免同一个人重复计算），只用来改进内容，不含姓名和出生资料。你选择先看哪一种读法，只留在设备上。</p>
      <XoaMay nut="删除这台设备上的记录" xong="已经全部删除。" />
      <h2 id="anh-mat" className="scroll-mt-24 pt-2 text-xl">脸部和手掌的照片</h2>
      <p>在面相和手相页面，你可以选择用照片测量自己的脸或手掌。照片只在你设备的浏览器里开启，不会传出去，相机也不录影。</p>
      <p>你亲自勾选同意并按下测量之后，只有数字会传送一次到计算服务器。脸部：标记点坐标、照片长宽比，以及设备从照片算出的最多 40 个数值（鼻子、颧骨、额头的相对立体程度，拍照时的表情，脸颊、眼下、嘴唇的颜色统计，额头的清晰度）。手掌：每只手 21 个标记点的坐标、照片长宽比，以及估算掌纹的清晰度、长度和弯度。这些是从一张照片估出来的，不符合的项目可以取消或修改。</p>
      <p>这些数字不保存、不转交第三方，也不用来辨认你是谁；照片也不会送到人工智能服务。脸部照片必须是你本人，而且你已满 18 岁。你可以随时在同一页撤回同意；按上面的删除按钮，同意记录也会一并清掉。</p>
      <h2 className="pt-2 text-xl">网站统计</h2>
      <p>我们用 Google Analytics 与 PostHog 了解哪些页面有人看、有没有读完。统计资料不包含你的出生资料。Google Analytics 会使用 Cookie，你可以在浏览器设置里禁用，网站功能不受影响。</p>
      <h2 className="pt-2 text-xl">服务器与第三方</h2>
      <p>网站与计算服务器由云服务商托管，资料会传送到你所在国家以外的地方处理。我们不出售任何资料。</p>
      <h2 className="pt-2 text-xl">你的权利</h2>
      <p>因为服务器不保存出生资料，我们这边没有档案可以查阅或删除。对统计资料有疑问，或想了解更多，请来信。</p>
      {emailDuLieu && <p><a className="underline" href={`mailto:${emailDuLieu}`}>{emailDuLieu}</a></p>}
      <p className="text-sm text-fg-muted">这一页说明中文版的情形。完整政策请见<Lien href="/en/privacy" hrefLang="en" className="underline">英文版隐私政策</Lien>。</p>
    </article>
  );
}

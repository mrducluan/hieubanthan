/* SINH TỰ ĐỘNG từ bản phồn thể (engine/scripts/sinh_gian_the.py) — không sửa tay. */
import type { Metadata } from "next";
import Lien from "@/components/khung/Lien";
import { GOC_ZH } from "@/lib/zh-hans/goc";

export const metadata: Metadata = { title: { absolute: "找不到这一页｜Hieuban" }, robots: { index: false, follow: true } };

export default function KhongThay() {
  return (
    <div className="mx-auto max-w-md py-16 text-center" data-testid="khong-tim-thay-zh">
      <h1 className="text-2xl">找不到这一页</h1>
      <p className="mt-3 text-fg-muted">网址可能打错了，或这一页还没有中文版。</p>
      <p className="mt-6"><Lien className="underline" href={GOC_ZH}>回到首页</Lien></p>
    </div>
  );
}

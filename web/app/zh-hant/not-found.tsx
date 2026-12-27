import type { Metadata } from "next";
import Lien from "@/components/khung/Lien";
import { GOC_ZH } from "@/lib/zh/goc";

export const metadata: Metadata = { title: { absolute: "找不到這一頁｜Hieuban" }, robots: { index: false, follow: true } };

export default function KhongThay() {
  return (
    <div className="mx-auto max-w-md py-16 text-center" data-testid="khong-tim-thay-zh">
      <h1 className="text-2xl">找不到這一頁</h1>
      <p className="mt-3 text-fg-muted">網址可能打錯了，或這一頁還沒有中文版。</p>
      <p className="mt-6"><Lien className="underline" href={GOC_ZH}>回到首頁</Lien></p>
    </div>
  );
}

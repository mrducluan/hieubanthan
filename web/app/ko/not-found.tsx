import type { Metadata } from "next";
import Lien from "@/components/khung/Lien";
import { GOC_KO } from "@/lib/ko/goc";

export const metadata: Metadata = { title: { absolute: "페이지를 찾을 수 없어요 | Hieuban" }, robots: { index: false, follow: true } };
export default function KhongThay() {
  return (
    <div className="mx-auto max-w-md py-16 text-center" data-testid="khong-tim-thay-ko">
      <h1 className="text-2xl">페이지를 찾을 수 없어요</h1>
      <p className="mt-3 text-fg-muted">주소가 잘못되었거나 아직 한국어로 준비되지 않은 페이지예요.</p>
      <p className="mt-6"><Lien className="underline" href={GOC_KO}>홈으로 가기</Lien></p>
    </div>
  );
}

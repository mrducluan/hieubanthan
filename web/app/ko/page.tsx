import type { Metadata } from "next";
import Lien from "@/components/khung/Lien";
import { JsonLd } from "@/components/seo/JsonLd";
import { HoiDapKo } from "@/components/ko/Chung";
import { CAC_CUM, CUM_KO, duongCumKo, GOC_KO, ldHoiDapKo, metaKo, MO_TA_SITE_KO, SAJU } from "@/lib/ko/goc";
import { urlDayDu } from "@/lib/seo";

export const metadata: Metadata = metaKo({ title: "무료 사주풀이, 쉬운 말로 읽는 내 사주", description: MO_TA_SITE_KO, path: GOC_KO });
const HOI = [
  { hoi: "정말 무료인가요? 회원가입이 필요한가요?", dap: "네, 무료예요. 이름, 전화번호, 회원가입 없이 생년월일과 시각, 성별, 태어난 곳만 넣으면 바로 결과가 나와요." },
  { hoi: "태어난 시각을 모르면 어떻게 하나요?", dap: "출생증명서나 산모수첩, 아기 수첩에 적혀 있는 경우가 있으니 가족에게 먼저 물어보세요. 대략만 안다면 앞뒤 시각으로 한 번씩 뽑아 보고 어느 쪽 설명이 더 맞는지 견주어 보세요." },
  { hoi: "앞으로 일어날 일을 알려 주나요?", dap: "아니요. 사주는 타고난 성향과 흐름을 읽는 전통 방법이에요. 사고나 병, 수명을 맞히지 않고, 장점과 살필 점, 오늘 해 볼 만한 작은 일을 적어 드려요." },
  { hoi: "입력한 생년월일은 저장되나요?", dap: "저장하지 않아요. 결과를 계산한 뒤 바로 지워지고, 기기에도 남지 않아요." },
];

export default function Page() {
  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "WebPage", inLanguage: "ko", name: "Hieuban 한국어", url: urlDayDu(GOC_KO), description: MO_TA_SITE_KO }} />
      <JsonLd data={ldHoiDapKo(HOI)} />
      <h1 className="text-3xl sm:text-4xl">내 사주, 쉬운 말로 읽어 보세요</h1>
      <p className="mt-3 max-w-2xl text-lg text-fg-muted">어려운 한자 풀이 대신 장점, 살필 점, 오늘 해 볼 일을 알려 드려요. 어떻게 계산했는지도 숨기지 않아요.</p>
      <p className="mt-6"><Lien href={SAJU} className="btn-primary-v2 inline-flex min-h-12 items-center rounded-full px-8 font-semibold">무료로 사주 보기</Lien></p>
      <h2 className="mt-12 text-2xl">사주에 나오는 말부터 알아볼까요?</h2>
      <ul className="mt-3 grid gap-3 sm:grid-cols-2">{CAC_CUM.map((k) => <li key={k}><Lien href={duongCumKo(k)} className="glass block h-full rounded-2xl p-4 hover:border-jade"><span className="font-semibold">{CUM_KO[k].ten}</span><span className="mt-1 block text-fg-muted">{CUM_KO[k].dan}</span></Lien></li>)}</ul>
      <HoiDapKo ds={HOI} />
    </>
  );
}

import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/JsonLd";
import { DuongDanKo, HoiDapKo, LuoiMucKo } from "@/components/ko/Chung";
import { SajuKo } from "@/components/ko/SajuKo";
import { mucLucKo } from "@/lib/ko/engine";
import { CAC_CUM, CUM_KO, ldDuongDanKo, ldHoiDapKo, metaKo, SAJU } from "@/lib/ko/goc";
import { urlDayDu } from "@/lib/seo";

const MO_TA = "양력 생년월일과 태어난 시각을 넣으면 사주팔자를 무료로 뽑아 드려요. 일간 성격, 오행 비율, 신강·신약, 십성, 지금 대운과 세운까지 한 번에 확인하세요.";
export const metadata: Metadata = metaKo({ title: "무료 사주·만세력 보기: 일간·오행·십성·대운", description: MO_TA, path: SAJU });
const HOI = [
  { hoi: "왜 다른 만세력과 시주가 다르게 나오나요?", dap: "한국 표준시는 동경 135도 기준인데 서울은 약 127도에 있어서 실제 해의 위치와 32분쯤 차이가 나요. 1954년 3월부터 1961년 8월까지는 127.5도 기준이라 차이가 2분쯤이에요. 이 사이트는 태어난 곳에 맞춰 시각을 보정하고, 원하면 보정을 끌 수 있어요. 밤 11시 이후를 다음 날로 보는지도 사이트마다 달라요." },
  { hoi: "음력 생일로 봐도 되나요?", dap: "지금은 양력만 받아요. 음력 생일만 안다면 달력 앱이나 천문연구원 음양력 변환으로 양력 날짜를 찾은 뒤 넣어 주세요. 윤달인지도 꼭 확인하세요." },
  { hoi: "1월에 태어났는데 띠가 다르게 나와요.", dap: "사주에서는 설날이 아니라 입춘, 곧 2월 4일 무렵에 해가 바뀌어요. 그래서 1월이나 입춘 전에 태어난 사람은 앞선 해의 연주를 써요." },
  { hoi: "없는 오행은 꼭 채워야 하나요?", dap: "그렇지 않아요. 어떤 오행이 없다는 건 그쪽을 의식해서 써야 한다는 정도의 뜻이에요. 일간의 강약과 태어난 계절을 함께 봐야 무엇을 채울지 정할 수 있어요." },
];

export default async function Page() {
  const ml = await mucLucKo();
  return (
    <>
      <JsonLd data={ldDuongDanKo([{ ten: "사주 보기", duong: SAJU }])} />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "Service", name: "무료 사주팔자", serviceType: "사주풀이", inLanguage: "ko", url: urlDayDu(SAJU), description: MO_TA, isAccessibleForFree: true, provider: { "@type": "Organization", name: "Hieuban", url: urlDayDu("/") } }} />
      <JsonLd data={ldHoiDapKo(HOI)} />
      <DuongDanKo cap={[{ ten: "사주 보기", duong: SAJU }]} />
      <h1 className="text-3xl sm:text-4xl">무료 사주 보기: 여덟 글자에 담긴 나</h1>
      <p className="mb-6 mt-3 max-w-2xl text-lg text-fg-muted">여덟 글자 가운데 일주의 윗글자가 바로 나예요. 나머지 일곱 글자는 내 곁의 사람과 일을 말해요.</p>
      <SajuKo noiSinh={ml.noi_sinh} />
      {CAC_CUM.map((c) => <section key={c} className="mt-12"><h2 className="mb-3 text-2xl">{CUM_KO[c].ten}</h2><LuoiMucKo cum={c} ds={ml.cum[c]} /></section>)}
      <HoiDapKo ds={HOI} />
    </>
  );
}

import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/JsonLd";
import { DuongDanBan } from "@/components/ban/Chung";
import { TD } from "@/lib/ban/ko";
import { BAN, GOC_KO, ldDuongDanKo, metaKo } from "@/lib/ko/goc";
import { vanHanh } from "@/lib/van-hanh";

const D = `${GOC_KO}/about`, CAP = [{ ten: "소개", duong: D }];
export const metadata: Metadata = metaKo({ title: "Hieuban 소개와 사주 계산 방법", description: "Hieuban은 베트남에서 만든 명리 사이트예요. 사주를 어떻게 계산하는지, 풀이는 어디에서 왔는지, 무엇을 하지 않는지 적어 두었어요.", path: D });

export default function Page() {
  const { email } = vanHanh();
  return (
    <article className="mx-auto max-w-3xl space-y-4">
      <JsonLd data={ldDuongDanKo(CAP)} />
      <DuongDanBan td={TD} goc={BAN} cap={CAP} />
      <h1 className="text-3xl">Hieuban을 소개해요</h1>
      <p>Hieuban은 베트남에서 만든 사이트로, 명리로 나를 알아보는 곳이에요. 한국어판에서는 사주와 자미두수, 타로, 관상, 손금, 풍수, 주역, 기문둔갑, 수비학, 점성술, 택일을 모두 무료로 볼 수 있어요. 아직 시험 단계라 읽는 분들의 의견을 들으며 고쳐 가고 있어요.</p>
      <h2 className="pt-4 text-xl">사주는 이렇게 계산해요</h2>
      <p>정해진 규칙대로 프로그램이 계산하기 때문에 같은 정보를 넣으면 늘 같은 결과가 나와요. 해는 입춘에, 달은 절기가 드는 시각에 바뀌고, 태어난 곳의 시간대와 서머타임도 반영해요.</p>
      <p>한국에서 태어난 분은 경도에 맞춰 시각을 보정하는 것이 기본값이에요. 밤 11시부터 자정 사이는 야자시로 보아 일주를 그날 그대로 둬요. 다르게 보는 방법도 있어서 결과 화면에 어떤 기준을 썼는지 적어 드려요.</p>
      <h2 className="pt-4 text-xl">풀이는 어디에서 왔나요?</h2>
      <p>전통 이론을 바탕으로 편집부가 정리했고 초안과 검토에는 컴퓨터의 도움을 받았어요. 원문은 저작권이 끝난 적천수, 삼명통회, 신상전편, 주역 같은 고전에서 가져왔어요. 아직 한국의 전문가가 감수한 글은 아니니, 틀린 곳이 보이면 알려 주세요.</p>
      <h2 className="pt-4 text-xl">하지 않는 일</h2>
      <ul className="list-disc space-y-1 pl-6"><li>사고, 병, 수명, 이별을 예언하지 않아요.</li><li>물건이나 의식을 팔지 않아요.</li><li>전화번호나 회원가입을 요구하지 않아요. 이름은 수비학에서만 쓰고 서버에 저장하지 않아요.</li></ul>
      <p className="text-xs text-fg-faint">해외 도시 데이터: <a className="underline" href="https://www.geonames.org" rel="noopener">GeoNames</a> (CC BY 4.0)</p>
      {email && <p>문의 메일: <a className="underline" href={`mailto:${email}`}>{email}</a></p>}
    </article>
  );
}

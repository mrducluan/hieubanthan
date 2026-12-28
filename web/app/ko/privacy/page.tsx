import type { Metadata } from "next";
import Lien from "@/components/khung/Lien";
import { JsonLd } from "@/components/seo/JsonLd";
import { DuongDanBan } from "@/components/ban/Chung";
import { TD } from "@/lib/ban/ko";
import { BAN, GOC_KO, ldDuongDanKo, metaKo } from "@/lib/ko/goc";
import { vanHanh } from "@/lib/van-hanh";

const D = `${GOC_KO}/privacy`, CAP = [{ ten: "개인정보 안내", duong: D }];
export const metadata: Metadata = metaKo({ title: "개인정보 안내", description: "한국어판에서 사주를 볼 때 어떤 정보를 쓰는지, 저장하는지, 방문 통계에는 무엇을 쓰는지 안내해요. 생년월일은 결과 계산에만 쓰고 저장하지 않아요.", path: D });

export default function Page() {
  const { emailDuLieu } = vanHanh();
  return (
    <article className="mx-auto max-w-3xl space-y-4">
      <JsonLd data={ldDuongDanKo(CAP)} />
      <DuongDanBan td={TD} goc={BAN} cap={CAP} />
      <h1 className="text-3xl">개인정보 안내</h1>
      <h2 className="pt-2 text-xl">사주를 볼 때 쓰는 정보</h2>
      <p>생년월일, 태어난 시각, 성별, 태어난 곳이에요. 서버로 보내 결과를 계산한 뒤 바로 지우고, 데이터베이스에도 기기에도 남기지 않아요. 페이지를 새로 열면 다시 입력해야 해요.</p>
      <h2 className="pt-2 text-xl">타로에서 쓰는 정보</h2>
      <p>적어 주신 질문은 서버로 보내 이번 답을 만드는 데만 쓰고 저장하지 않아요. 뽑은 카드와 질문은 지금 쓰는 기기에만 남아서 나중에 다시 볼 수 있고, 타로 페이지에서 언제든 지울 수 있어요.</p>
      <h2 className="pt-2 text-xl">방문 통계</h2>
      <p>어떤 글을 읽는지, 끝까지 읽는지 알아보려고 구글 애널리틱스와 PostHog를 써요. 통계에는 생년월일이 들어가지 않아요. 구글 애널리틱스는 쿠키를 쓰는데, 브라우저 설정에서 막아도 사주는 그대로 볼 수 있어요.</p>
      <h2 className="pt-2 text-xl">서버와 외부 업체</h2>
      <p>사이트와 계산 서버는 클라우드 업체가 운영하는 곳에 있어서 정보가 한국 밖으로 전송돼 처리돼요. 어떤 정보도 팔지 않아요.</p>
      <h2 className="pt-2 text-xl">나의 권리</h2>
      <p>생년월일을 저장하지 않기 때문에 열람하거나 지울 기록이 없어요. 통계에 대해 궁금한 점이 있으면 메일을 보내 주세요.</p>
      {emailDuLieu && <p><a className="underline" href={`mailto:${emailDuLieu}`}>{emailDuLieu}</a></p>}
      <p className="text-sm text-fg-muted">이 글은 한국어판에만 해당해요. 전체 내용은 <Lien href="/en/privacy" hrefLang="en" className="underline">영어 개인정보 처리방침</Lien>에서 볼 수 있어요.</p>
    </article>
  );
}

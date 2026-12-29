import type { Metadata } from "next";
import Lien from "@/components/khung/Lien";
import { JsonLd } from "@/components/seo/JsonLd";
import { DuongDanBan } from "@/components/ban/Chung";
import { XoaMay } from "@/components/ban/XoaMay";
import { TD } from "@/lib/ban/ko";
import { BAN, GOC_KO, ldDuongDanKo, metaKo } from "@/lib/ko/goc";
import { vanHanh } from "@/lib/van-hanh";

const D = `${GOC_KO}/privacy`, CAP = [{ ten: "개인정보 안내", duong: D }];
export const metadata: Metadata = metaKo({ title: "개인정보 안내", description: "한국어판에서 사주를 볼 때 어떤 정보를 쓰는지, 저장하는지, 방문 통계에는 무엇을 쓰는지 안내해요. 생년월일은 결과 계산에만 쓰고 서버에 저장하지 않아요.", path: D });

export default function Page() {
  const { emailDuLieu } = vanHanh();
  return (
    <article className="mx-auto max-w-3xl space-y-4">
      <JsonLd data={ldDuongDanKo(CAP)} />
      <DuongDanBan td={TD} goc={BAN} cap={CAP} />
      <h1 className="text-3xl">개인정보 안내</h1>
      <h2 className="pt-2 text-xl">사주·자미두수·신년운세에서 쓰는 정보</h2>
      <p>생년월일, 태어난 시각, 성별, 태어난 곳이에요. 서버로 보내 결과를 계산한 뒤 바로 지우고, 데이터베이스에도 기기에도 남기지 않아요. 페이지를 새로 열면 다시 입력해야 해요.</p>
      <h2 className="pt-2 text-xl">타로에서 쓰는 정보</h2>
      <p>적어 주신 질문은 서버로 보내 이번 답을 만드는 데만 쓰고 저장하지 않아요. 뽑은 카드와 질문은 지금 쓰는 기기에만 남아서 나중에 다시 볼 수 있고, 타로 페이지에서 언제든 지울 수 있어요.</p>
      <h2 className="pt-2 text-xl">풍수·관상·주역점에서 쓰는 정보</h2>
      <p>풍수, 관상, 수비학에서 이름과 생년월일을 저장하면 지금 쓰는 기기에만 남고, 세 도구가 함께 써요. 점성술 페이지도 이 정보를 불러와 입력란을 채워 줘요. 궁합 차트에 넣은 상대의 정보는 기기에도 남지 않아요. 수비학에서 고친 영문 이름도 기기에만 남아요. 집의 방향과 평면도, 거울을 보며 고른 답, 손금에서 고른 무늬, 뽑은 괘 목록도 기기에만 남아요. 결과를 계산할 때 서버로 보내지만 저장하지 않아요. 아래 버튼을 누르면 기기에 남은 기록이 모두 지워져요.</p>
      <p>사주, 자미두수, 신년운세에서 고른 지금 상황(연애, 자녀, 일)과 지난 해를 돌아보며 고른 답은 그 페이지를 보는 동안에만 쓰고, 기기에도 남기지 않아요. ‘나와 맞아요’ 같은 버튼을 누르면 문장 번호와 고른 답, 그리고 IP 주소를 되돌릴 수 없게 바꾼 값(같은 사람을 두 번 세지 않으려는 것)을 저장해서 글을 고치는 데만 써요. 이름과 생년월일은 들어가지 않아요. 어떤 풀이 방식을 먼저 볼지 고른 것은 기기에만 남아요.</p>
      <XoaMay nut="이 기기에 남은 기록 지우기" xong="모두 지웠어요." />
      <h2 id="anh-mat" className="scroll-mt-24 pt-2 text-xl">얼굴 사진과 손 사진</h2>
      <p>관상과 손금 페이지에서는 원하면 내 얼굴이나 손바닥을 사진으로 잴 수 있어요. 사진은 내 기기의 브라우저 안에서만 열리고 밖으로 보내지 않으며, 카메라도 녹화하지 않아요.</p>
      <p>동의 칸에 직접 체크하고 재기를 누르면 숫자만 계산 서버로 한 번 보내요. 얼굴은 기준점 좌표, 사진의 가로세로 비율, 기기가 사진에서 계산한 최대 40개의 수치(코·광대·이마의 상대적인 높낮이, 찍을 때의 표정, 볼·눈 밑·입술의 색 통계, 이마의 선명도)예요. 손은 손마다 기준점 21개의 좌표, 사진의 가로세로 비율, 어림한 손금의 선명도와 길이와 굽은 정도예요. 사진 한 장으로 어림한 값이라 맞지 않는 항목은 빼거나 고칠 수 있어요.</p>
      <p>이 숫자는 저장하지 않고, 다른 곳에 넘기지 않고, 누구인지 알아보는 데 쓰지 않아요. 사진을 인공지능 서비스로 보내지도 않아요. 얼굴 사진은 반드시 본인 것이어야 하고 만 18세 이상이어야 해요. 동의는 같은 페이지에서 언제든 철회할 수 있고, 위의 버튼을 눌러도 동의 기록이 지워져요.</p>
      <h2 className="pt-2 text-xl">방문 통계</h2>
      <p>어떤 글을 읽는지, 끝까지 읽는지 알아보려고 구글 애널리틱스와 PostHog를 써요. 통계에는 생년월일이 들어가지 않아요. 구글 애널리틱스는 쿠키를 쓰는데, 브라우저 설정에서 막아도 사주는 그대로 볼 수 있어요.</p>
      <h2 className="pt-2 text-xl">서버와 외부 업체</h2>
      <p>사이트와 계산 서버는 클라우드 업체가 운영하는 곳에 있어서 정보가 한국 밖으로 전송돼 처리돼요. 어떤 정보도 팔지 않아요.</p>
      <h2 className="pt-2 text-xl">나의 권리</h2>
      <p>서버에 생년월일을 저장하지 않기 때문에 저희 쪽에는 열람하거나 지울 기록이 없어요. 통계에 대해 궁금한 점이 있으면 메일을 보내 주세요.</p>
      {emailDuLieu && <p><a className="underline" href={`mailto:${emailDuLieu}`}>{emailDuLieu}</a></p>}
      <p className="text-sm text-fg-muted">이 글은 한국어판에만 해당해요. 전체 내용은 <Lien href="/en/privacy" hrefLang="en" className="underline">영어 개인정보 처리방침</Lien>에서 볼 수 있어요.</p>
    </article>
  );
}

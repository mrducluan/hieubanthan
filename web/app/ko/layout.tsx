// KO-1 — khung riêng của bản thử tiếng Hàn: chỉ dẫn tới trang có chữ Hàn.
import type { Metadata } from "next";
import type { ReactNode } from "react";
import Lien from "@/components/khung/Lien";
import { NutChonNgonNgu } from "@/components/khung/DoiNgonNgu";
import { Logo } from "@/components/khung/Logo";
import { CAC_CUM, CUM_KO, duongCumKo, GOC_KO, MO_TA_SITE_KO, SAJU } from "@/lib/ko/goc";
import { coUngHoEn } from "@/lib/ung-ho";
import { vanHanh } from "@/lib/van-hanh";
import css from "@/components/ko/ko.module.css";

export const metadata: Metadata = { title: { absolute: "페이지를 찾을 수 없어요 | Hieuban" }, description: MO_TA_SITE_KO, robots: { index: false, follow: true } };   // trang con tự khai đè
const L = "inline-flex min-h-9 items-center hover:underline";

export default function Layout({ children }: { children: ReactNode }) {
  const { email } = vanHanh();
  return (
    <div className={`${css.khung} flex min-h-dvh flex-col`}>
      <header className="glass-chrome sticky top-0 z-40 border-b border-line/60">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-2 px-4">
          <Lien href={GOC_KO} className="flex min-h-11 items-center gap-2 font-semibold"><Logo className="h-6 w-auto" />Hieuban</Lien>
          <div className="flex items-center gap-1">
            <nav aria-label="주 메뉴" className="flex">
              <Lien href={SAJU} className="flex min-h-11 items-center whitespace-nowrap rounded-lg px-2 hover:bg-surface-2 sm:px-3">사주 보기</Lien>
              {CAC_CUM.map((k) => <Lien key={k} href={duongCumKo(k)} className="hidden min-h-11 items-center whitespace-nowrap rounded-lg px-3 hover:bg-surface-2 sm:flex">{CUM_KO[k].ten.split(" ")[0]}</Lien>)}
            </nav>
            <NutChonNgonNgu dang="ko" />
          </div>
        </div>
      </header>
      <main id="noi-dung" className="mx-auto w-full max-w-5xl flex-1 px-4 pb-16 pt-8">{children}</main>
      <footer className="border-t border-line/60 bg-surface/40 text-sm text-fg-muted">
        <div className="mx-auto grid max-w-5xl gap-6 px-4 py-8 sm:grid-cols-3">
          <div><p className="font-semibold text-fg">Hieuban</p><p className="mt-1">나를 돌아보고 전통문화를 이해하기 위한 글이에요. 의사, 변호사, 재무 전문가의 조언을 대신하지 않아요.</p></div>
          <ul>{CAC_CUM.map((k) => <li key={k}><Lien className={L} href={duongCumKo(k)}>{CUM_KO[k].ten}</Lien></li>)}</ul>
          <ul>
            <li><Lien className={L} href={`${GOC_KO}/about`}>소개와 계산 방법</Lien></li>
            <li><Lien className={L} href={`${GOC_KO}/privacy`}>개인정보 안내</Lien></li>
            {email && <li><a className={L} href={`mailto:${email}`}>문의 메일</a></li>}
            {coUngHoEn() && <li><Lien className={L} href="/en/support" hrefLang="en">후원하기(영어 페이지)</Lien></li>}
          </ul>
        </div>
      </footer>
    </div>
  );
}

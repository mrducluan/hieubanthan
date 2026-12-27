// ZH-1 — khung riêng của bản thử phồn thể: đầu trang + chân trang gọn, chỉ dẫn tới trang có chữ phồn thể.
import type { Metadata } from "next";
import type { ReactNode } from "react";
import Lien from "@/components/khung/Lien";
import { NutChonNgonNgu } from "@/components/khung/DoiNgonNgu";
import { Logo } from "@/components/khung/Logo";
import { CUM_ZH, duongCum, GOC_ZH, MO_TA_SITE_ZH, type MaCum } from "@/lib/zh/goc";
import { coUngHoEn } from "@/lib/ung-ho";
import { vanHanh } from "@/lib/van-hanh";
import css from "@/components/zh/zh.module.css";

export const metadata: Metadata = { title: { absolute: "找不到這一頁｜Hieuban" }, description: MO_TA_SITE_ZH, robots: { index: false, follow: true } };   // trang con tự khai đè

const MENU = [["紫微斗數", `${GOC_ZH}/ziwei`], ["八字", `${GOC_ZH}/bazi`]] as const;

export default function Layout({ children }: { children: ReactNode }) {
  const { email } = vanHanh();
  return (
    <div className={`${css.khung} flex min-h-dvh flex-col`}>
      <header className="glass-chrome sticky top-0 z-40 border-b border-line/60">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-2 px-4">
          <Lien href={GOC_ZH} className="flex min-h-11 items-center gap-2 font-semibold"><Logo className="h-6 w-auto" />Hieuban</Lien>
          <div className="flex items-center gap-1">
            <nav aria-label="主選單" className="flex">
              {MENU.map(([t, h]) => <Lien key={h} href={h} className="flex min-h-11 items-center whitespace-nowrap rounded-lg px-2 hover:bg-surface-2 sm:px-3">{t}</Lien>)}
            </nav>
            <NutChonNgonNgu dang="zh" />
          </div>
        </div>
      </header>
      <main id="noi-dung" className="mx-auto w-full max-w-5xl flex-1 px-4 pb-16 pt-8">{children}</main>
      <footer className="border-t border-line/60 bg-surface/40 text-sm text-fg-muted">
        <div className="mx-auto grid max-w-5xl gap-6 px-4 py-8 sm:grid-cols-3">
          <div><p className="font-semibold text-fg">Hieuban</p><p className="mt-1">內容供你認識自己、了解傳統文化，不能代替醫師、律師或理財顧問的意見。</p></div>
          <ul>{(Object.keys(CUM_ZH) as MaCum[]).map((k) => <li key={k}><Lien className="inline-flex min-h-9 items-center hover:underline" href={duongCum(k)}>{CUM_ZH[k].ten}</Lien></li>)}</ul>
          <ul>
            <li><Lien className="inline-flex min-h-9 items-center hover:underline" href={`${GOC_ZH}/about`}>關於我們與推算方式</Lien></li>
            <li><Lien className="inline-flex min-h-9 items-center hover:underline" href={`${GOC_ZH}/privacy`}>隱私說明</Lien></li>
            {email && <li><a className="inline-flex min-h-9 items-center hover:underline" href={`mailto:${email}`}>聯絡信箱</a></li>}
            {coUngHoEn() && <li><Lien className="inline-flex min-h-9 items-center hover:underline" href="/en/support" hrefLang="en">贊助我們（英文頁面）</Lien></li>}
            <li><Lien className="inline-flex min-h-9 items-center hover:underline" href="/en" hrefLang="en" lang="en">English</Lien>
              <span aria-hidden className="mx-2">·</span><Lien className="inline-flex min-h-9 items-center hover:underline" href="/" hrefLang="vi" lang="vi">Tiếng Việt</Lien></li>
          </ul>
        </div>
      </footer>
    </div>
  );
}

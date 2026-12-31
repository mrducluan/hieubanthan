import { DinhNghiaKim } from "@/components/minh-hoa/TrangTri";
import { cache, Suspense } from "react";
import type { Metadata, Viewport } from "next";
import type { CSSProperties, ReactNode } from "react";
import { cookies, headers } from "next/headers";
import { GoiYTiengAnh } from "@/components/khung/GoiYTiengAnh";
import { GoiYNgonNguDaChon } from "@/components/khung/GoiYNgonNguDaChon";
import { Newsreader, Be_Vietnam_Pro } from "next/font/google";
import { HopThoaiSao } from "@/components/sao/HopThoaiSao";
import { ThuongVe } from "@/components/sao/ThuongVe";
import { BaoDaMoThongBao } from "@/components/li-xi/BaoDaMoThongBao";
import { DangKyApp } from "@/components/khung/DangKyApp";
import { CapNhatApp } from "@/components/khung/CapNhatApp";
import { ThongBaoTrongApp } from "@/components/khung/ThongBaoTrongApp";
import { GhiVaoTrang } from "@/components/khung/GhiVaoTrang";
import { ChanTrang, ChanTrangBan, ChanTrangEn } from "@/components/khung/ChanTrang";
import { RoiBan } from "@/components/ban/RoiBan";
import { BAN } from "@/lib/ban";
import { menuEn, tabDuoiEn } from "@/lib/khung-en";
import { MENU_DAU_TRANG } from "@/lib/menu-dau-trang";
import { namThoiGianToi } from "@/lib/nam";
import { banVietTrangEn } from "@/lib/kien-thuc";
import { ThanhTren, TabDuoi } from "@/components/khung/DieuHuong";
import { ThanhBenTrai } from "@/components/khung/ThanhBenTrai";
import { MA_KHOI_DONG_CHU_DE } from "@/components/khung/ChuDe";
import { ThanhMang } from "@/components/khung/ThanhMang";
import { ThanhMangDem } from "@/components/khung/ThanhMangDem";
import { TabDuoiCms, ThanhTrenCms } from "@/components/khung/MenuCms";
import { JsonLd } from "@/components/seo/JsonLd";
import { GhiGioiThieu } from "@/components/khung/GhiGioiThieu";
import { GiamSat } from "@/components/khung/GiamSat";
import { GtmNoScript } from "@/components/khung/GoogleTagManager";
import { DoLuongGoogle } from "@/components/khung/DoLuongGoogle";
import { MetaPixel, MetaPixelNoScript } from "@/components/khung/MetaPixel";
import { HoiDongYCookie } from "@/components/khung/HoiDongYCookie";
import { goiLd, ldToChuc, ldUngDung, ldWebsite, MO_TA_SITE, siteUrl, TEN_SITE } from "@/lib/seo";
import { ThongBaoSite } from "@/components/khung/ThongBaoSite";
import "./globals.css";
import { DaiXemNhap } from "@/components/cms/DaiXemNhap";
import { gocCms } from "@/lib/csp";
import { ChuChung } from "@/components/cms/ChuChung";
import { chuChungCms } from "@/lib/cms";
import { banTiengAnh, dangXemNhap, duongXemNhap } from "@/lib/noi-dung-trang";
import { LA_MA_EN, langHtml } from "@/lib/ngon-ngu";
import { NgonNguProvider } from "@/components/khung/NgonNgu";
import { maChonNhomNhap } from "@/lib/thu-nghiem-nhap";
import { DuongKhungProvider } from "@/components/khung/DuongKhung";

// Display: Newsreader — serif, chữ số đẹp cho con số lớn. Body: Be Vietnam Pro — thiết kế cho tiếng Việt.
// PERF-1: tách nghiêng ra bản riêng KHÔNG preload — bản nghiêng (64 KB) chỉ dùng ở vài câu trích, trước đây
// được preload trên mọi trang. Bản thường vẫn preload. Dùng qua lớp .italic trong vùng font-serif (globals.css).
const display = Newsreader({
  subsets: ["vietnamese", "latin"],
  style: ["normal"],
  variable: "--font-display",
  display: "swap",
});
const displayNghieng = Newsreader({
  subsets: ["vietnamese", "latin"],
  style: ["italic"],
  variable: "--font-display-italic",
  display: "swap",
  preload: false,
});
const body = Be_Vietnam_Pro({
  subsets: ["vietnamese", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-body",
  display: "swap",
});

// Chữ Hán (Noto Serif TC) KHÔNG còn ở bố cục gốc (tốc độ điện thoại 2026-12-11): ~100 khai báo @font-face (~37 KB CSS nén)
// từng chặn hiển thị mọi trang. Nay chỉ nạp qua components/khung/NapPhongHan.tsx ở chỗ thật sự vẽ chữ Hán (lib/phong-han.ts).

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: "Hiểu Bản Thân — Huyền học & thấu hiểu bản thân miễn phí", template: "%s · Hiểu Bản Thân" },
  description: MO_TA_SITE,
  applicationName: TEN_SITE,
  category: "lifestyle",
  // KHÔNG đặt canonical ở layout (con kế thừa sẽ trỏ hết về "/"); mỗi trang tự khai canonical.
  alternates: { types: { "text/plain": [{ url: "/llms.txt", title: "llms.txt" }] } },
  formatDetection: { telephone: false, email: false, address: false },
  openGraph: {
    type: "website", locale: "vi_VN", siteName: TEN_SITE, url: "/",
    title: "Hiểu Bản Thân — con số nói gì về bạn", description: MO_TA_SITE, images: ["/og"],
  },
  icons: {
    icon: [
      { url: "/favicon-16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32.png", sizes: "32x32", type: "image/png" },
    ],
  },
  twitter: { card: "summary_large_image", title: "Hiểu Bản Thân — con số nói gì về bạn", description: MO_TA_SITE, images: ["/og"] },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-snippet": -1, "max-image-preview": "large" } },
  // Xác minh chủ sở hữu (Search Console / Bing Webmaster) bằng thẻ meta — đặt env trên Vercel, không cần sửa DNS.
  verification: {
    ...(process.env.GOOGLE_SITE_VERIFICATION ? { google: process.env.GOOGLE_SITE_VERIFICATION } : {}),
    ...(process.env.BING_SITE_VERIFICATION ? { other: { "msvalidate.01": process.env.BING_SITE_VERIFICATION } } : {}),
  },
};

// META-QC: xác minh tên miền hieuban.com trong Meta Business (Brand safety → Domains). Mã công khai (nằm trong HTML), đặt thẳng
// trong <head> của HTML máy chủ — Meta không đọc thẻ do JavaScript chèn hay metadata stream. Env FACEBOOK_DOMAIN_VERIFICATION
// ghi đè, "off" để bỏ.
const FB_XAC_MINH = (process.env.FACEBOOK_DOMAIN_VERIFICATION ?? "yc7164ai9ptzswsj79rn9aen2eduk8").trim();
const DauXacMinh = ({ nonce }: { nonce?: string }) => (
  <head>
    {/^[a-z0-9]{10,64}$/.test(FB_XAC_MINH) ? <meta name="facebook-domain-verification" content={FB_XAC_MINH} /> : null}
    <script nonce={nonce} dangerouslySetInnerHTML={{ __html: MA_KHOI_DONG_CHU_DE }} />
    <script nonce={nonce} dangerouslySetInnerHTML={{ __html: maChonNhomNhap(process.env.NEXT_PUBLIC_E2E === "1") }} />
  </head>
);

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ebf0f7" },
    { media: "(prefers-color-scheme: dark)", color: "#080b12" },
  ],
  width: "device-width",
  initialScale: 1,
};

/** ND-6: dải "đang xem bản nháp" khi bật chế độ nháp từ CMS. */
async function XemNhap() {
  const ds = await duongXemNhap();
  return ds.length ? <DaiXemNhap gocCms={gocCms()} nhap={ds} /> : null;
}

/** Menu bản Anh có năm (NAM-1) — một lượt đọc năm cho cả thanh trên và tab dưới trong cùng yêu cầu. */
const menuEnCoNam = cache(async () => {
  const n = await namThoiGianToi(1_500);
  return menuEn(MENU_DAU_TRANG, n.mac_dinh ?? n.cac_nam[0] ?? null);
});
async function ThanhTrenEn({ banViet }: { banViet: { cho: string; ve: string } }) {
  return <ThanhTren muc={await menuEnCoNam()} banViet={banViet} />;
}
async function TabDuoiEn() {
  return <TabDuoi muc={tabDuoiEn(await menuEnCoNam())} />;
}

export default async function RootLayout({ children }: { children: ReactNode }) {
  // CSP-2: nonce của lượt tải (proxy.ts) — đọc header cũng khiến mọi trang render động, bắt buộc để nonce khớp từng lượt.
  const hd = await headers();
  const nonce = hd.get("x-nonce") ?? undefined;
  const nhap = await dangXemNhap();   // CMS-10: đang xem nháp → không nạp thẻ đo lường
  // EN-ALL GĐ 1: /en → CÙNG khung với bản Việt (menu + menu con, thanh mảng, chân trang, hộp cookie, tab dưới) với chữ
  // tiếng Anh (lib/khung-en.ts) và chỉ các mục đã có bản Anh. Chưa có ở bản Anh: chữ CMS (dải thông báo, menu CMS — chờ
  // localization ở GĐ 10), Sao / ví / hộp nạp (mục 6.1: chưa có cổng thanh toán quốc tế), mời cài app (manifest bản Việt).
  const maNn = hd.get("x-ngon-ngu") ?? "vi";
  // UI-5: bản dùng kho lời riêng (/zh-hant, /zh-hans, /ko) → CÙNG khung với bản Việt / Anh, chữ + mục lấy ở lib/ban/<bản>.ts. Phông: chữ Latin
  // và số giữ phông của site, chữ Hán / Hàn dùng phông có sẵn trên máy (một bộ phông Hán nặng vài MB). Không Meta Pixel.
  const kh = BAN[maNn]?.kh;
  if (kh) {
    const phong = { "--font-display": `${display.style.fontFamily}, ${kh.phong.tieuDe}`, "--font-body": `${body.style.fontFamily}, ${kh.phong.than}`, ...(kh.lang === "ko" ? { wordBreak: "keep-all", overflowWrap: "anywhere" } : {}) } as CSSProperties;
    return (
      <html lang={kh.lang} suppressHydrationWarning className={`${display.variable} ${body.variable}`} style={phong}>
        <DauXacMinh nonce={nonce} />
        <body><DuongKhungProvider>
          {!nhap && <GtmNoScript />}
          <a href="#noi-dung" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-[rgb(var(--jade-chu))] focus:px-4 focus:py-2 focus:text-white">{kh.nhay}</a>
          <NgonNguProvider ngonNgu="en" ma={maNn} ban={kh.phu}>
            <RoiBan goc={kh.phu.goc} />
            <ThanhTren muc={kh.menu} />
            <div className="mx-auto flex w-full max-w-[1440px]">
              <ThanhBenTrai /><DinhNghiaKim />
              <div className="min-w-0 flex-1">
                <ThanhMang />
                <main id="noi-dung" className="container pb-12 pt-6 md:pb-16 md:pt-10">{children}</main>
                <ChanTrangBan kh={kh} />
              </div>
            </div>
            <TabDuoi muc={kh.tab} />
            <HoiDongYCookie />
          </NgonNguProvider>
          <GiamSat />
          <GhiVaoTrang />
          <DoLuongGoogle nonce={nonce} />
        </DuongKhungProvider></body>
      </html>
    );
  }
  if (LA_MA_EN.test(maNn)) {
    // NAM-1: "{nam}" trong menu → năm đang mời xem (như MenuCms bản Việt), bọc Suspense: engine chậm thì khung chờ dùng
    // bản bỏ "{nam}" — không giữ byte đầu của trang, không bao giờ lộ "Year {nam}".
    const menuCho = menuEn(MENU_DAU_TRANG, null);
    // Trang Việt tương đương cho nút "Tiếng Việt" (trang con cụm kiến thức: slug Anh → slug Việt, không qua 308).
    const hienThi = hd.get("x-duong-hien-thi") ?? "/en";
    const [banVietEn, chuChungEn] = await Promise.all([banVietTrangEn(hienThi), chuChungCms("en")]);
    return (
      <html lang={langHtml(maNn)} suppressHydrationWarning data-xem-nhap={nhap || undefined} className={`${display.variable} ${displayNghieng.variable} ${body.variable}`}>
        <DauXacMinh nonce={nonce} />
        <body><DuongKhungProvider>
          {!nhap && <GtmNoScript />}
          <JsonLd data={goiLd(ldToChuc("en"), ldWebsite("en"))} />
          <a href="#noi-dung" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-[rgb(var(--jade-chu))] focus:px-4 focus:py-2 focus:text-white">Skip to content</a>
          <Suspense fallback={null}><XemNhap /></Suspense>
          <NgonNguProvider ngonNgu="en" ma={maNn}>
            <ChuChung chu={chuChungEn}>
              <Suspense fallback={<ThanhTren muc={menuCho} banViet={{ cho: hienThi, ve: banVietEn }} />}>
                <ThanhTrenEn banViet={{ cho: hienThi, ve: banVietEn }} />
              </Suspense>
              <div className="mx-auto flex w-full max-w-[1440px]">
                <ThanhBenTrai /><DinhNghiaKim />
                <div className="min-w-0 flex-1">
                  <Suspense fallback={<ThanhMang />}><ThanhMangDem /></Suspense>
                  <main id="noi-dung" className="container pb-12 pt-6 md:pb-16 md:pt-10" lang="en">{children}</main>
                  <ChanTrangEn banViet={banVietEn} />
                </div>
              </div>
              <Suspense fallback={<TabDuoi muc={tabDuoiEn(menuCho)} />}><TabDuoiEn /></Suspense>
              <HoiDongYCookie />
            </ChuChung>
          </NgonNguProvider>
          <GhiGioiThieu />
          <GiamSat />
          {!nhap && <GhiVaoTrang />}
          {!nhap && <DoLuongGoogle nonce={nonce} />}
          {!nhap && <MetaPixel nonce={nonce} />}
          {!nhap && <MetaPixelNoScript />}
        </DuongKhungProvider></body>
      </html>
    );
  }
  const chuChung = await chuChungCms();
  // HTT-1: trình duyệt ưu tiên tiếng Anh (thẻ đầu của Accept-Language), KHÔNG kê tiếng Việt ở bất kỳ vị trí nào (người Việt
  // dùng Chrome tiếng Anh thường vẫn có "vi" trong danh sách → đọc được bản Việt, không mời) và chưa tắt dải → mời đọc bản /en
  // (không chuyển hướng). Chỉ ở trang CÓ bản Anh (banTiengAnh) — không hiện ở trang quản trị / thẻ chia sẻ / trang không có bản dịch.
  const ngonNguTrinhDuyet = (hd.get("accept-language") ?? "").toLowerCase();
  const uuTien = ngonNguTrinhDuyet.split(",")[0]?.trim() ?? "";
  const coTiengViet = /(^|,)\s*vi(-[a-z]{2})?\s*(;|,|$)/.test(ngonNguTrinhDuyet);
  const duongDangMo = (hd.get("x-duong-dan") ?? "").replace(/\/+$/, "") || "/";
  const hrefEn = banTiengAnh(duongDangMo);
  const goiYEn = Boolean(hrefEn) && uuTien.startsWith("en") && !coTiengViet && !(await cookies()).get("hbt-goi-y-en");
  return (
    <html lang="vi" suppressHydrationWarning data-xem-nhap={nhap || undefined} className={`${display.variable} ${displayNghieng.variable} ${body.variable}`}>
      <DauXacMinh nonce={nonce} />
      <body><DuongKhungProvider>
        {!nhap && <GtmNoScript />}
        {goiYEn && hrefEn && <GoiYTiengAnh href={hrefEn} />}
        {/* LANG-1: người đã bấm cờ EN từ lần trước — thẻ nổi chạy ở trình duyệt (HTML này được CDN cache chung). */}
        {hrefEn && <GoiYNgonNguDaChon href={hrefEn} />}
        {/* SEO-N → SEO-SR: dịch vụ (Service) của cả site (url = trang chủ) chỉ phát ở trang chủ — phát mọi trang là bảo máy tìm kiếm
            "ứng dụng Tử vi nằm ở trang chủ". Trang công cụ có Service của riêng nó (lib/seo.ts ldCongCu). */}
        <JsonLd data={duongDangMo === "/" ? goiLd(ldToChuc(), ldWebsite(), ldUngDung()) : goiLd(ldToChuc(), ldWebsite())} />
        <a href="#noi-dung" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-[rgb(var(--jade-chu))] focus:px-4 focus:py-2 focus:text-white">
          Bỏ qua điều hướng
        </a>
        {/* Nội dung từ CMS chạy song song, không chặn byte đầu của trang khi CMS chậm (audit 2026-10-12). */}
        <Suspense fallback={null}><XemNhap /></Suspense>
        <Suspense fallback={null}><ThongBaoSite /></Suspense>
        <Suspense fallback={<ThanhTren />}><ThanhTrenCms /></Suspense>
        <div className="mx-auto flex w-full max-w-[1440px]">
          {/* Chữ thanh bên sửa ở CMS "Chữ dùng chung" (khoá tb.*) → cần ngữ cảnh ChuChung. */}
          <ChuChung chu={chuChung}><ThanhBenTrai /></ChuChung><DinhNghiaKim />
          <div className="min-w-0 flex-1">
            {/* TM-1: thanh mảng (chỉ hiện ở trang của 6 mảng) — hiện ngay, số trang mỗi cụm điền vào khi engine trả. */}
            <ChuChung chu={chuChung}><Suspense fallback={<ThanhMang />}><ThanhMangDem /></Suspense></ChuChung>
            <main id="noi-dung" className="container pb-12 pt-6 md:pb-16 md:pt-10">
              <ChuChung chu={chuChung}>{children}</ChuChung>
            </main>
            {/* SEO-SR: fallback của Suspense bị React chép NGUYÊN vào dữ liệu RSC của MỌI trang (kể cả khi CMS trả kịp và HTML chỉ
                có chân trang thật) → chân trang đầy đủ làm fallback = gửi chân trang hai lần (~15 KB mỗi trang, kéo tỉ lệ chữ / HTML
                xuống). Fallback chỉ giữ chỗ; CMS lỗi thì ChanTrang tự dùng mặc định trong code (COT_CHAN_TRANG). */}
            <Suspense fallback={<footer className="mt-8 min-h-[28rem] border-t border-line/60 bg-surface/30" aria-hidden />}><ChanTrang /></Suspense>
          </div>
        </div>
        <Suspense fallback={<TabDuoi />}><TabDuoiCms /></Suspense>
        <GhiGioiThieu />
        <GiamSat />
        <HoiDongYCookie />
        <ChuChung chu={chuChung}><HopThoaiSao /></ChuChung>
        <ThuongVe />
        <BaoDaMoThongBao />
        <DangKyApp />
        <CapNhatApp />
        <ThongBaoTrongApp />
        {!nhap && <GhiVaoTrang />}
        {!nhap && <DoLuongGoogle nonce={nonce} />}
        {!nhap && <MetaPixel nonce={nonce} />}
        {!nhap && <MetaPixelNoScript />}
      </DuongKhungProvider></body>
    </html>
  );
}

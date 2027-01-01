import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "@/components/khung/Lien";
import { ArrowRight, CalendarDays, CalendarRange, Layers, ListChecks, Sparkles, Sun, Zap, type LucideIcon } from "lucide-react";
import { HinhBauTroi, HinhMang, type KieuMang } from "@/components/minh-hoa/TrangTri";
import { CuaVao } from "@/components/hoso/CuaVao";
import { DiemMuLuot } from "@/components/trang-chu/DiemMuLuot";
import { ChuNhan } from "@/components/cms/ChuNhan";
import { AnhCmsHoac } from "@/components/cms/AnhCmsHoac";
import { taoChu } from "@/lib/chu-trang";
import { CO_TRANG_CHU, layCo } from "@/lib/kieu-chu";
import { CHU_TRANG_CHU, DS_GHEP, SO_DIEM_MU } from "@/lib/chu/trang-chu";
import { SoSanhChatbot } from "@/components/trang-chu/SoSanhChatbot";
import { HoiQuyetDinh } from "@/components/trang-chu/HoiQuyetDinh";
import { TieuDeMuc } from "@/components/khung/TieuDe";
import { TEN_SITE } from "@/lib/seo";
import { BannerTrangChu } from "@/components/khung/BannerTrangChu";
import { BaiMoiTrangChu } from "@/components/blog/BaiLienQuanMang";
import { NgayTotTrangChu } from "@/components/hoang-lich/NgayTotTrangChu";
import { KhoiCms } from "@/components/cms/KhoiCms";
import { LoiDanCms } from "@/components/cms/DauTrangCms";
import { apDungSeo, layNoiDungTrang } from "@/lib/noi-dung-trang";
import { noiDungTheo } from "@/lib/nam-tuoi-nd";
import { metaEn, themHreflangVi } from "@/lib/en/seo";
import { ngonNguMayChu } from "@/lib/ngon-ngu-may-chu";
import { banAnh, duongTheo } from "@/lib/duong-en";
import { JsonLd } from "@/components/seo/JsonLd";
import { urlDayDu } from "@/lib/seo";
import { EN_TRANG_CHU } from "@/lib/en/trang-chu";

// Mô tả trang chủ ≤ 160 ký tự (mô tả site dài hơn vẫn dùng cho schema/llms.txt).
// SEO-1 (chủ dự án chốt 2026-11-24, sửa SEO-N): trang chủ không mang tên môn nào — tránh ăn thịt từ khoá; /than-so sở hữu
// "Xem thần số học online miễn phí", trang chủ đứng tên THƯƠNG HIỆU + định vị đa môn huyền học. CMS vẫn ghi đè được.
const TIEU_DE_CHU = "Hiểu Bản Thân — Huyền học & thấu hiểu bản thân miễn phí";
const MO_TA_CHU = "Thần số học, Tử vi, Bát tự, Kinh Dịch, Phong thuỷ, Nhân tướng, Tarot: tính toán minh bạch, diễn giải có nguồn, câu hỏi để tự soi. Miễn phí.";
const META: Metadata = {
  title: { absolute: TIEU_DE_CHU },
  description: MO_TA_CHU,
  alternates: { canonical: "/", types: { "text/markdown": "/index.md" } },
  // openGraph/twitter của trang thay hẳn bản ở layout (không gộp) → khai đủ trường.
  openGraph: { type: "website", locale: "vi_VN", siteName: TEN_SITE, url: "/", title: TIEU_DE_CHU, description: MO_TA_CHU, images: [{ url: "/og", width: 1200, height: 630, alt: TIEU_DE_CHU }] },
  twitter: { card: "summary_large_image", title: TIEU_DE_CHU, description: MO_TA_CHU, images: ["/og"] },
};

const DUONG = "/";
const H1_MAC_DINH = "Bạn là số mấy?";

export async function generateMetadata(): Promise<Metadata> {
  // LANG-1: /en là rewrite của chính trang này (một bố cục cho hai ngôn ngữ) — metadata bản Anh riêng, không đọc CMS bản Việt.
  if ((await ngonNguMayChu()).ngonNgu === "en") return metaEn({ title: EN_TRANG_CHU.tieu_de, description: EN_TRANG_CHU.mo_ta, path: "/en", vi: "/" });
  return themHreflangVi(apDungSeo(META, await layNoiDungTrang(DUONG), { tuyetDoi: true }), DUONG);
}

// Chữ thẻ: bảng chữ trang chủ (mang.<khoa>_ten / _mo).
const MANG: { href: string; khoa: string; kieu: KieuMang }[] = [
  { href: "/tu-vi", khoa: "tu_vi", kieu: "tu-vi" },
  { href: "/bat-tu", khoa: "bat_tu", kieu: "bat-tu" },
  { href: "/kinh-dich", khoa: "kinh_dich", kieu: "kinh-dich" },
  { href: "/phong-thuy", khoa: "phong_thuy", kieu: "phong-thuy" },
  { href: "/nhan-tuong", khoa: "nhan_tuong", kieu: "nhan-tuong" },
  { href: "/tarot", khoa: "tarot", kieu: "tarot" },
  { href: "/ky-mon", khoa: "ky_mon", kieu: "ky-mon" },
  { href: "/chiem-tinh", khoa: "chiem_tinh", kieu: "chiem-tinh" },
];
// Bản Anh: mảng chưa mở (Kỳ Môn) không lên thẻ; thẻ Numerology thế chỗ để lưới vẫn kín 8 ô.
const MANG_EN_THEM = { href: "/than-so", khoa: "than_so", kieu: "than-so" } as const;
const LIEN_PHU = [["/chi-tay", "mang.lien_chi_tay"], ["/quan-ly-nhan-su", "mang.lien_doi_ngu"], ["/goi-xem", "mang.lien_goi_xem"]] as const;
const ICON_GHEP: Record<string, LucideIcon> = { chan_dung: Layers, thoi_gian: CalendarRange, nam: CalendarDays };

export default async function TrangChu() {
  const { ngonNgu } = await ngonNguMayChu();
  const en = ngonNgu === "en";
  // Bản Anh: cùng bố cục; chữ = chữ CMS tiếng Anh (ô `chu`, locale en) rồi cột `en` của bảng chữ. Khối / hình / banner / bài viết
  // CMS là bản Việt nên không dùng (noiDungTheo trả nội dung rỗng + chữ Anh).
  const ndGoc = await noiDungTheo(en, DUONG);
  const nd: typeof ndGoc = en ? { ...ndGoc, dau: { ...ndGoc.dau, h1: null, loiDan: EN_TRANG_CHU.loi_dan } } : ndGoc;
  const c = taoChu(CHU_TRANG_CHU, nd.chu, ngonNgu);
  const d = (p: string) => duongTheo(ngonNgu, p);
  const mang = en ? [...MANG.filter((m) => banAnh(m.href)), MANG_EN_THEM].slice(0, 8) : MANG;
  const lienPhu = LIEN_PHU.filter(([href]) => !en || banAnh(href));
  return (
    <div className="space-y-14 md:space-y-20">
      {en && <>
        <JsonLd data={{ "@context": "https://schema.org", "@type": "WebPage", name: "Hieuban — English", url: urlDayDu("/en"), inLanguage: "en", isPartOf: { "@type": "WebSite", name: "Hieuban", url: urlDayDu("/") } }} />
        <JsonLd data={{ "@context": "https://schema.org", "@type": "FAQPage", inLanguage: "en", mainEntity: EN_TRANG_CHU.hoi_dap.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) }} />
      </>}
      {/* UI-HERO: cột trái = lời giới thiệu + ô vào (form/chào lại), cột phải = vòng số lớn có chuyển động. Dưới lg
          (điện thoại, máy tính bảng dọc): một cột chữ → ô vào → hình.
          TC-HOOK2 (2026-10-29): cột trái rộng cố định (form không bị kéo giãn), lời dẫn ngắn, hai chip dời xuống dưới
          hình → hai cột cao gần bằng nhau, hết khoảng trống trên/dưới vòng số; nút "Đồng ý và xem kết quả" vẫn lọt màn
          đầu 1440×900 và 390×844. */}
      <section className="relative grid grid-cols-[minmax(0,1fr)] items-center gap-8 rounded-3xl sm:p-6 md:pt-6 lg:grid-cols-[minmax(0,30rem)_minmax(0,1fr)] lg:gap-10 lg:p-8 xl:gap-14 xl:grid-cols-[minmax(0,33rem)_minmax(0,1fr)]" data-testid="hero">
        {/* UI-V2: nền sao chỉ giữ rất nhẹ ở vùng Hero trang chủ Dark Mode (tắt ở Light Mode). */}
        <div className="star-field-hero" aria-hidden />
        <div className="relative z-10">
          <p className="eyebrow flex items-center gap-2 !text-xs !tracking-[0.1em] !text-fg-muted sm:!tracking-[0.18em]"><Sparkles className="size-3.5 shrink-0 text-gold" aria-hidden /> {c("dau.nhan_tren")}</p>
          <h1 className={`mt-3 leading-[1.08] sm:mt-4 lg:mt-3 ${layCo(CO_TRANG_CHU.h1, c("co.h1"))}`}>
            {en ? <ChuNhan chu={EN_TRANG_CHU.h1} lopNhan="text-gradient-gold italic" />
              : nd.dau.h1 && nd.dau.h1 !== H1_MAC_DINH
              ? <ChuNhan chu={nd.dau.h1} lopNhan="text-gradient-gold italic" />
              : <>Bạn là <span className="text-gradient-gold italic">số mấy?</span></>}
          </h1>
          {/* TC-HOOK: 3 giây đầu — một điểm mù rất đời thường của từng con số → người xem nhận ra mình/người quen
              → muốn biết số của mình. Lời dẫn nói rõ nhận được gì, mất bao lâu. */}
          <DiemMuLuot className="mt-4 sm:mt-5 lg:mt-4" co={layCo(CO_TRANG_CHU.diemMu, c("co.diem_mu"))} nhan={c("diem_mu.nhan")}
            cau={Array.from({ length: SO_DIEM_MU }, (_, i) => c(`diem_mu.cau_${i + 1}`))} />
          <LoiDanCms nd={nd} className="mt-3 text-base leading-snug text-fg-muted sm:mt-4 sm:text-lg sm:leading-normal lg:mt-3" lopNhan="text-gold" />
          <div className="mt-5 sm:mt-6 lg:mt-5"><CuaVao /></div>
        </div>
        <div className="relative z-10 flex flex-col items-center">
          <div className="pointer-events-none absolute inset-[8%] rounded-full bg-jade/12 blur-3xl" aria-hidden />
          <AnhCmsHoac anh={nd.hinh["hero.hinh"]} uuTien className="relative aspect-square h-auto w-full max-w-[19rem] object-contain sm:max-w-[24rem] lg:max-w-[34rem]">
            {/* SVG: vòng sao ngoài chỉ chiếm ~87% khung → phóng nhẹ bằng transform ở xl (không xô bố cục). */}
            <HinhBauTroi nhan={en ? "Illustration: the nine numerology digits arranged in a ring of stars around a crescent moon" : undefined} className="relative mx-auto max-w-[19rem] sm:max-w-[24rem] lg:max-w-[34rem] lg:scale-[1.04] xl:scale-[1.15]" />
          </AnhCmsHoac>
          <ul className={`relative mt-3 flex flex-wrap justify-center gap-2 text-fg-muted lg:mt-2 xl:mt-6 ${layCo(CO_TRANG_CHU.chip, c("co.chip"))}`} aria-label={en ? "What makes it different" : "Điểm khác biệt"} data-testid="hero-diem">
            {([[Zap, "text-jade", c("dau.chip_1")], [ListChecks, "text-gold", c("dau.chip_2")]] as const).map(([Icon, mau, chu]) => (
              <li key={chu} className="inline-flex items-center gap-1.5 rounded-full border border-line/70 bg-surface/50 px-3 py-1 backdrop-blur">
                <Icon className={`size-3.5 ${mau}`} aria-hidden />{chu}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* HL-1: điểm nhấn thứ hai sau hồ sơ thần số — hoàng lịch hôm nay (người Việt mở xem mỗi ngày). */}
      <Suspense fallback={null}><NgayTotTrangChu className="hien-dan" /></Suspense>

      <KhoiCms ds={nd.khoi.tren} duong={DUONG} viTri="tren" />

      {!en && <Suspense fallback={null}><BannerTrangChu /></Suspense>}

      {/* TC-HOOK: thay "Ba lớp" — so với nhóm chatbot AI đa năng (không nêu tên hãng, xem SoSanhChatbot). */}
      <section aria-labelledby="vi-sao-chon">
        <TieuDeMuc id="vi-sao-chon" nho={c("so_sanh.nho")} lon={c("so_sanh.lon")} mo_ta={c("so_sanh.mo_ta")} />
        <SoSanhChatbot c={c} />
      </section>

      <section aria-labelledby="kham-pha" className="hien-dan">
        <TieuDeMuc id="kham-pha" nho={c("mang.nho")} lon={c("mang.lon")} mo_ta={c("mang.mo_ta")} />
        <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
          {mang.map(({ href, khoa, kieu }) => (
            <Link key={href} href={d(href)} className="glass group flex flex-col rounded-3xl p-4 hover:border-jade/55 sm:p-5">
              <AnhCmsHoac anh={nd.hinh[`mang.${khoa}`]} co="nho" className="h-14 w-auto self-start object-contain sm:h-16">
                <HinhMang kieu={kieu} className="h-14 self-start origin-left transition-transform duration-300 group-hover:scale-105 sm:h-16" />
              </AnhCmsHoac>
              <p className="mt-3 font-serif text-lg sm:mt-4 sm:text-xl">{c(`mang.${khoa}_ten`)}</p>
              <p className="mt-1 text-sm text-fg-muted">{c(`mang.${khoa}_mo`)}</p>
              <span className="mt-auto block pt-4"><ArrowRight className="size-4 text-fg-faint transition-transform group-hover:translate-x-1 group-hover:text-jade" aria-hidden /></span>
            </Link>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
          {lienPhu.map(([href, khoa]) => (
            <Link key={href} href={d(href)} className="inline-flex items-center gap-1.5 text-fg-muted underline-offset-4 hover:text-gold hover:underline">
              {c(khoa)} <ArrowRight className="size-3.5" aria-hidden />
            </Link>
          ))}
          <Link href={d("/huyen-hoc")} className="inline-flex items-center gap-1.5 text-gold underline-offset-4 hover:underline">
            {c("mang.xem_tat_ca")} <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>
      </section>

      {/* CV-4: người đang cân nhắc một việc cụ thể (mở shop, mua nhà, nghỉ việc) gõ thẳng câu hỏi → Cố vấn. */}
      <section aria-labelledby="hoi-quyet-dinh" className="hien-dan" data-testid="khoi-hoi-quyet-dinh">
        <TieuDeMuc id="hoi-quyet-dinh" nho={c("cv.nho")} lon={c("cv.lon")} mo_ta={c("cv.mo_ta")} />
        <HoiQuyetDinh chu={{ nho: c("cv.nho"), o_goi_y: c("cv.o_goi_y"), nut: c("cv.nut"), chip_nhan: c("cv.chip_nhan"), ghi_chu: c("cv.ghi_chu"), lien_kinh_doanh: c("cv.lien_kinh_doanh") }} />
      </section>

      {/* Bài đọc ghép nhiều mảng (CD-1 chân dung, NAM-2 thời gian tới, NAM-1 theo năm). */}
      <section aria-labelledby="doc-ghep" className="hien-dan" data-testid="khoi-doc-ghep">
        <TieuDeMuc id="doc-ghep" nho={c("ghep.nho")} lon={c("ghep.lon")} mo_ta={c("ghep.mo_ta")} />
        <ul className="grid gap-3.5 md:grid-cols-3">
          {DS_GHEP.map(({ khoa, href }) => { const Icon = ICON_GHEP[khoa] ?? Layers; return (
            <li key={href}>
              <Link href={d(href)} className="glass group flex h-full items-start gap-3 rounded-3xl p-4 hover:border-jade/55 sm:p-5">
                <Icon className="mt-0.5 size-5 shrink-0 text-jade" aria-hidden />
                <span className="min-w-0 flex-1">
                  <span className="block font-serif text-lg">{c(`ghep.${khoa}_ten`)}</span>
                  <span className="mt-1 block text-sm text-fg-muted">{c(`ghep.${khoa}_mo`)}</span>
                </span>
                <ArrowRight className="mt-1 size-4 shrink-0 text-fg-faint transition-transform group-hover:translate-x-1 group-hover:text-jade" aria-hidden />
              </Link>
            </li>
          ); })}
        </ul>
      </section>

      <KhoiCms ds={nd.khoi.duoi} duong={DUONG} viTri="duoi" />

      {!en && <Suspense fallback={null}><BaiMoiTrangChu className="hien-dan" /></Suspense>}

      {/* Bản Anh: cách dựng bài đọc + hỏi đáp (khớp FAQPage JSON-LD ở trên) — nội dung AEO của trang vào /en từ QTE. */}
      {en && (
        <section aria-labelledby="cach-lam" className="hien-dan grid gap-8 lg:grid-cols-2" data-testid="en-cach-lam">
          <div>
            <TieuDeMuc id="cach-lam" nho={EN_TRANG_CHU.cach_lam.nho} lon={EN_TRANG_CHU.cach_lam.lon} />
            <ol className="list-decimal space-y-2 pl-5 text-fg-muted">
              {EN_TRANG_CHU.cach_lam.buoc.map(([dam, chu]) => <li key={dam}><b className="text-fg">{dam}</b> {chu}</li>)}
            </ol>
          </div>
          <div>
            <TieuDeMuc id="hoi-dap-en" nho={EN_TRANG_CHU.hoi_dap_nho} lon={EN_TRANG_CHU.hoi_dap_lon} />
            <div className="space-y-2">
              {EN_TRANG_CHU.hoi_dap.map(([q, a]) => (
                <details key={q} className="glass rounded-2xl px-4 py-3">
                  <summary className="cursor-pointer font-medium">{q}</summary>
                  <p className="mt-2 text-sm text-fg-muted">{a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="glass flex items-start gap-4 rounded-2xl p-5 sm:items-center sm:p-6">
        <Sun className="size-7 shrink-0 text-gold sm:size-8" aria-hidden />
        <p className="text-sm text-fg-muted">
          <b className="text-fg">{c("rieng_tu.dam")}</b> {c("rieng_tu.chu")}
        </p>
      </section>
      <KhoiCms ds={nd.khoi.cuoi} duong={DUONG} viTri="cuoi" />
    </div>
  );
}

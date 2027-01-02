// Thư viện kiến thức (hub SEO/GEO) — liên kết nội bộ tới mọi chủ đề.
import { tieuDeSeo } from "@/lib/tieu-de-seo";
import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "@/components/khung/Lien";
import { ArrowRight } from "lucide-react";
import { JsonLd } from "@/components/seo/JsonLd";
import { CHU_DE, TEN_MANG_SILO, THU_TU_TRU, dsCumTru, mucLuc } from "@/lib/kien-thuc";
import { BaiLienQuanMang } from "@/components/blog/BaiLienQuanMang";
import { HinhMang } from "@/components/minh-hoa/TrangTri";
import { TheLap } from "@/components/khung/TheLap";
import { soCanLap, theLap } from "@/lib/the-lap";
import { boLapTrang } from "@/lib/the-lap-cms";
import { DoKhoiCuoi } from "@/components/khung/DoKhoiCuoi";
import { goiLd, ldDuongDan, urlDayDu } from "@/lib/seo";
import { KhoiCms } from "@/components/cms/KhoiCms";
import { LoiDanCms } from "@/components/cms/DauTrangCms";
import { apDungSeo, kemHreflang, layDauNhieuTrang, layNoiDungTrang } from "@/lib/noi-dung-trang";
import { taoChu } from "@/lib/chu-trang";
import { CHU_KIEN_THUC } from "@/lib/chu/trang-tinh";
import { ngonNguMayChu } from "@/lib/ngon-ngu-may-chu";
import { banAnh, duongTheo } from "@/lib/duong-en";
import { CUM_EN } from "@/lib/so-trang-en";
import { ldDuongDanEn, metaEn } from "@/lib/en/seo";

export const revalidate = 21600;

const MO_TA = "Ý nghĩa 12 con số thần số học, 64 quẻ Kinh Dịch, 14 chính tinh và 12 cung Tử vi, 10 thập thần, 10 nhật chủ Bát tự — có nguồn, có mặt tối, có câu tự soi.";
const MO_TA_EN = "Sourced reference library: Life Path numbers, 78 tarot cards, 12 zodiac signs, 64 I Ching hexagrams, 14 Zi Wei main stars, 10 BaZi Day Masters, Ten Gods, and Feng Shui directions.";
const TEN_MANG_SILO_EN: Record<string, string> = {
  "/than-so": "Numerology",
  "/hop-doi": "Compatibility",
  "/tu-vi": "Zi Wei Dou Shu",
  "/bat-tu": "BaZi (Four Pillars)",
  "/kinh-dich": "I Ching",
  "/phong-thuy": "Feng Shui",
  "/nhan-tuong": "Face Reading",
  "/tarot": "Tarot",
  "/chiem-tinh": "Western Astrology",
};
const CUM_PHU_EN: Record<string, { ten: string; mo_ta: string }> = {
  "/tu-vi/la-so-mau": { ten: "Sample charts step by step", mo_ta: "Six illustrative Zi Wei Dou Shu charts read in order, with plain-English explanations." },
  "/phong-thuy/huong-hop-tuoi": { ten: "Best directions by birth year", mo_ta: "Eight Mansions Kua lookup (1960–2005), four favorable and four weaker directions, and room layout." },
  "/phong-thuy/huong-xau-nam": { ten: "Annual afflicted directions", mo_ta: "Tai Sui, Three Killings, Five Yellow, and annual sectors to keep calm each year." },
};

const META: Metadata = {
  title: tieuDeSeo("Thư viện kiến thức huyền học và thần số học", "/kien-thuc"),
  description: "Tra ý nghĩa số chủ đạo, 64 quẻ Kinh Dịch, 14 chính tinh và 12 cung Tử vi, thập thần, nhật chủ Bát tự. Bài nào cũng ghi nguồn, đọc miễn phí.",
  alternates: { canonical: "/kien-thuc", types: { "text/markdown": "/kien-thuc.md" } },
  openGraph: { title: "Thư viện kiến thức", description: MO_TA, url: "/kien-thuc", images: ["/og?tieu_de=Th%C6%B0%20vi%E1%BB%87n%20ki%E1%BA%BFn%20th%E1%BB%A9c"] },
  twitter: { card: "summary_large_image", title: "Thư viện kiến thức", description: MO_TA },
};

const DUONG = "/kien-thuc";

export async function generateMetadata(): Promise<Metadata> {
  if ((await ngonNguMayChu()).ngonNgu === "en") {
    return metaEn({
      title: "Reference Library: Numerology, Tarot, BaZi, Zi Wei & I Ching — Hieuban",
      description: MO_TA_EN,
      path: "/en/library",
      vi: DUONG,
    });
  }
  return kemHreflang(apDungSeo(META, await layNoiDungTrang(DUONG)), DUONG);
}

export default async function Page() {
  const { ngonNgu } = await ngonNguMayChu();
  const en = ngonNgu === "en";
  const dg = (d: string) => duongTheo(ngonNgu, d);
  const [ds, nd, dau, lapTuyChon] = await Promise.all([
    mucLuc(),
    en ? Promise.resolve(null) : layNoiDungTrang(DUONG),
    en ? Promise.resolve({} as Record<string, { ten: string | null; moTa: string | null }>) : layDauNhieuTrang(THU_TU_TRU.flatMap((t) => dsCumTru(t).map((x) => x.duong))),
    en ? Promise.resolve({}) : boLapTrang(DUONG),
  ]);
  const c = taoChu(CHU_KIEN_THUC, nd?.chu, ngonNgu);
  return (
    <div className="mx-auto max-w-4xl">
      <JsonLd data={en ? goiLd(
        { "@type": "CollectionPage", name: "Reference Library", description: MO_TA_EN, url: urlDayDu("/en/library"), inLanguage: "en-US" },
        ldDuongDanEn([{ ten: "Library", duong: "/en/library" }]),
      ) : goiLd(
        { "@type": "CollectionPage", name: "Thư viện kiến thức", description: MO_TA, url: urlDayDu("/kien-thuc"), inLanguage: "vi-VN" },
        ldDuongDan([{ ten: "Trang chủ", duong: "/" }, { ten: "Kiến thức", duong: "/kien-thuc" }]),
      )} />
      <p className="eyebrow">{c("dau.nhan_tren")}</p>
      <h1 className="mt-2 text-4xl sm:text-5xl">{en ? "Reference Library" : (nd?.dau.h1 ?? "Thư viện kiến thức")}</h1>
      {en ? (
        <p className="mt-3 max-w-2xl text-fg-muted">{MO_TA_EN}</p>
      ) : (
        <LoiDanCms nd={nd!} className="mt-3 max-w-2xl text-fg-muted">{MO_TA}</LoiDanCms>
      )}
      {nd && <KhoiCms ds={nd.khoi.tren} duong={DUONG} viTri="tren" className="mt-8" />}
      {/* QH-URL: thư viện = mục lục theo silo — mỗi mảng (trang công cụ là trang trụ) và các cụm kiến thức của nó. */}
      <div className="mt-10 space-y-12">
        <DoKhoiCuoi khoi="thu_vien" />
        {THU_TU_TRU.map((tru) => {
          const cumDs = dsCumTru(tru).filter((x) => !en || banAnh(x.duong) !== null);
          if (!cumDs.length) return null;
          return (
            <section key={tru} aria-labelledby={`silo${tru.replace("/", "-")}`}>
              <h2 id={`silo${tru.replace("/", "-")}`} className="flex items-baseline justify-between gap-3 text-2xl">
                {en ? (TEN_MANG_SILO_EN[tru] ?? TEN_MANG_SILO[tru]) : TEN_MANG_SILO[tru]}
                <Link href={dg(tru)} className="text-sm text-gold hover:underline">{c("mang.mo_cong_cu")}</Link>
              </h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-3">
                {cumDs.map((cum) => {
                  const n = cum.khoa ? ds.filter((t) => t.loai === CHU_DE[cum.khoa!]!.loai).length : 0;
                  const tenCum = en ? (CUM_EN[cum.duong]?.ten ?? CUM_PHU_EN[cum.duong]?.ten ?? cum.ten) : (dau[cum.duong]?.ten ?? cum.ten);
                  const moTaCum = en ? (CUM_EN[cum.duong]?.mo_ta ?? CUM_PHU_EN[cum.duong]?.mo_ta ?? cum.mo_ta) : (dau[cum.duong]?.moTa ?? cum.mo_ta);
                  return (
                    <Link key={cum.duong} href={dg(cum.duong)} className="glass group flex flex-col rounded-2xl p-6 transition-colors hover:border-gold/50">
                      <HinhMang kieu={cum.hinh} className="mb-3 transition-transform group-hover:scale-105" />
                      <h3 className="text-xl">{tenCum}</h3>
                      <p className="mt-2 flex-1 text-sm text-fg-muted">{moTaCum}</p>
                      <span className="mt-4 flex items-center gap-1 text-sm text-gold">{n ? c("the.so_bai", { n: String(n) }) : c("the.xem")} <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden /></span>
                    </Link>
                  );
                })}
                {/* CTA-2: chỉ chạy ở bản Việt */}
                {!en && theLap(soCanLap(cumDs.length), { ...lapTuyChon, tru, coCongCu: true, boQua: cumDs.map((x) => x.duong) })
                  .map((t) => <TheLap key={t.duong} t={t} kieu="lon" />)}
              </div>
            </section>
          );
        })}
      </div>
      {nd && <KhoiCms ds={nd.khoi.duoi} duong={DUONG} viTri="duoi" className="mt-12" />}
      {!en && <Suspense fallback={null}><BaiLienQuanMang mang={null} tieuDe="Bài viết mới" className="mt-12" boQua={["/kien-thuc"]} duong="/kien-thuc" /></Suspense>}
      {nd && <KhoiCms ds={nd.khoi.cuoi} duong={DUONG} viTri="cuoi" className="mt-12" />}
    </div>
  );
}

// GN — Từ điển thuật ngữ dễ hiểu (trang công khai, SEO): giải nghĩa đời thường cho mọi thuật ngữ 5 mảng.
// Nội dung từ KB của engine (nháp AI, luôn gắn nhãn); render phía server để máy tìm kiếm và AI đọc được.
import { tieuDeSeo } from "@/lib/tieu-de-seo";
import Link from "@/components/khung/Lien";
import type { Metadata } from "next";
import { BookOpen } from "lucide-react";
import { tuDien } from "@/lib/kien-thuc";
import { duongTuDien } from "@/lib/duong-silo";
import { TEN_MANG } from "@/lib/markdown";
import { JsonLd } from "@/components/seo/JsonLd";
import { goiLd, ldDuongDan, siteUrl, urlDayDu, catMoTa } from "@/lib/seo";
import { KhoiCms } from "@/components/cms/KhoiCms";
import { LoiDanCms } from "@/components/cms/DauTrangCms";
import { apDungSeo, kemHreflang, layNoiDungTrang } from "@/lib/noi-dung-trang";
import { TimTuDien } from "./TimTuDien";
import { ngonNguMayChu } from "@/lib/ngon-ngu-may-chu";
import { ldDuongDanEn, metaEn } from "@/lib/en/seo";

export const revalidate = 21600;

const TEN_MANG_EN: Record<string, string> = {
  tuvi: "Zi Wei Dou Shu",
  battu: "BaZi (Four Pillars)",
  kinhdich: "I Ching",
  phongthuy: "Feng Shui",
  thanso: "Numerology",
  nhantuong: "Face Reading",
  tarot: "Tarot",
  chiemtinh: "Western Astrology",
  kymon: "Qi Men Dun Jia",
  chung: "General",
};

const META: Metadata = {
  title: tieuDeSeo("Từ điển thuật ngữ Tử vi, Bát tự, phong thuỷ", "/tu-dien"),
  description: "Giải nghĩa hơn 200 thuật ngữ huyền học bằng lời dễ hiểu: cung Mệnh, Hoá Kỵ, nhật chủ, dụng thần, hào động, quẻ biến, số đường đời.",
  alternates: { canonical: "/tu-dien", types: { "text/markdown": "/tu-dien.md" } },
};

const DUONG = "/tu-dien";

export async function generateMetadata(): Promise<Metadata> {
  if ((await ngonNguMayChu()).ngonNgu === "en") {
    return metaEn({
      title: "Glossary of BaZi, Zi Wei, I Ching, Feng Shui & Numerology — Hieuban",
      description: "Plain-English definitions for over 200 terms across BaZi, Zi Wei Dou Shu, Feng Shui, I Ching, Face Reading, Numerology, Tarot, and Astrology.",
      path: "/en/glossary",
      vi: DUONG,
    });
  }
  return kemHreflang(apDungSeo(META, await layNoiDungTrang(DUONG)), DUONG);
}

export default async function Trang() {
  const { ngonNgu } = await ngonNguMayChu();
  const en = ngonNgu === "en";
  const [d, nd] = await Promise.all([tuDien(), en ? Promise.resolve(null) : layNoiDungTrang(DUONG)]);
  const muc = d?.muc ?? [];
  const tenMangMap: Record<string, string> = en
    ? Object.fromEntries(Object.keys(TEN_MANG).map((k) => [k, TEN_MANG_EN[k] ?? TEN_MANG[k]!]))
    : TEN_MANG;
  const duongChinh = en ? "/en/glossary" : "/tu-dien";
  // SEO-SR3: thuật ngữ có trang riêng / cụm → "Đọc kỹ" + DefinedTerm.url trỏ tới trang sở hữu (SEO-1: từ điển không tranh từ khoá).
  const chu = (ma: string) => duongTuDien(d?.trang?.[ma]);
  return (
    <div className="mx-auto max-w-4xl md:py-4">
      {muc.length > 0 && (
        <JsonLd data={goiLd(
          {
            "@type": "DefinedTermSet", "@id": `${urlDayDu(duongChinh)}#tu-dien`,
            name: en ? "Hieuban Glossary of Metaphysical Terms" : "Từ điển thuật ngữ huyền học",
            url: urlDayDu(duongChinh), inLanguage: en ? "en-US" : "vi-VN", publisher: { "@id": `${siteUrl()}/#to-chuc` },
            hasDefinedTerm: muc.map((m) => ({
              // SEO-K: mỗi thuật ngữ có @id = neo trên trang (#mã) → AI dẫn thẳng tới định nghĩa.
              // SEO-SR: bỏ `url` (trùng @id) và `inDefinedTermSet` (đã ngầm định vì nằm trong hasDefinedTerm) — khối JSON-LD này bị
              // chép hai lần (HTML + dữ liệu RSC), 221 thuật ngữ × ~120 byte thừa. Giữ đủ tên + định nghĩa cho AEO; định nghĩa
              // dài cắt ≤ 300 ký tự ở ranh giới từ (bản đầy đủ vẫn hiện trên trang ngay cạnh neo).
              "@type": "DefinedTerm", "@id": `${urlDayDu(duongChinh)}#${m.ma}`,
              ...(!en && chu(m.ma) ? { url: urlDayDu(chu(m.ma)!) } : {}),
              name: m.ten, description: catMoTa(m.de_hieu, 300), termCode: m.ma,
              ...(m.han ? { alternateName: m.han } : {}),
            })),
          },
          en ? ldDuongDanEn([{ ten: "Glossary", duong: "/en/glossary" }]) : ldDuongDan([{ ten: "Trang chủ", duong: "/" }, { ten: "Từ điển", duong: "/tu-dien" }]),
        )} />
      )}
      <header className="space-y-3">
        <p className="eyebrow flex items-center gap-2"><BookOpen className="size-4" aria-hidden /> {en ? "Glossary" : "Từ điển"}</p>
        <h1 className="text-4xl">{en ? "Glossary of terms — in plain English" : (nd?.dau.h1 ?? "Từ điển thuật ngữ — nói cho dễ hiểu")}</h1>
        {en ? (
          <p className="text-fg-muted">
            Every technical term that appears in a chart or reading has a plain-English definition here. Inside any reading, tap a dotted-underline term to preview its definition on the spot.
          </p>
        ) : (
          <LoiDanCms nd={nd!} className="text-fg-muted">
            Mỗi thuật ngữ trong lá số và lời luận giải đều có lời giải nghĩa bằng ngôn ngữ đời thường. Trong câu trả lời, chữ
            gạch chân chấm là thuật ngữ — bấm vào để xem nhanh.
          </LoiDanCms>
        )}
        <p className="text-xs text-fg-faint">{en ? "Compiled by the Hieuban editorial team" : "Ban biên tập Hiểu Bản Thân biên soạn"}{d?.nguon ? ` · ${d.nguon}` : ""}</p>
      </header>
      {nd && <KhoiCms ds={nd.khoi.tren} duong={DUONG} viTri="tren" className="mt-8" />}
      {muc.length === 0 ? (
        <p className="mt-8 text-fg-muted">{en ? "The glossary is loading — please check back in a moment." : "Từ điển đang tải, vui lòng quay lại sau ít phút."}</p>
      ) : (
        <div className="mt-8 space-y-8">
          <TimTuDien tenMang={tenMangMap} tong={muc.length} />
          {Object.entries(tenMangMap).map(([md, ten]) => {
            const ds = muc.filter((m) => m.mo_dun === md);
            if (!ds.length) return null;
            return (
              <section key={md} data-td-nhom aria-labelledby={`td-${md}`}>
                <h2 id={`td-${md}`} className="mb-3 text-2xl">{ten}</h2>
                <dl className="grid gap-3 sm:grid-cols-2">
                  {ds.map((m) => (
                    <div key={m.ma} id={m.ma} data-td-muc data-mang={md}
                      className="glass scroll-mt-24 rounded-xl p-4 target:ring-2 target:ring-gold">
                      <dt className="font-serif text-lg">
                        {/* Chữ Hán dùng phông hệ thống: 221 mục × phông Noto Serif TC tải ~1,2 MB (PERF-1). */}
                        {/* <dfn>: đánh dấu đây là ĐỊNH NGHĨA của thuật ngữ (máy trả lời đọc "X là gì"). */}
                        <dfn className="not-italic">{m.ten}</dfn>{m.han && <span className="ml-2 text-base text-fg-faint" style={{ fontFamily: "serif" }}>{m.han}</span>}
                      </dt>
                      <dd className="mt-1 text-sm leading-relaxed text-fg-muted">{m.de_hieu}</dd>
                      {m.vi_du && <dd className="mt-1 text-sm text-fg-faint">{en ? "Example: " : m.vi_du.startsWith("Giống ") ? "" : "Ví dụ: "}{m.vi_du}</dd>}
                      {m.bien_the.length > 0 && <dd className="mt-1 text-xs text-fg-faint">{en ? "Also called: " : "Còn gọi: "}{m.bien_the.join(", ")}</dd>}
                      {!en && chu(m.ma) && (
                        <dd className="mt-2 text-sm">
                          <Link href={chu(m.ma)!} className="text-gold underline-offset-4 hover:underline">
                            {d?.trang?.[m.ma]?.slug ? `Đọc kỹ về ${m.ten}` : `Xem thêm về ${m.ten}`} →
                          </Link>
                        </dd>
                      )}
                    </div>
                  ))}
                </dl>
              </section>
            );
          })}
        </div>
      )}
      {en && (
        <nav aria-label="Explore systems" className="mt-12 rounded-2xl border border-line/70 bg-surface/50 p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-fg-muted">Explore the systems behind these terms</p>
          <div className="mt-3 flex flex-wrap gap-2 text-sm">
            {([
              ["/en/zi-wei-dou-shu", "Zi Wei Dou Shu"],
              ["/en/bazi", "BaZi (Four Pillars)"],
              ["/en/feng-shui", "Feng Shui"],
              ["/en/i-ching", "I Ching"],
              ["/en/numerology", "Numerology"],
              ["/en/tarot", "Tarot"],
              ["/en/astrology", "Western Astrology"],
              ["/en/library", "Reference Library"],
            ] as const).map(([href, label]) => (
              <Link key={href} href={href} className="rounded-full border border-line/80 px-3.5 py-1.5 text-fg-muted transition-colors hover:border-gold/60 hover:text-gold">
                {label}
              </Link>
            ))}
          </div>
        </nav>
      )}
      {nd && <KhoiCms ds={nd.khoi.duoi} duong={DUONG} viTri="duoi" className="mt-12" />}
      {nd && <KhoiCms ds={nd.khoi.cuoi} duong={DUONG} viTri="cuoi" className="mt-12" />}
    </div>
  );
}

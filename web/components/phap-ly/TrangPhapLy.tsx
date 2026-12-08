// PL-1 — khung chung cho trang pháp lý / giới thiệu: tiêu đề, ngày hiệu lực, mục lục neo, nội dung dễ đọc.
import type { ReactNode } from "react";
import Link from "@/components/khung/Lien";
import { NGAY_HIEU_LUC } from "@/lib/van-hanh";
import { JsonLd } from "@/components/seo/JsonLd";
import { goiLd, ldDuongDan } from "@/lib/seo";
import { ldDuongDanEn } from "@/lib/en/seo";
import type { NgonNgu } from "@/lib/duong-en";

export interface Muc { id: string; tieuDe: string; noiDung: ReactNode }

const LIEN_QUAN_VI = [
  { href: "/chinh-sach-rieng-tu", ten: "Chính sách quyền riêng tư" },
  { href: "/dieu-khoan", ten: "Điều khoản sử dụng" },
  { href: "/mien-tru-trach-nhiem", ten: "Miễn trừ trách nhiệm" },
  { href: "/gioi-thieu", ten: "Giới thiệu & phương pháp" },
  { href: "/lien-he", ten: "Liên hệ" },
];

const LIEN_QUAN_EN = [
  { href: "/en/privacy", ten: "Privacy Policy" },
  { href: "/en/terms", ten: "Terms of Use" },
  { href: "/en/disclaimer", ten: "Disclaimer" },
  { href: "/en/about", ten: "About & Method" },
  { href: "/en/contact", ten: "Contact" },
];

export function TrangPhapLy({ nhan, tieuDe, moDau, muc, duongDan, hieuLuc = true, ngayHieuLuc, khoiCuoi, ngonNgu = "vi", thongBaoDau }: {
  nhan: string; tieuDe: string; moDau: ReactNode; muc: Muc[]; duongDan: string; hieuLuc?: boolean;
  /** ND-3: khối CMS cuối trang (trước "Xem thêm"). */ khoiCuoi?: ReactNode;
  /** ND-4: ngày hiệu lực từ CMS (dd/mm/yyyy); trống → ngày trong code. */ ngayHieuLuc?: string | null;
  ngonNgu?: NgonNgu;
  thongBaoDau?: ReactNode;
}) {
  const en = ngonNgu === "en";
  const lienQuan = en ? LIEN_QUAN_EN : LIEN_QUAN_VI;
  return (
    <article className="mx-auto max-w-3xl">
      <JsonLd data={en
        ? ldDuongDanEn([{ ten: tieuDe, duong: duongDan }])
        : goiLd(ldDuongDan([{ ten: "Trang chủ", duong: "/" }, { ten: tieuDe, duong: duongDan }]))} />
      <p className="eyebrow">{nhan}</p>
      <h1 className="mt-2 text-3xl sm:text-4xl">{tieuDe}</h1>
      {hieuLuc && (
        <p className="mt-2 text-sm text-fg-faint">
          {en ? `Effective date: ${ngayHieuLuc || NGAY_HIEU_LUC}` : `Hiệu lực từ ${ngayHieuLuc || NGAY_HIEU_LUC}`}
        </p>
      )}
      {thongBaoDau}
      <div className="mt-4 text-fg-muted prose-vn">{moDau}</div>

      {muc.length > 2 && (
        <nav aria-label={en ? "Table of contents" : "Mục lục"} className="mt-6 rounded-2xl border border-line/70 bg-surface/40 px-5 py-4">
          <p className="eyebrow">{en ? "Contents" : "Mục lục"}</p>
          <ol className="mt-2 grid gap-1 text-sm sm:grid-cols-2">
            {muc.map((m, i) => (
              <li key={m.id}><a href={`#${m.id}`} className="text-fg-muted hover:text-gold">{i + 1}. {m.tieuDe}</a></li>
            ))}
          </ol>
        </nav>
      )}

      <div className="mt-8 space-y-10">
        {muc.map((m, i) => (
          <section key={m.id} id={m.id} aria-labelledby={`${m.id}-td`} className="scroll-mt-24">
            <h2 id={`${m.id}-td`} className="text-xl sm:text-2xl">{muc.length > 1 ? `${i + 1}. ` : ""}{m.tieuDe}</h2>
            <div className="noi-dung-phap-ly mt-3 space-y-3 leading-relaxed text-fg-muted">{m.noiDung}</div>
          </section>
        ))}
      </div>

      {khoiCuoi}
      <nav aria-label={en ? "Related pages" : "Trang liên quan"} className="mt-12 border-t border-line/60 pt-5">
        <p className="eyebrow">{en ? "See also" : "Xem thêm"}</p>
        <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-2 text-sm">
          {lienQuan.filter((l) => l.href !== duongDan).map((l) => (
            <li key={l.href}><Link href={l.href} className="text-fg-muted underline-offset-4 hover:text-gold hover:underline">{l.ten}</Link></li>
          ))}
        </ul>
      </nav>
    </article>
  );
}

/** Bảng gọn cho trang pháp lý. Dưới 640px mỗi dòng thành một thẻ dọc, mỗi ô mang nhãn cột (CSS `.bang-the` trong
 *  globals.css, đọc `data-nhan`) — một bản nội dung duy nhất, không tràn ngang, chữ không đổi. Từ 640px là bảng thường. */
export function Bang({ dau, dong }: { dau: string[]; dong: ReactNode[][] }) {
  return (
    <div className="sm:overflow-x-auto">
      <table className="bang-the w-full text-left text-sm sm:min-w-[36rem]">
        <thead>
          <tr className="border-b border-line text-fg">{dau.map((d) => <th key={d} scope="col" className="py-2 pr-3 font-semibold">{d}</th>)}</tr>
        </thead>
        <tbody>
          {dong.map((r, i) => (
            <tr key={i} className="border-b border-line/50 align-top">
              {r.map((c, k) => <td key={k} data-nhan={dau[k]} className="py-2 pr-3">{c}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

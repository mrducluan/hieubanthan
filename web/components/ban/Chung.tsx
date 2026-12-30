// UI-5 — mảnh máy chủ dùng chung của ba bản dùng kho lời riêng: đường dẫn, đầu trang, lưới mục, hỏi đáp, giới thiệu công cụ.
import { ArrowRight, type LucideIcon } from "lucide-react";
import Lien from "@/components/khung/Lien";
import { DuongDan } from "@/components/khung/DuongDan";
import { NutTrangBan } from "@/components/chia-se/NutTrangBan";
import { NguoiNhan } from "@/components/ban/NguoiNhan";
import { TieuDeMuc } from "@/components/khung/TieuDe";
import { HinhDauMang } from "@/components/huyen-hoc/HinhDauMang";
import type { KieuMang } from "@/components/minh-hoa/TrangTri";
import { cn } from "@/lib/utils";
import type { BanGoc, ChuCongCu, HoiDap, TuDien } from "@/lib/ban/kieu";

export interface MucKho { slug: string; ten: string; net: string }
export type Cap = { ten: string; duong: string }[];
/** Đường dẫn hiển thị; `cap` không gồm trang chủ. */
export const DuongDanBan = ({ td, goc, cap }: { td: TuDien; goc: BanGoc; cap: Cap }) =>
  <DuongDan ds={[{ ten: td.trang.trangChu, duong: goc.goc }, ...cap]} nhan={td.trang.duongDan} className="mb-6" />;

/** Đầu trang công cụ / cụm: cùng bố cục DauMang (dòng nhỏ + biểu tượng, H1 lớn, lời dẫn, trả lời nhanh, hình mảng bên phải). */
export function DauTrang({ Icon, nhan, h1, loiDan, traLoi, nhanTraLoi, nhanChiaSe, hinh, alt, nhan_the }: { /** Dòng cho người mở link thẻ của bạn bè (chỉ trang công cụ). */ nhan_the?: { loi: string; nut: string }; Icon: LucideIcon; nhan: string; h1: string; loiDan: string; traLoi?: string; nhanTraLoi?: string; /** Nhãn nút chia sẻ trang (nằm trong khối trả lời nhanh, như bản Việt). */ nhanChiaSe?: string; hinh?: KieuMang; alt?: string }) {
  return (
    <div className="mb-8 [container-type:inline-size] lg:mb-10">
      <header className="lg:[@container_(min-width:54rem)]:grid lg:[@container_(min-width:54rem)]:grid-cols-[minmax(0,42rem)_auto] lg:[@container_(min-width:54rem)]:items-center lg:[@container_(min-width:54rem)]:gap-x-12">
        <div className="max-w-2xl">
          <div className="flex items-center gap-3"><span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-gold/15 text-gold shadow-[0_0_24px_-8px_rgb(var(--gold)/0.6)]"><Icon className="size-5" aria-hidden /></span><p className="eyebrow">{nhan}</p></div>
          <h1 className="mt-5 text-3xl leading-snug sm:text-5xl sm:leading-tight">{h1}</h1>
          <p className="mt-4 text-lg leading-relaxed text-fg-muted">{loiDan}</p>
          {nhan_the && <NguoiNhan {...nhan_the} />}
          {traLoi && (
            <details className="group mt-5 rounded-xl border border-gold/25 bg-gold/[0.04] px-4 py-2.5">
              <summary className="flex min-h-9 cursor-pointer list-none items-center gap-2 font-medium [&::-webkit-details-marker]:hidden">{nhanTraLoi}<span aria-hidden className="text-fg-faint transition-transform group-open:rotate-180">⌄</span></summary>
              <p className="pb-1 leading-relaxed text-fg-muted">{traLoi}</p>
              {nhanChiaSe && <NutTrangBan nhan={nhanChiaSe} mon={nhan.split(" · ")[0]!} tieuDe={h1} traLoi={traLoi} className="mt-3" />}
            </details>
          )}
        </div>
        {hinh && <div className="hidden lg:[@container_(min-width:54rem)]:block"><HinhDauMang kieu={hinh} alt={alt ?? ""} className="w-[clamp(17rem,calc(100cqw-45rem),22rem)]" /></div>}
      </header>
    </div>
  );
}

export function LuoiMuc({ goc, cum, ds, hep = false }: { goc: BanGoc; cum: string; ds: MucKho[]; /** Cột bài viết hẹp: tối đa hai cột. */ hep?: boolean }) {
  return (
    <ul className={cn("grid gap-3 sm:grid-cols-2", !hep && "xl:grid-cols-3")}>
      {ds.map((m) => (
        <li key={m.slug}><Lien href={`${goc.cum[cum]!.duong}/${m.slug}`} className="glass group flex h-full flex-col rounded-2xl p-4 hover:border-jade/55 sm:p-5">
          <span className="font-serif text-lg">{m.ten}</span><span className="mt-1 text-sm leading-relaxed text-fg-muted">{m.net}</span>
          <span className="mt-auto block pt-3"><ArrowRight className="size-4 text-fg-faint transition-transform group-hover:translate-x-1 group-hover:text-jade" aria-hidden /></span></Lien></li>
      ))}
    </ul>
  );
}

export function HoiDapBan({ ds, nho, lon }: { ds: HoiDap[]; nho: string; lon: string }) {
  return (
    <section><TieuDeMuc nho={nho} lon={lon} />
      <div className="space-y-2">{ds.map((x) => <details key={x.hoi} className="glass rounded-2xl px-4 py-1"><summary className="flex min-h-12 cursor-pointer items-center font-medium">{x.hoi}</summary><p className="pb-4 leading-relaxed text-fg-muted">{x.dap}</p></details>)}</div>
    </section>
  );
}

export function GioiThieuBan({ g }: { g: ChuCongCu["gioiThieu"] }) {
  return (
    <section className="grid gap-6 lg:grid-cols-2 lg:gap-10">
      <div><TieuDeMuc nho={g.nho} lon={g.lon} />{g.doan.map((d) => <p key={d} className="mt-3 leading-relaxed text-fg-muted">{d}</p>)}</div>
      <CacBuoc ds={g.buoc} />
    </section>
  );
}
export const CacBuoc = ({ ds }: { ds: [string, string][] }) => (
  <ol className="space-y-3">{ds.map(([dam, chu], i) => <li key={dam} className="glass flex gap-3 rounded-2xl p-4"><span className="grid size-8 shrink-0 place-items-center rounded-full bg-gold/15 font-semibold text-gold">{i + 1}</span><p className="leading-relaxed text-fg-muted"><b className="text-fg">{dam}</b> {chu}</p></li>)}</ol>
);

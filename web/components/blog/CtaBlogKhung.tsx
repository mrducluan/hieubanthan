// Khung CTA chân bài blog — markup DÙNG CHUNG cho bản tĩnh (máy chủ vẽ sẵn, có đủ link cho Google) và bản tương tác
// (CtaBlog, tải khi người đọc cuộn gần tới — BLOG-EN ý 2). Tệp thuần: không "use client", không hook.
import type { Ref } from "react";
import Link from "@/components/khung/Lien";
import { ArrowRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BieuTuong } from "@/components/blog/BieuTuongBlog";
import { lienKetKienThuc, THONG_TIN_MANG, type MangBlog } from "@/lib/blog-mang";
import type { TheGoiY } from "@/lib/goi-y-cheo";
import { CtaBlogTre } from "@/components/blog/CtaBlogTre";

/** Chòm sao mờ góc thẻ — trang trí theo tông "Đêm sao phương Đông". */
function ChomSao() {
  const ds = [[12, 40], [34, 18], [58, 30], [80, 8], [104, 26], [126, 12]];
  return (
    <svg viewBox="0 0 140 50" className="pointer-events-none absolute -right-2 -top-1 h-16 w-44 text-gold/40" aria-hidden>
      <polyline points={ds.map((p) => p.join(",")).join(" ")} fill="none" stroke="currentColor" strokeWidth="0.7" strokeDasharray="2 4" />
      {ds.map(([x, y], k) => <circle key={k} cx={x} cy={y} r={k % 2 ? 1.1 : 1.7} fill="currentColor" />)}
    </svg>
  );
}

export function KhungCtaBlog({ mang, the = null, ten = null, coHoSo = false, khungRef, bam }: {
  mang: MangBlog; the?: TheGoiY | null; ten?: string | null; coHoSo?: boolean; khungRef?: Ref<HTMLElement>;
  bam?: (tu: string) => void;
}) {
  const tt = THONG_TIN_MANG[mang];
  const caNhan = Boolean(the?.ca_nhan);
  const duong = the?.duong ?? tt.duong;
  const kienThuc = lienKetKienThuc(mang);
  return (
    <>
      <section ref={khungRef} data-testid="cta-blog" data-mang={mang} data-ca-nhan={caNhan ? "1" : "0"} aria-labelledby="cta-blog-tieu-de"
        className="relative overflow-hidden rounded-3xl border border-gold/30 bg-gradient-to-br from-gold/[0.09] via-surface/70 to-moon/[0.07] p-6 shadow-card sm:p-8">
        <ChomSao />
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
          <span className="grid size-12 shrink-0 place-items-center rounded-2xl border border-gold/45 bg-gold/10 text-gold shadow-glow">
            <BieuTuong mang={mang} className="size-6" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="eyebrow text-gold">{caNhan && ten ? `Dành riêng cho ${ten}` : `Dành cho bạn · ${tt.ten}`}</p>
            <h2 id="cta-blog-tieu-de" className="mt-2 font-serif text-2xl leading-tight text-fg sm:text-3xl">{tt.tieuDe}</h2>
            {the && caNhan ? (
              <div className="mt-3 space-y-2" data-testid="cta-blog-rieng">
                <p className="leading-relaxed text-fg">{the.nhan ? <b className="text-gold">{the.nhan} · </b> : null}{the.cau}</p>
                {the.cau_hoi && <p className="italic leading-relaxed text-fg-muted">{the.cau_hoi}</p>}
              </div>
            ) : (
              <p className="mt-3 leading-relaxed text-fg-muted">{tt.loi}</p>
            )}
            {the?.can_them && <p className="mt-2 text-sm text-fg-faint">{the.can_them}</p>}
            <ul className="mt-4 grid gap-2 sm:grid-cols-3">
              {tt.diem.map((d) => (
                <li key={d} className="flex items-start gap-2 text-sm leading-snug text-fg-muted">
                  <Check className="mt-0.5 size-4 shrink-0 text-jade" aria-hidden />{d}
                </li>
              ))}
            </ul>
            <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2">
              <Button asChild size="lg"><Link href={duong} onClick={bam ? () => bam("blog") : undefined} data-testid="cta-blog-nut">{caNhan && the ? the.cta : tt.nut} <ArrowRight aria-hidden /></Link></Button>
              <span className="text-xs text-fg-faint">{coHoSo ? "Dùng hồ sơ đã lưu trên máy bạn — không gửi đi đâu khác." : "Miễn phí · 30 giây · không cần tài khoản."}</span>
            </div>
          </div>
        </div>
      </section>

      {kienThuc.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 text-sm" data-testid="cta-blog-kien-thuc">
          <span className="text-fg-faint">Kiến thức {tt.ten.toLowerCase()}:</span>
          {kienThuc.map((l) => (
            <Link key={l.duong} href={l.duong} onClick={bam ? () => bam("blog_kien_thuc") : undefined}
              className="rounded-full border border-line px-3 py-1 text-fg-muted transition-colors hover:border-gold/60 hover:text-fg">{l.ten}</Link>
          ))}
        </div>
      )}

    </>
  );
}

/** Khối mời chân bài cho trang máy chủ: bản tĩnh (đủ chữ + link) vẽ sẵn, bản tương tác (câu riêng theo hồ sơ, khối gợi
 *  mở chéo, đo lường) tải khi người đọc cuộn gần tới. */
export function CtaBlogChanBai({ mang, className }: { mang: MangBlog; className?: string }) {
  return (
    <CtaBlogTre mang={mang} className={className}>
      <div className="space-y-6" data-nosnippet="">
        <KhungCtaBlog mang={mang} />
      </div>
    </CtaBlogTre>
  );
}

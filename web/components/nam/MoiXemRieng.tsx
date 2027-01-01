"use client";
// CTA-NAM (2026-11-16, chủ dự án yêu cầu) — khối mời cuối các trang "Năm {năm}" (/nam/{năm}, sinh con, cưới hỏi, Tử vi theo
// tuổi) và /lich-am/{năm}: các trang này tính theo NĂM SINH nên ai cùng tuổi cũng đọc như nhau → mời nhập ngày giờ sinh
// ngay tại chỗ (form hồ sơ dùng chung, lưu trên máy) rồi đưa sang lá số Tử vi; đã có hồ sơ thì hiện thẳng các lối đi.
// Bốn lối đi chọn theo nội dung trang (LOI_DI). Khâu THU HÚT → công cụ, đo `cross_cta_viewed` / `cross_cta_clicked`
// {tu: "nam_<trang>", den, ca_nhan} + `profile_created` (NhapHoSo ghi). Hai ngôn ngữ: bản Anh chỉ giữ lối có trang Anh.
import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, CalendarHeart, Compass, HeartHandshake, Orbit, ScanFace, Sparkles, Sun, Target, Users, type LucideIcon } from "lucide-react";
import Link from "@/components/khung/Lien";
import { NhapHoSo } from "@/components/hoso/NhapHoSo";
import { ghi } from "@/lib/do-luong";
import { tenGoi, useHoSo } from "@/lib/hoso";
import { useNgonNgu } from "@/components/khung/NgonNgu";
import { chuNamTuoi, lienNN } from "@/lib/chu/nam-tuoi";

export type TrangNam = "nam" | "sinh_con" | "cuoi_hoi" | "tuoi" | "lich_am";
type LoiDi = { ma: string; href: string; Icon: LucideIcon; vi?: true };

// Chữ (tên + mô tả) của từng lối ở lib/chu/nam-tuoi.ts (khoá `mx.<ma>.ten|mo_ta`), hai ngôn ngữ; bản Anh chỉ giữ lối có
// trang Anh (banAnh) — không trỏ sang trang Việt.
const L = (ma: string, href: string, Icon: LucideIcon, vi?: true): LoiDi => ({ ma, href, Icon, vi });
const TU_VI = L("tu_vi", "/tu-vi", Orbit), BAT_TU = L("bat_tu", "/bat-tu", Sun);
const THOI_GIAN = (nam: number) => L("thoi_gian", `/thoi-gian-toi?nam=${nam}`, Sparkles);
const NHAN_TUONG = L("nhan_tuong", "/nhan-tuong", ScanFace), HOP_DOI = L("hop_doi", "/hop-doi", HeartHandshake);
// Chỉ bản Việt (chưa có trang Anh): "Lá số hai người" là khối trong /tu-vi, "Nhà Tôi" /gia-dinh.
const HAI_NGUOI = L("hai_nguoi", "/tu-vi#hop-tham", Users, true), NHA_MINH = L("gia_dinh", "/gia-dinh", Users, true);
// CV-3: người đang đọc trang năm thường có một quyết định cụ thể trong năm (mở shop, mua nhà, cưới, nghỉ việc).
const CO_VAN = L("co_van", "/co-van", Target), NGAY_TOT = L("ngay_tot", "/xem-ngay-tot", CalendarHeart);

/** Lối đi theo nội dung trang — lối đầu là nơi form đưa tới sau khi nhập. */
const LOI_DI: Record<TrangNam, (nam: number) => LoiDi[]> = {
  nam: (n) => [TU_VI, BAT_TU, THOI_GIAN(n), CO_VAN],
  tuoi: (n) => [TU_VI, BAT_TU, THOI_GIAN(n), NHAN_TUONG],
  sinh_con: () => [TU_VI, BAT_TU, HOP_DOI, NHA_MINH],
  cuoi_hoi: () => [TU_VI, HAI_NGUOI, NHA_MINH, NGAY_TOT],
  lich_am: (n) => [TU_VI, THOI_GIAN(n), CO_VAN, NGAY_TOT],
};

export function MoiXemRieng({ trang, nam, className }: { trang: TrangNam; nam: number; className?: string }) {
  const en = useNgonNgu().ngonNgu === "en";
  const hoSo = useHoSo();
  const router = useRouter();
  const ref = useRef<HTMLHeadingElement>(null);
  const daGhi = useRef(false);
  const tu = `nam_${trang}`;
  useEffect(() => {
    const el = ref.current;
    if (!el || daGhi.current || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver((ds) => {
      if (ds.some((d) => d.isIntersecting) && !daGhi.current) { daGhi.current = true; ghi("cross_cta_viewed", { tu, ca_nhan: hoSo ? 1 : 0 }); io.disconnect(); }
    }, { threshold: 1 });
    io.observe(el);
    return () => io.disconnect();
  }, [tu, hoSo]);
  const { c } = chuNamTuoi(en ? "en" : "vi");
  const loi = LOI_DI[trang](nam).filter((x) => !(en && x.vi)).map((x) => ({ ...x, href: lienNN(en, x.href) }))
    .filter((x): x is typeof x & { href: string } => x.href !== null);
  const chinh = loi[0];
  if (!chinh) return null;
  const bam = (den: string) => ghi("cross_cta_clicked", { tu, den, ca_nhan: hoSo ? 1 : 0 });
  const the = (x: (typeof loi)[number]) => (
    <li key={x.ma}>
      <Link href={x.href} onClick={() => bam(x.ma)}
        className="group flex h-full min-h-[4.5rem] items-start gap-3 rounded-xl border border-line/70 bg-bg/40 p-3 transition-colors hover:border-gold/50">
        <span className="grid size-9 shrink-0 place-items-center rounded-full border border-gold/30 bg-gold/[0.07] text-gold"><x.Icon className="size-4" aria-hidden /></span>
        <span className="min-w-0">
          <span className="flex items-center gap-1 text-sm font-medium text-fg">{c(`mx.${x.ma}.ten` as never, { nam })}<ArrowRight className="size-3.5 text-gold opacity-0 transition-opacity group-hover:opacity-100" aria-hidden /></span>
          <span className="mt-0.5 block text-xs leading-relaxed text-fg-muted">{c(`mx.${x.ma}.mo_ta` as never, { nam })}</span>
        </span>
      </Link>
    </li>
  );
  return (
    <section aria-labelledby="moi-xem-rieng" data-testid="moi-xem-rieng" data-nosnippet=""
      className={`relative overflow-hidden rounded-3xl border border-gold/45 bg-gradient-to-br from-gold/[0.09] via-surface/70 to-bg/40 p-5 shadow-[0_0_60px_-24px_rgb(var(--gold)/0.55)] sm:p-7 ${className ?? ""}`}>
      <div className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full bg-gold/10 blur-3xl" aria-hidden />
      <div className="relative">
        <p className="eyebrow !text-gold">{c("mx.nhan")}</p>
        <h2 id="moi-xem-rieng" ref={ref} className="mt-2 font-serif text-2xl leading-tight sm:text-[1.75rem]">{c(`mx.${trang}.tieu_de` as never, { nam })}</h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-fg-muted sm:text-base">{c(`mx.${trang}.cau` as never)}</p>

        {hoSo === undefined ? <div className="mt-5 h-40 animate-pulse rounded-2xl bg-surface/50" aria-hidden />
          : hoSo ? (
            <div className="mt-5" data-testid="moi-xem-rieng-co-ho-so">
              <p className="text-sm text-fg-muted">{c("mx.co_ho_so", { ten: "\u0000" }).split("\u0000").flatMap((ph, i) => i === 0 ? [ph] : [<b key="t" className="text-fg">{tenGoi(hoSo)}</b>, ph])}</p>
              <ul className="mt-3 grid gap-2 sm:grid-cols-2">{loi.map(the)}</ul>
            </div>
          ) : (
            <div className="mt-5 grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,19rem)]">
              <div className="rounded-2xl border border-line/70 bg-bg/70 p-4 shadow-card sm:p-5">
                <p className="mb-3 font-serif text-lg">{c("mx.nhap_mot_lan")}</p>
                <NhapHoSo can="day_du" nutGui={c("mx.nut")}
                  onXong={() => { ghi("cross_cta_clicked", { tu, den: chinh.ma, ca_nhan: 0, kind: "form" }); router.push(chinh.href); }} />
              </div>
              <div>
                <p className="eyebrow">{c("mx.nhap_xong")}</p>
                <ul className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-1">{loi.map(the)}</ul>
              </div>
            </div>
          )}
        <p className="mt-4 text-xs leading-relaxed text-fg-faint">{c("mx.cuoi")}</p>
      </div>
    </section>
  );
}

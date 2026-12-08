"use client";
// CTA-LS — mời lập lá số Tử vi / Bát tự ngay trên trang (thay thẻ "Tạo hồ sơ" mở bảng trượt). Chọn trong 3 phương án:
// (A) nâng thẻ cũ vẫn bắt bấm mở bảng · (B) form ngay trên trang + xem trước thứ sẽ nhận · (C) lá số mẫu mờ làm mồi —
// chọn B: bớt một cú bấm, người đọc thấy đúng thứ mình sẽ nhận, không gọi engine thêm. Hình minh hoạ là hình tĩnh, có
// nhãn "Minh hoạ" — không phải lá số của ai. Chữ sửa được ở CMS (nhóm "Mời lập lá số" trong bảng chữ của trang).
import { useEffect, useRef } from "react";
import { Check, Clock, MessageCircleQuestion } from "lucide-react";
import Link from "@/components/khung/Lien";
import { ChuNhan } from "@/components/cms/ChuNhan";
import { useChu } from "@/components/cms/DauCms";
import { NhapHoSo } from "@/components/hoso/NhapHoSo";
import { ghi } from "@/lib/do-luong";
import type { HoSo } from "@/lib/hoso";
import { cn } from "@/lib/utils";
import { useChuGiaoDien } from "@/components/khung/chu-giao-dien";
import { useDuong } from "@/components/khung/NgonNgu";
import { banAnh } from "@/lib/duong-en";
import { caoDinhTren } from "@/lib/thanh-mang";

type MoDun = "tuvi" | "battu" | "chan_dung" | "thanso";
/** Lối đọc trước cho người chưa muốn nhập (chữ link = khoá `moi.la_so_mau` của bảng chữ trang). */
const DOC_TRUOC: Partial<Record<MoDun, string>> = { tuvi: "/tu-vi/la-so-mau", thanso: "/than-so/y-nghia-so" };

/** Còn thiếu gì để lập lá số (hồ sơ thần số chỉ có tên + ngày sinh) — khoá chữ lib/chu/giao-dien.ts. */
function conThieu(h: HoSo | null): string[] {
  if (!h) return [];
  return [
    !h.gio && "moi.thieu_gio",
    !h.gioi_tinh && "moi.thieu_gioi_tinh",
    !h.noi_sinh && "moi.thieu_noi_sinh",
  ].filter(Boolean) as string[];
}

export function MoiLapLaSo({ moDun, hoSo, onXong }: { moDun: MoDun; hoSo: HoSo | null; /** Sau khi lưu hồ sơ (thần số: chạy nghi thức). */ onXong?: () => void }) {
  const c = useChu();
  const { c: cg, en } = useChuGiaoDien();
  const d = useDuong();
  // Theo dõi tiêu đề (không phải cả khối): trên điện thoại khối cao hơn màn hình, tỉ lệ diện tích không bao giờ đủ ngưỡng.
  const ref = useRef<HTMLHeadingElement>(null);
  const khoi = useRef<HTMLElement>(null);
  const daGhi = useRef(false);
  const thieu = conThieu(hoSo);
  // Đo: thấy khối → bấm gửi (profile_created do NhapHoSo ghi). Một lần mỗi lượt vào trang.
  useEffect(() => {
    const el = ref.current;
    if (!el || daGhi.current || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver((ds) => {
      if (ds.some((d) => d.isIntersecting) && !daGhi.current) { daGhi.current = true; ghi("chart_interacted", { mo_dun: moDun, kind: "moi_lap_thay", co_ho_so: Boolean(hoSo) }); io.disconnect(); }
    }, { threshold: 1 });
    io.observe(el);
    return () => io.disconnect();
  }, [moDun, hoSo]);

  const tieuDe = hoSo && thieu.length
    ? c("moi.tieu_de_thieu", { so: String(thieu.length), thieu: thieu.map((k) => cg(k)).join(", ") })
    : c("moi.tieu_de");
  const nhan = [1, 2, 3, 4].map((i) => c(`moi.nhan_${i}`)).filter(Boolean);

  // Tên khối cố định (không trỏ vào h2): tiêu đề động "…còn thiếu: nơi sinh" sẽ trùng nhãn ô "Nơi sinh" của form.
  return (
    <section ref={khoi} aria-label={cg(`moi.aria_${moDun}`)} data-testid="moi-lap-la-so"
      className="relative overflow-hidden rounded-3xl border border-gold/45 bg-gradient-to-br from-gold/[0.09] via-surface/70 to-bg/40 p-5 shadow-[0_0_60px_-24px_rgb(var(--gold)/0.55)] sm:p-8">
      <div className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full bg-gold/10 blur-3xl" aria-hidden />
      <div className="relative grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,27rem)] lg:grid-rows-[auto_1fr] lg:gap-x-10 lg:gap-y-6">
        <div className="lg:col-start-1">
          <p className="eyebrow text-gold">{c("moi.nhan_tren")}</p>
          <h2 ref={ref} className="mt-2 font-serif text-2xl leading-tight sm:text-3xl"><ChuNhan chu={tieuDe} /></h2>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-fg-muted sm:text-base">{c("moi.cau_phu")}</p>
        </div>

        <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <div className="rounded-2xl border border-line/70 bg-bg/70 p-4 shadow-card sm:p-5">
            <NhapHoSo macDinh={hoSo} can={moDun === "thanso" ? undefined : "day_du"} nutGui={c("moi.nut")}
              onXong={() => {
                ghi("chart_interacted", { mo_dun: moDun, kind: "moi_lap_gui", co_ho_so: Boolean(hoSo) });
                // Thần số: trang chuyển sang nghi thức "đang tính" rồi số lớn — trang tự cuộn về đầu, không cuộn ở đây.
                if (onXong) { onXong(); return; }
                // UX (EN-ALL GĐ 4, áp cả bản Việt): khối mời biến mất ngay khi có hồ sơ, trang co lại và trình duyệt đứng ở gần
                // cuối trang (điện thoại thấy khối "Kiến thức…", không thấy lá số). Nhớ vị trí đầu khối TRƯỚC khi gỡ, rồi đưa
                // đúng chỗ đó (nơi lá số hiện ra) lên dưới thanh đầu trang.
                const el = khoi.current;
                if (!el) return;
                const y = el.getBoundingClientRect().top + window.scrollY;
                const giam = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
                window.setTimeout(() => window.scrollTo({ top: Math.max(0, y - caoDinhTren() - 12), behavior: giam ? "auto" : "smooth" }), 120);
              }} />
            <p className="mt-3 flex items-start gap-1.5 text-xs leading-relaxed text-fg-faint">
              <Clock className="mt-0.5 size-3.5 shrink-0" aria-hidden />{c("moi.tran_an")}
            </p>
          </div>
        </div>

        <div className="space-y-5 lg:col-start-1 lg:row-start-2">
          {nhan.length > 0 && (
            <div>
              <p className="text-sm font-semibold text-fg">{c("moi.nhan_tieu_de")}</p>
              <ul className="mt-2 space-y-2">
                {nhan.map((t, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-fg-muted sm:text-[0.95rem]">
                    <Check className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden /><span><ChuNhan chu={t} lopNhan="text-fg" /></span>
                  </li>
                ))}
              </ul>
              {c("moi.ghi_chu_nhan") && <p className="mt-2 text-xs text-fg-faint">{c("moi.ghi_chu_nhan")}</p>}
            </div>
          )}
          <figure className="hidden sm:block">
            {moDun === "tuvi" ? <MinhHoaTuVi /> : moDun === "battu" ? <MinhHoaBatTu /> : moDun === "thanso" ? <MinhHoaThanSo /> : <MinhHoaBaCach />}
            <figcaption className="mt-1.5 text-xs text-fg-faint">{c("moi.minh_hoa")}</figcaption>
          </figure>
          <p className="flex items-start gap-1.5 text-xs text-fg-faint">
            <MessageCircleQuestion className="mt-0.5 size-3.5 shrink-0" aria-hidden />
            <span>{c("moi.chua_san_sang")}{DOC_TRUOC[moDun] && c("moi.la_so_mau") && (!en || banAnh(DOC_TRUOC[moDun]!)) && <> <Link href={d(DOC_TRUOC[moDun]!)} className="text-gold underline underline-offset-2">{c("moi.la_so_mau")}</Link></>}</span>
          </p>
        </div>
      </div>
    </section>
  );
}

// Thần số: bốn ô số cốt lõi (dấu "?" — chưa phải số của ai), ô Đường đời sáng; dưới là hai cột 3 điểm mạnh / 3 điểm mù.
function MinhHoaThanSo() {
  const { c } = useChuGiaoDien();
  const o = ["ts_duong_doi", "ts_su_menh", "ts_linh_hon", "ts_nhan_cach"].map((k) => c(`moi.${k}`));
  return (
    <svg viewBox="0 0 260 136" className="w-full max-w-sm" aria-hidden>
      {o.map((t, i) => (
        <g key={t}>
          <rect x={4 + i * 64} y={4} width={56} height={64} rx={12} className={cn(i === 0 ? "fill-gold/20 stroke-gold" : "fill-surface/60 stroke-line")} strokeWidth={i === 0 ? 1.4 : 0.8} />
          <text x={32 + i * 64} y={44} textAnchor="middle" className={cn("font-serif text-[26px]", i === 0 ? "fill-gold-chu" : "fill-fg-muted")}>?</text>
          <text x={32 + i * 64} y={60} textAnchor="middle" className="fill-fg-faint text-[7.5px]">{t}</text>
        </g>
      ))}
      {[["ts_manh", "fill-jade/25 stroke-jade/70", "fill-jade"], ["ts_mu", "fill-gold/10 stroke-gold/50", "fill-gold"]].map(([k, khung, chu], cot) => (
        <g key={k}>
          <text x={4 + cot * 130} y={86} className={cn("text-[8.5px]", chu)}>{c(`moi.${k}`)}</text>
          {[0, 1, 2].map((r) => <rect key={r} x={4 + cot * 130} y={92 + r * 14} width={118 - r * 18} height={9} rx={4.5} className={khung} strokeWidth={0.7} />)}
        </g>
      ))}
    </svg>
  );
}

// CD-1: ma trận mảng × cách nhìn (3 cột, 4 dòng), ô "cùng thấy" sáng — hình tĩnh, không phải của ai.
function MinhHoaBaCach() {
  // EN-ALL GĐ 8: chữ là khoá lib/chu/giao-dien.ts (moi.bc_*); bản Việt = đúng chữ cũ.
  const { c } = useChuGiaoDien();
  const cot = ["bc_tu_vi", "bc_bat_tu", "bc_nhan_tuong"].map((k) => c(`moi.${k}`)), dong = ["bc_cong_viec", "bc_tien_bac", "bc_tinh_cam", "bc_suc_khoe"].map((k) => c(`moi.${k}`));
  const o = [[1, 1, 1], [1, 2, 1], [2, 2, 2], [1, 3, 2]];   // 1 thuận · 2 cân bằng · 3 lưu ý (minh hoạ)
  const mau = ["", "fill-jade/25 stroke-jade/70", "fill-gold/15 stroke-gold/60", "fill-fg-faint/15 stroke-fg-faint"];
  return (
    <svg viewBox="0 0 240 150" className="w-full max-w-sm" aria-hidden>
      {cot.map((t, i) => <text key={t} x={92 + i * 48} y={14} textAnchor="middle" className="fill-fg-muted text-[8.5px]">{t}</text>)}
      {dong.map((t, r) => (
        <g key={t}>
          <text x={4} y={38 + r * 30} className="fill-fg text-[9px]">{t}</text>
          {o[r]!.map((v, i) => <rect key={i} x={72 + i * 48} y={24 + r * 30} width={40} height={20} rx={10} className={mau[v]} strokeWidth={0.8} />)}
          {new Set(o[r]).size === 1 && <text x={230} y={38 + r * 30} textAnchor="end" className="fill-jade-chu text-[8px]">{c("moi.bc_cung_thay")}</text>}
        </g>
      ))}
    </svg>
  );
}

// Hình minh hoạ tĩnh: khung 12 cung (vòng ngoài lưới 4×4), cung Mệnh sáng, tam phương nối tới hai cung tam hợp.
const CUNG = [
  // [cột, hàng, tên] — vòng 12 cung theo chiều kim đồng hồ từ góc dưới trái (Dần) như lá số in.
  // EN-ALL: tên là khoá chữ lib/chu/giao-dien.ts (moi.tv_*).
  [0, 3, "menh"], [0, 2, "phu_mau"], [0, 1, "phuc_duc"], [0, 0, "dien_trach"], [1, 0, "quan_loc"], [2, 0, "no_boc"],
  [3, 0, "thien_di"], [3, 1, "tat_ach"], [3, 2, "tai_bach"], [3, 3, "tu_tuc"], [2, 3, "phu_the"], [1, 3, "huynh_de"],
] as const;

function MinhHoaTuVi() {
  const { c } = useChuGiaoDien();
  const o = 58, w = 54, h = 40;
  const tam = (cot: number, hang: number) => [cot * o + w / 2 + 4, hang * (h + 4) + h / 2 + 4] as const;
  const [mx, my] = tam(0, 3), [qx, qy] = tam(1, 0), [tx, ty] = tam(3, 2);
  return (
    <svg viewBox="0 0 240 184" className="w-full max-w-sm" aria-hidden>
      {CUNG.map(([cot, hang, ma]) => {
        const menh = ma === "menh", sang = ma === "quan_loc" || ma === "tai_bach", ten = c(`moi.tv_${ma}`);
        return (
          <g key={ma}>
            <rect x={cot * o + 4} y={hang * (h + 4) + 4} width={w} height={h} rx={6}
              className={cn(menh ? "fill-gold/20 stroke-gold" : sang ? "fill-gold/[0.07] stroke-gold/50" : "fill-surface/60 stroke-line")} strokeWidth={menh ? 1.4 : 0.8} />
            <text x={cot * o + 4 + w / 2} y={hang * (h + 4) + 4 + h / 2 + 3.5} textAnchor="middle"
              className={cn("text-[8.5px]", menh ? "fill-gold font-semibold" : "fill-fg-muted")}>{ten}</text>
          </g>
        );
      })}
      <polygon points={`${mx},${my} ${qx},${qy} ${tx},${ty}`} className="fill-gold/[0.06] stroke-gold/60" strokeWidth={0.8} strokeDasharray="3 2" />
      <rect x={64} y={72} width={112} height={38} rx={8} className="fill-bg/90" />
      <text x={120} y={86} textAnchor="middle" className="fill-fg font-serif text-[11px]">{c("moi.tv_giua")}</text>
      <text x={120} y={102} textAnchor="middle" className="fill-fg-faint text-[8px]">{c("moi.tv_giua_phu")}</text>
    </svg>
  );
}

// Bốn trụ (dấu hỏi — chữ của bạn) + năm cột ngũ hành thừa / thiếu.
function MinhHoaBatTu() {
  const { c, en } = useChuGiaoDien();
  const tru = ["mh_nam", "mh_thang", "mh_ngay", "mh_gio"].map((k) => c(`moi.${k}`));
  const hanh = ([["mh_kim", 0.35], ["mh_moc", 0.8], ["mh_thuy", 0.2], ["mh_hoa", 0.55], ["mh_tho", 0.65]] as const).map(([k, v]) => [c(`moi.${k}`), v] as const);
  return (
    <svg viewBox="0 0 260 130" className="w-full max-w-sm" aria-hidden>
      {tru.map((t, i) => (
        <g key={t}>
          <rect x={4 + i * 34} y={18} width={30} height={92} rx={6} className={cn(i === 2 ? "fill-gold/20 stroke-gold" : "fill-surface/60 stroke-line")} strokeWidth={i === 2 ? 1.4 : 0.8} />
          <text x={19 + i * 34} y={12} textAnchor="middle" className="fill-fg-faint text-[8px]">{t}</text>
          <text x={19 + i * 34} y={52} textAnchor="middle" className={cn("font-serif text-[16px]", i === 2 ? "fill-gold-chu" : "fill-fg-muted")}>?</text>
          <text x={19 + i * 34} y={88} textAnchor="middle" className={cn("font-serif text-[16px]", i === 2 ? "fill-gold-chu" : "fill-fg-muted")}>?</text>
        </g>
      ))}
      {hanh.map(([t, v], i) => (
        <g key={t}>
          <rect x={156 + i * 20} y={110 - v * 88} width={13} height={v * 88} rx={3} className={cn(v < 0.3 ? "fill-moon/50" : "fill-gold/60")} />
          <text x={162.5 + i * 20} y={124} textAnchor="middle" className={cn("fill-fg-faint", en ? "text-[5.5px]" : "text-[7.5px]")}>{t}</text>
        </g>
      ))}
    </svg>
  );
}

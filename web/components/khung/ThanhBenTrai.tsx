"use client";
// UI-V2 — thanh bên trái trên máy tính (lg+), bố cục THEO VIỆC (chủ dự án duyệt 2026-12-08): Vừa xem · Hằng ngày ·
// Các bộ môn · Quyết định & Hợp đôi — khác menu đầu trang để người dùng chọn nhanh việc mình định làm.
// Cấu trúc ở lib/thanh-ben.ts; chữ + ẩn mục sửa ở CMS "Chữ dùng chung" (khoá tb.*). Soát PR #469 giữ bốn luật:
// 1. Không thêm link vào HTML máy chủ: máy chủ chỉ vẽ khung rỗng đúng bề rộng; danh sách dựng sau khi trang chạy VÀ màn hình
//    ≥ 1024px. Điện thoại không dựng gì.
// 2. Không nạp supabase-js cho khách (PERF-2): chỉ người có phiên trên máy, sau choRanh(), khi thanh đang hiện.
// 3. Ví Sao chỉ với người đã đăng nhập; lời mời nạp chỉ khi đang thu Sao (UX-NM).
// 4. Bề rộng thu gọn / mở do html[data-sb] quyết (script khởi động đặt trước lượt vẽ đầu → không nháy).
// "Vừa xem" và nhóm đang gập chỉ lưu trên máy (localStorage), không gửi đi.
import { useEffect, useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "@/components/khung/Lien";
import {
  BriefcaseBusiness, CalendarDays, CalendarRange, ChevronDown, Compass, Eye, Hand, Flame, Hash, HeartHandshake, History, Home,
  Layers, Orbit, PanelLeftClose, PanelLeftOpen, Scale, Sparkles, Star, Sun, UserRoundSearch, Users, Wallet, WandSparkles, type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useChuKhung } from "./chu-khung";
import { banAnh, duongEnDeSo } from "@/lib/duong-en";
import { AN, KHOA_DONG, KHOA_GAN_DAY, THANH_BEN, conMoi, ghiGanDay, homNayVn, maDangMo, type MucBen, type TenIcon } from "@/lib/thanh-ben";
import { coTaiKhoan } from "@/lib/supabase/trinh-duyet";
import { coPhienDangNhap } from "@/lib/phien-may";
import { choRanh } from "@/lib/cho-ranh";
import { useChuChung } from "@/components/cms/ChuChung";
import { KHOA_THU_GON } from "./ChuDe";
import { useNgonNgu } from "./NgonNgu";

const ICON: Record<TenIcon, LucideIcon> = {
  mat_troi: Sun, lich: CalendarDays, lich_nam: CalendarRange, nha: Home, quy_dao: Orbit, lop: Layers, so: Hash,
  la_ban: Compass, lua: Flame, lap_lanh: Sparkles, sao: Star, mat: Eye, tay: Hand, bai: WandSparkles, can: Scale,
  cap: BriefcaseBusiness, tim: HeartHandshake, nguoi: Users, chan_dung: UserRoundSearch,
};

function useManRong(): boolean {
  const [rong, setRong] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const dat = () => setRong(mq.matches);
    dat();
    mq.addEventListener("change", dat);
    return () => mq.removeEventListener("change", dat);
  }, []);
  return rong;
}

function docJson(k: string): unknown {
  try { return JSON.parse(localStorage.getItem(k) ?? "null"); } catch { return null; }
}
function ghiJson(k: string, v: unknown) {
  try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* bỏ qua */ }
}

interface Vi { so: number; thu: boolean }

/** Số dư Sao của người ĐÃ đăng nhập. Khách → null và không tải gì. */
function useViSao(bat: boolean): Vi | null {
  const [vi, setVi] = useState<Vi | null>(null);
  useEffect(() => {
    if (!bat || !coTaiKhoan() || !coPhienDangNhap()) return;
    let huy = false;
    void (async () => {
      await choRanh();
      if (huy) return;
      try {
        const { supabase } = await import("@/lib/supabase/trinh-duyet");
        const sb = await supabase();
        if (!sb || huy) return;
        const { data: u } = await sb.auth.getUser();
        if (!u.user || huy) return;
        const [{ data }, phi] = await Promise.all([
          sb.rpc("so_du_sao"),
          fetch("/api/luan-giai/phi").then((r) => (r.ok ? r.json() as Promise<{ thu?: boolean }> : null)).catch(() => null),
        ]);
        if (!huy && typeof data === "number") setVi({ so: data, thu: phi?.thu === true });
      } catch { /* chưa bật / mất mạng: không hiện ví */ }
    })();
    return () => { huy = true; };
  }, [bat]);
  return vi;
}

export function ThanhBenTrai() {
  const path = usePathname() ?? "/";
  const { ngonNgu, ban } = useNgonNgu();
  const en = ngonNgu === "en";
  const so = ban ? path : en ? duongEnDeSo(path) : path;
  const k = useChuKhung();
  // UI-5: bản dùng kho lời riêng có danh sách mục + khoá "vừa xem" của riêng nó (không lẫn với bản Việt / Anh trên cùng máy).
  const bang = ban?.ben ?? THANH_BEN, khoaGan = ban ? `${KHOA_GAN_DAY}.${ban.ma}` : KHOA_GAN_DAY;
  const c = useChuChung();
  const rong = useManRong();
  const [thuGon, setThuGon] = useState(false);
  const [dong, setDong] = useState<string[]>([]);
  const [ganDay, setGanDay] = useState<string[]>([]);
  const vi = useViSao(rong && !en);
  const homNay = useMemo(() => homNayVn(), []);

  useEffect(() => {
    setThuGon(document.documentElement.dataset.sb === "gon");
    const d = docJson(KHOA_DONG);
    if (Array.isArray(d)) setDong(d.filter((x): x is string => typeof x === "string"));
  }, []);

  // Mục đang mở → ghi vào "Vừa xem" (chỉ trên máy). Hiện nhóm "Vừa xem" KHÔNG gồm trang đang mở.
  const dangMa = maDangMo(so, bang);
  useEffect(() => {
    const moi = ghiGanDay(docJson(khoaGan), dangMa ?? "", bang);   // mã rỗng: chỉ đọc + lọc, không thêm
    if (dangMa) ghiJson(khoaGan, moi);
    setGanDay(moi);
  }, [dangMa, bang, khoaGan]);

  // Nhóm theo chữ CMS: tên "-" = ẩn mục; bản Anh chỉ mục đã có trang tiếng Anh.
  const nhom = useMemo(() => ban ? ban.ben.map((n) => ({ ...n, muc: n.muc.map((m) => ({ ...m, url: m.duong })) })) : THANH_BEN.map((n) => {
    const muc = n.muc.flatMap((m) => {
      const ten = c(`tb.${m.ma}`).trim();
      const url = en ? banAnh(m.duong) : m.duong;
      return ten && ten !== AN && url ? [{ ...m, ten, url }] : [];
    });
    return { ...n, ten: c(`tb.nhom.${n.ma}`, { n: String(muc.length) }), muc };
  }).filter((n) => n.muc.length), [c, en, ban]);

  if (path === "/quan-tri" || path.startsWith("/quan-tri/")) return null;

  const theoMa = new Map(nhom.flatMap((n) => n.muc.map((m) => [m.ma, m] as const)));
  const vuaXem = ganDay.filter((m) => m !== dangMa).map((m) => theoMa.get(m)).filter((m): m is MucBen & { url: string } => Boolean(m)).slice(0, 2);

  const doiThuGon = () => {
    const moi = !thuGon;
    setThuGon(moi);
    document.documentElement.dataset.sb = moi ? "gon" : "mo";
    try { localStorage.setItem(KHOA_THU_GON, moi ? "1" : "0"); } catch { /* bỏ qua */ }
  };
  const doiNhom = (ma: string) => setDong((d) => {
    const moi = d.includes(ma) ? d.filter((x) => x !== ma) : [...d, ma];
    ghiJson(KHOA_DONG, moi);
    return moi;
  });

  // Hàm vẽ (không phải component) → React không dựng lại link mỗi lần thanh vẽ lại.
  const muc = (m: MucBen & { url: string }, key: string) => {
    const on = m.ma === dangMa;
    const Icon = ICON[m.icon] ?? Compass;
    return (
      <Link key={key} href={m.url} title={thuGon ? m.ten : undefined} aria-current={on ? "page" : undefined} data-ma={m.ma}
        className={cn("group flex min-h-10 items-center gap-2.5 rounded-xl px-2.5 text-[0.875rem] font-medium transition-colors",
          thuGon && "justify-center px-0",
          on ? "bg-jade/12 text-jade shadow-[inset_0_0_0_1px_rgb(var(--jade)/0.28)]" : "text-fg-muted hover:bg-surface-2/75 hover:text-fg")}>
        <Icon className={cn("size-[1.1rem] shrink-0", on ? "text-jade" : "text-fg-faint group-hover:text-jade")} aria-hidden />
        {!thuGon && <span className="min-w-0 flex-1 truncate">{m.ten}</span>}
        {!thuGon && conMoi(m, homNay) && (
          <span className="rounded-full border border-jade/45 bg-jade/10 px-1.5 py-0.5 text-[10px] font-semibold text-jade">{c("tb.moi")}</span>
        )}
      </Link>
    );
  };

  return (
    <aside data-thanh-ben aria-label={k.tb_nhan}
      className="glass-sidebar sticky top-16 hidden h-[calc(100dvh-4rem)] shrink-0 flex-col border-r border-line/85 transition-[width] duration-200 lg:flex print:hidden">
      <div className="tb-dau flex items-center justify-between border-b border-line/40 px-3 py-2.5">
        <span className="tb-chu text-[11px] font-semibold uppercase tracking-[0.16em] text-fg-faint">{k.tb_tieu_de}</span>
        <button type="button" onClick={doiThuGon} aria-expanded={!thuGon} data-testid="tb-thu-gon"
          aria-label={thuGon ? k.tb_mo_rong : k.tb_thu_gon} title={thuGon ? k.tb_mo_rong : k.tb_thu_gon}
          className="grid size-9 place-items-center rounded-xl text-fg-muted transition-colors hover:bg-surface-2/80 hover:text-jade">
          {thuGon ? <PanelLeftOpen className="size-4" aria-hidden /> : <PanelLeftClose className="size-4" aria-hidden />}
        </button>
      </div>

      {rong && (
        <nav className="flex-1 space-y-3 overflow-y-auto px-2.5 py-3 [scrollbar-width:thin]" data-testid="tb-menu">
          {vuaXem.length > 0 && !thuGon && (
            <div data-testid="tb-vua-xem">
              <p className="flex items-center gap-1.5 px-2.5 pb-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-fg-faint">
                <History className="size-3" aria-hidden />{ban?.vuaXem ?? c("tb.vua_xem")}
              </p>
              {vuaXem.map((m) => muc(m, "g" + m.ma))}
            </div>
          )}
          {nhom.map((n) => {
            // Nhóm chứa trang đang mở luôn mở; nhóm khác theo lựa chọn gập của người dùng (nhớ trên máy).
            const coTrang = n.muc.some((m) => m.ma === dangMa);
            const mo = thuGon || coTrang || !dong.includes(n.ma);
            return (
              <div key={n.ma} data-nhom={n.ma}>
                {!thuGon && (
                  <button type="button" onClick={() => doiNhom(n.ma)} aria-expanded={mo} disabled={coTrang}
                    className="flex min-h-8 w-full items-center justify-between rounded-lg px-2.5 text-left text-[11px] font-semibold uppercase tracking-[0.14em] text-fg-faint hover:text-fg disabled:cursor-default disabled:hover:text-fg-faint">
                    {n.ten}
                    {!coTrang && <ChevronDown className={cn("size-3.5 transition-transform", mo && "rotate-180")} aria-hidden />}
                  </button>
                )}
                {mo && <div className="space-y-0.5">{n.muc.map((m) => muc(m, m.ma))}</div>}
              </div>
            );
          })}
        </nav>
      )}

      {vi && (
        <div className="border-t border-line/50 p-2.5" data-testid="tb-vi">
          {thuGon ? (
            <Link href="/tai-khoan" title={`${k.vi_ten}: ${k.vi_so_du(vi.so)}`}
              className="mx-auto grid size-10 place-items-center rounded-xl border border-gold/40 bg-gold/10 text-gold">
              <Wallet className="size-4" aria-hidden />
            </Link>
          ) : (
            <div className="rounded-2xl border border-line/70 bg-surface-2/70 p-3">
              <p className="flex items-center justify-between gap-2 text-xs font-semibold text-fg">
                <span className="inline-flex items-center gap-1.5"><Star className="size-3.5 text-gold" aria-hidden />{k.vi_ten}</span>
                <span className="tabular-nums text-gold" data-testid="tb-so-sao">{k.vi_so_du(vi.so)}</span>
              </p>
              {!vi.thu && <p className="mt-1.5 text-[11px] leading-snug text-fg-muted">{k.vi_mien_phi}</p>}
              <div className="mt-2 flex flex-col gap-1">
                {vi.thu && (
                  <Link href="/nap-sao" className="btn-primary-v2 flex min-h-9 items-center justify-center rounded-xl text-xs font-semibold">{k.vi_nap}</Link>
                )}
                <Link href="/tai-khoan" className="flex min-h-9 items-center justify-center rounded-xl text-xs text-fg-muted hover:text-fg">{k.vi_xem}</Link>
              </div>
            </div>
          )}
        </div>
      )}
    </aside>
  );
}

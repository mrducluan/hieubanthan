"use client";
// UI-V2 (Phương án 2 — Lăng Kính Sơn Thủy): Sidebar trái thu gọn được trên Desktop (lg+) lấy cảm hứng tốc độ 1 chạm của
// NovaLive nhưng tiết chế theo ngôn ngữ kính lỏng macOS — chuyển nhanh 10+ bộ môn & xem Ví Sao ngay.
// Dùng Link chuẩn `@/components/khung/Lien` (prefetch={false}, tránh SỰ CỐ-VERCEL); tải số dư Sao lười khi tài khoản bật.
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "@/components/khung/Lien";
import {
  BriefcaseBusiness, CalendarDays, CalendarRange, Compass, Eye, Flame, Hash, HeartHandshake,
  Home, Layers, Orbit, PanelLeftClose, PanelLeftOpen, Scale, Sparkles, Star, Sun, Users, type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useNgonNgu } from "./NgonNgu";
import { banAnh } from "@/lib/duong-en";
import { coTaiKhoan } from "@/lib/supabase/trinh-duyet";

interface MucBen {
  href: string;
  ten: string;
  en: string;
  icon: LucideIcon;
  nhan?: string;
}

const NHOM_BEN: { tieuDe: string; en: string; muc: MucBen[] }[] = [
  {
    tieuDe: "Hằng ngày",
    en: "Daily",
    muc: [
      { href: "/hom-nay", ten: "Hôm nay của bạn", en: "Your Today", icon: Sun, nhan: "Mới" },
      { href: "/xem-ngay-tot", ten: "Xem ngày tốt", en: "Auspicious Days", icon: CalendarDays },
      { href: "/thoi-gian-toi", ten: "Thời gian tới", en: "Upcoming Year", icon: CalendarRange },
      { href: "/gia-dinh", ten: "Nhà Tôi", en: "My Family", icon: Home },
    ],
  },
  {
    tieuDe: "10 Bộ môn Huyền học",
    en: "Metaphysics Systems",
    muc: [
      { href: "/tu-vi", ten: "Tử vi Đẩu số", en: "Zi Wei Dou Shu", icon: Orbit },
      { href: "/bat-tu", ten: "Bát tự Tứ trụ", en: "BaZi Four Pillars", icon: Layers },
      { href: "/than-so", ten: "Thần số học", en: "Numerology", icon: Hash },
      { href: "/phong-thuy", ten: "Phong thuỷ · La kinh", en: "Feng Shui", icon: Compass },
      { href: "/kinh-dich", ten: "Kinh Dịch", en: "I Ching", icon: Flame },
      { href: "/ky-mon", ten: "Kỳ Môn Độn Giáp", en: "Qi Men Dun Jia", icon: Sparkles },
      { href: "/chiem-tinh", ten: "Chiêm tinh", en: "Astrology", icon: Star },
      { href: "/nhan-tuong", ten: "Nhân tướng · Chỉ tay", en: "Face & Palm", icon: Eye },
      { href: "/tarot", ten: "Xem Tarot", en: "Tarot", icon: Sparkles },
    ],
  },
  {
    tieuDe: "Quyết định & Hợp đôi",
    en: "Advisor & Bonds",
    muc: [
      { href: "/co-van", ten: "Hỏi quyết định", en: "Life Advisor", icon: Scale },
      { href: "/co-van-kinh-doanh", ten: "Cố vấn Kinh doanh", en: "Business Advisor", icon: BriefcaseBusiness },
      { href: "/hop-doi", ten: "Hợp đôi & Đội ngũ", en: "Compatibility", icon: HeartHandshake },
      { href: "/chan-dung", ten: "Chân dung tổng hợp", en: "Full Portrait", icon: Users },
    ],
  },
];

const KHOA_THU_GON = "hbt.sidebar.collapsed";

export function ThanhBenTrai() {
  const path = usePathname() ?? "/";
  const { ngonNgu } = useNgonNgu();
  const en = ngonNgu === "en";
  const [thuGon, setThuGon] = useState(false);
  const [soSao, setSoSao] = useState<number | null>(null);

  useEffect(() => {
    try {
      const luu = localStorage.getItem(KHOA_THU_GON);
      if (luu === "1") setThuGon(true);
    } catch { /* bỏ qua */ }
  }, []);

  useEffect(() => {
    document.documentElement.dataset.sb = thuGon ? "gon" : "mo";
  }, [thuGon]);

  // Đọc số dư Sao lười khi tài khoản Supabase bật (tránh kéo thư viện nặng vào gói ban đầu).
  useEffect(() => {
    if (en || !coTaiKhoan()) return;
    let huy = false;
    const t = window.setTimeout(() => {
      void import("@/lib/supabase/trinh-duyet").then(async ({ supabase }) => {
        const sb = await supabase();
        if (!sb || huy) return;
        const { data: u } = await sb.auth.getUser();
        if (!u.user || huy) return;
        const { data } = await sb.rpc("so_du_sao");
        if (!huy && typeof data === "number") setSoSao(data);
      }).catch(() => { /* chưa bật / chưa đăng nhập */ });
    }, 600);
    return () => { huy = true; window.clearTimeout(t); };
  }, [en, path]);

  // Ẩn trên trang quản trị (đã có bố cục riêng)
  if (path === "/quan-tri" || path.startsWith("/quan-tri/")) return null;

  const doiThuGon = () => {
    const moi = !thuGon;
    setThuGon(moi);
    try { localStorage.setItem(KHOA_THU_GON, moi ? "1" : "0"); } catch { /* bỏ qua */ }
  };

  return (
    <aside
      data-thanh-ben
      aria-label={en ? "Quick module navigation" : "Thanh chuyển nhanh bộ môn"}
      className={cn(
        "glass-sidebar sticky top-16 hidden h-[calc(100dvh-4rem)] shrink-0 flex-col border-r border-line/85 shadow-[4px_0_24px_-16px_rgb(15_23_42/0.14)] transition-[width] duration-200 lg:flex print:hidden",
        thuGon ? "w-[4.5rem]" : "w-[15.25rem]",
      )}
    >
      {/* Nút thu gọn / mở rộng */}
      <div className={cn("flex items-center border-b border-line/40 px-3 py-2.5", thuGon ? "justify-center" : "justify-between")}>
        {!thuGon && (
          <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-fg-faint">
            {en ? "Explore" : "Không gian"}
          </span>
        )}
        <button
          type="button"
          onClick={doiThuGon}
          aria-label={thuGon ? (en ? "Expand sidebar" : "Mở rộng thanh bên") : (en ? "Collapse sidebar" : "Thu gọn thanh bên")}
          title={thuGon ? (en ? "Expand" : "Mở rộng") : (en ? "Collapse" : "Thu gọn")}
          className="grid size-8 place-items-center rounded-xl text-fg-muted transition-colors hover:bg-surface-2/80 hover:text-jade"
        >
          {thuGon ? <PanelLeftOpen className="size-4" aria-hidden /> : <PanelLeftClose className="size-4" aria-hidden />}
        </button>
      </div>

      {/* Danh sách nhóm bộ môn */}
      <nav className="flex-1 space-y-4 overflow-y-auto px-2.5 py-3 [scrollbar-width:thin]">
        {NHOM_BEN.map((nhom) => {
          const ds = nhom.muc
            .map((m) => ({ ...m, url: en ? banAnh(m.href) : m.href }))
            .filter((m): m is MucBen & { url: string } => Boolean(m.url));
          if (!ds.length) return null;
          return (
            <div key={nhom.tieuDe} className="space-y-0.5">
              {!thuGon && (
                <p className="px-2.5 pb-1 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-fg-faint">
                  {en ? nhom.en : nhom.tieuDe}
                </p>
              )}
              {ds.map((m) => {
                const on = path === m.url || path.startsWith(m.url + "/");
                const Icon = m.icon;
                return (
                  <Link
                    key={m.url}
                    href={m.url}
                    title={thuGon ? (en ? m.en : m.ten) : undefined}
                    aria-current={on ? "page" : undefined}
                    className={cn(
                      "group flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-[0.83rem] font-medium transition-all duration-150",
                      thuGon && "justify-center px-0",
                      on
                        ? "bg-jade/15 text-jade shadow-[inset_0_0_0_1px_rgb(var(--jade)/0.32)]"
                        : "text-fg-muted hover:bg-surface-2/75 hover:text-fg",
                    )}
                  >
                    <Icon className={cn("size-[1.05rem] shrink-0 transition-transform group-hover:scale-105", on ? "text-jade" : "text-fg-faint group-hover:text-jade")} aria-hidden />
                    {!thuGon && <span className="min-w-0 flex-1 truncate">{en ? m.en : m.ten}</span>}
                    {!thuGon && m.nhan && !en && (
                      <span className="rounded-full border border-[rgb(var(--tot)/0.6)] bg-[rgb(var(--tot)/0.1)] px-1.5 py-0.5 text-[10px] font-semibold text-[rgb(var(--tot-chu))]">{m.nhan}</span>
                    )}
                  </Link>
                );
              })}
            </div>
          );
        })}
      </nav>

      {/* Khối Ví Sao ghim đáy — luôn thấy số Sao / lối mở khoá */}
      {!en && (
        <div className="border-t border-line/50 p-2.5">
          {thuGon ? (
            <Link
              href="/nap-sao"
              title={soSao !== null ? `Ví Sao: ${soSao} Sao` : "Ví Sao & Nạp Sao"}
              className="mx-auto grid size-10 place-items-center rounded-xl border border-gold/40 bg-gold/12 text-gold transition-all hover:scale-105 hover:bg-gold/20"
            >
              <Star className="size-4 fill-gold/30" aria-hidden />
            </Link>
          ) : (
            <div className="rounded-2xl border border-line/70 bg-surface-2/75 p-3 shadow-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-fg">
                  <Star className="size-3.5 fill-gold/30 text-amber-500" aria-hidden />
                  Ví Sao
                </span>
                <span className="nhan-sao rounded-full px-2 py-0.5 text-[10px] font-semibold tabular-nums" data-testid="sidebar-so-sao">
                  {soSao !== null ? `${soSao} ★` : "Mở khoá"}
                </span>
              </div>
              <p className="mt-1.5 text-[11px] leading-snug text-fg-muted">
                Trả 1 lần, mở vĩnh viễn báo cáo cho đúng lá số của bạn.
              </p>
              <Link
                href="/nap-sao"
                className="btn-primary-v2 mt-2.5 flex h-8 w-full items-center justify-center rounded-xl text-xs font-semibold transition-all hover:brightness-105"
              >
                {soSao !== null ? "Nạp thêm Sao" : "Xem gói Sao"}
              </Link>
            </div>
          )}
        </div>
      )}
    </aside>
  );
}

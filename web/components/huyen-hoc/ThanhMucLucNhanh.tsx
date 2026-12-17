"use client";
// Thanh điều hướng mục lục dính dùng chung cho /tu-vi và /bat-tu — giúp người xem thấy toàn bộ cấu trúc trang
// và nhảy 1 chạm giữa Gương soi, Luận giải, Bản đồ, Lá số chi tiết, Công cụ chuyên sâu và Hỏi đáp.
// TB-2: mục đang đọc tính theo vị trí cuộn (`lib/muc-dang-doc.ts`) — khối nào cũng thuộc về một mục; mục có `con`
// (nhóm công cụ) mở bảng chọn để tới thẳng từng công cụ.
import { useEffect, useRef, useState } from "react";
import type { LucideIcon } from "lucide-react";
import { ChevronDown } from "lucide-react";
import { mucDangDoc } from "@/lib/muc-dang-doc";
import { caoDinhTren } from "@/lib/thanh-mang";
import { ghi } from "@/lib/do-luong";
import { cn } from "@/lib/utils";

export interface MucNhanh {
  id: string;
  nhan: string;
  Icon?: LucideIcon;
  noiBat?: boolean;
  /** Mục là một NHÓM (vd bốn công cụ): bấm mở bảng chọn; chọn một dòng → đặt `#id` + phát `hashchange` để khối tự mở. */
  con?: { id: string; nhan: string; Icon?: LucideIcon }[];
  /** Chữ của dòng đầu bảng chọn (tới đầu nhóm). */
  nhanTatCa?: string;
}

export function ThanhMucLucNhanh({
  moDun,
  muc,
  ariaLabel,
}: {
  moDun: "tuvi" | "battu" | "chiem_tinh";
  muc: MucNhanh[];
  ariaLabel: string;
}) {
  const [dang, setDang] = useState<string>(muc[0]?.id ?? "");
  const khoaMuc = muc.map((m) => m.id).join(",");
  // UX-GS2: thanh DÍNH trên mọi cỡ màn hình. Khung giữ chỗ (`moc`) nằm trong dòng chảy; khi nó trượt lên khỏi mép dưới
  // thanh đầu trang thì thanh chuyển sang `fixed` (không phụ thuộc phần tử cha — /bat-tu đặt thanh trong một section ngắn).
  const moc = useRef<HTMLDivElement>(null);
  const khung = useRef<HTMLElement>(null);
  const [dinh, setDinh] = useState(false);
  const [conPhai, setConPhai] = useState(false);

  // Vị trí dính do CSS quyết (4rem thanh đầu + --tm-h của thanh mảng — tự đổi khi thanh mảng ẩn / hiện); JS chỉ xét
  // khung giữ chỗ đã trượt qua mép ấy chưa.
  useEffect(() => {
    let raf = 0;
    const xet = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const m = moc.current;
        if (m) setDinh(m.getBoundingClientRect().top < caoDinhTren());
      });
    };
    xet();
    window.addEventListener("resize", xet);
    window.addEventListener("scroll", xet, { passive: true });
    return () => {
      window.removeEventListener("resize", xet);
      window.removeEventListener("scroll", xet);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  // Mục đang đọc = mục cuối cùng có mép trên đã qua vạch đọc (ngay dưới các thanh dính). Tính lại khi cuộn / đổi cỡ.
  useEffect(() => {
    const ids = khoaMuc.split(",").filter(Boolean);
    if (!ids.length) return;
    let raf = 0;
    const xet = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const vach = caoDinhTren() + 48 + 96;
        const id = mucDangDoc(ids.map((i) => {
          const el = document.getElementById(i);
          return { id: i, top: el && el.getClientRects().length ? el.getBoundingClientRect().top : null };
        }), vach);
        if (id) setDang(id);
      });
    };
    xet();
    const dinhKy = window.setInterval(xet, 1500); // khối tải chậm (bài luận, lưu nguyệt) làm trang dài ra mà không có sự kiện cuộn
    window.addEventListener("scroll", xet, { passive: true });
    window.addEventListener("resize", xet);
    return () => {
      window.clearInterval(dinhKy);
      window.removeEventListener("scroll", xet);
      window.removeEventListener("resize", xet);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [khoaMuc]);

  // Mục đang đọc luôn nằm trong tầm mắt của dải cuộn ngang (chỉ cuộn dải, không cuộn trang).
  useEffect(() => {
    const k = khung.current;
    const el = k?.querySelector<HTMLElement>('[aria-current="location"]');
    if (!k || !el) return;
    const giam = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const dich = el.offsetLeft - (k.clientWidth - el.offsetWidth) / 2;
    k.scrollTo({ left: Math.max(0, dich), behavior: giam ? "auto" : "smooth" });
  }, [dang, dinh]);
  useEffect(() => {
    const k = khung.current;
    if (!k) return;
    const xet = () => setConPhai(k.scrollLeft + k.clientWidth < k.scrollWidth - 8);
    xet();
    k.addEventListener("scroll", xet, { passive: true });
    window.addEventListener("resize", xet);
    return () => { k.removeEventListener("scroll", xet); window.removeEventListener("resize", xet); };
  }, [khoaMuc, dinh]);

  // Bảng chọn của mục nhóm: vẽ NGOÀI dải cuộn ngang (dải cuộn cắt mọi thứ tràn ra), đặt theo vị trí nút vừa bấm.
  const boc = useRef<HTMLDivElement>(null);
  const [bang, setBang] = useState<{ id: string; trai: number } | null>(null);
  useEffect(() => {
    if (!bang) return;
    const dong = (e: Event) => { if (!boc.current?.contains(e.target as Node)) setBang(null); };
    const phim = (e: KeyboardEvent) => { if (e.key === "Escape") setBang(null); };
    const k = khung.current;
    // Người dùng vuốt dải mục đi xa thì đóng bảng (bảng đặt theo vị trí nút lúc mở); xê dịch vài điểm ảnh thì không.
    const goc = k?.scrollLeft ?? 0;
    const cuon = () => { if (k && Math.abs(k.scrollLeft - goc) > 24) setBang(null); };
    document.addEventListener("pointerdown", dong);
    document.addEventListener("keydown", phim);
    k?.addEventListener("scroll", cuon, { passive: true });
    return () => {
      document.removeEventListener("pointerdown", dong);
      document.removeEventListener("keydown", phim);
      k?.removeEventListener("scroll", cuon);
    };
  }, [bang]);
  const moBang = (id: string, nut: HTMLElement) => {
    if (bang?.id === id) { setBang(null); return; }
    // Dải mục có thể đang tự trượt (đưa mục đang đọc vào giữa) → dừng tại chỗ rồi mới đo vị trí nút.
    const k = khung.current;
    if (k) k.scrollTo({ left: k.scrollLeft, behavior: "auto" });
    const b = boc.current?.getBoundingClientRect();
    const r = nut.getBoundingClientRect();
    const rong = 256;
    const trai = b ? Math.max(0, Math.min(r.left - b.left, b.width - rong)) : 0;
    setBang({ id, trai });
    ghi("chart_interacted", { mo_dun: moDun, kind: `muc_luc_${id.replace(/-/g, "_")}_bang` });
  };

  const cuonToi = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    const giam = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({
      top: Math.max(0, window.scrollY + el.getBoundingClientRect().top - caoDinhTren() - 60),
      behavior: giam ? "auto" : "smooth",
    });
  };
  // Chọn một công cụ trong bảng: đặt hash + phát `hashchange` (khối công cụ nghe và tự mở), rồi cuộn tới đúng dòng ấy.
  const nhayCon = (cha: string, id: string) => {
    setBang(null);
    setDang(cha);
    ghi("chart_interacted", { mo_dun: moDun, kind: `muc_luc_${id.replace(/-/g, "_")}` });
    history.replaceState(null, "", `#${id}`);
    window.dispatchEvent(new HashChangeEvent("hashchange"));
    window.setTimeout(() => cuonToi(id), 120);
  };

  const nhay = (id: string) => {
    setBang(null);
    setDang(id);
    ghi("chart_interacted", { mo_dun: moDun, kind: `muc_luc_${id.replace(/-/g, "_")}` });
    const el = document.getElementById(id);
    if (!el) return;
    const dau = caoDinhTren();
    const giam = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({
      top: Math.max(0, window.scrollY + el.getBoundingClientRect().top - dau - 60),
      behavior: giam ? "auto" : "smooth",
    });
  };

  if (!muc.length) return null;
  return (
    <div ref={moc} className="h-12 print:hidden" data-testid={`muc-luc-nhanh-${moDun}-moc`}>
    <div data-muc-luc-dinh={dinh ? "1" : "0"}
      className={cn("muc-luc-nhanh", dinh
        ? "fixed inset-x-0 top-[calc(4rem+var(--tm-h,0px))] z-30 border-b border-line/60 bg-bg/95 shadow-sm backdrop-blur-lg"
        : "relative")}>
    <div ref={boc} className={cn("relative", dinh && "mx-auto max-w-5xl px-3 sm:px-6")}>
    <nav ref={khung} aria-label={ariaLabel} data-testid={`muc-luc-nhanh-${moDun}`}
      className={cn("w-full max-w-full overflow-x-auto overscroll-x-contain scroll-smooth py-1.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden motion-reduce:scroll-auto",
        !dinh && "rounded-full border border-line/70 bg-surface/90 px-2 shadow-sm backdrop-blur-md")}>
      <ol className="flex min-w-max snap-x items-center gap-1.5 pr-6">
        {muc.map((m) => {
          const Icon = m.Icon;
          const active = dang === m.id;
          const lop = cn(
            "inline-flex min-h-9 items-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 py-1 text-[0.8125rem] font-medium transition-colors",
            active
              ? "border-gold/60 bg-gold/15 text-gold"
              : m.noiBat
                ? "border-gold/30 bg-gold/[0.06] text-fg hover:border-gold/55"
                : "border-transparent text-fg-muted hover:bg-surface-2/70 hover:text-fg",
          );
          if (m.con?.length) {
            const mo = bang?.id === m.id;
            return (
              <li key={m.id} className="snap-start">
                <button type="button" aria-haspopup="menu" aria-expanded={mo} aria-current={active ? "location" : undefined}
                  data-testid={`muc-luc-nhom-${m.id}`} onClick={(e) => moBang(m.id, e.currentTarget)} className={lop}>
                  {Icon && <Icon className="size-3.5 shrink-0" aria-hidden />}
                  <span>{m.nhan}</span>
                  <span className="tabular-nums text-fg-faint">{m.con.length}</span>
                  <ChevronDown className={cn("size-3.5 shrink-0 transition-transform motion-reduce:transition-none", mo && "rotate-180")} aria-hidden />
                </button>
              </li>
            );
          }
          return (
            <li key={m.id} className="snap-start">
              <a
                href={`#${m.id}`}
                aria-current={active ? "location" : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  nhay(m.id);
                }}
                className={lop}>
                {Icon && <Icon className="size-3.5 shrink-0" aria-hidden />}
                <span>{m.nhan}</span>
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
    {/* Mép phải mờ dần: báo còn mục để vuốt ngang. */}
    {(() => {
      const nhom = bang ? muc.find((x) => x.id === bang.id) : undefined;
      if (!bang || !nhom?.con) return null;
      const dong = "flex min-h-11 w-full items-center gap-2.5 rounded-lg px-3 text-left text-sm text-fg transition-colors hover:bg-gold/10";
      return (
        <div role="menu" aria-label={nhom.nhan} data-testid="muc-luc-bang" style={{ left: bang.trai }}
          className={cn("absolute top-full z-40 mt-1 w-64 rounded-xl border border-line/70 bg-surface p-1.5 shadow-card")}>
          {nhom.con.map((c) => {
            const I = c.Icon;
            return (
              <button key={c.id} type="button" role="menuitem" data-testid={`muc-luc-con-${c.id}`} onClick={() => nhayCon(nhom.id, c.id)} className={dong}>
                {I && <I className="size-4 shrink-0 text-gold" aria-hidden />}
                <span>{c.nhan}</span>
              </button>
            );
          })}
          {nhom.nhanTatCa && (
            <button type="button" role="menuitem" data-testid="muc-luc-con-tat-ca" onClick={() => nhay(nhom.id)}
              className={cn(dong, "mt-1 border-t border-line/50 text-fg-muted")}>{nhom.nhanTatCa}</button>
          )}
        </div>
      );
    })()}
    {conPhai && <span aria-hidden className={cn("pointer-events-none absolute inset-y-0 w-10 bg-gradient-to-l to-transparent", dinh ? "right-3 from-bg sm:right-6" : "right-0 rounded-r-full from-surface")} />}
    </div>
    </div>
    </div>
  );
}

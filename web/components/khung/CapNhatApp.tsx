"use client";
// PUSH-2 — giữ app đã cài (và tab để mở lâu) luôn chạy BẢN MỚI NHẤT.
// Vì sao cần: app trên điện thoại / máy tính mở lại từ bộ nhớ (iOS, Android, Chrome app trên máy tính đều "tiếp tục"
// trang cũ, không tải lại) — trang dựng bằng mã cũ, bấm link nội bộ vẫn chạy mã cũ → người dùng thấy giao diện cũ hàng tuần.
// Cách làm: so mã bản build của trang (`NEXT_PUBLIC_BAN_BUILD`, gắn lúc build) với `/api/phien-ban` khi trang hiện lại,
// khi khôi phục từ bfcache và 30 phút một lần. Khác nhau →
//   - app đã cài vừa mở lại sau ≥ 10 phút ở nền, người dùng không đang gõ → tải lại ngay (như app thật cập nhật);
//   - còn lại → dải nhỏ "Đã có bản mới · Cập nhật", và lần bấm link nội bộ tiếp theo đi bằng tải trang thật.
// Kèm: nhờ service worker tự kiểm bản mới (registration.update) và xoá chấm số trên biểu tượng app khi người dùng mở app.
import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { RefreshCw, X } from "lucide-react";
import { dangChayApp } from "@/lib/che-do-app";
import { ghi } from "@/lib/do-luong";
import { laBanMoi, NEN_LAU, nenTuTaiLai } from "@/lib/cap-nhat-app";

const BAN = process.env.NEXT_PUBLIC_BAN_BUILD ?? "dev";
const NHIP_KIEM = 30 * 60_000;      // kiểm định kỳ khi trang đang mở
const GIAN_CACH = 60_000;           // không kiểm dồn dập (focus + visibilitychange cùng lúc)

const dangGo = () => {
  const a = typeof document !== "undefined" ? document.activeElement : null;
  return Boolean(a && (a.tagName === "INPUT" || a.tagName === "TEXTAREA" || a.tagName === "SELECT" || (a as HTMLElement).isContentEditable));
};

export function CapNhatApp() {
  const [banMoi, setBanMoi] = useState(false);
  const [an, setAn] = useState(false);
  const lanKiem = useRef(0);
  const anTu = useRef<number | null>(null);
  const pathname = usePathname();
  const duongDau = useRef(pathname);

  const kiem = useCallback(async (nenMs = 0) => {
    if (BAN === "dev" || Date.now() - lanKiem.current < GIAN_CACH) return;
    lanKiem.current = Date.now();
    void navigator.serviceWorker?.getRegistration("/").then((r) => r?.update()).catch(() => null);
    try {
      const r = await fetch("/api/phien-ban", { cache: "no-store" });
      if (!r.ok) return;
      const { ban } = (await r.json()) as { ban?: string };
      if (!laBanMoi(BAN, ban)) return;
      if (nenTuTaiLai({ banMoi: true, app: dangChayApp(), nenMs, dangGo: dangGo() })) {
        ghi("chart_interacted", { kind: "app_cap_nhat", cach: "tu_dong" });
        window.location.reload();
        return;
      }
      setBanMoi(true);
    } catch { /* mất mạng: lần sau kiểm lại */ }
  }, []);

  useEffect(() => {
    const xoaCham = () => {
      const n = navigator as Navigator & { clearAppBadge?: () => Promise<void> };
      if (!/Headless/.test(navigator.userAgent)) void n.clearAppBadge?.().catch(() => null);   // headless (test) sập khi gọi
      navigator.serviceWorker?.controller?.postMessage({ loai: "xoa_cham" });
    };
    if (document.visibilityState === "visible") xoaCham();
    const doiHien = () => {
      if (document.visibilityState === "hidden") { anTu.current = Date.now(); return; }
      const nen = anTu.current ? Date.now() - anTu.current : 0;
      anTu.current = null;
      xoaCham();
      void kiem(nen);
    };
    const khoiPhuc = (e: PageTransitionEvent) => { if (e.persisted) { lanKiem.current = 0; void kiem(NEN_LAU); } };
    document.addEventListener("visibilitychange", doiHien);
    window.addEventListener("pageshow", khoiPhuc);
    const t = window.setInterval(() => { if (document.visibilityState === "visible") void kiem(); }, NHIP_KIEM);
    return () => { document.removeEventListener("visibilitychange", doiHien); window.removeEventListener("pageshow", khoiPhuc); window.clearInterval(t); };
  }, [kiem]);

  // Đã biết có bản mới mà người dùng bấm sang trang khác (điều hướng phía trình duyệt bằng mã cũ) → tải trang thật.
  useEffect(() => {
    if (pathname === duongDau.current) return;
    duongDau.current = pathname;
    if (banMoi) { ghi("chart_interacted", { kind: "app_cap_nhat", cach: "chuyen_trang" }); window.location.reload(); }
  }, [pathname, banMoi]);

  if (!banMoi || an) return null;
  return (
    <div role="status" data-testid="co-ban-moi"
      className="fixed inset-x-3 bottom-[calc(env(safe-area-inset-bottom)+5.5rem)] z-[70] mx-auto flex max-w-md items-center gap-2 rounded-2xl border border-gold/50 bg-bg/95 px-4 py-2.5 text-sm shadow-lg backdrop-blur md:bottom-6">
      <span className="flex-1">Đã có bản mới của Hiểu Bản Thân.</span>
      <button type="button" onClick={() => { ghi("chart_interacted", { kind: "app_cap_nhat", cach: "bam" }); window.location.reload(); }}
        className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-gold px-3 font-medium text-bg">
        <RefreshCw className="size-4" aria-hidden /> Cập nhật</button>
      <button type="button" aria-label="Để sau" onClick={() => setAn(true)} className="grid size-9 place-items-center text-fg-faint hover:text-fg">
        <X className="size-4" aria-hidden /></button>
    </div>
  );
}

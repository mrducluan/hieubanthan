"use client";
// PUSH-2 — thông báo tới khi trang của site ĐANG MỞ: sw.js báo về (`push_toi`) → hiện thẻ trượt trong trang (ảnh banner,
// chữ, nút Xem) + một tiếng chuông nhỏ hai nốt tự tổng hợp (WebAudio — không tệp âm thanh, không tải ngoài).
// Web Push không cho chọn tiếng riêng cho thông báo hệ thống; tiếng chuông này chỉ phát khi trang đang mở, người dùng đã
// từng chạm vào trang (trình duyệt chỉ cho phát tiếng sau một cú chạm) và chưa tắt tiếng (`hbt.am_thong_bao.tat`).
// Thẻ chỉ dùng chữ sw.js đã kiểm (cắt độ dài) và gắn bằng React (không chèn HTML); đường dẫn luôn trong site.
import { useEffect, useRef, useState } from "react";
import { BellRing, Volume2, VolumeX, X } from "lucide-react";
import Link from "@/components/khung/Lien";
import { ghi } from "@/lib/do-luong";

const KHOA_TAT = "hbt.am_thong_bao.tat";
interface Toi { title: string; body: string; url: string; image: string | null }

const trongSite = (u: unknown) => (typeof u === "string" && u.startsWith("/") && !u.startsWith("//") ? u : "/hom-nay");
const anhHopLe = (u: unknown) => (typeof u === "string" && /^\/og\/thong-bao\?[a-z0-9=&_-]{1,80}$/.test(u) ? u : null);

export function amDaTat(): boolean {
  try { return window.localStorage.getItem(KHOA_TAT) === "1"; } catch { return false; }
}

/** Chuông hai nốt (Mi – Si, ~0,6 giây) tổng hợp tại máy. Không phát được (chưa chạm trang, trình duyệt chặn) → im lặng. */
export function phatChuong(ctx: AudioContext): void {
  const bay = ctx.currentTime + 0.02;
  [[659.25, 0], [987.77, 0.16]].forEach(([tan, tre]) => {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = "sine"; o.frequency.value = tan!;
    g.gain.setValueAtTime(0.0001, bay + tre!);
    g.gain.exponentialRampToValueAtTime(0.18, bay + tre! + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, bay + tre! + 0.55);
    o.connect(g).connect(ctx.destination);
    o.start(bay + tre!); o.stop(bay + tre! + 0.6);
  });
}

export function ThongBaoTrongApp() {
  const [toi, setToi] = useState<Toi | null>(null);
  const [tat, setTat] = useState(false);
  const ctx = useRef<AudioContext | null>(null);

  useEffect(() => {
    setTat(amDaTat());
    // Mở khoá âm thanh ở cú chạm đầu tiên (iOS / Chrome chỉ cho AudioContext chạy sau thao tác của người dùng).
    const moKhoa = () => {
      const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC || ctx.current) return;
      try { ctx.current = new AC(); void ctx.current.resume().catch(() => null); } catch { /* không hỗ trợ */ }
    };
    window.addEventListener("pointerdown", moKhoa, { once: true, passive: true });
    window.addEventListener("keydown", moKhoa, { once: true });
    const nghe = (e: MessageEvent) => {
      const d = e.data as Partial<Toi> & { loai?: string } | null;
      if (!d || d.loai !== "push_toi") return;
      setToi({ title: String(d.title ?? "Hiểu Bản Thân").slice(0, 120), body: String(d.body ?? "").slice(0, 240),
        url: trongSite(d.url), image: anhHopLe(d.image) });
      ghi("chart_interacted", { kind: "push_trong_app" });
      if (!amDaTat() && ctx.current && ctx.current.state === "running") phatChuong(ctx.current);
    };
    navigator.serviceWorker?.addEventListener("message", nghe);
    navigator.serviceWorker?.startMessages?.();   // addEventListener không tự mở hàng đợi tin của service worker
    return () => {
      navigator.serviceWorker?.removeEventListener("message", nghe);
      window.removeEventListener("pointerdown", moKhoa);
      window.removeEventListener("keydown", moKhoa);
    };
  }, []);

  if (!toi) return null;
  const doiAm = () => {
    const moi = !tat;
    setTat(moi);
    try { if (moi) window.localStorage.setItem(KHOA_TAT, "1"); else window.localStorage.removeItem(KHOA_TAT); } catch { /* riêng tư */ }
  };
  return (
    <div role="status" aria-live="polite" data-testid="thong-bao-trong-app"
      className="fixed inset-x-3 top-[calc(env(safe-area-inset-top)+4.5rem)] z-[75] mx-auto max-w-md overflow-hidden rounded-2xl border border-gold/40 bg-bg/95 text-sm shadow-xl backdrop-blur motion-safe:animate-in motion-safe:slide-in-from-top-4">
      {toi.image && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={toi.image} alt="" width={1024} height={512} className="aspect-[2/1] w-full object-cover" />
      )}
      <div className="flex items-start gap-2 p-3">
        <BellRing className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden />
        <div className="min-w-0 flex-1">
          <p className="font-medium">{toi.title}</p>
          {toi.body && <p className="mt-0.5 whitespace-pre-line text-fg-muted">{toi.body}</p>}
          <div className="mt-2 flex items-center gap-3">
            <Link href={toi.url} onClick={() => setToi(null)} className="rounded-full bg-gold px-3 py-1 font-medium text-bg">Xem ngay</Link>
            <button type="button" onClick={doiAm} className="inline-flex items-center gap-1 text-xs text-fg-faint hover:text-fg"
              aria-pressed={tat}>{tat ? <VolumeX className="size-3.5" aria-hidden /> : <Volume2 className="size-3.5" aria-hidden />}
              {tat ? "Đang tắt tiếng" : "Tắt tiếng chuông"}</button>
          </div>
        </div>
        <button type="button" aria-label="Đóng" onClick={() => setToi(null)} className="grid size-8 place-items-center text-fg-faint hover:text-fg">
          <X className="size-4" aria-hidden /></button>
      </div>
    </div>
  );
}

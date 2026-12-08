"use client";
// UI-V2 (Phương án 2 — Lăng Kính Sơn Thủy): quản lý giao diện Sáng (macOS Liquid Glass) / Tối (NovaLive Carbon Slate).
// Mặc định theo cài đặt máy người dùng (`system` → prefers-color-scheme), bấm 1 chạm trên Header để đảo Sáng ↔ Tối ngay
// lập tức; lưu trong localStorage (`hbt.theme`) nên không chạm cookie và giữ trọn Edge Cache công khai (Q-I3).
import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";

export type CheDoChuDe = "system" | "light" | "dark";
export type ChuDeThuc = "light" | "dark";

export const KHOA_CHU_DE = "hbt.theme";

/** Script khởi động siêu nhỏ chạy trong <head> với CSP nonce: gán data-theme trước lượt vẽ đầu → 0ms chớp sai màu. */
export const MA_KHOI_DONG_CHU_DE =
  `(()=>{try{var m=localStorage.getItem("${KHOA_CHU_DE}")||"system";var d=m==="dark"||(m!=="light"&&matchMedia("(prefers-color-scheme:dark)").matches);var r=document.documentElement;r.dataset.theme=d?"dark":"light";r.dataset.themeMode=m;r.style.colorScheme=d?"dark":"light";}catch(e){}})();`;

export function docChuDeThuc(): ChuDeThuc {
  if (typeof document === "undefined") return "dark";
  const dt = document.documentElement.dataset.theme;
  if (dt === "light" || dt === "dark") return dt;
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function apDungChuDe(cheDo: CheDoChuDe): ChuDeThuc {
  const toi = cheDo === "dark" || (cheDo === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  const thuc: ChuDeThuc = toi ? "dark" : "light";
  const r = document.documentElement;
  r.dataset.theme = thuc;
  r.dataset.themeMode = cheDo;
  r.style.colorScheme = thuc;
  try {
    if (cheDo === "system") localStorage.removeItem(KHOA_CHU_DE);
    else localStorage.setItem(KHOA_CHU_DE, cheDo);
  } catch { /* bỏ qua khi trình duyệt chặn storage */ }
  window.dispatchEvent(new CustomEvent("hbt:theme-change", { detail: { mode: cheDo, resolved: thuc } }));
  return thuc;
}

export function NutDoiChuDe({ className, en = false }: { className?: string; en?: boolean }) {
  const [thuc, setThuc] = useState<ChuDeThuc>("dark");
  const [daGan, setDaGan] = useState(false);

  useEffect(() => {
    setThuc(docChuDeThuc());
    setDaGan(true);
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const theoMay = () => {
      const m = document.documentElement.dataset.themeMode;
      if (!m || m === "system") setThuc(apDungChuDe("system"));
    };
    const dongBo = (e: Event) => {
      const d = (e as CustomEvent<{ resolved?: ChuDeThuc }>).detail;
      if (d?.resolved) setThuc(d.resolved);
    };
    mq.addEventListener("change", theoMay);
    window.addEventListener("hbt:theme-change", dongBo);
    return () => {
      mq.removeEventListener("change", theoMay);
      window.removeEventListener("hbt:theme-change", dongBo);
    };
  }, []);

  const chuyen = () => {
    const tiep: ChuDeThuc = thuc === "dark" ? "light" : "dark";
    setThuc(apDungChuDe(tiep));
  };

  const nhan = en
    ? (thuc === "dark" ? "Switch to Light mode" : "Switch to Dark mode")
    : (thuc === "dark" ? "Chuyển sang nền Sáng (macOS)" : "Chuyển sang nền Tối");

  return (
    <button
      type="button"
      onClick={chuyen}
      aria-label={nhan}
      title={nhan}
      data-testid="nut-doi-chu-de"
      className={cn(
        "inline-flex size-10 items-center justify-center rounded-full border border-line/80 bg-surface-2/70 text-fg-muted",
        "transition-all duration-200 hover:border-jade/60 hover:bg-surface hover:text-jade active:scale-95",
        className,
      )}
    >
      {daGan && thuc === "light"
        ? <Moon className="size-[1.05rem]" aria-hidden />
        : <Sun className="size-[1.05rem]" aria-hidden />}
    </button>
  );
}

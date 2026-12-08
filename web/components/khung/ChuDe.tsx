"use client";
// UI-V2 (Phương án 2 — Lăng Kính Sơn Thủy): quản lý giao diện Sáng (macOS Liquid Glass) / Tối (NovaLive Carbon Slate).
// Mặc định theo cài đặt máy người dùng (`system` → prefers-color-scheme), bấm 1 chạm trên Header để đảo Sáng ↔ Tối ngay
// lập tức; lưu trong localStorage (`hbt.theme`) nên không chạm cookie và giữ trọn Edge Cache công khai (Q-I3).
import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";
import { CHU_KHUNG } from "@/lib/khung-en";

export type CheDoChuDe = "system" | "light" | "dark";
export type ChuDeThuc = "light" | "dark";

export const KHOA_CHU_DE = "hbt.theme";
/** Thanh bên trái thu gọn (máy tính) — đọc trong script khởi động để bề rộng đúng ngay lượt vẽ đầu, không nháy. */
export const KHOA_THU_GON = "hbt.sidebar.collapsed";
/** Màu thanh trình duyệt (meta theme-color) theo chủ đề ĐANG HIỆN — kể cả khi người dùng bấm nút, không chỉ theo máy. */
export const MAU_THANH = { light: "#ebf0f7", dark: "#080b12" } as const;

/** Script khởi động siêu nhỏ chạy trong <head> với CSP nonce: gán data-theme + data-sb trước lượt vẽ đầu → không chớp. */
export const MA_KHOI_DONG_CHU_DE =
  `(()=>{try{var m=localStorage.getItem("${KHOA_CHU_DE}")||"system";var d=m==="dark"||(m!=="light"&&matchMedia("(prefers-color-scheme:dark)").matches);var r=document.documentElement;r.dataset.theme=d?"dark":"light";r.dataset.themeMode=m;r.style.colorScheme=d?"dark":"light";r.dataset.sb=localStorage.getItem("${KHOA_THU_GON}")==="1"?"gon":"mo";}catch(e){}})();`;

/** Đặt mọi thẻ theme-color về màu của chủ đề đang hiện (Next sinh hai thẻ theo media; bỏ media để thẻ nào cũng đúng). */
export function datMauThanh(thuc: "light" | "dark"): void {
  document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]').forEach((m) => {
    m.content = MAU_THANH[thuc];
    m.removeAttribute("media");
  });
}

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
  datMauThanh(thuc);
  window.dispatchEvent(new CustomEvent("hbt:theme-change", { detail: { mode: cheDo, resolved: thuc } }));
  return thuc;
}

export function NutDoiChuDe({ className, en = false }: { className?: string; en?: boolean }) {
  const [thuc, setThuc] = useState<ChuDeThuc>("dark");
  const [daGan, setDaGan] = useState(false);

  useEffect(() => {
    const dau = docChuDeThuc();
    setThuc(dau);
    setDaGan(true);
    if (document.documentElement.dataset.themeMode && document.documentElement.dataset.themeMode !== "system") datMauThanh(dau);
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

  const k = CHU_KHUNG[en ? "en" : "vi"];
  const nhan = thuc === "dark" ? k.sang_nen_sang : k.sang_nen_toi;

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

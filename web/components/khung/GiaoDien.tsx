"use client";
// Chuyển chế độ giao diện 3 trạng thái: Tối ("Đêm sao phương Đông") · Sáng ("Giấy cổ ấm / Warm Parchment") · Theo máy.
// Đồng bộ toàn bộ VI ↔ EN qua localStorage["hbt.theme.v1"], sự kiện storage (giữa các tab), sự kiện nội bộ hbt:theme
// (giữa đầu trang / menu di động / chân trang), và matchMedia("(prefers-color-scheme: light)") khi chọn "system".
import { useEffect, useState } from "react";
import { Monitor, Moon, Sun } from "lucide-react";
import { useNgonNgu } from "@/components/khung/NgonNgu";
import { KHOA_GIAO_DIEN, type CheDoGiaoDien, type GiaoDienThuc } from "@/lib/giao-dien";
import { cn } from "@/lib/utils";

const THU_TU: readonly CheDoGiaoDien[] = ["dark", "light", "system"];
const SU_KIEN = "hbt:theme";

function docCheDo(): CheDoGiaoDien {
  try {
    const v = localStorage.getItem(KHOA_GIAO_DIEN);
    if (v === "light" || v === "dark" || v === "system") return v;
  } catch { /* bỏ qua */ }
  return "dark";
}

function giaiQuyet(cheDo: CheDoGiaoDien): GiaoDienThuc {
  if (cheDo === "light" || cheDo === "dark") return cheDo;
  if (typeof window !== "undefined" && window.matchMedia?.("(prefers-color-scheme: light)").matches) return "light";
  return "dark";
}

export function apDungGiaoDien(cheDo: CheDoGiaoDien, luu = true): GiaoDienThuc {
  const thuc = giaiQuyet(cheDo);
  if (typeof document !== "undefined") {
    const d = document.documentElement;
    d.dataset.theme = thuc;
    d.dataset.themeMode = cheDo;
    const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", thuc === "light" ? "#f9f5ec" : "#0a0a17");
  }
  if (luu) {
    try { localStorage.setItem(KHOA_GIAO_DIEN, cheDo); } catch { /* bỏ qua */ }
    if (typeof window !== "undefined") window.dispatchEvent(new CustomEvent(SU_KIEN, { detail: cheDo }));
  }
  return thuc;
}

const NHAN = {
  vi: {
    dark: "Tối",
    light: "Sáng",
    system: "Theo máy",
    nhom: "Chọn chế độ giao diện",
    vong: {
      dark: "Giao diện: Tối (Đêm sao) — bấm để chuyển sang Sáng",
      light: "Giao diện: Sáng (Giấy cổ) — bấm để chuyển sang Theo máy",
      system: "Giao diện: Theo máy — bấm để chuyển sang Tối",
    },
    muc: { dark: "Giao diện tối (Đêm sao)", light: "Giao diện sáng (Giấy cổ)", system: "Tự động theo thiết bị" },
  },
  en: {
    dark: "Dark",
    light: "Light",
    system: "Auto",
    nhom: "Choose color theme",
    vong: {
      dark: "Theme: Dark (Starry Night) — switch to Light",
      light: "Theme: Light (Warm Parchment) — switch to Auto",
      system: "Theme: Auto (follows device) — switch to Dark",
    },
    muc: { dark: "Dark mode (Starry Night)", light: "Light mode (Warm Parchment)", system: "Auto (match device)" },
  },
} as const;

const ICON = { dark: Moon, light: Sun, system: Monitor } as const;

/** Nút chuyển 3 chế độ Tối / Sáng / Theo máy:
 *  - `kieu="nut"` (mặc định ở Header): nút tròn gọn cùng cỡ icon cờ ngôn ngữ, bấm xoay vòng dark → light → system.
 *  - `kieu="ba_nut"` (Footer & Menu di động): thanh chọn 3 nấc bấm thẳng không cần xoay vòng. */
export function NutDoiGiaoDien({ kieu = "nut", className }: { kieu?: "nut" | "ba_nut"; className?: string }) {
  const { ngonNgu } = useNgonNgu();
  const [cheDo, setCheDo] = useState<CheDoGiaoDien>("dark");
  const [daGan, setDaGan] = useState(false);

  useEffect(() => {
    const hien = docCheDo();
    setCheDo(hien);
    apDungGiaoDien(hien, false);
    setDaGan(true);

    const onCustom = (e: Event) => {
      const m = (e as CustomEvent<CheDoGiaoDien>).detail;
      if (m === "dark" || m === "light" || m === "system") setCheDo(m);
    };
    const onStorage = (e: StorageEvent) => {
      if (e.key !== KHOA_GIAO_DIEN) return;
      const m = docCheDo();
      setCheDo(m);
      apDungGiaoDien(m, false);
    };
    const mq = window.matchMedia?.("(prefers-color-scheme: light)");
    const onMedia = () => {
      if (docCheDo() === "system") apDungGiaoDien("system", false);
    };

    window.addEventListener(SU_KIEN, onCustom);
    window.addEventListener("storage", onStorage);
    mq?.addEventListener?.("change", onMedia);
    return () => {
      window.removeEventListener(SU_KIEN, onCustom);
      window.removeEventListener("storage", onStorage);
      mq?.removeEventListener?.("change", onMedia);
    };
  }, []);

  const k = NHAN[ngonNgu];
  const cheDoHien: CheDoGiaoDien = daGan ? cheDo : "dark";

  if (kieu === "ba_nut") {
    return (
      <div
        role="group"
        aria-label={k.nhom}
        data-testid="doi-giao-dien-nhom"
        data-theme-mode={cheDoHien}
        className={cn("inline-flex items-center rounded-full border border-line/80 bg-surface/70 p-0.5", className)}
      >
        {THU_TU.map((m) => {
          const Icon = ICON[m];
          const chon = cheDoHien === m;
          return (
            <button
              key={m}
              type="button"
              onClick={() => { setCheDo(m); apDungGiaoDien(m); }}
              aria-pressed={chon}
              aria-label={k.muc[m]}
              title={k.muc[m]}
              data-testid={`chon-giao-dien-${m}`}
              className={cn(
                "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium transition-colors",
                chon
                  ? "bg-surface-2 text-gold shadow-[inset_0_0_0_1px_rgb(var(--gold)/0.35)]"
                  : "text-fg-muted hover:text-fg",
              )}
            >
              <Icon className="size-3.5 shrink-0" aria-hidden />
              <span>{k[m]}</span>
            </button>
          );
        })}
      </div>
    );
  }

  const Icon = ICON[cheDoHien];
  const tiep = THU_TU[(THU_TU.indexOf(cheDoHien) + 1) % THU_TU.length]!;
  return (
    <button
      type="button"
      onClick={() => { setCheDo(tiep); apDungGiaoDien(tiep); }}
      aria-label={k.vong[cheDoHien]}
      title={k.vong[cheDoHien]}
      data-testid="doi-giao-dien"
      data-theme-mode={cheDoHien}
      className={cn(
        "inline-flex size-8 items-center justify-center rounded-full border border-line text-fg-muted transition-colors hover:border-gold/60 hover:text-gold",
        className,
      )}
    >
      <Icon className="size-4" aria-hidden />
      <span className="sr-only">{k.vong[cheDoHien]}</span>
    </button>
  );
}

"use client";
// Gửi / chép link chia sẻ dùng chung cho mọi nút chia sẻ — mục 18 (rà UX): bấm "Chia sẻ" lúc nào cũng có phản hồi.
import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useNgonNgu } from "@/components/khung/NgonNgu";
import { taoChu } from "@/lib/chu-trang";
import { CHU_THE_CHIA_SE } from "@/lib/chu/the-chia-se";

export type KetQuaGui = "da_gui" | "da_chep" | "huy" | "khong_duoc";

export async function chepLink(chu: string): Promise<"da_chep" | "khong_duoc"> {
  try {
    await navigator.clipboard.writeText(chu);
    return "da_chep";
  } catch {
    return "khong_duoc";
  }
}

export async function guiHoacChep(d: { title: string; text?: string; url: string }, chuChep: string = d.url): Promise<KetQuaGui> {
  let huy = false;
  if (typeof navigator.share === "function") {
    try {
      await navigator.share(d);
      return "da_gui";
    } catch (e) {
      huy = (e as { name?: string } | null)?.name === "AbortError";
    }
  }
  const kq = await chepLink(chuChep);
  return kq === "khong_duoc" && huy ? "huy" : kq;
}

function chonTuDau(el: HTMLInputElement) {
  try { el.setSelectionRange(0, el.value.length, "backward"); } catch { el.select(); }
  el.scrollLeft = 0;
}

export function ChepTay({ url, className = "" }: { url?: string; className?: string }) {
  const { ngonNgu } = useNgonNgu();
  const c = taoChu(CHU_THE_CHIA_SE, null, ngonNgu);
  const o = useRef<HTMLInputElement>(null);
  const [kq, setKq] = useState<"" | "da_chep" | "tu_chep">("");
  useEffect(() => {
    const el = o.current;
    if (!el) return;
    el.focus({ preventScroll: true });
    chonTuDau(el);
    setKq("");
  }, [url]);
  async function chep() {
    const el = o.current;
    if (!url || !el) return;
    let duoc = (await chepLink(url)) === "da_chep";
    if (!duoc) {
      el.focus({ preventScroll: true });
      el.select();
      try { duoc = document.execCommand("copy"); } catch { duoc = false; }
      chonTuDau(el);
    }
    setKq(duoc ? "da_chep" : "tu_chep");
  }
  return (
    <div role="status" className={`space-y-1.5 ${className}`} data-testid="chep-tay">
      <p className="text-sm text-fg-muted">
        {url ? c("cs.chep_tay_url") : c("cs.chep_tay_ko")}
      </p>
      {url && (
        <div className="flex gap-2">
          <Input ref={o} readOnly value={url} aria-label={c("cs.link_aria")} onFocus={(e) => chonTuDau(e.currentTarget)}
            className="h-11 min-w-0 flex-1 text-sm" data-testid="chep-tay-o" />
          <Button type="button" variant="secondary" className="h-11 shrink-0" onClick={() => void chep()} data-testid="chep-tay-nut">
            {kq === "da_chep" ? <Check aria-hidden /> : <Copy aria-hidden />}{kq === "da_chep" ? c("cs.da_chep") : c("cs.chep")}
          </Button>
        </div>
      )}
      {kq === "tu_chep" && <p className="text-xs text-fg-muted">{c("cs.chep_tay_tu")}</p>}
    </div>
  );
}

"use client";
// XEM-TRUOC — vừa nhập xong ngày sinh là có ngay một điều về mình, trước khi trả lời tiếp. Chỗ này từng kém đối thủ (họ hé "đường vận" giữa
// form). Khác họ: số thật, không phải hình trang trí. Engine tính sẵn bảng cho MỌI ngày sinh và trả như nhau cho mọi người; máy người đọc tự tra một
// ô, nên ngày sinh vẫn chưa rời máy trước khi bấm đồng ý (ĐY-1). Không hiện khi dưới 16 tuổi (TUOI-16), không hiện với ngày âm (web không tự đổi lịch).
import { ChevronDown } from "lucide-react";
import { useEffect, useState } from "react";
import type { ChuBuoc } from "@/lib/chu/nhap-buoc";
import { urlTheoNgonNgu } from "@/lib/ngon-ngu";
import { cn } from "@/lib/utils";

interface Loi { chu_de: string; y_nghia: string; nen: string | null }
export interface BangNhip { nam: number; theo_thang: string[]; theo_so: Record<string, Loi & { cao_tuoi: Loi; chu_ky: number[] }>; tuoi_cao: number }
let nho: Promise<BangNhip | null> | null = null;

/** Lấy bảng một lần khi người dùng bắt đầu trả lời. Không lấy được → không hiện gì, form vẫn chạy như thường. */
export function useBangNhip(bat: boolean): BangNhip | null {
  const [b, setB] = useState<BangNhip | null>(null);
  useEffect(() => {
    if (!bat) return;
    let huy = false;
    nho ??= fetch(urlTheoNgonNgu("/api/thanso/nhip-9-nam")).then((r) => (r.ok ? (r.json() as Promise<BangNhip>) : null)).catch(() => null);
    void nho.then((x) => { if (!x) nho = null; if (!huy) setB(x); });
    return () => { huy = true; };
  }, [bat]);
  return b;
}

/** `gon` = một dòng, chạm để mở (giữa form); không `gon` = thẻ đầy đủ (câu cuối). */
export function XemTruocNhip({ bang, ngay, thang, tuoi, chu, gon, khiMo }: {
  bang: BangNhip; ngay: number; thang: number; tuoi: number; chu: ChuBuoc["xt"]; gon?: boolean; khiMo: () => void;
}) {
  const [mo, setMo] = useState(!gon);
  const so = bang.theo_thang[thang - 1]?.[ngay - 1];
  const [chon, setChon] = useState<number | null>(null);
  const dong = so ? bang.theo_so[so] : undefined;
  if (!so || !dong) return null;
  const loiCua = (k: number): Loi => { const d = bang.theo_so[String(k)]!; return tuoi >= bang.tuoi_cao ? d.cao_tuoi : d; };
  const nay = Number(so), k = chon ?? nay, loi = loiCua(k);
  if (!mo) return (
    <button type="button" data-testid="xem-truoc-nhip" aria-expanded={false} aria-label={`${chu.nhan(bang.nam)}: ${loi.chu_de}. ${chu.mo}`} onClick={() => { setMo(true); khiMo(); }}
      className="mt-2 flex min-h-10 w-full items-center gap-1.5 rounded-xl border border-gold/40 bg-gold/10 px-3 text-left text-sm text-fg">
      <span className="min-w-0 flex-1 truncate">{chu.nhan(bang.nam)}: <b>{loi.chu_de}</b></span><ChevronDown className="size-4 shrink-0 text-gold" aria-hidden />
    </button>
  );
  return (
    <section data-testid="xem-truoc-nhip" aria-label={chu.mo} className="mt-2 rounded-xl border border-gold/40 bg-gold/10 p-3">
      <div aria-live="polite">
        <p className="text-xs text-fg-muted">{k === nay ? chu.nhan(bang.nam) : `${dong.chu_ky[k - 1]} · ${k < nay ? chu.qua : chu.toi}`}</p>
        <p className="font-serif text-xl leading-tight">{loi.chu_de}</p>
        <p className="mt-1 text-sm leading-snug text-fg">{loi.y_nghia}</p>
      </div>
      <div className="mt-2 grid" style={{ gridTemplateColumns: "repeat(9, minmax(0, 1fr))" }}>
        {dong.chu_ky.map((y, j) => {
          const s = j + 1, dang = s === k;
          return (
            <button key={y} type="button" aria-pressed={dang} aria-label={chu.o(y, s, loiCua(s).chu_de) + (s === nay ? `, ${chu.nay}` : "")} onClick={() => { setChon(s); khiMo(); }}
              className="relative flex h-11 flex-col items-center justify-between">
              {j > 0 && <span aria-hidden className={cn("absolute h-0.5", s <= nay ? "bg-gold" : "bg-line")} style={{ top: 13, right: "calc(50% + 14px)", width: "calc(100% - 28px)" }} />}
              <span aria-hidden className={cn("relative grid size-7 place-items-center rounded-full border text-xs tabular-nums", dang ? "border-gold bg-gold font-bold text-bg" : s <= nay ? "border-gold bg-bg text-fg" : "border-line bg-bg text-fg-muted")}>{s}</span>
              <span aria-hidden className={cn("text-[0.6875rem] tabular-nums", s === nay ? "font-bold text-fg" : "text-fg-muted")}>{`’${String(y).slice(2)}`}</span>
            </button>
          );
        })}
      </div>
      <p className="mt-1.5 text-xs leading-snug text-fg-muted">{chu.thu(nay)}{nay > 1 ? chu.nhay : ""}{chu.nguon}</p>
    </section>
  );
}

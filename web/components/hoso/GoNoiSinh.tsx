"use client";
// NS-VN — câu "Bạn sinh ở đâu?" của bản nhập từng câu: gõ tới đâu engine gợi ý tới đó, gợi ý hiện thành từng dòng to ngay dưới ô (không phải danh
// sách thả xuống), chạm là xong. Hiểu quận / huyện, tên tỉnh cũ trên giấy khai sinh, viết tắt, gõ không dấu, gõ sai một chữ. Chưa gõ → sáu nơi hay
// chọn. Chữ gõ chỉ đi trong thân POST tới máy chủ của mình, không ghi lại, không đo lường.
import { MapPin, Search, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { NoiSinh } from "@/components/hoso/ONoiSinh";
import { postJson } from "@/lib/goi-api";
import { cn } from "@/lib/utils";

const laTinhCu = (n: NoiSinh) => Boolean(n.qua?.endsWith("(tỉnh cũ)"));
/** "Hải Hậu, Nam Định" · "Nam Định" · "Seoul". */
export const tenNoi = (n: NoiSinh) => (n.qua && !laTinhCu(n) ? `${n.qua}, ${n.ten}` : n.ten);
/** Dòng đậm + dòng phụ của một gợi ý: gõ huyện thì huyện lên trước, kèm tỉnh sẽ lưu. */
function dong(n: NoiSinh): [string, string] {
  if (!n.tinh) return [n.ten, n.phu];
  if (laTinhCu(n)) return [n.ten, `trước thuộc ${n.qua!.replace(" (tỉnh cũ)", "")}`];
  return n.qua ? [n.qua, n.ten] : [n.ten, ""];
}

export function GoNoiSinh({ hayChon, dangChon, onChon, onKhongThay, onMoGo }: {
  hayChon: NoiSinh[]; dangChon: string; onChon: (n: NoiSinh) => void;
  /** Mở ô đầy đủ (có chọn múi giờ). */ onKhongThay: () => void; /** Người dùng bắt đầu gõ: nhường chỗ cho bàn phím. */ onMoGo: () => void;
}) {
  const [chu, setChu] = useState("");
  const [kq, setKq] = useState<{ q: string; ds: NoiSinh[] } | null>(null);
  const [loi, setLoi] = useState(false);
  const o = useRef<HTMLInputElement>(null);
  const q = chu.trim();

  useEffect(() => {
    setLoi(false);
    if (!q) { setKq(null); return; }
    let huy = false;
    const t = setTimeout(() => {
      postJson<{ ket_qua: NoiSinh[] }>("/api/dia-ly/tim", { q, vn: true, gh: 8 })
        .then((r) => { if (!huy) setKq({ q, ds: r.ket_qua ?? [] }); })
        .catch(() => { if (!huy) setLoi(true); });
    }, 120);
    return () => { huy = true; clearTimeout(t); };
  }, [q]);

  const ds = q ? kq?.ds ?? [] : [];
  const moi = kq?.q === q;      // gợi ý đang hiện đúng là của chữ đang gõ
  return (
    <div>
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-5 -translate-y-1/2 text-fg-faint" aria-hidden />
        <input ref={o} type="text" inputMode="search" enterKeyHint="done" autoComplete="off" autoCorrect="off" spellCheck={false} maxLength={40} value={chu}
          aria-label="Gõ nơi sinh" placeholder="Tỉnh, huyện, nước ngoài" data-testid="go-noi-sinh"
          onChange={(e) => setChu(e.target.value)} onFocus={onMoGo}
          onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); if (moi && ds[0]) onChon(ds[0]); } }}
          className="h-12 w-full rounded-xl border border-gold/50 bg-bg/60 pl-10 pr-11 text-base text-fg placeholder:text-fg-faint focus-visible:outline-none" />
        {chu && (
          <button type="button" aria-label="Xoá chữ đã gõ" onClick={() => { setChu(""); o.current?.focus(); }} className="absolute inset-y-0 right-0 grid w-11 place-items-center text-fg-faint">
            <X className="size-4" aria-hidden />
          </button>
        )}
      </div>

      {!q && hayChon.length > 0 && (
        <div className="mt-3">
          <p className="text-xs text-fg-muted">Hoặc chạm nhanh</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {hayChon.map((n) => (
              <button key={n.ma} type="button" aria-pressed={dangChon === n.ma} onClick={() => onChon(n)}
                className={cn("min-h-11 rounded-full border px-4 text-sm text-fg", dangChon === n.ma ? "border-gold bg-gold/20 font-semibold" : "border-line bg-bg/60")}>{n.ten}</button>
            ))}
          </div>
        </div>
      )}

      {q && ds.length > 0 && (
        <div className="mt-2">
          {ds[0]!.doan && <p className="pb-1 text-xs text-fg-muted">Ý bạn là</p>}
          <ul aria-label="Gợi ý nơi sinh" aria-busy={!moi} className="overflow-hidden rounded-xl border border-line bg-bg/60">
            {ds.map((n, i) => {
              const [chinh, phu] = dong(n);
              return (
                <li key={n.ma} className={cn(i > 0 && "border-t border-line/60")}>
                  <button type="button" onClick={() => onChon(n)} className={cn("flex min-h-12 w-full items-center gap-2 px-3 text-left hover:bg-gold/10", i === 0 && "bg-gold/10")}>
                    <MapPin className="size-4 shrink-0 text-gold" aria-hidden />
                    <span className="min-w-0 truncate text-base text-fg">{chinh}</span>{phu && <span className="min-w-0 truncate text-sm text-fg-muted">{phu}</span>}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
      <p role="status" className="text-sm text-fg-muted">
        {q && moi && ds.length === 0 && <span className="mt-3 block">Chưa thấy nơi này. Thử gõ tên tỉnh, hoặc thành phố lớn gần nhất nếu sinh ở nước ngoài.</span>}
        {loi && <span className="mt-3 block">Chưa tìm được lúc này. Thử gõ lại sau giây lát.</span>}
      </p>
      {q && moi && !ds.some((n) => n.khop) && (
        <button type="button" onClick={onKhongThay} className="mt-2 min-h-9 text-xs text-fg-muted underline underline-offset-2">Không thấy nơi của bạn? Chọn theo múi giờ</button>
      )}
    </div>
  );
}

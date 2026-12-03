"use client";
// CN-BV — Sơ đồ mặt bằng 9 ô (phương án A "bản vẽ của thầy"): vòng 8 phía xoay theo từng bước 45° để CỬA luôn ở cạnh dưới
// (mặt đường phía trước), giữ chiều kim đồng hồ như bản đồ (không lật gương); la bàn nhỏ chỉ phía Bắc thật. Mọi số (sao của
// nhà, sao năm, du niên với mệnh chủ), khu đặt và mức tô màu là của engine — web chỉ đặt ô và vẽ.
import { useMemo, useState } from "react";
import { DoorOpen, Navigation2 } from "lucide-react";
import { ghi } from "@/lib/do-luong";
import { cn } from "@/lib/utils";
import { maChip, NHAN_MUC_MB, TEN_KHU, type KhuVuc, type OSoDo } from "./kieu";

/** Thứ tự 8 phía theo chiều kim đồng hồ từ Bắc (mã phương engine trả). */
const VONG = ["Bắc", "Đông Bắc", "Đông", "Đông Nam", "Nam", "Tây Nam", "Tây", "Tây Bắc"] as const;
/** Vị trí 8 ô ngoài trên lưới 3×3, theo chiều kim đồng hồ bắt đầu từ ô giữa hàng trên. */
const VI_TRI: [number, number][] = [[0, 1], [0, 2], [1, 2], [2, 2], [2, 1], [2, 0], [1, 0], [0, 0]];
const TT: Record<string, string> = { vuong: "đang vượng", sinh: "đang lên", thoai: "đã lui", suy: "đã yếu", tu: "đã yếu" };

export function SoDoMatBang({ soDo, khuVuc, ten }: { soDo: OSoDo[]; khuVuc: KhuVuc[]; ten: string }) {
  const cua = soDo.find((o) => o.cua);
  const lech = Math.max(0, VONG.indexOf((cua?.phuong_ma ?? "Nam") as (typeof VONG)[number])) - 4;
  const luoi = useMemo(() => {
    const theoPhuong = new Map(soDo.map((o) => [o.phuong_ma, o]));
    const g: (OSoDo | null)[] = Array(9).fill(null);
    VI_TRI.forEach(([r, c], i) => { g[r * 3 + c] = theoPhuong.get(VONG[(((i + lech) % 8) + 8) % 8]!) ?? null; });
    g[4] = soDo.find((o) => !VONG.includes(o.phuong_ma as (typeof VONG)[number])) ?? null;
    return g;
  }, [soDo, lech]);
  const goiY = soDo.find((o) => o.khu.includes("thu_ngan")) ?? cua ?? soDo[0];
  const [chon, setChon] = useState<string | undefined>(goiY?.phuong_ma);
  const o = soDo.find((x) => x.phuong_ma === chon);
  const coSao = soDo.some((x) => x.sao_huong != null);
  // Ô chứa phía Bắc nằm ở vị trí (−lech) trên vòng → góc xoay của mũi tên Bắc so với phía trên.
  const gocBac = ((((-lech) % 8) + 8) % 8) * 45;
  const khuCuaO = o ? khuVuc.filter((k) => (k.phuong_ma ?? "").split(", ").includes(o.phuong_ma)) : [];

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)]">
      <figure className="w-full" data-testid="so-do-mat-bang">
        <div className="mb-2 flex items-center justify-between text-sm text-fg-muted">
          <span>Sơ đồ {ten} · nhìn từ trên xuống</span>
          <span className="inline-flex items-center gap-1" title="Phía Bắc thật">
            <Navigation2 className="size-4 text-gold" style={{ transform: `rotate(${gocBac}deg)` }} aria-hidden />
            Bắc
          </span>
        </div>
        <div className="relative grid grid-cols-3 gap-1.5 pb-4" role="group" aria-label={`Sơ đồ chín phía của ${ten}, cửa ở cạnh dưới`}>
          {luoi.map((x, i) => {
            if (!x) return <div key={i} />;
            const giua = i === 4;
            return (
              <button
                key={x.phuong_ma}
                type="button"
                data-muc={maChip(x.muc)}
                aria-pressed={chon === x.phuong_ma}
                onClick={() => { setChon(x.phuong_ma); ghi("chart_interacted", { mo_dun: "doanh_chu", kind: "cam_nang_o", muc: x.khu[0] ?? "trong" }); }}
                className={cn(
                  "relative flex min-h-[5.5rem] flex-col rounded-xl border p-2 text-left transition-colors sm:min-h-[6.5rem]",
                  x.muc === "can_bang" && !x.khu.length ? "border-line/60 bg-bg/40 text-fg" : "chip-muc",
                  giua && "border-dashed",
                  chon === x.phuong_ma && "ring-2 ring-gold",
                )}
              >
                <span className="text-sm font-medium text-fg">{x.phuong}</span>
                <span className="text-xs text-fg-muted tabular-nums">
                  {x.sao_huong != null ? `${x.sao_son} · ${x.sao_huong} · ${x.sao_nam}` : `sao năm ${x.sao_nam}`}
                </span>
                <span className="mt-auto space-y-0.5 pt-1">
                  {x.khu.map((k) => (
                    <span key={k} className="block text-[13px] font-semibold leading-tight">{TEN_KHU[k] ?? k}</span>
                  ))}
                  {x.thanh_mon && <span className="block text-[13px] leading-tight text-gold">Thành Môn</span>}
                </span>
                {x.cua && (
                  <span className="absolute -bottom-3 left-1/2 inline-flex -translate-x-1/2 items-center gap-1 rounded-full bg-gold px-2.5 py-0.5 text-xs font-semibold text-bg">
                    <DoorOpen className="size-3.5" aria-hidden /> Cửa
                  </span>
                )}
              </button>
            );
          })}
        </div>
        <p className="mt-2 border-t-2 border-dashed border-line pt-1.5 text-center text-sm text-fg-faint">Mặt đường phía trước</p>
        <figcaption className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-fg-muted">
          <span className="inline-flex items-center gap-1.5"><i className="chip-muc inline-block size-3 rounded" data-muc="thuan" />Nên đặt việc chính</span>
          <span className="inline-flex items-center gap-1.5"><i className="chip-muc inline-block size-3 rounded" data-muc="can_chu_dong" />Giữ yên năm nay</span>
          {coSao && <span>Ba số: sao núi · sao hướng · sao năm</span>}
        </figcaption>
      </figure>

      {o && (
        <div className="rounded-2xl border border-line/70 bg-surface/40 p-4" aria-live="polite" data-testid="so-do-chi-tiet">
          <div className="flex flex-wrap items-center gap-2">
            <h5 className="font-serif text-xl text-fg">{o.phuong}</h5>
            <span className="chip-muc rounded-full px-2.5 py-0.5 text-sm" data-muc={maChip(o.muc)}>{NHAN_MUC_MB[o.muc]}</span>
            {o.du_nien && (
              <span className={cn("rounded-full border px-2.5 py-0.5 text-sm", o.hop_menh ? "border-jade/40 text-jade" : "border-line text-fg-muted")}>
                {o.du_nien} với mệnh chủ
              </span>
            )}
          </div>
          {o.sao_huong != null && (
            <p className="mt-2 text-[15px] leading-relaxed text-fg-muted">
              Sao hướng {o.sao_huong} ({TT[o.trang_thai_huong ?? ""] ?? ""}) — sao lo việc tiền, khách; sao núi {o.sao_son} lo người ngồi lâu;
              năm nay sao năm {o.sao_nam} ghé.
            </p>
          )}
          {khuCuaO.length > 0 ? (
            <ul className="mt-3 space-y-3">
              {khuCuaO.map((k) => (
                <li key={k.ma} className="text-[15px] leading-relaxed">
                  <p className="font-semibold text-fg">{k.ten}</p>
                  <p className="text-fg">{k.thuan_loi}</p>
                  <p className="mt-0.5 text-fg-muted"><span className="text-[#f0b35c]">Nên chú ý: </span>{k.nen_chu_y}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-[15px] text-fg-muted">
              Phía này chưa đặt việc chính — dùng làm kệ hàng, lối đi hoặc khu phụ.
            </p>
          )}
        </div>
      )}
    </div>
  );
}

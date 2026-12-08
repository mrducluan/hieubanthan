"use client";
// CN-BV — Sơ đồ mặt bằng 9 ô (phương án A "bản vẽ của thầy"). Engine đặt mỗi phía vào ô (hàng, cột) đã xoay để CỬA ở cạnh
// dưới (mặt đường phía trước), giữ chiều kim đồng hồ như bản đồ; có kích thước thật (m) thì khung vẽ đúng tỉ lệ ngang × sâu
// (Cửu cung chia đều trên khung bao) và mỗi ô có khoảng mét từ cửa; nhà góc có mặt đường phụ ở cạnh trái / phải.
// Mọi số, khu và mức là của engine — web chỉ đặt ô và vẽ.
import { useMemo, useState } from "react";
import { DoorOpen, Navigation2 } from "lucide-react";
import { ghi } from "@/lib/do-luong";
import { cn } from "@/lib/utils";
import { maChip, NHAN_MUC_MB, TEN_KHU, type KhuVuc, type MatPhu, type OSoDo } from "./kieu";

const VONG = ["Bắc", "Đông Bắc", "Đông", "Đông Nam", "Nam", "Tây Nam", "Tây", "Tây Bắc"] as const;
const VI_TRI: [number, number][] = [[0, 1], [0, 2], [1, 2], [2, 2], [2, 1], [2, 0], [1, 0], [0, 0]];
const TT: Record<string, string> = { vuong: "đang vượng", sinh: "đang lên", thoai: "đã lui", suy: "đã yếu", tu: "đã yếu" };
/** Tỉ lệ sâu/ngang vẽ được mà ô vẫn đủ chỗ chữ; quá thì thu gọn và ghi rõ. */
const TI_LE_MIN = 0.55;
const TI_LE_MAX = 2.1;

function nhoMet(x: number): string {
  return `${String(Math.round(x * 10) / 10).replace(".", ",")} m`;
}

export function SoDoMatBang({ soDo, khuVuc, ten, khung, matPhu }: {
  soDo: OSoDo[]; khuVuc: KhuVuc[]; ten: string;
  khung?: { rong: number; sau: number } | null; matPhu?: MatPhu | null;
}) {
  const cua = soDo.find((o) => o.cua);
  const luoi = useMemo(() => {
    const g: (OSoDo | null)[] = Array(9).fill(null);
    if (soDo.every((o) => o.hang != null && o.cot != null)) {
      for (const o of soDo) g[o.hang! * 3 + o.cot!] = o;                  // vị trí do engine đặt
      return g;
    }
    // engine cũ chưa trả hàng / cột: xoay vòng 8 ô theo cửa như engine
    const lech = Math.max(0, VONG.indexOf((cua?.phuong_ma ?? "Nam") as (typeof VONG)[number])) - 4;
    const theo = new Map(soDo.map((o) => [o.phuong_ma, o]));
    VI_TRI.forEach(([r, c], i) => { g[r * 3 + c] = theo.get(VONG[(((i + lech) % 8) + 8) % 8]!) ?? null; });
    g[4] = soDo.find((o) => !VONG.includes(o.phuong_ma as (typeof VONG)[number])) ?? null;
    return g;
  }, [soDo, cua]);

  const goiY = soDo.find((o) => o.khu.includes("thu_ngan")) ?? cua ?? soDo[0];
  const [chon, setChon] = useState<string | undefined>(goiY?.phuong_ma);
  const o = soDo.find((x) => x.phuong_ma === chon);
  const coSao = soDo.some((x) => x.sao_huong != null);
  // Phía Bắc nằm ở ô nào của vòng → góc của mũi tên Bắc (0° = lên trên).
  const viBac = luoi.findIndex((x) => x?.phuong_ma === "Bắc");
  const vongBac = VI_TRI.findIndex(([r, c]) => r * 3 + c === viBac);
  const gocBac = vongBac >= 0 ? vongBac * 45 : 0;
  const khuCuaO = o ? khuVuc.filter((k) => (k.phuong_ma ?? "").split(", ").includes(o.phuong_ma)) : [];

  const tiLeThat = khung ? khung.sau / khung.rong : 1;
  const tiLe = Math.min(TI_LE_MAX, Math.max(TI_LE_MIN, tiLeThat));
  const thuGon = khung != null && tiLe !== tiLeThat;
  const doanPhu = matPhu?.doan_goi_y ?? null;

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)]">
      <figure className="w-full" data-testid="so-do-mat-bang">
        <div className="mb-2 flex items-center justify-between gap-2 text-sm text-fg-muted">
          <span>Sơ đồ {ten} · nhìn từ trên xuống</span>
          <span className="inline-flex shrink-0 items-center gap-1" title="Phía Bắc thật">
            <Navigation2 className="size-4 text-gold" style={{ transform: `rotate(${gocBac}deg)` }} aria-hidden /> Bắc
          </span>
        </div>
        <div className="flex items-stretch gap-1.5">
          {matPhu?.ben === "trai" && <DuongPhu />}
          <div className="relative min-w-0 flex-1">
            <div
              className="relative mx-auto grid grid-cols-3 grid-rows-3 gap-1.5 pb-4"
              style={khung ? { aspectRatio: `1 / ${tiLe}`, maxHeight: "34rem", width: tiLe > 1.25 ? `min(100%, ${34 / tiLe}rem)` : "100%", minWidth: "14rem" } : undefined}
              role="group" aria-label={`Sơ đồ chín phía của ${ten}, cửa ở cạnh dưới`}
              data-testid="so-do-luoi"
            >
              {luoi.map((x, i) => {
                if (!x) return <div key={i} />;
                const giua = i === 4;
                const benPhu = matPhu && x.cot === (matPhu.ben === "trai" ? 0 : 2);
                const laDoanGoiY = benPhu && matPhu!.doan.find((d) => d.phuong_ma === x.phuong_ma)?.thu_tu === doanPhu;
                return (
                  <button
                    key={x.phuong_ma}
                    type="button"
                    data-muc={maChip(x.muc)}
                    aria-pressed={chon === x.phuong_ma}
                    onClick={() => { setChon(x.phuong_ma); ghi("chart_interacted", { mo_dun: "doanh_chu", kind: "cam_nang_o", muc: x.khu[0] ?? "trong" }); }}
                    className={cn(
                      "relative flex flex-col overflow-hidden rounded-xl border p-2 text-left transition-colors",
                      khung ? "min-h-[3.75rem]" : "min-h-[5.5rem] sm:min-h-[6.5rem]",
                      x.muc === "can_bang" && !x.khu.length ? "border-line/60 bg-bg/40 text-fg" : "chip-muc",
                      giua && "border-dashed",
                      laDoanGoiY && (matPhu!.ben === "trai" ? "border-l-4 border-l-gold" : "border-r-4 border-r-gold"),
                      chon === x.phuong_ma && "ring-2 ring-gold",
                    )}
                  >
                    <span className="text-sm font-medium text-fg">{x.phuong}</span>
                    <span className="text-xs text-fg-muted tabular-nums">
                      {x.sao_huong != null ? `${x.sao_son} · ${x.sao_huong} · ${x.sao_nam}` : `sao năm ${x.sao_nam}`}
                    </span>
                    <span className="mt-auto space-y-0.5 pt-1">
                      {x.khu.map((k) => <span key={k} className="block text-[13px] font-semibold leading-tight">{TEN_KHU[k] ?? k}</span>)}
                      {x.thanh_mon && <span className="block text-[13px] leading-tight text-gold">Thành Môn</span>}
                    </span>
                  </button>
                );
              })}
              {cua && (
                <span className="pointer-events-none absolute bottom-0 left-1/2 inline-flex -translate-x-1/2 items-center gap-1 rounded-full bg-gold px-2.5 py-0.5 text-xs font-semibold text-bg">
                  <DoorOpen className="size-3.5" aria-hidden /> Cửa
                </span>
              )}
            </div>
            {khung && (
              <p className="mt-1 text-center text-sm text-fg-muted tabular-nums">
                ngang {nhoMet(khung.rong)} · sâu {nhoMet(khung.sau)}{thuGon ? " (hình thu gọn tỉ lệ)" : ""}
              </p>
            )}
          </div>
          {matPhu?.ben === "phai" && <DuongPhu />}
        </div>
        <p className="mt-2 border-t-2 border-dashed border-line pt-1.5 text-center text-sm text-fg-faint">Mặt đường phía trước</p>
        <figcaption className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-fg-muted">
          <span className="inline-flex items-center gap-1.5"><i className="chip-muc inline-block size-3 rounded" data-muc="thuan" />Nên đặt việc chính</span>
          <span className="inline-flex items-center gap-1.5"><i className="chip-muc inline-block size-3 rounded" data-muc="can_chu_dong" />Giữ yên năm nay</span>
          {matPhu && <span className="inline-flex items-center gap-1.5"><i className="inline-block h-3 w-1 rounded bg-gold" />Đoạn nên mở lối phụ</span>}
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
          {o.y && (
            <p className="mt-2 text-[15px] text-fg" data-testid="so-do-met">
              Vùng này cách cửa {nhoMet(o.y[0]).replace(" m", "")}–{nhoMet(o.y[1])},{" "}
              {o.cot === 0 ? "sát tường bên trái" : o.cot === 2 ? "sát tường bên phải" : "khoảng giữa"} (nhìn từ cửa vào).
            </p>
          )}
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
                  {k.vi_tri_m && <p className="text-sm text-gold" data-testid="khu-vi-tri-m">Đặt {k.vi_tri_m}.</p>}
                  <p className="text-fg">{k.thuan_loi}</p>
                  <p className="mt-0.5 text-fg-muted"><span className="font-semibold text-[rgb(var(--chuy-chu))]">Nên chú ý: </span>{k.nen_chu_y}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-[15px] text-fg-muted">Phía này chưa đặt việc chính — dùng làm kệ hàng, lối đi hoặc khu phụ.</p>
          )}
        </div>
      )}
    </div>
  );
}

function DuongPhu() {
  return (
    <div className="flex w-6 shrink-0 items-center justify-center border-x-2 border-dashed border-line" aria-hidden>
      <span className="text-xs text-fg-faint [writing-mode:vertical-rl]">Mặt đường phụ</span>
    </div>
  );
}

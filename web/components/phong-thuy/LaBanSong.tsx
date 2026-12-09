"use client";
// UI-HHT (chủ dự án 2026-11-18) — la bàn 8 hướng "sống" cho trang hướng hợp tuổi: 4 hướng tốt tô đậm nhạt theo THỨ HẠNG
// (Sinh Khí → Thiên Y → Diên Niên → Phục Vị, engine xếp), số hạng trên từng ô, kim quay về hướng đang chọn. Bấm ô (hoặc
// chip bên dưới, hoặc phím Enter / Space) → bảng chi tiết: câu đời thường, hợp đặt gì, khoảng độ + 3 sơn, câu sách xưa,
// hướng kiêng của năm (nếu có). Web chỉ VẼ dữ liệu engine trả — không tự tính hướng hay du niên.
// Chuyển động chỉ bằng CSS transition, tắt khi người dùng chọn giảm chuyển động (motion-reduce). Trạng thái đầu cố định
// (hướng hạng 1) nên HTML máy chủ và máy khách trùng nhau.
import { useState } from "react";
import { ghi } from "@/lib/do-luong";
import { cn } from "@/lib/utils";
import { CauHan } from "@/components/huyen-hoc/CauHan";
import { useNgonNgu } from "@/components/khung/NgonNgu";

export interface HuongSong {
  huong: string; du_nien?: string; cat: boolean; hang?: number | null;
  mot_cau?: string; dung?: string; son?: string[]; do?: { tu: number; den: number };
  sach?: { han: string; trich?: string; y: string } | null;
}
export interface SaoNamTrung { huong: string; sao: string[] }

const HUONG_VI = ["Bắc", "Đông Bắc", "Đông", "Đông Nam", "Nam", "Tây Nam", "Tây", "Tây Bắc"];
const HUONG_EN = ["North", "Northeast", "East", "Southeast", "South", "Southwest", "West", "Northwest"];
const HUONG_EN_NGAN = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
const VI_TO_IDX: Record<string, number> = Object.fromEntries([
  ...HUONG_VI.map((h, i) => [h, i]),
  ...HUONG_EN.map((h, i) => [h, i]),
  ...HUONG_EN_NGAN.map((h, i) => [h, i]),
]);
const DAM = [0, 0.5, 0.36, 0.26, 0.18];   // độ đậm theo hạng 1–4
const so = (x: number, en: boolean) => (Number.isInteger(x) ? String(x) : en ? String(x) : String(x).replace(".", ","));

function cung(i: number, r0: number, r1: number) {
  const a0 = ((i * 45 - 22.5 - 90) * Math.PI) / 180, a1 = ((i * 45 + 22.5 - 90) * Math.PI) / 180;
  const p = (r: number, a: number) => `${(100 + r * Math.cos(a)).toFixed(2)} ${(100 + r * Math.sin(a)).toFixed(2)}`;
  return `M ${p(r0, a0)} L ${p(r1, a0)} A ${r1} ${r1} 0 0 1 ${p(r1, a1)} L ${p(r0, a1)} A ${r0} ${r0} 0 0 0 ${p(r0, a0)} Z`;
}
const diem = (i: number, r: number) => {
  const a = ((i * 45 - 90) * Math.PI) / 180;
  return { x: +(100 + r * Math.cos(a)).toFixed(2), y: +(100 + r * Math.sin(a)).toFixed(2) };
};

export function LaBanSong({ huong, quai, nhom, namNay, maDo = "la_ban_cung", gon = false }: {
  huong: HuongSong[]; quai: string; nhom: string;
  /** Hướng tốt có sao kiêng của năm (engine `bo_sung_cung.nam_nay`) — chấm nhỏ trên ô + dòng nhắc trong bảng. */
  namNay?: { nam: number; trung: SaoNamTrung[] } | null;
  maDo?: string; gon?: boolean;
}) {
  const { ngonNgu } = useNgonNgu();
  const en = ngonNgu === "en";
  const theoIdx = new Map(huong.map((h) => [VI_TO_IDX[h.huong] ?? -1, h]));
  const dauH = huong.find((h) => h.hang === 1) ?? huong[0];
  const dauIdx = dauH ? (VI_TO_IDX[dauH.huong] ?? 0) : 0;
  const [chonIdx, setChonIdx] = useState(dauIdx);
  const h = theoIdx.get(chonIdx);
  const trungNamIdx = new Map((namNay?.trung ?? []).map((t) => [VI_TO_IDX[t.huong] ?? -1, t.sao]));
  const xepHang = [...huong].sort((a, b) => (a.hang ?? 9) - (b.hang ?? 9) || (VI_TO_IDX[a.huong] ?? 9) - (VI_TO_IDX[b.huong] ?? 9));
  const nhanHuong = (idx: number, goc?: string) => (en ? (HUONG_EN[idx] ?? goc ?? "") : (goc ?? HUONG_VI[idx] ?? ""));
  const bam = (idx: number, ten: string) => {
    setChonIdx(idx);
    ghi("chart_interacted", { mo_dun: "phongthuy", kind: maDo, huong: ten });
  };

  return (
    <div className={cn("grid items-start gap-5", !gon && "md:grid-cols-[minmax(0,22rem)_1fr]")} data-testid="la-ban-song">
      <figure className="mx-auto w-full max-w-[22rem]">
        <svg viewBox="0 0 200 200" role="group"
          aria-label={en ? `8-direction compass for Kua ${quai}: tap any direction for details` : `La bàn 8 hướng cung ${quai}: bấm từng hướng để xem chi tiết`}
          className="h-auto w-full select-none">
          {HUONG_VI.map((vi, i) => {
            const m = theoIdx.get(i);
            const cat = !!m?.cat;
            const t = diem(i, 72);
            const dangChon = i === chonIdx;
            const tenFull = nhanHuong(i, m?.huong);
            const tenSvg = en ? HUONG_EN_NGAN[i]! : vi;
            return (
              <g key={vi} role="button" tabIndex={0} aria-pressed={dangChon}
                aria-label={en
                  ? `${tenFull}${m?.du_nien ? `, ${m.du_nien}` : ""}${m?.hang ? `, favorable rank ${m.hang}` : cat ? "" : ", weaker direction"}`
                  : `${vi}${m?.du_nien ? `, ${m.du_nien}` : ""}${m?.hang ? `, hướng tốt hạng ${m.hang}` : cat ? "" : ", nên tránh"}`}
                className="cursor-pointer outline-none [&:focus-visible>path]:stroke-gold [&:focus-visible>path]:stroke-[1.6]"
                onClick={() => bam(i, tenFull)}
                onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); bam(i, tenFull); } }}>
                <path d={cung(i, 34, 96)}
                  fill={cat ? `rgb(var(--tot) / ${DAM[m?.hang ?? 4] ?? 0.22})` : "rgb(var(--chuy) / 0.14)"}
                  stroke={dangChon ? "rgb(var(--gold))" : "rgb(var(--line))"} strokeWidth={dangChon ? 1.6 : 0.6}
                  className="transition-[stroke,stroke-width] duration-300 motion-reduce:transition-none" />
                <text x={t.x} y={t.y - 4} textAnchor="middle" fontSize="8" fill="rgb(var(--fg))" pointerEvents="none">{tenSvg}</text>
                {m?.du_nien && (
                  <text x={t.x} y={t.y + 6} textAnchor="middle" fontSize={en ? "5.6" : "6.6"} fontWeight="600" pointerEvents="none"
                    fill={cat ? "rgb(var(--tot-chu))" : "rgb(var(--chuy-chu))"}>{m.du_nien}</text>
                )}
                {m?.hang ? (() => {
                  const b = diem(i, 50);
                  return (
                    <g pointerEvents="none">
                      <circle cx={b.x} cy={b.y} r="6" fill={m.hang === 1 ? "rgb(var(--gold))" : "rgb(var(--surface))"}
                        stroke="rgb(var(--tot) / 0.75)" strokeWidth="0.8" />
                      <text x={b.x} y={b.y + 2.4} textAnchor="middle" fontSize="7" fontWeight="600"
                        fill={m.hang === 1 ? "rgb(var(--gold-fg))" : "rgb(var(--tot-chu))"}>{m.hang}</text>
                    </g>
                  );
                })() : null}
                {trungNamIdx.has(i) && (() => {
                  const s = diem(i, 89);
                  return <circle cx={s.x} cy={s.y} r="2.6" fill="rgb(var(--moon))" pointerEvents="none" />;
                })()}
              </g>
            );
          })}
          {/* kim la bàn: quay về hướng đang chọn (0° = Bắc ở trên) */}
          <g style={{ transform: `rotate(${chonIdx * 45}deg)`, transformOrigin: "100px 100px", transformBox: "view-box" }}
            className="transition-transform duration-700 ease-out motion-reduce:transition-none" aria-hidden>
            <path d="M100 70 L104 100 L100 106 L96 100 Z" fill="rgb(var(--gold))" />
          </g>
          <circle cx="100" cy="100" r="22" fill="rgb(var(--surface))" stroke="rgb(var(--gold) / 0.6)" pointerEvents="none" />
          <text x="100" y="99" textAnchor="middle" fontSize="11" fontFamily="var(--font-display)" fill="rgb(var(--gold-chu))" pointerEvents="none">{quai}</text>
          <text x="100" y="109" textAnchor="middle" fontSize="5.4" fill="rgb(var(--fg-muted))" pointerEvents="none">{nhom}</text>
        </svg>
        <figcaption className="mt-2 flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs text-fg-muted">
          <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-sm bg-[rgb(var(--tot))]" /> {en ? "Favorable (1 = strongest)" : "Hướng tốt (số = thứ hạng)"}</span>
          <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-sm bg-[rgb(var(--chuy))]" /> {en ? "Weaker" : "Nên tránh"}</span>
          {trungNamIdx.size > 0 && <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-full bg-moon" /> {en ? `${namNay?.nam}: keep calm` : `Năm ${namNay?.nam}: nên giữ yên`}</span>}
        </figcaption>
      </figure>

      <div className="min-w-0">
        <ul className="flex flex-wrap gap-1.5" aria-label={en ? "Select direction" : "Chọn hướng"}>
          {xepHang.map((x) => {
            const idx = VI_TO_IDX[x.huong] ?? 0;
            const ten = nhanHuong(idx, x.huong);
            return (
              <li key={x.huong}>
                <button type="button" onClick={() => bam(idx, ten)} aria-pressed={idx === chonIdx}
                  className={cn("inline-flex min-h-9 items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
                    idx === chonIdx ? "btn-primary-v2 border-transparent" : x.cat ? "border-[rgb(var(--tot)/0.6)] bg-[rgb(var(--tot)/0.1)] text-[rgb(var(--tot-chu))]" : "border-[rgb(var(--chuy)/0.55)] bg-[rgb(var(--chuy)/0.1)] text-[rgb(var(--chuy-chu))]")}>
                  {x.hang ? <b className={idx === chonIdx ? undefined : "text-[rgb(var(--tot-chu))]"}>{x.hang}</b> : null} {ten}
                </button>
              </li>
            );
          })}
        </ul>
        {/* Vùng thông báo giữ nguyên (không đổi key) để trình đọc màn hình đọc nội dung mới; khối bên trong đổi key để chạy hiệu ứng. */}
        <div aria-live="polite">
        {h && (
          <div key={chonIdx} data-testid="la-ban-chi-tiet"
            className={cn("mt-3 rounded-2xl border p-4 motion-safe:animate-[muc-hien_0.35s_ease-out]", h.cat ? "the-tot" : "the-chuy")}>
            <p className="text-sm text-fg-faint">
              {en
                ? (h.hang ? `Favorable direction #${h.hang}` : h.cat ? "Favorable direction" : "Weaker direction")
                : (h.hang ? `Hướng tốt hạng ${h.hang}` : h.cat ? "Hướng tốt" : "Hướng nên tránh")}
            </p>
            <p className="mt-0.5 text-xl text-fg"><b>{nhanHuong(chonIdx, h.huong)}</b>{h.du_nien ? <> · <span className={cn("font-semibold", h.cat ? "text-[rgb(var(--tot-chu))]" : "text-[rgb(var(--chuy-chu))]")}>{h.du_nien}</span></> : null}</p>
            {h.mot_cau && <p className="mt-2 leading-relaxed text-fg">{h.mot_cau[0]!.toUpperCase() + h.mot_cau.slice(1)}.</p>}
            {h.dung && <p className="mt-1 text-sm text-fg-muted">{en ? (h.cat ? "Best for" : "Better suited for") : (h.cat ? "Hợp đặt" : "Nên để")}: {h.dung}.</p>}
            {h.do && h.son?.length ? (
              <p className="mt-2 text-sm text-fg-muted">
                {en
                  ? `Compass arc: ${so(h.do.tu, true)}° to ${so(h.do.den, true)}° (Three Mountains: ${h.son.join(", ")}).`
                  : `Trên la bàn: từ ${so(h.do.tu, false)}° đến ${so(h.do.den, false)}° (ba sơn ${h.son.join(", ")}).`}
              </p>
            ) : null}
            {trungNamIdx.has(chonIdx) && (
              <p className="mt-2 rounded-xl border border-moon/40 bg-moon/10 px-3 py-2 text-sm text-fg-muted">
                {en
                  ? `In ${namNay?.nam}, ${trungNamIdx.get(chonIdx)!.join(", ")} visits this sector: the direction remains favorable for you, just avoid heavy renovations or digging here this year.`
                  : `Năm ${namNay?.nam} có ${trungNamIdx.get(chonIdx)!.join(", ")} bay tới phía này: hướng vẫn tốt, chỉ nên giữ yên năm đó (tránh đào sửa, khởi công).`}
              </p>
            )}
            {h.sach?.han && (
              <details className="mt-3 text-sm">
                <summary className="cursor-pointer text-gold">{en ? "Classical text note" : "Sách xưa ghi"}</summary>
                <p className="mt-1.5 leading-relaxed text-fg-muted">{h.sach.y}</p>
                <p className="mt-1 border-l-2 border-gold/40 pl-3 text-fg-faint"><CauHan han={h.sach.han} am={h.sach.trich} /></p>
              </details>
            )}
            {!h.du_nien && !h.cat && (
              <p className="mt-2 text-sm text-fg-muted">
                {en ? `One of the four weaker directions for Kua ${quai}.` : `Một trong bốn hướng nên tránh của cung ${quai}.`}
              </p>
            )}
          </div>
        )}
        </div>
      </div>
    </div>
  );
}

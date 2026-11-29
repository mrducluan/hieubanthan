"use client";
// La bàn 8 hướng + vòng 24 Sơn (tải từ engine /api/phongthuy/tam-yeu/la-ban-24-son; web chỉ vẽ, không tự tính độ).
// Tô ngọc = hướng cát, chu sa nhạt = hướng hung (theo `huong_cat` engine trả). Bấm cung để xem chi tiết nhanh.
import { useEffect, useState } from "react";
import { useChuPT } from "@/components/huyen-hoc/chu-phong-thuy";
import { ghi } from "@/lib/do-luong";
import { son24DaCo, taiSon24, type MucSon24 } from "@/lib/la-ban-24-son";
import { taiVong120PhanKim, type Vong120PhanKim } from "@/lib/la-kinh/phan-kim";

const HUONG = ["Bắc", "Đông Bắc", "Đông", "Đông Nam", "Nam", "Tây Nam", "Tây", "Tây Bắc"];

function cung(i: number, r0: number, r1: number) {
  const a0 = ((i * 45 - 22.5 - 90) * Math.PI) / 180, a1 = ((i * 45 + 22.5 - 90) * Math.PI) / 180;
  const p = (r: number, a: number) => `${(100 + r * Math.cos(a)).toFixed(2)} ${(100 + r * Math.sin(a)).toFixed(2)}`;
  return `M ${p(r0, a0)} L ${p(r1, a0)} A ${r1} ${r1} 0 0 1 ${p(r1, a1)} L ${p(r0, a1)} A ${r0} ${r0} 0 0 0 ${p(r0, a0)} Z`;
}

export function LaBan({ quai, nhom, bang, huongCat }: { quai: string; nhom: string; bang: Record<string, string>; huongCat: string[] }) {
  // EN-ALL GĐ 5: mã (hướng, du niên, quái, nhóm) hiện qua tên Anh ở bản Anh; du niên ở ô chật dùng tên gọn ("Sheng Qi").
  const { c, en, huong, duNien, quai: tq, nhom: tn } = useChuPT();
  const [son24, setSon24] = useState<MucSon24[] | null>(() => son24DaCo());
  const [hien24, setHien24] = useState(true);
  const [vongPk, setVongPk] = useState<Vong120PhanKim | null>(null);
  const [hienPk, setHienPk] = useState(false);
  const [chon, setChon] = useState<string | null>(null);

  useEffect(() => {
    if (son24DaCo()) { setSon24(son24DaCo()); return; }
    let huy = false;
    taiSon24().then((ds) => { if (!huy && ds) setSon24(ds); });
    return () => { huy = true; };
  }, []);

  useEffect(() => {
    if (!hienPk && !chon) return;
    let huy = false;
    taiVong120PhanKim(en).then((v) => { if (!huy && v) setVongPk(v); });
    return () => { huy = true; };
  }, [hienPk, chon, en]);

  const bam = (h: string) => {
    setChon((cu) => (cu === h ? null : h));
    ghi("chart_interacted", { mo_dun: "phongthuy", kind: "la_ban_menh_quai", huong: h });
  };

  const sonTheoHuong = chon && son24 ? son24.filter((s) => s.phuong === chon) : [];
  const pkTheoHuong = chon && vongPk ? vongPk.son_24.filter((s) => s.phuong === chon) : [];

  return (
    <figure className="mx-auto w-full max-w-sm">
      <svg viewBox="0 0 200 200" role="group" aria-label={c("lb.aria", { quai: tq(quai) })} className="h-auto w-full select-none">
        {/* Vòng 120 Phân Kim ngoài rìa (chỉ vẽ dữ liệu engine trả từ La Kinh Thấu Giải 1823 khi người dùng bật) */}
        {hienPk && vongPk && (
          <g data-testid="vong-120-phan-kim">
            <circle cx="100" cy="100" r="99.4" fill="none" stroke="rgb(var(--gold) / 0.45)" strokeWidth="0.4" />
            {vongPk.phan_kim_120.map((pk) => {
              const a0 = ((pk.do_tu - 90) * Math.PI) / 180;
              const aTam = (((pk.do_tam ?? pk.do_tu + 1.5) - 90) * Math.PI) / 180;
              return (
                <g key={pk.chi_so_120}>
                  <line
                    x1={(100 + 95.2 * Math.cos(a0)).toFixed(2)} y1={(100 + 95.2 * Math.sin(a0)).toFixed(2)}
                    x2={(100 + 99.4 * Math.cos(a0)).toFixed(2)} y2={(100 + 99.4 * Math.sin(a0)).toFixed(2)}
                    stroke="rgb(var(--line) / 0.55)" strokeWidth="0.22" />
                  {pk.cat && (
                    <circle
                      cx={(100 + 97.3 * Math.cos(aTam)).toFixed(2)}
                      cy={(100 + 97.3 * Math.sin(aTam)).toFixed(2)}
                      r="0.72"
                      fill="rgb(var(--gold))" />
                  )}
                </g>
              );
            })}
          </g>
        )}
        {/* Vòng 24 Sơn ngoài cùng (chỉ vẽ khi dữ liệu từ engine đã sẵn sàng và đang bật) */}
        {hien24 && son24 && (
          <g data-testid="vong-24-son">
            <circle cx="100" cy="100" r={hienPk && vongPk ? "95" : "98"} fill="none" stroke="rgb(var(--gold) / 0.35)" strokeWidth="0.6" />
            {son24.map((s) => {
              const rN = hienPk && vongPk ? 95 : 98;
              const rC = hienPk && vongPk ? 89.2 : 91.2;
              const a = ((s.do_tam - 90) * Math.PI) / 180;
              const aBien = ((s.do_tu - 90) * Math.PI) / 180;
              const cat = huongCat.includes(s.phuong);
              // Nửa dưới vòng: lật thêm 180° để chữ không lộn ngược.
              const xoay = s.do_tam > 90 && s.do_tam < 270 ? s.do_tam + 180 : s.do_tam;
              return (
                <g key={s.son}>
                  <line
                    x1={(100 + 84 * Math.cos(aBien)).toFixed(2)} y1={(100 + 84 * Math.sin(aBien)).toFixed(2)}
                    x2={(100 + rN * Math.cos(aBien)).toFixed(2)} y2={(100 + rN * Math.sin(aBien)).toFixed(2)}
                    stroke="rgb(var(--line))" strokeWidth={s.stt % 3 === 0 ? "0.7" : "0.35"} />
                  <text
                    x={(100 + rC * Math.cos(a)).toFixed(2)} y={(100 + rC * Math.sin(a)).toFixed(2)}
                    textAnchor="middle" dominantBaseline="middle" fontSize={hienPk && vongPk ? "4.9" : "5.6"}
                    fill={cat ? "rgb(var(--jade))" : "rgb(var(--fg-faint))"}
                    transform={`rotate(${xoay} ${(100 + rC * Math.cos(a)).toFixed(2)} ${(100 + rC * Math.sin(a)).toFixed(2)})`}>
                    {en ? s.ky_hieu_han : s.son}
                  </text>
                </g>
              );
            })}
          </g>
        )}
        {HUONG.map((h, i) => {
          const cat = huongCat.includes(h);
          const a = ((i * 45 - 90) * Math.PI) / 180;
          const rNgoai = hien24 && son24 ? 83 : 96;
          const rChu = hien24 && son24 ? 62 : 76;
          const dangChon = chon === h;
          return (
            <g key={h} role="button" tabIndex={0} aria-pressed={dangChon} aria-label={c("lb.o_aria", { huong: huong(h), du_nien: duNien(bang[h]) })}
              className="cursor-pointer outline-none [&:focus-visible>path]:stroke-gold"
              onClick={() => bam(h)}
              onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); bam(h); } }}>
              <path d={cung(i, 36, rNgoai)} fill={cat ? "rgb(var(--jade) / 0.16)" : "rgb(var(--cinnabar) / 0.07)"}
                stroke={dangChon ? "rgb(var(--gold))" : "rgb(var(--line))"} strokeWidth={dangChon ? "1.4" : "0.6"}
                className="transition-[stroke,stroke-width] duration-200 motion-reduce:transition-none" />
              <text x={(100 + rChu * Math.cos(a)).toFixed(2)} y={(100 + rChu * Math.sin(a) - 3).toFixed(2)} textAnchor="middle" fontSize={hien24 && son24 ? "6.8" : "7.5"} fill="rgb(var(--fg))" pointerEvents="none">{huong(h)}</text>
              <text x={(100 + rChu * Math.cos(a)).toFixed(2)} y={(100 + rChu * Math.sin(a) + 6).toFixed(2)} textAnchor="middle" fontSize={hien24 && son24 ? "5.8" : "6.5"} pointerEvents="none"
                fill={cat ? "rgb(var(--jade))" : "rgb(var(--cinnabar))"}>{duNien(bang[h], true)}</text>
            </g>
          );
        })}
        <circle cx="100" cy="100" r="34" fill="rgb(var(--surface))" stroke="rgb(var(--gold) / 0.6)" />
        <text x="100" y="98" textAnchor="middle" fontSize="14" fontFamily="var(--font-display)" fill="rgb(var(--gold))">{tq(quai)}</text>
        <text x="100" y="110" textAnchor="middle" fontSize="6.2" fill="rgb(var(--fg-muted))">{tn(nhom)}</text>
      </svg>
      <figcaption className="mt-2 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-fg-muted">
        <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-sm bg-jade/40" />{` ${c("lb.cat")}`}</span>
        <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-sm bg-cinnabar/30" />{` ${c("lb.hung")}`}</span>
        {son24 && (
          <button type="button" onClick={() => setHien24((v) => !v)}
            className="rounded-full border border-line px-2 py-0.5 text-[11px] text-fg-muted hover:border-gold hover:text-fg">
            {c(hien24 ? "lb.an_24" : "lb.hien_24")}
          </button>
        )}
        {son24 && (
          <button type="button" data-testid="nut-120-phan-kim" onClick={() => setHienPk((v) => !v)}
            className="rounded-full border border-line px-2 py-0.5 text-[11px] text-fg-muted hover:border-gold hover:text-fg">
            {c(hienPk ? "lb.an_pk" : "lb.hien_pk")}
          </button>
        )}
      </figcaption>
      {chon && (
        <div className="mt-2 space-y-1 rounded-xl border border-line bg-surface/60 px-3 py-2 text-center text-xs text-fg-muted" aria-live="polite">
          <div>
            <b className="text-fg">{huong(chon)}</b> · <span className={huongCat.includes(chon) ? "text-jade" : "text-fg-muted"}>{duNien(bang[chon], false)}</span>
            {sonTheoHuong.length > 0 && (
              <span> · {c("lb.ba_son")}: {sonTheoHuong.map((s) => `${en ? s.ky_hieu_han : s.son} (${s.do_tam}°)`).join(", ")}</span>
            )}
          </div>
          {pkTheoHuong.length > 0 && (
            <div className="text-[11px] text-fg-faint" data-testid="chi-tiet-phan-kim-huong">
              <span className="text-gold">{c("lb.vuong_tuong")}:</span>{" "}
              {pkTheoHuong.map((s) => {
                const haiCat = s.phan_kim_5.filter((p) => p.cat).map((p) => p.ky_hieu_han).join(" · ");
                return `${s.son_hien} [${s.chinh_ngu_hanh}: ${haiCat}]`;
              }).join(" | ")}
            </div>
          )}
        </div>
      )}
    </figure>
  );
}

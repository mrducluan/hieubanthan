"use client";
// UI-CT4 ý 3 — vòng sao thu nhỏ đi theo khi đọc. Người đọc chọn một hành tinh hay một cặp góc chiếu ở phần dưới trang
// (khí chất, cung mạnh yếu, lưới góc chiếu, chu kỳ đời) — xa vòng lớn — thì vòng nhỏ nổi ở góc màn hình: kim quét tới đúng
// hành tinh, chấm sáng toả quầng, cặp góc chiếu kéo dây và một đốm sáng chạy giữa hai đầu. Chỉ VẼ kinh độ engine trả
// (cùng quy ước vòng lớn: Cung Mọc ở 9 giờ, hoàng đạo ngược chiều kim đồng hồ). Tắt mọi chuyển động khi máy bật giảm
// chuyển động. Điện thoại: tự thu thành nút tròn sau vài giây để không che chữ; chạm là mở lại.
import { D } from "@/components/khung/cau";
import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Maximize2, Orbit, X } from "lucide-react";
import { CUNG_12, MAU_GOC, doiGocSvg, quatVanh, toaDo, type GocChieuBieuDo, type HanhTinhBieuDo } from "./BanDoSaoSvg";
import { KyHieuCung, MAU_NGUYEN_TO, NGUYEN_TO_CUNG, kyChu } from "./KyHieuCung";

const C = 100; // tâm viewBox 200×200
const R_NGOAI = 96, R_CUNG = 78, R_HT = 64;
const SAO_NEN = [[38, 52], [150, 40], [164, 132], [52, 150], [118, 168], [30, 104], [176, 86], [92, 28]] as const;

export function VongSaoNho({ hienRa, hanhTinh, ascKinhDo, mcKinhDo, chon, cap, tinhChatCap, nhanCap, en, onXemVongLon, onDong }: {
  hienRa: boolean;
  hanhTinh: HanhTinhBieuDo[];
  ascKinhDo: number | null;
  mcKinhDo?: number | null;
  chon: string | null;
  cap: [string, string] | null;
  tinhChatCap?: GocChieuBieuDo["tinh_chat"] | null;
  nhanCap?: string | null;
  en: boolean;
  onXemVongLon: () => void;
  onDong: () => void;
}) {
  const giam = useReducedMotion();
  const goc0 = ascKinhDo ?? 0;
  // Điện thoại (< 640px): mở ra khi vừa chọn, ~7 giây sau tự thu thành nút tròn; chọn cái khác thì mở lại.
  const [thu, setThu] = useState(false);
  const khoaChon = cap ? cap.join("|") : chon ?? "";
  useEffect(() => {
    setThu(false);
    if (!hienRa || typeof window === "undefined" || !window.matchMedia?.("(max-width: 639px)").matches) return;
    const h = setTimeout(() => setThu(true), 7000);
    return () => clearTimeout(h);
  }, [khoaChon, hienRa]);

  const diem = useMemo(() => hanhTinh.map((p) => {
    const g = doiGocSvg(p.kinh_do, goc0);
    return { ...p, g, ...toaDo(C, C, R_HT, g) };
  }), [hanhTinh, goc0]);
  const cungs = useMemo(() => CUNG_12.map((c, i) => {
    const a1 = doiGocSvg(i * 30, goc0), a2 = doiGocSvg(i * 30 + 30, goc0);
    const giua = toaDo(C, C, (R_NGOAI + R_CUNG) / 2, doiGocSvg(i * 30 + 15, goc0));
    return { ...c, d: quatVanh(C, C, R_CUNG, R_NGOAI, a1, a2), giua, mau: MAU_NGUYEN_TO[NGUYEN_TO_CUNG[c.ma]!] };
  }), [goc0]);

  // Hai trục (Cung Mọc, Thiên Đỉnh) cũng là một đầu của góc chiếu: thêm làm điểm để cặp "Mặt Trời — Cung Mọc" có đủ hai đầu.
  const diemTruc = useMemo(() => {
    const ds: (typeof diem)[number][] = [];
    for (const [ma, kd, ky, ten] of [["asc", ascKinhDo, "AC", en ? D("Ascendant") : "Cung Mọc"], ["mc", mcKinhDo, "MC", en ? D("Midheaven") : "Thiên Đỉnh"]] as const) {
      if (kd == null) continue;
      const g = doiGocSvg(kd, goc0);
      ds.push({ ...(hanhTinh[0] as HanhTinhBieuDo), ma, ten, ky_hieu: ky, kinh_do: kd, cung_ten: "", do_cung: 0, nghich_hanh: false, g, ...toaDo(C, C, R_HT, g) });
    }
    return ds;
  }, [ascKinhDo, mcKinhDo, goc0, en, hanhTinh]);
  const nhan = cap ? cap : chon ? [chon] : [];
  const sang = nhan.map((m) => diem.find((p) => p.ma === m) ?? diemTruc.find((p) => p.ma === m)).filter((p): p is (typeof diem)[number] => p != null);
  const chinh = sang[0];
  const mauDay = tinhChatCap ? MAU_GOC[tinhChatCap] : "rgb(var(--gold))";
  // Kim quét chỉ về hành tinh chính (đầu cặp): góc SVG → độ xoay của nhóm kim vẽ hướng 0° (3 giờ).
  const gocKim = chinh?.g ?? 180;
  const nhanChu = cap && sang.length === 2
    ? sang.map((p) => (p.ma === "asc" || p.ma === "mc" ? p.ten : `${kyChu(p.ky_hieu)} ${p.ten}`)).join(" — ")
    : chinh ? `${kyChu(chinh.ky_hieu)} ${chinh.ten}` : "";
  const dongPhu = cap ? (nhanCap ?? "") : chinh ? `${chinh.cung_ten} ${String(chinh.do_cung).replace(".", en ? "." : ",")}°` : "";
  const tg = (s: number) => (giam ? { duration: 0 } : { duration: s });

  // Gắn thẳng vào <body>: phần tử cha có backdrop-filter / transform làm `position: fixed` bám theo cha thay vì màn hình.
  const [gan, setGan] = useState(false);
  useEffect(() => setGan(true), []);
  if (!gan) return null;
  return createPortal(
    <AnimatePresence>
      {hienRa && chinh && (
        <motion.div
          key="vong-sao-nho"
          role="complementary"
          aria-label={en ? D("Mini chart: where this sits on your wheel") : "Vòng sao thu nhỏ: chỗ đang chọn nằm đâu trên vòng"}
          data-testid="ct-vong-sao-nho"
          initial={giam ? { opacity: 0 } : { opacity: 0, scale: 0.55, y: 28, rotate: -8 }}
          animate={{ opacity: 1, scale: 1, y: 0, rotate: 0 }}
          exit={giam ? { opacity: 0 } : { opacity: 0, scale: 0.6, y: 24 }}
          transition={giam ? { duration: 0 } : { type: "spring", stiffness: 260, damping: 22 }}
          style={{ transformOrigin: "100% 100%" }}
          className="fixed bottom-24 right-3 z-30 print:hidden lg:bottom-6 lg:right-6"
        >
          {thu ? (
            <button
              type="button"
              onClick={() => setThu(false)}
              aria-label={en ? D("Open the mini chart") : "Mở vòng sao thu nhỏ"}
              className="relative grid size-14 place-items-center rounded-full border border-gold/60 bg-surface text-gold shadow-lg"
            >
              {!giam && <span aria-hidden className="absolute inset-0 animate-ping rounded-full border border-gold/50" />}
              <Orbit className="size-6" aria-hidden />
            </button>
          ) : (
            <div className="w-[11.5rem] overflow-hidden rounded-2xl border border-gold/50 bg-surface/95 p-2.5 shadow-[0_18px_44px_-14px_rgb(var(--gold)/0.55)] backdrop-blur sm:w-[15rem] sm:p-3">
              <div className="flex items-center justify-between gap-2">
                <p className="eyebrow whitespace-nowrap !text-[0.6875rem] !tracking-[0.1em] !text-gold">{en ? D("On your wheel") : "Trên vòng của bạn"}</p>
                <button
                  type="button"
                  onClick={onDong}
                  aria-label={en ? D("Close the mini chart") : "Đóng vòng sao thu nhỏ"}
                  className="vung-cham -mr-1 grid size-7 place-items-center rounded-full text-fg-muted hover:bg-bg/60 hover:text-fg"
                >
                  <X className="size-4" aria-hidden />
                </button>
              </div>

              <svg viewBox="0 0 200 200" className="mt-1 h-auto w-full" role="img" aria-label={`${nhanChu} ${dongPhu}`.trim()}>
                <defs>
                  <radialGradient id="vsn-nen" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="rgb(var(--gold) / 0.22)" />
                    <stop offset="70%" stopColor="rgb(var(--surface) / 0.95)" />
                    <stop offset="100%" stopColor="rgb(var(--surface-2))" />
                  </radialGradient>
                  <linearGradient id="vsn-kim" x1="0" x2="1" y1="0" y2="0">
                    <stop offset="0%" stopColor="rgb(var(--gold) / 0)" />
                    <stop offset="100%" stopColor="rgb(var(--gold) / 0.55)" />
                  </linearGradient>
                </defs>
                <circle cx={C} cy={C} r={R_NGOAI} fill="url(#vsn-nen)" />
                {cungs.map((c, i) => (
                  <motion.path
                    key={c.ma} d={c.d} fill={c.mau} fillOpacity={0.16} stroke="rgb(var(--line))" strokeWidth={0.6}
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={giam ? { duration: 0 } : { delay: 0.04 * i, duration: 0.3 }}
                  />
                ))}
                {cungs.map((c) => <KyHieuCung key={`k-${c.ma}`} ma={c.ma} x={c.giua.x} y={c.giua.y} co={10} mau={c.mau} />)}
                <circle cx={C} cy={C} r={R_CUNG} fill="none" stroke="rgb(var(--gold) / 0.45)" strokeWidth={0.8} />
                {/* Sao lấp lánh nền: trang trí, không mang dữ liệu */}
                {SAO_NEN.map(([x, y], i) => (
                  <motion.circle
                    key={`s${i}`} cx={x} cy={y} r={0.9} fill="rgb(var(--gold))"
                    animate={giam ? { opacity: 0.4 } : { opacity: [0.15, 0.8, 0.15] }}
                    transition={giam ? { duration: 0 } : { duration: 2.4 + (i % 3) * 0.7, repeat: Infinity, delay: i * 0.3 }}
                  />
                ))}
                {/* Cung Mọc ở 9 giờ */}
                <text x={C - R_CUNG + 9} y={C + 3} fontSize={8} fontWeight={700} fill="rgb(var(--gold-chu))">AC</text>

                {/* Kim quét: quay (lò xo) tới hành tinh đang chọn */}
                <motion.g
                  initial={{ rotate: giam ? gocKim : gocKim - 140 }}
                  animate={{ rotate: gocKim }}
                  transition={giam ? { duration: 0 } : { type: "spring", stiffness: 70, damping: 14 }}
                  style={{ transformBox: "view-box", originX: "50%", originY: "50%" }}
                >
                  <path d={`M${C} ${C} L${C + R_HT + 6} ${C - 9} A ${R_HT + 6} ${R_HT + 6} 0 0 1 ${C + R_HT + 6} ${C + 9} Z`} fill="url(#vsn-kim)" opacity={cap ? 0.35 : 0.8} />
                  <line x1={C} y1={C} x2={C + R_HT - 6} y2={C} stroke="rgb(var(--gold))" strokeWidth={1.4} strokeLinecap="round" />
                </motion.g>
                <circle cx={C} cy={C} r={3} fill="rgb(var(--gold))" />

                {/* Mọi hành tinh: chấm nhỏ */}
                {diem.map((p) => (
                  <circle key={p.ma} cx={p.x} cy={p.y} r={2.4} fill="rgb(var(--fg-muted) / 0.55)" />
                ))}

                {/* Cặp góc chiếu: dây kéo dần + đốm sáng chạy qua lại */}
                {cap && sang.length === 2 && (
                  <g key={`cap-${khoaChon}`}>
                    <motion.line
                      x1={sang[0]!.x} y1={sang[0]!.y} x2={sang[1]!.x} y2={sang[1]!.y}
                      stroke={mauDay} strokeWidth={2} strokeLinecap="round"
                      initial={{ pathLength: giam ? 1 : 0 }} animate={{ pathLength: 1 }} transition={tg(0.7)}
                    />
                    {!giam && (
                      <motion.circle
                        r={2.6} fill={mauDay}
                        initial={{ cx: sang[0]!.x, cy: sang[0]!.y }}
                        animate={{ cx: [sang[0]!.x, sang[1]!.x], cy: [sang[0]!.y, sang[1]!.y] }}
                        transition={{ duration: 1.6, repeat: Infinity, repeatType: "reverse", ease: "easeInOut", delay: 0.7 }}
                      />
                    )}
                  </g>
                )}

                {/* Hành tinh đang sáng: quầng toả + chấm lớn có ký hiệu */}
                {sang.map((p, i) => (
                  <g key={`sang-${p.ma}-${khoaChon}`}>
                    {!giam && (
                      <motion.circle
                        cx={p.x} cy={p.y} r={7} fill="none" stroke="rgb(var(--gold))" strokeWidth={1.5}
                        initial={{ scale: 1, opacity: 0.8 }} animate={{ scale: 2.6, opacity: 0 }}
                        transition={{ duration: 1.8, repeat: Infinity, delay: i * 0.4, ease: "easeOut" }}
                        style={{ originX: 0.5, originY: 0.5 }}
                      />
                    )}
                    <motion.circle
                      cx={p.x} cy={p.y} r={8.5} fill="rgb(var(--gold))"
                      initial={{ scale: giam ? 1 : 0 }} animate={{ scale: 1 }}
                      transition={giam ? { duration: 0 } : { type: "spring", stiffness: 380, damping: 16, delay: 0.35 + i * 0.15 }}
                      style={{ originX: 0.5, originY: 0.5 }}
                    />
                    <text x={p.x} y={p.y + (p.ma === "asc" || p.ma === "mc" ? 2.4 : 3.6)} textAnchor="middle" fontSize={p.ma === "asc" || p.ma === "mc" ? 6.5 : 10} fontWeight={700} fill="rgb(var(--gold-fg, 42 27 0))" aria-hidden>
                      {kyChu(p.ky_hieu)}
                    </text>
                  </g>
                ))}
              </svg>

              <AnimatePresence mode="wait">
                <motion.div
                  key={khoaChon}
                  initial={giam ? { opacity: 1 } : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={giam ? { opacity: 1 } : { opacity: 0, y: -4 }}
                  transition={tg(0.25)}
                  className="mt-1 text-center"
                >
                  <p className="text-sm font-semibold leading-snug text-fg">{nhanChu}</p>
                  {dongPhu && <p className="text-xs text-gold">{dongPhu}</p>}
                </motion.div>
              </AnimatePresence>

              <button
                type="button"
                data-testid="ct-xem-tren-vong"
                onClick={onXemVongLon}
                className="mt-2 inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-xl border border-gold/50 bg-gold/10 px-3 text-xs font-semibold text-gold hover:bg-gold/20"
              >
                <Maximize2 className="size-3.5" aria-hidden />
                {en ? D("See it on the big wheel") : "Xem trên vòng lớn"}
              </button>
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

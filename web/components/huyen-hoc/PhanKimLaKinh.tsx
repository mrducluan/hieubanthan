"use client";
// LK-2 — "Chi tiết theo la kinh cổ": phân số / phân kim (La Kinh Thấu Giải, phái Tam Hợp) của TOẠ một hướng đã đo.
// Gập sẵn; chỉ gọi engine khi người dùng mở. Web chỉ vẽ — engine tra ô, tính khoảng sai số, soạn lời.
// `saiSo` theo cách đo (la bàn điện thoại ≥ 3°, ảnh vệ tinh hai điểm ~1°); số gõ tay: người dùng tự xác nhận nguồn chính xác.
import { useEffect, useState } from "react";
import { useChuPT } from "@/components/huyen-hoc/chu-phong-thuy";
import { ghi } from "@/lib/do-luong";
import { urlTheoNgonNgu } from "@/lib/ngon-ngu";
import { tenTheo, type TenHien } from "@/lib/ten-hien";
import { VanTron } from "@/components/huyen-hoc/CauHan";

interface OPhanKim { son: string; o: number; can: string; chi: string; can_han: string; chi_han: string; loai_han: string; cat: boolean; nhan: string; ten_loai: string }
export interface KetQuaPhanKim {
  son: string; lech: number; phan: number; sai_so: number; chac: boolean; tom: string; can_chinh_xac?: string;
  o?: OPhanKim; cac_o: OPhanKim[]; thuoc: OPhanKim[];
  giai_thich: { phan_so: string; phan_kim: string; phai: string; dung_khi: string };
  sach?: string[];
  /** Bản Anh: tên hiển thị của mã sơn / can / chi (kb/ten.KHOA_MA). */
  ten_hien?: TenHien;
}

/** `keo` = kéo mặt la bàn trên màn hình: căn bằng mắt, không phải số đọc từ bản vẽ / la kinh → không có ô "tôi lấy từ bản
 *  vẽ" (±1°) như số gõ tay (RS-5). */
export type CachDo = "cam_bien" | "ban_do" | "nhap_tay" | "keo";

/** Sự kiện trang: bộ đo hướng (trang Phong thuỷ) mở sẵn cách lấy hướng từ ảnh vệ tinh / hai điểm bản đồ và cuộn tới đó. */
export const SU_KIEN_DO_BAN_DO = "hbt:do-huong-ban-do";

export function PhanKimLaKinh({ doHuong, saiSo, cachDo, doChinhXac = false }: {
  doHuong: number; saiSo: number; cachDo: CachDo;
  /** Có bộ đo hướng trên cùng trang → khi chưa chốt được ô, hiện nút mở cách đo bằng ảnh vệ tinh (thay vì chỉ khuyên bằng chữ). */
  doChinhXac?: boolean;
}) {
  const { c, en } = useChuPT();
  const [mo, setMo] = useState(false);
  const [banVe, setBanVe] = useState(false);
  const [kq, setKq] = useState<KetQuaPhanKim | null>(null);
  const [loi, setLoi] = useState(false);
  const ss = cachDo === "nhap_tay" && banVe ? 1 : saiSo;

  useEffect(() => { setBanVe(false); }, [doHuong]);
  useEffect(() => {
    if (!mo) return;
    let huy = false;
    setLoi(false);
    fetch(urlTheoNgonNgu(`/api/phongthuy/la-kinh-phan-kim?do_huong=${doHuong}&sai_so_do=${ss}`))
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error("pk"))))
      .then((d: KetQuaPhanKim) => { if (!huy) setKq(d); })
      .catch(() => { if (!huy) { setKq(null); setLoi(true); } });
    return () => { huy = true; };
  }, [mo, doHuong, ss]);

  return (
    <details className="rounded-xl border border-line/70 bg-surface/40 p-3.5 text-sm" data-testid="phan-kim"
      onToggle={(e) => {
        const m = (e.currentTarget as HTMLDetailsElement).open;
        setMo(m);
        if (m) ghi("chart_interacted", { mo_dun: "phongthuy", kind: "phan_kim_mo", cach: cachDo });
      }}>
      <summary className="flex min-h-[40px] cursor-pointer list-none items-center justify-between gap-3 font-medium text-fg">
        {c("dh.pk_mo")} <span aria-hidden className="text-gold">⌄</span>
      </summary>
      {mo && !kq && !loi && <p className="mt-2 text-fg-muted">{c("dh.pk_dang_tai")}</p>}
      {loi && <p className="mt-2 text-fg-muted">{c("dh.pk_loi")}</p>}
      {mo && kq && (
        <div className="mt-2 space-y-3" data-testid="phan-kim-noi-dung">
          <p className="text-fg" data-testid="phan-kim-tom">{kq.tom}</p>
          {kq.can_chinh_xac && <p className="text-fg-muted">{kq.can_chinh_xac}</p>}
          {!kq.chac && doChinhXac && (
            <button type="button" data-testid="phan-kim-do-ve-tinh"
              className="inline-flex min-h-10 items-center rounded-full border border-gold/60 px-3.5 text-xs text-fg hover:bg-gold/10"
              onClick={() => {
                ghi("chart_interacted", { mo_dun: "phongthuy", kind: "phan_kim_do_ve_tinh", cach: cachDo });
                window.dispatchEvent(new Event(SU_KIEN_DO_BAN_DO));
              }}>
              {c("dh.pk_do_ve_tinh")}
            </button>
          )}
          {cachDo === "nhap_tay" && (
            <label className="inline-flex min-h-[36px] items-center gap-2 text-xs text-fg">
              <input type="checkbox" checked={banVe} onChange={(e) => setBanVe(e.target.checked)} data-testid="phan-kim-ban-ve" />
              {c("dh.pk_ban_ve")}
            </label>
          )}
          <ThuocSon kq={kq} en={en} c={c} />
          <details className="text-xs text-fg-muted">
            <summary className="min-h-[36px] cursor-pointer py-1 text-fg">{c("dh.pk_vi_sao")}</summary>
            <div className="mt-1 space-y-1.5">
              <p>{kq.giai_thich.phan_so}</p>
              <p>{kq.giai_thich.phan_kim}</p>
              <p>{kq.giai_thich.phai}</p>
              <p>{kq.giai_thich.dung_khi}</p>
              {kq.sach?.map((s) => <p key={s} className="border-l-2 border-gold/40 pl-2 text-fg-faint"><VanTron text={s} /></p>)}
            </div>
          </details>
        </div>
      )}
    </details>
  );
}

/** Thước 15° của sơn toạ: 10 phần (1,5°), 5 ô phân kim (3°), vạch ±3° / ±4,5°, vạch toạ, dải sai số. Chỉ vẽ số engine trả. */
function ThuocSon({ kq, en, c }: { kq: KetQuaPhanKim; en: boolean; c: (k: string, v?: Record<string, string>) => string }) {
  if (kq.thuoc.length !== 5) return null;
  const W = 300, x0 = 10, w = 280;
  const x = (lech: number) => x0 + ((Math.max(-7.5, Math.min(7.5, lech)) + 7.5) / 15) * w;
  const tn = tenTheo(kq.ten_hien, en);
  const tenSon = tn("son", kq.son);
  return (
    <figure className="max-w-md space-y-1" data-testid="phan-kim-thuoc">
      <svg viewBox={`0 0 ${W} 74`} className="block h-auto w-full" role="img" aria-label={c("dh.pk_thuoc_aria", { son: tenSon })}>
        <rect x={x(kq.lech - kq.sai_so)} y={8} width={Math.max(2, x(kq.lech + kq.sai_so) - x(kq.lech - kq.sai_so))} height={50}
          fill="rgb(var(--gold) / 0.12)" />
        {kq.thuoc.map((o, i) => {
          const xo = x0 + (i * w) / 5;
          const dang = kq.chac && kq.o?.o === o.o;
          return (
            <g key={o.o}>
              <rect x={xo + 1} y={22} width={w / 5 - 2} height={30} rx={4}
                fill={o.cat ? "rgb(var(--jade) / 0.18)" : "rgb(var(--surface-2) / 0.7)"}
                stroke={dang ? "rgb(var(--gold))" : "rgb(var(--line))"} strokeWidth={dang ? 1.6 : 0.7} />
              <text x={xo + w / 10} y={35} textAnchor="middle" fontSize="9.5" fill="rgb(var(--fg))" lang="zh-Hant">{o.can_han}{o.chi_han}</text>
              <text x={xo + w / 10} y={47} textAnchor="middle" fontSize="7.4" fill="rgb(var(--fg-muted))">
                {`${tn("can", o.can)} ${tn("chi", o.chi)}`}
              </text>
            </g>
          );
        })}
        {Array.from({ length: 11 }, (_, i) => (
          <line key={i} x1={x0 + (i * w) / 10} x2={x0 + (i * w) / 10} y1={14} y2={20} stroke="rgb(var(--fg-faint))" strokeWidth={0.6} />
        ))}
        {[-4.5, -3, 3, 4.5].map((v) => (
          <g key={v} stroke="rgb(var(--fg-faint))" strokeWidth={0.6} strokeDasharray="2 2">
            <line x1={x(v)} x2={x(v)} y1={10} y2={21} />
            <line x1={x(v)} x2={x(v)} y1={53} y2={60} />
          </g>
        ))}
        <text x={x(3)} y={68} textAnchor="middle" fontSize="7" fill="rgb(var(--fg-faint))">{c("dh.pk_nhi_bat")}</text>
        <text x={x(-4.5)} y={68} textAnchor="middle" fontSize="7" fill="rgb(var(--fg-faint))">{c("dh.pk_tam_that")}</text>
        {/* Vạch toạ: hai đoạn trên / dưới hàng ô để không đè chữ can chi; tam giác chỉ xuống ô. */}
        <line x1={x(kq.lech)} x2={x(kq.lech)} y1={4} y2={21} stroke="rgb(var(--gold))" strokeWidth={1.8} />
        <path d={`M ${x(kq.lech) - 3.5} 17 L ${x(kq.lech) + 3.5} 17 L ${x(kq.lech)} 22 Z`} fill="rgb(var(--gold))" />
        <line x1={x(kq.lech)} x2={x(kq.lech)} y1={53} y2={60} stroke="rgb(var(--gold))" strokeWidth={1.8} />
      </svg>
      <figcaption className="text-[11px] text-fg-faint">{c("dh.pk_chu_thich")}</figcaption>
    </figure>
  );
}

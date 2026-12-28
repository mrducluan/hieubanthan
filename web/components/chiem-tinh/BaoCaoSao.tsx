"use client";
// CT-DB — "Báo cáo chiêm tinh" dưới bản đồ sao: lịch nhịp 12 tháng × các mảng đời sống, chuỗi chủ tinh từng mảng, dòng
// thời gian các mốc hành tinh chậm chạm điểm gốc, vòng năm hạn (profection), Điểm Phúc, phân bố 12 nhà + cân bằng góc chiếu.
// Chỉ VẼ số và lời engine trả (`/api/chiem-tinh/du-bao`) — web không tính nhịp, nhà, hay mốc nào. Màu không đỏ:
// "Mở rộng" ngọc, "Sắp xếp lại" hổ phách (cần lưu ý, VH-1). Chuyển động tắt khi máy bật giảm chuyển động.
import { D, maHien, keNgang } from "@/components/khung/cau";
import { localeCua } from "@/lib/dinh-dang";
import { useEffect, useMemo, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight, CalendarRange, Coins, Compass, Sparkles } from "lucide-react";
import { ghi } from "@/lib/do-luong";
import { urlTheoNgonNgu } from "@/lib/ngon-ngu";
import { cn } from "@/lib/utils";
import { kyChu } from "./KyHieuCung";
import { MAU_GOC } from "./BanDoSaoSvg";

type Nhip = "mo_rong" | "sap_xep" | "hai_mat" | "tieu_diem" | "binh";
type TinhChat = "thuan_nhip" | "co_xat_truong_thanh" | "hoi_tu";
interface ViTriCham { cung_ten: string; do_cung: number; nha: number | null; nghich_hanh: boolean; y?: string | null }
/** CT-NT: một tín hiệu riêng của tháng — engine soạn đủ Điểm tốt · Cần lưu ý · Việc nên làm, web chỉ vẽ. */
interface TinHieu { ma: string; loai: "mo" | "siet" | "tieu_diem"; nhan: string; mo_dau: string; tot: string | null; luu_y: string | null; viec: string | null }
/** CT-NT: Mộc tinh / Thổ tinh nằm lâu trong một nhà của mảng — nền của cả giai đoạn, không phải nhịp tháng. */
interface Nen { hanh_tinh: string; ky_hieu: string; nha: number; loai: "mo" | "siet"; tu_thang: string; den_thang: string; ca_giai_doan: boolean; tieu_de: string; khoang: string; y: string }
interface Thang { thang: string; moc_tinh: ViTriCham; tho_tinh: ViTriCham; nhip: Record<string, Nhip>; ly_do: Record<string, string[]>; tin_hieu?: Record<string, TinHieu[]> }
interface Cham {
  transit: string; natal: string; loai: string; ngay: string[]; thang: string[]; tinh_chat: TinhChat;
  ten_transit: string; ky_transit: string; ten_natal: string; ky_natal: string; ten_loai: string; chu_de: string[]; y_diem: string; loi: string;
}
interface ChuDe {
  ma: string; ten: string; mo_ta: string; nha: number[];
  goc: { nha: number; ten_nha: string; cung_ten: string; chu_tinh_ten: string; chu_tinh_ky: string; chu_tinh_cung_ten: string; chu_tinh_nha: number | null; loi: string }[];
  trong_nha: { nha: number; hanh_tinh: { ma: string; ten: string; ky_hieu: string }[]; loi: string }[];
  sao: { ma: string; ten: string; ky_hieu: string; cung_ten: string; nha: number | null; loi: string }[];
  thang_mo_rong: string[]; thang_sap_xep: string[]; viec: string[]; ranh_gioi: string; can_gio: string | null; nen?: Nen[];
}
export interface KetQuaDuBao {
  chuyen_huong_tuoi?: { thong_bao: string };
  ngay_xem: string;
  co_gio_sinh: boolean;
  nhip: Partial<Record<Nhip, { ten: string; y: string }>>;
  nhan?: { nhan_tot: string; nhan_luu_y: string; nhan_viec: string; nen_giai_thich: string };
  tong_quan: {
    ban_cau: null | { tren: number; duoi: number; dong: number; tay: number; theo_nha: { so: number; ten_nha: string; hanh_tinh: { ma: string; ky_hieu: string; ten: string }[] }[]; loi: string[] };
    goc_chieu: { thuan_nhip: number; co_xat_truong_thanh: number; hoi_tu: number; loi: string };
  };
  chu_de: ChuDe[];
  nam_toi: { thang: Thang[]; cham: Cham[] };
  nam_han: { gioi_thieu: string; can_gio?: string; tuoi?: number; nha?: number; cung_ten?: string; chu_tinh_ten?: string; chu_tinh_ky?: string; ten_nha?: string; loi?: string; chu_nam?: string; tiep?: string; tu_ngay?: string; den_ngay?: string };
  diem_phuc: { gioi_thieu: string; can_gio?: string; cung_ten?: string; do_cung?: number; nha?: number | null; chu_tinh_ten?: string; loi?: string; cach_tinh?: string; ranh_gioi?: string };
}

const MAU_NHIP: Record<Nhip, string> = {
  mo_rong: "rgb(var(--jade) / 0.75)",
  sap_xep: "rgb(var(--chuy) / 0.75)",
  hai_mat: "linear-gradient(135deg, rgb(var(--jade) / 0.75) 0 50%, rgb(var(--chuy) / 0.75) 50% 100%)",
  tieu_diem: "rgb(var(--gold) / 0.5)",
  binh: "rgb(var(--surface-2))",
};
const CHU_NHIP: Record<Nhip, string> = {
  mo_rong: "text-jade", sap_xep: "text-[rgb(var(--chuy-chu))]", hai_mat: "text-[rgb(var(--chuy-chu))]", tieu_diem: "text-gold", binh: "text-fg-muted",
};
const ICON_CHU_DE: Record<string, string> = { tien_bac: "♃︎", cong_viec: "♑︎", tinh_cam: "♀︎", gia_dinh: "☽︎", hoc_xa: "☿︎", suc_khoe: "☉︎" };

function nhanThang(t: string, en: boolean): string {
  const [y, m] = t.split("-");
  if (en && maHien() !== "en") return new Date(Number(y), Number(m) - 1, 1).toLocaleDateString(localeCua(maHien()), { year: "2-digit", month: "short" });
  if (en) return new Date(Number(y), Number(m) - 1, 1).toLocaleString(localeCua(maHien()), { month: "short" }) + ` ’${y!.slice(2)}`;
  return `T${Number(m)}/${y!.slice(2)}`;
}
function ngayDep(iso: string, en: boolean): string {
  const d = new Date(`${iso}T12:00:00Z`);
  return en ? d.toLocaleDateString(localeCua(maHien()), { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" })
    : `${d.getUTCDate()}/${d.getUTCMonth() + 1}/${d.getUTCFullYear()}`;
}

function Khoi({ children, className, tinh, id }: { children: React.ReactNode; className?: string; tinh: boolean; id?: string }) {
  return (
    <motion.section
      id={id}
      className={cn("rounded-2xl border border-line/80 bg-surface/40 p-5 sm:p-6", className)}
      initial={tinh ? false : { opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.45, ease: "easeOut" }}
    >
      {children}
    </motion.section>
  );
}

function TieuDe({ nho, lon, icon }: { nho: string; lon: string; icon?: React.ReactNode }) {
  return (
    <div className="mb-4">
      <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-gold">{icon}{nho}</p>
      <h3 className="mt-1 font-serif text-lg text-fg">{lon}</h3>
    </div>
  );
}

/** 1 — Lịch nhịp 12 tháng × các mảng (bản đồ nhiệt; CT-NT: nền cả giai đoạn tách khỏi nhịp tháng), bấm ô để xem vì sao. */
function LichNhip({ kq, en, tinh }: { kq: KetQuaDuBao; en: boolean; tinh: boolean }) {
  const thang = kq.nam_toi.thang;
  const [chon, setChon] = useState<{ cd: string; i: number } | null>(() => {
    const i = thang.findIndex((t) => Object.values(t.nhip).some((n) => n !== "binh"));
    const cd = i >= 0 ? (Object.entries(thang[i]!.nhip).find(([, n]) => n !== "binh")?.[0] ?? "tien_bac") : "tien_bac";
    return { cd, i: Math.max(0, i) };
  });
  const t = chon ? thang[chon.i] : null;
  const cd = chon ? kq.chu_de.find((c) => c.ma === chon.cd) : null;
  const chamThang = t && cd ? kq.nam_toi.cham.filter((c) => c.thang.includes(t.thang) && c.chu_de.includes(cd.ma)) : [];
  const tinHieu = t && cd ? t.tin_hieu?.[cd.ma] : undefined;
  const nenO = (c: ChuDe, th: string) => (c.nen ?? []).filter((n) => n.tu_thang <= th && th <= n.den_thang);
  // Một dải nền có thể thuộc hai mảng (vd nhà 6: công việc + sức khoẻ) → gộp một dòng, kể tên các mảng.
  const nenGop = new Map<string, { n: Nen; mang: string[] }>();
  for (const c of kq.chu_de) for (const n of c.nen ?? []) {
    const k = `${n.hanh_tinh}.${n.nha}.${n.tu_thang}`;
    const o = nenGop.get(k) ?? { n, mang: [] };
    o.mang.push(c.ten);
    nenGop.set(k, o);
  }
  return (
    <Khoi tinh={tinh} id="ct-lich-nhip">
      <TieuDe icon={<CalendarRange className="size-3.5" aria-hidden />} nho={en ? D("Next 12 months") : "12 tháng tới"} lon={en ? D("Monthly rhythm across your life areas") : "Nhịp từng tháng ở các mảng đời sống"} />
      <div className="-mx-1 overflow-x-auto px-1 pb-1" data-testid="ct-lich-nhip">
        <table className="w-full min-w-[640px] border-separate border-spacing-1 text-xs">
          <thead>
            <tr>
              <th className="sticky left-0 z-10 w-24 bg-surface text-left font-medium text-fg-muted sm:w-36" scope="col">{en ? D("Area") : "Mảng"}</th>
              {thang.map((x) => <th key={x.thang} scope="col" className="font-medium text-fg-muted">{nhanThang(x.thang, en)}</th>)}
            </tr>
          </thead>
          <tbody>
            {(["moc_tinh", "tho_tinh"] as const).map((ht) => (
              <tr key={ht}>
                <th scope="row" className="sticky left-0 z-10 bg-surface text-left font-medium text-fg">
                  <span className={cn("text-base", ht === "moc_tinh" ? "text-jade" : "text-[rgb(var(--chuy-chu))]")}>{kyChu(ht === "moc_tinh" ? "♃" : "♄")}</span>{" "}
                  {ht === "moc_tinh" ? (en ? D("Jupiter") : "Mộc tinh") : (en ? D("Saturn") : "Thổ tinh")}
                </th>
                {thang.map((x) => {
                  const v = x[ht];
                  return (
                    <td key={x.thang} className="text-center text-xs text-fg-muted" title={`${v.cung_ten}${v.nha ? ` · ${en ? D("house {0}", v.nha) : `nhà ${v.nha}`}` : ""}`}>
                      {v.nha ? <b className="text-fg">{v.nha}</b> : <span>{v.cung_ten.slice(0, 3)}</span>}
                      {v.nghich_hanh && <sup className="text-moon">R</sup>}
                    </td>
                  );
                })}
              </tr>
            ))}
            {kq.chu_de.map((c, r) => (
              <tr key={c.ma}>
                <th scope="row" className="sticky left-0 z-10 bg-surface pr-1 text-left font-medium text-fg sm:whitespace-nowrap">{c.ten}</th>
                {thang.map((x, i) => {
                  const n = x.nhip[c.ma] ?? "binh";
                  const dangChon = chon?.cd === c.ma && chon.i === i;
                  return (
                    <td key={x.thang} className="p-0">
                      <motion.button
                        type="button"
                        aria-label={`${c.ten} · ${nhanThang(x.thang, en)}: ${kq.nhip[n]?.ten ?? ""}`}
                        aria-pressed={dangChon}
                        onClick={() => { setChon({ cd: c.ma, i }); ghi("chart_interacted", { mo_dun: "chiem_tinh", kind: "du_bao_o", muc: `${c.ma}.${n}` }); }}
                        className={cn("relative block h-8 w-full overflow-hidden rounded-md border transition-shadow", dangChon ? "border-fg shadow-[0_0_0_2px_rgb(var(--gold)/0.6)]" : "border-line/60 hover:border-fg-muted")}
                        style={{ background: MAU_NHIP[n] }}
                        initial={tinh ? false : { opacity: 0, scale: 0.6 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.3, delay: tinh ? 0 : r * 0.06 + i * 0.025 }}
                      >
                        {nenO(c, x.thang).map((nn) => (
                          <span key={nn.hanh_tinh} aria-hidden data-testid="ct-o-nen" className="absolute inset-x-0 bottom-0 block h-[3px]"
                            style={{ background: nn.loai === "mo" ? "rgb(var(--jade))" : "rgb(var(--chuy))", opacity: 0.9 }} />
                        ))}
                      </motion.button>
                    </td>
                  );
                })}
              </tr>
            ))}
            {/* Mốc chạm đúng chung trục tháng: thấy vì sao tháng ấy đổi nhịp. Bấm → chi tiết ở dưới. */}
            <tr data-testid="ct-lich-moc-cham">
              <th scope="row" className="sticky left-0 z-10 bg-surface pr-1 text-left font-medium text-gold sm:whitespace-nowrap">{en ? D("Exact hits") : "Mốc chạm đúng"}</th>
              {thang.map((x, i) => {
                const ch = kq.nam_toi.cham.filter((c) => c.thang.includes(x.thang));
                return (
                  <td key={x.thang} className="p-0 text-center">
                    <div className="flex min-h-9 flex-wrap items-center justify-center gap-0.5">
                      {ch.slice(0, 2).map((c) => (
                        <button
                          key={`${c.transit}${c.natal}${c.loai}`}
                          type="button"
                          title={`${c.ten_transit} · ${c.ten_loai} · ${c.ten_natal}`}
                          aria-label={`${c.ten_transit} ${c.ten_loai} ${c.ten_natal}, ${nhanThang(x.thang, en)}`}
                          onClick={() => { setChon({ cd: c.chu_de[0] ?? chon?.cd ?? "tien_bac", i }); ghi("chart_interacted", { mo_dun: "chiem_tinh", kind: "du_bao_moc", muc: c.tinh_chat }); }}
                          className="grid size-7 place-items-center rounded-full border bg-surface text-sm"
                          style={{ borderColor: MAU_GOC[c.tinh_chat] }}
                        >
                          {kyChu(c.ky_transit)}
                        </button>
                      ))}
                      {ch.length > 2 && <span className="text-xs text-fg-muted">+{ch.length - 2}</span>}
                    </div>
                  </td>
                );
              })}
            </tr>
          </tbody>
        </table>
      </div>
      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-sm text-fg-muted">
        {(Object.keys(MAU_NHIP) as Nhip[]).filter((n) => kq.nhip[n]).map((n) => (
          <span key={n} className="inline-flex items-center gap-1.5">
            <span aria-hidden className="inline-block size-3 rounded-sm border border-line/60" style={{ background: MAU_NHIP[n] }} />
            {kq.nhip[n]!.ten}
          </span>
        ))}
        {nenGop.size > 0 && (
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden className="inline-block h-[3px] w-3 rounded-sm bg-[rgb(var(--chuy))]" />
            {en ? D("Line under a cell = long backdrop") : "Vạch dưới ô = nền cả giai đoạn"}
          </span>
        )}
        <span>{en ? D("Numbers = natal house the planet passes") : "Số = nhà gốc hành tinh đang đi qua"}</span>
      </div>
      {t && cd && (
        <div className="mt-4 rounded-xl border border-line/70 bg-bg/45 p-4 text-sm" data-testid="ct-lich-chi-tiet" aria-live="polite">
          <p className="font-semibold text-fg">
            {cd.ten} · {nhanThang(t.thang, en)} — <span className={CHU_NHIP[t.nhip[cd.ma] ?? "binh"]}>{kq.nhip[t.nhip[cd.ma] ?? "binh"]?.ten}</span>
          </p>
          <p className="mt-1 text-sm text-fg-muted">{kq.nhip[t.nhip[cd.ma] ?? "binh"]?.y}</p>
          {tinHieu ? (
            <ul className="mt-3 space-y-3" data-testid="ct-tin-hieu">
              {tinHieu.map((x) => (
                <li key={x.mo_dau} className="border-l-2 pl-3" style={{ borderColor: x.loai === "mo" ? "rgb(var(--jade))" : x.loai === "siet" ? "rgb(var(--chuy))" : "rgb(var(--gold))" }}>
                  <p className="font-medium leading-snug text-fg">{x.mo_dau}</p>
                  {x.tot && <p className="mt-1.5 leading-relaxed text-fg"><b className="text-[rgb(var(--tot-chu))]">{kq.nhan?.nhan_tot ?? (en ? D("Upside") : "Điểm tốt")}{en ? D(": ").trim() : ":"}</b> {x.tot}</p>}
                  {x.luu_y && <p className="the-chuy mt-1.5 rounded-lg border px-3 py-2 leading-relaxed text-fg"><b className="text-[rgb(var(--chuy-chu))]">{kq.nhan?.nhan_luu_y ?? (en ? D("Watch for") : "Cần lưu ý")}{en ? D(": ").trim() : ":"}</b> {x.luu_y}</p>}
                  {x.viec && <p className="the-tot mt-1.5 rounded-lg border px-3 py-2 leading-relaxed text-fg"><b className="text-[rgb(var(--tot-chu))]">{kq.nhan?.nhan_viec ?? (en ? D("What to do") : "Việc nên làm")}{en ? D(": ").trim() : ":"}</b> {x.viec}</p>}
                </li>
              ))}
            </ul>
          ) : (
            <>
              {(t.ly_do[cd.ma]?.length ?? 0) > 0 && (
                <ul className="mt-2 flex flex-wrap gap-1.5">
                  {t.ly_do[cd.ma]!.map((l) => <li key={l} className="rounded-full border border-line px-2.5 py-0.5 text-xs text-fg-muted">{l}</li>)}
                </ul>
              )}
              {chamThang.map((c) => (
                <p key={`${c.transit}${c.natal}${c.loai}`} className="mt-2 text-sm leading-relaxed text-fg-muted">
                  <b className="text-fg">{c.ten_transit} → {c.ten_natal}</b> ({c.ten_loai}, {keNgang(c.ngay.filter((n) => n.startsWith(t.thang)).map((n) => ngayDep(n, en)))}): {c.loi}
                </p>
              ))}
              {cd.nha.includes(t.moc_tinh.nha ?? -1) && t.moc_tinh.y && <p className="mt-2 text-sm leading-relaxed text-jade">{t.moc_tinh.y}</p>}
              {cd.nha.includes(t.tho_tinh.nha ?? -1) && t.tho_tinh.y && <p className="mt-2 text-sm leading-relaxed text-[rgb(var(--chuy-chu))]">{t.tho_tinh.y}</p>}
            </>
          )}
          {tinHieu && nenO(cd, t.thang).map((n) => (
            <p key={n.hanh_tinh} className="mt-3 text-sm leading-relaxed text-fg-muted" data-testid="ct-o-nen-loi">
              <b className="text-fg">{en ? D("Backdrop") : "Nền"} · {n.tieu_de}</b> ({n.khoang}): {n.y}
            </p>
          ))}
          {tinHieu && <p className="mt-3 text-xs text-fg-faint">{cd.ranh_gioi}</p>}
        </div>
      )}
      {nenGop.size > 0 && (
        <div className="mt-4 rounded-xl border border-line/70 bg-bg/45 p-4 text-sm" data-testid="ct-nen">
          <p className="font-semibold text-fg">{en ? D("Backdrop of the period") : "Nền của cả giai đoạn"}</p>
          {kq.nhan?.nen_giai_thich && <p className="mt-1 text-sm text-fg-muted">{kq.nhan.nen_giai_thich}</p>}
          <ul className="mt-2 space-y-2">
            {[...nenGop.values()].map(({ n, mang }) => (
              <li key={`${n.hanh_tinh}${n.nha}${n.tu_thang}`} className="text-sm leading-relaxed text-fg-muted">
                <span className={cn("mr-1 text-base", n.loai === "mo" ? "text-jade" : "text-[rgb(var(--chuy-chu))]")}>{kyChu(n.ky_hieu)}</span>
                <b className="text-fg">{n.tieu_de}</b> · {n.khoang} · {keNgang(mang)}
                <span className="mt-0.5 block">{n.y}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Khoi>
  );
}

/** 2 — Năm mảng đời sống: chuỗi chủ tinh (Nhà → chủ tinh → chỗ chủ tinh đang đứng), hành tinh trong nhà, tháng nổi bật. */
function MangDoiSong({ kq, en, tinh }: { kq: KetQuaDuBao; en: boolean; tinh: boolean }) {
  const [ma, setMa] = useState(kq.chu_de[0]?.ma ?? "tien_bac");
  const cd = kq.chu_de.find((c) => c.ma === ma) ?? kq.chu_de[0];
  if (!cd) return null;
  // Tháng vừa mở vừa siết nằm ở cả hai danh sách: ghi rõ để hai ô không như nói ngược nhau.
  const haiMat = (t: string) => (cd.thang_mo_rong.includes(t) && cd.thang_sap_xep.includes(t) ? kq.nhip.hai_mat?.ten ?? "" : "");
  return (
    <Khoi tinh={tinh} id="ct-mang-doi-song">
      <TieuDe icon={<Coins className="size-3.5" aria-hidden />} nho={en ? D("Life areas") : "Mảng đời sống"} lon={en ? D("Money, work, love, family, study, health") : "Tiền bạc, công việc, tình cảm, gia đình, học hành, sức khoẻ"} />
      <div role="tablist" aria-label={en ? D("Life areas") : "Mảng đời sống"} className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
        {kq.chu_de.map((c) => (
          <button
            key={c.ma}
            type="button"
            role="tab"
            aria-selected={c.ma === ma}
            data-testid={`ct-mang-${c.ma}`}
            onClick={() => { setMa(c.ma); ghi("chart_interacted", { mo_dun: "chiem_tinh", kind: "du_bao_mang", muc: c.ma }); }}
            className={cn("inline-flex min-h-10 shrink-0 items-center gap-2 rounded-full border px-4 text-sm transition-colors",
              c.ma === ma ? "border-gold bg-gold/15 text-gold-chu" : "border-line text-fg-muted hover:text-fg")}
          >
            <span aria-hidden>{ICON_CHU_DE[c.ma]}</span>{c.ten}
          </button>
        ))}
      </div>
      <motion.div key={cd.ma} initial={tinh ? false : { opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.3 }} className="mt-4 space-y-4">
        <p className="text-sm leading-relaxed text-fg-muted">{cd.mo_ta}</p>
        {cd.can_gio && <p className="rounded-xl border border-line bg-bg/45 p-3 text-sm text-fg-muted">{cd.can_gio}</p>}
        {cd.goc.length > 0 && (
          <div className="grid gap-3 md:grid-cols-2">
            {cd.goc.map((g, i) => (
              <div key={g.nha} className="rounded-xl border border-line/70 bg-bg/45 p-4" data-testid="ct-chuoi-chu-tinh">
                <div className="flex items-center justify-between gap-2 text-center text-sm">
                  <div className="min-w-0 flex-1 rounded-lg border border-gold/40 bg-gold/10 px-2 py-2">
                    <p className="whitespace-nowrap font-semibold text-fg max-sm:text-xs">{en ? D("House {0}", g.nha) : `Nhà ${g.nha}`}</p>
                    <p className="text-fg-muted max-sm:text-xs sm:truncate">{g.cung_ten}</p>
                  </div>
                  <motion.span aria-hidden initial={tinh ? false : { opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: tinh ? 0 : 0.2 + i * 0.2 }}><ArrowRight className="size-4 text-gold" /></motion.span>
                  <div className="flex-1 rounded-lg border border-moon/40 bg-moon/10 px-2 py-2">
                    <p className="text-lg leading-none text-fg">{kyChu(g.chu_tinh_ky)}</p>
                    <p className="mt-1 text-fg-muted max-sm:text-xs sm:truncate">{g.chu_tinh_ten}</p>
                  </div>
                  <motion.span aria-hidden initial={tinh ? false : { opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: tinh ? 0 : 0.35 + i * 0.2 }}><ArrowRight className="size-4 text-gold" /></motion.span>
                  <div className="min-w-0 flex-1 rounded-lg border border-jade/40 bg-jade/10 px-2 py-2">
                    <p className="whitespace-nowrap font-semibold text-fg max-sm:text-xs">{g.chu_tinh_nha ? (en ? D("House {0}", g.chu_tinh_nha) : `Nhà ${g.chu_tinh_nha}`) : "—"}</p>
                    <p className="text-fg-muted max-sm:text-xs sm:truncate">{g.chu_tinh_cung_ten}</p>
                  </div>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-fg-muted">{g.loi}</p>
                {cd.trong_nha.find((x) => x.nha === g.nha) && (
                  <p className="mt-2 text-sm text-fg">
                    {cd.trong_nha.find((x) => x.nha === g.nha)!.hanh_tinh.map((h) => <span key={h.ma} className="mr-1 text-base" title={h.ten}>{kyChu(h.ky_hieu)}</span>)}
                    <span className="text-fg-muted">{cd.trong_nha.find((x) => x.nha === g.nha)!.loi}</span>
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
        <ul className="space-y-2">
          {cd.sao.map((s) => (
            <li key={s.ma} className="flex gap-3 text-sm">
              <span className="grid size-8 shrink-0 place-items-center rounded-full border border-gold/50 bg-surface text-base text-fg" aria-hidden>{kyChu(s.ky_hieu)}</span>
              <span className="leading-relaxed text-fg-muted">{s.loi}</span>
            </li>
          ))}
        </ul>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-jade/40 bg-jade/5 p-3 text-sm">
            <p className="font-semibold text-jade-chu">{kq.nhip.mo_rong?.ten}</p>
            <p className="mt-1 text-fg-muted">{cd.thang_mo_rong.length ? cd.thang_mo_rong.map((t) => nhanThang(t, en) + (haiMat(t) ? ` (${haiMat(t)})` : "")).join(" · ") : (en ? D("No month stands out") : "Không tháng nào nổi bật")}</p>
          </div>
          <div className="rounded-xl border border-[rgb(var(--chuy)/0.45)] bg-[rgb(var(--chuy)/0.06)] p-3 text-sm">
            <p className="font-semibold text-[rgb(var(--chuy-chu))]">{kq.nhip.sap_xep?.ten}</p>
            <p className="mt-1 text-fg-muted">{cd.thang_sap_xep.length ? cd.thang_sap_xep.map((t) => nhanThang(t, en) + (haiMat(t) ? ` (${haiMat(t)})` : "")).join(" · ") : (en ? D("No month stands out") : "Không tháng nào nổi bật")}</p>
          </div>
        </div>
        <div className="the-tot rounded-lg border px-3.5 py-2.5 text-sm leading-relaxed text-fg">
          <b className="font-semibold text-[rgb(var(--tot-chu))]">{en ? D("What to do") : "Việc nên làm"}:</b>
          <ul className="mt-1 list-disc space-y-0.5 pl-5">{cd.viec.map((v) => <li key={v}>{v}</li>)}</ul>
        </div>
        {(cd.nen ?? []).map((n) => (
          <p key={`${n.hanh_tinh}${n.tu_thang}`} className="text-sm leading-relaxed text-fg-muted">
            <b className="text-fg">{en ? D("Backdrop") : "Nền"} · {n.tieu_de}</b> ({n.khoang}): {n.y}
          </p>
        ))}
        <p className="text-xs text-fg-faint">{cd.ranh_gioi}</p>
      </motion.div>
    </Khoi>
  );
}

/** 3 — Dòng thời gian các mốc hành tinh chậm chạm đúng điểm gốc (12 tháng). */
function DongMoc({ kq, en, tinh }: { kq: KetQuaDuBao; en: boolean; tinh: boolean }) {
  const ds = kq.nam_toi.cham;
  const [chon, setChon] = useState(0);
  const dau = new Date(`${kq.nam_toi.thang[0]?.thang ?? kq.ngay_xem.slice(0, 7)}-01T00:00:00Z`).getTime();
  const tong = 365 * 86400000;
  const W = 720, H = 150, L = 16, R = 16;
  const x = (iso: string) => L + Math.max(0, Math.min(1, (new Date(`${iso}T12:00:00Z`).getTime() - dau) / tong)) * (W - L - R);
  const diem = useMemo(() => ds.flatMap((c, i) => c.ngay.map((n, k) => ({ i, k, n, c }))), [ds]);
  if (!ds.length) return null;
  const c = ds[Math.min(chon, ds.length - 1)]!;
  return (
    <Khoi tinh={tinh} id="ct-dong-moc">
      <TieuDe icon={<Sparkles className="size-3.5" aria-hidden />} nho={en ? D("Exact hits") : "Các mốc chạm đúng"} lon={en ? D("When slow planets touch your chart") : "Khi hành tinh chậm chạm vào bản đồ của bạn"} />
      {/* Điện thoại: danh sách theo ngày (chạm được, không cuộn ngang) */}
      <ul className="space-y-1.5 sm:hidden" data-testid="ct-moc-danh-sach">
        {ds.map((cc, i) => (
          <li key={`${cc.transit}${cc.natal}${cc.loai}`}>
            <button
              type="button"
              aria-pressed={i === chon}
              onClick={() => setChon(i)}
              className={cn("flex min-h-12 w-full items-center gap-3 rounded-xl border px-3 py-2 text-left text-sm", i === chon ? "border-gold bg-gold/15" : "border-line/70 bg-bg/45")}
            >
              <span className="grid size-8 shrink-0 place-items-center rounded-full border-2 bg-surface text-base" style={{ borderColor: MAU_GOC[cc.tinh_chat] }} aria-hidden>{kyChu(cc.ky_transit)}</span>
              <span className="min-w-0 flex-1">
                <span className="block font-medium text-fg">{cc.ten_transit} · {cc.ten_loai.split(" (")[0]} · {cc.ten_natal}</span>
                <span className="block text-xs text-fg-muted">{cc.ngay.map((n) => ngayDep(n, en)).join(" · ")}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      <div className="hidden overflow-x-auto sm:block">
        <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full min-w-[560px]" role="group" aria-label={en ? D("Timeline of exact transits") : "Dòng thời gian các mốc chạm"}>
          <line x1={L} y1={H - 28} x2={W - R} y2={H - 28} stroke="var(--chart-axis)" strokeWidth={1} />
          {kq.nam_toi.thang.map((t, i) => {
            const xx = L + (i / 12) * (W - L - R);
            return (
              <g key={t.thang}>
                <line x1={xx} y1={H - 32} x2={xx} y2={H - 24} stroke="var(--chart-axis)" />
                <text x={xx + 4} y={H - 10} fontSize="11" fill="rgb(var(--fg-muted))">{nhanThang(t.thang, en)}</text>
              </g>
            );
          })}
          {diem.map(({ i, k, n, c: cc }) => {
            const hang = i % 4;
            const xx = x(n);
            const yy = 20 + hang * 24;
            const sel = i === chon;
            return (
              <g key={`${i}-${k}`} role="button" tabIndex={0} aria-label={`${cc.ten_transit} ${cc.ten_loai} ${cc.ten_natal}, ${ngayDep(n, en)}`}
                onClick={() => setChon(i)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setChon(i); } }}
                className="cursor-pointer focus:outline-none">
                <line x1={xx} y1={yy + 9} x2={xx} y2={H - 28} stroke={MAU_GOC[cc.tinh_chat]} strokeOpacity={sel ? 0.9 : 0.35} strokeDasharray="2 3" />
                <motion.circle
                  cx={xx} cy={yy} r={sel ? 12 : 10.5}
                  fill="rgb(var(--surface))" stroke={MAU_GOC[cc.tinh_chat]} strokeWidth={sel ? 2.5 : 1.5}
                  initial={tinh ? false : { scale: 0, opacity: 0 }} whileInView={{ scale: 1, opacity: 1 }} viewport={{ once: true }}
                  transition={{ type: "spring", bounce: 0.4, delay: tinh ? 0 : 0.1 + i * 0.06 }}
                  style={{ transformOrigin: `${xx}px ${yy}px` }}
                />
                <text x={xx} y={yy + 0.5} textAnchor="middle" dominantBaseline="central" fontSize="14" fill="rgb(var(--fg))" pointerEvents="none">{kyChu(cc.ky_transit)}</text>
              </g>
            );
          })}
        </svg>
      </div>
      <div className="mt-3 rounded-xl border border-line/70 bg-bg/45 p-4 text-sm" aria-live="polite" data-testid="ct-moc-chi-tiet">
        <p className="font-semibold text-fg">
          {kyChu(c.ky_transit)} {c.ten_transit} · {c.ten_loai} · {kyChu(c.ky_natal)} {c.ten_natal}
        </p>
        <p className="mt-0.5 text-sm text-fg-muted">
          {c.ngay.map((n) => ngayDep(n, en)).join(" · ")}{c.ngay.length > 1 ? (en ? D(" (retrograde: several passes)") : " (nghịch hành: đi qua nhiều lần)") : ""}
        </p>
        <p className="mt-2 leading-relaxed text-fg-muted">{c.loi}</p>
        {c.y_diem && <p className="mt-1 text-sm text-fg-faint">{en ? D("This point stands for: {0}", c.y_diem) : `Điểm này nói về: ${c.y_diem}`}</p>}
      </div>
    </Khoi>
  );
}

/** 4 — Vòng năm hạn: 12 nhà quanh vòng, nhà của năm nay sáng, chủ năm ở giữa. */
function VongNamHan({ kq, en, tinh }: { kq: KetQuaDuBao; en: boolean; tinh: boolean }) {
  const nh = kq.nam_han;
  const S = 220, c = S / 2, rN = 100, rT = 62;
  const toa = (r: number, deg: number) => ({ x: c + r * Math.cos((deg * Math.PI) / 180), y: c + r * Math.sin((deg * Math.PI) / 180) });
  // Nhà 1 ở hướng 9 giờ, đi ngược chiều kim đồng hồ (như vòng bản đồ sao).
  const goc = (so: number) => 180 - (so - 1) * 30 - 15;
  return (
    <Khoi tinh={tinh} id="ct-nam-han">
      <TieuDe icon={<Compass className="size-3.5" aria-hidden />} nho={en ? D("Profected year") : "Năm hạn"} lon={en ? D("Which house your year activates") : "Năm nay trọng tâm rơi vào nhà nào"} />
      <p className="mb-3 text-sm leading-relaxed text-fg-muted">{nh.gioi_thieu}</p>
      {nh.can_gio || !nh.nha ? (
        <p className="rounded-xl border border-line bg-bg/45 p-3 text-sm text-fg-muted">{nh.can_gio}</p>
      ) : (
        <div className="grid items-center gap-4 sm:grid-cols-[220px_1fr]">
          <svg viewBox={`0 0 ${S} ${S}`} className="mx-auto h-auto w-full max-w-[220px]" role="img" aria-label={nh.loi}>
            {Array.from({ length: 12 }, (_, i) => i + 1).map((so) => {
              const a1 = 180 - (so - 1) * 30, a2 = a1 - 30;
              const p1 = toa(rN, a1), p2 = toa(rN, a2), p3 = toa(rT, a2), p4 = toa(rT, a1);
              const la = so === nh.nha;
              const pt = toa((rN + rT) / 2, goc(so));
              return (
                <g key={so}>
                  <motion.path
                    d={`M${p1.x} ${p1.y}A${rN} ${rN} 0 0 0 ${p2.x} ${p2.y}L${p3.x} ${p3.y}A${rT} ${rT} 0 0 1 ${p4.x} ${p4.y}Z`}
                    fill={la ? "rgb(var(--gold) / 0.45)" : "rgb(var(--surface-2))"}
                    stroke="rgb(var(--gold) / 0.4)" strokeWidth={1}
                    initial={tinh ? false : { opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}
                    transition={{ delay: tinh ? 0 : so * 0.04 }}
                  />
                  <text x={pt.x} y={pt.y} textAnchor="middle" dominantBaseline="central" fontSize="12" fontWeight={la ? 700 : 400} fill={la ? "rgb(var(--fg))" : "rgb(var(--fg-muted))"}>{so}</text>
                </g>
              );
            })}
            {!tinh && (
              <motion.circle cx={toa((rN + rT) / 2, goc(nh.nha)).x} cy={toa((rN + rT) / 2, goc(nh.nha)).y} r={16} fill="none" stroke="rgb(var(--gold))" strokeWidth={1.5}
                animate={{ opacity: [0.8, 0, 0.8], scale: [1, 1.5, 1] }} transition={{ duration: 2.4, repeat: Infinity }}
                style={{ transformOrigin: `${toa((rN + rT) / 2, goc(nh.nha)).x}px ${toa((rN + rT) / 2, goc(nh.nha)).y}px` }} />
            )}
            <text x={c} y={c - 14} textAnchor="middle" fontSize="11" fill="rgb(var(--fg-muted))">{en ? D("lord of year") : "chủ năm"}</text>
            <text x={c} y={c + 8} textAnchor="middle" dominantBaseline="central" fontSize="30" fill="rgb(var(--fg))">{kyChu(nh.chu_tinh_ky ?? "")}</text>
            <text x={c} y={c + 32} textAnchor="middle" fontSize="11" fill="rgb(var(--fg-muted))">{en ? D("age {0}", nh.tuoi) : `tuổi ${nh.tuoi}`}</text>
          </svg>
          <div className="space-y-2 text-sm">
            <p className="font-semibold text-fg">{nh.ten_nha}</p>
            <p className="leading-relaxed text-fg-muted">{nh.loi}</p>
            <p className="leading-relaxed text-fg">{nh.chu_nam}</p>
            <p className="text-sm text-fg-faint">{nh.tiep}</p>
          </div>
        </div>
      )}
    </Khoi>
  );
}

/** 5 — Điểm Phúc + tổng quan bản đồ (12 nhà, bán cầu, cân bằng góc chiếu). */
function TongQuan({ kq, en, tinh }: { kq: KetQuaDuBao; en: boolean; tinh: boolean }) {
  const dp = kq.diem_phuc;
  const bc = kq.tong_quan.ban_cau;
  const gc = kq.tong_quan.goc_chieu;
  const tongGoc = gc.thuan_nhip + gc.co_xat_truong_thanh + gc.hoi_tu || 1;
  const max = Math.max(1, ...(bc?.theo_nha.map((x) => x.hanh_tinh.length) ?? [1]));
  const S = 220, c = S / 2;
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Khoi tinh={tinh} id="ct-diem-phuc">
        <TieuDe icon={<Coins className="size-3.5" aria-hidden />} nho={en ? D("Lot of Fortune") : "Điểm Phúc"} lon={en ? D("Where material fortune tends to flow") : "Nơi của cải dễ chảy về"} />
        <p className="text-sm leading-relaxed text-fg-muted">{dp.gioi_thieu}</p>
        {dp.can_gio || !dp.cung_ten ? (
          <p className="mt-3 rounded-xl border border-line bg-bg/45 p-3 text-sm text-fg-muted">{dp.can_gio}</p>
        ) : (
          <div className="mt-3 space-y-2 text-sm">
            <div className="flex items-center gap-3">
              <span className="grid size-12 place-items-center rounded-full border-2 border-gold bg-gold/10 text-xl text-fg" aria-hidden>⊗</span>
              <p className="font-semibold text-fg">{dp.cung_ten} {en ? dp.do_cung : String(dp.do_cung).replace(".", ",")}°{dp.nha ? ` · ${en ? D("house {0}", dp.nha) : `nhà ${dp.nha}`}` : ""}</p>
            </div>
            <p className="leading-relaxed text-fg-muted">{dp.loi}</p>
            <p className="text-sm text-fg-faint">{dp.cach_tinh}</p>
            <p className="text-xs text-fg-faint">{dp.ranh_gioi}</p>
          </div>
        )}
      </Khoi>
      <Khoi tinh={tinh} id="ct-tong-quan">
        <TieuDe nho={en ? D("Chart shape") : "Dáng bản đồ"} lon={en ? D("Where your planets gather") : "Hành tinh của bạn dồn về đâu"} />
        {bc ? (
          <div className="grid items-center gap-4 sm:grid-cols-[220px_1fr]">
            <svg viewBox={`0 0 ${S} ${S}`} className="mx-auto h-auto w-full max-w-[220px]" role="img" aria-label={bc.loi.join(" ")}>
              <line x1={10} y1={c} x2={S - 10} y2={c} stroke="var(--chart-axis)" />
              <line x1={c} y1={10} x2={c} y2={S - 10} stroke="var(--chart-grid)" strokeDasharray="3 3" />
              {bc.theo_nha.map((x) => {
                const g = 180 - (x.so - 1) * 30 - 15;
                const r0 = 30, r1 = 30 + (x.hanh_tinh.length / max) * 68;
                const p0 = { x: c + r0 * Math.cos((g * Math.PI) / 180), y: c + r0 * Math.sin((g * Math.PI) / 180) };
                const p1 = { x: c + r1 * Math.cos((g * Math.PI) / 180), y: c + r1 * Math.sin((g * Math.PI) / 180) };
                const pn = { x: c + 106 * Math.cos((g * Math.PI) / 180), y: c + 106 * Math.sin((g * Math.PI) / 180) };
                return (
                  <g key={x.so}>
                    <title>{`${x.ten_nha}: ${keNgang(x.hanh_tinh.map((h) => h.ten)) || "—"}`}</title>
                    {x.hanh_tinh.length > 0 && (
                      <motion.line x1={p0.x} y1={p0.y} x2={p1.x} y2={p1.y} stroke="rgb(var(--gold))" strokeWidth={9} strokeLinecap="round" strokeOpacity={0.75}
                        initial={tinh ? false : { pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true }} transition={{ duration: 0.6, delay: tinh ? 0 : x.so * 0.05 }} />
                    )}
                    <text x={pn.x} y={pn.y} textAnchor="middle" dominantBaseline="central" fontSize="10" fill="rgb(var(--fg-muted))">{x.so}</text>
                  </g>
                );
              })}
            </svg>
            <div className="space-y-3 text-sm">
              {[{ k: en ? D("Above horizon (outward)") : "Trên chân trời (hướng ra ngoài)", v: bc.tren }, { k: en ? D("East (self-driven)") : "Đông (tự chủ động)", v: bc.dong }, { k: en ? D("West (through others)") : "Tây (qua người khác)", v: bc.tay }].map((x) => (
                <div key={x.k}>
                  <p className="flex justify-between text-sm text-fg-muted"><span>{x.k}</span><b className="text-fg">{x.v}/10</b></p>
                  <div className="mt-1 h-2 rounded-full bg-surface-2">
                    <motion.div className="h-2 rounded-full bg-gold" initial={tinh ? false : { width: 0 }} whileInView={{ width: `${x.v * 10}%` }} viewport={{ once: true }} transition={{ duration: 0.7 }} style={tinh ? { width: `${x.v * 10}%` } : undefined} />
                  </div>
                </div>
              ))}
              {bc.loi.map((l) => <p key={l} className="text-sm leading-relaxed text-fg-muted">{l}</p>)}
            </div>
          </div>
        ) : (
          <p className="text-sm text-fg-muted">{en ? D("Add your birth time to see planets by house.") : "Thêm giờ sinh để xem hành tinh theo nhà."}</p>
        )}
        <div className="mt-4 border-t border-line/60 pt-4">
          <p className="text-sm font-semibold text-fg">{en ? D("Aspect balance") : "Cân bằng góc chiếu"}</p>
          <div className="mt-2 flex h-3 overflow-hidden rounded-full" role="img" aria-label={gc.loi}>
            {(["thuan_nhip", "co_xat_truong_thanh", "hoi_tu"] as const).map((k) => (
              <motion.div key={k} style={{ background: MAU_GOC[k], ...(tinh ? { width: `${(gc[k] / tongGoc) * 100}%` } : {}) }}
                initial={tinh ? false : { width: 0 }} whileInView={{ width: `${(gc[k] / tongGoc) * 100}%` }} viewport={{ once: true }} transition={{ duration: 0.8 }} />
            ))}
          </div>
          <p className="mt-1.5 flex flex-wrap gap-x-3 text-xs text-fg-muted">
            <span>{en ? D("easy") : "êm"} {gc.thuan_nhip}</span><span>{en ? D("tense") : "căng"} {gc.co_xat_truong_thanh}</span><span>{en ? D("conjunct") : "trùng tụ"} {gc.hoi_tu}</span>
          </p>
          <p className="mt-1 text-sm leading-relaxed text-fg-muted">{gc.loi}</p>
        </div>
      </Khoi>
    </div>
  );
}

export function BaoCaoSao({ than, en }: { than: Record<string, unknown> | null; en: boolean }) {
  const tinh = Boolean(useReducedMotion());
  const [kq, setKq] = useState<KetQuaDuBao | null>(null);
  const [loi, setLoi] = useState<string | null>(null);
  const khoa = than ? JSON.stringify(than) : "";
  useEffect(() => {
    if (!than) return;
    const ac = new AbortController();
    setLoi(null);
    const { kem_cau_noi_dong_tay: _a, gioi_tinh: _b, ngay_xem: _c, ...gui } = than as Record<string, unknown>;
    void _a; void _b; void _c;
    fetch(urlTheoNgonNgu("/api/chiem-tinh/du-bao"), {
      method: "POST",
      headers: { "content-type": "application/json", ...(en ? { "x-ngon-ngu": maHien() } : {}) },
      body: JSON.stringify(gui),
      signal: ac.signal,
    })
      .then(async (r) => {
        const b = await r.json().catch(() => ({}));
        if (!r.ok) { setLoi(b.error ?? (en ? D("Could not build the report right now.") : "Chưa dựng được báo cáo lúc này.")); return; }
        setKq(b as KetQuaDuBao);
      })
      .catch((e) => { if ((e as Error).name !== "AbortError") setLoi(en ? D("Temporary connection issue.") : "Mất kết nối tạm thời."); });
    return () => ac.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `khoa` là bản chuỗi của `than`
  }, [khoa, en]);

  if (!than) return null;
  if (loi) return <p role="alert" className="text-sm text-[rgb(var(--chuy-chu))]">{loi}</p>;
  if (!kq) return <div className="h-40 animate-pulse rounded-2xl border border-line/60 bg-surface/30" aria-busy="true" aria-label={en ? D("Building report") : "Đang dựng báo cáo"} />;
  if (kq.chuyen_huong_tuoi) return null;
  return (
    <div className="space-y-6" data-testid="ct-bao-cao">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-gold">{en ? D("Astrology report") : "Báo cáo chiêm tinh"}</p>
        <h2 className="mt-1 font-serif text-2xl text-fg">{en ? D("Your life areas and the year ahead") : "Các mảng đời sống và năm tới của bạn"}</h2>
        <p className="mt-1 text-sm text-fg-muted">
          {en ? D("A rhythm to plan by — not a prediction of events. Built from your chart and real planetary positions.") : "Nhịp để lên kế hoạch — không phải lời đoán sự việc. Dựng từ bản đồ của bạn và vị trí thật của các hành tinh."}
        </p>
      </div>
      <LichNhip kq={kq} en={en} tinh={tinh} />
      <MangDoiSong kq={kq} en={en} tinh={tinh} />
      <DongMoc kq={kq} en={en} tinh={tinh} />
      <VongNamHan kq={kq} en={en} tinh={tinh} />
      <TongQuan kq={kq} en={en} tinh={tinh} />
    </div>
  );
}

"use client";
/** CT-NB đợt 3 — một dòng khung thời gian của góc transit: vào sai số → các lần chạm đúng → ra sai số. Chỉ vẽ ngày
 *  engine trả (giờ Việt Nam); biên chưa biết (`mo_dau` / `mo_cuoi`) thì nói rõ, không đoán. */
import { useDuong } from "@/components/khung/NgonNgu";
import { D, maHien, keNgang } from "@/components/khung/cau";
import { NutLich } from "@/components/khung/NutLich";
import { ngayMayIso } from "@/lib/ba-la";
import { dinhNgay } from "@/lib/dinh-dang";

export interface KhungThoiGian {
  tu_ngay: string;
  den_ngay: string;
  mo_dau: boolean;
  mo_cuoi: boolean;
  lan_dinh: string[];
  loai_dinh: "mot_lan" | "nhieu_lan" | "ap_sat_khong_cham";
}

export function KhungTransit({ k, en }: { k?: KhungThoiGian | null; en: boolean }) {
  if (!k) return null;
  const ma = en ? maHien() : "vi";
  const ng = (d: string) => dinhNgay(d, ma, "ngan");
  const tu = k.mo_dau ? (en ? D("before {0}", ng(k.tu_ngay)) : `trước ${ng(k.tu_ngay)}`) : ng(k.tu_ngay);
  const den = k.mo_cuoi ? (en ? D("after {0}", ng(k.den_ngay)) : `sau ${ng(k.den_ngay)}`) : ng(k.den_ngay);
  const dinh =
    k.loai_dinh === "ap_sat_khong_cham"
      ? en ? D("comes close but never exact") : "áp sát nhưng không chạm đúng"
      : (en ? (k.lan_dinh.length > 1 ? D("exact {0} times (retrograde): ", k.lan_dinh.length) : D("exact on ")) : (k.lan_dinh.length > 1 ? `chạm đúng ${k.lan_dinh.length} lần (có nghịch hành): ` : "chạm đúng ngày ")) +
        keNgang(k.lan_dinh.map(ng));
  return (
    <p className="mt-2 text-xs leading-relaxed text-fg-muted" data-testid="ct-khung-transit">
      <span className="text-fg">{en ? D("Active") : "Hiệu lực"} {tu} → {den}</span> · {dinh}
    </p>
  );
}

/** Hai vế của mọi lời luận chiêm tinh: điểm sáng (ngọc) + điều nên để ý (hổ phách, không đỏ) — quy tắc chủ dự án:
 *  lời không chung chung, luôn nêu rõ điểm tốt và điểm cần lưu ý. Chỉ vẽ chữ engine trả. */
export function HaiVe({ sang, y, en, nho = false }: { sang?: string | null; y?: string | null; en: boolean; nho?: boolean }) {
  if (!sang && !y) return null;
  // UI-CT2: học khung đọc của Thần số — chữ 14px, "Nên để ý" nằm trong hộp hổ phách nhạt (`the-chuy`), không đỏ.
  return (
    <div className={`${nho ? "mt-1.5 space-y-1.5" : "mt-2 space-y-2"} text-sm leading-relaxed`} data-testid="ct-hai-ve">
      {sang && (
        <p className="text-fg">
          <b className="font-semibold text-[rgb(var(--tot-chu))]">{en ? D("Upside: ") : "Điểm sáng: "}</b>
          {/* bỏ tiền tố trùng nhãn rồi viết hoa lại chữ đầu ("Điểm sáng: lòng…" → "Điểm sáng: Lòng…") */
          sang.replace(/^(Điểm tốt|The upside)\s*:\s*/i, "").replace(/^\p{Ll}/u, (c) => c.toLocaleUpperCase("vi"))}
        </p>
      )}
      {y && (
        <p className={`the-chuy rounded-lg border text-fg ${nho ? "px-3 py-2" : "px-3.5 py-2.5"}`}>
          <b className="font-semibold text-[rgb(var(--chuy-chu))]">{en ? D("Watch for: ") : "Nên để ý: "}</b>
          {y.replace(/^(Nên để ý|Watch for)\s*:\s*/i, "")}
        </p>
      )}
    </div>
  );
}

/** Việc nên làm — hộp nền xanh nhạt (`the-tot`) như "Gợi ý hành động" của Thần số. Chỉ vẽ chữ engine trả. */
export function ViecLam({ chu, en, nho = false }: { chu?: string | null; en: boolean; nho?: boolean }) {
  if (!chu) return null;
  return (
    <p className={`the-tot rounded-lg border text-sm leading-relaxed text-fg ${nho ? "mt-1.5 px-3 py-2" : "mt-2 px-3.5 py-2.5"}`} data-testid="ct-viec-lam">
      <b className="font-semibold text-[rgb(var(--tot-chu))]">{en ? D("Action step: ") : "Việc nên làm: "}</b>
      {chu}
    </p>
  );
}

/** Lời một mục kho transit (bản viết lại, CT-NB đợt 3). */
export interface DocTransit { tieu_de: string; tom_tat: string; diem_sang: string; nen_de_y: string; viec_ung_dung: string }

/** Nhà gốc mà 5 hành tinh chậm đang đi qua (cần giờ sinh) — gập từng mục, chỉ vẽ lời engine trả. */
export function QuaNha({ ds, en }: { ds?: { hanh_tinh: string; ten: string; nha: number; nha_ngan?: string | null; doc?: DocTransit | null }[]; en: boolean }) {
  const co = ds ?? [];
  if (!co.length) return null;
  return (
    <div className="space-y-2" data-testid="ct-qua-nha">
      <p className="eyebrow !text-jade">{en ? D("Slow planets moving through your houses") : "Hành tinh chậm đang đi qua nhà nào của bạn"}</p>
      {co.map((x) => !x.doc ? (      /* BA-10: ngôn ngữ chưa có kho vận hạn → chỉ nêu dữ kiện đã tính, không để trống */
        <p key={x.hanh_tinh} className="rounded-xl border border-line/60 bg-bg/45 px-3.5 py-2.5 text-sm font-semibold text-fg">
          {x.ten} · {en ? D("house {0}", x.nha) : `nhà ${x.nha}`}{x.nha_ngan && <span className="font-normal text-fg-muted"> — {x.nha_ngan}</span>}
        </p>
      ) : (
        <details key={x.hanh_tinh} className="rounded-xl border border-line/60 bg-bg/45 px-3.5 py-2.5 text-sm">
          <summary className="min-h-8 cursor-pointer select-none py-1 font-semibold text-fg">
            {x.ten} · {en ? D("house {0}", x.nha) : `nhà ${x.nha}`}
            {/* UI-CT4 ý 4: tên mảng ngắn của nhà (engine) — đọc lướt là hiểu, không phải mở từng dòng. */}
            {x.nha_ngan && <span className="font-normal text-fg-muted"> — {x.nha_ngan}</span>}
          </summary>
          <p className="mt-1 font-medium text-fg">{x.doc!.tieu_de}</p>
          <p className="mt-1 leading-relaxed text-fg-muted">{x.doc!.tom_tat}</p>
          <HaiVe sang={x.doc!.diem_sang} y={x.doc!.nen_de_y} en={en} />
          <ViecLam chu={x.doc!.viec_ung_dung} en={en} />
        </details>
      ))}
    </div>
  );
}

/** UI-CT4 ý 2 — phần thời điểm của một thẻ transit: MỘT dòng tóm tắt hiện sẵn (engine `giai_doan.ngan`, vd "Đã qua lần
 *  chạm 2/3 · lần tới 02/02/2027"), ngày chạm đúng + lời giai đoạn + nơi diễn ra gập vào "Thời điểm cụ thể". Engine cũ
 *  chưa có `ngan` → hiện như trước, không gập. Chỉ vẽ chữ engine trả. */
export function ThoiDiemTransit({ khung, giaiDoan, noiDienRa, en, ten, viec }: {
  khung?: KhungThoiGian | null;
  giaiDoan?: { ma: string; loi: string; ngan?: string } | null;
  noiDienRa?: { loi: string } | null;
  en: boolean;
  ten: string; viec?: string | null;
}) {
  const d = useDuong();
  // LICH: các lần chạm đúng còn lại (ngày engine trả) → một tệp lịch.
  const nay = ngayMayIso();
  const moc = (khung?.lan_dinh ?? []).filter((n) => n >= nay).map((n) => ({ ma: `ct-${n}-${ten.normalize("NFD").replace(/[\u0300-\u036f]/g, "")}`, tu: n, ten, loi: viec ?? "" }));
  const chiTiet = (
    <>
      <KhungTransit k={khung} en={en} />
      <NutLich className="mt-1.5" moDun="chiem_tinh" duong={d("/chiem-tinh")} moc={moc} nhan={ten} />
      {giaiDoan && <p className="mt-1 text-xs leading-relaxed text-fg" data-testid="ct-giai-doan">{giaiDoan.loi}</p>}
      {noiDienRa && <p className="mt-1 text-xs leading-relaxed text-fg-muted" data-testid="ct-noi-dien-ra">{noiDienRa.loi}</p>}
    </>
  );
  if (!giaiDoan?.ngan) return chiTiet;
  return (
    <div className="mt-2 space-y-1.5" data-testid="ct-thoi-diem">
      <p className="inline-flex items-center gap-1.5 rounded-full border border-gold/40 bg-gold/10 px-2.5 py-0.5 text-xs font-medium text-gold" data-testid="ct-giai-doan-ngan">
        <span aria-hidden className="size-1.5 rounded-full bg-[rgb(var(--gold))]" />
        {giaiDoan.ngan}
      </p>
      {(khung || noiDienRa) && (
        <details className="group rounded-lg border border-line/60 bg-bg/40 px-3">
          <summary className="flex min-h-10 cursor-pointer list-none items-center gap-1.5 text-xs font-semibold text-jade [&::-webkit-details-marker]:hidden">
            <span aria-hidden className="transition-transform group-open:rotate-90">▸</span>
            {en ? D("Exact dates & life areas") : "Thời điểm cụ thể & mảng đời liên quan"}
          </summary>
          <div className="pb-2.5">{chiTiet}</div>
        </details>
      )}
    </div>
  );
}

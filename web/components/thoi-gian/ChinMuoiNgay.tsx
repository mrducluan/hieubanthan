"use client";
// 90N — thẻ "90 ngày tới" đầu /thoi-gian-toi (vi + en): Tử vi (tháng âm), Bát tự (tháng tiết) và ngày hành tinh chạm bản đồ sao
// trên MỘT trục ngày. Chỉ VẼ mức + ngày engine đã trả: không gộp mức, không điểm số, màu không đỏ. Lỗi / thiếu lá số → tự ẩn.
import { D } from "@/components/khung/cau";
import { useState } from "react";
import { CalendarPlus, CalendarRange, ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { useDuong, useNgonNgu } from "@/components/khung/NgonNgu";
import { TheMay90 } from "@/components/chia-se/TheMayKhac";
import { useChuThoiGian } from "@/components/chan-dung/chu-chan-dung";
import { ngayMayIso } from "@/lib/ba-la";
import { mocThang, suKien90, viTri90, type KetQua90, type Quang90 } from "@/lib/chin-muoi-ngay";
import { dinhKhoangNgay, dinhNgay, ngayNgan } from "@/lib/dinh-dang";
import { ghi } from "@/lib/do-luong";
import { dungIcs, taiTepIcs } from "@/lib/ics";
import { appNhung } from "@/lib/trinh-duyet-nhung";
import { usePost } from "@/lib/goi-api";
import { cn } from "@/lib/utils";

const DOAN_BAM = 9;        // đoạn ngắn hơn: hẹp hơn vùng chạm 24px trên điện thoại → chỉ vẽ, xem bằng nút ‹ ›
const DOAN_CHU = 17;       // đoạn ngắn hơn: trên điện thoại không đủ chỗ ghi mức
const MUC_QUANG: Record<Quang90["kieu"], "thuan" | "can_chu_dong" | undefined> = {
  cung_thuan: "thuan", mot_thuan: "thuan", cung_cham: "can_chu_dong", mot_cham: "can_chu_dong", khac: undefined };
const lopMuc = (m: string | undefined) => (m === "thuan" ? "the-tot" : m === "can_chu_dong" ? "the-chuy" : "border-line bg-surface/75");
const MAU_MOC = { em: "bg-jade", cang: "bg-[rgb(var(--chuy))]", hoi_tu: "bg-moon" } as const;

export function ChinMuoiNgay({ ten, ngaySinh, laSo }: { ten: string; ngaySinh: string; laSo: Record<string, unknown> }) {
  const { t, en } = useChuThoiGian();
  const { ma, ban } = useNgonNgu();
  const [ngayXem] = useState(ngayMayIso);
  const [chon, setChon] = useState<{ hang: number; doan: number }>({ hang: 0, doan: 0 });
  const [hetMoc, setHetMoc] = useState(false);
  const { data: kq, loi } = usePost<KetQua90>("/api/thoi-gian-toi/90-ngay", { ngay_sinh: ngaySinh, la_so: laSo, ngay_xem: ngayXem });
  if (loi || (kq && !kq.hang.length && !kq.moc.length)) return null;
  const khoang = (a: string, b: string) => (en ? dinhKhoangNgay(a, b, ma, "ngay_thang_ngan") : `${ngayNgan(a, false)} – ${ngayNgan(b, false)}`);
  const h = kq?.hang[chon.hang];
  const d = h?.doan[chon.doan];
  const doi = (hang: number, doan: number) => { setChon({ hang, doan }); ghi("chart_interacted", { mo_dun: "thoi_gian", kind: "90_ngay_doan", muc: kq?.hang[hang]?.doan[doan]?.muc }); };
  const moc = kq ? (hetMoc ? kq.moc : kq.moc.slice(0, 3)) : [];
  return (
    <section id="90-ngay" className="glass scroll-mt-24 space-y-4 rounded-2xl border border-gold/40 p-5 sm:p-6" data-testid="chin-muoi-ngay" aria-labelledby="cmn-td" aria-busy={!kq}>
      <div>
        <p className="eyebrow flex items-center gap-1.5"><CalendarRange className="size-4 text-gold" aria-hidden />{t("tg.cmn_eyebrow")}</p>
        <h2 id="cmn-td" className="mt-1 text-xl sm:text-2xl">{ten ? t("tg.cmn_td", { ten }) : t("tg.cmn_td_trong")}</h2>
      </div>
      {!kq ? <p className="min-h-64 text-sm text-fg-muted" aria-live="polite">{t("tg.cmn_dang")}</p> : (
        <>
          <p className="font-serif text-lg leading-snug" data-testid="cmn-tom">{kq.tom}</p>

          <div data-testid="cmn-truc">
            <div className="relative h-5 text-[11px] text-fg-faint" aria-hidden>
              {mocThang(kq).map((x) => <span key={x.ngay} className="absolute border-l border-line pl-1" style={{ left: `${x.trai}%` }}>{ngayNgan(x.ngay, en)}</span>)}
            </div>
            {kq.hang.map((x, i) => (
              <div key={x.ma} className="mt-1.5" role="group" aria-label={x.ten}>
                <p className="text-xs font-medium text-fg-muted">{x.ten}</p>
                <div className="relative mt-1 h-11">
                  {x.doan.map((o, j) => {
                    const v = viTri90(o.tu, o.den, kq);
                    const dang = chon.hang === i && chon.doan === j;
                    const lop = cn("absolute inset-y-0 flex items-center justify-center overflow-hidden rounded-lg border px-0.5 text-[11px] font-medium leading-tight",
                      lopMuc(o.muc), dang && "ring-2 ring-gold");
                    const st = { left: `${v.trai}%`, width: `calc(${v.rong}% - 2px)` };
                    return v.ngay < DOAN_BAM ? <span key={o.tu} className={lop} style={st} aria-hidden /> : (
                      <button key={o.tu} type="button" className={lop} style={st} aria-pressed={dang} data-muc={o.muc} data-testid="cmn-doan"
                        aria-label={`${x.ten}, ${khoang(o.tu, o.den)}${D(": ")}${o.nhan_muc}`} onClick={() => doi(i, j)}>
                        <span className={v.ngay < DOAN_CHU ? "hidden sm:inline" : undefined}>{o.nhan_muc}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
            {kq.moc.length > 0 && (
              <div className="mt-1.5" aria-hidden>
                <p className="text-xs font-medium text-fg-muted">{t("tg.cmn_sao")}</p>
                <div className="relative mt-1 h-4 border-b border-line">
                  {kq.moc.map((m, i) => <span key={i} className={cn("absolute top-0.5 size-3 -translate-x-1/2 rounded-full", MAU_MOC[m.huong])} style={{ left: `${Math.min(98.5, Math.max(1.5, viTri90(m.ngay, m.ngay, kq).trai))}%` }} />)}
                </div>
              </div>
            )}
          </div>

          {h && d && (
            <div className={cn("rounded-xl border p-4 text-sm", lopMuc(d.muc))} data-testid="cmn-chi-tiet" aria-live="polite">
              <div className="flex items-start justify-between gap-2">
                <p className="font-medium text-fg">{h.ten} · {khoang(d.tu, d.den)}{D(": ")}{d.nhan_muc}</p>
                <span className="flex shrink-0 gap-1">
                  {([[-1, ChevronLeft, "tg.cmn_truoc"], [1, ChevronRight, "tg.cmn_sau"]] as const).map(([b, Icon, nhan]) => (
                    <button key={b} type="button" aria-label={t(nhan)} disabled={!h.doan[chon.doan + b]} onClick={() => doi(chon.hang, chon.doan + b)}
                      className="vung-cham grid size-8 place-items-center rounded-full border border-line bg-surface/75 text-fg-muted hover:text-fg disabled:opacity-40"><Icon className="size-4" aria-hidden /></button>
                  ))}
                </span>
              </div>
              {d.y && <p className="mt-1.5 text-fg">{d.y}</p>}
              {d.viec && <p className="mt-1.5 text-fg-muted">{d.viec}</p>}
            </div>
          )}

          {kq.dang_de_y.length > 0 && (
            <div>
              <h3 className="text-base">{t("tg.cmn_de_y")}</h3>
              <ul className="mt-2 grid gap-2.5 sm:grid-cols-2">
                {kq.dang_de_y.map((q) => (
                  <li key={q.tu} className={cn("rounded-xl border p-3.5 text-sm", lopMuc(MUC_QUANG[q.kieu]))} data-testid="cmn-quang" data-kieu={q.kieu}>
                    <p className="font-semibold text-fg">{khoang(q.tu, q.den)}</p>
                    <p className="text-fg">{q.tieu_de}</p>
                    <p className="mt-1 text-fg-muted">{q.viec}</p>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {kq.moc.length > 0 && (
            <div>
              <h3 className="text-base">{t("tg.cmn_sao_td")}</h3>
              <ul className="mt-2 space-y-2.5 text-sm">
                {moc.map((m, i) => (
                  <li key={i} className="flex gap-2.5" data-testid="cmn-moc">
                    <span className={cn("mt-1.5 size-2.5 shrink-0 rounded-full", MAU_MOC[m.huong])} aria-hidden />
                    <span><b className="font-semibold text-fg">{en ? dinhNgay(m.ngay, ma, "ngay_thang") : ngayNgan(m.ngay, false)} · {m.ten}</b>
                      <span className="block text-fg-muted">{m.loi}{m.ve ? `${ma.startsWith("zh") ? "" : " "}${t("tg.cmn_ve", { ve: m.ve })}` : ""}</span></span>
                  </li>
                ))}
              </ul>
              {kq.moc.length > 3 && !hetMoc && (
                <button type="button" onClick={() => setHetMoc(true)} className="mt-2 min-h-8 text-sm text-gold underline underline-offset-4">{t("tg.cmn_them", { n: String(kq.moc.length - 3) })}</button>
              )}
            </div>
          )}

          {kq.thieu.includes("gio_sinh") && <p className="text-sm text-fg-muted" data-testid="cmn-thieu-gio">{t("tg.cmn_thieu_gio")}</p>}
          <VaoLich kq={kq} t={t} en={en} />
          {ban && kq.hang.length > 0 && <TheMay90 kq={kq} khoang={khoang} thang={(n) => dinhNgay(n, ma, "ngay_thang_ngan")} />}
          <details className="group text-xs text-fg-faint">
            <summary className="flex min-h-6 cursor-pointer list-none items-center gap-1 hover:text-fg-muted">{t("tg.cmn_cach_doc")} <ChevronDown className="size-3.5 transition-transform group-open:rotate-180" aria-hidden /></summary>
            <p className="mt-1">{kq.cach_doc}</p>
          </details>
        </>
      )}
    </section>
  );
}

/** Tệp .ics dựng ngay trên máy (không gửi gì lên máy chủ). Ngày chiêm tinh không tích sẵn khi đã có quãng: thường nhiều, dễ làm đầy lịch. */
function VaoLich({ kq, t, en }: { kq: KetQua90; t: ReturnType<typeof useChuThoiGian>["t"]; en: boolean }) {
  const dg = useDuong();
  const [quang, setQuang] = useState(true);
  const [sao, setSao] = useState(!kq.dang_de_y.length);
  const [bao, setBao] = useState<"xong" | "app" | "loi" | null>(null);
  if (!kq.dang_de_y.length && !kq.moc.length) return null;
  const url = `https://hieuban.com${dg("/thoi-gian-toi")}`;
  const ds = suKien90(kq, { quang, sao }, { sao: t("tg.cmn_lich_ten_sao"), ve: (ve) => t("tg.cmn_ve", { ve }), den: (n) => t("tg.cmn_lich_den", { ngay: ngayNgan(n, en) }), ghiChu: t("tg.cmn_lich_ghi") }, url);
  const tai = () => {
    const ok = taiTepIcs(dungIcs(ds, new Date(), t("tg.cmn_td_trong")), `${en ? "next-90-days" : "90-ngay-toi"}-${kq.tu}.ics`);
    setBao(!ok ? "loi" : appNhung(navigator.userAgent) ? "app" : "xong");
    ghi("chart_interacted", { mo_dun: "thoi_gian", kind: "90_ngay_lich", muc: `${quang ? "quang" : ""}${sao ? "_sao" : ""}`, so_muc: ds.length });
  };
  const o = [["quang", quang, setQuang, kq.dang_de_y.length, "tg.cmn_lich_quang"], ["sao", sao, setSao, kq.moc.length, "tg.cmn_lich_sao"]] as const;
  return (
    <div className="rounded-xl border border-line bg-surface/75 p-4 text-sm" data-testid="cmn-lich">
      <h3 className="text-base">{t("tg.cmn_lich_td")}</h3>
      <div className="mt-1 flex flex-wrap gap-x-5">
        {o.filter((x) => x[3] > 0).map(([ma, bat, dat, n, nhan]) => (
          <label key={ma} className="flex min-h-11 cursor-pointer items-center gap-2 text-fg">
            <input type="checkbox" className="size-5 accent-[rgb(var(--gold))]" checked={bat} onChange={(e) => { dat(e.target.checked); setBao(null); }} data-testid={`cmn-lich-${ma}`} />
            {t(nhan, { n: String(n) })}
          </label>
        ))}
      </div>
      <button type="button" onClick={tai} disabled={!ds.length} data-testid="cmn-lich-nut"
        className="mt-2 inline-flex min-h-11 items-center gap-2 rounded-full border border-gold/60 px-4 font-medium text-gold hover:bg-gold/10 disabled:opacity-40">
        <CalendarPlus className="size-4" aria-hidden />{t("tg.cmn_lich_nut", { n: String(ds.length) })}
      </button>
      <p className="mt-2 text-xs text-fg-muted" aria-live="polite">{t(bao ? `tg.cmn_lich_${bao}` : "tg.cmn_lich_mo_ta")}</p>
    </div>
  );
}

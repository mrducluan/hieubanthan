"use client";
// HL-1 — "Xem ngày tốt": thẻ ngày (máy chủ dựng sẵn bản công khai cho SEO) + cá nhân hoá theo hồ sơ trên máy
// (tuổi xung/hợp — ngày sinh chỉ gửi để tính, không lưu) + lịch tháng + tìm ngày tốt cho một việc.
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { kemNgonNgu } from "@/lib/sao-client";
import Link from "@/components/khung/Lien";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TheNgay } from "@/components/hoang-lich/TheNgay";
import { ChonNgayNhieu } from "@/components/hoang-lich/ChonNgayNhieu";
import { useHoSo } from "@/lib/hoso";
import { ghi } from "@/lib/do-luong";
import { dinhNgay } from "@/lib/dinh-dang";
import { CuoiBaiDoc, useBatDauDoc } from "@/components/khung/CuoiBaiDoc";
import {
  congNgay, homNayVN, thangIndex, type ChonNgayKq, type NgayTot, type ThangLich, type TomTatNgay,
} from "@/lib/hoang-lich";
import { useChuLich, useLinkLich } from "./chu-lich";
import { useCoTrang, useDuong } from "@/components/khung/NgonNgu";
import { LichAmNam } from "@/components/lich-am/LichAmNam";
import type { LichNgay } from "@/lib/lich-am";
import { useDuongCong } from "@/lib/truong-phai";
import { DongDiemKhac, KhungDuongCong } from "@/components/truong-phai/TruongPhaiLich";

export function LichThang({ t, chon }: { t: ThangLich; chon?: string }) {
  const { c, en, ma, thangNam } = useChuLich(), lk = useLinkLich();
  const THU = c("lich.thu").split(",");
  const homNay = homNayVN();
  const dau = (new Date(Date.UTC(t.nam, t.thang - 1, 1)).getUTCDay() + 6) % 7;   // thứ Hai = 0
  const truoc = t.thang === 1 ? { nam: t.nam - 1, thang: 12 } : { nam: t.nam, thang: t.thang - 1 };
  const sau = t.thang === 12 ? { nam: t.nam + 1, thang: 1 } : { nam: t.nam, thang: t.thang + 1 };
  // Ngoài cửa sổ index: link tháng trước/sau vẫn bấm được nhưng nofollow; hết phạm vi 1901–2099 thì ẩn.
  const rel = (n: { nam: number; thang: number }) => (thangIndex(n.nam, n.thang) ? undefined : "nofollow");
  return (
    <section aria-labelledby="lich-thang" className="glass rounded-2xl p-4 sm:p-5" data-testid="lich-thang">
      <div className="flex items-center justify-between">
        {truoc.nam >= 1901 ? <Link href={lk.thang(truoc.nam, truoc.thang)} rel={rel(truoc)} aria-label={c("lich.truoc")} className="vung-cham rounded-lg p-1.5 hover:bg-surface"><ChevronLeft className="size-5" /></Link> : <span />}
        <h2 id="lich-thang" className="text-lg">{en ? c("lich.tieu_de", { thang_nam: thangNam(t.nam, t.thang) }) : <>Lịch âm dương tháng {t.thang}/{t.nam}</>}</h2>
        {sau.nam <= 2099 ? <Link href={lk.thang(sau.nam, sau.thang)} rel={rel(sau)} aria-label={c("lich.sau")} className="vung-cham rounded-lg p-1.5 hover:bg-surface"><ChevronRight className="size-5" /></Link> : <span />}
      </div>
      <div className="mt-3 grid grid-cols-7 gap-1 text-center text-xs text-fg-faint">{THU.map((x) => <span key={x}>{x}</span>)}</div>
      <ol className="mt-1 grid grid-cols-7 gap-1">
        {Array.from({ length: dau }, (_, i) => <li key={`r${i}`} aria-hidden />)}
        {t.ngay.map((n) => {
          const so = Number(n.ngay.slice(8));
          const dangChon = n.ngay === chon, laHomNay = n.ngay === homNay;
          return (
            <li key={n.ngay}>
              <Link href={lk.ngay(n.ngay)} aria-current={dangChon ? "date" : undefined}
                aria-label={en ? c("lich.o", { ngay: dinhNgay(n.ngay, ma, "ngay_thang"), am: n.am, dao: n.hoang_dao ? c("the.hoang_dao_ngan") : c("the.hac_dao_ngan"), than: n.than, truc: n.truc,
                  dep: n.dep ? c("lich.dep") : "", ky: n.ky_dan_gian.length ? ", " + n.ky_dan_gian.join(", ") : "", hom_nay: laHomNay ? c("lich.hom_nay") : "" })
                  : `${so}/${t.thang}, âm ${n.am}, ${n.hoang_dao ? "Hoàng đạo" : "Hắc đạo"} ${n.than}, trực ${n.truc}${n.dep ? ", ngày đẹp" : ""}${n.ky_dan_gian.length ? ", " + n.ky_dan_gian.join(", ") : ""}${laHomNay ? ", hôm nay" : ""}`}
                className={`flex min-h-14 flex-col items-center justify-center rounded-lg border px-0.5 py-1 text-sm leading-tight transition-colors
                  ${dangChon ? "the-tot ring-2 ring-jade/50" : laHomNay ? "border-gold" : n.hoang_dao ? "border-[rgb(var(--tot)/0.6)] bg-[rgb(var(--tot)/0.1)] hover:border-jade" : "border-line/60 bg-surface hover:border-jade/50"}`}>
                <span className={`font-semibold ${n.hoang_dao ? "text-[rgb(var(--tot-chu))]" : ""}`}>{so}{n.dep && <span aria-hidden className="ml-0.5 text-[0.65rem] text-gold">★</span>}</span>
                <span className="text-[0.7rem] text-fg-muted">{n.am}</span>
              </Link>
            </li>
          );
        })}
      </ol>
      {en ? <p className="mt-3 flex flex-wrap items-center gap-3 text-xs text-fg-muted">
        <span><b className="text-[rgb(var(--tot-chu))]">{c("lich.chu_vang")}</b>{c("lich.chu_vang_y")}</span>
        <span><span className="text-gold">★</span>{c("lich.dep_y")}</span>
        <span>{c("lich.so_nho")}</span>
      </p> : <p className="mt-3 flex items-center gap-3 text-xs text-fg-muted">
        <span><b className="text-[rgb(var(--tot-chu))]">Số xanh</b>: hoàng đạo</span>
        <span><span className="text-gold">★</span> ngày đẹp (hoàng đạo, trực tốt)</span>
        <span>Số nhỏ: ngày âm</span>
      </p>}
    </section>
  );
}

function ChonNgay({ dsViec, tu, tuoi }: { dsViec: { ma: string; ten: string }[]; tu: string;
  tuoi: { nam_sinh: number; thang_sinh: number; ngay_sinh: number } | null }) {
  const { c, en, ngay: hienNgay } = useChuLich();
  const d = useDuong(), coTrang = useCoTrang(), lk = useLinkLich();
  const [viec, setViec] = useState(dsViec[0]?.ma ?? "");
  const [soThang, setSoThang] = useState(1);
  const [kq, setKq] = useState<ChonNgayKq | null>(null);
  const [loi, setLoi] = useState<string | null>(null);
  const [dang, setDang] = useState(false);
  const [dc] = useDuongCong();
  useEffect(() => { setKq(null); }, [dc]);           // TP-1: đổi phái → kết quả cũ không còn đúng

  async function tim() {
    setDang(true); setLoi(null);
    try {
      const r = await fetch("/api/lich/chon-ngay", kemNgonNgu("/api/lich/chon-ngay", {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ viec, tu, den: congNgay(tu, soThang * 30), ...(tuoi ?? {}) }),
      }));
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error((j as { error?: string }).error ?? c("tim.loi"));
      setKq(j as ChonNgayKq);
      ghi("good_day_searched", { viec, so_thang: soThang, co_tuoi: tuoi ? 1 : 0, so_ngay: (j as ChonNgayKq).ngay.length });
    } catch (e) { setLoi(e instanceof Error ? e.message : c("tim.loi")); }
    finally { setDang(false); }
  }

  return (
    <section aria-labelledby="chon-ngay" className="glass space-y-3 rounded-2xl p-5" data-testid="chon-ngay">
      <h2 id="chon-ngay" className="text-xl">{c("tim.tieu_de")}</h2>
      <div className="flex flex-wrap gap-2" role="group" aria-label={c("tim.chon_viec")}>
        {dsViec.map((v) => (
          <button key={v.ma} type="button" aria-pressed={viec === v.ma} onClick={() => { setViec(v.ma); setKq(null); }}
            className={`rounded-full border px-3 py-1.5 text-sm font-medium transition ${viec === v.ma ? "btn-primary-v2 border-transparent" : "border-line bg-surface text-fg-muted hover:border-jade/50 hover:text-fg"}`}>{v.ten}</button>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <label htmlFor="so-thang" className="text-fg-muted">{c("tim.trong")}</label>
        <select id="so-thang" value={soThang} onChange={(e) => { setSoThang(Number(e.target.value)); setKq(null); }}
          className="rounded-lg border border-line bg-bg/60 px-2 py-1">
          <option value={1}>{c("tim.30")}</option><option value={2}>{c("tim.60")}</option><option value={3}>{c("tim.90")}</option>
        </select>
        <Button size="sm" onClick={() => void tim()} disabled={dang || !viec}><Search aria-hidden />{dang ? c("tim.dang") : c("tim.nut")}</Button>
      </div>
      {!tuoi && coTrang("/than-so") && <p className="text-xs text-fg-muted">{`${c("tim.ho_so")} `}<Link href={d("/than-so")} className="text-gold hover:underline">{c("tim.tao_ho_so")}</Link></p>}
      {loi && <p role="alert" className="text-sm text-cinnabar">{loi}</p>}
      {kq && (
        <div data-testid="ket-qua-chon-ngay" aria-live="polite" ref={(el) => { el?.scrollIntoView({ behavior: "smooth", block: "nearest" }); }}>
          <DongDiemKhac ds={kq.diem_khac} testId="diem-khac-chon-ngay" />
          {kq.ngay.length === 0 ? <p className="text-sm text-fg-muted">{en ? c("tim.khong_co", { viec: kq.viec.ten.toLowerCase() }) : <>Khoảng này sách lịch không có ngày hợp riêng cho việc {kq.viec.ten.toLowerCase()} — thử khoảng dài hơn.</>}</p> : (
            <ol className="space-y-2">
              {kq.ngay.slice(0, 8).map((n: TomTatNgay) => (
                <li key={n.ngay}>
                  <Link href={lk.ngay(n.ngay)} className="flex flex-wrap items-baseline justify-between gap-2 rounded-xl border border-line/70 px-3 py-2 hover:border-gold/50">
                    {en ? <span><b>{hienNgay(n.ngay)}</b> <span className="text-sm text-fg-muted">{c("tim.am", { am: n.am, can_chi: n.can_chi })}</span></span>
                      : <span><b>{n.ngay.split("-").reverse().join("/")}</b> <span className="text-sm text-fg-muted">({n.am} âm · {n.can_chi})</span></span>}
                    <span className="text-xs font-semibold text-[rgb(var(--tot-chu))]">{n.diem_cong?.length ? n.diem_cong.join(" · ") : en ? c("tim.truc", { truc: n.truc }) : `trực ${n.truc}`}</span>
                  </Link>
                </li>
              ))}
            </ol>
          )}
          <p className="mt-2 text-xs text-fg-faint">{kq.cach_chon}{kq.tuoi ? c("tim.tuoi_xet", { can_chi: kq.tuoi.can_chi }) : ""}</p>
        </div>
      )}
    </section>
  );
}

/** `lichAm` (bản Việt): lịch năm âm mới (LA-UI) thay lưới tháng cũ; không có (bản Anh / engine cũ) → giữ `LichThang`. */
export function XemNgayTot({ banDau, thang, lichAm, homNay = homNayVN(), sauThe }: { banDau: NgayTot; thang: ThangLich | null; lichAm?: LichNgay | null; /** Hôm nay theo múi giờ của bản (mặc định giờ Việt Nam). */ homNay?: string; /** Ngay dưới thẻ ngày (nút gửi ngày của ba bản Hàn / Hoa). */ sauThe?: ReactNode }) {
  const { c, en } = useChuLich();
  const hoSo = useHoSo();
  const [d, setD] = useState<NgayTot>(banDau);
  const tuoi = useMemo(() => hoSo ? { nam_sinh: hoSo.nam, thang_sinh: hoSo.thang, ngay_sinh: hoSo.ngay } : null, [hoSo]);
  const [dc] = useDuongCong();

  useEffect(() => { setD(banDau); }, [banDau]);
  useEffect(() => {
    // Bản công khai (máy chủ dựng sẵn) theo mặc định; có tuổi hoặc đã đổi phái (TP-1) → tính lại cho đúng người xem.
    if (!tuoi && dc === "lich_viet") { setD(banDau); return; }
    let huy = false;
    fetch("/api/lich/ngay-tot", kemNgonNgu("/api/lich/ngay-tot", { method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ ngay: banDau.ngay, ...(tuoi ?? {}) }) }))
      .then((r) => r.ok ? r.json() : null).then((j) => { if (!huy && j) setD(j as NgayTot); })
      .catch(() => { /* giữ bản công khai */ });
    return () => { huy = true; };
  }, [tuoi, banDau, dc]);

  useBatDauDoc("xem_ngay", true);
  return (
    <div className="space-y-5">
      <KhungDuongCong diemKhac={d.diem_khac} />
      <TheNgay d={d} />
      {sauThe}
      <DongDiemKhac ds={d.diem_khac} />
      <ChonNgay dsViec={banDau.danh_sach_viec} tu={banDau.ngay >= homNay ? banDau.ngay : homNay} tuoi={tuoi} />
      <ChonNgayNhieu tu={banDau.ngay >= homNay ? banDau.ngay : homNay} dsViec={banDau.danh_sach_viec} />
      {lichAm ? <LichAmNam d={lichAm} homNay={homNay} chon={banDau.ngay} dangXem={banDau.ngay} lienKet />
        : thang && <LichThang t={thang} chon={banDau.ngay} />}
      <CuoiBaiDoc moDun="xem_ngay" cauHoi={c("cuoi.hoi")} />
    </div>
  );
}

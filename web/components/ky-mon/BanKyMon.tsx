"use client";
import { kemNgonNgu } from "@/lib/sao-client";
// Bàn Kỳ Môn theo giờ — CHỈ VẼ dữ liệu engine đã lập và đã đọc (mức, lời, cách cục). La bàn tám hướng (Bắc ở trên) tô theo
// mức engine chấm (lục / xám / hổ phách — không đỏ, không điểm số); chọn việc → engine chỉ hướng + giờ hợp trong ngày;
// bấm một khung giờ → xin engine bàn của giờ ấy. Không tên, không ngày sinh; không lưu gì.
import { useCallback, useEffect, useRef, useState } from "react";
import { LaBanKyMonSvg } from "@/components/ky-mon/LaBanKyMonSvg";
import { LichGio } from "@/components/ky-mon/LichGio";
import { LuoiHuongGio } from "@/components/ky-mon/LuoiHuongGio";
import { ghi } from "@/lib/do-luong";
import { CuoiBaiDoc, useBatDauDoc } from "@/components/khung/CuoiBaiDoc";
import { cn } from "@/lib/utils";
import { LUOI_BAC_TREN, type BanKM, type DanhMucKM, type GioLapKM, type GioTyKM, type HuongKM, type MucKM, type NgayKM, type PhepKM, type ViecKM } from "@/lib/ky-mon";
import { ChuHan } from "@/components/huyen-hoc/CauHan";
import { useNgonNgu } from "@/components/khung/NgonNgu";
import { D } from "@/components/khung/cau";
import { useChuKm } from "./chu";
import { gopTenHien, tenTheo, type DocTen } from "@/lib/ten-hien";
import { dinhNgay } from "@/lib/dinh-dang";
import { datBanHien, docCheDo, docGioLap, ghiCheDo, ghiGioLap, kinhDoMay, muiGioMay, nhanMuiGio, utcMay, type CheDoGio } from "@/lib/mui-gio-may";

const MAU: Record<MucKM, { o: string; cham: string; chu: string }> = {
  thuan: { o: "the-tot", cham: "bg-[rgb(var(--tot))] ring-2 ring-jade/30", chu: "font-semibold text-[rgb(var(--tot-chu))]" },
  binh: { o: "border-line bg-surface", cham: "bg-fg-faint", chu: "text-fg-muted" },
  cham: { o: "the-chuy", cham: "bg-[rgb(var(--chuy))] ring-2 ring-[rgb(var(--chuy)/0.3)]", chu: "font-semibold text-[rgb(var(--chuy-chu))]" },
};

type TuyChon = { phep: PhepKM; gio_ty: GioTyKM; utc: number; gio?: GioLapKM; kinh_do?: number };

async function goi<T>(duong: string, than: unknown): Promise<T | null> {
  try {
    const r = await fetch(duong, kemNgonNgu(duong, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(than) }));
    return r.ok ? ((await r.json()) as T) : null;
  } catch { return null; }
}

const ngayCua = (thoiDiem: string) => thoiDiem.slice(0, 10);
/** Giờ đầu của khung chứa `thoiDiem`, dạng "HH" khớp `luc` engine trả (00, 01, 03 … 21, 23). */
const khungCua = (thoiDiem: string) => { const h = Number(thoiDiem.slice(11, 13)); return String(h === 0 || h % 2 ? h : h - 1).padStart(2, "0"); };
const docNgayVi = (iso: string) => { const [y, m, d] = iso.split("-"); return `${Number(d)}/${Number(m)}/${y}`; };
/** Ngày hiển thị: bản Việt giữ d/m/yyyy như cũ; bản Anh qua Intl ("June 10, 2026"). */
const docNgayTheo = (en: boolean, ma: string) => (iso: string) => (en ? dinhNgay(iso, ma, "dai") : docNgayVi(iso));

export function BanKyMon({ banDau, ngayDau, viec }: { banDau: BanKM; ngayDau: NgayKM; viec: DanhMucKM["viec"] }) {
  const [ban, setBan] = useState(banDau);
  useBatDauDoc("kymon", true);   // bàn giờ hiện ngay khi vào trang (dựng ở máy chủ)
  const [ngay, setNgay] = useState(ngayDau);
  const [chonViec, setChonViec] = useState<ViecKM | null>(null);
  const [chonCung, setChonCung] = useState<number | null>(null);
  const [chuyenSau, setChuyenSau] = useState(false);
  const [cheDoHinh, setCheDoHinh] = useState<"luoi" | "la_ban">("luoi");
  const [tc, setTc] = useState<TuyChon>({ phep: banDau.tuy_chon.phep, gio_ty: banDau.tuy_chon.gio_ty, utc: banDau.tuy_chon.utc });
  const [dangTai, setDangTai] = useState(false);
  const [loi, setLoi] = useState(false);
  const luot = useRef(0);
  const { ngonNgu, ma, ban: banPhu } = useNgonNgu();
  const en = ngonNgu === "en";
  const t = useChuKm();
  const docNgay = docNgayTheo(en, banPhu ? ma : "en");
  // Giờ của bàn máy chủ dựng: Việt Nam; ba bản Hàn / Hoa: giờ nơi người đọc sống (sổ `gio_lich` của engine).
  const utcNha = banDau.tuy_chon.utc;
  const noiMay = () => (banPhu ? null : muiGioMay());   // tên nơi của máy là chữ Latin → ba bản kia chỉ ghi UTC±

  // KM-TZ: "may" = theo múi giờ máy người xem (mặc định), "vn" = theo giờ Việt Nam. Chưa gắn vào trang → null (bàn máy chủ).
  const [cheDo, setCheDo] = useState<CheDoGio | null>(null);
  const [iana, setIana] = useState<string | null>(null);
  const [utcMayNay, setUtcMayNay] = useState<number | null>(null);

  const tai = useCallback(async (o: { thoiDiem?: string; viec?: ViecKM | null; tc?: TuyChon; hien?: boolean; chonPhuong?: string }) => {
    let t = o.tc ?? tc;
    // Xem một ngày khác theo giờ máy: múi giờ có giờ mùa hè đổi độ lệch theo ngày → lấy độ lệch của chính ngày ấy.
    if (o.thoiDiem && cheDo === "may") { const u = utcMay(ngayCua(o.thoiDiem)); if (u !== null && u !== t.utc) { t = { ...t, utc: u }; setTc(t); } }
    const v = o.viec === undefined ? chonViec : o.viec;
    const chung = { utc: t.utc, phep: t.phep, gio_ty: t.gio_ty, ...(v ? { viec: v } : {}),
      ...(t.gio === "mat_troi" && t.kinh_do !== undefined ? { gio: "mat_troi" as const, kinh_do: t.kinh_do } : {}) };
    const toi = ++luot.current;
    setDangTai(true); setLoi(false);
    const [b, n] = await Promise.all([
      goi<BanKM>("/api/ky-mon/ban", { ...chung, ...(o.thoiDiem ? { thoi_diem: o.thoiDiem } : {}) }),
      goi<NgayKM>("/api/ky-mon/ngay", { ...chung, ...(o.thoiDiem ? { ngay: ngayCua(o.thoiDiem) } : {}) }),
    ]);
    if (toi !== luot.current) return;               // đã có lượt bấm mới hơn
    setDangTai(false);
    if (!b || !n) { setLoi(true); return; }
    setBan(b); setNgay(n); setChonCung(o.chonPhuong ? b.doc.huong.find((h) => h.phuong === o.chonPhuong)?.cung ?? null : null);
    // KM-LUOI: bấm một ô ở bảng hướng × giờ (cuối trang) → đưa phần đọc kỹ hướng ấy vào tầm mắt.
    if (o.chonPhuong) requestAnimationFrame(() => document.querySelector('[data-testid="km-chi-tiet"]')?.scrollIntoView({ block: "center", behavior: "smooth" }));
    // Trả lời nhanh + bảng tám hướng theo giờ ĐỒNG HỒ (bàn theo giờ mặt trời chỉ vẽ ở la bàn, có dòng ghi rõ).
    if (o.hien && !b.gio_mat_troi) datBanHien({ ban: b, utc: t.utc, iana: t.utc === utcNha ? null : noiMay() });
  }, [tc, chonViec, cheDo]);

  // KM-TZ — máy người xem ở múi giờ khác Việt Nam → lập lại bàn "bây giờ" theo giờ nơi họ đang ở, và báo cho Trả lời nhanh +
  // bảng tám hướng (kho lib/mui-gio-may.ts). Người xem chọn "giờ Việt Nam" thì nhớ trên máy, lần sau giữ nguyên.
  useEffect(() => {
    const u = utcMay();
    const c = docCheDo();
    setUtcMayNay(u); setIana(noiMay()); setCheDo(c);
    if (c === "may" && u !== null && u !== banDau.tuy_chon.utc) {
      const moi = { phep: banDau.tuy_chon.phep, gio_ty: banDau.tuy_chon.gio_ty, utc: u };
      setTc(moi);
      void tai({ tc: moi, hien: true }).then(() => { if (docGioLap() === "mat_troi") void batMatTroi(moi); });
    } else if (docGioLap() === "mat_troi") {
      void batMatTroi({ phep: banDau.tuy_chon.phep, gio_ty: banDau.tuy_chon.gio_ty, utc: c === "vn" ? utcNha : (u ?? utcNha) });
    }
    return () => datBanHien(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- chỉ chạy một lần lúc gắn vào trang
  }, []);

  // KM-TZ mục 5 — giờ mặt trời: xin vị trí (làm tròn 0,1° trên máy, không lưu toạ độ; chỉ nhớ LỰA CHỌN chế độ trên máy).
  const [mtTrangThai, setMtTrangThai] = useState<"" | "dang" | "loi">("");
  const batMatTroi = async (goc: TuyChon) => {
    setMtTrangThai("dang");
    const kd = await kinhDoMay();
    if (kd === null) { setMtTrangThai("loi"); ghiGioLap("dong_ho"); return; }
    setMtTrangThai("");
    const moi = { ...goc, gio: "mat_troi" as const, kinh_do: kd };
    setTc(moi);
    void tai({ tc: moi });
  };
  const doiGioLap = (g: GioLapKM) => {
    ghi("chart_interacted", { mo_dun: "kymon", kind: "doi_gio_lap", muc: g });
    ghiGioLap(g);
    if (g === "mat_troi") { void batMatTroi(tc); return; }
    setMtTrangThai("");
    const moi = { ...tc, gio: undefined, kinh_do: undefined };
    setTc(moi);
    void tai({ tc: moi });
  };

  const doiCheDo = (c: CheDoGio) => {
    if (utcMayNay === null) return;
    ghiCheDo(c); setCheDo(c);
    const moi = { ...tc, utc: c === "vn" ? utcNha : utcMayNay };   // giữ chế độ giờ mặt trời (kinh độ không đổi)
    setTc(moi);
    ghi("chart_interacted", { mo_dun: "kymon", kind: "doi_mui_gio", muc: c });
    void tai({ tc: moi, hien: true });
  };
  const khacVN = utcMayNay !== null && utcMayNay !== utcNha;

  const d = ban.doc;
  const ten = tenTheo(gopTenHien(ban.ten_hien, ngay.ten_hien), en);
  const huong = new Map(d.huong.map((h) => [h.cung, h]));
  const dangXem: HuongKM | null = (chonCung ? huong.get(chonCung) : null) ?? (d.viec?.cung ? huong.get(d.viec.cung) ?? null : null);
  // Bàn theo giờ mặt trời: khung / ngày của bàn là theo giờ mặt trời (đúng như khung engine trả); `thoi_diem` là giờ đồng hồ.
  const tdBan = ban.gio_mat_troi?.thoi_diem_mat_troi ?? ban.thoi_diem;
  const khungDangXem = khungCua(tdBan);

  const doiViec = (v: ViecKM | null) => {
    setChonViec(v);
    ghi("chart_interacted", { mo_dun: "kymon", kind: "chon_viec", muc: v ?? "tat_ca" });
    void tai({ viec: v, thoiDiem: tdBan });
  };

  return (
    <div data-testid="ban-ky-mon" aria-busy={dangTai}>
      {khacVN && cheDo && (
        <p className="mb-4 flex flex-wrap items-center gap-x-2 gap-y-1 rounded-xl border border-line/70 bg-surface px-3 py-2 text-sm text-fg-muted" data-testid="km-mui-gio">
          <span>{cheDo === "vn" ? t.mg_vn : t.mg_may(nhanMuiGio(utcMayNay!, iana))}</span>
          <button type="button" onClick={() => doiCheDo(cheDo === "vn" ? "may" : "vn")} className="vung-cham text-gold underline decoration-dotted"
            data-testid="km-doi-mui-gio">{cheDo === "vn" ? t.mg_nut_may(nhanMuiGio(utcMayNay!, iana)) : t.mg_nut_vn}</button>
        </p>
      )}
      <fieldset className="mb-5" data-testid="km-chon-viec">
        <legend className="mb-2 text-sm text-fg-muted">{t.viec_hoi}</legend>
        <div className="flex flex-wrap gap-2">
          {[{ ma: null as ViecKM | null, ten: t.xem_chung }, ...viec].map((v) => (
            <button key={v.ma ?? "chung"} type="button" onClick={() => doiViec(v.ma)} aria-pressed={chonViec === v.ma}
              className={cn("vung-cham rounded-full border px-3 py-1.5 text-sm font-medium transition", chonViec === v.ma
                ? "btn-primary-v2 border-transparent" : "border-line bg-surface text-fg-muted hover:border-jade/50 hover:text-fg")}>{v.ten}</button>
          ))}
        </div>
      </fieldset>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)]">
        <div>
          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex rounded-full border border-line/80 bg-surface p-0.5 text-xs shadow-sm" data-testid="km-che-do-hinh" role="group" aria-label={t.che_do_aria}>
              <button
                type="button"
                aria-pressed={cheDoHinh === "luoi"}
                onClick={() => setCheDoHinh("luoi")}
                className={cn(
                  "rounded-full px-3 py-1 font-semibold transition-all",
                  cheDoHinh === "luoi" ? "btn-primary-v2" : "text-fg-muted hover:text-fg",
                )}
              >
                {t.ban_9}
              </button>
              <button
                type="button"
                aria-pressed={cheDoHinh === "la_ban"}
                onClick={() => {
                  setCheDoHinh("la_ban");
                  ghi("chart_interacted", { mo_dun: "kymon", kind: "doi_che_do_hinh", muc: "la_ban" });
                }}
                className={cn(
                  "rounded-full px-3 py-1 font-semibold transition-all",
                  cheDoHinh === "la_ban" ? "btn-primary-v2" : "text-fg-muted hover:text-fg",
                )}
              >
                {t.la_ban_8}
              </button>
            </div>
            <label className="flex cursor-pointer items-center gap-1.5 text-xs text-fg-muted">
              <input type="checkbox" className="accent-[rgb(var(--gold))]" checked={chuyenSau} onChange={(e) => setChuyenSau(e.target.checked)} />
              {t.hien_sao_than}
            </label>
          </div>
          <p className="mb-2 text-sm text-fg-muted" data-testid="km-gio">
            {t.gio} <span className="text-fg">{t.ten_gio(ten("chi", d.gio.chi))}</span> ({d.gio.khung}) {t.ngay} {docNgay(ngayCua(tdBan))} ·{" "}
            <span className={MAU[d.gio.muc].chu}>{d.gio.muc_nhan}</span>
          </p>
          {ban.gio_mat_troi && (
            <p className="mb-2 rounded-lg border border-gold/30 bg-gold/5 px-2.5 py-1.5 text-xs text-fg-muted" data-testid="km-mat-troi">
              {t.mt_dong(ban.gio_mat_troi.thoi_diem_mat_troi.slice(11, 16), ban.gio_mat_troi.lech_phut, d.gio.khung_dong_ho ?? d.gio.khung)}
            </p>
          )}
          {cheDoHinh === "luoi" ? (
            <div className="grid grid-cols-3 gap-1.5" role="group" aria-label={t.luoi_aria}>
              {LUOI_BAC_TREN.map((k) => {
                const h = huong.get(k);
                if (!h) return (
                  <div key={k} className="flex aspect-square flex-col items-center justify-center rounded-xl border border-line/70 bg-surface text-center text-xs text-fg-faint">
                    <span>{t.dun(ban.ban.am_duong === "duong")}</span><span className="text-base font-medium text-fg">{t.cuc(ban.ban.cuc)}</span>
                  </div>
                );
                const chon = dangXem?.cung === k;
                return (
                  <button key={k} type="button" data-cung={k} data-muc={h.muc} aria-pressed={chon}
                    onClick={() => { setChonCung(k); ghi("chart_interacted", { mo_dun: "kymon", kind: "chon_huong", muc: h.muc }); }}
                    className={cn("relative flex aspect-square flex-col items-center justify-center rounded-xl border p-1 text-center transition",
                      MAU[h.muc].o, chon && "ring-2 ring-gold", d.viec?.cung === k && "outline outline-1 outline-gold/70")}>
                    <span className="text-[0.7rem] uppercase tracking-wide text-fg-faint">{ten("huong", h.phuong)}</span>
                    <span className="mt-0.5 text-lg leading-tight text-fg">{h.cua.ten}</span>
                    <span className={cn("mt-0.5 text-[0.7rem] leading-tight", MAU[h.muc].chu)}>{h.muc_nhan}{h.noi_bat ? " ★" : ""}</span>
                    {chuyenSau && (
                      <span className="mt-0.5 line-clamp-1 text-[0.62rem] text-fg-faint">
                        {h.sao.ten.replace("Thiên ", "")} · {h.than.ten}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          ) : (
            <LaBanKyMonSvg
              ban={ban.ban}
              huongMap={huong}
              dangXemCung={dangXem?.cung ?? null}
              viecCung={d.viec?.cung}
              chuyenSau={chuyenSau}
              en={en}
              ten={ten}
              onChonCung={(cung, muc) => {
                setChonCung(cung);
                ghi("chart_interacted", { mo_dun: "kymon", kind: "chon_huong", muc });
              }}
            />
          )}
          <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-fg-faint" aria-label={t.chu_thich_aria}>
            {(["thuan", "binh", "cham"] as MucKM[]).map((m) => (
              <li key={m} className="flex items-center gap-1.5"><span className={cn("h-2 w-2 rounded-full", MAU[m].cham)} aria-hidden />{t.muc[m]}</li>
            ))}
            <li>{t.sao_ghi}</li>
          </ul>
        </div>

        <div className="min-w-0 space-y-4">
          <p className="text-lg leading-relaxed text-fg" data-testid="km-tom-tat">{d.tom_tat}</p>
          {d.viec && (
            <div className="rounded-2xl border border-gold/40 bg-gold/5 p-4" data-testid="km-viec">
              <p className="eyebrow">{d.viec.ten}</p>
              <p className="mt-1.5 leading-relaxed">{d.viec.loi}</p>
              {d.viec.khong_vong && (
                <p className="the-chuy mt-2 rounded-xl border p-3 text-sm leading-relaxed text-fg" data-testid="km-viec-trong">{d.viec.khong_vong.loi}</p>
              )}
              {ngay.viec && ngay.viec.gio_tot.length > 0 && (
                <>
                  <p className="mt-3 text-sm text-fg-muted">{t.gio_hop_viec(docNgay(ngay.ngay))}</p>
                  <ul className="mt-1.5 space-y-1 text-sm">
                    {ngay.viec.gio_tot.map((g) => (
                      <li key={g.luc}>
                        <button type="button" className="text-left underline decoration-gold/50 underline-offset-4 hover:text-gold"
                          onClick={() => { ghi("chart_interacted", { mo_dun: "kymon", kind: "chon_gio", muc: "gio_tot" }); void tai({ thoiDiem: `${ngay.ngay}T${g.luc}` }); }}>
                          {g.loi}</button>{g.ban_dem ? <span className="text-fg-faint">{t.gio_dem}</span> : null}{chonViec && !ban.gio_mat_troi && <LichGio ngay={ngay.ngay} khung={g.khung} utc={tc.utc} viec={d.viec!.ten} maViec={chonViec} phuong={ten("huong", g.phuong)} loi={g.loi} />}
                      </li>
                    ))}
                  </ul>
                </>
              )}
              {ngay.viec?.loi && <p className="mt-3 text-sm text-fg-muted">{ngay.viec.loi}</p>}
              {(ngay.viec?.gio_vua?.length ?? 0) > 0 && (
                <div className="mt-3 text-sm text-fg-muted" data-testid="km-gio-vua">
                  <p>{ngay.viec!.loi_vua}</p>
                  <ul className="mt-1.5 space-y-1">
                    {ngay.viec!.gio_vua!.map((g) => (
                      <li key={g.luc}>
                        <button type="button" className="text-left underline decoration-line underline-offset-4 hover:text-gold"
                          onClick={() => { ghi("chart_interacted", { mo_dun: "kymon", kind: "chon_gio", muc: "gio_vua" }); void tai({ thoiDiem: `${ngay.ngay}T${g.luc}` }); }}>
                          {g.loi}</button>{chonViec && !ban.gio_mat_troi && <LichGio ngay={ngay.ngay} khung={g.khung} utc={tc.utc} viec={d.viec!.ten} maViec={chonViec} phuong={ten("huong", g.phuong)} loi={g.loi} />}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {(ngay.viec?.gio_sach?.length ?? 0) > 0 && (
                <div className="mt-3 text-sm text-fg-muted" data-testid="km-gio-sach">
                  <p>{ngay.viec!.loi_sach_gio}</p>
                  <ul className="mt-1.5 space-y-1">
                    {ngay.viec!.gio_sach!.map((g) => (
                      <li key={g.luc}>
                        <button type="button" className="text-left underline decoration-line underline-offset-4 hover:text-gold"
                          onClick={() => { ghi("chart_interacted", { mo_dun: "kymon", kind: "chon_gio", muc: "gio_sach" }); void tai({ thoiDiem: `${ngay.ngay}T${g.luc}` }); }}>
                          {g.loi}</button>{chonViec && !ban.gio_mat_troi && <LichGio ngay={ngay.ngay} khung={g.khung} utc={tc.utc} viec={d.viec!.ten} maViec={chonViec} loi={g.loi} />}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {((d.viec.chuyen_nghia?.length ?? 0) > 0 || d.viec.sach) && (
                <details className="mt-3 rounded-xl border border-line/60 bg-bg/40 p-3 text-sm" data-testid="km-chuyen-nghia">
                  <summary className="cursor-pointer text-fg">{t.sach_viec_hoi}</summary>
                  <ul className="mt-2 space-y-3">
                    {d.viec.sach && (
                      <li data-testid="km-viec-sach">
                        <p className="text-fg">{t.cau_sach_cua}</p>
                        <p className="mt-0.5 text-xs leading-relaxed text-fg-faint">
                          <ChuHan>{d.viec.sach.han}</ChuHan>{d.viec.sach.am ? ` (${d.viec.sach.am})` : ""} — {d.viec.sach.y}
                          {d.viec.sach.ham_y ? ` ${d.viec.sach.ham_y}` : ""}
                        </p>
                        {d.viec.sach.cau_ket && <p className="mt-0.5 text-xs text-fg-faint">{d.viec.sach.cau_ket}</p>}
                      </li>
                    )}
                    {(d.viec.chuyen_nghia ?? []).map((c) => (
                      <li key={c.ma}>
                        <p className="text-fg">{c.ten_co}</p>
                        <p className="mt-0.5 text-xs text-fg-faint"><ChuHan>{c.sach.han}</ChuHan>{c.sach.am ? ` (${c.sach.am})` : ""} — {c.sach.y}</p>
                        {c.hom_nay && <p className="mt-1">{t.ngay_nay}{c.linh_vuc_ten ? D(" ({0}): ", c.linh_vuc_ten.toLowerCase()) : D(": ")}{c.hom_nay}</p>}
                      </li>
                    ))}
                    {d.viec.nguyen_tac && (
                      <li>
                        <p className="text-fg">{d.viec.nguyen_tac.ten_co}</p>
                        <p className="mt-0.5 text-xs text-fg-faint"><ChuHan>{d.viec.nguyen_tac.sach.han}</ChuHan>{d.viec.nguyen_tac.sach.am ? ` (${d.viec.nguyen_tac.sach.am})` : ""} — {d.viec.nguyen_tac.sach.y}</p>
                        <p className="mt-1">{d.viec.nguyen_tac.nghia}</p>
                      </li>
                    )}
                  </ul>
                  {!d.viec.sach?.cau_ket && (d.viec.chuyen_nghia ?? []).some((c) => c.sach.cau_ket) && (
                    <p className="mt-2 text-xs text-fg-faint" data-testid="km-chuyen-nghia-cau-ket">{(d.viec.chuyen_nghia ?? []).find((c) => c.sach.cau_ket)!.sach.cau_ket}</p>
                  )}
                </details>
              )}
              {d.viec.ghi_chu && <p className="mt-3 text-sm text-fg-muted" data-testid="km-ghi-chu-viec">{d.viec.ghi_chu}</p>}
              {d.viec.ranh_gioi && <p className="mt-3 text-xs text-fg-faint">{d.viec.ranh_gioi}</p>}
            </div>
          )}
          {d.luu_y_gio.map((l) => <p key={l} className="the-chuy rounded-xl border p-3 text-sm leading-relaxed text-fg">{l}</p>)}
          {(d.gio.hop_sach ?? []).filter(() => !d.viec?.gio_sach).map((h) => (
            <p key={h.ma} className="rounded-xl border border-line/60 bg-surface p-3 text-sm leading-relaxed text-fg" data-testid="km-hop-sach">{h.loi}</p>
          ))}
          {d.hiem.map((h) => <p key={h.ma} className="the-tot rounded-xl border p-3 text-sm text-fg">{h.loi}</p>)}
          {d.khong_vong && (
            <details className="rounded-xl border border-line/60 bg-surface p-3 text-sm" data-testid="km-khong-vong">
              <summary className="cursor-pointer leading-relaxed text-fg"><span aria-hidden>◌ </span>{d.khong_vong.loi}</summary>
              <p className="mt-2 leading-relaxed text-fg-muted">{d.khong_vong.nen}</p>
              <p className="mt-2 text-xs text-fg-faint">{d.khong_vong.can_cu}</p>
              {d.khong_vong.sach && <p className="mt-1 text-xs text-fg-faint" lang={ngonNgu === "vi" ? "vi" : undefined}>{d.khong_vong.sach}</p>}
            </details>
          )}

          {dangXem ? <ChiTietHuong h={dangXem} cauKet={d.cau_ket} viec={viec} chonViec={chonViec} doiViec={doiViec} en={en} ten={ten} /> : <p className="text-sm text-fg-muted">{t.cham_huong}</p>}
          {loi && <p role="alert" className="text-sm font-medium text-[rgb(var(--chuy-chu))]">{t.loi_tai}</p>}
        </div>
      </div>

      <section aria-labelledby="km-ngay" className="mt-8">
        <h2 id="km-ngay" className="text-xl">{t.muoi_ba(docNgay(ngay.ngay))}</h2>
        <p className="mt-1 text-sm text-fg-muted">{t.bam_khung}</p>
        <ol className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4" data-testid="km-13-gio">
          {ngay.gio.map((g) => {
            const dang = ngay.ngay === ngayCua(tdBan) && g.luc.slice(0, 2) === khungDangXem;
            return (
              <li key={g.luc}>
                <button type="button" aria-current={dang ? "time" : undefined} data-muc={g.muc}
                  onClick={() => { ghi("chart_interacted", { mo_dun: "kymon", kind: "chon_gio", muc: g.muc }); void tai({ thoiDiem: `${ngay.ngay}T${g.luc}` }); }}
                  className={cn("w-full rounded-xl border p-2.5 text-left text-sm transition", MAU[g.muc].o, dang && "ring-2 ring-gold")}>
                  <span className="flex items-baseline justify-between gap-2"><span className="text-fg">{t.ten_gio(ten("chi", g.chi).replace(/ \(.*\)$/, ""))}</span><span className="text-xs text-fg-faint">{g.khung}{g.khung_dong_ho && <span className="block text-[0.7rem]" data-testid="km-khung-dong-ho">{t.mt_khung_dh(g.khung_dong_ho)}</span>}</span></span>
                  <span className={cn("mt-1 block text-xs leading-snug", MAU[g.muc].chu)}>
                    {g.viec ? `${ten("huong", g.viec.phuong)} · ${t.cua_ngan(g.viec.cua)}` : g.huong_thuan.length ? g.huong_thuan.map((p) => ten("huong", p)).join(t.ke) : g.luu_y[0] ?? g.muc_nhan}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </section>

      <LuoiHuongGio ngay={ngay} tieuDe={t.luoi_tieu_de(docNgay(ngay.ngay))} en={en} ten={ten}
        dangXem={{ khung: ngay.ngay === ngayCua(tdBan) ? khungDangXem : null, phuong: dangXem?.phuong ?? null }}
        onChon={(luc, phuong, muc) => {
          ghi("chart_interacted", { mo_dun: "kymon", kind: "luoi_huong_gio", muc });
          void tai({ thoiDiem: `${ngay.ngay}T${luc}`, chonPhuong: phuong });
        }} />

      <details className="mt-6 rounded-2xl border border-line/70 p-4 text-sm" data-testid="km-cach-tinh">
        <summary className="cursor-pointer text-fg">{t.cach_tinh}</summary>
        <p className="mt-3 text-fg-muted">
          {t.cach_tinh_p({ dun: `${t.dun(ban.ban.am_duong === "duong")} ${t.cuc(ban.ban.cuc)}`, tiet: ten("tiet_km", ban.ban.tiet.ten),
            ngay: ten("giap_tu", ban.ban.can_chi.ngay), gio: ten("giap_tu", ban.ban.can_chi.gio), tuan: ten("giap_tu", ban.ban.tuan_thu),
            phu: ten("sao_km", ban.ban.truc_phu.sao), su: ten("cua_km", ban.ban.truc_su.cua), utc: `${tc.utc >= 0 ? "+" : ""}${tc.utc}` })}
        </p>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <label className="block"><span className="text-fg-muted">{t.phep}</span>
            <select className="mt-1 w-full rounded-lg border border-line bg-surface p-2" value={tc.phep}
              onChange={(e) => { const moi = { ...tc, phep: e.target.value as PhepKM }; setTc(moi); ghi("chart_interacted", { mo_dun: "kymon", kind: "doi_phai", muc: moi.phep }); void tai({ tc: moi, thoiDiem: tdBan }); }}>
              <option value="sach_bo">{t.phep_sach_bo}</option>
              <option value="tri_nhuan">{t.phep_tri_nhuan}</option>
            </select></label>
          <label className="block"><span className="text-fg-muted">{t.gio_23}</span>
            <select className="mt-1 w-full rounded-lg border border-line bg-surface p-2" value={tc.gio_ty}
              onChange={(e) => { const moi = { ...tc, gio_ty: e.target.value as GioTyKM }; setTc(moi); void tai({ tc: moi, thoiDiem: tdBan }); }}>
              <option value="da_ty">{t.gio_ty_da}</option>
              <option value="sang_ngay">{t.gio_ty_sang}</option>
            </select></label>
          <label className="block sm:col-span-2"><span className="text-fg-muted">{t.gio_lap}</span>
            <select className="mt-1 w-full rounded-lg border border-line bg-surface p-2" value={tc.gio === "mat_troi" ? "mat_troi" : "dong_ho"}
              data-testid="km-gio-lap" onChange={(e) => doiGioLap(e.target.value as GioLapKM)}>
              <option value="dong_ho">{t.gio_lap_dong_ho}</option>
              <option value="mat_troi">{t.gio_lap_mat_troi}</option>
            </select>
            <span className="mt-1 block text-xs text-fg-faint">{mtTrangThai === "dang" ? t.mt_dang : mtTrangThai === "loi" ? t.mt_loi : t.mt_ghi}</span></label>
        </div>
        {ban.tuy_chon.phep_ghi_chu && <p className="mt-2 text-xs text-fg-faint">{ban.tuy_chon.phep_ghi_chu}</p>}
      </details>
      <CuoiBaiDoc moDun="kymon" cauHoi={t.cuoi_cau} />
    </div>
  );
}

function ChiTietHuong({ h, cauKet, viec, chonViec, doiViec, en, ten }: {
  h: HuongKM; cauKet?: string; viec?: DanhMucKM["viec"]; chonViec?: ViecKM | null; doiViec?: (v: ViecKM) => void; en: boolean; ten: DocTen;
}) {
  const { ngonNgu } = useNgonNgu();
  const t = useChuKm();
  // RS-5 PR 3: engine đã tính sẵn các việc hợp cửa của hướng (`hop_viec`; hướng nên đi chậm → rỗng) — trước đây không hiện.
  const hop = (viec ?? []).filter((v) => h.hop_viec.includes(v.ma));
  return (
    <article className="glass-read rounded-2xl p-4" data-testid="km-chi-tiet" aria-live="polite">
      <h3 className="text-lg text-fg">{t.huong_cua(ten("huong", h.phuong), h.cua.ten)} <span className={cn("ml-1 text-sm", MAU[h.muc].chu)}>· {h.muc_nhan}</span></h3>
      <p className="mt-2 leading-relaxed">{h.cua.loi}</p>
      {h.khong_vong && <p className="mt-2 text-sm text-[rgb(var(--chuy-chu))]" data-testid="km-huong-trong"><span aria-hidden>◌ </span>{t.trong_nhan}</p>}
      {hop.length > 0 && doiViec && (
        <div className="mt-2 flex flex-wrap items-center gap-1.5" data-testid="km-hop-viec">
          <span className="text-xs text-fg-muted">{t.hop_viec}</span>
          {hop.map((v) => (
            <button key={v.ma} type="button" onClick={() => doiViec(v.ma)} aria-pressed={chonViec === v.ma}
              className={cn("vung-cham min-h-8 rounded-full border px-2.5 text-xs font-medium transition-colors", chonViec === v.ma ? "btn-primary-v2 border-transparent" : "border-[rgb(var(--tot)/0.6)] bg-[rgb(var(--tot)/0.1)] text-[rgb(var(--tot-chu))] hover:bg-jade/15")}>
              {v.ten}
            </button>
          ))}
        </div>
      )}
      <dl className="mt-3 space-y-1.5 text-sm">
        <div><dt className="inline font-semibold text-[rgb(var(--tot-chu))]">{t.nen}</dt><dd className="inline">{h.cua.nen}</dd></div>
        <div><dt className="inline font-semibold text-[rgb(var(--chuy-chu))]">{t.tranh}</dt><dd className="inline">{h.cua.tranh}</dd></div>
      </dl>
      {h.cuu_don && h.cuu_don.length > 0 && h.cuu_don.map((cd) => (
        <div key={cd.ma} className="mt-3 rounded-xl border border-gold/40 bg-gold/5 p-3 text-sm" data-testid="km-cuu-don">
          <p className="font-medium text-gold">Cửu Độn · {cd.ten}</p>
          {/* `nghia_doi_thuong` và `mat_tich_cuc` cùng một ý → chỉ in một; hướng đang vướng thì engine thay bằng câu nói rõ vướng gì. */}
          {cd.nghia_doi_thuong ? <p className="mt-1 text-sm leading-relaxed text-fg">{cd.nghia_doi_thuong}</p>
            : cd.mat_tich_cuc && <p className="mt-1 text-sm leading-relaxed text-fg"><b className="font-semibold text-[rgb(var(--tot-chu))]">Hợp:</b> {cd.mat_tich_cuc}</p>}
          <p className="mt-1 text-xs text-fg-muted">{cd.dieu_kien}</p>
          <p className="the-chuy mt-2 rounded-lg border p-2 text-xs leading-relaxed"><b className="font-semibold text-[rgb(var(--chuy-chu))]">Nên chú ý:</b> {cd.mat_tieu_cuc_can_chu_y}</p>
          {cd.sach_ghi?.han && (
            <p className="mt-2 border-l-2 border-gold/40 pl-2 text-xs text-fg-faint">
              {cd.sach_ghi.loi && <span className="block text-fg-muted">{cd.sach_ghi.loi}</span>}
              <ChuHan>{cd.sach_ghi.han}</ChuHan> {cd.sach_ghi.nguon ? `— ${cd.sach_ghi.nguon}` : ""}
            </p>
          )}
          {cd.sach_ghi_khac?.han && (
            <p className="mt-1 text-xs text-fg-faint" data-testid="km-cuu-don-khac">
              {cd.sach_ghi_khac.loi} <ChuHan>{cd.sach_ghi_khac.han}</ChuHan>
            </p>
          )}
          {cd.dien_giai_theo && <p className="mt-1 text-xs text-fg-faint">Lời đời thường: {cd.dien_giai_theo}</p>}
        </div>
      ))}
      {h.cach.map((c) => (
        <div key={c.ma} className={cn("mt-3 rounded-xl border p-3 text-sm", c.loai === "cat" ? "the-tot" : "the-chuy")}>
          <p className={cn("font-semibold", c.loai === "cat" ? "text-[rgb(var(--tot-chu))]" : "text-[rgb(var(--chuy-chu))]")}>
            {c.loai === "cat" ? t.diem_sang : t.nen_de_y}{D(": ")}<span className="text-fg">{c.ten}</span>
          </p>
          <p className="mt-1 leading-relaxed text-fg-muted">{c.loi} {c.nen}</p>
        </div>
      ))}
      <p className="mt-3 text-sm text-fg-muted">
        {t.di_cung(h.sao.ten, h.sao.tom.toLowerCase(), h.than.ten, h.than.tom.toLowerCase())}
        {h.can_cu[1] ? <span className="block mt-1 text-xs text-fg-faint">{h.can_cu[1]}</span> : null}
      </p>
      <details className="mt-3 text-sm">
        <summary className="cursor-pointer text-fg-muted">{t.vi_sao}</summary>
        <ul className="mt-2 space-y-1.5 text-fg-muted">
          {h.can_cu.map((c) => <li key={c}>{c}</li>)}
          {h.cach.map((c) => <li key={c.ma}>{c.ten}{c.han && c.han !== c.ten ? ` (${c.han})` : ""}{D(": ")}{c.dieu_kien}</li>)}
          {[h.cua.sach, h.sao.sach, h.than.sach, ...h.cach.map((c) => c.sach)].filter(Boolean).map((s) => <li key={s as string} lang={ngonNgu === "vi" ? "vi" : undefined}>{s}</li>)}
        </ul>
        {cauKet && [h.cua.sach, h.sao.sach, h.than.sach, ...h.cach.map((c) => c.sach)].join(" ").includes(t.nguyen_van_dau) && (
          <p className="mt-2 text-xs leading-relaxed text-fg-faint" data-testid="km-cau-ket-huong">{cauKet}</p>
        )}
      </details>
    </article>
  );
}

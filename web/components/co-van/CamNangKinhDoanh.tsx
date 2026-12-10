"use client";
// Chặng 2 — Cẩm nang 5 trụ (CN-BV, phương án A "bản vẽ mặt bằng", chọn sau mockup 2026-12-03):
// nhập chủ cơ sở (lấy từ hồ sơ) + 1–3 mặt bằng (đo cửa bằng la bàn điện thoại / ảnh vệ tinh, chọn nhanh 8 hướng, khoảng năm);
// kết quả mở bằng SƠ ĐỒ mặt bằng xoay theo cửa, bảng so sánh chỉ khi ≥ 2 điểm (không điểm số), rồi tới các trụ còn lại.
// Web chỉ thu số và vẽ — mọi hướng, sao, mức, ngày là của engine.
import { useEffect, useRef, useState } from "react";
import { AlertTriangle, CalendarCheck, CheckCircle2, ChevronDown, Clock, Compass, Plus, Store, TrendingUp, Users } from "lucide-react";
import Link from "@/components/khung/Lien";
import { CuoiBaiDoc, useBatDauDoc } from "@/components/khung/CuoiBaiDoc";
import { ghi } from "@/lib/do-luong";
import { ngaySinhIso, useHoSo } from "@/lib/hoso";
import { docMatBang, luuMatBang } from "@/lib/mat-bang";
import type { MatBangBanCo } from "@/lib/ma-hoa-ban-co";
import { cn } from "@/lib/utils";
import { useNgonNgu } from "@/components/khung/NgonNgu";
import { chuCamNang } from "@/lib/chu/cam-nang";
import { dinhNgay } from "@/lib/dinh-dang";
import { NhacToi } from "@/components/khung/NhacToi";
import { NutChiaSeCuaHang } from "@/components/chia-se/NutChiaSeCuaHang";
import { khoaMatBang, tichLoanDau, useLoanDau } from "@/lib/loan-dau";
import { maChip, type KetQuaCamNang, type MatBangKq, type MucCung, type NgayKt } from "./cam-nang/kieu";
import { SoDoMatBang } from "./cam-nang/SoDoMatBang";
import { KHOANG_NAM, metGui, moiMatBang, namGui, TheMatBangNhap, type MatBangNhap } from "./cam-nang/TheMatBangNhap";

const mau = (en: boolean): MatBangNhap[] => {
  const { c } = chuCamNang(en ? "en" : "vi");
  return [
    { ...moiMatBang(1, en), ten_diem: c("cn.mau_a"), do_huong: "135", nguon_do: "tay", cach_nam: "chinh_xac", nam_xay: "2016", rong: "4", sau: "18" },
    { ...moiMatBang(2, en), ten_diem: c("cn.mau_b"), do_huong: "270", nguon_do: "tay", cach_nam: "khong_ro", rong: "8", sau: "10", mat_phu: "phai", mat_phu_cua: true },
  ];
};
const THU = ["Chủ nhật", "Thứ hai", "Thứ ba", "Thứ tư", "Thứ năm", "Thứ sáu", "Thứ bảy"];
const MAU_HANH: Record<string, string> = {
  "Kim": "var(--hanh-kim, rgb(var(--fg-muted)))",
  "Mộc": "var(--hanh-moc, rgb(var(--jade)))",
  "Thủy": "var(--hanh-thuy, rgb(var(--moon)))",
  "Hỏa": "var(--hanh-hoa, rgb(var(--cinnabar)))",
  "Thổ": "var(--hanh-tho, rgb(var(--gold)))",
};

function ngayVN(iso: string, en = false): string {
  const [y, m, d] = iso.split("-").map(Number) as [number, number, number];
  if (![y, m, d].every(Number.isFinite)) return iso;
  if (en) return dinhNgay(iso, "en", "dai");
  return `${THU[new Date(Date.UTC(y, m - 1, d)).getUTCDay()]}, ${String(d).padStart(2, "0")}/${String(m).padStart(2, "0")}/${y}`;
}

function ViSao({ children }: { children: React.ReactNode }) {
  const { c } = chuCamNang(useNgonNgu().ngonNgu);
  return (
    <details className="group mt-3 text-sm">
      <summary className="inline-flex min-h-8 cursor-pointer list-none items-center gap-1 text-fg-faint hover:text-fg">
        <ChevronDown className="size-4 transition-transform group-open:rotate-180" aria-hidden /> {c("cn.vi_sao")}
      </summary>
      <div className="mt-1.5 leading-relaxed text-fg-faint">{children}</div>
    </details>
  );
}

function Tru({ so, tieuDe, icon: Icon, children, id }: { so: number; tieuDe: string; icon: typeof Store; children: React.ReactNode; id: string }) {
  return (
    <section className="glass rounded-2xl border border-line/80 p-5 sm:p-6" data-testid={id}>
      <h4 className="flex items-start gap-2.5 font-serif text-2xl leading-snug text-fg">
        <Icon className="mt-1.5 size-5 shrink-0 text-gold" aria-hidden />
        <span><span className="text-gold">{so}.</span> {tieuDe}</span>
      </h4>
      <div className="mt-3 text-base leading-relaxed text-fg-muted">{children}</div>
    </section>
  );
}

export function CamNangKinhDoanh({ matBangTuBanCo }: { matBangTuBanCo?: MatBangBanCo[] | null }) {
  const { ngonNgu, ma: maNn } = useNgonNgu();
  const { c, en } = chuCamNang(ngonNgu);
  const hs = useHoSo();
  const [ngay, setNgay] = useState("");
  const [thang, setThang] = useState("");
  const [nam, setNam] = useState("");
  const [gioiTinh, setGioiTinh] = useState<"nam" | "nu">("nam");
  const [gioSinh, setGioSinh] = useState("");
  const [suaChu, setSuaChu] = useState(false);
  const [dsMb, setDsMb] = useState<MatBangNhap[]>([moiMatBang(1, en)]);
  const [moDo, setMoDo] = useState<number | null>(null);
  const [laMau, setLaMau] = useState(false);
  const [dang, setDang] = useState(false);
  const [loi, setLoi] = useState<string | null>(null);
  const [kq, setKq] = useState<KetQuaCamNang | null>(null);
  const [xem, setXem] = useState(0);
  const [daTichMau, setDaTichMau] = useState<Set<string>>(new Set());   // mẫu: chỉ trên trang, không lưu
  const loanDau = useLoanDau();
  const [guiCuoi, setGuiCuoi] = useState<{ ngay_sinh: string; gioi_tinh: string; mb: Record<string, unknown>[] } | null>(null);
  const ketQuaRef = useRef<HTMLDivElement>(null);
  const daNap = useRef(false);
  useBatDauDoc("cam_nang_kd", Boolean(kq));

  useEffect(() => {
    if (!hs) return;
    setNgay(String(hs.ngay)); setThang(String(hs.thang)); setNam(String(hs.nam));
    if (hs.gioi_tinh === "nam" || hs.gioi_tinh === "nu") setGioiTinh(hs.gioi_tinh);
    if (hs.gio && hs.do_tin_gio !== "unknown") setGioSinh(hs.gio);
  }, [hs]);

  // Hồ sơ cửa hàng đã lưu (dùng chung với "Mặt bằng & Khai trương") → điền vào thẻ đầu một lần.
  useEffect(() => {
    if (daNap.current || matBangTuBanCo?.length) return;
    daNap.current = true;
    const h = docMatBang();
    if (!h) return;
    const k = KHOANG_NAM.some((x) => x.nam === h.nam_xay);
    setDsMb([{ ...moiMatBang(1), ten_diem: c("cn.da_luu"), loai_hinh: h.loai_hinh, do_huong: String(h.do_huong), nguon_do: "do",
      cach_nam: h.cach_nam === "khong_ro" ? "khong_ro" : h.cach_nam === "khoang" && k ? "khoang" : "chinh_xac",
      nam_xay: h.nam_xay ? String(h.nam_xay) : "", khoang: k && h.nam_xay ? h.nam_xay : 2010 }]);
  }, [matBangTuBanCo]);

  useEffect(() => {
    if (!matBangTuBanCo?.length) return;
    setDsMb(matBangTuBanCo.slice(0, 3).map((m, i) => ({
      ...moiMatBang(i + 1, en), ten_diem: m.ten_diem, loai_hinh: m.loai_hinh, do_huong: String(m.do_huong), nguon_do: "tay",
      cach_nam: m.nam_xay ? "chinh_xac" : "khong_ro", nam_xay: m.nam_xay ? String(m.nam_xay) : "",
    })));
  }, [matBangTuBanCo]);

  const ngaySinh = (() => {
    const d = Number(ngay), m = Number(thang), y = Number(nam);
    if (!(d >= 1 && m >= 1 && m <= 12 && y >= 1930 && y <= 2025)) return null;
    const t = new Date(Date.UTC(y, m - 1, d));
    return t.getUTCDate() === d && t.getUTCMonth() === m - 1 ? ngaySinhIso({ ngay: d, thang: m, nam: y }) : null;
  })();
  const coHoSo = Boolean(hs) && !suaChu && !laMau;

  function napMau() {
    setDsMb(mau(en));
    setLaMau(true);
    if (!ngaySinh) { setNgay("2"); setThang("12"); setNam("1988"); setGioiTinh("nam"); setGioSinh("08:30"); }
  }

  async function lapCamNang() {
    if (dang) return;
    if (!ngaySinh) { setLoi(c("loi.ngay_sinh")); return; }
    const mbGui = [];
    for (const m of dsMb) {
      if (m.do_huong.trim() === "") continue;
      const doSo = Number(m.do_huong.replace(",", "."));
      if (!(doSo >= 0 && doSo < 360)) { setLoi(c("loi.huong", { ten: m.ten_diem })); return; }
      const nx = namGui(m);
      if (nx === "loi") { setLoi(c("loi.nam_xay", { ten: m.ten_diem })); return; }
      const rong = metGui(m.rong, 200), sau = metGui(m.sau, 300);
      if ((m.rong.trim() && rong === undefined) || (m.sau.trim() && sau === undefined)) {
        setLoi(c("loi.kich_thuoc", { ten: m.ten_diem })); return;
      }
      mbGui.push({ ten_diem: m.ten_diem.trim(), loai_hinh: m.loai_hinh, do_huong: doSo, ...(nx != null ? { nam_xay: nx } : {}),
        ...(rong && sau ? { rong, sau } : {}), ...(m.mat_phu ? { mat_phu: m.mat_phu, mat_phu_cua: m.mat_phu_cua } : {}) });
    }
    setDang(true); setLoi(null);
    try {
      const res = await fetch("/api/doanh-chu/cam-nang-kinh-doanh", {
        method: "POST",
        headers: { "content-type": "application/json", ...(en ? { "x-ngon-ngu": maNn } : {}) },
        body: JSON.stringify({
          ngay_sinh: ngaySinh, gioi_tinh: gioiTinh,
          gio_sinh: /^([01]\d|2[0-3]):[0-5]\d$/.test(gioSinh.trim()) ? gioSinh.trim() : null,
          mat_bang_ung_vien: mbGui,
        }),
      });
      const data = (await res.json().catch(() => null)) as (KetQuaCamNang & { error?: string }) | null;
      if (!res.ok || !data?.chon_dia_diem_cua_hang) { setLoi(data?.error ?? c("loi.chua_lap")); return; }
      setKq(data); setXem(0); setDaTichMau(new Set());
      setGuiCuoi({ ngay_sinh: ngaySinh, gioi_tinh: gioiTinh, mb: mbGui });
      const dau = dsMb.find((m) => m.do_huong.trim() !== "");
      const nx = dau ? namGui(dau) : null;
      if (dau && !laMau && nx !== "loi") {
        luuMatBang({ v: 1, loai_hinh: dau.loai_hinh, do_huong: Number(dau.do_huong.replace(",", ".")),
          cach_nam: dau.cach_nam, ...(nx != null ? { nam_xay: nx } : {}) });
      }
      ghi("chart_interacted", { mo_dun: "doanh_chu", kind: "cam_nang_xem", so_mb: mbGui.length, bac: data.bac_phan_tich,
        do_bang_may: dsMb.some((m) => m.nguon_do === "do") });
      requestAnimationFrame(() => ketQuaRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
    } catch {
      setLoi(c("loi.mang"));
    } finally {
      setDang(false);
    }
  }

  const dsKq = kq?.chon_dia_diem_cua_hang.so_sanh_mat_bang ?? [];
  const mb: MatBangKq | undefined = dsKq[Math.min(xem, dsKq.length - 1)];

  return (
    <div className="space-y-8" data-testid="cam-nang-kinh-doanh">
      <section className="glass rounded-2xl border border-line/80 p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="max-w-2xl">
            <h3 className="font-serif text-2xl text-fg sm:text-3xl">{c("cn.ten")}</h3>
            <p className="mt-2 text-base leading-relaxed text-fg-muted">
              {c("cn.dan")}
            </p>
          </div>
          <button type="button" onClick={napMau} data-testid="cam-nang-nap-2-mat-bang"
            className="min-h-10 rounded-full border border-line px-4 text-sm text-fg-muted hover:border-gold/50 hover:text-fg">
            {c("cn.mau")}
          </button>
        </div>

        {/* CHỦ CƠ SỞ */}
        <div className="mt-6">
          <p className="text-sm font-medium text-fg">{c("cn.chu")}</p>
          {coHoSo && hs ? (
            <div className="mt-2 flex flex-wrap items-center gap-3 rounded-2xl border border-line/70 bg-bg/40 px-4 py-3 text-base">
              <span className="text-fg">{hs.ho_ten}</span>
              <span className="text-fg-muted tabular-nums">{String(hs.ngay).padStart(2, "0")}/{String(hs.thang).padStart(2, "0")}/{hs.nam}</span>
              <span className="text-fg-muted">{gioiTinh === "nu" ? c("cn.nu") : c("cn.nam")}{gioSinh ? ` · ${gioSinh}` : c("cn.chua_gio")}</span>
              <button type="button" onClick={() => setSuaChu(true)} className="ml-auto text-sm text-gold underline-offset-4 hover:underline">{c("cn.sua_nguoi_khac")}</button>
            </div>
          ) : (
            <div className="mt-2 grid gap-3 sm:grid-cols-[minmax(0,17rem)_minmax(0,8rem)_minmax(0,10rem)]">
              <div>
                <span className="mb-1 block text-sm text-fg-muted" id="cn-ns">{c("cn.ngay_sinh")}</span>
                <div className="grid grid-cols-[4.5rem_4.75rem_minmax(0,1fr)] gap-1.5" role="group" aria-labelledby="cn-ns">
                  <input aria-label={c("cn.ngay")} inputMode="numeric" value={ngay} placeholder={c("cn.ngay")} data-testid="cam-nang-ngay"
                    onChange={(e) => setNgay(e.target.value.replace(/\D/g, "").slice(0, 2))}
                    className="min-h-11 rounded-xl border border-line bg-bg px-2 text-center text-base text-fg" />
                  <input aria-label={c("cn.thang")} inputMode="numeric" value={thang} placeholder={c("cn.thang")}
                    onChange={(e) => setThang(e.target.value.replace(/\D/g, "").slice(0, 2))}
                    className="min-h-11 rounded-xl border border-line bg-bg px-2 text-center text-base text-fg" />
                  <input aria-label={c("cn.nam_sinh")} inputMode="numeric" value={nam} placeholder={c("cn.nam_sinh")}
                    onChange={(e) => setNam(e.target.value.replace(/\D/g, "").slice(0, 4))}
                    className="min-h-11 rounded-xl border border-line bg-bg px-2 text-center text-base text-fg" />
                </div>
              </div>
              <label className="block">
                <span className="mb-1 block text-sm text-fg-muted">{c("cn.gioi_tinh")}</span>
                <select value={gioiTinh} onChange={(e) => setGioiTinh(e.target.value as "nam" | "nu")}
                  className="min-h-11 w-full rounded-xl border border-line bg-bg px-3 text-base text-fg">
                  <option value="nam">{c("cn.nam")}</option>
                  <option value="nu">{c("cn.nu")}</option>
                </select>
              </label>
              <label className="block">
                <span className="mb-1 block text-sm text-fg-muted">{c("cn.gio_sinh")}</span>
                <input type="time" value={gioSinh} onChange={(e) => setGioSinh(e.target.value)} data-testid="cam-nang-gio-sinh"
                  className="min-h-11 w-full rounded-xl border border-line bg-bg px-3 text-base text-fg" />
              </label>
            </div>
          )}
          {!gioSinh && <p className="mt-2 text-sm text-fg-faint">{c("cn.ba_cung")}</p>}
        </div>

        {/* MẶT BẰNG */}
        <div className="mt-6 space-y-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="text-sm font-medium text-fg">{c("cn.mb_dang_xet")} <span className="font-normal text-fg-muted">{c("cn.mb_toi_da")}</span></p>
          </div>
          {dsMb.map((m, i) => (
            <TheMatBangNhap key={i} mb={m} i={i} coTheXoa={dsMb.length > 1}
              sinh={ngaySinh ? { birth_date: ngaySinh, gender: gioiTinh } : null}
              moDo={moDo === i} setMoDo={(v) => setMoDo(v ? i : null)}
              sua={(p) => { setLaMau(false); setDsMb((c) => c.map((x, k) => (k === i ? { ...x, ...p } : x))); }}
              xoa={() => { setDsMb((c) => c.filter((_, k) => k !== i)); setMoDo(null); }} />
          ))}
          {dsMb.length < 3 && (
            <button type="button" onClick={() => setDsMb((cu) => [...cu, moiMatBang(cu.length + 1, en)])}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-dashed border-line px-4 text-sm text-gold hover:border-gold/60">
              <Plus className="size-4" aria-hidden /> {c("cn.them_mb")}
            </button>
          )}
        </div>

        {loi && (
          <p role="alert" className="the-chuy mt-4 flex items-center gap-2 rounded-xl border px-4 py-2.5 text-base font-medium text-[rgb(var(--chuy-chu))]">
            <AlertTriangle className="size-4 shrink-0" aria-hidden /> {loi}
          </p>
        )}
        <button type="button" onClick={() => void lapCamNang()} disabled={dang} data-testid="cam-nang-nut-lap"
          className="mt-5 inline-flex min-h-12 items-center gap-2 rounded-full bg-gold px-6 text-base font-semibold text-bg transition-opacity hover:opacity-90 disabled:opacity-60">
          <Compass className="size-5" aria-hidden />
          {dang ? c("cn.dang_ve") : c("cn.ve")}
        </button>
        {laMau && <p className="mt-2 text-sm text-fg-faint">{c("cn.dung_mau")}</p>}
      </section>

      {kq && (
        <div ref={ketQuaRef} className="scroll-mt-24 space-y-6" data-testid="cam-nang-ket-qua">
          {/* TRỤ 2 lên đầu: sơ đồ là câu trả lời người ta cần nhất */}
          <section className="glass rounded-2xl border border-gold/40 p-5 sm:p-6" data-testid="cn-tru-2-dia-diem">
            <h4 className="font-serif text-2xl text-fg">{c("kq.so_do")}</h4>
            <p className="mt-1 text-base text-fg-muted">
              {c("kq.chu_cung", { quai: "\u0000" }).split("\u0000").flatMap((ph, i) => i === 0 ? [ph] : [<b key="q" className="text-fg">{kq.chon_dia_diem_cua_hang.menh_quai_chu}</b>, ph])}{" "}
              {kq.chon_dia_diem_cua_hang.huong_hop_menh_chu.join(", ")}.
            </p>

            {kq.chon_dia_diem_cua_hang.bang_so_sanh && <BangSoSanhView bang={kq.chon_dia_diem_cua_hang.bang_so_sanh} />}

            {dsKq.length > 1 && (
              <div className="mt-5 flex flex-wrap gap-2" role="tablist" aria-label={c("kq.chon_mb")}>
                {dsKq.map((m, i) => (
                  <button key={m.thu_tu} type="button" role="tab" aria-selected={xem === i} onClick={() => setXem(i)}
                    className={cn("min-h-10 rounded-full border px-4 text-sm", xem === i ? "border-gold bg-gold/15 text-gold" : "border-line text-fg-muted hover:text-fg")}>
                    {m.ten_diem} · {m.phuong_huong}
                    {!laMau && loanDau[khoaMatBang(m.ten_diem, m.do_huong)] && (
                      <span className="ml-1.5 text-jade">{c("kq.da_xem", { n: loanDau[khoaMatBang(m.ten_diem, m.do_huong)]!.t.length })}</span>
                    )}
                  </button>
                ))}
              </div>
            )}

            {mb ? (
              <div className="mt-5 space-y-4" data-testid={`cn-mat-bang-${mb.thu_tu}`}>
                <p className="text-base leading-relaxed text-fg">{mb.tong_quan}</p>
                {mb.van_doi && (
                  <p className="flex items-start gap-2.5 rounded-2xl border border-moon/40 bg-moon/[0.06] p-4 text-base leading-relaxed text-fg" data-testid="cn-van-doi">
                    <Clock className="mt-1 size-4 shrink-0 text-moon" aria-hidden />
                    <span>{mb.van_doi}</span>
                  </p>
                )}
                {mb.canh_bao_kiem_huong && (
                  <p className="the-chuy flex items-start gap-2.5 rounded-2xl border p-4 text-base text-fg">
                    <AlertTriangle className="mt-1 size-4 shrink-0 text-[rgb(var(--chuy-chu))]" aria-hidden /> {mb.canh_bao_kiem_huong}
                  </p>
                )}
                {mb.so_do && <SoDoMatBang soDo={mb.so_do} khuVuc={mb.danh_sach_khu_vuc} ten={mb.ten_diem} khung={mb.khung} matPhu={mb.mat_phu} />}
                {mb.mat_phu && <MatPhuView mp={mb.mat_phu} />}
                {mb.doi_nam && (
                  <div className="flex flex-wrap items-start gap-3 rounded-2xl border border-gold/30 bg-gold/[0.05] p-4" data-testid="cn-doi-nam">
                    <CalendarCheck className="mt-1 size-4 shrink-0 text-gold" aria-hidden />
                    <p className="min-w-0 flex-1 text-base leading-relaxed text-fg">{mb.doi_nam.loi}</p>
                    {!en && <NhacToi ngay={mb.doi_nam.lap_xuan} ma={`ch.lap_xuan.${mb.doi_nam.nam_toi}`} moDun="phongthuy"
                      nhan={c("kq.lap_xuan", { nam: mb.doi_nam.nam_toi, phia: mb.doi_nam.giu_yen_toi.map((x) => x.phuong).join(", ") || c("kq.giua") })}
                      duong="/co-van-kinh-doanh" />}
                  </div>
                )}
                {mb.so_do && guiCuoi?.mb[mb.thu_tu - 1] && (
                  <NutChiaSeCuaHang
                    yeuCau={{ ngay_sinh: guiCuoi.ngay_sinh, gioi_tinh: guiCuoi.gioi_tinh, mat_bang: chiMatBangThe(guiCuoi.mb[mb.thu_tu - 1]!) }}
                    huong={mb.so_do.find((o) => o.cua)?.phuong ?? null} tenMacDinh={laMau ? "" : mb.ten_diem.slice(0, 24)} />
                )}
                {!mb.so_do && <KhuDanhSach mb={mb} />}
                {mb.khong_ro_nam_xay && <p className="text-sm text-fg-muted">{mb.khong_ro_nam_xay}</p>}
                {mb.thanh_mon_quyet && (
                  <div className="rounded-2xl border border-gold/30 bg-gold/[0.05] p-4 text-base leading-relaxed text-fg">
                    <p className="font-medium text-gold">{c("kq.thanh_mon")}</p>
                    <p className="mt-1">{mb.thanh_mon_quyet.luan_giai}</p>
                  </div>
                )}
              </div>
            ) : (
              <p className="mt-4 rounded-xl border border-dashed border-line p-4 text-base text-fg-muted">
                {c("kq.chua_huong")}
              </p>
            )}

            <LoanDau kq={kq} ten={mb?.ten_diem}
              daTich={!laMau && mb ? new Set(loanDau[khoaMatBang(mb.ten_diem, mb.do_huong)]?.t ?? []) : daTichMau}
              setDaTich={(st) => { if (!laMau && mb) tichLoanDau(khoaMatBang(mb.ten_diem, mb.do_huong), [...st]); else setDaTichMau(st); }}
              luuTrenMay={!laMau && Boolean(mb)} />
          </section>

          <Tru so={1} tieuDe={c("kq.t1")} icon={TrendingUp} id="cn-tru-1-thi-truong">
            <p className="font-medium text-gold">{kq.mo_rong_thi_truong.ten_mui_nhon}</p>
            <p className="mt-1.5">{kq.mo_rong_thi_truong.chien_luoc_cot_loi}</p>
            {kq.mo_rong_thi_truong.ngu_hanh && <NguHanhBars ds={kq.mo_rong_thi_truong.ngu_hanh} it={kq.mo_rong_thi_truong.hanh_it} />}
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              <div className="rounded-xl border border-line/60 bg-bg/40 p-4">
                <p className="font-medium text-fg">{c("kq.nen_giu")}</p>
                <p className="mt-1">{kq.mo_rong_thi_truong.rui_ro_can_giu}</p>
              </div>
              <div className="rounded-xl border border-line/60 bg-bg/40 p-4">
                <p className="font-medium text-fg">{kq.mo_rong_thi_truong.nhan_nganh ?? c("kq.nganh_bo_tro")}</p>
                <p className="mt-1">{kq.mo_rong_thi_truong.nganh_nghe_bo_tro_van_9}</p>
              </div>
            </div>
            <p className="mt-4 rounded-xl border border-jade/30 bg-jade/5 p-4 text-fg">
              <span className="font-medium text-jade">{c("kq.di_xa")}</span>
              <ChipCung muc={kq.mo_rong_thi_truong.muc_thien_di} cung="Thiên Di" />{kq.mo_rong_thi_truong.goc_nhin_thien_di}
            </p>
            {kq.mo_rong_thi_truong.thuat_ngu_mui_nhon && (
              <ViSao>{c("kq.vi_sao_mui_nhon", { nhom: kq.mo_rong_thi_truong.thuat_ngu_mui_nhon })}</ViSao>
            )}
          </Tru>

          <Tru so={2} tieuDe={c("kq.t2")} icon={Users} id="cn-tru-3-nhan-su">
            <ul className="space-y-2.5">
              {kq.phoi_hop_nhan_su.manh_ghep_vai_tro_can_bu.map((v) => (
                <li key={v} className="rounded-xl border border-line/60 bg-bg/40 p-4 text-fg">{v}</li>
              ))}
            </ul>
            <p className="mt-3 rounded-xl border border-gold/30 bg-gold/5 p-4 text-fg">
              <ChipCung muc={kq.phoi_hop_nhan_su.muc_no_boc} cung="Nô Bộc" />{kq.phoi_hop_nhan_su.cach_giao_quyen_theo_no_boc}
            </p>
            <p className="mt-2 text-sm text-fg-faint">{kq.phoi_hop_nhan_su.ranh_gioi_phap_ly}</p>
          </Tru>

          <div className="grid gap-6 lg:grid-cols-2">
            <Tru so={3} tieuDe={c("kq.t3")} icon={Compass} id="cn-tru-4-van-phong">
              <ul className="list-disc space-y-2 pl-5">{kq.bo_tri_van_phong_chu.nguyen_tac_4_diem.map((d) => <li key={d}>{d}</li>)}</ul>
            </Tru>
            <Tru so={4} tieuDe={c("kq.t4")} icon={Store} id="cn-tru-5-cua-hang">
              <ul className="list-disc space-y-2 pl-5">{kq.bo_tri_cua_hang_buon_ban.nguyen_tac_quay_thu_ngan_va_cua.map((d) => <li key={d}>{d}</li>)}</ul>
              <p className="mt-3 border-t border-line/60 pt-3 text-fg">
                <span className="font-medium text-jade">{c("kq.thue_mua")}</span>
                <ChipCung muc={kq.bo_tri_cua_hang_buon_ban.muc_dien_trach} cung="Điền Trạch" />{kq.bo_tri_cua_hang_buon_ban.chien_luoc_mat_bang_dien_trach}
              </p>
            </Tru>
          </div>

          {kq.ngay_khai_truong && kq.ngay_khai_truong.length > 0 && (
            <NgayKhaiTruong ds={kq.ngay_khai_truong} cach={kq.ngay_cach_chon} />
          )}

          <CuoiBaiDoc moDun="cam_nang_kd" cauHoi={c("kq.cuoi_hoi")} />
        </div>
      )}
    </div>
  );
}

/** Mức cung Tử vi engine đọc thẳng (`cham_cung`); chưa có giờ sinh thì không hiện. */
function ChipCung({ muc, cung }: { muc?: MucCung | null; cung: string }) {
  const { c } = chuCamNang(useNgonNgu().ngonNgu);
  if (!muc) return null;
  const ten = c(`kq.cung.${{ "Thiên Di": "thien_di", "Nô Bộc": "no_boc", "Điền Trạch": "dien_trach" }[cung] ?? "thien_di"}` as never);
  return (
    <span className="chip-muc mr-2 inline-block rounded-full px-2.5 py-0.5 align-middle text-sm" data-muc={muc} data-testid="chip-cung" title={c("kq.cung_title", { cung: ten })}>
      {c("kq.cung_chip", { cung: ten, muc: c(`mc.${muc}` as never) })}
    </span>
  );
}

/** Thẻ chia sẻ chỉ nhận phần mặt bằng engine cần để đặt khu (không mặt phụ). */
function chiMatBangThe(m: Record<string, unknown>): Record<string, unknown> {
  const { mat_phu: _a, mat_phu_cua: _b, ...con } = m;
  void _a; void _b;
  return con;
}

function MatPhuView({ mp }: { mp: NonNullable<MatBangKq["mat_phu"]> }) {
  const { c } = chuCamNang(useNgonNgu().ngonNgu);
  return (
    <div className="rounded-2xl border border-line/70 bg-surface/40 p-4 sm:p-5" data-testid="cn-mat-phu">
      <p className="font-serif text-xl text-fg">{c("kq.mat_phu", { ben: c(mp.ben === "trai" ? "kq.ben.trai" : "kq.ben.phai") })}</p>
      <p className="mt-1 text-base leading-relaxed text-fg">{mp.loi}</p>
      <ol className="mt-3 grid gap-2 sm:grid-cols-3">
        {mp.doan.map((d) => (
          <li key={d.thu_tu} className={cn("rounded-xl border p-3 text-sm", mp.doan_goi_y === d.thu_tu ? "chip-muc" : "border-line/60 bg-bg/40")}
            data-muc={mp.doan_goi_y === d.thu_tu ? maChip(d.muc) : undefined}>
            <p className="font-medium text-fg">{d.vi_tri}</p>
            <p className="text-fg-muted">{c("kq.phia", { phuong: d.phuong })}{d.du_nien ? ` · ${d.du_nien}` : ""}{d.thanh_mon ? c("kq.thanh_mon_chip") : ""}</p>
          </li>
        ))}
      </ol>
      <ul className="mt-3 space-y-1.5 text-sm leading-relaxed text-fg-muted">
        {mp.ghi_chu.map((g) => <li key={g}>{g}</li>)}
      </ul>
    </div>
  );
}

function KhuDanhSach({ mb }: { mb: MatBangKq }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {mb.danh_sach_khu_vuc.map((kv) => (
        <div key={kv.ma} className="rounded-xl border border-line/60 bg-bg/40 p-4 text-base">
          <p className="font-medium text-fg">{kv.ten}: <span className="text-gold">{kv.phuong_goi_y}</span></p>
          <p className="mt-1 text-fg-muted">{kv.thuan_loi}</p>
        </div>
      ))}
    </div>
  );
}

function BangSoSanhView({ bang }: { bang: NonNullable<KetQuaCamNang["chon_dia_diem_cua_hang"]["bang_so_sanh"]> }) {
  const { c } = chuCamNang(useNgonNgu().ngonNgu);
  return (
    <div className="mt-5" data-testid="cn-bang-so-sanh">
      <p className="text-sm font-medium text-fg">{c("ss.dat")}</p>
      <div className="mt-2 overflow-x-auto">
        <table className="w-full min-w-[30rem] border-collapse text-[15px]">
          <thead>
            <tr className="border-b border-line text-left text-sm text-fg-muted">
              <th className="py-2 pr-3 font-medium">{c("ss.tieu_chi")}</th>
              {bang.mat_bang.map((t) => <th key={t} className="py-2 pr-3 font-medium text-fg">{t}</th>)}
            </tr>
          </thead>
          <tbody>
            {bang.tieu_chi.map((tc, i) => (
              <tr key={tc.ma} className="border-b border-line/50 align-top">
                <td className="py-2.5 pr-3 text-fg-muted">{tc.ten}</td>
                {(bang.o[i] ?? []).map((o, j) => (
                  <td key={j} className="py-2.5 pr-3">
                    <span className="inline-flex items-center gap-2 text-fg">
                      <i className={cn("inline-block size-2.5 shrink-0 rounded-full", o.muc ? "chip-muc" : "bg-line")} data-muc={maChip(o.muc)}
                        style={o.muc ? { background: "rgb(var(--muc))" } : undefined} aria-hidden />
                      {o.chu}{o.muc && <span className="sr-only"> ({c(`mc.${o.muc}` as never)})</span>}
                    </span>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-sm text-fg-faint">{bang.ghi_chu}</p>
    </div>
  );
}

function NguHanhBars({ ds, it }: { ds: { ma: string; hanh: string; diem: number }[]; it?: string }) {
  const { c } = chuCamNang(useNgonNgu().ngonNgu);
  const max = Math.max(...ds.map((x) => x.diem), 0.0001);
  return (
    <figure className="mt-4 rounded-xl border border-line/60 bg-bg/40 p-4" data-testid="cn-ngu-hanh">
      <figcaption className="text-sm text-fg-muted">{c("nh.nam_hanh")}</figcaption>
      <div className="mt-2 space-y-1.5">
        {ds.map((x) => (
          <div key={x.ma} className="grid grid-cols-[3.5rem_minmax(0,1fr)_2.5rem] items-center gap-2 text-sm">
            <span className={cn(x.hanh === it ? "font-semibold text-fg" : "text-fg-muted")}>{x.hanh}</span>
            <span className="h-2.5 overflow-hidden rounded-full bg-bg">
              <span className="block h-full rounded-full motion-safe:transition-[width] motion-safe:duration-700"
                style={{ width: `${(x.diem / max) * 100}%`, background: MAU_HANH[x.ma] ?? "rgb(var(--gold))" }} />
            </span>
            <span className="text-right tabular-nums text-fg-muted">{x.diem}</span>
          </div>
        ))}
      </div>
    </figure>
  );
}

function LoanDau({ kq, ten, daTich, setDaTich, luuTrenMay }: {
  kq: KetQuaCamNang; ten?: string; daTich: Set<string>; setDaTich: (s: Set<string>) => void; luuTrenMay: boolean;
}) {
  const { c } = chuCamNang(useNgonNgu().ngonNgu);
  const ds = kq.chon_dia_diem_cua_hang.loan_dau
    ?? kq.chon_dia_diem_cua_hang.checklist_loan_dau_6_diem.map((c, i) => ({ ma: String(i), cau: c, vi_sao: "" }));
  return (
    <div className="mt-6 rounded-2xl border border-line/60 bg-bg/40 p-4 sm:p-5" data-testid="cn-loan-dau">
      <p className="font-serif text-xl text-fg">{c("ld.tieu_de")}</p>
      <p className="mt-0.5 text-sm text-fg-muted">
        {c("ld.dan", { ten: ten ? c("ld.ten_ghi", { ten }) : "", luu: luuTrenMay ? c("ld.luu_may") : c("ld.chi_trang") })}
      </p>
      <ul className="mt-3 space-y-2">
        {ds.map((x) => {
          const on = daTich.has(x.ma);
          return (
            <li key={x.ma}>
              <label className="flex cursor-pointer items-start gap-3 rounded-xl px-2 py-2 hover:bg-surface/40">
                <input type="checkbox" checked={on} className="mt-1 size-5 shrink-0 accent-[rgb(var(--jade))]"
                  onChange={() => { const s = new Set(daTich); if (on) s.delete(x.ma); else s.add(x.ma); setDaTich(s); }} />
                <span className="text-base leading-relaxed">
                  <span className={cn(on ? "text-fg-muted line-through decoration-jade/60" : "text-fg")}>{x.cau}</span>
                  {x.vi_sao && <span className="mt-0.5 block text-sm text-fg-faint">{x.vi_sao}</span>}
                </span>
              </label>
            </li>
          );
        })}
      </ul>
      <p className="mt-2 flex items-center gap-1.5 text-sm text-fg-muted">
        <CheckCircle2 className="size-4 text-jade" aria-hidden /> {c("ld.da_on", { n: daTich.size, tong: ds.length })}
      </p>
    </div>
  );
}

function NgayKhaiTruong({ ds, cach }: { ds: NgayKt[]; cach?: string | null }) {
  const { c, en } = chuCamNang(useNgonNgu().ngonNgu);
  return (
    <section className="glass rounded-2xl border border-jade/30 p-5 sm:p-6" data-testid="cn-ngay-khai-truong">
      <h4 className="flex items-center gap-2.5 font-serif text-2xl text-fg">
        <CalendarCheck className="size-5 text-jade" aria-hidden /> {c("kt.tieu_de")}
      </h4>
      <ol className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {ds.map((n) => {
          const luuY = [...(n.ky_dan_gian ?? []), ...(n.luu_y_ngay ?? [])];
          return (
            <li key={n.ngay} className="rounded-xl border border-line/70 bg-bg/40 p-4">
              <p className="text-base font-semibold text-fg">{ngayVN(n.ngay, en)}</p>
              <p className="text-sm text-fg-muted">{c("kt.am_lich", { am: n.am, can_chi: n.can_chi, truc: n.truc ? c("kt.truc", { truc: n.truc }) : "" })}</p>
              {(n.diem_cong ?? []).length > 0 && (
                <p className="mt-2 flex flex-wrap gap-1">
                  {(n.diem_cong ?? []).map((d) => <span key={d} className="rounded-full border border-jade/40 px-2 py-0.5 text-sm text-jade">{d}</span>)}
                </p>
              )}
              {luuY.length > 0 && <p className="mt-2 text-sm font-medium text-[rgb(var(--chuy-chu))]">{c("kt.luu_y", { ds: luuY.join("; ") })}</p>}
              {(n.gio_ky_mon ?? []).length > 0 && (
                <p className="mt-2 text-sm text-fg">
                  {c("kt.gio_thuan", { ds: (n.gio_ky_mon ?? []).map((g) => c("kt.gio_item", { chi: g.chi, khung: g.khung, phuong: g.phuong, hop: g.hop_menh ? c("kt.hop_menh") : "" })).join("; ") })}
                </p>
              )}
            </li>
          );
        })}
      </ol>
      {cach && <p className="mt-3 text-sm leading-relaxed text-fg-faint">{cach}</p>}
      <p className="mt-2 text-sm text-fg-muted">
        {c("kt.xem_ky")} <Link href={en ? "/en/auspicious-dates" : "/xem-ngay-tot"} className="text-gold underline-offset-4 hover:underline">{c("kt.xnt")}</Link>.
      </p>
    </section>
  );
}

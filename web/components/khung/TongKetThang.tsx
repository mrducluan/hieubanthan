"use client";
// KV-THANG — "Tháng của tôi": tổng kết tháng TRƯỚC (kể lại, thì quá khứ) + thẻ chia sẻ + lối sang chương "12 tháng tới".
import { useEffect, useRef, useState } from "react";
import Link from "@/components/khung/Lien";
import { ArrowRight, BookOpen, X } from "lucide-react";
import { HopGui, NutRuBan } from "@/components/chia-se/HopChiaSe";
import { useDuong, useNgonNgu } from "@/components/khung/NgonNgu";
import { loiTongKetEn, TEN_THANG_EN, THU_NGAN_EN } from "@/lib/chu/tai-khoan";
import { CTA_CHIA_SE_EN, loiNhanTheEn } from "@/lib/chu/the-chia-se";
import { CTA_CHIA_SE, loiNhanThe } from "@/lib/loi-nhan-chia-se";
import { ghi, maNgauNhien } from "@/lib/do-luong";
import { postJson } from "@/lib/goi-api";
import { tenGoi, type HoSo } from "@/lib/hoso";
import { DANH_MUC, huyHieuMay } from "@/lib/huy-hieu";
import { oLichThang, soNgayTrongThang, THU_NGAN } from "@/lib/lich-thang";
import { docNhatKy, thangTruoc, thongKeThang, type ThongKeThang } from "@/lib/nhat-ky-ngay";
import { useMaCuaToi, type DiemDanh } from "@/lib/sao";
import { coTaiKhoan, supabase } from "@/lib/supabase/trinh-duyet";
import { useNguoiDung } from "@/lib/tai-khoan";
import { docDaDong, ghiDaDong, loiTongKet, nenHienTongKet, NGUONG_NGAY_TONG_KET, type TongKet } from "@/lib/tong-ket-thang";

export const maMoiThang = () => `tk.${maNgauNhien(10)}`;

type Nguon = "may" | "tai_khoan";

function useTongKet(hoSo: HoSo, homNay: string, mayChu: DiemDanh["thang_truoc"] | null | undefined, docBang: boolean): { tk: TongKet; nguon: Nguon } | null | undefined {
  const [kq, setKq] = useState<{ tk: TongKet; nguon: Nguon } | null | undefined>(undefined);
  useEffect(() => {
    let huy = false;
    const { nam, thang } = thangTruoc(homNay);
    const ds = docNhatKy(hoSo);
    const may = thongKeThang(ds, nam, thang);
    const tien = `${nam}-${String(thang).padStart(2, "0")}-`;
    const hhMoi = huyHieuMay(hoSo).filter((h) => h.dat && h.luc?.startsWith(tien)).map((h) => h.ma);
    const ghep = (t: ThongKeThang, nguon: Nguon) => {
      if (nguon === "tai_khoan" && t.so_ngay < NGUONG_NGAY_TONG_KET && may.so_ngay >= NGUONG_NGAY_TONG_KET) { t = may; nguon = "may"; }
      setKq({ tk: { ...t, thang_ca_nhan: t.thang_ca_nhan ?? may.thang_ca_nhan, tarot: may.tarot, huy_hieu_moi: hhMoi }, nguon });
    };
    if (mayChu === undefined && !docBang && coTaiKhoan()) { setKq(undefined); return; }
    if (mayChu && mayChu.nam === nam && mayChu.thang === thang) {
      ghep({ nam, thang, so_ngay: mayChu.so_ngay, ngay: mayChu.ngay, so_la: mayChu.so_la, so_khac: mayChu.so_khac, du_9: mayChu.du_9, thang_ca_nhan: may.thang_ca_nhan }, "tai_khoan");
      return;
    }
    if (!docBang || !coTaiKhoan()) { ghep(may, "may"); return; }
    void (async () => {
      try {
        const sb = await supabase();
        const uid = (await sb?.auth.getSession())?.data.session?.user.id;
        if (!sb || !uid) { if (!huy) ghep(may, "may"); return; }
        const tu = `${tien}01`, den = `${tien}${String(soNgayTrongThang(nam, thang)).padStart(2, "0")}`;
        const { data, error } = await sb.from("nhat_ky_ghe").select("ngay,so,la").gte("ngay", tu).lte("ngay", den);
        if (huy) return;
        if (error || !data) { ghep(may, "may"); return; }
        const dong = (data as { ngay: string; so: number | null; la: string | null }[]).map((r) => ({ n: r.ngay, s: r.so ?? 0, ...(r.la ? { l: r.la } : {}) }));
        const t = thongKeThang(dong.filter((m) => m.s >= 1), nam, thang);
        ghep({ ...t, so_ngay: dong.length, ngay: [...new Set(dong.map((m) => Number(m.n.slice(8, 10))))].sort((a, b) => a - b) }, "tai_khoan");
      } catch { if (!huy) ghep(may, "may"); }
    })();
    return () => { huy = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [homNay, mayChu, docBang]);
  return kq;
}

export function TongKetThang({ hoSo, homNay, mayChu, thangNay, noi, className = "" }: {
  hoSo: HoSo; homNay: string; mayChu?: DiemDanh["thang_truoc"] | null;
  thangNay?: { so: number; chu_de: string | null; nen: string | null } | null;
  noi: "hom_nay" | "ban_than"; className?: string;
}) {
  const { ngonNgu, ma: maNn } = useNgonNgu();
  const en = ngonNgu === "en";
  const d = useDuong();

  const kq = useTongKet(hoSo, homNay, mayChu, noi === "ban_than");
  const [dong, setDong] = useState<string | null | undefined>(undefined);
  const [phi, setPhi] = useState<{ thu: boolean; gia: number; hv?: boolean } | null>(null);
  const [the, setThe] = useState<{ ma: string; tu: string; url: string } | null>(null);
  const [dang, setDang] = useState(false);
  const [moHop, setMoHop] = useState(false);
  const daDo = useRef(false);
  const nguoiDung = useNguoiDung();
  const maCuaToi = useMaCuaToi(Boolean(nguoiDung));

  useEffect(() => { setDong(docDaDong()); }, []);
  useEffect(() => {
    fetch("/api/luan-giai/phi").then((r) => (r.ok ? r.json() : null))
      .then((x: { thu?: boolean; gia?: number; hoi_vien?: unknown } | null) => setPhi({ thu: Boolean(x?.thu), gia: Number(x?.gia) || 0, hv: Boolean(x?.hoi_vien) }))
      .catch(() => setPhi({ thu: false, gia: 0 }));
  }, []);
  const hien = Boolean(kq && dong !== undefined && nenHienTongKet(kq.tk, dong ?? null));
  useEffect(() => {
    if (!hien || !kq || daDo.current) return;
    daDo.current = true;
    ghi("recap_viewed", { so_thang: kq.tk.thang, so_ngay: kq.tk.so_ngay, nguon: kq.nguon, tu: noi });
  }, [hien, kq, noi]);
  if (!hien || !kq) return null;
  const { tk, nguon } = kq;
  const ghe = new Set(tk.ngay);
  const tenThangEn = TEN_THANG_EN[tk.thang] ?? `Month ${tk.thang}`;

  const dongLai = () => { ghiDaDong(tk.nam, tk.thang); setDong(`${tk.nam}-${String(tk.thang).padStart(2, "0")}`); ghi("recap_closed", { so_thang: tk.thang, so_ngay: tk.so_ngay }); };

  async function chiaSe() {
    setDang(true);
    try {
      let t = the;
      if (!t) {
        const { ma, tu } = await postJson<{ ma: string; tu: string }>("/api/chia-se/thang", {
          ten_hien_thi: tenGoi(hoSo), ngay: hoSo.ngay, thang: hoSo.thang, nam: hoSo.nam, nam_xem: tk.nam, thang_xem: tk.thang, ngay_ghe: tk.ngay,
        }, en ? { "x-ngon-ngu": maNn } : {});
        const u = new URL(en ? `/en/card/thang/${ma}` : `/the/thang/${ma}`, window.location.origin);
        u.searchParams.set("tu", tu);
        if (maCuaToi) u.searchParams.set("gt", maCuaToi);
        t = { ma, tu, url: u.toString() };
        setThe(t);
        ghi("share_created", { kind: "thang", ma_moi: tu, co_ma: Boolean(maCuaToi) });
      }
      setMoHop(true);
    } catch { /* lỗi ký mã: nút vẫn ở đó để thử lại */ }
    finally { setDang(false); }
  }

  const cau = en ? loiTongKetEn(tk) : loiTongKet(tk, (ma) => DANH_MUC[ma as keyof typeof DANH_MUC]?.ten ?? ma);
  const loiSao = en
    ? "Free"
    : phi === null ? "" : !phi.thu ? "Đang miễn phí" : phi.gia > 0 ? `${phi.gia} Sao${phi.hv ? " · hội viên mở sẵn" : ""}` : "";
  const thuNgan = en ? THU_NGAN_EN : THU_NGAN;
  const langParam = en ? "&lang=en" : "";

  return (
    <section aria-labelledby="tong-ket-thang" className={`glass relative rounded-2xl p-5 ${className}`} data-testid="tong-ket-thang" data-nguon={nguon} data-so-ngay={tk.so_ngay}>
      <button type="button" onClick={dongLai} aria-label={en ? "Dismiss monthly recap" : "Đóng tổng kết tháng"} data-testid="tong-ket-dong"
        className="vung-cham absolute right-3 top-3 grid size-9 place-items-center rounded-full text-fg-muted hover:bg-surface-2 hover:text-fg">
        <X className="size-4" aria-hidden />
      </button>
      <p className="eyebrow">{en ? "My month" : "Tháng của tôi"}</p>
      <h2 id="tong-ket-thang" className="mt-1 text-xl">{en ? `Your ${tenThangEn} recap` : `Tháng ${tk.thang} vừa rồi của bạn`}</h2>
      <div className={`mt-4 grid gap-5 sm:grid-cols-[auto_minmax(0,1fr)] sm:items-start ${noi === "hom_nay" ? "lg:grid-cols-1" : ""}`}>
        <div className={`mx-auto grid w-full max-w-[17rem] grid-cols-7 gap-1 sm:mx-0 sm:w-56 ${noi === "hom_nay" ? "lg:mx-auto lg:w-full" : ""}`}
          role="img" aria-label={en ? `${tenThangEn} calendar: ${tk.so_ngay} days visited` : `Lịch tháng ${tk.thang}: ${tk.so_ngay} ngày đã ghé`} data-testid="tong-ket-lich">
          {thuNgan.map((t) => <span key={t} className="text-center text-[0.6rem] uppercase tracking-wider text-fg-faint">{t}</span>)}
          {oLichThang(tk.nam, tk.thang).map((day, i) => (
            <span key={i} className={`grid aspect-square place-items-center rounded-full text-[0.7rem] tabular-nums ${day === null ? "" : ghe.has(day) ? "bg-gold font-semibold text-bg" : "text-fg-faint"}`}
              data-ghe={day !== null && ghe.has(day) ? 1 : undefined}>{day ?? ""}</span>
          ))}
        </div>
        <div className="min-w-0 space-y-2 text-sm">
          <ul className="space-y-1" data-testid="tong-ket-cau">
            {cau.map((c) => <li key={c}>{c}</li>)}
          </ul>
          {nguon === "may" && <p className="text-xs text-fg-faint">{en ? "Counted on this device. Sign in to sync across devices." : "Đếm trên máy này. Đăng nhập để giữ trên mọi máy."}</p>}
          {thangNay && thangNay.chu_de && (
            <p className="rounded-xl border border-moon/30 bg-moon/5 px-3 py-2" data-testid="tong-ket-thang-nay">
              {en
                ? <>This month is <b>Personal Month {thangNay.so}</b> — {thangNay.chu_de}{thangNay.nen ? `. ${thangNay.nen}` : "."}</>
                : <>Tháng này là <b>tháng cá nhân {thangNay.so}</b> — {thangNay.chu_de}{thangNay.nen ? `. ${thangNay.nen}` : "."}</>}
            </p>
          )}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <NutRuBan nhan={dang ? (en ? "Creating…" : "Đang tạo…") : (en ? CTA_CHIA_SE_EN.thang.nhan : CTA_CHIA_SE.thang.nhan)} nho dang={dang} onClick={() => void chiaSe()} testId="tong-ket-chia-se" />
          </div>
          <HopGui mo={moHop} onMoChange={setMoHop} tieuDeHop={en ? `My ${tenThangEn}` : `Tháng ${tk.thang} của tôi`}
            gui={the && {
              kind: "thang", url: the.url, tu: the.tu, tieuDe: en ? "My month" : "Tháng của tôi",
              anh: `/og/thang?ma=${encodeURIComponent(the.ma)}&tu=${the.tu}${langParam}`,
              anhDoc: `/og/thang?ma=${encodeURIComponent(the.ma)}&tu=${the.tu}&khung=doc${langParam}`,
              tenTep: en ? `my-month-${tk.thang}.png` : `thang-${tk.thang}-cua-toi.png`, testIdAnh: "tong-ket-tai-anh",
              onLuuAnh: () => ghi("share_created", { kind: "thang_anh", ma_moi: the.tu, co_ma: false }),
              loiNhan: (en ? loiNhanTheEn : loiNhanThe)("thang", { thang: tk.thang, soNgayGhe: tk.so_ngay, so: thangNay?.so ?? null }),
            }} />
          <Link href={d("/than-so#ban-do-con-so")} onClick={() => ghi("sao_cta_clicked", { tu: "tong_ket", so_chuong: 3 })}
            className="mt-1 flex items-center justify-between gap-3 rounded-xl border border-gold/40 bg-gold/5 px-4 py-3 hover:border-gold" data-testid="tong-ket-12-thang">
            <span className="flex items-start gap-2">
              <BookOpen className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden />
              <span><span className="block font-medium text-fg">{en ? "Read your next 12 months in detail" : "Đọc kỹ 12 tháng tới của bạn"}</span>
                <span className="text-xs text-fg-muted">{en ? `“Next 12 Months” chapter in Numerology Map${loiSao ? ` · ${loiSao}` : ""}` : `Chương "12 tháng tới" trong Bản đồ con số${loiSao ? ` · ${loiSao}` : ""}`}</span></span>
            </span>
            <ArrowRight className="size-4 shrink-0 text-gold" aria-hidden />
          </Link>
        </div>
      </div>
    </section>
  );
}

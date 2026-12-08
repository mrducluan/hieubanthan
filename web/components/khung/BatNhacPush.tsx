"use client";
// KC-4 GĐ1 — nút "Bật nhắc trên điện thoại" (Web Push). Chỉ hiện khi máy chủ đã có khoá VAPID + tài khoản bật; cần
// đăng nhập (để xoá được). Không tự hỏi quyền khi mở trang — chỉ khi người dùng bấm.
import { useEffect, useState } from "react";
import Link from "@/components/khung/Lien";
import { BellOff, BellRing, Share } from "lucide-react";
import { useDuong, useNgonNgu } from "@/components/khung/NgonNgu";
import { taoChu } from "@/lib/chu-trang";
import { CHU_TAI_KHOAN, huongDanNenTangEn, loiGuiThuEn, MOC_PUSH_EN } from "@/lib/chu/tai-khoan";
import { ghi } from "@/lib/do-luong";
import { useNguoiDung } from "@/lib/tai-khoan";
import { batPush, coHoSoTaiKhoan, docTuyChon, dongBoThietBi, guiThuMayChu, khoaMayChu, luuTuyChon, phienBanSw, tatPush,
  trangThaiPush, xemThuTrenMay, type MocLichChon, type TrangThaiPush, type TuyChonPush } from "@/lib/web-push-trinh-duyet";
import { huongDanNenTang, loiGuiThu, nenTang, type PhanHoiThu } from "@/lib/push-chan-doan";
import { dangChayApp } from "@/lib/che-do-app";
import { cn } from "@/lib/utils";

async function dongBoNgonNguPush(ngonNgu: "vi" | "en", endpoint?: string) {
  try {
    await fetch("/api/push/dang-ky", {
      method: "POST",
      headers: { "content-type": "application/json", ...(ngonNgu === "en" ? { "x-ngon-ngu": "en" } : {}) },
      body: JSON.stringify({ ngon_ngu: ngonNgu, ...(endpoint ? { endpoint } : {}) }),
    });
  } catch { /* bỏ qua — không chặn luồng chính */ }
}

async function guiThuCoNgonNgu(en: boolean): Promise<PhanHoiThu> {
  if (!en) return guiThuMayChu();
  try {
    const r = await fetch("/api/push/thu", { method: "POST", headers: { "x-ngon-ngu": "en" } });
    const j = (await r.json().catch(() => ({}))) as PhanHoiThu;
    return r.ok ? j : { loi: j.loi ?? `Server returned error ${r.status}.` };
  } catch {
    return { loi: "Could not reach the server." };
  }
}

async function xemThuTrenMayEn(): Promise<void> {
  if (Notification.permission !== "granted") throw new Error("Notifications are not allowed on this device.");
  const reg = await navigator.serviceWorker.getRegistration("/") ?? await navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" });
  await navigator.serviceWorker.ready;
  const ngay = new Date(Date.now() + 7 * 3_600_000).toISOString().slice(0, 10);
  await reg.showNotification("Local preview: notification on this device", {
    body: "This device can display Hieuban alerts. Next, tap “Send server test” to verify morning delivery.",
    icon: "/bieu-tuong/192", badge: "/bieu-tuong/badge", tag: "xem-thu", lang: "en", silent: false,
    data: { url: "/en/today" },
    ...({ image: `/og/thong-bao?loai=thu&d=${ngay}&lang=en`, vibrate: [90, 50, 90], renotify: true } as object),
  });
}

export function BatNhacPush({ className }: { className?: string }) {
  const { ngonNgu } = useNgonNgu();
  const en = ngonNgu === "en";
  const d = useDuong();
  const c = taoChu(CHU_TAI_KHOAN, null, ngonNgu);

  const nguoi = useNguoiDung();
  const [coMayChu, setCoMayChu] = useState(false);
  const [tt, setTt] = useState<TrangThaiPush | null>(null);
  const [ban, setBan] = useState(false);
  const [bao, setBao] = useState<string | null>(null);

  const uid = nguoi?.id ?? null;
  useEffect(() => {
    let huy = false;
    void khoaMayChu().then((k) => { if (!huy) setCoMayChu(Boolean(k)); });
    void trangThaiPush().then((t) => {
      if (huy) return;
      setTt(t);
      if (t === "dang_bat" && uid) void dongBoThietBi(uid).then((con) => { if (!con && !huy) setTt("chua_bat"); });
      else if (t === "dang_bat" && nguoi === null) setTt("chua_bat");
    });
    const nghe = (e: MessageEvent) => { if (e.data?.loai === "push_doi" && uid) void dongBoThietBi(uid, true); };
    navigator.serviceWorker?.addEventListener("message", nghe);
    return () => { huy = true; navigator.serviceWorker?.removeEventListener("message", nghe); };
  }, [uid, nguoi]);

  if (!coMayChu || tt === null || tt === "khong_ho_tro" || nguoi === undefined) return null;
  const khung = cn("space-y-1.5 rounded-xl border border-line/70 p-3 text-sm", className);

  if (!nguoi) {
    return (
      <div className={khung} data-testid="push-can-dang-nhap">
        <p className="text-fg-muted">{c("ps.can_dn_1")}
          <Link href={en ? "/en/account" : d("/tai-khoan")} className="text-gold hover:underline">{c("ps.can_dn_link")}</Link>.</p>
      </div>
    );
  }
  if (tt === "can_cai_ios") {
    return (
      <div className={khung} data-testid="push-ios">
        <p className="font-medium">{c("ps.ios_td")}</p>
        <ol className="list-decimal space-y-0.5 pl-5 text-fg-muted">
          <li>{c("ps.ios_b1_a")}<Share className="inline size-3.5" aria-label={en ? "Share" : "Chia sẻ"} />{c("ps.ios_b1_b")}<b>{c("ps.ios_b1_bold")}</b>.</li>
          <li>{c("ps.ios_b2_a")}<b>{c("ps.ios_b2_bold")}</b>.</li>
        </ol>
        <p className="text-xs text-fg-faint">{c("ps.ios_phu")}</p>
      </div>
    );
  }
  if (tt === "bi_chan") {
    return (
      <div className={khung} data-testid="push-bi-chan">
        <p className="text-fg-muted">{c("ps.bi_chan")}</p>
        <HuongDanMay en={en} c={c} />
      </div>
    );
  }

  const bat = async () => {
    setBan(true); setBao(null);
    try {
      await batPush(nguoi.id);
      const reg = await navigator.serviceWorker.getRegistration("/").catch(() => undefined);
      const sub = await reg?.pushManager.getSubscription().catch(() => null);
      await dongBoNgonNguPush(ngonNgu, sub?.endpoint);
      setTt("dang_bat");
      const phanHoi = await guiThuCoNgonNgu(en);
      const thu = en ? loiGuiThuEn(phanHoi) : loiGuiThu(phanHoi);
      setBao(thu.tot ? c("ps.da_bat_ok") : c("ps.da_bat_loi", { loi: thu.tong }));
      ghi("chart_interacted", { kind: "push_bat" });
    } catch (e) {
      setBao(e instanceof Error ? e.message : c("ps.chua_bat_duoc"));
      setTt(await trangThaiPush());
    } finally { setBan(false); }
  };
  const tat = async () => {
    setBan(true); setBao(null);
    try { await tatPush(); setTt("chua_bat"); setBao(c("ps.da_tat")); ghi("chart_interacted", { kind: "push_tat" }); }
    finally { setBan(false); }
  };

  return (
    <div className={khung} data-testid="bat-nhac-push" data-trang-thai={tt}>
      {tt === "dang_bat" ? (
        <>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 text-gold"><BellRing className="size-4" aria-hidden /> {c("ps.dang_bat_tt")}</span>
            <button type="button" disabled={ban} onClick={tat} className="inline-flex items-center gap-1 text-xs text-fg-faint hover:text-fg">
              <BellOff className="size-3.5" aria-hidden /> {c("ps.tat")}</button>
          </div>
          <TuyChonNhan userId={nguoi.id} en={en} ngonNgu={ngonNgu} c={c} d={d} />
          <KiemTraThongBao en={en} c={c} />
        </>
      ) : (
        <>
          <button type="button" disabled={ban} onClick={bat}
            className="inline-flex items-center gap-1.5 rounded-full border border-gold/60 px-3 py-1 text-gold hover:bg-gold/10 disabled:opacity-60">
            <BellRing className="size-4" aria-hidden /> {ban ? c("ps.dang_bat_nut") : c("ps.bat_nut")}</button>
          <p className="text-xs text-fg-faint">{c("ps.mo_ta_bat")}
            <Link href={d("/chinh-sach-rieng-tu#dong-y")} className="text-gold hover:underline">{c("dn.chinh_sach")}</Link></p>
        </>
      )}
      {bao && <p className="text-xs text-fg-muted" role="status">{bao}</p>}
    </div>
  );
}

const MOC: { ma: MocLichChon; chu: string; phu?: string }[] = [
  { ma: "thang_ca_nhan", chu: "Đầu tháng cá nhân mới (ngày 1 dương lịch)" },
  { ma: "giao_tiet", chu: "Ngày giao tiết — sang tháng mới theo tiết khí (tháng của nhà)" },
  { ma: "lap_xuan_tet", chu: "Lập xuân và Tết âm lịch" },
  { ma: "thang_hai_la_so", chu: "Đầu tháng: Tử vi và Bát tự cùng nói gì về tháng này",
    phu: "Cần lá số Tử vi + Bát tự đã lưu vào tài khoản. Mỗi ngày 1, máy chủ đọc ngày giờ sinh, giới tính, nơi sinh trong hồ sơ của bạn để dựng một dòng, không ghi thêm gì." },
  { ma: "tuan_cua_toi", chu: "Sáng thứ Hai: tuần này của bạn — ngày thuận, ngày nên đi chậm",
    phu: "Cần hồ sơ đã lưu vào tài khoản. Mỗi thứ Hai, máy chủ đọc ngày sinh trong hồ sơ của bạn để dựng một dòng, không ghi thêm gì." },
];

function TuyChonNhan({ userId, en, ngonNgu, c, d }: {
  userId: string; en: boolean; ngonNgu: "vi" | "en";
  c: ReturnType<typeof taoChu<typeof CHU_TAI_KHOAN>>;
  d: (p: string) => string;
}) {
  const [tc, setTc] = useState<TuyChonPush | null>(null);
  const [coHoSo, setCoHoSo] = useState(true);
  const [bao, setBao] = useState<string | null>(null);
  useEffect(() => {
    let huy = false;
    void docTuyChon(userId).then((t) => { if (!huy) setTc(t); });
    void coHoSoTaiKhoan(userId).then((co) => { if (!huy) setCoHoSo(co); });
    return () => { huy = true; };
  }, [userId]);
  if (!tc) return null;
  const doi = (moi: TuyChonPush) => {
    setTc(moi); setBao(null);
    // Lưu qua /api/push/tuy-chon (ghi cả ngon_ngu với fallback nếu 0044 chưa chạy); fallback về luuTuyChon client.
    fetch("/api/push/tuy-chon", {
      method: "POST",
      headers: { "content-type": "application/json", ...(en ? { "x-ngon-ngu": "en" } : {}) },
      body: JSON.stringify({ sang_nay: moi.sang_nay, moc_lich: moi.moc_lich, ngon_ngu: ngonNgu }),
    })
      .then((r) => (r.ok ? undefined : luuTuyChon(userId, moi)))
      .catch(() => luuTuyChon(userId, moi))
      .then(() => {
        setBao(c("ps.da_luu"));
        ghi("chart_interacted", { kind: "push_tuy_chon", sang_nay: moi.sang_nay ? 1 : 0, moc_lich: moi.moc_lich.join(",") });
      })
      .catch((e) => setBao(e instanceof Error ? e.message : c("ps.chua_luu")));
  };
  return (
    <fieldset className="space-y-1.5 border-t border-line/60 pt-2" data-testid="push-tuy-chon">
      <legend className="text-xs text-fg-faint">{c("ps.tc_legend")}
        <Link href={d("/chinh-sach-rieng-tu#dong-y")} className="text-gold hover:underline">{c("dn.chinh_sach")}</Link></legend>
      <label className="flex items-start gap-2">
        <input type="checkbox" className="mt-1" checked={tc.sang_nay} onChange={(e) => doi({ ...tc, sang_nay: e.target.checked })} />
        <span><b>{c("ps.tc_sang_nay_td")}</b>{c("ps.tc_sang_nay_mo")}
          {!coHoSo && <span className="block text-xs text-fg-faint">{c("ps.tc_can_hs_1")}<Link href={en ? "/en/account" : d("/tai-khoan")} className="text-gold hover:underline">{c("ps.tc_can_hs_link")}</Link>{c("ps.tc_can_hs_2")}</span>}</span>
      </label>
      {MOC.map((m) => {
        const chu = en ? (MOC_PUSH_EN[m.ma]?.chu ?? m.chu) : m.chu;
        const phu = en ? MOC_PUSH_EN[m.ma]?.phu : m.phu;
        return (
          <label key={m.ma} className="flex items-start gap-2">
            <input type="checkbox" className="mt-1" checked={tc.moc_lich.includes(m.ma)}
              onChange={(e) => doi({ ...tc, moc_lich: e.target.checked ? [...tc.moc_lich, m.ma] : tc.moc_lich.filter((x) => x !== m.ma) })} />
            <span>{chu}{phu && <span className="block text-xs text-fg-faint">{phu}</span>}</span>
          </label>
        );
      })}
      {!tc.sang_nay && !tc.moc_lich.length && (
        <p className="rounded-lg bg-gold/10 px-2 py-1.5 text-xs text-gold" data-testid="push-chua-chon">{c("ps.tc_chua_chon")}</p>
      )}
      <p className="text-xs text-fg-faint">{c("ps.tc_hom_qua")}</p>
      {bao && <p className="text-xs text-fg-muted" role="status">{bao}</p>}
    </fieldset>
  );
}

function KiemTraThongBao({ en, c }: { en: boolean; c: ReturnType<typeof taoChu<typeof CHU_TAI_KHOAN>> }) {
  const [ban, setBan] = useState<"" | "may" | "chu">("");
  const [ketQua, setKetQua] = useState<{ tong: string; dong: string[]; tot: boolean } | null>(null);
  const [sw, setSw] = useState<string | null | undefined>(undefined);
  useEffect(() => { void phienBanSw().then(setSw); }, []);
  const xemMay = async () => {
    setBan("may"); setKetQua(null);
    try {
      if (en) await xemThuTrenMayEn();
      else await xemThuTrenMay();
      setKetQua({ tong: c("ps.kt_may_ok"), dong: [], tot: true });
      ghi("chart_interacted", { kind: "push_xem_thu" });
    } catch (e) {
      setKetQua({ tong: e instanceof Error ? e.message : c("ps.kt_may_loi"), dong: [], tot: false });
    } finally { setBan(""); }
  };
  const guiChu = async () => {
    setBan("chu"); setKetQua(null);
    const r = await guiThuCoNgonNgu(en);
    const l = en ? loiGuiThuEn(r) : loiGuiThu(r);
    setKetQua(l);
    ghi("chart_interacted", { kind: "push_gui_thu", tot: l.tot ? 1 : 0, so: r.ket_qua?.length ?? 0,
      ma: (r.ket_qua ?? []).map((x) => `${x.may}:${x.ma}`).join(",") });
    setBan("");
  };
  return (
    <div className="space-y-1.5 border-t border-line/60 pt-2" data-testid="push-kiem-tra">
      <p className="text-xs text-fg-faint">{c("ps.kt_td")}</p>
      <div className="flex flex-wrap gap-2">
        <button type="button" disabled={Boolean(ban)} onClick={xemMay}
          className="min-h-9 rounded-full border border-line px-3 text-xs hover:border-gold/60 disabled:opacity-60">{ban === "may" ? c("ps.kt_may_dang") : c("ps.kt_may")}</button>
        <button type="button" disabled={Boolean(ban)} onClick={guiChu} data-testid="push-gui-thu"
          className="min-h-9 rounded-full border border-gold/60 px-3 text-xs text-gold hover:bg-gold/10 disabled:opacity-60">{ban === "chu" ? c("ps.kt_chu_dang") : c("ps.kt_chu")}</button>
      </div>
      {ketQua && (
        <div role="status" data-testid="push-ket-qua-thu" data-tot={ketQua.tot ? "1" : "0"} className="text-xs text-fg-muted">
          <p>{ketQua.tong}</p>
          {ketQua.dong.length > 0 && <ul className="mt-1 list-disc space-y-0.5 pl-4">{ketQua.dong.map((d) => <li key={d}>{d}</li>)}</ul>}
        </div>
      )}
      <HuongDanMay en={en} c={c} />
      {sw !== undefined && <p className="text-[11px] text-fg-faint">{sw ? c("ps.sw_ban", { ban: sw }) : c("ps.sw_cu")}</p>}
    </div>
  );
}

function HuongDanMay({ en, c }: { en: boolean; c: ReturnType<typeof taoChu<typeof CHU_TAI_KHOAN>> }) {
  const [buoc, setBuoc] = useState<string[]>([]);
  useEffect(() => {
    const nt = nenTang(navigator.userAgent, navigator.platform, navigator.maxTouchPoints);
    const app = dangChayApp();
    setBuoc(en ? huongDanNenTangEn(nt, app) : huongDanNenTang(nt, app));
  }, [en]);
  if (!buoc.length) return null;
  return (
    <details className="text-xs text-fg-muted">
      <summary className="cursor-pointer text-fg-faint hover:text-fg">{c("ps.khong_thay")}</summary>
      <ol className="mt-1 list-decimal space-y-0.5 pl-4">{buoc.map((b) => <li key={b}>{b}</li>)}</ol>
      <p className="mt-1 text-fg-faint">{c("ps.am_thanh")}</p>
    </details>
  );
}

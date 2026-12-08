"use client";
// Chọn gói → POST /api/thanh-toan/tao-don (kèm access token) → chuyển sang trang thanh toán của cổng.
// SAO-ND (0027): mỗi gói ghi giá VND + "≈ N báo cáo"; công tắc tặng lần nạp đầu bật và người xem chưa từng nạp → một
// dòng trung tính + số Sao tặng của từng gói (không đếm ngược, không giới hạn suất, không gạch giá).
import { layMaGoogle } from "@/lib/google-qc";
import { useEffect, useState } from "react";
import Link from "@/components/khung/Lien";
import { Check, Gift, Loader2, LockKeyhole, QrCode, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ghi } from "@/lib/do-luong";
import { datGiaTriMeta, metaDongY } from "@/lib/meta-pixel";
import { lopCot } from "@/lib/luoi";
import { supabase } from "@/lib/supabase/trinh-duyet";
import { ChuyenKhoanQr, TheDonCho, useDonCho } from "@/components/sao/ChuyenKhoanQr";
import { QUAY_VE } from "@/lib/sao-client";
import type { ThongTinChuyenKhoan } from "@/lib/thanh-toan/vietqr";
import {
  dongNapDau, giaMoiLanXem, locGoiLanDau, goiMacDinh, hienNapDau, saoTangLanDau, soBaoCao, thuocTinhNap, tietKiemPhanTram, type GoiHienThi, type NapDau,
} from "@/lib/thanh-toan/nap-dau";

const vnd = (n: number) => `${n.toLocaleString("vi-VN")} ₫`;

export function NapSao({ goi: goiDu, cong, giaBaoCao, napDau: napDauBanDau, mienPhi = false }: {
  goi: GoiHienThi[]; cong: "pay2s" | "gia" | null; giaBaoCao: number; napDau: NapDau | null;
  /** Không chỗ nào đang trừ Sao (máy chủ đọc công tắc) — chỉ để đo tỉ lệ rời trang theo trạng thái này. */
  mienPhi?: boolean;
}) {
  // Rà UX mục 8: cổng chưa mở → không chọn sẵn gói nào (không có dấu ✓ dẫn tới ngõ cụt).
  const [chon, setChon] = useState(cong ? goiMacDinh(goiDu)?.ma ?? "" : "");
  const [token, setToken] = useState<string | null | undefined>(undefined);
  const [napDau, setNapDau] = useState<NapDau | null>(napDauBanDau);
  // CRO-1: tài khoản đã từng nạp không thấy gói Lần đầu (máy chủ cũng từ chối tạo đơn).
  const goi = locGoiLanDau(goiDu, napDau);
  const [daHoi, setDaHoi] = useState(false);   // đã hỏi "lần đầu" của tài khoản đang đăng nhập (tránh hiện rồi tắt)
  const [dang, setDang] = useState(false);
  const [loi, setLoi] = useState<string | null>(null);
  const [ck, setCk] = useState<ThongTinChuyenKhoan | null>(null);   // NAP-QR: bước chuyển khoản ngay trên trang
  const { don: donCho, huyDon } = useDonCho(!!cong && !!token);

  useEffect(() => {
    ghi("checkout_viewed", { kind: cong ?? "chua_mo", mien_phi: mienPhi ? 1 : 0 });
    if (!cong) return;
    void supabase().then(async (sb) => {
      const { data } = (await sb?.auth.getSession()) ?? { data: { session: null } };
      const tk = data.session?.access_token ?? null;
      setToken(tk);
      // Đã đăng nhập → hỏi máy chủ "tài khoản này đã từng nạp chưa" (chỉ của chính mình).
      if (tk) {
        fetch("/api/thanh-toan/goi", { headers: { authorization: `Bearer ${tk}` }, cache: "no-store" })
          .then((r) => r.json()).then((d: { nap_dau?: NapDau | null }) => { if (d.nap_dau !== undefined) setNapDau(d.nap_dau); })
          .catch(() => { /* giữ thông tin chung */ })
          .finally(() => setDaHoi(true));
      }
    });
  }, [cong, mienPhi]);

  async function nap() {
    if (!token) return;
    setDang(true); setLoi(null);
    datGiaTriMeta(goi?.find((x) => x.ma === chon)?.gia_vnd);   // CRO-1: InitiateCheckout có value
    ghi("checkout_started", thuocTinhNap(chon, napDau));
    try {
      const r = await fetch("/api/thanh-toan/tao-don", {
        method: "POST", headers: { "content-type": "application/json", authorization: `Bearer ${token}` },
        body: JSON.stringify({ goi: chon, meta: metaDongY(), google: layMaGoogle() }),
      });
      const j = (await r.json().catch(() => ({}))) as { checkoutUrl?: string; error?: string; chuyen_khoan?: ThongTinChuyenKhoan | null };
      if (!r.ok || !j.checkoutUrl) throw new Error(j.error ?? "Chưa tạo được đơn.");
      if (j.chuyen_khoan) { setCk(j.chuyen_khoan); setDang(false); window.scrollTo({ top: 0 }); return; }
      window.location.href = j.checkoutUrl;
    } catch (e) {
      setLoi(e instanceof Error ? e.message : "Chưa tạo được đơn.");
      setDang(false);
    }
  }

  if (ck) {
    const ve = () => {
      let v: string | null = null;
      try { v = sessionStorage.getItem(QUAY_VE); sessionStorage.removeItem(QUAY_VE); } catch { /* bỏ qua */ }
      window.location.href = v && /^\/(?![/\\])[^\s\\]*$/.test(v) ? v : "/tai-khoan#sao";
    };
    return (
      <div className="glass mt-8 rounded-2xl p-4 sm:p-6">
        <ChuyenKhoanQr ck={ck} nguon="trang_nap" quayLai={() => setCk(null)} xong={ve} tieuDeXong="Sao đã vào ví của bạn." />
      </div>
    );
  }
  const g = goi.find((x) => x.ma === chon);
  // Chỉ hiện khi cổng nạp đang mở; người đăng nhập thì đợi biết "đã từng nạp chưa" rồi mới hiện.
  const nd = cong && hienNapDau(napDau) && (token === null || (token && daHoi)) ? napDau : null;
  return (
    <div className="mt-8 space-y-6" data-testid="nap-sao">
      {donCho && <TheDonCho don={donCho} tiep={() => setCk(donCho)} huy={() => void huyDon()} />}
      {nd && (
        <p className="flex items-start gap-2 text-sm text-fg-muted" data-testid="nap-dau">
          <Gift className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden />{dongNapDau(nd)}
        </p>
      )}
      {!cong && (
        <p id="ly-do-chua-mo" className="flex items-start gap-2 rounded-2xl border border-gold/40 bg-surface/90 px-4 py-3 text-sm text-fg-muted shadow-sm" data-testid="nap-chua-mo">
          <LockKeyhole className="mt-0.5 size-4 shrink-0 text-amber-500" aria-hidden />
          <span><b className="text-fg">Nạp Sao chưa mở</b> nên chưa chọn gói được. Bảng giá dưới đây để bạn xem trước.</span>
        </p>
      )}
      <fieldset disabled={!cong} aria-describedby={cong ? undefined : "ly-do-chua-mo"} data-testid="khoi-goi">
        <legend className="sr-only">Chọn gói Sao</legend>
        <div className={`grid gap-3 ${lopCot(goi.length)}`}>
          {goi.map((x) => {
            const bc = soBaoCao(x.sao, giaBaoCao);
            const tang = nd ? saoTangLanDau(x.sao, nd.phan_tram) : 0;
            // GIA-99: số thật từ chính bảng giá (không gạch giá): giá mỗi lần xem + rẻ hơn bao nhiêu so với mua lẻ.
            const moiLan = bc > 1 ? giaMoiLanXem(x, giaBaoCao) : null;
            const tk = tietKiemPhanTram(x, goi);
            const noiBat = Boolean(x.nhan) || chon === x.ma;
            return (
              <label key={x.ma} data-testid={`goi-${x.ma}`}
                className={`glass relative flex flex-col gap-1 rounded-2xl border p-5 transition-all ${!cong ? "cursor-not-allowed" : "cursor-pointer hover:border-gold/70"} ${noiBat ? "border-gold/70 ring-1 ring-gold/40" : "border-line/80"}`}>
                <input type="radio" name="goi" value={x.ma} checked={chon === x.ma} onChange={() => setChon(x.ma)} className="sr-only" />
                {x.nhan && <span className="nhan-sao absolute -top-3 right-4 rounded-full px-3 py-0.5 text-[11px] font-semibold tracking-wide">{x.nhan}</span>}
                <span className="text-sm font-medium text-fg-muted">{x.ten}</span>
                <span className="mt-0.5 flex items-center gap-1.5 font-serif text-3xl font-semibold tracking-tight"><Sparkles className="size-6 shrink-0 text-amber-500" aria-hidden /><span className="chu-sao">{x.sao} Sao</span></span>
                <span className="text-lg font-semibold tabular-nums text-fg">{vnd(x.gia_vnd)}</span>
                {bc > 0 && <span className="text-xs text-fg-muted" data-testid="so-bao-cao">≈ {bc} báo cáo Luận giải toàn bộ</span>}
                {moiLan && <span className="text-xs font-medium text-fg" data-testid="gia-moi-lan">≈ {vnd(moiLan)} mỗi lần xem{tk > 0 ? ` · rẻ hơn ${tk}% so với mua lẻ` : ""}</span>}
                {tang > 0 && <span className="text-xs font-medium text-gold" data-testid="sao-tang-dau">+{tang} Sao tặng nếu là lần nạp đầu</span>}
                {x.mo_ta && <span className="text-xs text-fg-faint">{x.mo_ta}</span>}
                {chon === x.ma && <Check className="absolute bottom-4 right-4 size-4 text-amber-500" aria-hidden />}
              </label>
            );
          })}
        </div>
      </fieldset>

      <div className="glass flex flex-col gap-4 rounded-2xl p-5 sm:flex-row sm:items-center">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl border border-gold/40 bg-gold/15 text-gold">
          <QrCode className="size-6" aria-hidden />
        </span>
        <div className="flex-1 text-sm">
          <p className="font-medium text-fg">Chuyển khoản QR — app ngân hàng hoặc ví bất kỳ</p>
          <p className="text-fg-muted">Quét mã, xác nhận là xong. Sao vào ví trong vài giây sau khi tiền về. Sao mua không hết hạn.</p>
        </div>
        {!cong ? null : token === undefined ? (
          <Button disabled><Loader2 className="animate-spin" aria-hidden /> Đang kiểm tra</Button>
        ) : token === null ? (
          <Button asChild><Link href="/dang-nhap?tiep=/nap-sao">Đăng nhập để nạp</Link></Button>
        ) : (
          <Button onClick={() => void nap()} disabled={dang || !g} data-testid="nut-nap">
            {dang ? <Loader2 className="animate-spin" aria-hidden /> : null}
            {g ? `Nạp ${g.sao} Sao · ${vnd(g.gia_vnd)}` : "Chọn gói"}
          </Button>
        )}
      </div>
      {cong === "gia" && <p className="text-xs text-fg-faint">Đang chạy cổng THỬ: không thu tiền thật.</p>}
      {loi && <p role="alert" className="text-sm font-medium text-cinnabar">{loi}</p>}
    </div>
  );
}

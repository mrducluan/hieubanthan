"use client";
// NAP-QR — bước 2 của hộp nạp: chuyển khoản ngay trong hieuban.com, không sang trang Pay2S.
// Mã VietQR do máy chủ dựng (lib/thanh-toan/vietqr.ts) — trình duyệt chỉ VẼ. Tiền về được ghi nhận như cũ (webhook ngân
// hàng / IPN / đối soát theo nội dung "HBT…"); hộp hỏi trạng thái đơn 3 giây một lần và hỏi ngay khi khách quay lại tab.
// Điện thoại: không quét được mã trên chính máy → "Lưu ảnh QR" (rồi chọn ảnh trong app ngân hàng) đứng đầu + chép tay.
import { useEffect, useMemo, useRef, useState } from "react";
import { Check, CheckCircle2, ChevronLeft, Copy, Download, Loader2, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ghi } from "@/lib/do-luong";
import { duongQr, maHoaQr, veQrCanvas } from "@/lib/qr";
import { supabase } from "@/lib/supabase/trinh-duyet";
import { ghiDaTra } from "@/lib/thanh-toan/ghi-da-tra";
import type { ThongTinChuyenKhoan } from "@/lib/thanh-toan/vietqr";

const vnd = (n: number) => `${n.toLocaleString("vi-VN")} ₫`;

/** Chữ theo loại đơn — cùng một hộp chuyển khoản cho nạp Sao, hội viên, lì xì, hỏi chuyên gia. */
export function chuLoai(ck: Pick<ThongTinChuyenKhoan, "loai" | "sao" | "ten_goi">) {
  switch (ck.loai) {
    case "hoi_vien": return {
      dau: `Hội viên năm · ${ck.ten_goi}`, xong: "Hội viên đã kích hoạt", nut: "Xem thẻ hội viên",
      cho: "Đang chờ tiền về — hội viên tự kích hoạt, không cần báo.", het: "Mã đã quá 15 phút. Nếu bạn đã chuyển, hội viên vẫn tự kích hoạt.",
      buoc3: "Quay lại đây — hội viên tự kích hoạt.", ghiChu: "Bạn có thể đóng hộp này: hội viên vẫn tự kích hoạt khi ngân hàng báo. Mua một lần, không tự gia hạn.",
    };
    case "li_xi": return {
      dau: ck.ten_goi, xong: "Bao lì xì đã sẵn sàng", nut: "Lấy link bao lì xì",
      cho: "Đang chờ tiền về — bao lì xì tự sẵn sàng, không cần báo.", het: "Mã đã quá 15 phút. Nếu bạn đã chuyển, bao lì xì vẫn tự sẵn sàng.",
      buoc3: "Quay lại đây — link bao lì xì hiện ngay.", ghiChu: "Bạn có thể đóng hộp này: bao lì xì vẫn sẵn sàng khi ngân hàng báo, xem lại ở mục “Bao bạn đã tạo”.",
    };
    case "chuyen_gia": return {
      dau: ck.ten_goi, xong: "Đã nhận tiền, câu hỏi đã gửi chuyên gia", nut: "Xem câu hỏi của tôi",
      cho: "Đang chờ tiền về — câu hỏi tự chuyển cho chuyên gia, không cần báo.", het: "Mã đã quá 15 phút. Nếu bạn đã chuyển, câu hỏi vẫn tự chuyển cho chuyên gia.",
      buoc3: "Quay lại đây — câu hỏi tự chuyển cho chuyên gia.", ghiChu: "Bạn có thể đóng hộp này: câu hỏi vẫn tự chuyển cho chuyên gia khi ngân hàng báo. Quá hạn trả lời, bạn được hoàn tiền.",
    };
    default: return {
      dau: `Gói ${ck.ten_goi} · ${ck.sao} Sao`, xong: `Đã nhận ${ck.sao} Sao`, nut: "Đọc tiếp ngay",
      cho: "Đang chờ tiền về — Sao tự vào ví, không cần báo.", het: "Mã đã quá 15 phút. Nếu bạn đã chuyển, Sao vẫn tự vào ví.",
      buoc3: "Quay lại đây — phần đang khoá tự mở.", ghiChu: "Bạn có thể đóng hộp này: Sao vẫn tự vào ví khi ngân hàng báo. Sao mua không hết hạn, không tự gia hạn.",
    };
  }
}
const HOI_MOI = 3000;
const HOI_THEM_SAU_HAN = 10 * 60_000;   // đơn hết hạn vẫn được cộng khi tiền về → hỏi thêm 10 phút

async function layToken() {
  return (await (await supabase())?.auth.getSession())?.data.session?.access_token ?? null;
}

/** Ảnh QR để lưu / gửi sang app ngân hàng: nền trắng, mã + số tiền + nội dung (app ngân hàng đọc mã, người đọc chữ). */
async function veAnh(ck: ThongTinChuyenKhoan): Promise<Blob | null> {
  const W = 720, H = 1040;
  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  const x = c.getContext("2d");
  if (!x) return null;
  x.fillStyle = "#fff"; x.fillRect(0, 0, W, H);
  x.fillStyle = "#0A0A17"; x.textAlign = "center";
  x.font = "600 34px system-ui, sans-serif";
  x.fillText(`${ck.loai === "sao" || !ck.loai ? `Nạp ${ck.sao} Sao` : chuLoai(ck).dau} · ${vnd(ck.so_tien)}`.slice(0, 48), W / 2, 78);
  x.font = "24px system-ui, sans-serif"; x.fillStyle = "#555";
  x.fillText("Hiểu Bản Thân · hieuban.com", W / 2, 118);
  const qr = maHoaQr(ck.qr);
  const canh = 520 - ((520 % qr.kichThuoc));
  veQrCanvas(x, qr, (W - canh) / 2, 160, canh, "#0A0A17");
  const dong = [
    `${ck.ngan_hang}${ck.chu_tk ? ` · ${ck.chu_tk}` : ""}`,
    `Số TK: ${ck.so_tk}`,
    `Số tiền: ${vnd(ck.so_tien)}`,
    `Nội dung: ${ck.noi_dung}`,
  ];
  x.fillStyle = "#0A0A17"; x.font = "28px system-ui, sans-serif";
  dong.forEach((t, i) => { if (i === 3) x.font = "700 30px system-ui, sans-serif"; x.fillText(t, W / 2, 760 + i * 52); });
  x.font = "22px system-ui, sans-serif"; x.fillStyle = "#777";
  x.fillText("Mở app ngân hàng → Quét QR → chọn ảnh này", W / 2, 1000);
  return new Promise((r) => c.toBlob((b) => r(b), "image/png"));
}

function useConLai(hetHan: string) {
  const het = useMemo(() => new Date(hetHan).getTime(), [hetHan]);
  const [bay, setBay] = useState(() => Date.now());
  useEffect(() => { const t = setInterval(() => setBay(Date.now()), 1000); return () => clearInterval(t); }, []);
  return Math.max(0, Math.floor((het - bay) / 1000));
}

function DongChep({ nhan, giaTri, hien, noiBat = false, ma }: { nhan: string; giaTri: string; hien?: string; noiBat?: boolean; ma: string }) {
  const [da, setDa] = useState(false);
  async function chep() {
    try { await navigator.clipboard.writeText(giaTri); } catch {
      const t = document.createElement("textarea"); t.value = giaTri; document.body.appendChild(t); t.select();
      try { document.execCommand("copy"); } catch { /* bỏ qua */ } t.remove();
    }
    setDa(true); setTimeout(() => setDa(false), 1600);
    ghi("qr_action", { kind: "chep", truong: ma });
  }
  return (
    <div className={`flex items-center gap-3 px-3 py-2 ${noiBat ? "bg-gold/[0.08]" : ""}`}>
      <div className="min-w-0 flex-1">
        <span className={`block text-xs ${noiBat ? "text-gold" : "text-fg-faint"}`}>{nhan}</span>
        <span className={`block break-all text-base font-semibold tracking-wide ${noiBat ? "text-gold" : "text-fg"}`} data-testid={`ck-${ma}`}>
          {hien ?? giaTri}
        </span>
      </div>
      <button type="button" onClick={() => void chep()} data-testid={`chep-${ma}`}
        className={`inline-flex min-h-9 shrink-0 items-center gap-1 rounded-lg px-3 text-[13px] ${noiBat ? "bg-gold font-medium text-[rgb(var(--gold-fg))]" : "border border-gold/40 text-gold"}`}
        aria-label={`Chép ${nhan.toLowerCase()}`}>
        {da ? <><Check className="size-3.5" aria-hidden /> Đã chép</> : <><Copy className="size-3.5" aria-hidden /> Chép</>}
      </button>
    </div>
  );
}

export function ChuyenKhoanQr({ ck, quayLai, xong, nguon, tieuDeXong }: {
  ck: ThongTinChuyenKhoan;
  /** Về bước chọn gói (đơn đang chờ vẫn còn — mở lại hộp sẽ hiện lại đúng mã này). */
  quayLai?: () => void;
  /** Tiền đã về: hộp gọi để mở tiếp phần đang khoá (hoặc về ví). */
  xong: () => void;
  nguon: string;
  tieuDeXong?: string;
}) {
  const conLai = useConLai(ck.het_han);
  const [daTra, setDaTra] = useState(false);
  const [trangThai, setTrangThai] = useState<string>("cho");
  const [dangGia, setDangGia] = useState(false);
  const [coChiaSe, setCoChiaSe] = useState(false);
  const qr = useMemo(() => { try { return maHoaQr(ck.qr); } catch { return null; } }, [ck.qr]);
  const xongRef = useRef(xong); xongRef.current = xong;
  const chu = chuLoai(ck);

  useEffect(() => {
    ghi("qr_shown", { nguon, gia: ck.gia ? 1 : 0 });
    try {
      const f = new File([new Blob(["x"], { type: "image/png" })], "qr.png", { type: "image/png" });
      setCoChiaSe(typeof navigator.canShare === "function" && navigator.canShare({ files: [f] }));
    } catch { /* không có Web Share */ }
  }, [nguon, ck.gia]);

  // Hỏi trạng thái đơn: 3 giây một lần + ngay khi khách quay lại tab (vừa chuyển khoản trong app ngân hàng).
  useEffect(() => {
    let dung = false, t: ReturnType<typeof setTimeout> | null = null;
    const hetHoi = new Date(ck.het_han).getTime() + HOI_THEM_SAU_HAN;
    const hoi = async () => {
      if (dung) return;
      if (t) { clearTimeout(t); t = null; }
      try {
        const token = await layToken();
        const r = token ? await fetch(`/api/thanh-toan/don/${ck.ma_don}`, { headers: { authorization: `Bearer ${token}` }, cache: "no-store" }) : null;
        if (r?.ok) {
          const d = (await r.json()) as { trang_thai: string; sao: number; so_tien: number; ma_don: number; loai?: string };
          if (dung) return;
          setTrangThai(d.trang_thai);
          if (d.trang_thai === "da_tra") {
            ghiDaTra(d, "trong_site");
            setDaTra(true);
            return;
          }
          if (d.trang_thai !== "cho" && d.trang_thai !== "huy") return;
        }
      } catch { /* mạng chập chờn: hỏi lại lượt sau */ }
      if (!dung && Date.now() < hetHoi) t = setTimeout(() => void hoi(), HOI_MOI);
    };
    const khiHien = () => { if (document.visibilityState === "visible") void hoi(); };
    document.addEventListener("visibilitychange", khiHien);
    void hoi();
    return () => { dung = true; if (t) clearTimeout(t); document.removeEventListener("visibilitychange", khiHien); };
  }, [ck.ma_don, ck.het_han]);

  useEffect(() => {
    if (!daTra) return;
    const t = setTimeout(() => xongRef.current(), 2200);
    return () => clearTimeout(t);
  }, [daTra]);

  async function luuAnh(chiaSe: boolean) {
    ghi("qr_action", { kind: chiaSe ? "chia_se_anh" : "luu_anh" });
    const b = await veAnh(ck);
    if (!b) return;
    const ten = `nap-sao-${ck.noi_dung}.png`;
    if (chiaSe) {
      try { await navigator.share({ files: [new File([b], ten, { type: "image/png" })] }); return; } catch { /* huỷ / không hỗ trợ → tải */ }
    }
    const url = URL.createObjectURL(b);
    const a = document.createElement("a");
    a.href = url; a.download = ten; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  }

  async function giaLapDaTra() {
    setDangGia(true);
    const token = await layToken();
    await fetch("/api/thanh-toan/gia", {
      method: "POST", headers: { "content-type": "application/json", authorization: `Bearer ${token ?? ""}` },
      body: JSON.stringify({ ma_don: ck.ma_don }),
    }).catch(() => null);
    setDangGia(false);
  }

  if (daTra) {
    return (
      <div className="space-y-4 py-4 text-center" data-testid="ck-da-tra">
        <CheckCircle2 className="mx-auto size-14 text-jade" aria-hidden />
        <p className="font-serif text-2xl text-fg">{chu.xong}</p>
        <p className="text-sm text-fg-muted">{tieuDeXong ?? (ck.loai && ck.loai !== "sao" ? "Đang chuyển tới trang tiếp theo…" : "Đang mở tiếp phần bạn đang đọc…")}</p>
        <Button className="w-full" onClick={() => xong()} data-testid="ck-doc-tiep">{chu.nut}</Button>
        <p className="text-xs text-fg-faint">Mã đơn {ck.ma_don} · dùng khi cần hỗ trợ</p>
      </div>
    );
  }

  const phut = Math.floor(conLai / 60), giay = String(conLai % 60).padStart(2, "0");
  const hetHan = conLai === 0;
  const loiDonHong = trangThai === "sai_tien" ? "Số tiền chuyển không khớp gói — ban quản trị sẽ đối soát và liên hệ bạn." : null;
  return (
    <div className="space-y-3" data-testid="chuyen-khoan-qr" data-ma-don={ck.ma_don}>
      <div className="flex items-center gap-2">
        {quayLai && (
          <button type="button" onClick={quayLai} aria-label="Quay lại" data-testid="ck-quay-lai"
            className="inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-fg/15 text-fg-muted hover:text-fg">
            <ChevronLeft className="size-5" aria-hidden />
          </button>
        )}
        <div className="min-w-0">
          <p className="font-serif text-xl text-fg">Chuyển khoản {vnd(ck.so_tien)}</p>
          <p className="text-xs text-fg-muted">{chu.dau}</p>
        </div>
      </div>

      <div role="status" aria-live="polite" data-testid="ck-trang-thai"
        className="flex items-center gap-2 rounded-xl border border-jade/30 bg-jade/10 px-3 py-2 text-[13px] text-fg">
        {loiDonHong ? <span>{loiDonHong}</span> : <>
          <Loader2 className="size-3.5 shrink-0 animate-spin text-jade motion-reduce:animate-none" aria-hidden />
          <span className="flex-1">{hetHan ? chu.het : chu.cho}</span>
          {!hetHan && <span className="text-xs tabular-nums text-fg-muted">còn {phut}:{giay}</span>}
        </>}
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-3 sm:grid-cols-[auto_minmax(0,1fr)] sm:items-start">
        <div className="flex min-w-0 gap-3 sm:flex-col sm:items-center">
          <div className="w-[136px] shrink-0 rounded-2xl bg-white p-2 sm:w-[220px] sm:p-3">
            {qr ? (
              <svg role="img" aria-label={`Mã VietQR chuyển ${vnd(ck.so_tien)}, nội dung ${ck.noi_dung}`} data-testid="ck-qr" data-qr={ck.qr}
                viewBox={`0 0 ${qr.kichThuoc + 2} ${qr.kichThuoc + 2}`} className="block h-auto w-full" shapeRendering="crispEdges">
                <rect width="100%" height="100%" fill="#fff" />
                <path d={duongQr(qr, 1)} fill="#0A0A17" />
              </svg>
            ) : null}
          </div>
          {/* Điện thoại: lưu ảnh đứng cạnh mã (không quét được mã trên chính máy). Máy tính: dòng hướng dẫn. */}
          <div className="flex min-w-0 flex-1 flex-col gap-2 sm:hidden">
            <Button onClick={() => void luuAnh(false)} data-testid="ck-luu-anh"><Download aria-hidden /> Lưu ảnh QR</Button>
            {coChiaSe && <Button variant="secondary" onClick={() => void luuAnh(true)} data-testid="ck-chia-se-anh"><Share2 aria-hidden /> Gửi ảnh sang app</Button>}
            <p className="text-[11.5px] leading-snug text-fg-faint">App ngân hàng nào cũng quét được ảnh này.</p>
          </div>
          <p className="hidden w-[220px] text-center text-xs text-fg-faint sm:block">Mở app ngân hàng trên điện thoại → <b className="text-fg-muted">Quét QR</b></p>
        </div>

        <div className="min-w-0 space-y-3">
          <ol className="list-decimal space-y-0.5 rounded-xl border border-fg/10 bg-white/[0.03] py-2.5 pl-8 pr-3 text-[13px] leading-relaxed text-fg-muted sm:hidden">
            <li>Mở app ngân hàng → <b className="text-fg">Quét QR</b> → chọn <b className="text-fg">ảnh</b> vừa lưu.</li>
            <li>Kiểm số tiền, nội dung rồi chuyển.</li>
            <li>{chu.buoc3}</li>
          </ol>
          <p className="text-[11px] uppercase tracking-wider text-fg-faint sm:hidden">Hoặc chuyển khoản tay</p>
          <div className="divide-y divide-fg/[0.07] overflow-hidden rounded-xl border border-fg/10">
            <div className="px-3 py-2">
              <span className="block text-xs text-fg-faint">Ngân hàng · chủ tài khoản</span>
              <span className="block text-sm text-fg" data-testid="ck-ngan-hang">{ck.ngan_hang}{ck.chu_tk ? ` · ${ck.chu_tk}` : ""}</span>
            </div>
            <DongChep nhan="Số tài khoản" giaTri={ck.so_tk} ma="so-tk" />
            <DongChep nhan="Số tiền" giaTri={String(ck.so_tien)} hien={vnd(ck.so_tien)} ma="so-tien" />
            <DongChep nhan="Nội dung (ghi đúng)" giaTri={ck.noi_dung} noiBat ma="noi-dung" />
          </div>
          {ck.noi_dung.startsWith("HBT0") && (
            <p className="text-[13px] leading-snug text-fg-muted" data-testid="ck-nhac-so-0">
              Gõ tay thì sau HBT là <b className="text-fg">số 0</b>, không phải chữ O. Bấm chép cho chắc.
            </p>
          )}
          <p className="text-[11.5px] leading-snug text-fg-faint">
            Tiền vào tài khoản {ck.ngan_hang} của Hiểu Bản Thân, hệ thống xác nhận tự động. {chu.ghiChu}
          </p>
          {ck.gia && (
            <Button variant="secondary" className="w-full" onClick={() => void giaLapDaTra()} disabled={dangGia} data-testid="ck-gia-lap">
              {dangGia ? <Loader2 className="animate-spin" aria-hidden /> : null} Giả lập đã trả (bản thử)
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

/** NAP-QR: đơn nạp Sao đang chờ (còn hạn) của chính người dùng — mời tiếp tục đúng mã QR cũ thay vì tạo đơn mới. */
export function useDonCho(bat: boolean) {
  const [don, setDon] = useState<ThongTinChuyenKhoan | null>(null);
  useEffect(() => {
    if (!bat) return;
    let huy = false;
    void (async () => {
      const token = await layToken();
      if (!token) return;
      const r = await fetch("/api/thanh-toan/don-cho", { headers: { authorization: `Bearer ${token}` }, cache: "no-store" }).catch(() => null);
      const j = r?.ok ? ((await r.json().catch(() => null)) as { don?: ThongTinChuyenKhoan | null } | null) : null;
      if (!huy && j?.don) setDon(j.don);
    })();
    return () => { huy = true; };
  }, [bat]);
  async function huyDon() {
    if (!don) return;
    const token = await layToken();
    if (token) await fetch("/api/thanh-toan/don-cho", { method: "POST", headers: { "content-type": "application/json", authorization: `Bearer ${token}` },
      body: JSON.stringify({ huy: don.ma_don }) }).catch(() => null);
    ghi("qr_action", { kind: "huy_don_cho" });
    setDon(null);
  }
  return { don, huyDon };
}

export function TheDonCho({ don, tiep, huy }: { don: ThongTinChuyenKhoan; tiep: () => void; huy: () => void }) {
  return (
    <div className="space-y-2 rounded-2xl border border-gold/50 p-4" data-testid="don-cho">
      <p className="font-medium text-fg">Bạn có một đơn đang chờ</p>
      <p className="text-sm text-fg-muted">Gói {don.ten_goi} · <b className="text-fg">{vnd(don.so_tien)}</b> · nội dung {don.noi_dung}.
        Nếu đã chuyển rồi, tiền thường về sau 1–3 phút — không cần chuyển lại.</p>
      <div className="grid gap-2 sm:grid-cols-2">
        <Button onClick={() => { ghi("qr_action", { kind: "tiep_don_cho" }); tiep(); }} data-testid="don-cho-tiep">Tiếp tục đơn này</Button>
        <Button variant="secondary" onClick={huy} data-testid="don-cho-huy">Huỷ, chọn gói khác</Button>
      </div>
    </div>
  );
}

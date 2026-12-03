"use client";
// KC-4 GĐ1 — nút "Bật nhắc trên điện thoại" (Web Push). Chỉ hiện khi máy chủ đã có khoá VAPID + tài khoản bật; cần
// đăng nhập (để xoá được). Không tự hỏi quyền khi mở trang — chỉ khi người dùng bấm. iPhone: hướng dẫn 2 bước
// "Thêm vào màn hình chính". Mỗi ngày tối đa 1 thông báo, chỉ cho mốc người dùng tự đánh dấu.
import { useEffect, useState } from "react";
import Link from "@/components/khung/Lien";
import { BellOff, BellRing, Share } from "lucide-react";
import { ghi } from "@/lib/do-luong";
import { useNguoiDung } from "@/lib/tai-khoan";
import { batPush, coHoSoTaiKhoan, docTuyChon, dongBoThietBi, guiThuMayChu, khoaMayChu, luuTuyChon, phienBanSw, tatPush,
  trangThaiPush, xemThuTrenMay, type MocLichChon, type TrangThaiPush, type TuyChonPush } from "@/lib/web-push-trinh-duyet";
import { huongDanNenTang, loiGuiThu, nenTang } from "@/lib/push-chan-doan";
import { dangChayApp } from "@/lib/che-do-app";
import { cn } from "@/lib/utils";

export function BatNhacPush({ className }: { className?: string }) {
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
      // "Đang bật" chỉ khi máy chủ có thiết bị này cho ĐÚNG tài khoản đang đăng nhập (máy dùng chung không kế thừa).
      if (t === "dang_bat" && uid) void dongBoThietBi(uid).then((con) => { if (!con && !huy) setTt("chua_bat"); });
      else if (t === "dang_bat" && nguoi === null) setTt("chua_bat");
    });
    // sw.js báo trình duyệt vừa tự đổi subscription → ghi lại thiết bị cho tài khoản đang bật.
    const nghe = (e: MessageEvent) => { if (e.data?.loai === "push_doi" && uid) void dongBoThietBi(uid, true); };
    navigator.serviceWorker?.addEventListener("message", nghe);
    return () => { huy = true; navigator.serviceWorker?.removeEventListener("message", nghe); };
  }, [uid, nguoi]);

  if (!coMayChu || tt === null || tt === "khong_ho_tro" || nguoi === undefined) return null;
  const khung = cn("space-y-1.5 rounded-xl border border-line/70 p-3 text-sm", className);

  if (!nguoi) {
    return (
      <div className={khung} data-testid="push-can-dang-nhap">
        <p className="text-fg-muted">Muốn điện thoại báo đúng ngày, kể cả khi không mở trang?{" "}
          <Link href="/tai-khoan" className="text-gold hover:underline">Đăng nhập để bật nhắc</Link>.</p>
      </div>
    );
  }
  if (tt === "can_cai_ios") {
    return (
      <div className={khung} data-testid="push-ios">
        <p className="font-medium">Nhận nhắc trên iPhone/iPad</p>
        <ol className="list-decimal space-y-0.5 pl-5 text-fg-muted">
          <li>Bấm nút Chia sẻ <Share className="inline size-3.5" aria-label="Chia sẻ" /> trong Safari → <b>Thêm vào màn hình chính</b>.</li>
          <li>Mở Hiểu Bản Thân từ biểu tượng mới trên màn hình, vào Hôm nay rồi bấm <b>Bật nhắc</b>.</li>
        </ol>
        <p className="text-xs text-fg-faint">Cần iOS 16.4 trở lên. Hoặc dùng nút “Vào lịch” ở từng mốc.</p>
      </div>
    );
  }
  if (tt === "bi_chan") {
    return (
      <div className={khung} data-testid="push-bi-chan">
        <p className="text-fg-muted">Trình duyệt đang chặn thông báo của trang này. Mở cài đặt trang (biểu tượng ổ khoá cạnh địa chỉ) →
          Thông báo → Cho phép, rồi tải lại trang.</p>
        <HuongDanMay />
      </div>
    );
  }

  const bat = async () => {
    setBan(true); setBao(null);
    try {
      await batPush(nguoi.id);
      setTt("dang_bat");
      // Gửi ngay một thông báo thử qua đúng đường máy chủ (người dùng vừa bấm bật = muốn thấy nó chạy) — không chờ tới 8 giờ sáng mai.
      const thu = loiGuiThu(await guiThuMayChu());
      setBao(thu.tot ? "Đã bật — vừa gửi một thông báo thử tới thiết bị này. Tích “Sáng nay của bạn” bên dưới để nhận mỗi sáng 8 giờ."
        : `Đã bật. ${thu.tong}`);
      ghi("chart_interacted", { kind: "push_bat" });
    } catch (e) {
      setBao(e instanceof Error ? e.message : "Chưa bật được.");
      setTt(await trangThaiPush());
    } finally { setBan(false); }
  };
  const tat = async () => {
    setBan(true); setBao(null);
    try { await tatPush(); setTt("chua_bat"); setBao("Đã tắt nhắc trên thiết bị này."); ghi("chart_interacted", { kind: "push_tat" }); }
    finally { setBan(false); }
  };

  return (
    <div className={khung} data-testid="bat-nhac-push" data-trang-thai={tt}>
      {tt === "dang_bat" ? (
        <>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 text-gold"><BellRing className="size-4" aria-hidden /> Đang bật nhắc trên thiết bị này</span>
            <button type="button" disabled={ban} onClick={tat} className="inline-flex items-center gap-1 text-xs text-fg-faint hover:text-fg">
              <BellOff className="size-3.5" aria-hidden /> Tắt</button>
          </div>
          <TuyChonNhan userId={nguoi.id} />
          <KiemTraThongBao />
        </>
      ) : (
        <>
          <button type="button" disabled={ban} onClick={bat}
            className="inline-flex items-center gap-1.5 rounded-full border border-gold/60 px-3 py-1 text-gold hover:bg-gold/10 disabled:opacity-60">
            <BellRing className="size-4" aria-hidden /> {ban ? "Đang bật…" : "Bật nhắc trên điện thoại"}</button>
          <p className="text-xs text-fg-faint">8 giờ sáng ngày có mốc bạn đã đánh dấu, tối đa một thông báo mỗi ngày. Mốc sắp tới được lưu
            vào tài khoản để máy chủ biết ngày gửi; tắt hoặc xoá lúc nào cũng được (rút lại = bấm Tắt). Không gửi quảng cáo.{" "}
            <Link href="/chinh-sach-rieng-tu#dong-y" className="text-gold hover:underline">Chính sách quyền riêng tư</Link></p>
        </>
      )}
      {bao && <p className="text-xs text-fg-muted" role="status">{bao}</p>}
    </div>
  );
}

// `phu`: dòng nhỏ nói rõ máy chủ đọc gì khi tích ô này (minh bạch dữ liệu) — tách khỏi nhãn để danh sách dễ lướt.
const MOC: { ma: MocLichChon; chu: string; phu?: string }[] = [
  { ma: "thang_ca_nhan", chu: "Đầu tháng cá nhân mới (ngày 1 dương lịch)" },
  { ma: "giao_tiet", chu: "Ngày giao tiết — sang tháng mới theo tiết khí (tháng của nhà)" },
  { ma: "lap_xuan_tet", chu: "Lập xuân và Tết âm lịch" },
  // Ý1 (0035): đầu tháng, một dòng dựng từ CHÍNH lá số trong tài khoản (cần giờ sinh + giới tính + nơi sinh).
  { ma: "thang_hai_la_so", chu: "Đầu tháng: Tử vi và Bát tự cùng nói gì về tháng này",
    phu: "Cần lá số Tử vi + Bát tự đã lưu vào tài khoản. Mỗi ngày 1, máy chủ đọc ngày giờ sinh, giới tính, nơi sinh trong hồ sơ của bạn để dựng một dòng, không ghi thêm gì." },
  // 0036: sáng thứ Hai, một dòng "Tuần này của bạn" — cần NGÀY SINH đủ năm (để biết tuổi hợp / xung từng ngày), không tên, không giờ sinh.
  { ma: "tuan_cua_toi", chu: "Sáng thứ Hai: tuần này của bạn — ngày thuận, ngày nên đi chậm",
    phu: "Cần hồ sơ đã lưu vào tài khoản. Mỗi thứ Hai, máy chủ đọc ngày sinh trong hồ sơ của bạn để dựng một dòng, không ghi thêm gì." },
];

/** GĐ2: người dùng tự tích nhận thêm (không tích sẵn). Vẫn tối đa một thông báo mỗi ngày — gộp vào một. */
function TuyChonNhan({ userId }: { userId: string }) {
  const [tc, setTc] = useState<TuyChonPush | null>(null);
  const [coHoSo, setCoHoSo] = useState(true);
  const [bao, setBao] = useState<string | null>(null);
  useEffect(() => {
    let huy = false;
    void docTuyChon(userId).then((t) => { if (!huy) setTc(t); });
    void coHoSoTaiKhoan(userId).then((c) => { if (!huy) setCoHoSo(c); });
    return () => { huy = true; };
  }, [userId]);
  if (!tc) return null;   // máy chủ chưa bật phần này
  const doi = (moi: TuyChonPush) => {
    setTc(moi); setBao(null);
    luuTuyChon(userId, moi).then(() => {
      setBao("Đã lưu.");
      ghi("chart_interacted", { kind: "push_tuy_chon", sang_nay: moi.sang_nay ? 1 : 0, moc_lich: moi.moc_lich.join(",") });
    }).catch((e) => setBao(e instanceof Error ? e.message : "Chưa lưu được."));
  };
  return (
    <fieldset className="space-y-1.5 border-t border-line/60 pt-2" data-testid="push-tuy-chon">
      <legend className="text-xs text-fg-faint">Nhận thêm vào thông báo buổi sáng (tự chọn, không tích sẵn, bỏ tích là thôi; vẫn tối đa một thông báo mỗi ngày).{" "}
        <Link href="/chinh-sach-rieng-tu#dong-y" className="text-gold hover:underline">Chính sách quyền riêng tư</Link></legend>
      <label className="flex items-start gap-2">
        <input type="checkbox" className="mt-1" checked={tc.sang_nay} onChange={(e) => doi({ ...tc, sang_nay: e.target.checked })} />
        <span><b>Sáng nay của bạn</b> — Ngày cá nhân và một câu tự soi cho hôm nay.
          {!coHoSo && <span className="block text-xs text-fg-faint">Cần <Link href="/tai-khoan" className="text-gold hover:underline">lưu hồ sơ vào tài khoản</Link> để máy chủ biết ngày, tháng sinh (không dùng năm sinh).</span>}</span>
      </label>
      {MOC.map((m) => (
        <label key={m.ma} className="flex items-start gap-2">
          <input type="checkbox" className="mt-1" checked={tc.moc_lich.includes(m.ma)}
            onChange={(e) => doi({ ...tc, moc_lich: e.target.checked ? [...tc.moc_lich, m.ma] : tc.moc_lich.filter((x) => x !== m.ma) })} />
          <span>{m.chu}{m.phu && <span className="block text-xs text-fg-faint">{m.phu}</span>}</span>
        </label>
      ))}
      {!tc.sang_nay && !tc.moc_lich.length && (
        <p className="rounded-lg bg-gold/10 px-2 py-1.5 text-xs text-gold" data-testid="push-chua-chon">Chưa chọn mục nào: máy chủ chỉ gửi vào ngày có mốc
          bạn tự đánh dấu (“Nhắc tôi”). Tích “Sáng nay của bạn” để nhận một thông báo mỗi sáng.</p>
      )}
      <p className="text-xs text-fg-faint">Sáng hôm sau ngày bạn chọn “Hôm nay bạn định làm gì?”, thông báo sẽ hỏi lại một chạm: gợi ý hôm qua có đúng với bạn không.</p>
      {bao && <p className="text-xs text-fg-muted" role="status">{bao}</p>}
    </fieldset>
  );
}

/** PUSH-2: kiểm tra thông báo hai bước — "Xem thử trên máy" (không qua máy chủ: thấy được = máy cho phép) và "Gửi thử từ máy
 *  chủ" (đi đúng đường thông báo buổi sáng, có ảnh). Kết quả nói rõ hỏng ở đâu; kèm hướng dẫn theo hệ điều hành. */
function KiemTraThongBao() {
  const [ban, setBan] = useState<"" | "may" | "chu">("");
  const [ketQua, setKetQua] = useState<{ tong: string; dong: string[]; tot: boolean } | null>(null);
  const [sw, setSw] = useState<string | null | undefined>(undefined);
  useEffect(() => { void phienBanSw().then(setSw); }, []);
  const xemMay = async () => {
    setBan("may"); setKetQua(null);
    try {
      await xemThuTrenMay();
      setKetQua({ tong: "Đã hiện thông báo thử trên thiết bị này. Không thấy? Thông báo đang bị tắt ở cài đặt hệ điều hành — xem hướng dẫn bên dưới.", dong: [], tot: true });
      ghi("chart_interacted", { kind: "push_xem_thu" });
    } catch (e) {
      setKetQua({ tong: e instanceof Error ? e.message : "Chưa hiện được thông báo thử.", dong: [], tot: false });
    } finally { setBan(""); }
  };
  const guiChu = async () => {
    setBan("chu"); setKetQua(null);
    const r = await guiThuMayChu();
    const l = loiGuiThu(r);
    setKetQua(l);
    ghi("chart_interacted", { kind: "push_gui_thu", tot: l.tot ? 1 : 0, so: r.ket_qua?.length ?? 0,
      ma: (r.ket_qua ?? []).map((x) => `${x.may}:${x.ma}`).join(",") });
    setBan("");
  };
  return (
    <div className="space-y-1.5 border-t border-line/60 pt-2" data-testid="push-kiem-tra">
      <p className="text-xs text-fg-faint">Kiểm tra thông báo trên thiết bị này</p>
      <div className="flex flex-wrap gap-2">
        <button type="button" disabled={Boolean(ban)} onClick={xemMay}
          className="min-h-9 rounded-full border border-line px-3 text-xs hover:border-gold/60 disabled:opacity-60">{ban === "may" ? "Đang hiện…" : "Xem thử trên máy"}</button>
        <button type="button" disabled={Boolean(ban)} onClick={guiChu} data-testid="push-gui-thu"
          className="min-h-9 rounded-full border border-gold/60 px-3 text-xs text-gold hover:bg-gold/10 disabled:opacity-60">{ban === "chu" ? "Đang gửi…" : "Gửi thử từ máy chủ"}</button>
      </div>
      {ketQua && (
        <div role="status" data-testid="push-ket-qua-thu" data-tot={ketQua.tot ? "1" : "0"} className="text-xs text-fg-muted">
          <p>{ketQua.tong}</p>
          {ketQua.dong.length > 0 && <ul className="mt-1 list-disc space-y-0.5 pl-4">{ketQua.dong.map((d) => <li key={d}>{d}</li>)}</ul>}
        </div>
      )}
      <HuongDanMay />
      {sw !== undefined && <p className="text-[11px] text-fg-faint">Bộ nhận thông báo trên máy: {sw ? `bản ${sw}` : "bản cũ — tải lại trang để cập nhật"}.</p>}
    </div>
  );
}

function HuongDanMay() {
  const [buoc, setBuoc] = useState<string[]>([]);
  useEffect(() => { setBuoc(huongDanNenTang(nenTang(navigator.userAgent, navigator.platform, navigator.maxTouchPoints), dangChayApp())); }, []);
  if (!buoc.length) return null;
  return (
    <details className="text-xs text-fg-muted">
      <summary className="cursor-pointer text-fg-faint hover:text-fg">Không thấy thông báo?</summary>
      <ol className="mt-1 list-decimal space-y-0.5 pl-4">{buoc.map((b) => <li key={b}>{b}</li>)}</ol>
      <p className="mt-1 text-fg-faint">Âm thanh của thông báo là tiếng mặc định của máy (trang web không chọn được tiếng riêng). Khi đang mở trang,
        Hiểu Bản Thân phát thêm một tiếng chuông nhỏ — tắt được ngay trên thẻ thông báo.</p>
    </details>
  );
}

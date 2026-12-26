"use client";
import { kemNgonNgu } from "@/lib/sao-client";
// KM-3 — hai khối nhỏ dùng lại bài đọc ngày của Kỳ Môn (engine lập + đọc; web chỉ vẽ, engine lỗi → khối tự ẩn):
//  • KyMonTheoNgay: trên trang một NGÀY của Xem ngày tốt — chọn việc → các khung giờ và hướng hợp việc ấy trong ngày đó.
//  • KyMonHuongHop: cạnh la bàn Phong thuỷ — hôm nay, khung giờ nào có hướng vừa hợp mệnh (Bát trạch) vừa thuận giờ.
// Không gửi tên, ngày sinh; hướng hợp mệnh chỉ là TÊN hướng.
import { useEffect, useState } from "react";
import Link from "@/components/khung/Lien";
import { ghi } from "@/lib/do-luong";
import { cn } from "@/lib/utils";
import { conToi, type NgayKM, type ViecKM } from "@/lib/ky-mon";
import { LichGio } from "@/components/ky-mon/LichGio";
import { useDuong, useNgonNgu } from "@/components/khung/NgonNgu";
import { chuKm } from "@/lib/chu/ky-mon";
import { tenTheo } from "@/lib/ten-hien";
import { nhanMuiGio, muiGioMay, utcMay, UTC_VN } from "@/lib/mui-gio-may";

// RS-5 PR 3: đủ 11 việc như la bàn /ky-mon (trước thiếu 4 việc — chọn ngày thì không xem được giờ cho các việc này). Tên việc
// theo ngôn ngữ ở lib/chu/ky-mon.ts (thứ tự giữ như cũ).
const THU_TU_VIEC: ViecKM[] = ["gap_go", "ky_ket", "di_xa", "giay_to", "hoa_giai", "mo_thi_truong", "ra_mat", "canh_tranh",
  "chinh_doi_ngu", "thu_no", "tinh_tam"];

async function layNgay(than: object, signal?: AbortSignal): Promise<NgayKM | null> {
  try {
    const r = await fetch("/api/ky-mon/ngay", kemNgonNgu("/api/ky-mon/ngay", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(than), signal }));
    const j = r.ok ? ((await r.json()) as NgayKM) : null;
    return j?.gio ? j : null;
  } catch { return null; }
}

export function KyMonTheoNgay({ ngay, nhan }: { ngay: string; nhan: string }) {
  const [viec, setViec] = useState<ViecKM>("gap_go");
  const [n, setN] = useState<NgayKM | null>(null);
  const [dangTai, setDangTai] = useState(false);
  const [hong, setHong] = useState(false);
  const [lan, setLan] = useState(0);              // bấm "Thử lại" → tăng để gọi lại engine
  const { ngonNgu } = useNgonNgu();
  const t = chuKm(ngonNgu === "en");
  const duong = useDuong();
  // KM-TZ: giờ theo múi giờ máy người xem vào ngày đã chọn (trước cố định giờ Việt Nam). Máy chủ không biết → lượt đầu
  // của trình duyệt mới gọi engine, nên không lệch hydrate.
  const [utc, setUtc] = useState<number | null>(null);
  useEffect(() => { setUtc(utcMay(ngay) ?? UTC_VN); }, [ngay]);
  useEffect(() => {
    if (utc === null) return;
    const ctrl = new AbortController();
    setDangTai(true);
    setHong(false);
    void layNgay({ ngay, viec, utc }, ctrl.signal).then((j) => {
      if (ctrl.signal.aborted) return;
      setDangTai(false);
      if (j) setN(j); else setHong(true);
    });
    return () => ctrl.abort();
  }, [ngay, viec, lan, utc]);
  if (hong && !n) return null;                    // engine chưa trả lời lần nào → không hiện khối (như trước)
  const dungViec = n?.viec?.ma === viec;
  return (
    <section aria-labelledby="km-theo-ngay" aria-busy={dangTai} className="mt-8 rounded-2xl border border-line/70 p-5" data-testid="ky-mon-theo-ngay">
      <h2 id="km-theo-ngay" className="text-xl">{t.tn_tieu_de(nhan)}</h2>
      <p className="mt-1 text-sm text-fg-muted" data-testid="km-theo-ngay-mo-ta">{t.tn_mo_ta(utc === null || utc === UTC_VN ? t.mg_vn_ten : nhanMuiGio(utc, muiGioMay()))}</p>
      <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label={t.tn_viec_aria}>
        {THU_TU_VIEC.map((ma) => (
          <button key={ma} type="button" aria-pressed={viec === ma}
            onClick={() => { setViec(ma); ghi("chart_interacted", { mo_dun: "kymon", kind: "chon_viec", muc: `ngay.${ma}` }); }}
            className={cn("vung-cham rounded-full border px-3 py-1.5 text-sm", viec === ma ? "border-gold bg-gold/15 text-gold" : "border-line text-fg-muted hover:text-fg")}>{t.viec[ma]}</button>
        ))}
      </div>
      {dangTai && !dungViec && (
        <p className="mt-3 text-sm text-fg-muted" role="status" data-testid="km-theo-ngay-dang-tinh">{t.tn_dang}</p>
      )}
      {hong && !dangTai && (
        <p className="mt-3 text-sm text-fg-muted" role="status" data-testid="km-theo-ngay-loi">
          {t.tn_loi}{" "}
          <button type="button" onClick={() => setLan((x) => x + 1)} className="vung-cham text-gold underline">{t.thu_lai}</button>
        </p>
      )}
      {n?.viec && dungViec && (
        n.viec.gio_tot.length > 0 ? (
          <ul className="mt-3 space-y-1.5 text-sm">
            {n.viec.gio_tot.map((g) => <li key={g.luc}>{g.loi}{g.ban_dem ? <span className="text-fg-faint">{t.gio_dem}</span> : null}{utc !== null && <LichGio ngay={ngay} khung={g.khung} utc={utc} viec={t.viec[viec]} maViec={viec} phuong={tenTheo(n!.ten_hien, ngonNgu === "en")("huong", g.phuong)} loi={g.loi} />}</li>)}
          </ul>
        ) : <p className="mt-3 text-sm text-fg-muted">{n.viec.loi}</p>
      )}
      {n?.viec && dungViec && (n.viec.gio_vua?.length ?? 0) > 0 && (
        <div className="mt-3 text-sm text-fg-muted" data-testid="km-gio-vua">
          <p>{n.viec.loi_vua}</p>
          <ul className="mt-1.5 space-y-1.5">{n.viec.gio_vua!.map((g) => <li key={g.luc}>{g.loi}{utc !== null && <LichGio ngay={ngay} khung={g.khung} utc={utc} viec={t.viec[viec]} maViec={viec} phuong={tenTheo(n!.ten_hien, ngonNgu === "en")("huong", g.phuong)} loi={g.loi} />}</li>)}</ul>
        </div>
      )}
      {n?.viec && dungViec && (n.viec.gio_sach?.length ?? 0) > 0 && (
        <div className="mt-3 text-sm text-fg-muted" data-testid="km-gio-sach">
          <p>{n.viec.loi_sach_gio}</p>
          <ul className="mt-1.5 space-y-1.5">{n.viec.gio_sach!.map((g) => <li key={g.luc}>{g.loi}{utc !== null && <LichGio ngay={ngay} khung={g.khung} utc={utc} viec={t.viec[viec]} maViec={viec} loi={g.loi} />}</li>)}</ul>
        </div>
      )}
      {n?.viec?.ranh_gioi && <p className="mt-2 text-xs text-fg-faint">{n.viec.ranh_gioi}</p>}
      <p className="mt-3 text-xs text-fg-faint">{n?.cach_dung} {t.hn_nhip}{" "}
        <Link href={duong("/ky-mon")} className="text-gold hover:underline">{t.tn_la_ban}</Link></p>
    </section>
  );
}

/** `tieuDe` / `ghiChu`: UI-HHT dùng lại trên trang hướng hợp tuổi (cung phi, tra năm sinh, hai người) — mặc định giữ lời cũ của
 *  la bàn mệnh quái. Kỳ Môn chỉ ĐÁNH DẤU giờ thuận của các hướng đưa vào, không đổi thứ hạng Bát trạch. */
export function KyMonHuongHop({ huongCat, tieuDe, ghiChu, maDo, khongLink = false }: { huongCat: string[]; tieuDe?: string; ghiChu?: string; maDo?: string; khongLink?: boolean }) {
  const [n, setN] = useState<NgayKM | null>(null);
  const [gio, setGio] = useState(0);
  const khoa = huongCat.join("|");
  const { ngonNgu } = useNgonNgu();
  const en = ngonNgu === "en";
  const t = chuKm(en);
  const duong = useDuong();
  useEffect(() => {
    let song = true;
    const d = new Date();
    setGio(d.getHours() * 60 + d.getMinutes());
    void layNgay({ utc: utcMay() ?? UTC_VN, huong_hop: khoa ? khoa.split("|") : [] }).then((j) => { if (song) setN(j); });
    return () => { song = false; };
  }, [khoa]);
  if (!n?.hop_menh) return null;                 // engine cũ / lỗi → không hiện
  const con = n.gio.filter((g) => (g.hop_menh?.length ?? 0) > 0 && conToi(g.luc, gio));
  const ten = tenTheo(n.ten_hien, en);
  return (
    <div className="mt-4 rounded-xl border border-jade/30 bg-jade/5 p-4 text-sm" data-testid="ky-mon-huong-hop">
      <p className="text-fg">{tieuDe ?? t.hh_tieu_de}</p>
      {con.length > 0 ? (
        <ul className="mt-2 space-y-1">
          {con.slice(0, 4).map((g) => <li key={g.luc}>{t.hn_gio(ten("chi", g.chi))} <span className="text-fg-faint">({g.khung})</span>: {t.hn_huong(g.hop_menh!.map((p) => ten("huong", p)).join(", "))}</li>)}
        </ul>
      ) : <p className="mt-2 text-fg-muted">{t.hh_trong}</p>}
      <p className="mt-2 text-xs text-fg-faint">{ghiChu ?? t.hh_ghi_chu} {t.hh_nhip}{" "}
        {!khongLink && <Link href={duong("/ky-mon")} className="text-gold hover:underline" onClick={() => maDo && ghi("cross_cta_clicked", { tu: maDo, den: "ky_mon" })}>{t.hh_mo}</Link>}</p>
    </div>
  );
}

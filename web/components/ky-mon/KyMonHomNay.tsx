"use client";
import { kemNgonNgu } from "@/lib/sao-client";
// KM-3 — mục "Giờ và hướng thuận hôm nay" trên trang Hôm nay. Xin engine 13 khung giờ của ngày theo múi giờ máy người xem
// (bàn Kỳ Môn là của thời điểm — không gửi tên, ngày sinh). Web chỉ chọn khung "sắp tới" theo đồng hồ máy rồi vẽ.
import { useEffect, useState } from "react";
import Link from "@/components/khung/Lien";
import { MucGap } from "@/components/khung/MucGap";
import { conToi, type NgayKM } from "@/lib/ky-mon";
import { useDuong, useNgonNgu } from "@/components/khung/NgonNgu";
import { chuKm } from "@/lib/chu/ky-mon";
import { tenTheo } from "@/lib/ten-hien";
import { utcMay } from "@/lib/mui-gio-may";

/** Các khung còn lại trong ngày (kể cả khung đang đi) có hướng thuận, giờ thức trước. */
export function khungConLai(n: NgayKM, phutMay: number): NgayKM["gio"] {
  return n.gio.filter((g) => g.muc === "thuan" && conToi(g.luc, phutMay));
}

export function KyMonHomNay({ ngay }: { ngay: string }) {
  const [n, setN] = useState<NgayKM | null>(null);
  const [gio, setGio] = useState(0);
  const { ngonNgu } = useNgonNgu();
  const en = ngonNgu === "en";
  const t = chuKm(en);
  const duong = useDuong();
  useEffect(() => {
    const d = new Date();
    setGio(d.getHours() * 60 + d.getMinutes());
    const utc = utcMay(ngay) ?? 7;
    let song = true;
    fetch("/api/ky-mon/ngay", kemNgonNgu("/api/ky-mon/ngay", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ngay, utc }) }))
      .then((r) => (r.ok ? r.json() : null)).then((j: NgayKM | null) => { if (song && j?.gio) setN(j); }).catch(() => {});
    return () => { song = false; };
  }, [ngay]);
  if (!n) return null;                       // engine cũ / lỗi → mục tự ẩn
  const con = khungConLai(n, gio);
  const dau = con[0];
  const ten = tenTheo(n.ten_hien, en);
  const ds = (xs: string[]) => xs.map((p) => ten("huong", p)).join(", ");
  const tom = dau ? t.hn_tom(ten("chi", dau.chi), dau.khung, ds(dau.huong_thuan)) : t.hn_tom_khong;
  return (
    <MucGap id="ky-mon" ma="ky_mon" testId="ky-mon-hom-nay" tieuDe={t.hn_tieu_de} tomTat={tom} phu={t.hn_phu}>
      {con.length > 0 ? (
        <ul className="space-y-1.5 text-sm">
          {con.slice(0, 5).map((g) => (
            <li key={g.luc}><span className="text-fg">{t.hn_gio(ten("chi", g.chi))}</span> <span className="text-fg-faint">({g.khung})</span>: {t.hn_huong(ds(g.huong_thuan))}
              {g.noi_bat.length > 0 && <span className="text-jade">{t.hn_noi_bat(ds(g.noi_bat))}</span>}</li>
          ))}
        </ul>
      ) : <p className="text-sm text-fg-muted">{t.hn_thuong}</p>}
      <p className="text-xs text-fg-faint">{n.cach_dung}</p>
      <p className="text-xs text-fg-faint">{t.hn_nhip}{" "}
        <Link href={duong("/ky-mon")} className="text-gold hover:underline">{t.hn_chon}</Link></p>
    </MucGap>
  );
}

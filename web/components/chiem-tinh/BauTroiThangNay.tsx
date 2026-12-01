"use client";
// Ý B (RS-4) — "Bầu trời tháng này của bạn" ở Hôm nay: 2–3 góc chiếu của các hành tinh chạy chậm đang chạm bản đồ gốc
// (phần vận hạn engine đã tính ở /v1/chiem-tinh/ban-do, ngày xem = hôm nay theo máy). Web chỉ chọn và hiện, không tính.
// Chỉ khi hồ sơ trên máy có nơi sinh (bản đồ cần kinh độ, múi giờ) — không đoán nơi sinh. Nhịp gợi ý, không phải dự báo.
import { useEffect, useState } from "react";
import Link from "@/components/khung/Lien";
import { MucGap } from "@/components/khung/MucGap";
import { ngaySinhIso, NUOC_NGOAI, type HoSo } from "@/lib/hoso";

interface Transit { ten_transit: string; ten_loai: string; ten_natal: string; sai_so: number; cach_doc: string }
const hai = (n: number) => String(n).padStart(2, "0");

export function BauTroiThangNay({ hoSo }: { hoSo: HoSo }) {
  const [ds, setDs] = useState<Transit[] | null>(null);
  const noi = hoSo.noi_sinh === NUOC_NGOAI ? (hoSo.mui_gio && !hoSo.mui_gio.includes("/") ? hoSo.mui_gio : null) : hoSo.noi_sinh ?? null;
  const gio = hoSo.gio && hoSo.do_tin_gio !== "unknown" ? hoSo.gio : null;
  const khoa = noi ? JSON.stringify({
    ngay_sinh: ngaySinhIso(hoSo), gio_sinh: gio, noi_sinh: noi, kem_cau_noi_dong_tay: false,
    ...(hoSo.noi_sinh !== NUOC_NGOAI && hoSo.vung ? { vung_vn: hoSo.vung } : {}),
    ngay_xem: (() => { const d = new Date(); return `${d.getFullYear()}-${hai(d.getMonth() + 1)}-${hai(d.getDate())}`; })(),
  }) : null;
  useEffect(() => {
    if (!khoa) return;
    let song = true;
    fetch("/api/chiem-tinh/ban-do", { method: "POST", headers: { "content-type": "application/json" }, body: khoa })
      .then((r) => (r.ok ? r.json() : null))
      .then((j: { van_han?: { transit_noi_bat?: Transit[] }; chuyen_huong_tuoi?: unknown } | null) => {
        if (song && j && !j.chuyen_huong_tuoi) setDs((j.van_han?.transit_noi_bat ?? []).slice(0, 3));
      }).catch(() => null);
    return () => { song = false; };
  }, [khoa]);
  if (!ds?.length) return null;
  const t0 = ds[0]!;
  return (
    <MucGap ma="bau_troi" testId="bau-troi-thang-nay" tieuDe="Bầu trời tháng này của bạn"
      tomTat={`${t0.ten_transit} ${t0.ten_loai.toLowerCase()} ${t0.ten_natal} trong bản đồ gốc của bạn`}>
      <ul className="space-y-2 text-sm">
        {ds.map((t) => (
          <li key={`${t.ten_transit}-${t.ten_natal}-${t.ten_loai}`} className="border-l-2 border-sky-400/50 pl-3">
            <b className="text-fg">{t.ten_transit} {t.ten_loai.toLowerCase()} {t.ten_natal}</b>
            <span className="text-fg-faint"> (lệch {String(t.sai_so).replace(".", ",")}°)</span>
            <span className="block text-fg-muted">{t.cach_doc}</span>
          </li>
        ))}
      </ul>
      <p className="text-xs text-fg-faint">Hành tinh chạy chậm nên một góc chiếu kéo dài nhiều tuần — nhịp gợi ý để tự soi, không phải dự báo.{" "}
        <Link href="/chiem-tinh" className="text-gold hover:underline">Xem bản đồ sao của bạn →</Link></p>
    </MucGap>
  );
}

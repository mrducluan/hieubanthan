"use client";
// Ý B (RS-4) — "Bầu trời tháng này của bạn" ở Hôm nay: 2–3 góc chiếu của các hành tinh chạy chậm đang chạm bản đồ gốc
// (phần vận hạn engine đã tính ở /v1/chiem-tinh/ban-do, ngày xem = hôm nay theo máy). Web chỉ chọn và hiện, không tính.
// Chỉ khi hồ sơ trên máy có nơi sinh (bản đồ cần kinh độ, múi giờ) — không đoán nơi sinh. Nhịp gợi ý, không phải dự báo.
import { useEffect, useState } from "react";
import Link from "@/components/khung/Lien";
import { MucGap } from "@/components/khung/MucGap";
import { ngaySinhIso, NUOC_NGOAI, type HoSo } from "@/lib/hoso";
import { ghi } from "@/lib/do-luong";
import { HaiVe } from "@/components/chiem-tinh/KhungTransit";
import { ngayCuaMoc, type MotVongTuoi } from "@/components/chiem-tinh/VongTuoi";

/** CT-VT: nhắc trước vòng tuổi mới — chỉ trong 30 ngày cuối trước lần Mặt Trời quay về (số ngày engine đếm). */
const NHAC_TRUOC_NGAY = 30;
type VongToi = MotVongTuoi & { con_ngay?: number };

interface Transit { ten_transit: string; ten_loai: string; ten_natal: string; sai_so: number; cach_doc: string }
const hai = (n: number) => String(n).padStart(2, "0");

export function BauTroiThangNay({ hoSo }: { hoSo: HoSo }) {
  const [ds, setDs] = useState<Transit[] | null>(null);
  const [vong, setVong] = useState<VongToi | null>(null);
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
      .then((j: { van_han?: { transit_noi_bat?: Transit[]; vong_tuoi?: { sap_toi?: VongToi | null } | null }; chuyen_huong_tuoi?: unknown } | null) => {
        if (!song || !j || j.chuyen_huong_tuoi) return;
        setDs((j.van_han?.transit_noi_bat ?? []).slice(0, 3));
        const v = j.van_han?.vong_tuoi?.sap_toi;
        setVong(v && typeof v.con_ngay === "number" && v.con_ngay >= 0 && v.con_ngay <= NHAC_TRUOC_NGAY ? v : null);
      }).catch(() => null);
    return () => { song = false; };
  }, [khoa]);
  const nhac = vong && (
    <section className="rounded-2xl border border-gold/40 bg-gold/[0.06] p-4 text-sm" data-testid="nhac-vong-tuoi" aria-label="Vòng tuổi mới sắp bắt đầu">
      <p className="eyebrow !text-gold">Vòng tuổi mới của bạn</p>
      <p className="mt-1 text-base text-fg">
        {vong.con_ngay === 0 ? "Hôm nay" : `Còn ${vong.con_ngay} ngày nữa`} ({ngayCuaMoc(vong.thoi_diem_utc, false, null)[0]}), Mặt Trời trở lại đúng chỗ lúc bạn sinh.
        Chủ đề của vòng tuổi tới: <b className="font-semibold">{vong.chu_de}</b>.
      </p>
      <HaiVe sang={vong.diem_sang} y={vong.nen_de_y} en={false} nho />
      <p className="mt-2"><Link href="/chiem-tinh#ct-van-han" className="text-gold hover:underline"
        onClick={() => ghi("cross_cta_clicked", { tu: "hom_nay_vong_tuoi", den: "chiem_tinh" })}>Đọc việc nên làm cho vòng tuổi này →</Link></p>
    </section>
  );
  if (!ds?.length) return nhac || null;
  const t0 = ds[0]!;
  return (<>
    {nhac}
    <MucGap ma="bau_troi" testId="bau-troi-thang-nay" tieuDe="Bầu trời tháng này của bạn"
      tomTat={`${t0.ten_transit} ${t0.ten_loai.toLowerCase()} ${t0.ten_natal} trong bản đồ gốc của bạn`}>
      <ul className="space-y-2 text-sm">
        {ds.map((t) => (
          <li key={`${t.ten_transit}-${t.ten_natal}-${t.ten_loai}`} className="border-l-2 border-moon/50 pl-3">
            <b className="text-fg">{t.ten_transit} {t.ten_loai.toLowerCase()} {t.ten_natal}</b>
            <span className="text-fg-faint"> (lệch {String(t.sai_so).replace(".", ",")}°)</span>
            <span className="block text-fg-muted">{t.cach_doc}</span>
          </li>
        ))}
      </ul>
      <p className="text-sm text-fg-faint">Hành tinh chạy chậm nên một góc chiếu kéo dài nhiều tuần — nhịp gợi ý để tự soi, không phải dự báo.{" "}
        <Link href="/chiem-tinh" className="text-gold hover:underline">Xem bản đồ sao của bạn →</Link></p>
    </MucGap>
  </>);
}

"use client";
// Ý D (RS-4) — /ky-mon có hồ sơ trên máy (năm sinh + giới tính): đánh dấu hướng hợp mệnh ngay trên trang. Mệnh quái và bốn
// hướng tốt do engine tính (/api/phongthuy/menh-quai, như trang Phong thuỷ), giờ thuận của các hướng ấy do engine Kỳ Môn đánh
// dấu (`huong_hop`, KM-3) — web chỉ ghép hai kết quả, không tính. Kỳ Môn chỉ đánh dấu, không đổi mức hướng nào.
import { useEffect, useState } from "react";
import Link from "@/components/khung/Lien";
import { ngaySinhIso, useHoSo } from "@/lib/hoso";
import { KyMonHuongHop } from "./KyMonTheoNgay";
import { useDuong, useNgonNgu } from "@/components/khung/NgonNgu";
import { chuKm } from "@/lib/chu/ky-mon";
import { tenTheo } from "@/lib/ten-hien";

export function KyMonCuaBan() {
  const hs = useHoSo();
  const [huong, setHuong] = useState<string[] | null>(null);
  const { ngonNgu } = useNgonNgu();
  const en = ngonNgu === "en";
  const t = chuKm(en);
  const duong = useDuong();
  const gt = hs?.gioi_tinh === "nam" || hs?.gioi_tinh === "nu" ? hs.gioi_tinh : null;
  const ngay = hs ? ngaySinhIso(hs) : null;
  useEffect(() => {
    if (!ngay || !gt) return;
    let song = true;
    fetch("/api/phongthuy/menh-quai", { method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ birth_date: ngay, gender: gt }) })
      .then((r) => (r.ok ? (r.json() as Promise<{ huong_cat?: string[] }>) : null))
      .then((j) => { if (song && j?.huong_cat?.length) setHuong(j.huong_cat); }).catch(() => null);
    return () => { song = false; };
  }, [ngay, gt]);
  if (!hs) return null;
  if (!gt) {
    return (
      <p className="mt-4 rounded-xl border border-line/60 p-3 text-sm text-fg-muted" data-testid="ky-mon-can-gioi-tinh">
        {t.cb_can_gioi_tinh}{" "}
        <Link href={`${duong("/phong-thuy")}#menh-quai`} className="text-gold underline">{t.cb_xem_huong}</Link>
      </p>
    );
  }
  if (!huong) return null;
  return (
    <KyMonHuongHop huongCat={huong} khongLink tieuDe={t.cb_tieu_de(huong.map((p) => tenTheo(null, en)("huong", p)).join(", "))}
      ghiChu={t.cb_ghi_chu} />
  );
}

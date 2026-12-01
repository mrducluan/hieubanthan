"use client";
// Ý D (RS-4) — /ky-mon có hồ sơ trên máy (năm sinh + giới tính): đánh dấu hướng hợp mệnh ngay trên trang. Mệnh quái và bốn
// hướng tốt do engine tính (/api/phongthuy/menh-quai, như trang Phong thuỷ), giờ thuận của các hướng ấy do engine Kỳ Môn đánh
// dấu (`huong_hop`, KM-3) — web chỉ ghép hai kết quả, không tính. Kỳ Môn chỉ đánh dấu, không đổi mức hướng nào.
import { useEffect, useState } from "react";
import Link from "@/components/khung/Lien";
import { ngaySinhIso, useHoSo } from "@/lib/hoso";
import { KyMonHuongHop } from "./KyMonTheoNgay";

export function KyMonCuaBan() {
  const hs = useHoSo();
  const [huong, setHuong] = useState<string[] | null>(null);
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
        Thêm giới tính vào hồ sơ để trang đánh dấu giờ thuận cho bốn hướng hợp mệnh của bạn.{" "}
        <Link href="/phong-thuy#menh-quai" className="text-gold underline">Xem hướng hợp mệnh</Link>
      </p>
    );
  }
  if (!huong) return null;
  return (
    <KyMonHuongHop huongCat={huong} khongLink tieuDe={`Hôm nay, bốn hướng hợp mệnh của bạn (${huong.join(", ")}) thuận vào giờ nào?`}
      ghiChu="Bốn hướng tốt theo năm sinh (Bát trạch) ghép với hướng thuận của từng canh giờ theo Kỳ Môn." />
  );
}

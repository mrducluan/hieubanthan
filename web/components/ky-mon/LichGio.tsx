"use client";
// LICH — đưa MỘT khung giờ Kỳ Môn vào lịch, đúng thời điểm thật (khung + độ lệch UTC đang xem). Khung đã qua thì không có nút.
import { useEffect, useState } from "react";
import { NutLich } from "@/components/khung/NutLich";
import { useDuong } from "@/components/khung/NgonNgu";
import { khungUtc } from "@/lib/ics";

export function LichGio({ ngay, khung, utc, viec, maViec, phuong, loi }: {
  ngay: string; khung: string; utc: number; viec: string; maViec: string; phuong?: string; loi: string;
}) {
  const duong = useDuong();
  const [nay, setNay] = useState<number | null>(null);
  useEffect(() => { setNay(Date.now()); }, []);
  const gio = khungUtc(ngay, khung, utc);
  if (nay === null || !gio || gio.den.getTime() <= nay) return null;
  return <NutLich className="ml-2 align-middle" moDun="kymon" duong={duong("/ky-mon")} nhan={khung}
    moc={[{ ma: `km-${maViec}-${gio.tu.toISOString().slice(0, 16)}`, tu: ngay, gio, ten: [viec, phuong].filter(Boolean).join(" · "), loi }]} />;
}

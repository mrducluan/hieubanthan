"use client";
// BA-5 — trang gieo quẻ của /zh-hant, /zh-hans, /ko: ĐÚNG trang Kinh Dịch của bản Việt – Anh, nạp cùng lớp chữ sau khi đầu trang (máy chủ) đã hiện.
import { useEffect, useState, type ComponentType } from "react";
import { PhuThem } from "@/components/ban/PhuThem";
import { KhungTai } from "@/components/khung/TieuDe";
import { TAI_PHU } from "@/lib/ban/tai-phu";

type Phu = Record<string, Record<string, string>>;
export function KinhDichBan({ ma, dangTai, loi }: { ma: string; dangTai: string; loi: string }) {
  const [x, setX] = useState<{ phu: Phu; Bai: ComponentType } | null>(null);
  const [hong, setHong] = useState(false);
  useEffect(() => {
    let huy = false;
    Promise.all([TAI_PHU[ma]!(), import("@/app/kinh-dich/KinhDich")]).then(([p, m]) => { if (!huy) setX({ phu: p.default, Bai: m.KinhDich }); }).catch(() => { if (!huy) setHong(true); });
    return () => { huy = true; };
  }, [ma]);
  if (hong) return <p role="alert" className="glass rounded-2xl p-5 text-fg-muted">{loi}</p>;
  if (!x) return <div className="min-h-[40rem]"><KhungTai dong={5} nhan={dangTai} /></div>;
  return <PhuThem phu={x.phu}><x.Bai /></PhuThem>;
}

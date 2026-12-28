"use client";
// BA-9 — công cụ Thần số của /zh-hant, /zh-hans, /ko: ĐÚNG trang /than-so, nạp cùng lớp chữ sau khi đầu trang (máy chủ) đã hiện.
import { useEffect, useState, type ComponentType } from "react";
import { DauCms } from "@/components/cms/DauCms";
import { PhuThem } from "@/components/ban/PhuThem";
import { KhungTai } from "@/components/khung/TieuDe";
import { CHU_THAN_SO } from "@/lib/chu/cong-cu";
import { TAI_PHU } from "@/lib/ban/tai-phu";

type Phu = Record<string, Record<string, string>>;
export function ThanSoBan({ ma, dangTai, loi }: { ma: string; dangTai: string; loi: string }) {
  const [x, setX] = useState<{ phu: Phu; Bai: ComponentType } | null>(null);
  const [hong, setHong] = useState(false);
  useEffect(() => {
    let huy = false;
    Promise.all([TAI_PHU[ma]!(), import("@/app/than-so/ThanSo")]).then(([p, m]) => { if (!huy) setX({ phu: p.default, Bai: m.ThanSo }); }).catch(() => { if (!huy) setHong(true); });
    return () => { huy = true; };
  }, [ma]);
  if (hong) return <p role="alert" className="glass rounded-2xl p-5 text-fg-muted">{loi}</p>;
  if (!x) return <div className="min-h-[40rem]"><KhungTai dong={5} nhan={dangTai} /></div>;
  return <PhuThem phu={x.phu}><DauCms bang={CHU_THAN_SO} chu={x.phu.ts_dau ?? {}}><x.Bai /></DauCms></PhuThem>;
}

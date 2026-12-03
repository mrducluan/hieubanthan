"use client";
// CN-BV — thẻ "Khu giữ yên của cửa hàng sắp đổi chỗ" trên Hôm nay: chỉ khi máy có hồ sơ cửa hàng (lib/mat-bang) và còn
// ≤ 45 ngày tới Lập xuân. Sao năm đổi ở Lập xuân → khu nên giữ yên (sao 5 / 2) chuyển phía; engine tính, web chỉ hiện.
// Gửi đi CHỈ hướng cửa (không ngày sinh); "Nhắc tôi" lưu mốc trên máy + tải .ics (KC-4).
import { useEffect, useState } from "react";
import { Store } from "lucide-react";
import Link from "@/components/khung/Lien";
import { NhacToi } from "@/components/khung/NhacToi";
import { postJson } from "@/lib/goi-api";
import { ghi } from "@/lib/do-luong";
import { useMatBang } from "@/lib/mat-bang";

export const NGAY_BAO_TRUOC = 45;

export interface DoiKhuGiuYen {
  nam_nay: number; nam_toi: number; lap_xuan: string; con_ngay: number;
  giu_yen_toi: { sao: number; phuong: string }[]; cua_trong_khu_toi: boolean; loi: string;
}

export function KhuGiuYenSapDoi() {
  const mb = useMatBang();
  const [kq, setKq] = useState<DoiKhuGiuYen | null>(null);
  const doHuong = mb?.do_huong;
  useEffect(() => {
    if (doHuong == null) { setKq(null); return; }
    let huy = false;
    postJson<DoiKhuGiuYen>("/api/doanh-chu/khu-giu-yen", { do_huong: doHuong })
      .then((d) => { if (!huy) setKq(d); }).catch(() => { if (!huy) setKq(null); });
    return () => { huy = true; };
  }, [doHuong]);
  const hien = Boolean(kq && kq.con_ngay >= 0 && kq.con_ngay <= NGAY_BAO_TRUOC);
  useEffect(() => { if (hien) ghi("chart_interacted", { mo_dun: "doanh_chu", kind: "khu_giu_yen_sap_doi", con_ngay: kq!.con_ngay }); }, [hien, kq]);
  if (!kq || !hien) return null;
  return (
    <section aria-labelledby="khu-giu-yen" className="glass space-y-2 rounded-2xl p-5" data-testid="khu-giu-yen-sap-doi">
      <h2 id="khu-giu-yen" className="flex items-center gap-2 text-xl">
        <Store className="size-5 text-gold" aria-hidden /> Còn {kq.con_ngay} ngày, khu giữ yên của cửa hàng đổi chỗ
      </h2>
      <p className="text-sm leading-relaxed">{kq.loi}</p>
      <div className="flex flex-wrap items-center gap-3">
        <NhacToi ngay={kq.lap_xuan} ma={`ch.lap_xuan.${kq.nam_toi}`} moDun="phongthuy"
          nhan={`Lập xuân ${kq.nam_toi}: khu giữ yên cửa hàng sang phía ${kq.giu_yen_toi.map((x) => x.phuong).join(", ") || "giữa"}`}
          duong="/co-van-kinh-doanh" />
        <Link href="/co-van-kinh-doanh" className="text-sm text-gold hover:underline">Xem sơ đồ cửa hàng →</Link>
      </div>
    </section>
  );
}

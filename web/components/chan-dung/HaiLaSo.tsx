"use client";
// D3 — "Hai lá số giống và khác ở đâu": đặt MỨC từng mảng đời của Tử vi và Bát tự của CÙNG một người cạnh nhau, ngay trên
// trang /tu-vi và /bat-tu (trước đây phải sang /chan-dung mới thấy; người đọc gặp hai bài nói khác nhau mà không ai giải
// thích). Chỉ VẼ ma trận engine đã ghép (`/api/chan-dung`, bản xem trước — chương 1 miễn phí, không bao giờ trừ Sao, không
// mở hộp thoại Sao): không gộp mức, không chọn bên, không điểm số (CD-1). Chỉ gọi khi cuộn tới gần; lỗi / thiếu giờ sinh /
// engine cũ → tự ẩn. Câu trả lời khảo sát Nhân tướng KHÔNG gửi ở đây (khối này chỉ nói về hai lá số).
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, Check, Scale } from "lucide-react";
import Link from "@/components/khung/Lien";
import { ChipMuc } from "@/components/luan-giai/BaoCaoDoiSong";
import type { Muc } from "@/components/luan-giai/kieu";
import { useGan } from "@/components/blog/TaiKhiGan";
import { useCoTrang, useDuong } from "@/components/khung/NgonNgu";
import { ghi } from "@/lib/do-luong";
import { laSoTuHoSo, useHoSo } from "@/lib/hoso";
import { kemNgonNgu } from "@/lib/sao-client";
import { locDong, type DongHai } from "@/lib/hai-la-so";
import { useChuChanDung } from "./chu-chan-dung";

interface Bc { ma_tran?: { mon: string[]; ten_mon: Record<string, string>; dong: { ma: string; ten: string; muc: Record<string, Muc | null> }[] }; chuong?: { doan?: string[] }[] }

export function HaiLaSo({ moDun }: { moDun: "tuvi" | "battu" }) {
  const { t } = useChuChanDung();
  const d = useDuong(), coTrang = useCoTrang();
  const hs = useHoSo();
  const laSo = laSoTuHoSo(hs);
  const khoa = laSo ? JSON.stringify(laSo) : null;
  const boc = useRef<HTMLDivElement>(null);
  const gan = useGan(useCallback(() => boc.current, []));
  const [kq, setKq] = useState<{ khoa: string; dong: DongHai[]; ten: Record<string, string>; cachDoc: string | null } | null>(null);
  useEffect(() => {
    if (!gan || !khoa || kq?.khoa === khoa) return;
    const huy = new AbortController();
    fetch("/api/chan-dung", kemNgonNgu("/api/chan-dung", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ la_so: JSON.parse(khoa) }), signal: huy.signal }))
      .then((r) => (r.ok ? (r.json() as Promise<Bc>) : null))
      .then((b) => {
        const dong = locDong(b?.ma_tran?.dong);
        if (!b?.ma_tran || dong.length < 2) return;
        setKq({ khoa, dong, ten: b.ma_tran.ten_mon, cachDoc: b.chuong?.[0]?.doan?.[1] ?? null });
        ghi("chart_interacted", { mo_dun: moDun, kind: "hai_la_so_xem", muc: `${dong.filter((x) => x.kieu === "cung").length}.${dong.filter((x) => x.kieu === "khac").length}` });
      })
      .catch(() => undefined);
    return () => huy.abort();
  }, [gan, khoa, kq?.khoa, moDun]);

  const hien = kq && kq.khoa === khoa ? kq : null;
  const cung = hien?.dong.filter((x) => x.kieu === "cung").length ?? 0;
  const khac = hien ? hien.dong.length - cung : 0;
  return (
    <div ref={boc} data-testid="hai-la-so-cho">
      {hien && (
        <section aria-labelledby="hai-la-so-td" className="glass mt-6 rounded-2xl p-4 sm:p-6" data-testid="hai-la-so">
          <p className="eyebrow">{t("hl.eyebrow")}</p>
          <h3 id="hai-la-so-td" className="mt-1 text-2xl">{t("hl.tieu_de")}</h3>
          <p className="mt-1 text-sm text-fg-muted" data-testid="hai-la-so-tom">{t("hl.tom", { cung: String(cung), khac: String(khac) })} {t("hl.vi_sao")}</p>
          <ul className="mt-4 divide-y divide-line/40 overflow-hidden rounded-xl border border-line/60">
            {hien.dong.map((x) => (
              <li key={x.ma} data-testid={`hl-${x.ma}`} data-kieu={x.kieu} className="grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1.5 px-3 py-2.5 sm:grid-cols-[minmax(7rem,1fr)_auto_auto_auto]">
                <span className="font-serif text-base text-fg">{x.ten}</span>
                <span className="justify-self-end text-xs sm:order-last">
                  {x.kieu === "cung"
                    ? <span className="the-tot inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-semibold text-[rgb(var(--tot-chu))]"><Check className="size-3.5" aria-hidden /> {t("hl.cung")}</span>
                    : <span className="the-chuy inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-semibold text-[rgb(var(--chuy-chu))]"><Scale className="size-3.5" aria-hidden /> {t("hl.khac")}</span>}
                </span>
                {(["tuvi", "battu"] as const).map((m) => (
                  <span key={m} className="flex items-center gap-1.5 text-xs text-fg-faint">
                    {hien.ten[m] ?? m}: <ChipMuc muc={x.muc[m]} />
                  </span>
                ))}
              </li>
            ))}
          </ul>
          {hien.cachDoc && <p className="mt-3 text-sm leading-relaxed text-fg-muted">{hien.cachDoc}</p>}
          {coTrang("/chan-dung") && <Link href={d("/chan-dung")} data-testid="hai-la-so-link" onClick={() => ghi("cross_cta_clicked", { tu: `${moDun}_hai_la_so`, den: "chan_dung" })}
            className="vung-cham mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-gold underline underline-offset-4">
            {t("hl.doc_tiep")} <ArrowRight className="size-4" aria-hidden />
          </Link>}
        </section>
      )}
    </div>
  );
}

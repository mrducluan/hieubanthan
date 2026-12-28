"use client";
// TR-1 — "Lá của ngày": một lá úp, bấm lật → lá engine chọn tất định theo ngày (và ngày sinh khi có hồ sơ → lá riêng). Không
// random trên máy, không lưu gì ngoài cờ "đã lật hôm nay" trên máy. Mỗi ngày một lá; luôn đọc xuôi.
import { useEffect, useState } from "react";
import { Sparkles } from "lucide-react";
import { LaBai } from "./LaBai";
import { ghi } from "@/lib/do-luong";
import type { HoSo } from "@/lib/hoso";
import type { LaNgay as LaNgayKq } from "@/lib/tarot-chung";
import Link from "@/components/khung/Lien";
import { useDuong } from "@/components/khung/NgonNgu";
import { kemNgonNgu } from "@/lib/sao-client";
import { urlTheoNgonNgu } from "@/lib/ngon-ngu";
import { useChuTarot } from "./chu-tarot";

const KHOA = "hbt.tarot_ngay.v1";
const ngayVN = () => new Date(Date.now() + 7 * 3600_000).toISOString().slice(0, 10);
/** Bản Anh: ngày theo đồng hồ máy người dùng (người đọc ở mọi múi giờ). */
const ngayMay = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };

export function LaNgay({ hoSo, tieuDe = "Lá của ngày" }: { hoSo: HoSo | null | undefined; tieuDe?: string }) {
  const { c, en, ban, la: chuLa } = useChuTarot();
  const d = useDuong();
  const [kq, setKq] = useState<LaNgayKq | null>(null);
  const [lat, setLat] = useState(false);
  const [loi, setLoi] = useState(false);
  const [lv, setLv] = useState<string | null>(null);
  const ngay = en ? ngayMay() : ngayVN();
  useEffect(() => {
    try { setLat(localStorage.getItem(KHOA) === ngay); } catch { /* bỏ qua */ }
  }, [ngay]);
  useEffect(() => {
    if (hoSo === undefined) return;
    const ngaySinh = hoSo?.nam && hoSo.thang && hoSo.ngay && hoSo.am == null ? `${hoSo.nam}-${String(hoSo.thang).padStart(2, "0")}-${String(hoSo.ngay).padStart(2, "0")}` : null;
    const req = ngaySinh
      ? fetch("/api/tarot/la-ngay", kemNgonNgu("/api/tarot/la-ngay", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ngay, ngay_sinh: ngaySinh }) }))
      : fetch(urlTheoNgonNgu(`/api/tarot/la-ngay?ngay=${ngay}`), kemNgonNgu("/api/tarot/la-ngay"));
    req.then((r) => (r.ok ? (r.json() as Promise<LaNgayKq>) : Promise.reject(new Error("x")))).then(setKq).catch(() => setLoi(true));
  }, [hoSo, ngay]);
  if (loi || (!kq && hoSo === undefined)) return null;
  const latLa = () => {
    if (!kq) return;
    setLat(true);
    try { localStorage.setItem(KHOA, ngay); } catch { /* bỏ qua */ }
    ghi("chart_interacted", { mo_dun: "tarot", kind: "la_ngay", rieng: kq.rieng });
  };
  return (
    <section aria-labelledby="la-ngay" className="glass grid gap-4 rounded-2xl p-5 sm:grid-cols-[auto_1fr] sm:items-center" data-testid="la-ngay">
      <LaBai la={kq?.la ?? null} lat={lat && !!kq} w={96} onClick={!lat ? latLa : undefined} nhan={lat ? undefined : c("la_ngay.lat")} className="mx-auto" chu={chuLa} />
      <div>
        <p className="eyebrow flex items-center gap-1.5"><Sparkles className="size-3.5 text-gold" aria-hidden /> {tieuDe}{kq?.rieng ? c("la_ngay.rieng") : c("la_ngay.chung")}</p>
        {!lat || !kq ? (
          <>
            <h2 id="la-ngay" className="mt-1 text-xl">{c("la_ngay.tieu_de")}</h2>
            <p className="mt-1 text-sm text-fg-muted">{c("la_ngay.dan")}</p>
          </>
        ) : (
          <>
            <h2 id="la-ngay" className="mt-1 text-xl">{kq.la.ten}{kq.la.en && kq.la.en !== kq.la.ten && <> <span className="text-base text-fg-faint">({kq.la.en})</span></>}</h2>
            {/* MASTER-1c: từ khoá + hình tả cảnh + lời theo từng mảng — engine đã có, trước chưa vẽ. */}
            {kq.la.tu_khoa?.length > 0 && (
              <p className="mt-1.5 flex flex-wrap gap-1.5" data-testid="la-ngay-tu-khoa">
                {kq.la.tu_khoa.map((k) => <span key={k} className="rounded-full border border-gold/40 px-2 py-0.5 text-xs text-fg-muted">{k}</span>)}
              </p>
            )}
            <p className="mt-1.5 text-sm text-fg">{kq.la.y_xuoi}</p>
            {kq.la.hinh_anh && <p className="mt-1 text-xs text-fg-faint" data-testid="la-ngay-hinh"><b className="font-medium text-fg-muted">{c("la_ngay.hinh")}</b> {kq.la.hinh_anh}</p>}
            <p className="mt-2 text-sm text-fg-muted"><b className="text-fg">{c("la_ngay.viec")}</b> {kq.la.viec}</p>
            <p className="mt-1 text-sm italic text-fg-muted">{kq.la.cau_tu_soi}</p>
            {(kq.la.linh_vuc?.length ?? 0) > 0 && (
              <div className="mt-2" data-testid="la-ngay-linh-vuc">
                <p className="text-xs text-fg-faint">{c("la_ngay.lv_td")}</p>
                <div className="mt-1 flex flex-wrap gap-1.5" role="group" aria-label={c("la_ngay.lv_td")}>
                  {kq.la.linh_vuc!.map((x) => (
                    <button key={x.ma} type="button" aria-pressed={lv === x.ma}
                      onClick={() => { setLv(lv === x.ma ? null : x.ma); ghi("chart_interacted", { mo_dun: "tarot", kind: "la_ngay_linh_vuc", muc: x.ma }); }}
                      className={`min-h-[36px] rounded-full border px-3 text-xs transition motion-reduce:transition-none ${lv === x.ma ? "border-gold bg-gold/15 text-fg" : "border-line/70 text-fg-muted hover:border-gold/60"}`}>
                      {x.ten}
                    </button>
                  ))}
                </div>
                {lv && <p className="mt-1.5 text-sm text-fg" aria-live="polite">{kq.la.linh_vuc!.find((x) => x.ma === lv)?.loi}</p>}
              </div>
            )}
            {!ban && <p className="mt-2 text-xs"><Link href={d(`/tarot/la-bai/${slug(kq.la.ten)}`)} className="text-gold underline-offset-4 hover:underline">{c("la_ngay.doc_ky", { ten: kq.la.ten })}</Link></p>}
          </>
        )}
      </div>
    </section>
  );
}

/** Slug tên lá (cùng luật với engine `trang._slug`: bỏ dấu, chữ thường, gạch nối). */
export function slug(s: string): string {
  return s.replace(/Đ/g, "D").replace(/đ/g, "d").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim().split(/\s+/).join("-");
}

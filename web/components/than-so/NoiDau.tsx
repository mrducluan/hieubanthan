"use client";
// TS-NOIDAU — "Bạn đang vướng ở đâu?": 5 trụ đời × câu hỏi nỗi đau (KB engine `thanso_noi_dau.json`). Mỗi câu kèm những
// con số CỦA BẠN trả lời nó (lớp ĐÃ TÍNH, engine tính — web chỉ hiển thị); bấm "Hỏi câu này" gửi nguyên văn câu
// chuẩn sang khung hỏi đáp bên dưới. Đo lường chỉ mã câu + mã trụ.
import { useEffect, useState } from "react";
import { Bookmark, BookmarkCheck, Briefcase, CalendarClock, Heart, MessageCircleQuestion, Sparkles, User, X, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TieuDeMuc } from "@/components/khung/TieuDe";
import { hoTenList, type HoSo } from "@/lib/hoso";
import { ghi } from "@/lib/do-luong";
import { useKyUc } from "@/lib/ky-uc";
import type { QuyUocDD } from "@/lib/quy-uoc-dd";
import { cn } from "@/lib/utils";
import { LUOI_DEU, lopODeu } from "@/lib/luoi";
import { maNgonNguTrang } from "@/lib/ngon-ngu";
import { fetchNN, useChuThanSo } from "./chu-than-so";

interface SoTraLoi { ma: string; ten: string; gia_tri: number | number[] | null }
interface CauNoiDau { ma: string; noi_dau: string; cau: string; so: SoTraLoi[] }
interface Tru { ma: string; ten: string; mo_ta: string; bieu_tuong: string; cau_hoi: CauNoiDau[] }
interface BanDo { tru: Tru[]; luu_y: string; trang_thai: string }

const BIEU_TUONG: Record<string, LucideIcon> = { Briefcase, Heart, User, CalendarClock, Sparkles };
const boNho = new Map<string, BanDo>();

/** Giá trị chỉ số để hiển thị: danh sách rỗng = "không có", null = cần họ tên đầy đủ. */
export function hienGiaTri(v: SoTraLoi["gia_tri"], chu: { can_ho_ten: string; khong_co: string; noi?: string } = { can_ho_ten: "cần họ tên", khong_co: "không có" }): string {
  if (v === null) return chu.can_ho_ten;
  if (Array.isArray(v)) return v.length ? v.join(chu.noi ?? ", ") : chu.khong_co;
  return String(v);
}

export function NoiDau({ hoSo, onHoi, theoPitago = false, quyUoc = "tong_het" }:
  { hoSo: HoSo; onHoi: (cau: string, maCau?: string) => void; theoPitago?: boolean; quyUoc?: QuyUocDD }) {
  const khoa = JSON.stringify([hoTenList(hoSo), hoSo.ngay, hoSo.thang, hoSo.nam, quyUoc, maNgonNguTrang()]);
  const { c, en } = useChuThanSo();
  const kyUc = useKyUc();
  const [bd, setBd] = useState<BanDo | null>(boNho.get(khoa) ?? null);
  const [chon, setChon] = useState(0);
  useEffect(() => {
    if (boNho.has(khoa)) { setBd(boNho.get(khoa)!); return; }
    let huy = false;
    fetchNN("/api/thanso/noi-dau", {
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ ho_ten: hoTenList(hoSo), ngay: hoSo.ngay, thang: hoSo.thang, nam: hoSo.nam, quy_uoc_duong_doi: quyUoc }),
    }).then((r) => (r.ok ? (r.json() as Promise<BanDo>) : null))
      .then((d) => { if (d) { boNho.set(khoa, d); if (!huy) setBd(d); } })
      .catch(() => { /* bảng gợi ý là phần phụ: lỗi thì ẩn, khung hỏi đáp vẫn dùng được */ });
    return () => { huy = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- khoa đại diện đủ cho hoSo
  }, [khoa]);
  const tru = bd?.tru[chon] ?? bd?.tru[0];
  if (!bd || !tru) return null;
  const cauTheoMa = new Map(bd.tru.flatMap((t) => t.cau_hoi.map((q) => [q.ma, q] as const)));
  const daNho = new Set(kyUc.ds.map((k) => k.ma_cau));

  return (
    <section aria-labelledby="noi-dau" data-testid="noi-dau">
      <TieuDeMuc id="noi-dau" nho={c("nd.nho")} lon={c("nd.lon")} mo_ta={c("nd.mo_ta")} />
      {!en && kyUc.dangNhap && kyUc.ds.length > 0 && (
        <div className="mb-4 rounded-xl border border-gold/30 bg-gold/[0.05] p-3" data-testid="ky-uc">
          <p className="text-xs text-fg-muted">Lần trước bạn băn khoăn</p>
          <ul className="mt-1 space-y-1">
            {kyUc.ds.map((k) => {
              const q = k.ma_cau ? cauTheoMa.get(k.ma_cau) : undefined;
              return q ? (
                <li key={k.id} className="flex items-center gap-2 text-sm">
                  <button type="button" className="text-left hover:text-gold" onClick={() => onHoi(q.cau, q.ma)}>“{q.noi_dau}” — hỏi lại hôm nay</button>
                  <button type="button" aria-label="Xoá ký ức này" className="text-fg-faint hover:text-cinnabar" onClick={() => kyUc.xoa(k.id)}><X className="size-3.5" /></button>
                </li>
              ) : null;
            })}
          </ul>
        </div>
      )}
      <div role="tablist" aria-label={c("nd.aria_tru")} className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-2 [scrollbar-width:none]">
        {bd.tru.map((t, i) => {
          const Icon = BIEU_TUONG[t.bieu_tuong] ?? Sparkles;
          return (
            <button key={t.ma} type="button" role="tab" aria-selected={i === chon} onClick={() => setChon(i)}
              className={cn("flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm transition-colors",
                i === chon ? "border-gold bg-gold/15 text-gold" : "border-line/70 text-fg-muted hover:text-fg")}>
              <Icon className="size-4" aria-hidden /> {t.ten}
            </button>
          );
        })}
      </div>
      <p className="mt-2 text-sm text-fg-muted">{tru.mo_ta}</p>
      {theoPitago && <p className="mt-1 text-xs text-moon" data-testid="noi-dau-theo-pitago">{c("nd.theo_pitago")}</p>}
      <div role="tabpanel" aria-label={tru.ten} className={cn("mt-4", LUOI_DEU)}>
        {tru.cau_hoi.map((q, i) => (
          <article key={q.ma} data-testid={`noi-dau-${q.ma}`} className={cn("flex flex-col rounded-xl border border-line/70 bg-bg/40 p-4", lopODeu(i, tru.cau_hoi.length))}>
            <h3 className="text-base">“{q.noi_dau}”</h3>
            <p className="mt-1 text-sm text-fg-muted">{q.cau}</p>
            <ul className="mt-3 flex flex-wrap gap-1.5" aria-label={c("nd.aria_so")}>
              {q.so.map((s) => (
                <li key={s.ma} className="rounded-full bg-gold/10 px-2 py-0.5 text-xs">
                  {s.ten} <b className="text-gold">{hienGiaTri(s.gia_tri, { can_ho_ten: c("nd.can_ho_ten"), khong_co: c("nd.khong_co"), noi: c("noi_so") })}</b>
                </li>
              ))}
            </ul>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button variant="secondary" size="sm"
                onClick={() => { ghi("pain_point_clicked", { mo_dun: "thanso", tru: tru.ma, ma_cau: q.ma, nguon: "bang" }); onHoi(q.cau, q.ma); }}>
                <MessageCircleQuestion aria-hidden /> {c("nd.hoi")}
              </Button>
              {!en && kyUc.dangNhap && (
                <Button variant="ghost" size="sm" disabled={daNho.has(q.ma)} onClick={() => kyUc.them(tru.ma, q.ma)}
                  aria-label={daNho.has(q.ma) ? "Đã ghi nhớ" : "Ghi nhớ điều này"}>
                  {daNho.has(q.ma) ? <BookmarkCheck aria-hidden /> : <Bookmark aria-hidden />} {daNho.has(q.ma) ? "Đã nhớ" : "Ghi nhớ"}
                </Button>
              )}
            </div>
          </article>
        ))}
      </div>
      <p className="mt-3 text-xs text-fg-faint">{bd.luu_y}</p>
    </section>
  );
}

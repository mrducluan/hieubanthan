"use client";

/**
 * CN-2 — "Đông và Tây cùng nhìn năm mảng đời": gọi /api/chiem-tinh/cau-noi khi mở thẻ Cầu nối (bản đồ sao không phải
 * chờ an sao Tử vi). Chỉ VẼ: mức Tử vi · Bát tự (đã chấm) cạnh mức bản đồ sao (engine đếm dấu hiệu), quan hệ cùng thấy /
 * lệch, các dấu hiệu, và lời điểm sáng · nên để ý · việc nên làm của KB. Không điểm số, không gộp mức.
 */
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { urlTheoNgonNgu } from "@/lib/ngon-ngu";
import { ghi } from "@/lib/do-luong";
import { HaiVe } from "./KhungTransit";

type Muc = "thuan" | "can_bang" | "can_chu_dong";
interface MucHe { he: string; ten: string; nguon?: string; muc: Muc | null; ten_muc: string | null }
interface Truc {
  ma: string; ten: string; cau_hoi: string;
  dong: MucHe[] | null;
  tay: { ten: string; muc: Muc; ten_muc: string; dau_hieu: { chieu: "mo" | "siet"; loi: string }[]; it_dau_hieu: string | null } | null;
  quan_he: string; ghep: string | null; theo_ban_do?: string | null;
  tieu_de: string; diem_sang: string; nen_de_y: string; viec: string;
}
export interface KetQuaCauNoi {
  tieu_de: string; giai_thich: string; thieu: string | null; loi_thieu: string | null;
  nhan_chieu: { mo: string; siet: string }; so_cung: number; truc: Truc[]; chuyen_huong_tuoi?: boolean;
}

const MAU: Record<Muc, string> = {
  thuan: "border-jade/50 bg-jade/10 text-jade",
  can_bang: "border-line bg-bg/60 text-fg-muted",
  can_chu_dong: "border-[rgb(var(--chuy))]/50 bg-[rgb(var(--chuy))]/10 text-[rgb(var(--chuy-chu))]",
};

function Chip({ ten, muc, ten_muc, nguon }: { ten: string; muc: Muc | null; ten_muc: string | null; nguon?: string }) {
  return (
    <span className={cn("inline-flex min-h-8 items-center gap-1.5 rounded-full border px-3 py-1 text-xs", muc ? MAU[muc] : "border-line/60 text-fg-faint")} title={nguon}>
      <b className="font-semibold">{ten}</b>
      <span>{ten_muc ?? "—"}</span>
    </span>
  );
}

export function CauNoiDongTay({ than, en }: { than: Record<string, unknown> | null; en: boolean }) {
  const [kq, setKq] = useState<KetQuaCauNoi | null>(null);
  const [loi, setLoi] = useState(false);
  const [mo, setMo] = useState<string | null>(null);

  useEffect(() => {
    if (!than) return;
    const ac = new AbortController();
    setKq(null); setLoi(false);
    const { kem_cau_noi_dong_tay: _a, ...gui } = than as Record<string, unknown>;
    void _a;
    fetch(urlTheoNgonNgu("/api/chiem-tinh/cau-noi"), {
      method: "POST",
      headers: { "content-type": "application/json", ...(en ? { "x-ngon-ngu": "en" } : {}) },
      body: JSON.stringify(gui),
      signal: ac.signal,
    })
      .then(async (r) => {
        if (!r.ok) throw new Error(String(r.status));
        const b = (await r.json()) as KetQuaCauNoi;
        setKq(b);
        ghi("chart_interacted", { mo_dun: "chiem_tinh", kind: "cau_noi_xem", so_cung: b.so_cung ?? 0, thieu: b.thieu ?? "" });
      })
      .catch((e: unknown) => { if ((e as Error)?.name !== "AbortError") setLoi(true); });
    return () => ac.abort();
  }, [than, en]);

  if (!than) return null;
  if (loi) return <p className="text-sm text-fg-muted">{en ? "Could not load the comparison right now." : "Chưa tải được phần đối chiếu lúc này."}</p>;
  if (!kq) return <p className="text-sm text-fg-muted" aria-live="polite">{en ? "Comparing the Eastern and Western charts…" : "Đang đối chiếu lá số phương Đông với bản đồ sao…"}</p>;
  if (kq.chuyen_huong_tuoi || !kq.truc) return null;

  return (
    <div className="space-y-4" data-testid="ct-cau-noi-v2">
      <div>
        <h3 className="text-lg font-semibold text-fg">{kq.tieu_de}</h3>
        <p className="mt-1 text-sm leading-relaxed text-fg-muted">{kq.giai_thich}</p>
        {kq.loi_thieu && <p className="mt-2 rounded-lg border border-[rgb(var(--chuy))]/40 bg-[rgb(var(--chuy))]/5 p-2.5 text-xs text-fg">{kq.loi_thieu}</p>}
      </div>
      <ul className="space-y-3">
        {kq.truc.map((t) => {
          const cung = t.quan_he.startsWith("cung_");
          const dangMo = mo === t.ma;
          return (
            <li key={t.ma} className="rounded-xl border border-line/70 bg-bg/50 p-4" data-testid="ct-cau-noi-truc">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-fg">{t.ten}</p>
                  <p className="text-xs text-fg-muted">{t.cau_hoi}</p>
                </div>
                {t.quan_he !== "mot_phia" && (
                  <span className={cn("rounded-full px-2.5 py-0.5 text-[11px] font-medium", cung ? "bg-jade/15 text-jade" : "bg-gold/15 text-gold")}>
                    {cung ? (en ? "Both sides agree" : "Hai phía cùng thấy") : (en ? "Different angles" : "Mỗi phía một mặt")}
                  </span>
                )}
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {(t.dong ?? []).map((d) => <Chip key={d.he} ten={d.ten} muc={d.muc} ten_muc={d.ten_muc} nguon={d.nguon} />)}
                {t.tay && <Chip ten={t.tay.ten} muc={t.tay.muc} ten_muc={t.tay.ten_muc} />}
              </div>
              <p className="mt-3 text-sm font-medium text-fg">{t.tieu_de}</p>
              {t.ghep && <p className="mt-0.5 text-xs text-fg-muted">{t.ghep}</p>}
              {t.theo_ban_do && <p className="mt-1 text-xs text-fg">{t.theo_ban_do}</p>}
              <HaiVe sang={t.diem_sang} y={t.nen_de_y} en={en} nho />
              <p className="mt-0.5 text-xs leading-relaxed text-fg-muted"><b className="text-fg">{en ? "What to do: " : "Việc nên làm: "}</b>{t.viec}</p>
              {t.tay && (t.tay.dau_hieu.length > 0 || t.tay.it_dau_hieu) && (
                <div className="mt-2">
                  <button
                    type="button"
                    aria-expanded={dangMo}
                    onClick={() => { setMo(dangMo ? null : t.ma); if (!dangMo) ghi("chart_interacted", { mo_dun: "chiem_tinh", kind: "cau_noi_vi_sao", muc: t.ma }); }}
                    className="inline-flex min-h-9 items-center text-xs text-gold hover:underline"
                  >
                    {dangMo ? (en ? "Hide the chart signs" : "Ẩn dấu hiệu trên bản đồ sao") : (en ? "Why the birth chart says this" : "Vì sao bản đồ sao nói vậy")}
                  </button>
                  {dangMo && (
                    <ul className="mt-1 space-y-1 text-xs text-fg-muted">
                      {t.tay.dau_hieu.map((x) => (
                        <li key={x.loi} className="flex gap-2">
                          <span className={cn("shrink-0 font-semibold", x.chieu === "mo" ? "text-jade" : "text-[rgb(var(--chuy-chu))]")}>{kq.nhan_chieu[x.chieu]}:</span>
                          <span>{x.loi}</span>
                        </li>
                      ))}
                      {t.tay.it_dau_hieu && <li>{t.tay.it_dau_hieu}</li>}
                    </ul>
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

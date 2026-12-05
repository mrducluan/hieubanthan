"use client";
// LECH-TU — bắc từ (la bàn, la kinh) ↔ bắc thật (bản đồ, ảnh vệ tinh). Web chỉ lấy vị trí GẦN ĐÚNG khi người dùng bấm,
// làm tròn 0,1° (~11 km) NGAY TRÊN MÁY rồi gửi engine; engine tính độ lệch từ (mô hình từ trường thế giới) và mọi số,
// mọi lời trong khung này. Vị trí chỉ nằm trong bộ nhớ của khung — không lưu máy, không lưu tài khoản, không gửi đo lường.
import { useEffect, useRef, useState } from "react";
import { Compass, LocateFixed } from "lucide-react";
import { Button } from "@/components/ui/button";
import { postJson } from "@/lib/goi-api";
import { ghi } from "@/lib/do-luong";
import { useChuPT } from "@/components/huyen-hoc/chu-phong-thuy";
import type { MocNam } from "@/components/huyen-hoc/KhungPhai";
import type { KetQuaDoHuong } from "@/lib/la-kinh/phieu-do";

type Diem = [number, number];
const tron = (p: Diem): Diem => [Math.round(p[0] * 10) / 10, Math.round(p[1] * 10) / 10];

export function KhungLechTu({ kq, viTri, sinh, onDoi }: {
  kq: KetQuaDoHuong;
  /** Toạ độ đã có sẵn (tâm nhà của cách bản đồ) — có thì không hỏi vị trí lại. */
  viTri: Diem | null;
  sinh: { birth_date: string; gender: "nam" | "nu"; moc_nam?: MocNam } | null;
  /** Kết quả engine mới (cùng lần đo, kèm khối lệch từ / đổi gốc bắc) → nơi gọi áp dụng như một lần chốt. */
  onDoi: (r: KetQuaDoHuong) => void;
}) {
  const { c: t } = useChuPT();
  const [dang, setDang] = useState(false);
  const [loi, setLoi] = useState<string | null>(null);
  const toa = useRef<Diem | null>(null);
  const conSong = useRef(true);
  useEffect(() => { conSong.current = true; return () => { conSong.current = false; }; }, []);
  /** Toạ độ dùng được ngay: lần lấy vị trí trước của khung, hoặc tâm nhà của cách bản đồ. */
  const toaCo = (): Diem | null => toa.current ?? (viTri ? tron(viTri) : null);

  const lt = kq.lech_tu;

  /** Gọi engine với số độ theo BẮC TỪ của lần đo này + toạ độ đã làm tròn; `bac` chọn gốc của kết quả chính. */
  const goi = async (p: Diem, bac: "tu" | "that") => {
    const doTu = lt ? (lt.bac_dang_dung === "tu" ? kq.do_huong : lt.khac.do_huong) : kq.do_huong;
    setDang(true); setLoi(null);
    try {
      const r = await postJson<KetQuaDoHuong>("/api/phongthuy/do-huong", { do_huong: doTu, toa_do: p, bac, ...(sinh ? { sinh } : {}) });
      if (!conSong.current) return;
      onDoi(r);
      ghi("chart_interacted", { mo_dun: "phongthuy", kind: "lech_tu", bac, doi_son: r.lech_tu?.doi_son ? 1 : 0 });
    } catch (e) {
      if (conSong.current) setLoi(e instanceof Error ? e.message : t("dh.lt_loi_vi_tri"));
    } finally {
      if (conSong.current) setDang(false);
    }
  };

  const layViTri = () => {
    const co = toaCo();
    if (co) { void goi(co, "tu"); return; }
    if (typeof navigator === "undefined" || !navigator.geolocation) { setLoi(t("dh.lt_loi_vi_tri")); return; }
    setDang(true); setLoi(null);
    // Độ lệch từ đổi rất chậm theo vị trí: vị trí thô (wifi / mạng, cache 1 giờ) là đủ, không cần GPS chính xác.
    navigator.geolocation.getCurrentPosition((pos) => {
      if (!conSong.current) return;
      toa.current = tron([pos.coords.latitude, pos.coords.longitude]);
      void goi(toa.current, "tu");
    }, () => { if (conSong.current) { setDang(false); setLoi(t("dh.lt_loi_vi_tri")); } },
    { enableHighAccuracy: false, timeout: 10_000, maximumAge: 3_600_000 });
  };

  if (!lt) {
    return (
      <div className="space-y-1" data-testid="lech-tu">
        <Button size="sm" variant="ghost" onClick={layViTri} disabled={dang} data-testid="lech-tu-nut"
          className="h-auto min-h-9 max-w-full whitespace-normal py-1.5 text-left">
          <LocateFixed aria-hidden className={dang ? "animate-pulse" : undefined} /> {dang ? t("dh.lt_dang") : t("dh.lt_nut")}
        </Button>
        <p className="text-xs text-fg-faint">{t("dh.lt_giai_thich")}</p>
        {loi && <p role="alert" className="text-xs text-moon">{loi}</p>}
      </div>
    );
  }

  const toaDoi = toaCo();
  const canDoi = toaDoi != null && (lt.doi_son || lt.doi_huong || Math.abs(lt.do) >= 2);
  return (
    <div className="rounded-xl border border-line/70 bg-bg/40 px-4 py-3 text-sm" data-testid="lech-tu" data-bac={lt.bac_dang_dung}>
      <p className="eyebrow flex items-center gap-1.5"><Compass className="size-3.5" aria-hidden /> {t("dh.lt_tieu_de")}</p>
      <p className="mt-1 text-xs text-fg-muted" data-testid="lech-tu-so">
        {t("dh.lt_so", { d: String(lt.do), i: String(lt.tu_khuynh) })} · {lt.bac_dang_dung === "tu" ? t("dh.lt_dang_dung_tu") : t("dh.lt_dang_dung_that")}
      </p>
      <p className={lt.doi_son || lt.doi_huong || lt.gan_cuc_tu ? "mt-1.5 text-moon" : "mt-1.5"} data-testid="lech-tu-loi">{lt.loi}</p>
      {canDoi && (
        <Button size="sm" variant="secondary" className="mt-2 h-auto min-h-9 max-w-full whitespace-normal py-1.5 text-left" disabled={dang} data-testid="lech-tu-doi-bac"
          onClick={() => void goi(toaDoi!, lt.bac_dang_dung === "tu" ? "that" : "tu")}>
          {lt.bac_dang_dung === "tu" ? t("dh.lt_dung_that") : t("dh.lt_dung_tu")}
        </Button>
      )}
      {loi && <p role="alert" className="mt-1 text-xs text-moon">{loi}</p>}
    </div>
  );
}

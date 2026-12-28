"use client";
// LAP — "Lá nào cứ quay lại?": đọc các trải bài đã lưu TRÊN MÁY. Máy chỉ xem có lá trùng để mời bấm; người dùng BẤM thì mới gửi
// mã lá + trải bài + chủ đề (+ ngày sinh hồ sơ để biết tuổi; không câu hỏi) để engine đếm và lấy nghĩa. Ngày giờ + câu hỏi của từng lần ghép lại ngay trên máy.
import { useEffect, useMemo, useRef, useState } from "react";
import { Repeat2 } from "lucide-react";
import Link from "@/components/khung/Lien";
import { Button } from "@/components/ui/button";
import { useDuong } from "@/components/khung/NgonNgu";
import { MatTruoc } from "./LaBai";
import { slug } from "./LaNgay";
import { D } from "@/components/khung/cau";
import { useChuTarot } from "./chu-tarot";
import { postJson } from "@/lib/goi-api";
import { localeCua } from "@/lib/dinh-dang";
import { ghi } from "@/lib/do-luong";
import type { HoSo } from "@/lib/hoso";
import { SO_LA, type LaGon } from "@/lib/tarot-chung";
import type { TraiBaiDaLuu } from "@/lib/tarot";
import { lanHopLe, laTrung, thanGui } from "@/lib/tarot-lap-lai";

interface LaLap {
  la: LaGon; so_lan: number; gap: { lan: number; vi_tri: string; nguoc: boolean }[]; nhan_xet: string[];
  loi: string; viec: string; cau_tu_soi: string; hai_chieu?: { xuoi: string[]; nguoc: string[] };
}
interface KetQua {
  so_lan_rut: number; so_la: number; la: LaLap[]; con_lai: string[]; do_hiem: { muc: string; loi: string } | null;
  nhom: { loai: string; ma: string; ten: string; dem: string; loi: string }[]; cach_tinh: string;
}

export function LaQuayLai({ ds, hoSo, xinMo = 0 }: { ds: TraiBaiDaLuu[]; hoSo: HoSo | null | undefined; /** tăng lên = nơi khác trên trang xin mở */ xinMo?: number }) {
  const { c, en, ma, ban, la: chuLa } = useChuTarot();
  const d = useDuong();
  const lan = useMemo(() => lanHopLe(ds, SO_LA), [ds]);
  const trung = useMemo(() => laTrung(lan).length, [lan]);
  const [kq, setKq] = useState<{ khoa: string; d: KetQua } | null>(null);
  const [dang, setDang] = useState(false);
  const [loi, setLoi] = useState<string | null>(null);
  const khoa = `${en ? "en" : "vi"}:${lan.map((q) => q.id).join(",")}`;
  const refKhoa = useRef(khoa);
  refKhoa.current = khoa;
  const xem = async () => {
    setDang(true); setLoi(null);
    try {
      const x = await postJson<KetQua>("/api/tarot/lap-lai", { ...thanGui(lan),
        ...(hoSo?.nam && hoSo.thang && hoSo.ngay && hoSo.am == null ? { ngay_sinh: `${hoSo.nam}-${String(hoSo.thang).padStart(2, "0")}-${String(hoSo.ngay).padStart(2, "0")}` } : hoSo?.nam ? { nam_sinh: hoSo.nam } : {}) });
      if (refKhoa.current === khoa) setKq({ khoa, d: x });
      ghi("chart_interacted", { mo_dun: "tarot", kind: "la_quay_lai", so_lan: x.so_lan_rut, so_la_lap: x.la.length + x.con_lai.length, muc: x.do_hiem?.muc ?? "khong", nhom: x.nhom.length, ...(en ? { ngon_ngu: "en" } : {}) });
    } catch (e) { setLoi(e instanceof Error ? e.message : c("lap.loi")); } finally { setDang(false); }
  };
  const refXem = useRef(xem);
  refXem.current = xem;
  useEffect(() => { if (xinMo > 0) void refXem.current(); }, [xinMo]);

  // Dưới ba lần rút mà chưa có lá trùng thì chưa có gì để nói.
  if (lan.length < 2 || (!trung && lan.length < 3)) return null;
  const x = kq?.khoa === khoa ? kq.d : null;
  const luc = (i: number) => (lan[i] ? new Date(lan[i]!.luc).toLocaleDateString(en ? localeCua(ma) : "vi-VN", en ? { month: "short", day: "numeric" } : { day: "2-digit", month: "2-digit" }) : "");
  return (
    <section aria-labelledby="la-quay-lai" className="glass scroll-mt-28 rounded-2xl p-5" data-testid="la-quay-lai" id="khoi-la-quay-lai">
      <h2 id="la-quay-lai" className="flex items-center gap-2 text-xl"><Repeat2 className="size-5 shrink-0 text-gold" aria-hidden /> {c("lap.tieu_de")}</h2>
      {!x && (
        <>
          <p className="mt-2 text-sm text-fg-muted">{trung ? c(trung === 1 ? "lap.moi_mot" : "lap.moi", { n: String(trung), lan: String(lan.length) }) : c("lap.moi_khong", { lan: String(lan.length) })}</p>
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
            <Button variant="secondary" disabled={dang} onClick={() => void xem()} data-testid="nut-la-quay-lai">{dang ? c("lap.dang") : c("lap.nut")}</Button>
            <span className="text-xs text-fg-faint">{c("lap.rieng_tu")}</span>
          </div>
          {loi && <p role="alert" className="mt-3 text-sm text-fg">{loi}</p>}
        </>
      )}
      {x && (
        <div className="mt-3 space-y-4" aria-live="polite">
          <p className="text-sm leading-relaxed text-fg" data-testid="lap-do-hiem">{x.do_hiem?.loi ?? c("lap.khong_la", { lan: String(x.so_lan_rut) })}</p>
          {x.la.map((l) => (
            <article key={l.la.id} className="rounded-xl border border-line/60 bg-bg/40 p-4" data-testid="la-lap" data-la={l.la.id}>
              <div className="flex gap-4">
                <div className="w-20 shrink-0 sm:w-24"><MatTruoc la={l.la} nguoc={Boolean(l.la.nguoc)} nhanNguoc={chuLa.nhan_nguoc} /></div>
                <div className="min-w-0 flex-1">
                  <h3 className="font-serif text-xl text-fg">{l.la.ten} <span className="font-sans text-sm text-gold">{c("lap.so_lan", { n: String(l.so_lan) })}</span></h3>
                  <p className="mt-1 text-sm leading-relaxed text-fg">{l.nhan_xet.join(" ")}</p>
                  <ul className="mt-2 space-y-1 text-xs text-fg-muted">
                    {l.gap.map((g) => (
                      <li key={g.lan} className="break-words"><b className="font-semibold text-fg">{luc(g.lan)}</b> · {g.vi_tri}{g.nguoc ? ` · ${c("lap.nguoc")}` : ""}{lan[g.lan]?.cau ? ` · ${D("“{0}”", lan[g.lan]!.cau)}` : ""}</li>
                    ))}
                  </ul>
                </div>
              </div>
              {l.hai_chieu && (
                <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
                  <div className="rounded-lg border border-line/60 px-3 py-2"><dt className="text-xs text-fg-faint">{c("lap.khi_xuoi")}</dt><dd className="text-fg">{l.hai_chieu.xuoi.join(D(", "))}</dd></div>
                  <div className="rounded-lg border border-line/60 px-3 py-2"><dt className="text-xs text-fg-faint">{c("lap.khi_nguoc")}</dt><dd className="text-fg">{l.hai_chieu.nguoc.join(D(", "))}</dd></div>
                </dl>
              )}
              <p className="mt-3 text-[0.95rem] leading-relaxed text-fg"><b className="text-gold">{c("lap.gan_nhat")}</b> {l.loi}</p>
              <p className="mt-2 text-sm text-fg"><b className="text-gold">{c("ynl.viec")}</b> {l.viec}</p>
              <p className="mt-2 text-sm italic text-fg-muted">{c("ynl.tu_hoi")} {l.cau_tu_soi}</p>
              {!ban && <p className="mt-2 text-sm"><Link href={d(`/tarot/la-bai/${slug(l.la.ten)}`)} className="inline-flex min-h-6 items-center text-gold underline-offset-4 hover:underline">{c("ynl.day_du", { ten: l.la.ten })}</Link></p>}
            </article>
          ))}
          {x.con_lai.length > 0 && <p className="text-sm text-fg-muted">{c("lap.con_lai")} {x.con_lai.join(D(", "))}{D(".")}</p>}
          {x.nhom.length > 0 ? x.nhom.map((n) => (
            <div key={`${n.loai}-${n.ma}`} className="rounded-xl border border-line/60 bg-bg/40 p-4" data-testid="lap-nhom">
              <h3 className="text-base text-fg">{n.ten}</h3>
              <p className="mt-1 text-sm text-fg-muted">{n.dem}</p>
              <p className="mt-1 text-sm leading-relaxed text-fg">{n.loi}</p>
            </div>
          )) : <p className="text-sm text-fg-muted" data-testid="lap-khong-nhom">{c("lap.khong_nhom")}</p>}
          <p className="text-xs text-fg-faint">{x.cach_tinh}</p>
        </div>
      )}
    </section>
  );
}

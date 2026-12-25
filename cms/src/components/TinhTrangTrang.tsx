"use client";
// CMS-10 — danh sách "Trang website" / "Mẫu cụm": cột "Trên web" (tình trạng thật, không phải trạng thái nháp của Payload) + ô dán câu tìm
// chỗ sửa trên toàn site. Một lượt gọi cho cả danh sách, các ô trong bảng dùng chung.
import { useLocale } from "@payloadcms/ui";
import { useEffect, useState } from "react";
import { laLink } from "../lib/o-chu.ts";
import type { KetQuaMo, NoiSua, TinhTrang } from "../lib/tim-toan-site";
import { KetQuaXa } from "./ThanhSuaTrang";

const nho = new Map<string, { luc: number; hua: Promise<Record<string, TinhTrang>> }>();
function lay(cot: string, locale: string) {
  const k = `${cot}|${locale}`, c = nho.get(k);
  if (c && Date.now() - c.luc < 5_000) return c.hua;
  const hua = fetch(`/api/${cot}/tinh-trang?locale=${locale}`, { credentials: "include" }).then((r) => (r.ok ? r.json() : {})).catch(() => ({})) as Promise<Record<string, TinhTrang>>;
  nho.set(k, { luc: Date.now(), hua });
  return hua;
}

export function OTinhTrang({ rowData, collectionSlug }: { rowData?: { id?: number | string; tren_web?: boolean }; collectionSlug?: string }) {
  const locale = useLocale()?.code ?? "vi";
  const [t, setT] = useState<TinhTrang | null>(null);
  const id = rowData?.id;
  useEffect(() => { let huy = false; if (id != null) void lay(collectionSlug || "noi-dung-trang", locale).then((m) => { if (!huy) setT(m[String(id)] ?? null); }); return () => { huy = true; }; }, [id, collectionSlug, locale]);
  if (rowData?.tren_web === false) return <span className="hbt-chip hbt-chip--go">Đã gỡ khỏi web</span>;
  if (!t) return <span aria-hidden>…</span>;
  return (
    <span className="hbt-tt" data-testid="o-tinh-trang">
      <span className={`hbt-chip hbt-chip--${t.chay ? "chay" : "goc"}`}>{t.chay ? `Đã sửa ${t.chay} ô` : "Chữ gốc"}</span>
      {t.nhap > 0 && <span className="hbt-chip hbt-chip--nhap">{t.nhap} thay đổi chưa lên web</span>}
    </span>
  );
}

export function TimToanSite() {
  const locale = useLocale()?.code ?? "vi";
  const [q, setQ] = useState("");
  const [xa, setXa] = useState<{ cau: string; ds: NoiSua[] | null; loi?: boolean } | null>(null);
  const [lk, setLk] = useState<KetQuaMo | null>(null);
  const [dang, setDang] = useState(false);
  const goiLink = async (tao: boolean) => {
    setDang(true);
    const r = await fetch("/api/noi-dung-trang/mo-link", { method: "POST", credentials: "include", headers: { "content-type": "application/json" }, body: JSON.stringify({ link: q.trim(), tao }) })
      .then((x) => x.json()).catch(() => ({ loi: "Không kết nối được CMS, thử lại." })) as KetQuaMo;
    setDang(false);
    if (r.mo) window.location.assign(r.mo); else setLk(r);
  };
  const tim = async () => {
    const cau = q.trim();
    if (laLink(cau)) { void goiLink(false); return; }
    if (cau.length < 2) return;
    setXa({ cau, ds: null });
    const r = await fetch("/api/noi-dung-trang/tim-cau", { method: "POST", credentials: "include", headers: { "content-type": "application/json" }, body: JSON.stringify({ cau, locale }) })
      .then((x) => (x.ok ? x.json() : null)).catch(() => null) as { ds?: NoiSua[] } | null;
    setXa({ cau, loi: !r, ds: r?.ds ?? [] });
  };
  return (
    <form className="hbt-st" onSubmit={(e) => { e.preventDefault(); void tim(); }} data-testid="tim-toan-site">
      <label htmlFor="hbt-tim-site"><b>Muốn sửa gì trên web?</b> Dán câu bạn thấy, hoặc link của trang. CMS mở đúng chỗ.</label>
      <div className="hbt-st-dau">
        <input id="hbt-tim-site" type="search" className="hbt-st-tim" value={q} onChange={(e) => { setQ(e.target.value); setXa(null); setLk(null); }} placeholder="Dán câu hoặc link trang trên hieuban.com" />
        <button type="submit" className="hbt-nut" disabled={dang}>Tìm chỗ sửa</button>
      </div>
      {xa && <KetQuaXa xa={xa} dong={() => setXa(null)} />}
      {lk?.loi && <p role="alert" data-testid="lk-loi" style={{ margin: 0 }}>{lk.loi}</p>}
      {lk?.mau && (
        <div className="hbt-st-dau" data-testid="lk-mau">
          <span>{lk.duong} dùng chung mẫu <b>{lk.mau.ten}</b>.</span>
          <a className="hbt-nut" href={lk.mau.mo}>Sửa cả cụm</a>
          <button type="button" className="hbt-nut" disabled={dang} onClick={() => void goiLink(true)}>Sửa riêng trang này</button>
        </div>)}
    </form>
  );
}

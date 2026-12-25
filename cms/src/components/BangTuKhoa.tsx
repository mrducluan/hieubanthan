"use client";
// CMS-11 — bảng của Bản đồ từ khoá: lọc, và đổi từ khoá chính ngay tại chỗ (chỉ bài không có bản sửa đang chờ — lưu bài đang chạy mà có
// nháp dở thì nháp đó cũng lên web).
import { useMemo, useState } from "react";
import { khoaTu, type DongTuKhoa } from "../lib/ban-lam-viec.ts";

type BaiTrong = { id: number | string; tieu_de: string; nhap_cho: boolean; goi_y: string | null };

function DoiTuKhoa({ id, goiY, nhapCho }: { id: number | string; goiY: string | null; nhapCho: boolean }) {
  const [v, setV] = useState(goiY ?? "");
  const [tt, setTt] = useState<"" | "dang" | "xong" | string>("");
  if (nhapCho) return <small>Bài có bản sửa đang chờ, mở bài để đổi.</small>;
  if (tt === "xong") return <span className="hbt-chip hbt-chip--chay">Đã đổi thành “{v}”</span>;
  const luu = async () => {
    setTt("dang");
    const r = await fetch(`/api/bai-viet/${id}/tu-khoa`, { method: "POST", credentials: "include", headers: { "content-type": "application/json" }, body: JSON.stringify({ tu_khoa: v.trim() }) }).catch(() => null);
    const d = await r?.json().catch(() => null) as { loi?: string } | null;
    setTt(r?.ok ? "xong" : d?.loi ?? "Chưa lưu được, thử lại.");
  };
  return (
    <span className="hbt-tk-doi">
      <input value={v} onChange={(e) => setV(e.target.value)} maxLength={80} aria-label="Từ khoá chính mới" placeholder="Từ khoá chính mới" />
      <button type="button" className="hbt-nut" disabled={!v.trim() || tt === "dang"} onClick={() => void luu()}>{tt === "dang" ? "Đang lưu…" : "Đổi"}</button>
      {tt && tt !== "dang" && <small role="alert">{tt}</small>}
    </span>
  );
}

export function BangTuKhoa({ ds, trong, web, suaDuoc }: { ds: DongTuKhoa[]; trong: BaiTrong[]; web: string; suaDuoc: boolean }) {
  const [q, setQ] = useState("");
  const [chi, setChi] = useState(true);
  const tranh = ds.filter((d) => d.tranh).length;
  const loc = useMemo(() => {
    const k = khoaTu(q);
    return ds.filter((d) => (k ? d.khoa.includes(k) || d.bai.some((b) => khoaTu(b.tieu_de).includes(k)) : !chi || d.tranh));
  }, [ds, q, chi]);
  return (
    <>
      <div className="hbt-st-dau hbt-tk-loc">
        <input type="search" className="hbt-st-tim" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Tìm từ khoá hoặc tên bài" aria-label="Tìm từ khoá" />
        <label className="hbt-st-che-do"><input type="checkbox" checked={chi} onChange={(e) => setChi(e.target.checked)} /> Chỉ từ khoá đang tranh nhau ({tranh} trong {ds.length})</label>
      </div>
      {loc.length ? loc.map((d) => (
        <section key={d.ngon_ngu + d.khoa} id={d.ngon_ngu === "en" ? `en-${d.khoa}` : d.khoa} className="hbt-tk-dong" data-testid="tk-dong">
          <h2>{d.tu} {d.ngon_ngu === "en" && <span className="hbt-chip">English</span>} {d.tranh && <span className="hbt-chip hbt-chip--nhap">{d.bai.length > 1 ? `${d.bai.length} bài tranh nhau` : "Trùng trang chính"}</span>}</h2>
          {d.chu && <p>Trang chính: <a href={`${web}${d.chu}`} target="_blank" rel="noreferrer">{d.chu}</a></p>}
          <ul>{d.bai.map((b) => (
            <li key={b.id}><a href={`/admin/collections/bai-viet/${b.id}`}>{b.tieu_de}</a>{d.tranh && suaDuoc && <DoiTuKhoa id={b.id} goiY={b.goi_y} nhapCho={b.nhap_cho} />}</li>))}</ul>
        </section>)) : <p>{q ? "Không có từ khoá nào khớp." : "Không có từ khoá nào đang tranh nhau."}</p>}
      {trong.length > 0 && (
        <section id="trong" className="hbt-tk-dong"><h2>{trong.length} bài chưa có từ khoá chính</h2>
          <ul>{trong.map((b) => <li key={b.id}><a href={`/admin/collections/bai-viet/${b.id}`}>{b.tieu_de}</a>{suaDuoc && <DoiTuKhoa id={b.id} goiY={b.goi_y} nhapCho={b.nhap_cho} />}</li>)}</ul></section>)}
    </>
  );
}

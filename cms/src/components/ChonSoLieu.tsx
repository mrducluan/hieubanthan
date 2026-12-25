"use client";
// CMS-13 — ô chọn trong khối "Số liệu Hiểu Bản Thân": tìm theo câu hỏi, mục hợp với bài đứng trước, chọn xong thấy đúng con số sẽ
// hiện trên web. Người viết không gõ số nào.
import { useDocumentForm, useField } from "@payloadcms/ui";
import { useMemo, useState } from "react";
import { chuThan, KHO, locSoLieu, timSoLieu, xepSoLieu } from "../so-lieu/index.ts";

export function ChonSoLieu({ path }: { path: string }) {
  const { value, setValue, showError } = useField<string>({ path });
  const tl = useDocumentForm();
  const [q, setQ] = useState("");
  const [mo, setMo] = useState(false);
  const bai = (tl?.getData?.() ?? {}) as Record<string, unknown>;
  const nn = bai.ngon_ngu === "en" ? "en" : "vi";
  const chon = timSoLieu(value);
  // Chỉ xếp lại khi mở bộ chọn: thứ tự không nhảy trong lúc đang đọc danh sách.
  const xep = useMemo(() => xepSoLieu({ ...bai, than: chuThan(bai.noi_dung) }), [mo]); // eslint-disable-line react-hooks/exhaustive-deps
  const ds = xep.filter((x) => locSoLieu(q, x.m));
  if (chon && !mo) {
    return (
      <div className="hbt-sl" data-testid="so-lieu-da-chon">
        <b>{chon[nn].hoi}</b>
        <p className="hbt-sl-so"><strong>{chon[nn].so}</strong> {chon[nn].nhan}</p>
        <p>{chon[nn].cau}</p>
        <button type="button" className="hbt-nut" onClick={() => setMo(true)}>Chọn số liệu khác</button>
      </div>
    );
  }
  return (
    <div className="hbt-sl">
      <label>
        <span className="field-label">Bài cần con số nào?</span>
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Vd: thiếu hành, Tết, hướng nhà" data-testid="so-lieu-tim"
          onKeyDown={(e) => { if (e.key === "Enter") e.preventDefault(); }} />
      </label>
      {showError && <p role="alert">Chọn một số liệu.</p>}
      <ul className="hbt-sl-ds">
        {ds.map(({ m, diem }) => (
          <li key={m.ma}>
            <button type="button" aria-pressed={m.ma === value} onClick={() => { setValue(m.ma); setMo(false); setQ(""); }}>
              <span>{m[nn].hoi}{diem > 0 && !q ? <em> hợp với bài</em> : null}</span><strong>{m[nn].so}</strong>
            </button>
          </li>
        ))}
      </ul>
      {!ds.length && <p>Kho có {KHO.length} số liệu, chưa có mục nào khớp “{q}”.</p>}
    </div>
  );
}

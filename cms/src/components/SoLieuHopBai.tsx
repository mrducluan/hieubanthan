"use client";
// CMS-13 — cột phải: số liệu engine hợp với bài đang viết. "Chèn vào bài" đặt khối vào cuối mục nói đúng chuyện đó (gỡ lại được);
// "Chép câu" để đưa con số vào lời văn, FAQ hoặc ô Trả lời nhanh. Không tự chèn, không sửa chữ của người viết.
import { useAllFormFields, useForm } from "@payloadcms/ui";
import { useState } from "react";
import { chenSoLieu, choChen, chuThan, goSoLieu, maTrongBai, xepSoLieu, type SoLieu } from "../so-lieu/index.ts";

export function SoLieuHopBai() {
  const [fields, dispatch] = useAllFormFields();
  const { setModified } = useForm();
  const [bao, setBao] = useState<{ ma: string; chu: string } | null>(null);
  const v = (k: string) => fields[k]?.value;
  const nd = v("noi_dung"), nn = v("ngon_ngu") === "en" ? "en" : "vi";
  const co = new Set(maTrongBai(nd));
  const hop = xepSoLieu({ tieu_de: v("tieu_de"), tu_khoa_chinh: v("tu_khoa_chinh"), mang: v("mang"), than: chuThan(nd) }).filter((x) => x.diem >= 3 || co.has(x.m.ma)).slice(0, 4);
  // Trình soạn chỉ dựng lại khi `initialValue` đổi → đặt cả hai; báo form đã sửa để tự lưu chạy.
  const ghi = (value: unknown) => { dispatch({ type: "UPDATE", path: "noi_dung", value, initialValue: value }); setModified(true); };

  function chen(m: SoLieu) {
    const { muc } = choChen(nd, m);
    ghi(chenSoLieu(nd, m, crypto.randomUUID().replace(/-/g, "").slice(0, 24)));
    setBao({ ma: m.ma, chu: muc ? `Đã chèn vào cuối mục “${muc}”.` : "Đã chèn sau đoạn mở đầu." });
  }
  return (
    <details open className="hbt-sl-cot" data-testid="so-lieu-hop-bai">
      <summary>Số liệu cho bài này</summary>
      {hop.length === 0 && <p>Chưa có số liệu nào sát với tiêu đề và từ khoá. Trong bài, gõ “/so” rồi chọn “Số liệu Hiểu Bản Thân” để xem cả kho.</p>}
      {hop.map(({ m }) => (
        <div key={m.ma} className="hbt-sl-muc">
          <p><strong>{m[nn].so}</strong> {m[nn].nhan}</p>
          <div>
            {co.has(m.ma)
              ? <button type="button" onClick={() => { ghi(goSoLieu(nd, m.ma)); setBao(null); }}>Gỡ khỏi bài</button>
              : <button type="button" onClick={() => chen(m)}>Chèn vào bài</button>}
            <button type="button" onClick={() => void navigator.clipboard.writeText(m[nn].cau).then(() => setBao({ ma: m.ma, chu: "Đã chép câu." }))}>Chép câu</button>
          </div>
          {bao?.ma === m.ma && <small role="status">{bao.chu}</small>}
        </div>
      ))}
    </details>
  );
}

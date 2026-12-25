"use client";
// CMS-14 — nút trên bàn làm việc: máy soạn bản nháp cho năm mới rồi mở bài để đọc.
import { useState } from "react";

export function SoanBanNam({ id, den }: { id: number | string; den: number }) {
  const [tt, setTt] = useState<"" | "dang" | string>("");
  const soan = async () => {
    setTt("dang");
    const r = await fetch(`/api/bai-viet/${id}/soan-ban-nam`, { method: "POST", credentials: "include" }).catch(() => null);
    const d = (await r?.json().catch(() => null)) as { loi?: string } | null;
    if (r?.ok) window.location.assign(`/admin/collections/bai-viet/${id}`);
    else setTt(d?.loi ?? "Chưa soạn được, thử lại.");
  };
  return (
    <span className="hbt-soan-nam">
      <button type="button" className="hbt-nut" disabled={tt === "dang"} onClick={() => void soan()}>{tt === "dang" ? "Đang soạn…" : `Soạn bản ${den}`}</button>
      {tt && tt !== "dang" && <small role="alert">{tt}</small>}
    </span>
  );
}

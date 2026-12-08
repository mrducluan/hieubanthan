"use client";
// Giao diện lá số (Đêm / Giấy cổ) dùng chung cho Tử vi và Bát tự — mặc định tự đồng bộ theo Light/Dark của site
// (Light → Giấy cổ, Dark → Đêm), trừ khi người dùng đã tự ghim một kiểu trên máy.
import { useEffect, useState } from "react";
import { ghi } from "@/lib/do-luong";
import { docChuDeThuc } from "@/components/khung/ChuDe";

export type GiaoDien = "dem" | "giay";
const KHOA = "hbt.laso.giaodien";

export function useGiaoDien(moDun: string): [GiaoDien, (g: GiaoDien) => void] {
  const [gd, setGd] = useState<GiaoDien>("dem");
  useEffect(() => {
    const tuChuDe = (): GiaoDien => (docChuDeThuc() === "light" ? "giay" : "dem");
    try {
      const g = localStorage.getItem(KHOA);
      if (g === "dem" || g === "giay") setGd(g);
      else setGd(tuChuDe());
    } catch {
      setGd(tuChuDe());
    }
    const dongBo = () => {
      try {
        const g = localStorage.getItem(KHOA);
        if (g !== "dem" && g !== "giay") setGd(tuChuDe());
      } catch {
        setGd(tuChuDe());
      }
    };
    window.addEventListener("hbt:theme-change", dongBo);
    return () => window.removeEventListener("hbt:theme-change", dongBo);
  }, []);
  const doi = (g: GiaoDien) => {
    setGd(g);
    try { localStorage.setItem(KHOA, g); } catch { /* bỏ qua */ }
    ghi("chart_interacted", { mo_dun: moDun, kind: `giao_dien_${g}` });
  };
  return [gd, doi];
}

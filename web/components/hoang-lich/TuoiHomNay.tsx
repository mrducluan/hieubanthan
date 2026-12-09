"use client";
// HL-1 — một dòng "hôm nay với tuổi bạn" ở trang chủ: có hồ sơ trên máy → hỏi engine (ngày sinh chỉ để tính, không
// lưu); chưa có hồ sơ → gợi nhập hồ sơ ở khung phía trên.
import { useEffect, useState } from "react";
import { useNgonNgu } from "@/components/khung/NgonNgu";
import { useHoSo } from "@/lib/hoso";
import type { NgayTot } from "@/lib/hoang-lich";

export function TuoiHomNay({ iso }: { iso: string }) {
  const { ngonNgu, ma: maNn } = useNgonNgu();
  const en = ngonNgu === "en";
  const hoSo = useHoSo();
  const [t, setT] = useState<NgayTot["tuoi"]>(null);
  useEffect(() => {
    if (!hoSo) return;
    let huy = false;
    fetch("/api/lich/ngay-tot", {
      method: "POST",
      headers: { "content-type": "application/json", ...(en ? { "x-ngon-ngu": maNn } : {}) },
      body: JSON.stringify({ ngay: iso, nam_sinh: hoSo.nam, thang_sinh: hoSo.thang, ngay_sinh: hoSo.ngay }),
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((j: NgayTot | null) => { if (!huy && j) setT(j.tuoi); })
      .catch(() => { /* bỏ qua */ });
    return () => { huy = true; };
  }, [hoSo, iso, en, maNn]);
  if (hoSo === null) {
    return (
      <p className="text-moon" data-testid="tuoi-goi-y">
        {en ? "Does today clash with your birth year? Enter your birth date above to check." : "Hôm nay có xung tuổi bạn không? Nhập ngày sinh ở khung phía trên để xem."}
      </p>
    );
  }
  if (!t) return null;
  const ma = t.quan_he.ma ?? "";
  const mau = ma === "tam_hop" || ma === "luc_hop" ? "text-[rgb(var(--tot-chu))]" : ma === "xung" || ma === "hai" ? "text-[rgb(var(--chuy-chu))]" : ma === "trung" ? "text-gold" : "text-fg";
  return (
    <p data-testid="tuoi-hom-nay">
      <span className="text-fg-muted">{en ? `Your birth year (${t.can_chi}):` : `Tuổi bạn (${t.can_chi}):`}</span>{" "}
      <b className={mau}>{t.quan_he.ten}</b> — {t.quan_he.nghia}.
    </p>
  );
}

"use client";
// EN-ALL GĐ 8 — đọc chữ công cụ Nhân tướng học (lib/chu/nhan-tuong.ts) theo ngôn ngữ trang. Bản Việt = đúng chữ cũ.
import { useMemo } from "react";
import { useNgonNgu } from "@/components/khung/NgonNgu";
import { D } from "@/components/khung/cau";
import type { ChuBanDoMat } from "./BanDoMat";
import { tachNhan, taoChu } from "@/lib/chu-trang";
import { CHU_NHAN_TUONG_UI } from "@/lib/chu/nhan-tuong";

export function useChuNhanTuong() {
  const { ngonNgu, ma, ban } = useNgonNgu();
  return useMemo(() => ({ t: taoChu(CHU_NHAN_TUONG_UI, ban?.phu.nt, ngonNgu), en: ngonNgu === "en", ma, /** Bản dùng lớp chữ phủ (Hán / Hàn). */ ban: Boolean(ban) }), [ngonNgu, ma, ban]);
}

/** Chữ cố định của bản đồ mặt ở bản dùng lớp chữ phủ; bản Việt / Anh: undefined (BanDoMat dùng chữ của nó). */
export function useChuBanDoMat(): ChuBanDoMat | undefined {
  const { ban } = useNgonNgu();
  if (!ban) return undefined;
  return { muc: { thuan: D("favorable"), can_bang: D("balanced"), can_chu_dong: D("needs care"), trung_tinh: D("neutral") },
    aria: D("Face-reading map — a simplified face, nobody's face"), toan_mat: D("The face as a whole"), chu_thich: D("Color key") };
}

/** Chữ bản Anh có đoạn `*…*` → <b className="text-fg">…</b> (chỉ dùng ở nhánh bản Anh; bản Việt giữ JSX cũ). */
export function Dam({ s, lop = "text-fg" }: { s: string; lop?: string }) {
  return <>{tachNhan(s).map((p, i) => (p.nhan ? <b key={i} className={lop}>{p.chu}</b> : <span key={i}>{p.chu}</span>))}</>;
}

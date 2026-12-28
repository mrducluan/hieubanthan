"use client";
// EN-ALL mục 3.1 — ngữ cảnh ngôn ngữ ở trình duyệt. Root layout bọc cả trang bằng <NgonNguProvider> với giá trị máy chủ đã
// đọc (`ngonNguMayChu`); component client đọc `useNgonNgu()` thay vì tự suy từ URL (URL Anh có thể là rewrite của trang Việt).
import { createContext, useContext, useMemo, type ReactNode } from "react";
import { useDuongKhung } from "./DuongKhung";
import { datPhu } from "@/lib/phu-hien";
import { duongTheo, duongViDeSo, type NgonNgu } from "@/lib/duong-en";
import type { BanPhu } from "@/lib/ban/kieu";

/** `ban`: bản dùng kho lời riêng (/zh-hant, /zh-hans, /ko — UI-5): `ngonNgu` = "en" (nhánh "không phải bản Việt"), `ma` = mã thật, chữ lấy ở lớp phủ. */
interface GiaTri { ngonNgu: NgonNgu; ma: string; ban?: BanPhu }
export const NguCanh = createContext<GiaTri>({ ngonNgu: "vi", ma: "vi" });

export function NgonNguProvider({ ngonNgu, ma, ban, children }: GiaTri & { children: ReactNode }) {
  const v = useMemo(() => ({ ngonNgu, ma, ban }), [ngonNgu, ma, ban]);
  datPhu(ma, ban?.phu);
  return <NguCanh.Provider value={v}>{children}</NguCanh.Provider>;
}

/** Ngôn ngữ giao diện của trang đang mở ("vi" | "en") + mã gửi engine ("en-us"…). */
export const useNgonNgu = (): GiaTri => useContext(NguCanh);

/** Hàm dựng link nội bộ theo ngôn ngữ trang: `const d = useDuong(); <Lien href={d("/bat-tu")}>`. */
export function useDuong(): (duongVi: string, duoi?: string) => string {
  const { ngonNgu, ban } = useContext(NguCanh);
  return (duongVi, duoi) => ban ? ban.duong[duongVi] ?? ban.goc : duongTheo(ngonNgu, duongVi, duoi);
}

/** Bản đang mở có trang này không? Ba bản Hán / Hàn mới có một phần trang — link tới trang chưa có thì không vẽ (thay vì nhảy về trang chủ). */
export function useCoTrang(): (duongVi: string) => boolean {
  const { ban } = useContext(NguCanh);
  return (duongVi) => !ban || ban.duong[duongVi.split(/[?#]/)[0]!] !== undefined;
}

/** Đường dẫn Việt tương đương của trang đang mở — để so khớp menu / thanh mảng (bản Anh: URL "/en/…" hoặc trang Việt được
 *  rewrite đều về đường dẫn Việt). Bản Việt: đúng đường dẫn đang mở. */
export function useDuongVi(): string {
  return duongViDeSo(useDuongKhung());
}

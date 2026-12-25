"use client";
// Đường dẫn cho KHUNG trang (thanh đầu trang, thanh mảng, tab dưới, chân trang) — các khối này nằm trong <Suspense> ở layout nên
// hydrate SAU phần thân trang. Người đọc bấm một link trong khoảng đó thì `usePathname()` đã là trang MỚI, còn HTML của khối vẫn
// là của trang máy chủ vẽ → "Hydration failed" (nút EN: máy chủ "/en/blog" có chấm, trình duyệt "/en" không chấm).
// Provider nằm NGOÀI mọi Suspense nên hydrate cùng thân trang, lúc chưa chuyển trang được: nhớ lại đúng đường dẫn máy chủ đã vẽ.
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";

const DuongMayChu = createContext<string | null>(null);

export function DuongKhungProvider({ children }: { children: ReactNode }) {
  const [dau] = useState(usePathname() ?? "/");
  return <DuongMayChu.Provider value={dau}>{children}</DuongMayChu.Provider>;
}

/** Thay `usePathname()` khi khối trong khung DÙNG đường dẫn để vẽ: lượt vẽ đầu = đường dẫn máy chủ đã vẽ, sau đó (effect) theo
 *  trang đang mở. */
export function useDuongKhung(): string {
  const nay = usePathname() ?? "/";
  const mayChu = useContext(DuongMayChu);
  const [xong, setXong] = useState(false);
  useEffect(() => setXong(true), []);
  return xong ? nay : mayChu ?? nay;
}

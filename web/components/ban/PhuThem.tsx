"use client";
// UI-6 — thêm lớp chữ phủ cho MỘT khối của trang (chữ lịch chỉ đi cùng trang lịch, không nằm trong khung mọi trang).
import { useMemo, type ReactNode } from "react";
import { NgonNguProvider, useNgonNgu } from "@/components/khung/NgonNgu";

export function PhuThem({ phu, children }: { phu: Record<string, Record<string, string>>; children: ReactNode }) {
  const { ngonNgu, ma, ban } = useNgonNgu();
  const them = useMemo(() => ban && { ...ban, phu: { ...ban.phu, ...phu } }, [ban, phu]);
  return <NgonNguProvider ngonNgu={ngonNgu} ma={ma} ban={them}>{children}</NgonNguProvider>;
}

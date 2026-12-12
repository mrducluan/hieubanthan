"use client";
// Ô tra giữa bài, tải trễ: máy chủ đã chèn mốc giữ chỗ trong thân bài; JS của ô chỉ tải khi người đọc cuộn gần mốc.
import { useCallback, useEffect, useState, type ComponentType } from "react";
import { useGan } from "@/components/blog/TaiKhiGan";
import { THAN_BAI_ID } from "@/components/blog/KhungBaiDoc";
import type { LoaiOTra } from "@/lib/o-tra-blog";

type P = { loai: LoaiOTra; namXem: number };

export function OTraBlogTre(p: P) {
  const moc = useCallback(() => document.querySelector(`#${THAN_BAI_ID} [data-o-tra]`), []);
  const gan = useGan(moc);
  const [C, setC] = useState<ComponentType<P> | null>(null);
  useEffect(() => {
    if (!gan || C) return;
    import("@/components/blog/OTraBlog").then((m) => setC(() => m.OTraBlog)).catch(() => {});
  }, [gan, C]);
  return C ? <C {...p} /> : null;
}

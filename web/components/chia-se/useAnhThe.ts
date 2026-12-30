// CS-BAN — vẽ thẻ tại máy rồi giữ tệp ảnh: dùng chung cho thẻ kết quả (NutTheMay) và thẻ của trang (HopTrangBan).
import { useCallback, useEffect, useRef, useState } from "react";
import { tepTuCanvas, veTheMay, type TheMay } from "@/lib/the-may";

export function useAnhThe(tenTep: string) {
  const [anh, setAnh] = useState<{ url: string; tep: File } | null>(null);
  const [dang, setDang] = useState(false);
  const [hong, setHong] = useState(false);
  const luot = useRef(0), urlCu = useRef<string | null>(null);
  const ve = useCallback(async (the: TheMay) => {
    const so = ++luot.current;
    setDang(true); setHong(false);
    try {
      await document.fonts?.ready;
      const canvas = document.createElement("canvas");
      await veTheMay(canvas, the, getComputedStyle(document.body).fontFamily || "sans-serif");
      const tep = await tepTuCanvas(canvas, tenTep);
      if (so !== luot.current) return;
      if (!tep) throw new Error("png");
      if (urlCu.current) URL.revokeObjectURL(urlCu.current);
      urlCu.current = URL.createObjectURL(tep);
      setAnh({ url: urlCu.current, tep });
    } catch {
      if (so === luot.current) { setAnh(null); setHong(true); }
    } finally {
      if (so === luot.current) setDang(false);
    }
  }, [tenTep]);
  useEffect(() => () => { luot.current++; if (urlCu.current) URL.revokeObjectURL(urlCu.current); }, []);
  return { anh, dang, hong, ve };
}

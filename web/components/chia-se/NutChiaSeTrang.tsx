"use client";
// HCS-1 — nút chia sẻ cho TRANG công khai (kiến thức, blog, ngày tốt, lịch âm, năm, tuổi…).
import { useState } from "react";
import { D } from "@/components/khung/cau";
import { usePathname } from "next/navigation";
import dynamic from "next/dynamic";
import { NutRuBan } from "@/components/chia-se/NutRuBan";
import { useNgonNgu } from "@/components/khung/NgonNgu";
import { CTA_CHIA_SE_EN, loiNhanTrangEn } from "@/lib/chu/the-chia-se";
import { CTA_CHIA_SE, loiNhanTrang } from "@/lib/loi-nhan-chia-se";
import { ghi, maNgauNhien } from "@/lib/do-luong";

// Ý 2 (BLOG-EN): hộp gửi (QR, ảnh, kênh — phần nặng nhất của nút) chỉ tải khi người đọc bấm lần đầu.
const HopGui = dynamic(() => import("@/components/chia-se/HopChiaSe").then((m) => m.HopGui), { ssr: false });

function anhCuaTrang(en: boolean): string | null {
  const m = document.querySelector<HTMLMetaElement>('meta[property="og:image"]')?.content;
  if (!m) return null;
  try {
    const u = new URL(m, window.location.origin);
    if (!u.pathname.startsWith("/og") && u.origin !== window.location.origin) return null;
    if (en && u.pathname.startsWith("/og") && !u.searchParams.has("lang")) u.searchParams.set("lang", "en");
    return `${u.pathname}${u.search}`;
  } catch { return null; }
}

export function NutChiaSeTrang({ tieuDe, traLoi, className = "" }: { tieuDe?: string | null; traLoi?: string | null; className?: string }) {
  const { ngonNgu } = useNgonNgu();
  const en = ngonNgu === "en";
  const duong = usePathname() ?? "/";
  const [mo, setMo] = useState(false);
  const [gui, setGui] = useState<{ url: string; tu: string; anh: string | null; tieuDe: string } | null>(null);

  function chiaSe() {
    setMo(true);
    if (gui) return;
    const tu = `tr.${maNgauNhien(10)}`;
    const u = new URL(duong, window.location.origin);
    u.searchParams.set("tu", tu);
    const td = (tieuDe ?? document.querySelector("h1")?.textContent ?? document.title).trim();
    ghi("share_created", { kind: "trang", ma_moi: tu });
    setGui({ url: u.toString(), tu, anh: anhCuaTrang(en), tieuDe: td });
  }

  return (
    <div className={className} data-nosnippet>
      <NutRuBan nhan={en ? CTA_CHIA_SE_EN.trang.nhan : CTA_CHIA_SE.trang.nhan} nho onClick={chiaSe} testId="chia-se-trang" />
      {gui && <HopGui mo={mo} onMoChange={setMo} tieuDeHop={en ? D("Share this page") : "Gửi trang này"}
        gui={gui && {
          kind: "trang", url: gui.url, tu: gui.tu, tieuDe: gui.tieuDe, anh: gui.anh, tenTep: en ? "hieuban.png" : "hieu-ban-than.png",
          loiNhan: en ? loiNhanTrangEn(gui.tieuDe, traLoi) : loiNhanTrang(duong, gui.tieuDe, traLoi),
        }} />}
    </div>
  );
}

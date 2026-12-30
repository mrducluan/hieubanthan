"use client";
// CS-BAN2 — hộp gửi của NutTrangBan: thẻ của trang vẽ tại máy (tiêu đề + câu trả lời ngắn + mã QR) và ba lời nhắn: câu trả lời của trang,
// nỗi băn khoăn theo môn, gửi người cần. Chỉ dùng chữ công khai của trang — không đọc hồ sơ, không gọi máy chủ.
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { PhuThem } from "@/components/ban/PhuThem";
import { HopGui } from "@/components/chia-se/HopChiaSe";
import { useAnhThe } from "@/components/chia-se/useAnhThe";
import { D } from "@/components/khung/cau";
import { useNgonNgu } from "@/components/khung/NgonNgu";
import { taoChu } from "@/lib/chu-trang";
import { CHU_HOP_CHIA_SE } from "@/lib/chu/hop-chia-se";
import { ghi, maNgauNhien } from "@/lib/do-luong";
import type { LoiNhan } from "@/lib/loi-nhan-chia-se";

type Phu = Record<string, Record<string, string>>;
const TAI: Record<string, () => Promise<{ default: Phu }>> = {
  ko: () => import("@/lib/ban/phu/cs-ko.json"), "zh-hant": () => import("@/lib/ban/phu/cs-zh-hant.json"), "zh-hans": () => import("@/lib/ban/phu/cs-zh-hans.json"),
};
interface Props { mo: boolean; onMoChange: (mo: boolean) => void; nhan: string; mon: string; tieuDe: string; traLoi: string; duong?: string }

/** Lời mở theo môn (khoá = đường dẫn bản Việt; `ban.duong` đổi ra đường dẫn của bản đang mở). */
const loiMon = (): Record<string, string> => ({
  "/tu-vi": D("What does your Zi Wei chart say about this year? Set yours up for free:"),
  "/bat-tu": D("Which element are you strong in, and which are you short on? See your Four Pillars for free:"),
  "/xem-ngay-tot": D("Moving, getting married, opening a shop? Check the day first:"),
  "/ky-mon": D("Heading out to meet someone or sign something? See which hour and direction look good today:"),
  "/tarot": D("Going back and forth on something? Draw a few cards:"),
  "/kinh-dich": D("Stuck on a decision? Cast a hexagram and look at it calmly:"),
  "/phong-thuy": D("Moving soon, or rearranging a room? See which directions suit you:"),
  "/nhan-tuong": D("Stand in front of a mirror and see how many of these you spot:"),
  "/chi-tay": D("Open your hand and compare — which lines do you have?"),
  "/than-so": D("What is your Life Path number? All it takes is a birth date:"),
  "/chiem-tinh": D("Your Sun sign is only the start. See your whole birth chart:"),
  "/thoi-gian-toi": D("Planning the year ahead? See which months to push and which to go slower:"),
});

function catCau(s: string, toi = 110): string {
  const t = s.replace(/\s+/g, " ").trim();
  if ([...t].length <= toi) return t;
  const cat = [...t].slice(0, toi).join(""), dau = Math.max(...[". ", "。", "！", "？", "! ", "? "].map((k) => cat.lastIndexOf(k)));
  return dau > 24 ? cat.slice(0, dau + 1) : `${cat.trimEnd()}…`;
}

function Trong({ mo, onMoChange, nhan, mon, tieuDe, traLoi, duong }: Props) {
  const { ngonNgu, ban } = useNgonNgu();
  const c = taoChu(CHU_HOP_CHIA_SE, ban?.phu.cs, ngonNgu);
  const trang = usePathname() ?? "/";
  const { anh, hong, ve } = useAnhThe("hieuban.png");
  const [link, setLink] = useState<{ url: string; tu: string } | null>(null);
  useEffect(() => {
    const tu = `tr.${maNgauNhien(10)}`, u = new URL(duong ?? trang, window.location.origin);
    u.searchParams.set("tu", tu);
    setLink({ url: u.toString(), tu });
    void ve({ nhan: mon, tieuDe, hinh: { kieu: "loi", chu: catCau(traLoi, 170) }, moi: D("Scan to read it all — free"), url: u.toString() });
  }, [duong, trang, mon, tieuDe, traLoi, ve]);
  const hook = Object.entries(loiMon()).find(([vi]) => { const d = ban?.duong[vi]; return d && (trang === d || trang.startsWith(`${d}/`)); })?.[1];
  const loiNhan: LoiNhan[] = [
    // Câu trả lời đã mở bằng chính tiêu đề (trang ngày: "2027년 2월 8일…") thì không nhắc lại.
    { ma: "trang.tra_loi", chu: traLoi.replace(/\s/g, "").startsWith(tieuDe.replace(/\s/g, "").slice(0, 8)) ? catCau(traLoi) : `${tieuDe}${/[?？.!。！]$/.test(tieuDe) ? " " : " — "}${catCau(traLoi)}` },
    ...(hook ? [{ ma: "trang.hook", chu: hook }] : []),
    { ma: "trang.gui", chu: D("This made me think of you — {0}", tieuDe) },
  ];
  return (
    <HopGui mo={mo} onMoChange={onMoChange} tieuDeHop={nhan} dang
      gui={link && (anh || hong) ? {
        kind: "trang", url: link.url, tu: link.tu, tieuDe, loiNhan, anh: anh?.url ?? null, tepAnh: anh?.tep ?? null, tenTep: "hieuban.png",
        xemTruocDoc: true, chuThichAnh: c("cs.anh_may_cap"), onGuiDau: () => ghi("share_created", { kind: "trang", ma_moi: link.tu }),
      } : null} />
  );
}

export function HopTrangBan(p: Props) {
  const { ma } = useNgonNgu();
  const [phu, setPhu] = useState<Phu | null>(null);
  useEffect(() => { let huy = false; TAI[ma]?.().then((x) => { if (!huy) setPhu(x.default); }).catch(() => { if (!huy) p.onMoChange(false); }); return () => { huy = true; }; /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [ma]);
  return phu ? <PhuThem phu={phu}><Trong {...p} /></PhuThem> : null;
}

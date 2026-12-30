"use client";
// CS-BAN — nút chia sẻ kết quả bằng THẺ VẼ TẠI MÁY (lib/the-may.ts) cho ba bản Hàn / Hoa: một chạm là có ảnh dọc (hợp Story,
// khung chat) + lời nhắn soạn sẵn + kênh quen của nơi ấy (BangGui). Không gọi máy chủ, không ký mã: link trỏ về chính trang
// công cụ kèm `?tu=tm.<mã ngẫu nhiên>` để đo người được rủ. Tên trên thẻ do người dùng tự gõ, chỉ nằm trong ảnh.
import { useState } from "react";
import { usePathname } from "next/navigation";
import { Loader2, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { BangGui } from "@/components/chia-se/HopChiaSe";
import { NutRuBan } from "@/components/chia-se/NutRuBan";
import { useNgonNgu } from "@/components/khung/NgonNgu";
import { taoChu } from "@/lib/chu-trang";
import { CHU_HOP_CHIA_SE } from "@/lib/chu/hop-chia-se";
import { ghi, maNgauNhien } from "@/lib/do-luong";
import type { LoiNhan } from "@/lib/loi-nhan-chia-se";
import type { TheMay } from "@/lib/the-may";
import { useAnhThe } from "@/components/chia-se/useAnhThe";

export function NutTheMay({ mon, nhanNut, phuNut, tieuDe, the, loiNhan, tenTep = "hieuban.png", nho, className = "" }: {
  /** Mã môn cho đo lường (tarot, kinh_dich, chiem_tinh, than_so, bat_tu, tu_vi). */ mon: string;
  nhanNut: string; phuNut?: string; /** Tiêu đề khung + tiêu đề hộp chia sẻ của máy. */ tieuDe: string;
  /** Dựng nội dung thẻ lúc người dùng bấm (không tính gì — chỉ xếp dữ kiện trang đang hiện). */ the: (url: string, ten: string) => TheMay;
  loiNhan: LoiNhan[]; tenTep?: string; nho?: boolean; className?: string;
}) {
  const { ngonNgu, ban } = useNgonNgu();
  const c = taoChu(CHU_HOP_CHIA_SE, ban?.phu.cs, ngonNgu);
  const duong = usePathname() ?? "/";
  const [mo, setMo] = useState(false);
  const [ten, setTen] = useState("");
  const [link, setLink] = useState<{ url: string; tu: string } | null>(null);
  const { anh, dang, hong, ve: veAnh } = useAnhThe(tenTep);
  const ve = (l: { url: string }, tenThe: string) => veAnh(the(l.url, tenThe.trim()));

  function moKhung() {
    const tu = `tm.${maNgauNhien(10)}`;
    const u = new URL(duong, window.location.origin);
    u.searchParams.set("tu", tu);
    const l = { url: u.toString(), tu };
    setLink(l); setMo(true);
    void ve(l, ten);
  }

  if (!mo || !link) return <NutRuBan nhan={nhanNut} phu={phuNut} nho={nho} onClick={moKhung} testId={`mo-the-may-${mon}`} className={className} />;

  return (
    <section className={`w-full space-y-4 rounded-2xl border border-gold/30 bg-gold/[0.04] p-4 ${className}`} aria-label={tieuDe} data-testid={`the-may-${mon}`} data-nosnippet>
      <h3 className="font-sans text-[1.02rem] font-semibold text-fg">{tieuDe}</h3>
      <div className="flex flex-wrap items-end gap-2">
        <div className="min-w-0 flex-1 space-y-1.5 sm:max-w-xs">
          <Label htmlFor={`the-may-ten-${mon}`}>{c("cs.ten_tren_the")}</Label>
          <Input id={`the-may-ten-${mon}`} value={ten} maxLength={24} placeholder={c("cs.ten_ph")} onChange={(e) => setTen(e.target.value)} autoComplete="off" />
        </div>
        <Button variant="secondary" onClick={() => void ve(link, ten)} disabled={dang} data-testid={`ve-lai-the-may-${mon}`}>
          {dang ? <Loader2 className="animate-spin" aria-hidden /> : <RefreshCw aria-hidden />} {c("cs.ve_lai")}
        </Button>
      </div>
      {dang && !anh && <p role="status" className="flex items-center gap-2 text-sm text-fg-muted"><Loader2 className="size-4 animate-spin" aria-hidden /> {c("cs.dang_ve")}</p>}
      {hong && <p role="alert" className="text-sm text-fg-muted">{c("cs.loi_ve")}</p>}
      {(anh || hong) && (
        <BangGui kind={`may_${mon}`} url={link.url} tu={link.tu} tieuDe={tieuDe} loiNhan={loiNhan}
          anh={anh?.url ?? null} tepAnh={anh?.tep ?? null} tenTep={tenTep} xemTruocDoc chuThichAnh={c("cs.anh_may_cap")}
          testIdLink={`link-the-may-${mon}`} testIdAnh={`tai-the-may-${mon}`}
          onGuiDau={() => ghi("share_created", { kind: `may_${mon}`, ma_moi: link.tu })} />
      )}
    </section>
  );
}

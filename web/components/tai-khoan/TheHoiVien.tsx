"use client";
// SAO-HV (0028) — thẻ hội viên ở /tai-khoan: còn N ngày, Sao tháng này (tự nhận khi mở trang — hàm SQL idempotent theo
// tháng), câu hỏi chuyên gia còn; nhắc gia hạn trung tính khi còn ≤ 30 ngày. Không là hội viên + công tắc bật → một dòng
// mời sang /hoi-vien (chỉ bản Việt — EN-ALL §6.1). Chưa chạy 0028 / công tắc tắt và không là hội viên → ẩn hẳn.
import { useEffect, useState } from "react";
import Link from "@/components/khung/Lien";
import { ArrowUpCircle, BadgeCheck, CalendarClock, MessageCircleQuestion, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useNgonNgu } from "@/components/khung/NgonNgu";
import { taoChu } from "@/lib/chu-trang";
import { CHU_TAI_KHOAN, ngayUs, TEN_HANG_EN } from "@/lib/chu/tai-khoan";
import { supabase } from "@/lib/supabase/trinh-duyet";
import { ghi } from "@/lib/do-luong";
import { docHoiVien, giaTu, goiCua, loiGiaHan, loiNangHang, ngayVn, TEN_HANG, vnd, type HoiVien } from "@/lib/thanh-toan/hoi-vien";

export function TheHoiVien({ onSaoThayDoi }: { onSaoThayDoi?: () => void }) {
  const { ngonNgu } = useNgonNgu();
  const en = ngonNgu === "en";
  const c = taoChu(CHU_TAI_KHOAN, null, ngonNgu);
  const [hv, setHv] = useState<HoiVien | null | undefined>(undefined);
  const [saoMoi, setSaoMoi] = useState(0);

  useEffect(() => {
    let huy = false;
    void (async () => {
      const sb = await supabase();
      if (!sb) { setHv(null); return; }
      const { data, error } = await sb.rpc("hoi_vien_cua_toi");
      if (huy) return;
      const d = error ? null : docHoiVien(data);
      setHv(d);
      // Hội viên: cấp Sao tháng (một lần / tháng, SQL khoá theo tháng → gọi lặp không cộng hai lần).
      if (d?.dang_la && !d.sao_thang_da_cap) {
        const { data: so } = await sb.rpc("hoi_vien_cap_sao_thang");
        if (huy) return;
        if (typeof so === "number" && so > 0) {
          setSaoMoi(so); setHv({ ...d, sao_thang_da_cap: true });
          ghi("credit_earned", { kind: "hoi_vien_thang", so_sao: so });
          onSaoThayDoi?.();
        }
      }
    })();
    return () => { huy = true; };
  }, [onSaoThayDoi]);

  if (hv === undefined) return null;
  if (!hv || (!hv.dang_la && !hv.bat)) return null;
  if (!hv.dang_la) {
    // EN-ALL §6.1: không bán Hội viên VND trên bản Anh.
    if (en) {
      return (
        <Card className="text-sm text-fg-muted" data-testid="hoi-vien-moi">
          {c("hv.thanh_toan_vi")}{" "}
          <a href="/hoi-vien" hrefLang="vi" className="text-gold underline">{c("vs.mo_ban_vi")}</a>.
        </Card>
      );
    }
    return (
      <Card className="flex flex-col gap-3 sm:flex-row sm:items-center" data-testid="hoi-vien-moi">
        <BadgeCheck className="size-6 shrink-0 text-gold" aria-hidden />
        <p className="flex-1 text-sm text-fg-muted">
          Hội viên năm {goiCua(hv, "chuyen_gia") ? `từ ${vnd(giaTu(hv))}` : vnd(hv.gia_vnd)}: mở mọi chương Luận giải toàn bộ, {hv.sao_thang} Sao tặng mỗi tháng, kèm câu hỏi chuyên gia{goiCua(hv, "chuyen_gia") ? " (hạng Chuyên gia: nhiều câu hơn, trả lời ưu tiên)" : ""}. Mua một lần, không tự gia hạn.
        </p>
        <Button asChild size="sm" variant="secondary"><Link href="/hoi-vien">Xem hội viên năm</Link></Button>
      </Card>
    );
  }
  const nhac = en ? null : loiGiaHan(hv);
  const nang = en ? null : loiNangHang(hv);
  const hang = hv.hang ?? "thuong";
  return (
    <Card className="space-y-4" data-testid="the-hoi-vien">
      <div className="flex items-center gap-3">
        <span className="grid size-12 place-items-center rounded-2xl bg-gold/15 text-gold"><BadgeCheck className="size-6" aria-hidden /></span>
        <div className="flex-1">
          <p className="font-medium text-fg" data-testid="hoi-vien-hang">{en ? (TEN_HANG_EN[hang] ?? TEN_HANG_EN.thuong) : TEN_HANG[hang]}</p>
          <p className="text-sm text-fg-muted">
            {en ? `${ngayUs(hv.tu_ngay)} → ${ngayUs(hv.den_ngay)}` : `${ngayVn(hv.tu_ngay)} → ${ngayVn(hv.den_ngay)}`} ·{" "}
            {en ? <><b className="text-fg" data-testid="hoi-vien-con-ngay">{hv.con_ngay}</b> days left</> : <>còn <b className="text-fg" data-testid="hoi-vien-con-ngay">{hv.con_ngay}</b> ngày</>}
          </p>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3 text-sm">
        <div className="rounded-xl border border-line/60 p-3">
          <p className="flex items-center gap-1.5 font-serif text-2xl text-fg"><Sparkles className="size-4 text-gold" aria-hidden /> {hv.sao_thang}</p>
          <p className="text-fg-muted">{c("hv.sao_thang")}</p>
          <p className="text-xs text-fg-faint" data-testid="hoi-vien-sao-thang">
            {saoMoi ? c("hv.vua_cong", { so: String(saoMoi) }) : hv.sao_thang_da_cap ? c("hv.da_cong") : c("hv.chua_cap")}{c("hv.het_han_thang")}
          </p>
        </div>
        <div className="rounded-xl border border-line/60 p-3">
          <p className="flex items-center gap-1.5 font-serif text-2xl text-fg"><MessageCircleQuestion className="size-4 text-gold" aria-hidden /> <span data-testid="hoi-vien-cau-hoi">{hv.cau_hoi_con}</span></p>
          <p className="text-fg-muted">{c("hv.cau_hoi_con")}</p>
          <p className="text-xs text-fg-faint">
            {c("hv.tren_nam", { so: String(hv.cau_hoi_nam) })}
            {hv.han_gio ? (en ? ` · reply within ${hv.han_gio}h` : ` · trả lời trong ${hv.han_gio} giờ`) : ""}.
          </p>
        </div>
      </div>
      <p className="text-xs text-fg-faint">{c("hv.mo_tat_ca")}</p>
      {en && (
        <p className="text-xs text-fg-muted">
          {c("hv.thanh_toan_vi")} (<a href="/hoi-vien" hrefLang="vi" className="text-gold underline">{c("vs.mo_ban_vi")}</a>).
        </p>
      )}
      {nang && (
        <div className="flex flex-col gap-3 rounded-xl border border-gold/40 p-3 sm:flex-row sm:items-center" data-testid="hoi-vien-nang-hang">
          <ArrowUpCircle className="size-5 shrink-0 text-gold" aria-hidden />
          <p className="flex-1 text-sm text-fg-muted">{nang}</p>
          <Button asChild size="sm" variant="secondary"><Link href="/hoi-vien">Xem hạng Chuyên gia</Link></Button>
        </div>
      )}
      {nhac && (
        <div className="flex flex-col gap-3 rounded-xl border border-line/60 p-3 sm:flex-row sm:items-center" data-testid="hoi-vien-nhac-gia-han">
          <CalendarClock className="size-5 shrink-0 text-gold" aria-hidden />
          <p className="flex-1 text-sm text-fg-muted">{nhac}</p>
          <Button asChild size="sm" variant="secondary"><Link href="/hoi-vien">Gia hạn</Link></Button>
        </div>
      )}
    </Card>
  );
}

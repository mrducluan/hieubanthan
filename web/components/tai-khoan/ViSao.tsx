"use client";
// Ví Sao (CR-C · SAO-V 0025): số dư tách Sao đã mua (không hết hạn) / Sao tặng (hạn 365 ngày, dùng trước), lịch sử,
// link mời cá nhân, hoa hồng từ lời mời (một tầng — chỉ ngày + số Sao + trạng thái, không lộ bạn nào nạp).
// Tự nhận thưởng chào mừng + thưởng được mời MỘT lần sau khi hồ sơ đã lưu vào tài khoản.
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "@/components/khung/Lien";
import { Check, Copy, Gift, HandCoins, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { KhungTai } from "@/components/khung/TieuDe";
import { useNgonNgu } from "@/components/khung/NgonNgu";
import { taoChu } from "@/lib/chu-trang";
import { CHU_TAI_KHOAN, ngayUs, TEN_LOAI_SAO_EN, TRANG_THAI_HH_EN } from "@/lib/chu/tai-khoan";
import { lichSu, hoaHongCuaToi, soDu, TEN_LOAI, useMaCuaToi, viChiTiet, type DongSao, type HoaHong, type ViChiTiet } from "@/lib/sao";
import { baoNhanThuong, nhanThuongSauLuu } from "@/lib/nhan-thuong";
import { loiHoaHong, MUC_MAC_DINH, useMucSao } from "@/lib/muc-sao";

const TRANG_THAI_HH: Record<HoaHong["lan"][number]["trang_thai"], string> = {
  da_cong: "đã cộng",
  qua_tran: "vượt trần tháng — chưa cộng",
  thu_hoi: "đã thu hồi vì đơn hoàn tiền",
};
const ngayVn = (s: string) => {
  const [y, m, d] = s.slice(0, 10).split("-");
  return y && m && d ? `${d}/${m}/${y}` : s;
};

export function ViSao({ daLuuHoSo }: { daLuuHoSo: boolean }) {
  const { ngonNgu } = useNgonNgu();
  const en = ngonNgu === "en";
  const c = taoChu(CHU_TAI_KHOAN, null, ngonNgu);

  const [vi, setVi] = useState<ViChiTiet | null>(null);
  const [chiTiet, setChiTiet] = useState(false);   // false = chưa chạy 0025 → chỉ có tổng
  const [ls, setLs] = useState<DongSao[]>([]);
  const [hh, setHh] = useState<HoaHong | null>(null);
  const [bao, setBao] = useState<string | null>(null);
  const [loi, setLoi] = useState<string | null>(null);
  const [daChep, setDaChep] = useState(false);
  const ma = useMaCuaToi(true);
  const daNhan = useRef(false);
  const muc = useMucSao() ?? MUC_MAC_DINH;

  const tai = useCallback(async () => {
    try {
      const [v, l] = await Promise.all([
        viChiTiet().then((x) => { setChiTiet(true); return x; })
          .catch(async () => { setChiTiet(false); return { so_du: await soDu(), sao_mua: 0, sao_tang: 0 }; }),
        lichSu(),
      ]);
      setVi(v); setLs(l); setLoi(null);
    } catch (e) { setLoi(e instanceof Error ? e.message : (en ? "Could not load Stars." : "Chưa đọc được Sao.")); }
    hoaHongCuaToi().then(setHh).catch(() => setHh(null));
  }, [en]);
  useEffect(() => { void tai(); }, [tai]);

  useEffect(() => {
    if (!daLuuHoSo || daNhan.current) return;
    daNhan.current = true;
    void nhanThuongSauLuu("vi_sao").then(async (kq) => {
      const b = en
        ? ((kq.chao_mung + kq.duoc_moi) > 0 ? `Added ${kq.chao_mung + kq.duoc_moi} bonus Stars to your wallet.` : null)
        : baoNhanThuong(kq);
      if (b) setBao(b);
      await tai();
    });
  }, [daLuuHoSo, tai, en]);

  const link = ma && typeof window !== "undefined" ? `${window.location.origin}${en ? "/en" : "/"}?gt=${ma}` : null;

  if (loi && vi === null) return <p className="text-sm text-fg-faint" data-testid="sao-chua-bat">{c("vs.chua_bat")}</p>;
  if (vi === null) return <KhungTai dong={1} />;

  const coHh = hh && (hh.bat || hh.lan.length > 0);
  return (
    <Card className="space-y-5" data-testid="vi-sao">
      <div className="flex flex-wrap items-center gap-4">
        <span className="grid size-12 place-items-center rounded-2xl border border-gold/40 bg-gold/15 text-amber-500"><Sparkles className="size-6" aria-hidden /></span>
        <div>
          <p className="text-sm text-fg-muted">{c("vs.sao_cua_ban")}</p>
          <p className="chu-sao font-serif text-4xl font-semibold" data-testid="so-sao">{vi.so_du}</p>
        </div>
        {/* EN-ALL §6.1: ẩn nút nạp tiền VND trên bản Anh, thay bằng dòng ghi chú + thẻ <a> thường sang /nap-sao. */}
        {en ? (
          <p className="ml-auto max-w-xs text-right text-xs text-fg-muted">
            {c("vs.thanh_toan_vi")} (<a href="/nap-sao" hrefLang="vi" className="text-gold underline">{c("vs.mo_ban_vi")}</a>).
          </p>
        ) : (
          <Button asChild size="sm" className="ml-auto"><Link href="/nap-sao">{c("vs.nap_sao")}</Link></Button>
        )}
      </div>
      {chiTiet && (
        <div className="space-y-2" data-testid="vi-chi-tiet">
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="rounded-xl border border-line/60 p-3">
              <p className="font-serif text-2xl text-fg" data-testid="sao-mua">{vi.sao_mua}</p>
              <p className="text-fg-muted">{c("vs.sao_mua")}</p>
              <p className="text-xs text-fg-faint">{c("vs.khong_het_han")}</p>
            </div>
            <div className="rounded-xl border border-line/60 p-3">
              <p className="font-serif text-2xl text-fg" data-testid="sao-tang">{vi.sao_tang}</p>
              <p className="text-fg-muted">{c("vs.sao_tang")}</p>
              <p className="text-xs text-fg-faint">{c("vs.han_365")}</p>
            </div>
          </div>
          <p className="text-xs text-fg-faint">{c("vs.tru_truoc")}</p>
        </div>
      )}
      {bao && <p role="status" className="rounded-xl bg-jade/10 px-4 py-3 text-sm text-jade" data-testid="vi-sao-bao">{bao}</p>}

      <div className="space-y-2">
        <p className="flex items-center gap-2 text-sm font-medium text-fg"><Gift className="size-4 text-gold" aria-hidden /> {muc.moi_ban === muc.duoc_moi
          ? c("vs.moi_ban_bang", { so: String(muc.moi_ban) }) : c("vs.moi_ban_khac", { a: String(muc.moi_ban), b: String(muc.duoc_moi) })}</p>
        <p className="text-xs text-fg-faint" data-testid="dieu-kien-moi">
          {c("vs.dieu_kien_moi", { tran: String(muc.tran) })}
        </p>
        {link ? (
          <div className="flex gap-2">
            <Input readOnly value={link} aria-label={c("vs.link_moi_aria")} onFocus={(e) => e.currentTarget.select()} />
            <Button variant="secondary" size="icon" aria-label={c("vs.chep_link_aria")} onClick={() => {
              void navigator.clipboard?.writeText(link).then(() => { setDaChep(true); setTimeout(() => setDaChep(false), 2000); });
            }}>{daChep ? <Check aria-hidden /> : <Copy aria-hidden />}</Button>
          </div>
        ) : <KhungTai dong={1} />}
      </div>

      {coHh && hh && (
        <div className="space-y-2 rounded-2xl border border-gold/30 bg-gold/[0.04] p-4" data-testid="hoa-hong">
          <p className="flex items-center gap-2 text-sm font-medium text-fg"><HandCoins className="size-4 text-gold" aria-hidden /> {en ? "Referral commission" : "Hoa hồng từ lời mời"}</p>
          {hh.bat
            ? <p className="text-xs text-fg-faint" data-testid="dieu-kien-hoa-hong">{en
                ? `You receive ${hh.phan_tram}% of the Stars from ${hh.so_don <= 1 ? "the first purchase" : `the first ${hh.so_don} purchases`} by each invited friend within ${hh.thang} months. Paid in bonus Stars; reversed if an order is refunded.`
                : `${loiHoaHong(hh)} Trả bằng Sao tặng; đơn bị hoàn tiền thì Sao đó được thu hồi.`}</p>
            : <p className="text-xs text-fg-faint">{en ? "Referral commission is currently paused. Stars already earned remain in your wallet." : "Chương trình hoa hồng đang tạm dừng. Sao đã nhận vẫn giữ nguyên."}</p>}
          <p className="text-sm text-fg-muted">
            {en
              ? <>Earned <b className="text-gold" data-testid="hoa-hong-tong">{hh.tong_sao} Stars</b> · {hh.ban_da_moi} friend(s) accepted your invite</>
              : <>Đã nhận <b className="text-gold" data-testid="hoa-hong-tong">{hh.tong_sao} Sao</b> · {hh.ban_da_moi} bạn đã nhận lời mời của bạn</>}
          </p>
          {hh.lan.length > 0 ? (
            <ul className="divide-y divide-line/60 text-sm" data-testid="hoa-hong-lan">
              {hh.lan.map((x, i) => (
                <li key={`${x.ngay}-${i}`} className="flex items-center justify-between gap-3 py-2">
                  <span className="text-fg-muted">{en ? ngayUs(x.ngay) : ngayVn(x.ngay)} · {en ? (TRANG_THAI_HH_EN[x.trang_thai] ?? x.trang_thai) : (TRANG_THAI_HH[x.trang_thai] ?? x.trang_thai)}</span>
                  <span className={x.trang_thai === "da_cong" ? "text-jade" : "text-fg-faint"}>{x.trang_thai === "da_cong" ? `+${x.sao}` : x.sao} {en ? "Stars" : "Sao"}</span>
                </li>
              ))}
            </ul>
          ) : <p className="text-xs text-fg-faint">{en ? "No activity yet. You only see dates and Stars — never who purchased or how much." : "Chưa có lần nào. Bạn chỉ thấy ngày và số Sao — không thấy ai nạp hay nạp bao nhiêu tiền."}</p>}
        </div>
      )}

      {ls.length > 0 && (
        <details className="text-sm">
          <summary className="cursor-pointer text-fg-muted hover:text-fg">{c("vs.lich_su")}</summary>
          <ul className="mt-3 divide-y divide-line/60">
            {ls.map((d) => (
              <li key={d.id} className="flex items-center justify-between py-2">
                <span>{en ? (TEN_LOAI_SAO_EN[d.loai] ?? d.loai) : (TEN_LOAI[d.loai] ?? d.loai)}{d.ghi_chu ? <span className="text-fg-faint"> · {d.ghi_chu}</span> : null}</span>
                <span className={d.so_luong > 0 ? "text-jade" : "text-fg-muted"}>{d.so_luong > 0 ? `+${d.so_luong}` : d.so_luong}</span>
              </li>
            ))}
          </ul>
        </details>
      )}
      <p className="text-xs text-fg-faint">{c("vs.ghi_chu_cuoi")}</p>
    </Card>
  );
}

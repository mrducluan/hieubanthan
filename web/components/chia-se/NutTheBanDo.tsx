"use client";
// CTA-1 — "Tạo thẻ Bản đồ 5 mảng": máy chủ xin engine năm nhãn đã tính rồi ký mã.
import { useState } from "react";
import { D } from "@/components/khung/cau";
import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { TheBanDo } from "@/components/chia-se/TheBanDo";
import { useNgonNgu } from "@/components/khung/NgonNgu";
import { bienTheEn, loiNhanTheEn, manhBanDoEn } from "@/lib/chu/the-chia-se";
import { ghi } from "@/lib/do-luong";
import { postJson } from "@/lib/goi-api";
import { tenGoi, type HoSo } from "@/lib/hoso";
import { docQuyUocDD } from "@/lib/quy-uoc-dd";
import { useMaCuaToi } from "@/lib/sao";
import { useNguoiDung } from "@/lib/tai-khoan";
import { DongThuongMoi } from "@/components/chia-se/DongThuongMoi";
import { BangGui } from "@/components/chia-se/HopChiaSe";
import { loiNhanThe } from "@/lib/loi-nhan-chia-se";
import { bienThe, dien, manhBanDo } from "@/lib/the-ban-do";
import type { NoiDungMaBanDo } from "@/lib/ma-moi";

type The = Omit<NoiDungMaBanDo, "v" | "d">;

export function NutTheBanDo({ onMo }: { onMo: () => void }) {
  const { ngonNgu } = useNgonNgu();
  const en = ngonNgu === "en";
  return (
    <button type="button" onClick={onMo} data-testid="mo-the-ban-do"
      className="vien-chay group inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold text-fg">
      <Sparkles className="size-4 text-gold" aria-hidden /> {en ? D("Create my “5-lens map” card") : "Tạo thẻ “5 mảnh ghép làm nên tôi”"}
    </button>
  );
}

export function KhungTheBanDo({ hoSo, tu }: { hoSo: HoSo; tu: string }) {
  const { ngonNgu, ma: maNn } = useNgonNgu();
  const en = ngonNgu === "en";
  const [ten, setTen] = useState(tenGoi(hoSo).slice(0, 24));
  const [kq, setKq] = useState<{ ma: string; tu: string; bien_the: string; the: The; link: string } | null>(null);
  const [dang, setDang] = useState(false);
  const [loi, setLoi] = useState<string | null>(null);
  const nguoiDung = useNguoiDung();
  const maCuaToi = useMaCuaToi(Boolean(nguoiDung));

  async function tao() {
    setDang(true); setLoi(null);
    try {
      const d = await postJson<{ ma: string; tu: string; bien_the: string; the: The }>("/api/chia-se/ban-do", {
        ten_hien_thi: ten.trim() || tenGoi(hoSo).slice(0, 24), ngay: hoSo.ngay, thang: hoSo.thang, nam: hoSo.nam,
        quy_uoc_duong_doi: docQuyUocDD(),
        ...(hoSo.gio ? { gio: hoSo.gio } : {}), ...(hoSo.do_tin_gio ? { do_tin_gio: hoSo.do_tin_gio } : {}),
        ...(hoSo.gioi_tinh ? { gioi_tinh: hoSo.gioi_tinh } : {}), ...(hoSo.noi_sinh ? { noi_sinh: hoSo.noi_sinh } : {}),
        ...(hoSo.vung ? { vung: hoSo.vung } : {}), ...(hoSo.gio_mua_he ? { gio_mua_he: true } : {}),
      }, en ? { "x-ngon-ngu": maNn } : {});
      const u = new URL(en ? `/en/card/ban-do/${d.ma}` : `/the/ban-do/${d.ma}`, window.location.origin);
      u.searchParams.set("tu", d.tu);
      if (maCuaToi) u.searchParams.set("gt", maCuaToi);
      setKq({ ...d, link: u.toString() });
      ghi("share_created", { kind: "ban_do", ma_moi: d.tu, bien_the: d.bien_the, tu, co_ma: Boolean(maCuaToi) });
    } catch (e) {
      setLoi(e instanceof Error ? e.message : (en ? D("Could not create the card.") : "Chưa tạo được thẻ."));
    } finally {
      setDang(false);
    }
  }

  const bt = kq ? (en ? bienTheEn(kq.the.b) : bienThe(kq.the.b)) : null;
  const langParam = en ? "&lang=en" : "";
  return (
    <section className="w-full space-y-4 rounded-2xl border border-gold/30 bg-gold/[0.04] p-4" aria-labelledby="tao-ban-do" data-testid="khung-the-ban-do">
      <h3 id="tao-ban-do" className="font-sans text-[1.02rem] font-semibold text-fg">{en ? D("Your 5-lens map card") : "Thẻ Bản đồ 5 mảng của bạn"}</h3>
      {!kq || !bt ? (
        <div className="space-y-3">
          <div className="space-y-1.5">
            <Label htmlFor="ban-do-ten">{en ? D("Name on card (nickname is fine)") : "Tên trên thẻ (có thể là biệt danh)"}</Label>
            <Input id="ban-do-ten" value={ten} maxLength={24} onChange={(e) => setTen(e.target.value)} />
          </div>
          <p className="text-xs text-fg-faint">
            {en
              ? D("Shows only the name you enter and 5 labels: Life Path, Day Master, Life Star, best direction, and today's hexagram — never your birth date or time. Friends guess your Life Path before revealing. Expires in 90 days.")
              : "Thẻ chỉ có tên bạn gõ và 5 nhãn: đường đời, bản chất, sao chủ mệnh, hướng hợp, quẻ hôm nay — không có ngày giờ sinh. Người nhận được đoán đường đời của bạn trước khi xem. Hết hạn sau 90 ngày."}
          </p>
          {loi && <p role="alert" className="text-sm text-cinnabar">{loi}</p>}
          <Button onClick={() => void tao()} disabled={dang} data-testid="tao-the-ban-do">
            <Sparkles aria-hidden /> {dang ? (en ? D("Building…") : "Đang ghép…") : (en ? D("Build card") : "Ghép thẻ")}
          </Button>
          <DongThuongMoi dangNhap={nguoiDung === undefined ? undefined : Boolean(nguoiDung)} />
        </div>
      ) : (
        <div className="space-y-3">
          <TheBanDo tieuDe={dien(bt.tieuDe, kq.the.t)} manh={(en ? manhBanDoEn : manhBanDo)(kq.the)} loiMoi={bt.loiMoi}
            testId="xem-truoc-ban-do" />
          <BangGui kind="ban_do" url={kq.link} tu={kq.tu} tieuDe={dien(bt.tieuDe, kq.the.t)}
            anh={`/og/ban-do?ma=${encodeURIComponent(kq.ma)}${langParam}`}
            anhDoc={`/og/ban-do?ma=${encodeURIComponent(kq.ma)}&khung=doc${langParam}`}
            tenTep={en ? "5-lens-map.png" : "ban-do-5-mang.png"} testIdLink="link-the-ban-do" testIdAnh="tai-anh-ban-do"
            onLuuAnh={() => ghi("share_created", { kind: "ban_do_anh", ma_moi: kq.tu, bien_the: kq.bien_the, tu, co_ma: false })}
            loiNhan={[{ ma: `bd.${kq.bien_the}`, chu: bt.loiMoi }, ...(en ? loiNhanTheEn : loiNhanThe)("ban_do")]} />
          <DongThuongMoi dangNhap={nguoiDung === undefined ? undefined : Boolean(nguoiDung)} />
        </div>
      )}
    </section>
  );
}

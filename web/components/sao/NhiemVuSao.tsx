"use client";
// SAO-3 — hộp "Nhiệm vụ kiếm Sao": dạy vòng tăng trưởng bằng ba bước Lưu hồ sơ · Hỏi 3 câu · Mời 1 bạn.
import { useCallback, useEffect, useState } from "react";
import Link from "@/components/khung/Lien";
import { Check, Gift, Loader2, MessageCircle, Save, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useDuong, useNgonNgu } from "@/components/khung/NgonNgu";
import { TEN_NHIEM_VU_EN } from "@/lib/chu/tai-khoan";
import { ghi } from "@/lib/do-luong";
import { hoiSao } from "@/lib/sao-client";
import { MA_NHIEM_VU, TEN_NHIEM_VU, type KetQuaNhiemVu, type MaNhiemVu, type TrangThaiNhiemVu } from "@/lib/nhiem-vu";

const ICON: Record<MaNhiemVu, typeof Save> = { luu_ho_so: Save, hoi_3_cau: MessageCircle, moi_1_ban: UserPlus };
const LAM: Record<MaNhiemVu, { href: string; chu: string }> = {
  luu_ho_so: { href: "/tai-khoan#tai-khoan", chu: "Lưu hồ sơ" },
  hoi_3_cau: { href: "/than-so#hoi", chu: "Đặt câu hỏi" },
  moi_1_ban: { href: "/tai-khoan#sao", chu: "Lấy link mời" },
};
const BAO_VI: Partial<Record<KetQuaNhiemVu["ket_qua"], string>> = {
  da_nhan: "Nhiệm vụ này bạn đã nhận Sao rồi.",
  chua_mo: "Thưởng nhiệm vụ đang tạm dừng — tiến độ của bạn vẫn được ghi.",
  chua_dat: "Nhiệm vụ chưa xong — làm tiếp rồi quay lại nhận nhé.",
};
const BAO_EN: Partial<Record<KetQuaNhiemVu["ket_qua"], string>> = {
  da_nhan: "You already claimed Stars for this quest.",
  chua_mo: "Quest rewards are currently paused — your progress is still tracked.",
  chua_dat: "Not finished yet — complete the step and come back to claim.",
};

export function NhiemVuSao() {
  const { ngonNgu } = useNgonNgu();
  const en = ngonNgu === "en";
  const d = useDuong();
  const [tt, setTt] = useState<TrangThaiNhiemVu | null>(null);
  const [dang, setDang] = useState<MaNhiemVu | null>(null);
  const [bao, setBao] = useState<string | null>(null);

  const tai = useCallback(async () => {
    try {
      const r = await fetch("/api/sao/nhiem-vu", { cache: "no-store" });
      setTt(r.ok ? ((await r.json()) as TrangThaiNhiemVu) : { tai_khoan: false });
    } catch { setTt({ tai_khoan: false }); }
  }, []);
  useEffect(() => { void tai(); }, [tai]);

  const nhan = async (ma: MaNhiemVu) => {
    setDang(ma); setBao(null);
    try {
      const r = await fetch("/api/sao/nhiem-vu", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ma }) });
      const data = (await r.json().catch(() => null)) as (KetQuaNhiemVu & { error?: string }) | null;
      if (data?.ket_qua === "da_thuong") {
        setBao(en
          ? `+${data.sao} Stars — ${TEN_NHIEM_VU_EN[ma].ten} complete.`
          : `+${data.sao} Sao — ${TEN_NHIEM_VU[ma].ten.toLowerCase()} xong.`);
        ghi("credit_earned", { kind: "nhiem_vu", nhiem_vu: ma, so_sao: data.sao });
      } else {
        const baoBang = en ? BAO_EN : BAO_VI;
        setBao((data?.ket_qua && baoBang[data.ket_qua]) || data?.error || (en ? "Could not claim Stars right now. Try again in a few minutes." : "Chưa nhận được Sao, thử lại sau ít phút."));
      }
    } catch {
      setBao(en ? "Could not claim Stars right now. Try again in a few minutes." : "Chưa nhận được Sao, thử lại sau ít phút.");
    }
    setDang(null);
    await tai();
  };

  if (!tt || !tt.tai_khoan) return null;
  if (!tt.dang_nhap) {
    if (!tt.bat) return null;
    const tong = MA_NHIEM_VU.reduce((t, m) => t + (tt.muc[m] ?? 0), 0);
    if (tong <= 0) return null;
    return (
      <Khung en={en}
        tieuDe={en ? `Three quick steps, earn ${tong} Stars` : `Ba bước nhỏ, nhận ${tong} Sao`}
        mo={en ? "Sign in to track your progress and claim Stars as you go." : "Đăng nhập để theo dõi tiến độ và nhận Sao khi làm xong."}
        trangThai="khach">
        <ul className="divide-y divide-line/60">
          {MA_NHIEM_VU.filter((m) => tt.muc[m] > 0).map((m) => (
            <Dong key={m} ma={m} en={en} phai={<span className="text-sm text-gold">+{tt.muc[m]} {en ? "Stars" : "Sao"}</span>} />
          ))}
        </ul>
        <Button className="w-full sm:w-auto" data-testid="nhiem-vu-dang-nhap" onClick={() => void hoiSao({
          can: "dang_nhap", nguon: "nhiem_vu", thuong: tt.chao_mung || null,
          error: en ? "Save your profile, ask 3 questions, invite 1 friend — earn Stars at each step." : "Lưu hồ sơ, hỏi 3 câu, mời 1 bạn — mỗi bước xong là nhận Sao vào ví.",
        })}><Gift aria-hidden /> {en ? "Sign in to earn Stars" : "Đăng nhập để nhận Sao"}</Button>
      </Khung>
    );
  }
  if (!tt.san_sang) return null;
  const ds = tt.nhiem_vu.filter((n) => tt.bat ? n.sao > 0 || n.da_nhan : true);
  if (!ds.length || (ds.every((n) => n.da_nhan) && !bao)) return null;
  const conNhan = ds.filter((n) => !n.da_nhan).reduce((t, n) => t + n.sao, 0);
  const hrefLam = (ma: MaNhiemVu) => {
    if (!en) return LAM[ma].href;
    if (ma === "luu_ho_so") return "/en/account#tai-khoan";
    if (ma === "moi_1_ban") return "/en/account#sao";
    return d(LAM[ma].href);
  };
  return (
    <Khung en={en} trangThai="tai_khoan"
      tieuDe={en
        ? (tt.bat && conNhan > 0 ? `Stars quests · ${conNhan} Stars left` : "Three getting-started steps")
        : (tt.bat && conNhan > 0 ? `Nhiệm vụ kiếm Sao · còn ${conNhan} Sao` : "Ba bước làm quen")}
      mo={en
        ? (tt.bat ? "Claim Stars as soon as each step is done — added to your wallet right away." : "Quest rewards are paused for now — your progress is still tracked.")
        : (tt.bat ? "Mỗi bước xong là bấm nhận — Sao vào ví ngay." : "Thưởng Sao cho nhiệm vụ sẽ mở sau — tiến độ của bạn vẫn được ghi.")}>
      <ul className="divide-y divide-line/60">
        {ds.map((n) => (
          <Dong key={n.ma} ma={n.ma} en={en} tienDo={`${n.tien_do}/${n.can}`} xong={n.dat} phai={
            n.da_nhan ? <span className="text-sm text-jade" data-testid={`nhiem-vu-da-nhan-${n.ma}`}>{en ? `Claimed +${n.sao_da_nhan ?? n.sao}` : `Đã nhận +${n.sao_da_nhan ?? n.sao}`}</span>
            : n.dat && tt.bat && n.sao > 0 ? (
              <Button size="sm" disabled={dang !== null} onClick={() => void nhan(n.ma)} data-testid={`nhiem-vu-nhan-${n.ma}`}>
                {dang === n.ma ? <Loader2 className="animate-spin" aria-hidden /> : <Gift aria-hidden />} {en ? `Claim ${n.sao} Stars` : `Nhận ${n.sao} Sao`}
              </Button>)
            : !n.dat ? <Link href={hrefLam(n.ma)} className="text-sm text-gold underline-offset-4 hover:underline">{en ? TEN_NHIEM_VU_EN[n.ma].lam : LAM[n.ma].chu}</Link>
            : null
          } />
        ))}
      </ul>
      {bao && <p role="status" className="rounded-xl bg-jade/10 px-4 py-3 text-sm text-jade">{bao}</p>}
    </Khung>
  );
}

function Khung({ tieuDe, mo, trangThai, en, children }: { tieuDe: string; mo: string; trangThai: string; en: boolean; children: React.ReactNode }) {
  return (
    <section aria-labelledby="muc-nhiem-vu">
      <Card className="space-y-4" data-testid="nhiem-vu-sao" data-trang-thai={trangThai}>
        <div>
          <h2 id="muc-nhiem-vu" className="font-serif text-xl text-fg">{tieuDe}</h2>
          <p className="mt-1 text-sm text-fg-muted">{mo}</p>
        </div>
        {children}
        <p className="text-xs text-fg-faint">
          {en
            ? "Stars are internal credits for in-depth readings — no cash value, non-transferable; bonus Stars expire after 12 months."
            : "Sao là điểm thưởng nội bộ để mở luận giải chuyên sâu — không đổi ra tiền, không chuyển nhượng; Sao tặng có hạn 12 tháng."}
        </p>
      </Card>
    </section>
  );
}

function Dong({ ma, tienDo, xong, en, phai }: { ma: MaNhiemVu; tienDo?: string; xong?: boolean; en: boolean; phai: React.ReactNode }) {
  const Icon = xong ? Check : ICON[ma];
  const ten = en ? TEN_NHIEM_VU_EN[ma].ten : TEN_NHIEM_VU[ma].ten;
  const mo = en ? TEN_NHIEM_VU_EN[ma].mo : TEN_NHIEM_VU[ma].mo;
  return (
    <li className="flex items-center gap-3 py-3" data-testid={`nhiem-vu-${ma}`}>
      <span className={`grid size-9 shrink-0 place-items-center rounded-xl ${xong ? "bg-jade/15 text-jade" : "bg-gold/15 text-gold"}`}>
        <Icon className="size-4" aria-hidden />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-medium text-fg">{ten}{tienDo && <span className="ml-2 text-sm text-fg-faint" data-testid={`nhiem-vu-tien-do-${ma}`}>{tienDo}</span>}</span>
        <span className="block text-sm text-fg-muted">{mo}</span>
      </span>
      <span className="shrink-0">{phai}</span>
    </li>
  );
}

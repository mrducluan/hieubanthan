"use client";
import Link from "@/components/khung/Lien";
import { useChuChung } from "@/components/cms/ChuChung";
import { useDuong, useNgonNgu } from "@/components/khung/NgonNgu";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { ArrowRight, CalendarHeart, Compass, HeartHandshake, Hexagon, Layers, Orbit, ScanFace } from "lucide-react";
import { Button } from "@/components/ui/button";
import { NhapHoSo } from "./NhapHoSo";
import { NutChiaSeNgay } from "@/components/chia-se/NutChiaSeNgay";
import { tenGoi, useHoSo, type HoSo } from "@/lib/hoso";
import { boTienToNgay, useNhip } from "@/lib/nhip";
import { batDauDoc } from "@/lib/do-luong";

// Ô nhập ở trang chủ: chưa có hồ sơ → form 2 trường; đã có → lối về trung tâm "Bản thân" (hoặc /en/numerology ở bản Anh).
export function CuaVao() {
  const hoSo = useHoSo();
  const router = useRouter();
  const c = useChuChung();
  const dg = useDuong();
  // Khung giữ chỗ (lúc máy chủ dựng trang, chưa đọc được hồ sơ trên máy) cao bằng form lần đầu (có khối đồng ý) →
  // form hiện ra không đẩy phần dưới / không kéo hình cột phải (CLS, TC-HOOK2). Đổi form → đo lại.
  if (hoSo === undefined) return <div className="h-[29rem] animate-pulse rounded-2xl bg-surface/50 sm:h-[31.75rem]" />;
  if (hoSo) return <ChaoLai hoSo={hoSo} />;
  return (
    <div className="glass rounded-2xl p-4 sm:p-6">
      <p className="mb-3 font-serif text-lg sm:mb-5 sm:text-xl">{c("cua_vao.tieu_de")}</p>
      <NhapHoSo onXong={() => router.push(dg("/than-so?moi=1"))} />
    </div>
  );
}

// Lối tắt: 6 ô, 2 cột điện thoại / 3 cột từ sm — cột trái trang chủ chỉ rộng ~30rem nên 4 cột làm chữ xuống dòng.
const LOI_TAT = [
  ["/hom-nay", "Hôm nay", "Today", CalendarHeart],
  ["/tu-vi", "Tử vi", "Zi Wei", Orbit],
  ["/nhan-tuong", "Xem tướng", "Face Reading", ScanFace],
  ["/phong-thuy", "Phong thuỷ", "Feng Shui", Compass],
  ["/tarot", "Tarot", "Tarot", Layers],
  ["/kinh-dich", "Kinh Dịch", "I Ching", Hexagon],
] as const;

// Người quay lại (khâu QUAY LẠI → MỜI): con số của chính họ hôm nay + một câu tự soi (engine tính, NHIP-1), chia sẻ thẻ
// ngày có ảnh, "Xem hợp với ai" dẫn thẳng tới /hop-doi để nhập ngày sinh người ấy (không biết ngày sinh thì gửi lời mời
// ngay cạnh form ở đó), và lối tắt tới việc hay làm mỗi ngày.
function ChaoLai({ hoSo }: { hoSo: HoSo }) {
  const nhip = useNhip(hoSo);
  const c = useChuChung();
  const { ngonNgu } = useNgonNgu();
  const dg = useDuong();
  const en = ngonNgu === "en";
  useEffect(() => { if (nhip) batDauDoc("nhip", { kind: "trang_chu" }); }, [nhip]);
  return (
    <div className="glass rounded-2xl p-5 sm:p-6" data-testid="chao-lai">
      <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-1">
        <div>
          <p className="eyebrow">{c("cua_vao.chao_lai")}</p>
          <p className="mt-1 font-serif text-3xl">{tenGoi(hoSo)}</p>
        </div>
        <p className="text-sm text-fg-muted">{c("cua_vao.san_sang")}</p>
      </div>

      {nhip ? (
        <div className="mt-4 flex gap-4 rounded-xl border border-gold/25 bg-gold/[0.05] p-4" data-testid="nhip-hom-nay">
          <span className="grid size-14 shrink-0 place-items-center rounded-full border border-gold/50 bg-bg/50 font-serif text-3xl font-semibold shadow-glow"
            aria-label={en ? `Personal Day ${nhip.ngay_ca_nhan.so}` : `Ngày cá nhân ${nhip.ngay_ca_nhan.so}`}><span className="chu-sao">{nhip.ngay_ca_nhan.so}</span></span>
          <div className="min-w-0 text-sm">
            <p className="text-fg-muted">{en ? "Today · Personal Day " : "Hôm nay · Ngày cá nhân "}<b className="text-gold">{nhip.ngay_ca_nhan.so}</b></p>
            <p className="mt-0.5">{boTienToNgay(nhip.ngay_ca_nhan.nghia)}</p>
            <p className="mt-1.5 italic text-fg-muted">“{nhip.ngay_ca_nhan.tu_soi}”</p>
          </div>
        </div>
      ) : <div className="mt-4 h-[5.5rem] animate-pulse rounded-xl bg-surface/50" aria-hidden />}

      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        <Button asChild size="lg"><Link href={dg("/hom-nay")}>{c("cua_vao.nut_hom_nay")} <ArrowRight aria-hidden /></Link></Button>
        <Button asChild size="lg" variant="outline">
          <Link href={en ? "/en/numerology" : "/hom-nay#ve-toi"}>{en ? "My numerology" : c("cua_vao.nut_ho_so")}</Link>
        </Button>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        {nhip && <NutChiaSeNgay hoSo={hoSo} soNgay={nhip.ngay_ca_nhan.so} chuDe={boTienToNgay(nhip.ngay_ca_nhan.nghia).replace(/\.$/, "").toLowerCase()} nho />}
        <Button asChild size="sm" variant="secondary" data-testid="xem-hop-voi-ai">
          <Link href={dg("/hop-doi")}><HeartHandshake aria-hidden /> {c("cua_vao.nut_hop")}</Link>
        </Button>
      </div>

      <ul className="mt-4 grid grid-cols-2 gap-2 border-t border-line/60 pt-4 text-sm sm:grid-cols-3">
        {LOI_TAT.map(([href, tenVi, tenEn, Icon]) => (
          <li key={href}>
            <Link href={dg(href)} className="flex items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-line/70 bg-bg/30 px-2 py-2 text-fg-muted transition-colors hover:border-gold/50 hover:text-fg">
              <Icon className="size-4 shrink-0 text-gold" aria-hidden />{en ? tenEn : tenVi}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

"use client";
// Chặng 2 — Không gian Cố vấn Kinh doanh (/co-van-kinh-doanh): Cẩm nang · Hỏi quyết định · Khi góp vốn · Sổ nháp.
import { useState } from "react";
import { ArrowUpRight, Briefcase, Compass, Dices, LockKeyhole, Users } from "lucide-react";
import Link from "@/components/khung/Lien";
import type { DoiTacBanCo, MatBangBanCo } from "@/lib/ma-hoa-ban-co";
import { cn } from "@/lib/utils";
import { BanCoMaHoaE2EE } from "./BanCoMaHoaE2EE";
import { CamNangKinhDoanh } from "./CamNangKinhDoanh";
import { CongCoVanTamTai } from "./CongCoVanTamTai";
import { SuVuTucThoi } from "./SuVuTucThoi";
import { chuSuVu } from "@/lib/chu/co-van-su-vu";
import { GopVon } from "@/components/doanh-chu/GopVon";
import { useNgonNgu } from "@/components/khung/NgonNgu";

type TabKinhDoanh = "quyet_dinh" | "cam_nang" | "su_vu" | "gop_von" | "ban_co_e2ee";

export function KhungCoVanKinhDoanh() {
  const { ngonNgu } = useNgonNgu();
  const en = ngonNgu === "en";
  const c = chuSuVu(ngonNgu);
  const [tab, setTab] = useState<TabKinhDoanh>(en ? "quyet_dinh" : "cam_nang");
  const [dsChuyenSang, setDsChuyenSang] = useState<DoiTacBanCo[] | null>(null);
  const [mbChuyenSang, setMbChuyenSang] = useState<MatBangBanCo[] | null>(null);

  return (
    <div className="space-y-6" data-testid="khung-co-van-kinh-doanh">
      <div className="flex flex-wrap gap-2 border-b border-line/70 pb-3" role="tablist" aria-label={en ? "Business Advisor workspace" : "Không gian Cố vấn Kinh doanh"}>
        {!en && (
          <button
            type="button"
            role="tab"
            aria-selected={tab === "cam_nang"}
            data-testid="tab-cvkd-cam-nang"
            onClick={() => setTab("cam_nang")}
            className={cn(
              "inline-flex min-h-10 items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-colors",
              tab === "cam_nang" ? "border-gold bg-gold/15 text-gold" : "border-line text-fg-muted hover:text-fg",
            )}
          >
            <Compass className="size-4" aria-hidden /> Mở rộng, Mặt bằng &amp; Bài trí (5 Trụ)
          </button>
        )}
        <button
          type="button"
          role="tab"
          aria-selected={tab === "quyet_dinh"}
          data-testid="tab-cvkd-quyet-dinh"
          onClick={() => setTab("quyet_dinh")}
          className={cn(
            "inline-flex min-h-10 items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-colors",
            tab === "quyet_dinh" ? "border-gold bg-gold/15 text-gold" : "border-line text-fg-muted hover:text-fg",
          )}
        >
          <Briefcase className="size-4" aria-hidden /> {en ? "Ask a business decision" : "Hỏi Quyết định Kinh doanh"}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "su_vu"}
          data-testid="tab-cvkd-su-vu"
          onClick={() => setTab("su_vu")}
          className={cn(
            "inline-flex min-h-10 items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-colors",
            tab === "su_vu" ? "border-gold bg-gold/15 text-gold" : "border-line text-fg-muted hover:text-fg",
          )}
        >
          <Dices className="size-4" aria-hidden /> {c.tab}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "gop_von"}
          data-testid="tab-cvkd-gop-von"
          onClick={() => setTab("gop_von")}
          className={cn(
            "inline-flex min-h-10 items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-colors",
            tab === "gop_von" ? "border-gold bg-gold/15 text-gold" : "border-line text-fg-muted hover:text-fg",
          )}
        >
          <Users className="size-4" aria-hidden /> {en ? "Co-founder roles (2–4)" : "Khi góp vốn (2–4 người)"}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "ban_co_e2ee"}
          data-testid="tab-cvkd-ban-co-e2ee"
          onClick={() => setTab("ban_co_e2ee")}
          className={cn(
            "inline-flex min-h-10 items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-colors",
            tab === "ban_co_e2ee" ? "border-gold bg-gold/15 text-gold" : "border-line text-fg-muted hover:text-fg",
          )}
        >
          <LockKeyhole className="size-4" aria-hidden /> {en ? "Local partner & premises notes" : "Sổ nháp đối tác & mặt bằng"}
        </button>
      </div>

      {!en && tab === "cam_nang" && <CamNangKinhDoanh matBangTuBanCo={mbChuyenSang} />}
      {tab === "quyet_dinh" && <CongCoVanTamTai macDinhCheDo="kinh_doanh" />}
      {tab === "su_vu" && <SuVuTucThoi />}
      {tab === "gop_von" && <GopVon key={dsChuyenSang ? "so" : "moi"} tuSoNhap={dsChuyenSang} />}
      {tab === "ban_co_e2ee" && (
        <BanCoMaHoaE2EE
          onChuyenSangGopVon={(ds) => {
            setDsChuyenSang(ds);
            setTab("gop_von");
          }}
          onChuyenSangCamNang={en ? undefined : (mb) => {
            setMbChuyenSang(mb);
            setTab("cam_nang");
          }}
        />
      )}

      {/* CẦU NỐI TÁI SỬ DỤNG CÔNG CỤ ĐIỀU HÀNH CHUYÊN SÂU ĐÃ CÓ (chỉ hiện bản Việt vì /quan-ly-nhan-su chưa mở EN) */}
      {!en && (
        <div className="grid grid-cols-1 gap-3 border-t border-line/70 pt-6 sm:grid-cols-3">
          <Link href="/quan-ly-nhan-su" className="rounded-xl border border-line/70 bg-surface/30 p-3.5 text-xs hover:border-gold/50">
            <p className="flex items-center justify-between font-semibold text-fg">
              <span>Bản đồ Đội ngũ 1–8 nhân sự</span>
              <ArrowUpRight className="size-3.5 text-gold" />
            </p>
            <p className="mt-1 text-fg-muted">Phối hợp giao tiếp 2 chiều &amp; kế hoạch 30 ngày cho đội nhóm.</p>
          </Link>
          <Link href="/quan-ly-nhan-su#lich-12-thang" className="rounded-xl border border-line/70 bg-surface/30 p-3.5 text-xs hover:border-gold/50">
            <p className="flex items-center justify-between font-semibold text-fg">
              <span>Lịch Quyết Định 12 Tháng</span>
              <ArrowUpRight className="size-3.5 text-gold" />
            </p>
            <p className="mt-1 text-fg-muted">Chọn tháng mở rộng, ký kết hay phòng thủ dòng tiền.</p>
          </Link>
          <Link href="/quan-ly-nhan-su#mat-bang" className="rounded-xl border border-line/70 bg-surface/30 p-3.5 text-xs hover:border-gold/50">
            <p className="flex items-center justify-between font-semibold text-fg">
              <span>Chấm Mặt Bằng &amp; Ngày Khai Trương</span>
              <ArrowUpRight className="size-3.5 text-gold" />
            </p>
            <p className="mt-1 text-fg-muted">Đặt vị trí quầy thu ngân, bàn chủ cơ sở &amp; chọn 5 ngày khai trương.</p>
          </Link>
        </div>
      )}
    </div>
  );
}

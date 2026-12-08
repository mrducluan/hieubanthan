"use client";
// BT-UI (2026-11-10): thêm "Bảy cách nhìn về bạn" (mỗi môn một câu riêng + còn thiếu gì), "Đang dang dở", "Điều bạn đã xác nhận".
// QH-BT — /ban-than là TRANG CỦA TÔI để quay lại mỗi ngày (khâu QUAY LẠI + MỜI): danh tính gọn, nhịp hôm nay → năm,
// tóm tắt Bản đồ con số (chương nào còn khoá), ký ức, nhiệm vụ Sao, lối tắt. KHÔNG lặp bài đọc — bốn thẻ số, chân dung,
// chiều sâu, hỏi đáp nằm ở /than-so (cửa vào + bài đọc). Người chưa có hồ sơ nhập ở đây rồi sang /than-so xem hé lộ.
import { useEffect, useState } from "react";
import Link from "@/components/khung/Lien";
import { useRouter } from "next/navigation";
import { ArrowRight, BookOpen, CalendarCheck, CalendarRange, Compass, HeartHandshake, History, MessageCircle, Pencil, Sun, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useChuChung } from "@/components/cms/ChuChung";
import { Card } from "@/components/ui/card";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { NhapHoSo } from "@/components/hoso/NhapHoSo";
import { KhungTai, TieuDeMuc } from "@/components/khung/TieuDe";
import { ChiaSeTheHoSo } from "@/components/chia-se/ChiaSeTheHoSo";
import { KhungTheBanDo } from "@/components/chia-se/NutTheBanDo";
import { BayCachNhin } from "@/components/ban-than/BayCachNhin";
import { DangDangDo } from "@/components/ban-than/DangDangDo";
import { DieuDaXacNhan } from "@/components/ban-than/DieuDaXacNhan";
import { TheDanhTinh } from "@/components/than-so/TheDanhTinh";
import { NhipHienTai } from "@/components/than-so/NhipHienTai";
import { NhipCaNhan } from "@/components/than-so/NhipCaNhan";
import { BanDoTomTat } from "@/components/than-so/BanDoTomTat";
import { useBaiDoc } from "@/lib/bai-doc";
import { tenGoi, useHoSo } from "@/lib/hoso";
import { useGiaDinh } from "@/lib/gia-dinh";
import { useKyUc } from "@/lib/ky-uc";
import { useQuyUocDD } from "@/lib/quy-uoc-dd";
import { ghi } from "@/lib/do-luong";
import { NhiemVuSao } from "@/components/sao/NhiemVuSao";
import { HuyHieu, TomTatHuyHieu } from "@/components/khung/HuyHieu";
import { TongKetThang } from "@/components/khung/TongKetThang";
import { DongHoiVien } from "@/components/sao/DongHoiVien";
import { coTaiKhoan } from "@/lib/supabase/trinh-duyet";

const KHOA_LAN_GHE = "hbt.ban_than_lan_ghe";

/** Đo khâu QUAY LẠI: lần đầu / quay lại sau bao nhiêu ngày — chỉ ngày ghé gần nhất lưu trên máy, không gửi ngày. */
function useDoLanGhe(sanSang: boolean) {
  useEffect(() => {
    if (!sanSang) return;
    const homNay = new Date(); homNay.setHours(0, 0, 0, 0);
    let truoc: number | null = null;
    try { const v = Number(localStorage.getItem(KHOA_LAN_GHE)); truoc = v > 0 ? v : null; localStorage.setItem(KHOA_LAN_GHE, String(homNay.getTime())); } catch { /* riêng tư */ }
    if (truoc === null) ghi("hub_viewed", { kind: "lan_dau" });
    else ghi("hub_viewed", { kind: "quay_lai", so_ngay: Math.max(0, Math.round((homNay.getTime() - truoc) / 86_400_000)) });
  }, [sanSang]);
}

export function BanThan() {
  const hoSo = useHoSo();
  const giaDinh = useGiaDinh();
  const router = useRouter();
  const [suaMo, setSuaMo] = useState(false);
  const [matSau, setMatSau] = useState(false);   // thẻ hai mặt: mặt sau = thẻ "5 mảnh ghép"
  const { kq, loi, thuLai } = useBaiDoc(hoSo);
  const quyUoc = useQuyUocDD();
  const kyUc = useKyUc();
  const cc = useChuChung();
  useDoLanGhe(Boolean(kq));

  if (hoSo === undefined) return <KhungTai />;

  if (hoSo === null) {
    return (
      <div className="mx-auto max-w-lg">
        <TieuDeMuc cap={1} nho="Hồ sơ bản thân" lon="Bắt đầu bằng tên và ngày sinh"
          mo_ta="Nhập một lần — dùng cho thần số, hợp đôi và cả bốn mảng huyền học." />
        <Card><NhapHoSo onXong={() => router.push("/than-so?moi=1")} /></Card>
      </div>
    );
  }

  if (loi) {
    return (
      <Card className="mx-auto max-w-lg text-center">
        <p className="text-cinnabar">{loi}</p>
        <Button className="mt-4" variant="secondary" onClick={thuLai}>{cc("loi.thu_lai")}</Button>
      </Card>
    );
  }
  if (!kq) return <KhungTai />;

  return (
    <div className="space-y-12">
      {/* BT-UI: lời chào trải hết bề ngang; dưới là hai cột CAO BẰNG NHAU — thẻ danh tính (chia sẻ + QR ngay trên thẻ) và
          cột lối đi (bài đọc, bốn ô việc hay làm, huy hiệu) tự giãn cho kín, không còn khoảng trống hai đầu. */}
      <section aria-labelledby="muc-chao">
        <p className="eyebrow">Bản thân</p>
        <h1 id="muc-chao" className="mt-2 text-4xl">Chào {tenGoi(hoSo)}</h1>
        <p className="mt-2 max-w-2xl text-fg-muted">Nhịp của bạn hôm nay, tháng này và năm nay — mỗi lần quay lại có điều mới để đặt trọng tâm.</p>
        <div className="mt-6 grid gap-4 lg:grid-cols-2 lg:items-stretch">
          <TheDanhTinh kq={kq} tenHienThi={hoSo.ho_ten} className="h-full"
            chan={<ChiaSeTheHoSo hoSo={hoSo} soDuongDoi={kq.cac_vi_tri[0]?.gia_tri} matSauMo={matSau} onMatSau={() => setMatSau(true)} />} />
          <div className="flex flex-col gap-3" data-testid="ban-than-loi-di">
            <Link href="/than-so" className="glass group flex items-center justify-between gap-3 rounded-2xl p-5 hover:border-jade/50" data-testid="mo-bai-doc">
              <span className="flex items-start gap-3">
                <span className="the-tot mt-0.5 grid size-9 shrink-0 place-items-center rounded-xl border text-[rgb(var(--tot-chu))]" aria-hidden>
                  <BookOpen className="size-4" />
                </span>
                <span>
                  <span className="block font-serif text-lg font-medium text-fg">Bài đọc đầy đủ</span>
                  <span className="mt-1 block text-sm text-fg-muted">Ý nghĩa và kiểm chứng từng số, chân dung bốn mặt, dải đời, biểu đồ ngày sinh, hỏi đáp</span>
                </span>
              </span>
              <ArrowRight className="size-5 shrink-0 text-[rgb(var(--tot-chu))] transition-transform group-hover:translate-x-1" aria-hidden />
            </Link>
            <div className="grid flex-1 grid-cols-2 gap-3 [grid-auto-rows:1fr]">
              {[
                { href: "/hop-doi", Icon: HeartHandshake, ten: "Xem hợp đôi", mo: "Bạn và người ấy hợp nhau ở đâu", the: "border-[rgb(var(--chuy)/0.55)] hover:border-cinnabar", icon: "the-chuy text-[rgb(var(--chuy-chu))]" },
                { href: "/hom-nay", Icon: Sun, ten: "Hôm nay của bạn", mo: "Thẻ ngày và ba lá của riêng bạn", the: "hover:border-gold/50", icon: "border-gold/40 bg-gold/10 text-gold" },
                { href: "/thoi-gian-toi", Icon: CalendarRange, ten: "Thời gian tới", mo: "Ba tháng tới và cả năm của riêng bạn", the: "hover:border-moon/50", icon: "border-moon/40 bg-moon/10 text-moon" },
              ].map(({ href, Icon, ten, mo, the, icon }) => (
                <Link key={href} href={href}
                  className={`glass group flex flex-col justify-center rounded-2xl p-4 transition-colors ${the}`}>
                  <span className="flex items-center gap-2.5 font-medium text-fg">
                    <span className={`grid size-9 shrink-0 place-items-center rounded-xl border ${icon}`} aria-hidden><Icon className="size-4" /></span>
                    <span>{ten}</span>
                  </span>
                  <span className="mt-2 text-sm text-fg-muted">{mo}</span>
                </Link>
              ))}
              <button type="button" onClick={() => setSuaMo(true)} data-testid="sua-ho-so"
                className="glass flex flex-col justify-center rounded-2xl p-4 text-left transition-colors hover:border-jade/50">
                <span className="flex items-center gap-2.5 font-medium text-fg">
                  <span className="grid size-9 shrink-0 place-items-center rounded-xl border border-jade/35 bg-jade/10 text-jade" aria-hidden><Pencil className="size-4" /></span>
                  <span>Sửa hồ sơ</span>
                </span>
                <span className="mt-2 text-sm text-fg-muted">Tên, ngày giờ sinh, nơi sinh</span>
              </button>
              {/* GD-MENU: hồ sơ gia đình "Nhà Tôi" — hàng riêng kính nổi, hiện số người đã thêm (đọc kho trên máy). */}
              <Link href="/gia-dinh" data-testid="loi-gia-dinh" onClick={() => ghi("cross_cta_clicked", { tu: "ban_than", den: "gia_dinh", ca_nhan: 1 })}
                className="glass group col-span-2 flex items-center justify-between gap-3 rounded-2xl border-[rgb(var(--tot)/0.6)] p-4 transition-colors hover:border-jade">
                <span className="flex items-start gap-3">
                  <span className="the-tot mt-0.5 grid size-9 shrink-0 place-items-center rounded-xl border text-[rgb(var(--tot-chu))]" aria-hidden>
                    <Users className="size-4" />
                  </span>
                  <span>
                    <span className="flex flex-wrap items-center gap-2 font-medium text-fg">Nhà Tôi
                      <span className="the-tot rounded-full border px-2.5 py-0.5 text-xs font-semibold text-[rgb(var(--tot-chu))]" data-testid="loi-gia-dinh-so">
                        {giaDinh?.length ? `Đã có ${giaDinh.length} người` : "Thêm người nhà"}
                      </span>
                    </span>
                    <span className="mt-1 block text-sm text-fg-muted">
                      {giaDinh?.length ? "Năm nay cả nhà cần để ý gì, tuổi ai hợp ai, năm năm tới của nhà" : "Chỉ cần năm sinh: năm nay cả nhà cần để ý gì, tuổi ai hợp ai"}
                    </span>
                  </span>
                </span>
                <ArrowRight className="size-5 shrink-0 text-[rgb(var(--tot-chu))] transition-transform group-hover:translate-x-1" aria-hidden />
              </Link>
            </div>
            {/* Trục 2 UX: một dòng huy hiệu gần đầu trang (mục đầy đủ ở cuối trang). KV-THANG: hạng hội viên (riêng tư) cạnh đó. */}
            <div className="flex flex-wrap gap-2 empty:hidden">
              <TomTatHuyHieu taiBanThan />
              <DongHoiVien />
            </div>
          </div>
        </div>
        {/* Mặt sau của thẻ: "5 mảnh ghép làm nên tôi" — khung tạo thẻ trải hết bề ngang để thẻ không bị bó trong cột hẹp. */}
        {matSau && <div className="mt-4" data-testid="khung-mat-sau"><KhungTheBanDo hoSo={hoSo} tu="ban_than" /></div>}
      </section>

      {/* BT-UI: bảy môn, mỗi môn một câu riêng + còn thiếu gì; rồi việc đang dang dở trên máy này. */}
      <BayCachNhin hoSo={hoSo} quyUoc={quyUoc} onSua={() => setSuaMo(true)} />
      <DangDangDo />

      <section aria-labelledby="muc-nhip">
        <TieuDeMuc id="muc-nhip" nho="Nhịp hiện tại" lon="Giai đoạn này của bạn"
          mo_ta="Chủ đề của ngày, tháng và năm cá nhân — không phải dự báo sự kiện, mà là gợi ý để bạn đặt trọng tâm." />
        {/* NHIP-1: ngày, tháng tới, năm cá nhân còn bao nhiêu ngày, năm tới — lý do quay lại mỗi ngày/tháng. */}
        {/* Tháng này + năm này (kèm hợp để / để ý) một lần ở NhipHienTai; NhipCaNhan gọn chỉ thêm tháng tới, năm tới. */}
        <NhipHienTai kq={kq} />
        <NhipCaNhan hoSo={hoSo} gon className="mt-4" />
        <Link href="/hom-nay" className="glass mt-3 flex items-center justify-between gap-3 rounded-2xl border-gold/40 px-5 py-4 hover:border-gold"
          data-testid="lien-ket-hom-nay">
          <span className="flex items-center gap-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-xl border border-gold/40 bg-gold/10 text-gold" aria-hidden><Sun className="size-4" /></span>
            <span><span className="block font-medium text-fg">Hôm nay của bạn</span>
              <span className="text-sm text-fg-muted">Ngày cá nhân, âm lịch, giờ tốt và điều bạn định làm hôm nay — mỗi ngày một thẻ mới</span></span>
          </span>
          <ArrowRight className="size-5 shrink-0 text-gold" aria-hidden />
        </Link>
      </section>

      {/* KV-THANG: tháng trước của tôi (đọc nhật ký tài khoản / máy, không ghi lượt ghé) — Bản thân đã có nhịp tháng này ở trên. */}
      <TongKetThang hoSo={hoSo} homNay={new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh" }).format(new Date())} noi="ban_than" />

      <BanDoTomTat hoSo={hoSo} quyUoc={quyUoc} />

      <DieuDaXacNhan />

      {kyUc.dangNhap && kyUc.ds.length > 0 && (
        <Link href="/than-so#hoi" className="glass flex items-center justify-between gap-3 rounded-2xl p-5 hover:border-gold/50" data-testid="ban-than-ky-uc">
          <span className="flex items-center gap-3">
            <History className="size-5 text-gold" aria-hidden />
            <span><span className="block font-medium">Lần trước bạn băn khoăn {kyUc.ds.length} điều</span>
              <span className="text-sm text-fg-muted">Xem lại và hỏi tiếp trong bài đọc</span></span>
          </span>
          <ArrowRight className="size-5 shrink-0 text-gold" aria-hidden />
        </Link>
      )}

      {/* SAO-HH: huy hiệu thành tựu — máy chủ (đăng nhập) + máy này; không mua bán, không đổi ra Sao. */}
      <HuyHieu />

      {/* SAO-3: Lưu hồ sơ · Hỏi 3 câu · Mời 1 bạn → nhận Sao (tự ẩn khi chưa bật tài khoản / công tắc tắt với khách). */}
      <NhiemVuSao />

      {/* Lối phụ (các môn đã có ô riêng ở "Bảy cách nhìn"): hỏi đáp, ngày tốt, bài đã lưu. */}
      <nav aria-label="Đi tiếp" className="flex flex-wrap gap-x-5 gap-y-2 text-sm" data-testid="ban-than-loi-phu">
        <Link href="/than-so#hoi" className="inline-flex items-center gap-1.5 text-fg-muted underline-offset-4 hover:text-gold hover:underline"><MessageCircle className="size-4" aria-hidden /> Hỏi điều bạn băn khoăn</Link>
        <Link href="/xem-ngay-tot" className="inline-flex items-center gap-1.5 text-fg-muted underline-offset-4 hover:text-gold hover:underline"><CalendarCheck className="size-4" aria-hidden /> Xem ngày tốt</Link>
        <Link href="/huyen-hoc" className="inline-flex items-center gap-1.5 text-fg-muted underline-offset-4 hover:text-gold hover:underline"><Compass className="size-4" aria-hidden /> Tất cả công cụ Huyền học</Link>
        {/* Chưa bật tài khoản thì trang bài đã lưu chỉ báo "chưa mở" → không hiện link (ngõ cụt). */}
        {coTaiKhoan() && (
          <Link href="/ban-than/bai-da-luu" className="text-fg-muted underline-offset-4 hover:text-gold hover:underline" data-testid="lien-ket-bai-da-luu">
            Bài luận đã lưu trong tài khoản →
          </Link>
        )}
      </nav>

      <Sheet open={suaMo} onOpenChange={setSuaMo}>
        <SheetContent title="Sửa hồ sơ" description="Thay đổi được lưu trên máy của bạn.">
          <NhapHoSo macDinh={hoSo} nutGui="Lưu hồ sơ" onXong={() => setSuaMo(false)} />
        </SheetContent>
      </Sheet>
    </div>
  );
}

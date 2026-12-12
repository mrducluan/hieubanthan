// HL-1 — khối nổi bật thứ hai ở trang chủ (ngay dưới hồ sơ thần số): hoàng lịch hôm nay dựng sẵn ở máy chủ.
// Phần "tuổi bạn" chạy ở trình duyệt từ hồ sơ trên máy (TuoiHomNay).
import Link from "@/components/khung/Lien";
import { ArrowRight, CalendarDays, Clock } from "lucide-react";
import { homNayVN, ngayTotCongKhai } from "@/lib/hoang-lich";
import { chuLichMayChu } from "@/lib/en/lich";
import { duongTheo } from "@/lib/duong-en";
import { dinhNgay } from "@/lib/dinh-dang";
import { tenTheo } from "@/lib/ten-hien";
import { TuoiHomNay } from "./TuoiHomNay";
import { VongGio } from "./VongGio";

export async function NgayTotTrangChu({ className = "" }: { className?: string }) {
  const iso = homNayVN();
  const [d, { en, ma }] = await Promise.all([ngayTotCongKhai(iso), chuLichMayChu()]);
  if (!d) return null;
  const ten = tenTheo(null, en);
  const duong = (p: string) => duongTheo(en ? "en" : "vi", p);
  const lienKetTuoi = en
    ? ([
        ["/thoi-gian-toi", "Your year ahead"],
        ["/nam", "By birth year"],
        ["/xem-tuoi-lam-nha", "House-building & wedding age"],
        ["/phong-thuy/huong-xau-nam", "Annual afflictions"],
        ["/tuoi-xong-dat", "First-footer custom"],
        ["/xem-sao-han", "Yearly star by age"],
      ] as const)
    : ([
        ["/thoi-gian-toi", "Thời gian tới của bạn"],
        ["/nam", "Xem theo năm"],
        ["/xem-tuoi-lam-nha", "Tuổi làm nhà, cưới hỏi"],
        ["/phong-thuy/huong-xau-nam", "Hướng xấu năm nay"],
        ["/tuoi-xong-dat", "Tuổi xông đất Tết"],
        ["/xem-sao-han", "Sao hạn theo tuổi"],
      ] as const);
  return (
    <section aria-labelledby="ngay-tot-hom-nay" className={`bau-troi p-5 sm:p-7 ${className}`} data-testid="ngay-tot-trang-chu">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="eyebrow flex items-center gap-2 !text-xs !text-fg-muted">
            <CalendarDays className="size-3.5 text-gold" aria-hidden /> {en ? "Today's almanac" : "Hoàng lịch hôm nay"}
          </p>
          <h2 id="ngay-tot-hom-nay" className="mt-2 text-2xl sm:text-3xl">
            {en
              ? `Is ${dinhNgay(d.ngay, ma, "ngay_thang")} a favorable day?`
              : `Hôm nay ${d.ngay.split("-").reverse().slice(0, 2).join("/")} có phải ngày tốt?`}
          </h2>
          <p className="mt-1 text-sm text-fg-muted">
            {en ? `${d.thu} · Lunar ${d.am.chu} · ${d.can_chi.ngay} day` : `${d.thu} · âm lịch ${d.am.chu} · ngày ${d.can_chi.ngay}`}
          </p>
        </div>
        <span className={`rounded-full border px-3 py-1 text-sm font-semibold ${d.hoang_dao ? "the-tot text-[rgb(var(--tot-chu))]" : "border-moon/50 bg-moon/10 text-moon"}`}>
          {en ? (d.hoang_dao ? "Yellow Path" : "Black Path") : (d.hoang_dao ? "Hoàng đạo" : "Hắc đạo")} · {d.than.ten}
        </span>
      </div>
      {/* UI-HERO: vòng giờ to ở cột phải (căn giữa theo chiều dọc), chữ + giờ tốt + lối đi tiếp ở cột trái → không
          còn khoảng trống dưới cột chữ. Điện thoại: vòng giờ ngay sau tiêu đề. */}
      <div className="mt-5 grid items-center gap-6 md:grid-cols-[1fr_auto] md:gap-8">
        <div className="order-2 space-y-3 text-sm md:order-1">
          <p>
            {en
              ? <><span className="text-fg-muted">Day Officer:</span> <b>{d.truc.ten}</b> — {d.truc.y}; suits {d.truc.hop}.</>
              : <><span className="text-fg-muted">Trực</span> <b>{d.truc.ten}</b> — {d.truc.y}; hợp {d.truc.hop}.</>}
          </p>
          <p><span className="font-semibold text-[rgb(var(--tot-chu))]">{en ? "Favorable:" : "Nên:"}</span> {d.nghi.slice(0, 5).map((x) => x.ten).join(", ") || (en ? "none specifically noted" : "sách không ghi riêng")}</p>
          <p><span className="font-semibold text-[rgb(var(--chuy-chu))]">{en ? "Avoid:" : "Kiêng:"}</span> {d.ky.slice(0, 4).map((x) => x.ten).join(", ") || (en ? "none specifically noted" : "sách không ghi riêng")}</p>
          <p className="text-fg-muted">
            {en ? "Clashes with " : "Xung tuổi "}<b className="text-[rgb(var(--chuy-chu))]">{d.xung_tuoi.ten}</b>{d.ky_dan_gian.length ? ` · ${d.ky_dan_gian.map((k) => k.ten).join(", ")}` : ""}
          </p>
          <TuoiHomNay iso={iso} />
          <div className="pt-1">
            <p className="inline-flex items-center gap-1.5 text-fg-muted"><Clock className="size-4 text-[rgb(var(--tot-chu))]" aria-hidden />{en ? "Auspicious hours" : "Giờ hoàng đạo"}</p>
            <ul className="mt-2 grid grid-cols-2 gap-1.5 sm:grid-cols-3">
              {d.gio_hoang_dao.map((g) => (
                <li key={g.chi} className="the-tot rounded-xl border px-2.5 py-1.5"><b className="text-[rgb(var(--tot-chu))]">{ten("chi", g.chi)}</b>{" "}
                  <span className="text-xs text-fg-muted">{g.khung}</span></li>
              ))}
            </ul>
          </div>
          <Link href={duong("/xem-ngay-tot")} className="inline-flex items-center gap-1.5 pt-1 font-semibold text-gold hover:underline">
            {en ? "See full details & find favorable dates for your plans" : "Xem đầy đủ & tìm ngày đẹp cho việc của bạn"} <ArrowRight className="size-4" aria-hidden />
          </Link>
          <p className="flex flex-wrap gap-2" data-testid="lien-ket-tuoi">
            {lienKetTuoi.map(([h, t]) => (
              <Link key={h} href={duong(h)} className="vung-cham rounded-full border border-line/70 px-3 py-1 text-fg-muted hover:border-gold/50 hover:text-fg">{t}</Link>
            ))}
          </p>
        </div>
        <div className="order-1 flex justify-center md:order-2">
          <div className="relative">
            <div className="pointer-events-none absolute inset-[12%] rounded-full bg-jade/15 blur-3xl" aria-hidden />
            <VongGio gio={d.gio} laHomNay ngay={d.ngay} hoangDao={d.hoang_dao} tieuDe={d.than.ten} phuDe={en ? "LUCKY HOURS" : "GIỜ TỐT"} tamGioHienTai
              className="relative w-[17rem] sm:w-[20rem] lg:w-[23rem]" />
          </div>
        </div>
      </div>
    </section>
  );
}

"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "@/components/khung/Lien";
import { HeartHandshake, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NhapHoSo } from "@/components/hoso/NhapHoSo";
import { KhungTai } from "@/components/khung/TieuDe";
import { KetQuaHopDoi, type KetQuaHopDoiT } from "@/components/hop-doi/KetQuaHopDoi";
import { TheChiaSeHopDoi } from "@/components/hop-doi/TheChiaSeHopDoi";
import { NutChiaSe } from "@/components/chia-se/NutChiaSe";
import { MocDocXong } from "@/components/khung/CuoiBaiDoc";
import { CuoiPhanXem } from "@/components/cta/CuoiPhanXem";
import { GopY } from "@/components/khung/GopY";
import { postJson } from "@/lib/goi-api";
import { hoTenList, ngayHopLe, tenGoi, useHoSo } from "@/lib/hoso";
import { useQuyUocDD } from "@/lib/quy-uoc-dd";
import { cn } from "@/lib/utils";
import { batDauDoc, ghi } from "@/lib/do-luong";
import { LoiDan, TieuDeTrang, useChu, useDauCms } from "@/components/cms/DauCms";
import { useDuong, useNgonNgu } from "@/components/khung/NgonNgu";

// Loại quan hệ — engine luận theo từng vai (người yêu / bạn bè / đồng nghiệp / sếp / gia đình).
const QUAN_HE = [
  { ma: "nguoi_yeu", ten: "Người yêu", en: "Partner" },
  { ma: "ban_be", ten: "Bạn bè", en: "Friend" },
  { ma: "dong_nghiep", ten: "Đồng nghiệp", en: "Coworker" },
  { ma: "sep", ten: "Sếp", en: "Manager" },
  { ma: "gia_dinh", ten: "Gia đình", en: "Family" },
] as const;
type MaQuanHe = (typeof QUAN_HE)[number]["ma"];

export function HopDoi({ dichVu }: { /** UX-TD: dịch vụ trả tiền đang mở (đọc ở máy chủ) — chưa mở thì không mời. */ dichVu?: { hoiVien: boolean; chuyenGia: boolean } } = {}) {
  const hoSo = useHoSo();
  const quyUoc = useQuyUocDD();   // TS-V3: cùng cách cộng Đường đời đã chọn ở /than-so
  const router = useRouter();
  const { ngonNgu } = useNgonNgu();
  const dg = useDuong();
  const en = ngonNgu === "en";
  const [ten, setTen] = useState("");
  const [ngay, setNgay] = useState("");
  const [thang, setThang] = useState("");
  const [nam, setNam] = useState("");
  const [quanHe, setQuanHe] = useState<MaQuanHe>("nguoi_yeu");
  const [kq, setKq] = useState<KetQuaHopDoiT | null>(null);
  const [loi, setLoi] = useState<string | null>(null);
  const [dang, setDang] = useState(false);
  const dauCms = useDauCms(), c = useChu();
  const thangRef = useRef<HTMLInputElement>(null);
  const namRef = useRef<HTMLInputElement>(null);

  // Link gợi mở mang sẵn quan hệ (vd /hop-doi?quan_he=dong_nghiep) → chọn đúng ô; mã lạ thì giữ mặc định.
  useEffect(() => {
    const ma = new URLSearchParams(window.location.search).get("quan_he");
    const q = QUAN_HE.find((x) => x.ma === ma);
    if (q) setQuanHe(q.ma);
  }, []);

  // Lúc chờ hồ sơ vẫn có <h1> trong HTML phía máy chủ (SEO).
  if (hoSo === undefined) return <div className="mx-auto max-w-lg"><TieuDeTrang nho={c("dau.nhan_tren")} lon={c("dau.dang_tai")} /><KhungTai /></div>;
  if (hoSo === null) {
    return (
      <div className="mx-auto max-w-lg">
        <TieuDeTrang nho={c("dau.nhan_tren")} lon={c("dau.chua_ho_so")} mo_ta={c("dau.chua_ho_so_dan")} />
        <Card><NhapHoSo nutGui={en ? "Continue" : "Tiếp tục"} onXong={() => router.refresh()} /></Card>
      </div>
    );
  }

  const chiSo = (v: string, max: number) => v.replace(/\D/g, "").slice(0, max);
  const tenVai = (ma: MaQuanHe) => { const q = QUAN_HE.find((x) => x.ma === ma); return en ? (q?.en ?? "relationship") : (q?.ten ?? "quan hệ"); };

  async function xem(e: React.FormEvent) {
    e.preventDefault();
    if (!hoSo) return;
    const d = Number(ngay), m = Number(thang), y = Number(nam);
    if (!ngay && !thang && !nam) { setLoi(en ? "Enter the other person's birth date." : "Nhập ngày sinh người ấy."); return; }
    if (!(nam.length === 4 && ngayHopLe(d, m, y)) || y < 1900 || Date.UTC(y, m - 1, d) > Date.now()) {
      setLoi(en ? "That birth date looks invalid — please check day, month, and year." : "Ngày sinh người ấy chưa đúng — kiểm tra lại ngày, tháng, năm."); return;
    }
    setLoi(null); setDang(true);
    try {
      setKq(await postJson<KetQuaHopDoiT>("/api/thanso/hop-doi", {
        a: { ho_ten: hoTenList(hoSo), ngay: hoSo.ngay, thang: hoSo.thang, nam: hoSo.nam },
        b: { ...(ten.trim() ? { ho_ten: [ten.trim()] } : {}), ngay: d, thang: m, nam: y },
        quan_he: quanHe, quy_uoc_duong_doi: quyUoc,
      }));
      ghi("compatibility_created", { kind: "truc_tiep", quan_he: quanHe });
      batDauDoc("hopdoi", { quan_he: quanHe });
    } catch (e2) {
      setLoi(e2 instanceof Error ? e2.message : (en ? "Could not compute this right now." : "Chưa tính được lúc này."));
    } finally {
      setDang(false);
    }
  }

  const linkMoi = (ma: string) => {
    const goc = dg(`/hop-doi/${ma}`);
    return quanHe === "nguoi_yeu" ? goc : `${goc}?qh=${quanHe}`;
  };

  return (
    <div className="space-y-12">
      <header>
        <p className="eyebrow">{en ? "Compatibility" : "Hợp đôi"}</p>
        <h1 className="mt-2 text-4xl sm:text-5xl">{en ? "Two people, two numbers" : (dauCms.h1 ?? "Hai người, hai con số")}</h1>
        <LoiDan macDinh={en ? (
          <>
            Numerology does not grade relationships as a match or mismatch. Pick the role you share — partner, friend, coworker, manager, or family — to see how each person shows up, where you flow, where friction arises, and one habit worth trying together.
          </>
        ) : (
          <>
            Thần số không chấm điểm “hợp” hay “khắc”. Chọn người ấy là ai với bạn — người yêu, bạn bè, đồng nghiệp, sếp hay người thân —
            để xem mỗi người hiện ra thế nào trong vai đó, chỗ dễ hoà, chỗ dễ va, và một việc nên cùng làm.
          </>
        )} />
        {/* Trục 2 UX: Tử vi "Xem lá số 2 người" có điểm tham khảo (HN-2N) — nói rõ hai mảng khác nhau, trỏ sang. */}
        <p className="mt-2 text-sm">
          <Link href={dg("/tu-vi#hop-tham")} className="text-gold underline-offset-4 hover:underline" data-testid="link-diem-tu-vi">
            {en ? "Compare two Zi Wei Dou Shu charts instead →" : "Muốn xem điểm tham khảo theo Tử vi →"}
          </Link>
        </p>
      </header>
      {dauCms.khoiTren}

      {!kq && (
        <div className="grid items-start gap-6 lg:grid-cols-[1.2fr_1fr]">
          <Card className="min-w-0">
            <form onSubmit={xem} className="space-y-5" noValidate>
              <fieldset>
                <legend className="text-sm font-medium text-fg-muted">{en ? "Who is this person to you?" : "Người ấy là"}</legend>
                <div className="mt-2 flex flex-wrap gap-2">
                  {QUAN_HE.map((q) => (
                    <button key={q.ma} type="button" onClick={() => setQuanHe(q.ma)} aria-pressed={quanHe === q.ma}
                      data-testid={`quan-he-${q.ma}`}
                      className={cn("rounded-full border px-4 py-1.5 text-sm font-medium transition-colors",
                        quanHe === q.ma ? "btn-primary-v2 border-transparent" : "border-line bg-surface/75 text-fg-muted hover:border-jade/50 hover:text-fg")}>
                      {en ? q.en : q.ten}
                    </button>
                  ))}
                </div>
              </fieldset>
              <div className="space-y-2">
                <Label htmlFor="ten-kia">{en ? "Their name (optional — unlocks 3 extra name-number pairs)" : "Tên người ấy (không bắt buộc — có tên thì so thêm 3 cặp số)"}</Label>
                <Input id="ten-kia" value={ten} maxLength={80} onChange={(e) => setTen(e.target.value)} placeholder={en ? "Example: Alex" : "Ví dụ: Minh"} />
              </div>
              <fieldset className="space-y-2">
                <legend className="text-sm font-medium text-fg-muted">{en ? "Their birth date (Gregorian)" : "Ngày sinh người ấy (dương lịch)"}</legend>
                <div className="grid grid-cols-[1fr_1fr_1.4fr] gap-2">
                  <Input aria-label={en ? "Their birth day" : "Ngày sinh người ấy"} inputMode="numeric" placeholder={en ? "Day" : "Ngày"} value={ngay} className="text-center"
                    onChange={(e) => { const v = chiSo(e.target.value, 2); setNgay(v); if (v.length === 2) thangRef.current?.focus(); }} />
                  <Input ref={thangRef} aria-label={en ? "Their birth month" : "Tháng sinh người ấy"} inputMode="numeric" placeholder={en ? "Month" : "Tháng"} value={thang} className="text-center"
                    onChange={(e) => { const v = chiSo(e.target.value, 2); setThang(v); if (v.length === 2) namRef.current?.focus(); }} />
                  <Input ref={namRef} aria-label={en ? "Their birth year" : "Năm sinh người ấy"} inputMode="numeric" placeholder={en ? "Year" : "Năm"} value={nam} className="text-center"
                    onChange={(e) => setNam(chiSo(e.target.value, 4))} />
                </div>
              </fieldset>
              {loi && <p role="alert" className="rounded-xl bg-cinnabar/10 px-4 py-3 text-sm text-cinnabar">{loi}</p>}
              <Button type="submit" size="lg" className="w-full" disabled={dang}>
                <HeartHandshake aria-hidden /> {dang ? (en ? "Comparing…" : "Đang so…") : (en ? "Compare two people" : "Xem hai người")}
              </Button>
              <p className="text-center text-xs text-fg-faint">
                {en
                  ? "Their birth date is used only for this calculation and is never stored. Please enter it only with their consent."
                  : "Ngày sinh người ấy chỉ dùng để tính, không lưu lại."}
              </p>
            </form>
          </Card>

          <Card className="min-w-0">
            <div className="flex items-center gap-2 text-moon"><Send className="size-4" aria-hidden /><p className="font-serif text-lg text-fg">{en ? "Don't know their birth date?" : "Không biết ngày sinh người ấy?"}</p></div>
            <p className="mb-4 mt-2 text-sm text-fg-muted">
              {en
                ? "Send an invite link — they enter their own birth date privately, and both of you can explore the comparison without sharing birth dates."
                : "Gửi lời mời — người ấy tự nhập ngày sinh của họ, và cả hai cùng thấy kết quả. Tôn trọng dữ liệu của người khác."}
            </p>
            <NutChiaSe loai="invite" hoSo={hoSo} duongDan={linkMoi} nutTao={en ? "Create invite link" : "Tạo link mời"}
              loiNhan={en
                ? `${tenGoi(hoSo)} invited you to compare your numerology numbers together.`
                : `${tenGoi(hoSo)} mời bạn xem hai người hợp nhau thế nào qua con số.`} />
          </Card>
        </div>
      )}

      {kq && (
        <>
          <KetQuaHopDoi kq={kq} tenA={tenGoi(hoSo)} tenB={ten.trim() ? tenGoi({ ho_ten: ten }) : (en ? "Other person" : "Người ấy")} />
          <TheChiaSeHopDoi kq={kq} tenA={tenGoi(hoSo)} tenB={ten.trim() ? tenGoi({ ho_ten: ten }) : (en ? "Other person" : "Người ấy")} />
          <div className="mx-auto max-w-3xl"><MocDocXong moDun="hopdoi" /><GopY moDun="hopdoi" cauHoi={en ? "Did this comparison help you understand the relationship better?" : "Phần so hai người có giúp bạn hiểu mối quan hệ này hơn?"} /></div>
          <div className="mx-auto grid max-w-3xl gap-4 sm:grid-cols-2">
            <Card>
              <p className="font-serif text-lg">{en ? "Invite them to view together" : "Mời người ấy xem cùng"}</p>
              <p className="mb-4 mt-1 text-sm text-fg-muted">
                {en
                  ? `When they open your link, they'll see the ${tenVai(quanHe).toLowerCase()} lens and can enter their own birth date for the two-way view.`
                  : `Người ấy mở link sẽ thấy đúng vai ${tenVai(quanHe).toLowerCase()} bạn chọn và tự nhập ngày sinh để mở góc nhìn 2 chiều.`}
              </p>
              <NutChiaSe loai="invite" hoSo={hoSo} duongDan={linkMoi} nutTao={en ? "Create invite link" : "Tạo link mời"}
                loiNhan={en
                  ? `${tenGoi(hoSo)} invited you to compare your numerology numbers together.`
                  : `${tenGoi(hoSo)} mời bạn xem hai người hợp nhau thế nào qua con số.`} />
            </Card>
            <Card className="flex flex-col justify-between">
              <div>
                <p className="font-serif text-lg">{en ? "Compare with someone else" : "Xem với người khác"}</p>
                <p className="mt-1 text-sm text-fg-muted">{en ? "Friends, coworkers, parents — every bond has its own rhythm." : "Bạn bè, đồng nghiệp, bố mẹ — mỗi mối quan hệ một nhịp riêng."}</p>
              </div>
              <Button variant="secondary" className="mt-4" onClick={() => { setKq(null); setTen(""); setNgay(""); setThang(""); setNam(""); }}>
                {en ? "Compare another person" : "So với người khác"}
              </Button>
            </Card>
          </div>
          <section className="mx-auto max-w-3xl space-y-4" data-testid="hop-doi-mo-rong-bac-1">
            {(kq.quan_he?.ma === "dong_nghiep" || kq.quan_he?.ma === "sep") && (
              <>
                {!en && (
                  <Card className="flex flex-col justify-between gap-3 border-gold/40 sm:flex-row sm:items-center" data-testid="cau-noi-ban-do-doi-ngu">
                    <div>
                      <p className="eyebrow text-gold">Phối hợp cả đội ngũ</p>
                      <p className="mt-1 font-serif text-lg text-fg">Đang quản lý hoặc làm chung nhóm 2–8 người?</p>
                      <p className="mt-1 text-sm text-fg-muted">Xem Bản đồ Đội ngũ để nhìn bức tranh cân bằng 5 hành, sở trường từng người và cách ghép cặp dự án.</p>
                    </div>
                    <Button asChild size="sm" className="shrink-0 self-start sm:self-center">
                      <Link href="/quan-ly-nhan-su">Mở Bản đồ Đội ngũ</Link>
                    </Button>
                  </Card>
                )}
                <p className="rounded-xl border border-line/70 bg-surface/40 px-4 py-3 text-xs leading-relaxed text-fg-muted" data-testid="luu-y-phap-ly-cong-viec">
                  {en
                    ? <><b className="text-fg">Scope note:</b> Workplace compatibility is strictly for reflection on communication and collaboration styles — never for hiring screens, promotions, or performance evaluations.</>
                    : <><b className="text-fg">Lưu ý ranh giới ứng dụng:</b> Nội dung đối chiếu trong môi trường công việc chỉ dùng để tham khảo giao tiếp và văn hóa phối hợp — không dùng làm tiêu chí sàng lọc tuyển dụng hay đánh giá nhân sự.</>}
                </p>
              </>
            )}
            <div className={!en && (dichVu?.hoiVien || dichVu?.chuyenGia) ? "grid gap-4 sm:grid-cols-2" : "grid gap-4"}>
              <Card className="flex flex-col justify-between border-gold/40">
                <div>
                  <p className="eyebrow text-gold">{en ? "Next 12 months" : "Nhịp 12 tháng tới"}</p>
                  <p className="mt-1 font-serif text-lg text-fg">{en ? "See Your Year Ahead" : "Xem Năm Mới của bạn"}</p>
                  <p className="mt-1 text-sm text-fg-muted">
                    {en
                      ? "Combine Zi Wei, BaZi, Numerology, and auspicious dates for the next 12 months to see when to expand and when to pace yourself."
                      : "Gộp Tử vi · Bát tự · Thần số · Ngày đẹp cho 12 tháng tới để chọn đúng nhịp mở rộng hay giữ sức."}
                  </p>
                </div>
                <Button asChild size="sm" variant="secondary" className="mt-4 self-start">
                  <Link href={dg("/thoi-gian-toi")}>{en ? "Open Your Year Ahead" : "Xem Năm Mới của tôi"}</Link>
                </Button>
              </Card>
              {!en && (dichVu?.hoiVien || dichVu?.chuyenGia) && (
              <Card className="flex flex-col justify-between border-[rgb(var(--tot)/0.6)]" data-testid="hop-doi-dich-vu">
                <div>
                  <p className="eyebrow text-jade">{dichVu.hoiVien ? "Hội viên năm" : "Hỏi chuyên gia"}</p>
                  <p className="mt-1 font-serif text-lg text-fg">{dichVu.hoiVien ? "Đọc mọi báo cáo trong một năm" : "Gửi một câu hỏi cho chuyên gia"}</p>
                  <p className="mt-1 text-sm text-fg-muted">{dichVu.hoiVien
                    ? "Mở mọi chương của mọi báo cáo trong 365 ngày — mua một lần, không tự gia hạn."
                    : "Chuyên gia đọc câu hỏi của bạn và trả lời bằng văn bản; quá hạn chưa trả lời thì hoàn tiền."}</p>
                </div>
                <Button asChild size="sm" className="mt-4 self-start">
                  {dichVu.hoiVien ? <Link href="/hoi-vien">Xem quyền lợi Hội viên</Link> : <Link href="/hoi-chuyen-gia">Hỏi chuyên gia</Link>}
                </Button>
              </Card>
              )}
            </div>
          </section>
          {!en && <div className="mx-auto max-w-5xl"><CuoiPhanXem mang="hop_doi" /></div>}
        </>
      )}
    </div>
  );
}

"use client";
import { useEffect, useState } from "react";
import Link from "@/components/khung/Lien";
import { ArrowRight, Lock, Sparkles } from "lucide-react";
import { QuaNguoiNhan } from "@/components/sao/QuaNguoiNhan";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { NhapHoSo } from "@/components/hoso/NhapHoSo";
import { KhungTai } from "@/components/khung/TieuDe";
import { KetQuaHopDoi, type KetQuaHopDoiT } from "@/components/hop-doi/KetQuaHopDoi";
import { TheChiaSeHopDoi } from "@/components/hop-doi/TheChiaSeHopDoi";
import { NutChiaSe } from "@/components/chia-se/NutChiaSe";
import { useBaiDoc } from "@/lib/bai-doc";
import { postJson } from "@/lib/goi-api";
import { tenGoi, useHoSo } from "@/lib/hoso";
import { batDauDoc, ghi, maMoiTuToken, nhoMaMoi } from "@/lib/do-luong";
import { MocDocXong } from "@/components/khung/CuoiBaiDoc";
import { GopY } from "@/components/khung/GopY";
import { cn } from "@/lib/utils";
import { useDuong, useNgonNgu } from "@/components/khung/NgonNgu";

const QUAN_HE = [
  { ma: "nguoi_yeu", ten: "Người yêu", en: "Partner" },
  { ma: "ban_be", ten: "Bạn bè", en: "Friend" },
  { ma: "dong_nghiep", ten: "Đồng nghiệp", en: "Coworker" },
  { ma: "sep", ten: "Sếp", en: "Manager" },
  { ma: "gia_dinh", ten: "Gia đình", en: "Family" },
] as const;
type MaQuanHe = (typeof QUAN_HE)[number]["ma"];

interface Props {
  ma: string;
  tenMoi: string;
  soMoi: number;
  tuKhoa: string | null;
  quanHeBanDau?: MaQuanHe;
  /** MASTER-2: link gửi LẠI từ người sếp (`?dao=1`) — người mời là sếp, người xem là người cùng làm việc. */
  sepLaNguoiMoi?: boolean;
}

export function NhanLoiMoi({ ma, tenMoi, soMoi, tuKhoa, quanHeBanDau = "nguoi_yeu", sepLaNguoiMoi = false }: Props) {
  const hoSo = useHoSo();
  const { ngonNgu } = useNgonNgu();
  const dg = useDuong();
  const en = ngonNgu === "en";
  const { kq: baiDoc, loi: loiDoc } = useBaiDoc(hoSo);
  const [quanHe, setQuanHe] = useState<MaQuanHe>(quanHeBanDau);
  const [sepMoi, setSepMoi] = useState(sepLaNguoiMoi);       // ai là sếp trong cặp này — người xem sửa được
  const dao = quanHe === "sep" && sepMoi;
  const [kq, setKq] = useState<KetQuaHopDoiT | null>(null);
  const [loi, setLoi] = useState<string | null>(null);

  useEffect(() => {
    const m = maMoiTuToken(ma);
    nhoMaMoi(m);
    ghi("share_clicked", { kind: "invite", ma_moi: m, quan_he: quanHeBanDau });
  }, [ma, quanHeBanDau]);

  useEffect(() => {
    if (!baiDoc) return;
    let huy = false;
    setLoi(null);
    const so = Object.fromEntries(baiDoc.cac_vi_tri.map((v) => [v.vi_tri, v.gia_tri]));
    postJson<KetQuaHopDoiT>("/api/hop-doi/moi", { ma, b: so, quan_he: quanHe, ...(dao ? { dao: true } : {}) })
      .then((d) => {
        if (huy) return;
        setKq(d);
        ghi("compatibility_created", { kind: "loi_moi", ma_moi: maMoiTuToken(ma), quan_he: quanHe });
        batDauDoc("hopdoi", { kind: "loi_moi" });
      })
      .catch((e: unknown) => { if (!huy) setLoi(e instanceof Error ? e.message : (en ? "Could not compute this right now." : "Chưa tính được lúc này.")); });
    return () => { huy = true; };
  }, [baiDoc, ma, quanHe, dao, en]);

  const qhObj = QUAN_HE.find((q) => q.ma === quanHe);
  const tenQH = en ? (qhObj?.en ?? "Partner") : (qhObj?.ten ?? "Người yêu");
  const capChinh = kq?.cac_cap[0]?.nghia;
  const linkMoi = (m: string) => {
    const goc = dg(`/hop-doi/${m}`);
    // gửi lại cho người kia: vai sếp đổi chiều (người gửi lại là sếp ⇔ ở phía kia người MỜI là sếp)
    return quanHe === "nguoi_yeu" ? goc : `${goc}?qh=${quanHe}${quanHe === "sep" && !sepMoi ? "&dao=1" : ""}`;
  };

  return (
    <div className="space-y-10">
      <header className="mx-auto max-w-xl text-center">
        <p className="eyebrow">{en ? `Compatibility invite · ${tenQH}` : `Lời mời hợp đôi · ${tenQH}`}</p>
        <h1 className="mt-3 text-4xl sm:text-5xl">
          {en ? <><span className="text-gold">{tenMoi}</span> invited you to compare numbers</> : <><span className="text-gold">{tenMoi}</span> mời bạn xem hai người</>}
        </h1>
        <div className="ktt-san glass mx-auto mt-6 grid size-28 place-items-center rounded-full border-gold/50 shadow-glow">
          <span className="chu-sao font-serif text-6xl font-semibold" data-testid="so-nguoi-moi">{soMoi}</span>
        </div>
        <p className="mt-3 text-sm text-fg-muted">
          {en ? `${tenMoi}'s Life Path number${tuKhoa ? ` — ${tuKhoa}` : ""}` : `Số đường đời của ${tenMoi}${tuKhoa ? ` — ${tuKhoa}` : ""}`}
        </p>
        {!en && <QuaNguoiNhan className="mt-4" />}
      </header>

      {hoSo === undefined && <KhungTai />}

      {hoSo === null && (
        <Card className="mx-auto max-w-lg">
          <p className="font-serif text-xl">{en ? "What is your number?" : "Con số của bạn là gì?"}</p>
          <p className="mb-5 mt-1 text-sm text-fg-muted">
            {en
              ? `Enter your name and birth date to unlock the two-way view with ${tenMoi} — plus your own numerology reading.`
              : `Nhập tên và ngày sinh để mở góc nhìn 2 chiều với ${tenMoi} — và bài đọc riêng của bạn.`}
          </p>
          <NhapHoSo nutGui={en ? "Open two-way reading" : "Mở kết quả hai người"} onXong={() => { /* useHoSo cập nhật → tự tính */ }} />
        </Card>
      )}

      {hoSo && (
        <div className="mx-auto flex max-w-xl flex-wrap items-center justify-center gap-2" role="group" aria-label={en ? "Select relationship role" : "Chọn mối quan hệ"}>
          {QUAN_HE.map((q) => (
            <button key={q.ma} type="button" onClick={() => setQuanHe(q.ma)} aria-pressed={quanHe === q.ma}
              data-testid={`loi-moi-qh-${q.ma}`}
              className={cn("rounded-full border px-3.5 py-1 text-xs font-medium transition-colors",
                quanHe === q.ma ? "btn-primary-v2 border-transparent" : "border-line bg-surface/75 text-fg-muted hover:border-jade/50 hover:text-fg")}>
              {en ? q.en : q.ten}
            </button>
          ))}
        </div>
      )}

      {hoSo && quanHe === "sep" && (
        <div className="mx-auto flex max-w-xl flex-wrap items-center justify-center gap-2 text-xs text-fg-muted" role="group"
          aria-label={en ? "Who is the manager" : "Ai là sếp"} data-testid="chon-ai-la-sep">
          <span>{en ? "Who is the manager?" : "Ai là sếp?"}</span>
          {[{ k: false, nhan: en ? "Me" : "Tôi" }, { k: true, nhan: tenMoi }].map((o) => (
            <button key={String(o.k)} type="button" onClick={() => setSepMoi(o.k)} aria-pressed={sepMoi === o.k}
              data-testid={o.k ? "sep-la-nguoi-moi" : "sep-la-toi"}
              className={cn("vung-cham rounded-full border px-3 py-1 font-medium transition-colors",
                sepMoi === o.k ? "border-gold/60 bg-gold/10 text-fg" : "border-line bg-surface/75 hover:text-fg")}>{o.nhan}</button>
          ))}
        </div>
      )}

      {(loi || loiDoc) && <p className="mx-auto max-w-lg rounded-xl bg-cinnabar/10 p-4 text-center text-sm text-cinnabar">{loi ?? loiDoc}</p>}
      {hoSo && !kq && !loi && !loiDoc && <KhungTai dong={2} />}

      {hoSo && kq && (
        <>
          <KetQuaHopDoi kq={kq} tenA={dao ? tenGoi(hoSo) : tenMoi} tenB={dao ? tenMoi : tenGoi(hoSo)} />

          {/* Mở khoá góc nhìn phối hợp 2 chiều khi người được mời nhập hồ sơ */}
          <Card className="the-tot mx-auto max-w-3xl" data-testid="mo-khoa-hai-chieu">
            <p className="eyebrow flex items-center gap-1.5 !text-[rgb(var(--tot-chu))]">
              <Sparkles className="size-3.5" aria-hidden /> {en ? "Two-way view unlocked" : "Đã mở góc nhìn phối hợp 2 chiều"}
            </p>
            <h2 className="mt-1 font-serif text-xl text-fg">
              {en ? `Practical notes for ${tenMoi} & ${tenGoi(hoSo)} (${tenQH})` : `Gợi ý thực tế cho ${tenMoi} & ${tenGoi(hoSo)} (${tenQH})`}
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {capChinh?.cung_lam && (
                <div className="glass-read rounded-xl p-3.5">
                  <p className="text-xs font-semibold uppercase tracking-wide text-gold">{en ? "Try doing together" : "Việc nên làm cùng nhau"}</p>
                  <p className="mt-1.5 text-sm leading-relaxed text-fg">{capChinh.cung_lam}</p>
                </div>
              )}
              {kq.quan_he?.cau_hoi_chung && (
                <div className="glass-read rounded-xl p-3.5">
                  <p className="text-xs font-semibold uppercase tracking-wide text-moon">{en ? "Conversation starter" : "Câu hỏi mở lời cho hai người"}</p>
                  <p className="mt-1.5 text-sm leading-relaxed text-fg">{kq.quan_he.cau_hoi_chung}</p>
                </div>
              )}
            </div>
          </Card>

          <TheChiaSeHopDoi kq={kq} tenA={tenMoi} tenB={tenGoi(hoSo)} />

          {(quanHe === "dong_nghiep" || quanHe === "sep") && (
            <div className="mx-auto max-w-3xl space-y-3">
              {!en && (
                <Card className="flex flex-col justify-between gap-3 border-gold/40 sm:flex-row sm:items-center">
                  <div>
                    <p className="eyebrow text-gold">Phối hợp cả đội ngũ</p>
                    <p className="mt-1 font-serif text-lg text-fg">Làm chung nhóm 2–8 người? Xem Bản đồ Đội ngũ</p>
                    <p className="mt-1 text-sm text-fg-muted">Cân bằng 5 hành, sở trường từng cộng sự và gợi ý ghép cặp dự án — không lưu ngày sinh.</p>
                  </div>
                  <Button asChild size="sm" className="shrink-0 self-start sm:self-center">
                    <Link href="/quan-ly-nhan-su">Mở Bản đồ Đội ngũ</Link>
                  </Button>
                </Card>
              )}
              <p className="rounded-xl border border-line/70 bg-surface/40 px-4 py-3 text-xs leading-relaxed text-fg-muted">
                {en
                  ? <><b className="text-fg">Scope note:</b> Workplace compatibility is strictly for reflection on communication and collaboration styles — never for hiring screens or performance evaluations.</>
                  : <><b className="text-fg">Lưu ý ranh giới ứng dụng:</b> Nội dung đối chiếu trong môi trường công việc chỉ dùng để tham khảo giao tiếp và văn hóa phối hợp — không dùng làm tiêu chí sàng lọc tuyển dụng hay đánh giá nhân sự.</>}
              </p>
            </div>
          )}

          <div className="mx-auto max-w-3xl">
            <MocDocXong moDun="hopdoi" them={{ kind: "loi_moi" }} />
            <GopY moDun="hopdoi" cauHoi={en ? "Did this comparison help you understand the relationship better?" : "Phần so hai người có giúp bạn hiểu mối quan hệ này hơn?"} />
          </div>
          <div className="mx-auto grid max-w-3xl gap-4 sm:grid-cols-2">
            <Card className="flex flex-col justify-between">
              <div>
                <p className="font-serif text-lg">{en ? "Your own reading" : "Bài đọc riêng của bạn"}</p>
                <p className="mt-1 text-sm text-fg-muted">{en ? "Your four core numbers: meaning, reflection checklist, and step-by-step math." : "Bốn con số cốt lõi: ý nghĩa, thẻ kiểm chứng, cách tính."}</p>
              </div>
              <Button asChild className="mt-4">
                <Link href={en ? "/en/numerology" : "/hom-nay#ve-toi"}>{en ? "Open my numerology" : "Mở hồ sơ của tôi"} <ArrowRight aria-hidden /></Link>
              </Button>
            </Card>
            {/* HN-2: khép vòng — người mời mở link của bạn là thấy cùng kết quả hai người (giữ nguyên quan_he). */}
            <Card className="border-gold/40" data-testid="gui-lai-loi-moi">
              <p className="font-serif text-lg">{en ? `Send results back to ${tenMoi}` : `Gửi kết quả lại cho ${tenMoi}`}</p>
              <p className="mb-4 mt-1 text-sm text-fg-muted">
                {en
                  ? `${tenMoi} hasn't seen your side yet. Send your link so ${tenMoi} opens the exact ${tenQH.toLowerCase()} view — or invite anyone else.`
                  : `${tenMoi} chưa thấy kết quả hai người. Gửi link của bạn để ${tenMoi} mở ra là thấy đúng vai ${tenQH.toLowerCase()} — cũng dùng để mời thêm bạn thân, người yêu, đồng nghiệp.`}
              </p>
              <NutChiaSe loai="invite" hoSo={hoSo} duongDan={linkMoi} nutTao={en ? `Create link for ${tenMoi}` : `Tạo link gửi ${tenMoi}`}
                loiNhan={en
                  ? `${tenGoi(hoSo)} compared numerology (${tenQH}) with you — open the link to see both sides.`
                  : `${tenGoi(hoSo)} đã xem hợp đôi (${tenQH}) với bạn — mở link để thấy kết quả hai người.`} />
            </Card>
          </div>
        </>
      )}
      <p className="flex items-center justify-center gap-1.5 text-xs text-fg-faint">
        <Lock className="size-3.5" aria-hidden />{" "}
        {en
          ? `${tenMoi} never sees your birth date, and you never see ${tenMoi}'s.`
          : `${tenMoi} không thấy ngày sinh của bạn; bạn cũng không thấy ngày sinh của ${tenMoi}.`}
      </p>
    </div>
  );
}

"use client";
// BT-UI — "Bảy cách nhìn về bạn" trên /ban-than (docs/DE-XUAT-BAN-THAN-HOM-NAY.md mục 2): mỗi môn một ô — một câu engine đã
// ghép riêng cho người này (/v1/goi-y-cheo, trang "ban_than": con số đã tính + KB, web chỉ hiển thị) và trạng thái "Sẵn
// sàng" hay còn thiếu gì; ô thiếu dữ liệu mở thẳng bảng Sửa hồ sơ.
import { useEffect, useRef, useState } from "react";
import Link from "@/components/khung/Lien";
import { ArrowRight, Layers, Orbit, PencilLine, ScanFace, Sparkles } from "lucide-react";
import { BieuTuongManh } from "@/components/chia-se/TheBanDo";
import { TieuDeMuc } from "@/components/khung/TieuDe";
import { useDuong, useNgonNgu } from "@/components/khung/NgonNgu";
import { ghi } from "@/lib/do-luong";
import { GoiYCheo, TRANG_BAN_THAN, yeuCauGoiY, type TheGoiY } from "@/lib/goi-y-cheo";
import type { HoSo } from "@/lib/hoso";
import { demTraLoi, useTraLoi } from "@/lib/nhan-tuong";
import { baLaDaLat } from "@/lib/ba-la";
import type { LaNgay } from "@/lib/tarot-chung";
import { cn } from "@/lib/utils";

const MON = ["than_so", "tu_vi", "bat_tu", "phong_thuy", "kinh_dich"] as const;
const THIEU_VI: Record<string, string> = { gio: "Cần giờ sinh", gioi_tinh: "Cần giới tính", noi_sinh: "Cần nơi sinh" };
const THIEU_EN: Record<string, string> = { gio: "Needs birth time", gioi_tinh: "Needs sex", noi_sinh: "Needs birthplace" };
const ngayMay = () => { try { return new Intl.DateTimeFormat("en-CA", { year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date()); } catch { return new Date().toISOString().slice(0, 10); } };
const hai = (n: number) => String(n).padStart(2, "0");

function BieuTuong({ ma, className }: { ma: string; className?: string }) {
  if (ma === "than_so") return <BieuTuongManh ma="so" className={className} />;
  if (ma === "tu_vi") return <BieuTuongManh ma="sao" className={className} />;
  if (ma === "bat_tu") return <BieuTuongManh ma="nhat_chu" className={className} />;
  if (ma === "phong_thuy") return <BieuTuongManh ma="phi" className={className} />;
  if (ma === "kinh_dich") return <BieuTuongManh ma="que" className={className} />;
  if (ma === "nhan_tuong") return <ScanFace className={className} aria-hidden />;
  if (ma === "tarot") return <Sparkles className={className} aria-hidden />;
  if (ma === "chiem_tinh") return <Orbit className={className} aria-hidden />;
  return <Layers className={className} aria-hidden />;
}

const SO_CHU_VI: Record<number, string> = { 7: "Bảy", 8: "Tám" };
const SO_CHU_EN: Record<number, string> = { 7: "Seven", 8: "Eight" };
interface CungSao {
  cung: { ten: string; ky_hieu: string } | null; cung_truoc: { ten: string }; cung_sau: { ten: string };
  cau: string; diem_manh?: string[];
}

interface O { mang: string; ten: string; nhan: string; cau: string; cta: string; duong: string; trang_thai: string; san_sang: boolean; can_them?: string | null }

function OMon({ o, onSua }: { o: O; onSua: () => void }) {
  const than = (
    <>
      <div className="flex items-center gap-2.5">
        <span className={cn("grid size-10 shrink-0 place-items-center rounded-full border", o.san_sang ? "the-tot text-[rgb(var(--tot-chu))]" : "border-line bg-surface/90 text-fg-muted")}>
          <BieuTuong ma={o.mang} className="size-5" />
        </span>
        <div className="min-w-0">
          <p className="eyebrow">{o.ten}</p>
          <p className="truncate text-sm font-semibold text-gold" data-testid="cach-nhin-nhan">{o.nhan}</p>
        </div>
      </div>
      <p className="mt-3 text-[0.95rem] leading-relaxed text-fg" data-testid="cach-nhin-cau">{o.cau}</p>
      <span className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-4">
        <span className={cn("rounded-full border px-2.5 py-0.5 text-xs font-medium", o.san_sang ? "the-tot text-[rgb(var(--tot-chu))]" : "border-moon/40 bg-moon/10 text-moon")} data-testid="cach-nhin-trang-thai">{o.trang_thai}</span>
        <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-gold">{o.cta} {o.can_them ? <PencilLine className="size-4" aria-hidden /> : <ArrowRight className="size-4" aria-hidden />}</span>
      </span>
    </>
  );
  const lop = "glass flex h-full w-full flex-col rounded-2xl p-5 text-left transition-colors hover:border-gold/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold";
  const do_ = () => ghi("cross_cta_clicked", { tu: "ban_than", den: o.mang, ca_nhan: o.san_sang ? 1 : 0, ...(o.can_them ? { can_them: o.can_them } : {}) });
  return o.can_them
    ? <button type="button" className={lop} onClick={() => { do_(); onSua(); }} data-testid="cach-nhin" data-mang={o.mang} data-thieu={o.can_them}>{than}</button>
    : <Link href={o.duong} className={lop} onClick={do_} data-testid="cach-nhin" data-mang={o.mang}>{than}</Link>;
}

export function BayCachNhin({ hoSo, quyUoc, onSua }: { hoSo: HoSo; quyUoc: "tong_het" | "tung_phan"; onSua: () => void }) {
  const { ngonNgu, ma } = useNgonNgu();
  const en = ngonNgu === "en";
  const d = useDuong();
  const THIEU = en ? THIEU_EN : THIEU_VI;
  const headersNgonNgu: Record<string, string> = en ? { "content-type": "application/json", "x-ngon-ngu": ma } : { "content-type": "application/json" };

  const [the, setThe] = useState<TheGoiY[] | null>(null);
  const [la, setLa] = useState<LaNgay["la"] | null>(null);
  const [daLatTarot, setDaLatTarot] = useState(false);
  const [sao, setSao] = useState<CungSao | null>(null);
  const traLoi = useTraLoi();
  const daGhi = useRef(false);
  const khoa = JSON.stringify(yeuCauGoiY(TRANG_BAN_THAN, hoSo, quyUoc));

  useEffect(() => {
    let huy = false;
    fetch("/api/goi-y-cheo", { method: "POST", headers: headersNgonNgu, body: khoa })
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => { const p = GoiYCheo.safeParse(j); if (!huy && p.success) setThe(p.data.the); })
      .catch(() => null);
    return () => { huy = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [khoa, ma]);

  useEffect(() => {
    const ngay = ngayMay();
    const lat = baLaDaLat(ngay).includes("tarot");
    setDaLatTarot(lat);
    if (!lat) return;
    let huy = false;
    fetch("/api/tarot/la-ngay", { method: "POST", headers: headersNgonNgu,
      body: JSON.stringify({ ngay, ngay_sinh: `${hoSo.nam}-${hai(hoSo.thang)}-${hai(hoSo.ngay)}` }) })
      .then((r) => (r.ok ? (r.json() as Promise<LaNgay>) : null)).then((j) => { if (!huy && j?.la) setLa(j.la); }).catch(() => null);
    return () => { huy = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hoSo.ngay, hoSo.thang, hoSo.nam, ma]);

  const theSao = the?.find((t) => t.mang === "chiem_tinh") ?? null;
  const canTraSao = the !== null && !theSao;
  useEffect(() => {
    if (!canTraSao) return;
    let huy = false;
    const coGio = Boolean(hoSo.gio && hoSo.do_tin_gio !== "unknown");
    fetch("/api/chiem-tinh/cung-hoang-dao", { method: "POST", headers: headersNgonNgu,
      body: JSON.stringify({ ngay: `${hoSo.nam}-${hai(hoSo.thang)}-${hai(hoSo.ngay)}`, ...(coGio ? { gio: hoSo.gio } : {}),
        ...(hoSo.vung === "south" ? { vung: "south" } : {}) }) })
      .then((r) => (r.ok ? (r.json() as Promise<CungSao>) : null)).then((j) => { if (!huy && j) setSao(j); }).catch(() => null);
    return () => { huy = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [canTraSao, hoSo.ngay, hoSo.thang, hoSo.nam, hoSo.gio, hoSo.do_tin_gio, hoSo.vung, ma]);

  useEffect(() => {
    if (the && !daGhi.current) { daGhi.current = true; ghi("cross_cta_viewed", { tu: "ban_than", so_san_sang: the.filter((t) => MON.includes(t.mang as never) && !t.can_them).length }); }
  }, [the]);

  if (!the) return null;
  const soNet = demTraLoi(traLoi);
  const sanSangChu = en ? "Ready" : "Sẵn sàng";
  const moDeXem = en ? "Open to view" : "Mở để xem";
  const canBoSung = en ? "Needs profile details" : "Cần bổ sung hồ sơ";

  const o: O[] = MON.map((m) => the.find((t) => t.mang === m)).filter((t): t is TheGoiY => Boolean(t)).map((t) => ({
    mang: t.mang, ten: t.ten, nhan: t.nhan, cau: t.cau, cta: t.cta, duong: d(t.duong), can_them: t.can_them,
    san_sang: !t.can_them, trang_thai: t.can_them ? THIEU[t.can_them] ?? canBoSung : t.ca_nhan ? sanSangChu : moDeXem,
  }));
  o.push(soNet > 0
    ? {
        mang: "nhan_tuong",
        ten: en ? "Face reading" : "Nhân tướng",
        nhan: en ? `${soNet} features logged` : `Đã ghi ${soNet} nét trên gương mặt`,
        cau: en
          ? "An eight-chapter reading built from the features you selected — temperament, work, relationships, and this year's focus."
          : "Bài đọc tám chương dựng từ những nét bạn tự soi — tính cách, công việc, tình cảm và nơi năm nay nên nhìn vào.",
        cta: en ? "Read your profile" : "Đọc bài của bạn",
        duong: d("/nhan-tuong"),
        trang_thai: sanSangChu,
        san_sang: true,
      }
    : {
        mang: "nhan_tuong",
        ten: en ? "Face reading" : "Nhân tướng",
        nhan: en ? "Not started yet" : "Chưa soi gương",
        cau: en
          ? "Six quick mirror steps, about five minutes. Unlike birth charts, you observe and select each feature yourself."
          : "Sáu bước soi gương, chừng năm phút. Môn này không tính từ ngày sinh — bạn tự nhìn và tự chọn từng nét.",
        cta: en ? "Start self-check" : "Bắt đầu soi",
        duong: d("/nhan-tuong"),
        trang_thai: en ? "5-minute self-check" : "Cần 5 phút soi gương",
        san_sang: false,
      });
  o.push(daLatTarot && la
    ? {
        mang: "tarot",
        ten: "Tarot",
        nhan: en ? `Today's card: ${la.ten}` : `Lá hôm nay: ${la.ten}`,
        cau: la.y_xuoi,
        cta: en ? "Pull cards for a question" : "Rút bài cho một câu hỏi",
        duong: d("/tarot"),
        trang_thai: en ? "Flipped today" : "Đã lật hôm nay",
        san_sang: true,
      }
    : {
        mang: "tarot",
        ten: "Tarot",
        nhan: en ? "Today's card is face down" : "Lá hôm nay đang úp",
        cau: en
          ? "Each day you get a personal Tarot card based on your birth date, always read upright. Flip it on Today."
          : "Mỗi ngày bạn có một lá Tarot riêng theo ngày sinh, luôn đọc xuôi. Lật ở trang Hôm nay cùng hai lá còn lại.",
        cta: en ? "Flip today's 3 cards" : "Lật ba lá hôm nay",
        duong: d("/hom-nay#ba-la"),
        trang_thai: en ? "Not flipped yet" : "Chưa lật",
        san_sang: false,
      });
  if (theSao) {
    o.push({
      mang: "chiem_tinh", ten: theSao.ten, nhan: theSao.nhan, cau: theSao.cau, cta: theSao.cta, duong: d(theSao.duong),
      can_them: theSao.can_them, san_sang: !theSao.can_them,
      trang_thai: theSao.can_them ? THIEU[theSao.can_them] ?? canBoSung : theSao.ca_nhan ? sanSangChu : moDeXem,
    });
  } else if (sao) {
    o.push(sao.cung
      ? {
          mang: "chiem_tinh",
          ten: en ? "Astrology" : "Chiêm tinh",
          nhan: en ? `Sun in ${sao.cung.ten} ${sao.cung.ky_hieu}\uFE0E` : `Mặt Trời ở ${sao.cung.ten} ${sao.cung.ky_hieu}\uFE0E`,
          cau: sao.diem_manh?.length
            ? (en ? `${sao.diem_manh[0]}. Add birth time and place to see your Moon and Rising signs.` : `${sao.diem_manh[0]}. Bản đồ sao đủ giờ, nơi sinh còn cho biết Mặt Trăng và Cung Mọc.`)
            : sao.cau,
          cta: en ? "View birth chart" : "Xem bản đồ sao",
          duong: d("/chiem-tinh"),
          trang_thai: sanSangChu,
          san_sang: true,
        }
      : {
          mang: "chiem_tinh",
          ten: en ? "Astrology" : "Chiêm tinh",
          nhan: en ? `Cusp of ${sao.cung_truoc.ten} & ${sao.cung_sau.ten}` : `Giữa ${sao.cung_truoc.ten} và ${sao.cung_sau.ten}`,
          cau: sao.cau,
          cta: en ? "Add birth time" : "Thêm giờ sinh",
          duong: d("/chiem-tinh"),
          trang_thai: THIEU.gio!,
          san_sang: false,
          can_them: "gio",
        });
  }
  const sanSang = o.filter((x) => x.san_sang).length;
  const tong = o.length;
  o.push({
    mang: "chan_dung",
    ten: en ? "Combined" : "Ghép lại",
    nhan: en ? "Three-lens portrait" : "Chân dung tổng hợp",
    cau: en
      ? "Zi Wei Dou Shu, BaZi, and Face Reading side by side by life area: where they agree and where each adds nuance."
      : "Tử vi, Bát tự và Nhân tướng đặt cạnh nhau theo từng mảng đời: chỗ nào cùng thấy, chỗ nào mỗi môn soi một mặt.",
    cta: en ? "View portrait" : "Xem chân dung",
    duong: d("/chan-dung"),
    trang_thai: en ? "3 lenses in 1 table" : "Ba môn một bảng",
    san_sang: true,
  });

  const soChu = (en ? SO_CHU_EN : SO_CHU_VI)[tong] ?? String(tong);
  return (
    <section aria-labelledby="muc-cach-nhin" data-testid="bay-cach-nhin" data-san-sang={sanSang}>
      <TieuDeMuc
        id="muc-cach-nhin"
        nho={en ? `${soChu} ways to see yourself` : `${soChu} cách nhìn về bạn`}
        lon={en
          ? (sanSang >= tong ? `All ${soChu.toLowerCase()} lenses are ready` : `${sanSang}/${tong} lenses already have something to say`)
          : (sanSang >= tong ? `Cả ${soChu.toLowerCase()} môn đã sẵn sàng` : `${sanSang}/${tong} môn đã có điều để nói với bạn`)}
        mo_ta={en
          ? "One person, viewed from different angles. Each card summarizes your own profile — any card missing details shows what to add."
          : "Cùng một con người, mỗi môn soi một góc. Mỗi ô là một câu viết riêng từ hồ sơ của bạn; ô còn thiếu ghi rõ cần thêm gì."}
      />
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {o.map((x) => <li key={x.mang} className="min-w-0"><OMon o={x} onSua={onSua} /></li>)}
      </ul>
    </section>
  );
}

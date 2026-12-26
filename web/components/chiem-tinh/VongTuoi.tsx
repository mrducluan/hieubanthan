"use client";
// CT-VT — "Vòng tuổi này của bạn": mỗi năm, lúc Mặt Trời trở lại đúng độ lúc sinh, nó rơi vào một nhà; engine đã tính nhà ấy
// (`van_han.vong_tuoi`) và soạn lời (điểm sáng · nên để ý · việc nên làm). Web CHỈ VẼ: vòng đang đi là thẻ chính, vòng tới là
// thẻ phụ kèm nút nhắc ngày bắt đầu. Engine cũ / không giờ sinh / dưới 16 tuổi → không có trường → không vẽ.
import { HaiVe, ViecLam } from "@/components/chiem-tinh/KhungTransit";
import { KiemChung } from "@/components/huyen-hoc/KiemChung";
import { NhacToi } from "@/components/khung/NhacToi";
import { NutLich } from "@/components/khung/NutLich";
import { muiGioMay } from "@/lib/mui-gio-may";

export interface MotVongTuoi {
  nam: number; thoi_diem_utc: string; nha: number; ten_nha: string; chu_de: string;
  diem_sang: string; nen_de_y: string; viec: string; ranh_gioi?: string; ma_mau?: string; phai?: string;
}
export interface VongTuoiDl { dang_di?: MotVongTuoi | null; sap_toi?: MotVongTuoi | null; cach_tinh?: string }

/** Ngày (theo múi giờ máy, mặc định giờ Việt Nam) của một thời điểm UTC: [hiển thị, yyyy-mm-dd]. */
export function ngayCuaMoc(iso: string, en: boolean, tz: string | null): [string, string] {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return ["", ""];
  const z = tz || "Asia/Ho_Chi_Minh";
  const hien = new Intl.DateTimeFormat(en ? "en-US" : "vi-VN", { timeZone: z, day: "numeric", month: en ? "long" : "numeric", year: "numeric" }).format(d);
  return [hien, new Intl.DateTimeFormat("en-CA", { timeZone: z }).format(d)];
}

export function VongTuoi({ dl, en }: { dl?: VongTuoiDl | null; en: boolean }) {
  if (!dl || (!dl.dang_di && !dl.sap_toi)) return null;
  const tz = muiGioMay();
  const { dang_di: dang, sap_toi: toi } = dl;
  const [tuDang] = dang ? ngayCuaMoc(dang.thoi_diem_utc, en, tz) : [""];
  const [tuToi, isoToi] = toi ? ngayCuaMoc(toi.thoi_diem_utc, en, tz) : ["", ""];
  const dau = (m: MotVongTuoi) => (en ? `House ${m.nha} · ${m.chu_de}` : `Nhà ${m.nha} · ${m.chu_de}`);
  return (
    <div className="rounded-xl border border-gold/40 bg-gold/[0.06] p-4 text-sm sm:p-5" data-testid="ct-vong-tuoi">
      <p className="eyebrow !text-gold">{en ? "Your solar year" : "Vòng tuổi này của bạn"}</p>
      <div className="mt-2 grid gap-4 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        {dang && (
          <div data-testid="ct-vong-dang-di">
            <h3 className="text-lg text-fg">{dau(dang)}</h3>
            <p className="mt-0.5 text-xs text-fg-muted">
              {en ? `From ${tuDang}${tuToi ? ` to ${tuToi}` : ""}` : `Từ ${tuDang}${tuToi ? ` đến ${tuToi}` : ""}`}
            </p>
            <HaiVe sang={dang.diem_sang} y={dang.nen_de_y} en={en} />
            <ViecLam chu={dang.viec} en={en} />
            {dang.ranh_gioi && <p className="mt-2 text-xs text-fg-faint">{dang.ranh_gioi}</p>}
            {dang.ma_mau && dang.phai && <div className="mt-2"><KiemChung loai="doi_song" mau={dang.ma_mau} phai={dang.phai} gon /></div>}
          </div>
        )}
        {toi && (
          <div className="rounded-lg border border-line/70 bg-bg/50 p-3.5" data-testid="ct-vong-sap-toi">
            <p className="text-xs text-fg-muted">{en ? `Next, from ${tuToi}` : `Vòng tới, từ ${tuToi}`}</p>
            <p className="mt-0.5 font-medium text-fg">{dau(toi)}</p>
            <HaiVe sang={toi.diem_sang} y={toi.nen_de_y} en={en} nho />
            {!dang && <ViecLam chu={toi.viec} en={en} nho />}
            {!en && /^\d{4}-\d{2}-\d{2}$/.test(isoToi) && (
              <NhacToi className="mt-2" ngay={isoToi} ma={`ct.vong_tuoi.${toi.nam}`} moDun="hom_nay"
                nhan={`Vòng tuổi mới bắt đầu: ${toi.chu_de.toLowerCase()} (bản đồ sao)`} duong="/chiem-tinh" />
            )}
            {en && isoToi && (
              <NutLich className="mt-2" moDun="chiem_tinh" duong="/en/astrology"
                moc={[{ ma: `ct-solar-year-${toi.nam}`, tu: isoToi, ten: `New solar year: ${toi.chu_de}`, loi: `${toi.diem_sang} ${toi.viec}` }]} />
            )}
          </div>
        )}
      </div>
      {dl.cach_tinh && (
        <details className="mt-3 text-xs text-fg-muted">
          <summary className="cursor-pointer">{en ? "Why this" : "Vì sao nói vậy"}</summary>
          <p className="mt-1 leading-relaxed">{dl.cach_tinh}</p>
        </details>
      )}
    </div>
  );
}

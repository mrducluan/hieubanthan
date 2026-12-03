"use client";
// CN-BV — thẻ nhập MỘT mặt bằng: tên, loại hình, hướng mặt tiền (đo tại cửa bằng la bàn điện thoại / ảnh vệ tinh qua
// DoHuongDienThoai — engine đổi số đo; chọn nhanh 8 hướng; hoặc gõ số độ) và năm xây theo khoảng Vận (sao của nhà chỉ đổi
// theo từng 20 năm). Web chỉ thu số, không tự tính hướng hay sao.
import { ChevronDown, Compass, Trash2 } from "lucide-react";
import { DoHuongDienThoai } from "@/components/huyen-hoc/DoHuongDienThoai";
import { ghi } from "@/lib/do-luong";
import type { LoaiHinh } from "@/lib/mat-bang";
import { cn } from "@/lib/utils";

export type CachNam = "chinh_xac" | "khoang" | "khong_ro";

export interface MatBangNhap {
  ten_diem: string;
  loai_hinh: LoaiHinh;
  do_huong: string;
  /** Cách lấy số đo — để nhắc độ tin (la bàn điện thoại / ảnh vệ tinh / gõ tay). */
  nguon_do: "tay" | "do" | "nhanh";
  cach_nam: CachNam;
  nam_xay: string;
  khoang: number;
  /** Đề xuất 1: kích thước thật (m), tuỳ chọn. */
  rong: string;
  sau: string;
  /** Đề xuất 2: nhà góc — mặt tiền thứ hai nhìn từ cửa chính vào. */
  mat_phu: "" | "trai" | "phai";
  mat_phu_cua: boolean;
}

/** Số mét gửi engine (khoảng hợp lệ của API), không hợp lệ → bỏ. */
export function metGui(v: string, max: number): number | undefined {
  const n = Number(v.replace(",", "."));
  return v.trim() !== "" && n >= 1 && n <= max ? n : undefined;
}

export const LOAI_HINH: { ma: LoaiHinh; ten: string }[] = [
  { ma: "cua_hang", ten: "Cửa hàng" },
  { ma: "quan_ca_phe", ten: "Quán ăn, cà phê" },
  { ma: "van_phong", ten: "Văn phòng" },
  { ma: "xuong_kho", ten: "Xưởng, kho" },
];

const HUONG_NHANH: { ten: string; do: number }[] = [
  { ten: "Bắc", do: 0 }, { ten: "Đông Bắc", do: 45 }, { ten: "Đông", do: 90 }, { ten: "Đông Nam", do: 135 },
  { ten: "Nam", do: 180 }, { ten: "Tây Nam", do: 225 }, { ten: "Tây", do: 270 }, { ten: "Tây Bắc", do: 315 },
];

/** Khoảng năm → một năm đại diện của Vận ấy (sao của nhà chỉ phụ thuộc Vận). */
export const KHOANG_NAM: { ten: string; nam: number }[] = [
  { ten: "1964–1983", nam: 1975 },
  { ten: "1984–2003", nam: 1990 },
  { ten: "2004–2023", nam: 2010 },
  { ten: "Từ 2024", nam: 2025 },
];

export function moiMatBang(n: number): MatBangNhap {
  return { ten_diem: `Mặt bằng ${n}`, loai_hinh: "cua_hang", do_huong: "", nguon_do: "tay", cach_nam: "khoang", nam_xay: "", khoang: 2010, rong: "", sau: "", mat_phu: "", mat_phu_cua: false };
}

/** Năm gửi engine: đúng năm, năm đại diện của khoảng, null khi không rõ (không bao giờ gửi năm giả); "loi" khi gõ sai. */
export function namGui(m: MatBangNhap): number | null | "loi" {
  if (m.cach_nam === "khong_ro") return null;
  if (m.cach_nam === "khoang") return m.khoang;
  const n = Number(m.nam_xay);
  return m.nam_xay.length === 4 && n >= 1864 && n <= 2043 ? n : "loi";
}

function MatLaBanNho({ doSo }: { doSo: number | null }) {
  return (
    <svg viewBox="-60 -60 120 120" className="size-24 shrink-0" role="img"
      aria-label={doSo == null ? "Chưa có hướng" : `Mũi tên chỉ hướng cửa nhìn ra: ${doSo} độ`}>
      <circle r="54" className="fill-bg stroke-line" strokeWidth="1.5" />
      {Array.from({ length: 24 }, (_, i) => {
        const a = (i * 15 * Math.PI) / 180;
        const r1 = i % 3 ? 48 : 42;
        const t = (v: number) => Math.round(v * 100) / 100;   // làm tròn: máy chủ và trình duyệt in số thực giống nhau
        return <line key={i} x1={t(Math.sin(a) * r1)} y1={t(-Math.cos(a) * r1)} x2={t(Math.sin(a) * 52)} y2={t(-Math.cos(a) * 52)}
          className="stroke-line" strokeWidth={i % 3 ? 1 : 2} />;
      })}
      <text y="-30" textAnchor="middle" className="fill-fg text-[13px] font-semibold">B</text>
      <text x="33" y="5" textAnchor="middle" className="fill-fg-faint text-[11px]">Đ</text>
      <text y="40" textAnchor="middle" className="fill-fg-faint text-[11px]">N</text>
      <text x="-33" y="5" textAnchor="middle" className="fill-fg-faint text-[11px]">T</text>
      {doSo != null && (
        <g style={{ transform: `rotate(${doSo}deg)`, transition: "transform .4s ease" }} className="motion-reduce:transition-none">
          <line x1="0" y1="0" x2="0" y2="-40" className="stroke-gold" strokeWidth="4" strokeLinecap="round" />
          <path d="M0 -50 L7 -36 L-7 -36 Z" className="fill-gold" />
        </g>
      )}
      <circle r="4" className="fill-gold" />
    </svg>
  );
}

export function TheMatBangNhap({ mb, i, sua, xoa, moDo, setMoDo, sinh, coTheXoa }: {
  mb: MatBangNhap;
  i: number;
  sua: (p: Partial<MatBangNhap>) => void;
  xoa: () => void;
  moDo: boolean;
  setMoDo: (v: boolean) => void;
  sinh: { birth_date: string; gender: "nam" | "nu" } | null;
  coTheXoa: boolean;
}) {
  const doSo = mb.do_huong.trim() !== "" && Number.isFinite(Number(mb.do_huong.replace(",", "."))) ? Number(mb.do_huong.replace(",", ".")) % 360 : null;
  const nhanh = HUONG_NHANH.find((h) => doSo === h.do);
  const id = `cn-mb-${i}`;
  return (
    <fieldset className="rounded-2xl border border-line/70 bg-bg/40 p-4" data-testid={`cn-nhap-mb-${i + 1}`}>
      <legend className="sr-only">Mặt bằng {i + 1}</legend>
      <div className="flex items-center gap-2">
        <label htmlFor={`${id}-ten`} className="sr-only">Tên gợi nhớ</label>
        <input id={`${id}-ten`} value={mb.ten_diem} maxLength={80} onChange={(e) => sua({ ten_diem: e.target.value })}
          placeholder="Tên gợi nhớ, vd: Nhà mặt phố Lê Lợi"
          className="min-h-11 flex-1 rounded-xl border border-line bg-bg px-3 text-base font-medium text-fg" />
        {coTheXoa && (
          <button type="button" onClick={xoa} aria-label={`Bỏ ${mb.ten_diem || `mặt bằng ${i + 1}`}`}
            className="inline-flex size-11 items-center justify-center rounded-xl text-fg-faint hover:text-[#f0b35c]">
            <Trash2 className="size-5" aria-hidden />
          </button>
        )}
      </div>

      <div className="mt-3 flex flex-wrap gap-2" role="radiogroup" aria-label="Loại hình">
        {LOAI_HINH.map((l) => (
          <button key={l.ma} type="button" role="radio" aria-checked={mb.loai_hinh === l.ma} onClick={() => sua({ loai_hinh: l.ma })}
            className={cn("min-h-9 rounded-full border px-3.5 text-sm", mb.loai_hinh === l.ma ? "border-gold bg-gold/15 text-gold" : "border-line text-fg-muted hover:text-fg")}>
            {l.ten}
          </button>
        ))}
      </div>

      <div className="mt-4">
        <p className="text-sm font-medium text-fg">Cửa chính nhìn ra hướng nào?</p>
        <p className="text-sm text-fg-muted">Đứng ngay ở cửa, quay lưng vào trong, mặt nhìn ra đường — đó là hướng cần đo.</p>
        <div className="mt-3 flex flex-wrap items-center gap-4">
          <MatLaBanNho doSo={doSo} />
          <div className="min-w-[14rem] flex-1 space-y-2.5">
            <button type="button" aria-expanded={moDo} data-testid={`cn-do-huong-${i + 1}`}
              onClick={() => { if (!moDo) ghi("chart_interacted", { mo_dun: "doanh_chu", kind: "cam_nang_do_huong" }); setMoDo(!moDo); }}
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-gold/60 bg-gold/10 px-4 text-sm font-medium text-gold hover:bg-gold/20">
              <Compass className="size-4" aria-hidden /> {moDo ? "Đóng la bàn" : "Đo tại cửa bằng điện thoại / ảnh vệ tinh"}
            </button>
            <div className="flex flex-wrap items-center gap-2">
              <label htmlFor={`${id}-do`} className="text-sm text-fg-muted">hoặc gõ số độ</label>
              <input id={`${id}-do`} inputMode="decimal" value={mb.do_huong} placeholder="vd 135"
                onChange={(e) => sua({ do_huong: e.target.value.replace(/[^\d.,]/g, "").slice(0, 5), nguon_do: "tay" })}
                className="min-h-11 w-24 rounded-xl border border-line bg-bg px-3 text-center text-base text-fg tabular-nums" />
              <span className="text-sm text-fg-faint">°</span>
            </div>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label="Chọn nhanh 8 hướng (ước lượng)">
          {HUONG_NHANH.map((h) => (
            <button key={h.do} type="button" aria-pressed={nhanh?.do === h.do}
              onClick={() => sua({ do_huong: String(h.do), nguon_do: "nhanh" })}
              className={cn("min-h-9 rounded-full border px-3 text-sm", nhanh?.do === h.do ? "border-gold bg-gold/15 text-gold" : "border-line text-fg-muted hover:text-fg")}>
              {h.ten}
            </button>
          ))}
        </div>
        {mb.nguon_do === "nhanh" && (
          <p className="mt-2 text-sm text-fg-faint">Chọn nhanh lấy đúng giữa hướng — cửa thường lệch vài độ. Đo bằng la bàn sẽ đọc được cả sơn và kiêm hướng.</p>
        )}
      </div>

      {moDo && (
        <div className="mt-4" data-testid={`cn-la-ban-${i + 1}`}>
          <DoHuongDienThoai sinh={sinh} luuNha={false}
            onChot={(r) => { sua({ do_huong: String(r.do_huong), nguon_do: "do" }); setMoDo(false); }} />
        </div>
      )}

      <div className="mt-4">
        <p className="text-sm font-medium text-fg">Năm xây hoặc sửa lớn gần nhất</p>
        <p className="text-sm text-fg-muted">Sao của nhà chỉ đổi theo từng 20 năm, nhớ khoảng năm là đủ.</p>
        <div className="mt-2 flex flex-wrap items-center gap-1.5" role="radiogroup" aria-label="Năm xây">
          {KHOANG_NAM.map((k) => {
            const on = mb.cach_nam === "khoang" && mb.khoang === k.nam;
            return (
              <button key={k.nam} type="button" role="radio" aria-checked={on} onClick={() => sua({ cach_nam: "khoang", khoang: k.nam })}
                className={cn("min-h-9 rounded-full border px-3 text-sm", on ? "border-gold bg-gold/15 text-gold" : "border-line text-fg-muted hover:text-fg")}>
                {k.ten}
              </button>
            );
          })}
          <button type="button" role="radio" aria-checked={mb.cach_nam === "chinh_xac"} onClick={() => sua({ cach_nam: "chinh_xac" })}
            className={cn("min-h-9 rounded-full border px-3 text-sm", mb.cach_nam === "chinh_xac" ? "border-gold bg-gold/15 text-gold" : "border-line text-fg-muted hover:text-fg")}>
            Biết đúng năm
          </button>
          <button type="button" role="radio" aria-checked={mb.cach_nam === "khong_ro"} onClick={() => sua({ cach_nam: "khong_ro" })}
            className={cn("min-h-9 rounded-full border px-3 text-sm", mb.cach_nam === "khong_ro" ? "border-gold bg-gold/15 text-gold" : "border-line text-fg-muted hover:text-fg")}>
            Không rõ
          </button>
          {mb.cach_nam === "chinh_xac" && (
            <input aria-label="Năm xây" inputMode="numeric" value={mb.nam_xay} placeholder="vd 2016"
              onChange={(e) => sua({ nam_xay: e.target.value.replace(/\D/g, "").slice(0, 4) })}
              className="min-h-10 w-28 rounded-xl border border-line bg-bg px-3 text-base text-fg tabular-nums" />
          )}
        </div>
        {mb.cach_nam === "khong_ro" && (
          <p className="mt-2 text-sm text-fg-faint">Không rõ năm thì chưa lập được sao của nhà — chỉ xem theo mệnh chủ và sao của năm.</p>
        )}
      </div>
      <details className="group mt-4 rounded-xl border border-line/60 px-3 py-2" open={Boolean(mb.rong || mb.sau || mb.mat_phu)}>
        <summary className="flex min-h-10 cursor-pointer list-none items-center justify-between text-sm font-medium text-fg">
          Kích thước và nhà góc (tuỳ chọn — để sơ đồ đúng hình, chỉ chỗ theo mét)
          <ChevronDown className="size-4 text-fg-faint transition-transform group-open:rotate-180" aria-hidden />
        </summary>
        <div className="mt-2 flex flex-wrap items-end gap-3 pb-1">
          <label className="block">
            <span className="mb-1 block text-sm text-fg-muted">Ngang mặt tiền</span>
            <span className="flex items-center gap-1.5">
              <input inputMode="decimal" value={mb.rong} placeholder="vd 4" data-testid={`cn-rong-${i + 1}`}
                onChange={(e) => sua({ rong: e.target.value.replace(/[^\d.,]/g, "").slice(0, 5) })}
                className="min-h-11 w-20 rounded-xl border border-line bg-bg px-3 text-center text-base text-fg tabular-nums" />
              <span className="text-sm text-fg-faint">m</span>
            </span>
          </label>
          <label className="block">
            <span className="mb-1 block text-sm text-fg-muted">Sâu vào trong</span>
            <span className="flex items-center gap-1.5">
              <input inputMode="decimal" value={mb.sau} placeholder="vd 18" data-testid={`cn-sau-${i + 1}`}
                onChange={(e) => sua({ sau: e.target.value.replace(/[^\d.,]/g, "").slice(0, 5) })}
                className="min-h-11 w-20 rounded-xl border border-line bg-bg px-3 text-center text-base text-fg tabular-nums" />
              <span className="text-sm text-fg-faint">m</span>
            </span>
          </label>
        </div>
        <p className="mt-3 text-sm font-medium text-fg">Nhà góc, có mặt tiền thứ hai?</p>
        <p className="text-sm text-fg-muted">Đứng ở cửa chính nhìn vào trong nhà: mặt đường phụ nằm bên nào?</p>
        <div className="mt-2 flex flex-wrap gap-1.5" role="radiogroup" aria-label="Mặt tiền thứ hai">
          {([["", "Không"], ["trai", "Bên trái"], ["phai", "Bên phải"]] as const).map(([v, t]) => (
            <button key={v} type="button" role="radio" aria-checked={mb.mat_phu === v} data-testid={`cn-mat-phu-${v || "khong"}-${i + 1}`}
              onClick={() => sua({ mat_phu: v })}
              className={cn("min-h-9 rounded-full border px-3 text-sm", mb.mat_phu === v ? "border-gold bg-gold/15 text-gold" : "border-line text-fg-muted hover:text-fg")}>
              {t}
            </button>
          ))}
        </div>
        {mb.mat_phu && (
          <label className="mt-2 flex min-h-10 cursor-pointer items-center gap-2 text-sm text-fg">
            <input type="checkbox" checked={mb.mat_phu_cua} onChange={(e) => sua({ mat_phu_cua: e.target.checked })} className="size-4 accent-[rgb(var(--gold))]" />
            Mặt ấy có lối ra vào hoặc cửa lớn mở được
          </label>
        )}
      </details>
    </fieldset>
  );
}

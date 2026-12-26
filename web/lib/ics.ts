// Dựng tệp lịch .ics (RFC 5545) — hàm thuần, dùng chung cho "Nhắc tôi" (KC-4) và thẻ "90 ngày tới" (90N).
// Để trạng thái "rảnh" (không chiếm giờ làm việc). Sự kiện cả ngày nhắc 9 giờ sáng ngày đầu; sự kiện có giờ nhắc trước 30 phút.
export interface SuKienLich { uid: string; tu: string; den?: string; ten: string; moTa: string; url: string; gio?: { tu: Date; den: Date } }

const NGAY = 86_400_000;
const gon = (iso: string) => iso.replace(/-/g, "");
const lucUtc = (d: Date) => `${d.toISOString().replace(/[-:]/g, "").slice(0, 15)}Z`;
const homSau = (iso: string) => new Date(Date.parse(`${iso}T00:00:00Z`) + NGAY).toISOString().slice(0, 10);
const thoat = (s: string) => s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");

/** Chuẩn cho tối đa 75 BYTE một dòng, dòng nối bắt đầu bằng dấu cách; không cắt giữa một chữ có dấu. */
export function gapDong(s: string): string {
  const ma = new TextEncoder();
  const ra: string[] = [];
  let dong = "", dai = 0;
  for (const c of s) {
    const n = ma.encode(c).length;
    if (dai + n > 75) { ra.push(dong); dong = " "; dai = 1; }
    dong += c; dai += n;
  }
  return [...ra, dong].join("\r\n");
}

export function dungIcs(ds: SuKienLich[], luc: Date = new Date(), tieuDe?: string): string {
  const dau = lucUtc(luc);
  const dong = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Hieu Ban Than//Nhac viec//VI", "CALSCALE:GREGORIAN", "METHOD:PUBLISH",
    ...(tieuDe ? [`X-WR-CALNAME:${thoat(tieuDe)}`] : []),
    ...ds.flatMap((x) => ["BEGIN:VEVENT", `UID:${x.uid}`, `DTSTAMP:${dau}`,
      ...(x.gio ? [`DTSTART:${lucUtc(x.gio.tu)}`, `DTEND:${lucUtc(x.gio.den)}`]
        : [`DTSTART;VALUE=DATE:${gon(x.tu)}`, `DTEND;VALUE=DATE:${gon(homSau(x.den ?? x.tu))}`]),
      `SUMMARY:${thoat(x.ten)}`, `DESCRIPTION:${thoat(x.moTa)}`, `URL:${x.url}`, "TRANSP:TRANSPARENT",
      "BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${thoat(x.ten)}`, `TRIGGER:${x.gio ? "-PT30M" : "PT9H"}`, "END:VALARM", "END:VEVENT"]),
    "END:VCALENDAR"];
  return dong.map(gapDong).join("\r\n") + "\r\n";
}

/** Khung giờ đồng hồ "HH:MM–HH:MM" của một ngày ở múi `utc` → hai thời điểm thật. Khung lạ → null. */
export function khungUtc(ngay: string, khung: string, utc: number): { tu: Date; den: Date } | null {
  const m = /^(\d{2}):(\d{2})\D+(\d{2}):(\d{2})$/.exec(khung);
  const goc = Date.parse(`${ngay}T00:00:00Z`);
  if (!m || Number.isNaN(goc)) return null;
  const phut = (h: string, p: string) => new Date(goc + (Number(h) * 60 + Number(p) - utc * 60) * 60_000);
  const tu = phut(m[1]!, m[2]!);
  let den = phut(m[3]!, m[4]!);
  if (den <= tu) den = new Date(den.getTime() + NGAY);
  return { tu, den };
}

/** Tải tệp từ trình duyệt; trả false khi trình duyệt chặn. */
export function taiTepIcs(noiDung: string, tenTep: string): boolean {
  try {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([noiDung], { type: "text/calendar;charset=utf-8" }));
    a.download = tenTep;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 60_000);
    return true;
  } catch { return false; }
}

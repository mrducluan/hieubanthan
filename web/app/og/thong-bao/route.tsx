// GET /og/thong-bao?loai=…&d=yyyy-mm-dd[&so=N][&lang=en] — ảnh BANNER của thông báo Web Push ("rich notification").
import { ImageResponse } from "next/og";
import { bam, langTuThamSo, MAU, napPhong, saoRai } from "@/lib/og-chung";
import { SVG_BIEU_TUONG } from "@/lib/bieu-tuong";
import { LOAI_THONG_BAO, type LoaiThongBao } from "@/lib/web-push";
import { mdyUs } from "@/lib/chu/the-chia-se";

export const runtime = "nodejs";

const W = 1024, H = 512;

const CHU_VI: Record<LoaiThongBao, { nhan: string; tieu: string; phu: string; mau: string }> = {
  ngay: { nhan: "Sáng nay của bạn", tieu: "Ngày cá nhân {so}", phu: "Một câu tự soi cho hôm nay", mau: MAU.vang },
  thang: { nhan: "Tháng mới của bạn", tieu: "Tháng cá nhân {so}", phu: "Nhịp của 30 ngày tới", mau: MAU.vang },
  tuan: { nhan: "Sáng thứ Hai", tieu: "Tuần này của bạn", phu: "Ngày thuận · ngày nên đi chậm", mau: MAU.ngoc },
  tiet: { nhan: "Giao tiết", tieu: "Sang tháng tiết mới", phu: "Nhịp của nhà bạn trong tháng", mau: MAU.ngoc },
  xuan: { nhan: "Lập xuân · Tết", tieu: "Năm mới theo tiết khí", phu: "Mở đầu một vòng mới", mau: MAU.vang },
  hai_la_so: { nhan: "Đầu tháng", tieu: "Tử vi và Bát tự", phu: "Hai lá số cùng nói gì về tháng này", mau: MAU.trang },
  moc: { nhan: "Hôm nay", tieu: "Mốc bạn đã đánh dấu", phu: "Nhịp gợi ý, không phải dự báo", mau: MAU.vang },
  thu: { nhan: "Thông báo thử", tieu: "Thiết bị này đã nhận", phu: "Thông báo hình ảnh đang chạy", mau: MAU.ngoc },
};

const CHU_EN: Record<LoaiThongBao, { nhan: string; tieu: string; phu: string; mau: string }> = {
  ngay: { nhan: "Your morning prompt", tieu: "Personal Day {so}", phu: "One reflection prompt for today", mau: MAU.vang },
  thang: { nhan: "Your new month", tieu: "Personal Month {so}", phu: "Theme for the next 30 days", mau: MAU.vang },
  tuan: { nhan: "Monday morning", tieu: "Your week ahead", phu: "Favorable days · days to pace yourself", mau: MAU.ngoc },
  tiet: { nhan: "Solar term", tieu: "New energy month", phu: "Monthly rhythm for your home", mau: MAU.ngoc },
  xuan: { nhan: "Li Chun · Lunar New Year", tieu: "New solar year", phu: "Opening a fresh cycle", mau: MAU.vang },
  hai_la_so: { nhan: "Start of the month", tieu: "Zi Wei & BaZi", phu: "What both charts highlight this month", mau: MAU.trang },
  moc: { nhan: "Today", tieu: "Your saved reminder", phu: "A gentle prompt, not a prediction", mau: MAU.vang },
  thu: { nhan: "Test notification", tieu: "Notifications are active", phu: "Rich banner alerts are working here", mau: MAU.ngoc },
};

const THU_VI = ["Chủ Nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"];
const THU_EN = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

function Hinh({ loai, mau }: { loai: LoaiThongBao; mau: string }) {
  const c = 150;
  return (
    <svg width={300} height={300} viewBox="0 0 300 300">
      <circle cx={c} cy={c} r={128} fill="none" stroke={mau} strokeOpacity={0.35} strokeWidth={3} />
      {Array.from({ length: loai === "tiet" || loai === "xuan" ? 24 : 12 }, (_, i) => {
        const g = (i / (loai === "tiet" || loai === "xuan" ? 24 : 12)) * Math.PI * 2;
        return <line key={i} x1={c + Math.cos(g) * 112} y1={c + Math.sin(g) * 112} x2={c + Math.cos(g) * 128} y2={c + Math.sin(g) * 128}
          stroke={mau} strokeOpacity={i % 3 === 0 ? 0.9 : 0.4} strokeWidth={i % 3 === 0 ? 4 : 2} />;
      })}
      {loai === "hai_la_so" ? (
        <>
          <circle cx={118} cy={c} r={56} fill="none" stroke={MAU.trang} strokeWidth={5} />
          <circle cx={182} cy={c} r={56} fill="none" stroke={MAU.vang} strokeWidth={5} />
        </>
      ) : loai === "tuan" ? (
        Array.from({ length: 7 }, (_, i) => (
          <circle key={i} cx={78 + i * 24} cy={c} r={i === 0 ? 11 : 7} fill={i === 0 ? MAU.vang : mau} fillOpacity={i === 0 ? 1 : 0.55} />
        ))
      ) : loai === "thu" ? (
        <path d="M110 152 L138 180 L194 120" fill="none" stroke={mau} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
      ) : (
        <path d={`M${c} 70 C${c + 8} 128 ${c + 22} 142 ${c + 80} ${c} C${c + 22} 158 ${c + 8} 172 ${c} 230 C${c - 8} 172 ${c - 22} 158 ${c - 80} ${c} C${c - 22} 142 ${c - 8} 128 ${c} 70 Z`}
          fill={mau} />
      )}
    </svg>
  );
}

export async function GET(req: Request) {
  const u = new URL(req.url);
  const en = langTuThamSo(u.searchParams.get("lang")) === "en";
  const loaiTs = u.searchParams.get("loai") ?? "";
  const loai: LoaiThongBao = (LOAI_THONG_BAO as readonly string[]).includes(loaiTs) ? (loaiTs as LoaiThongBao) : "moc";
  const soTs = Number(u.searchParams.get("so"));
  const so = [1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 22, 33].includes(soTs) ? soTs : null;
  const d = u.searchParams.get("d") ?? "";
  const ngay = /^\d{4}-\d{2}-\d{2}$/.test(d) ? new Date(`${d}T00:00:00Z`) : null;
  const dongNgay = ngay && !Number.isNaN(ngay.getTime())
    ? (en ? `${THU_EN[ngay.getUTCDay()]}, ${mdyUs(d)}` : `${THU_VI[ngay.getUTCDay()]}, ${d.slice(8, 10)}/${d.slice(5, 7)}/${d.slice(0, 4)}`)
    : "";
  const c = (en ? CHU_EN : CHU_VI)[loai];
  const tieu = c.tieu.replace(" {so}", so ? ` ${so}` : "");
  const fonts = await napPhong();
  const sao = saoRai(bam(`${loai}${d}${so ?? ""}`), 70, W, H);
  const bieuTuong = `data:image/svg+xml;base64,${Buffer.from(SVG_BIEU_TUONG).toString("base64")}`;

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", color: MAU.chu, fontFamily: "Sans",
        background: "linear-gradient(135deg, #070714 0%, #17163a 60%, #2b2148 100%)" }}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", top: 0, left: 0 }}>
          {sao.map(([x, y, r, o], i) => <circle key={i} cx={x} cy={y} r={r} fill={MAU.chu} fillOpacity={o * 0.8} />)}
        </svg>
        <div style={{ display: "flex", flexDirection: "column", position: "absolute", left: 60, top: 56, width: 600 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img alt="" width={48} height={48} src={bieuTuong} style={{ borderRadius: 12 }} />
            <div style={{ display: "flex", fontSize: 24, color: MAU.mo2 }}>{en ? "Hieuban" : "Hiểu Bản Thân"}</div>
          </div>
          <div style={{ display: "flex", marginTop: 54, fontSize: 24, letterSpacing: 4, textTransform: "uppercase", color: c.mau }}>{c.nhan}</div>
          <div style={{ display: "flex", marginTop: 10, fontSize: 64, lineHeight: 1.1, fontFamily: "Serif" }}>{tieu}</div>
          <div style={{ display: "flex", marginTop: 16, fontSize: 28, color: MAU.mo2 }}>{c.phu}</div>
          {dongNgay && <div style={{ display: "flex", marginTop: 34, fontSize: 22, color: MAU.mo }}>{dongNgay}</div>}
        </div>
        <div style={{ display: "flex", position: "absolute", right: 56, top: 106, width: 300, height: 300, alignItems: "center", justifyContent: "center" }}>
          {so ? (
            <div style={{ display: "flex", width: 300, height: 300, borderRadius: 150, alignItems: "center", justifyContent: "center",
              border: `3px solid ${c.mau}`, background: "rgba(233,196,106,0.06)" }}>
              <div style={{ display: "flex", fontSize: so > 9 ? 150 : 190, lineHeight: 1, color: c.mau, fontFamily: "Serif" }}>{String(so)}</div>
            </div>
          ) : <Hinh loai={loai} mau={c.mau} />}
        </div>
        <div style={{ display: "flex", position: "absolute", right: 60, bottom: 26, fontSize: 20, color: MAU.mo }}>hieuban.com</div>
      </div>
    ),
    { width: W, height: H, ...(fonts.length ? { fonts } : {}),
      headers: { "cache-control": "public, max-age=86400, s-maxage=2592000, stale-while-revalidate=604800" } },
  );
}

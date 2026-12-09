// GET /og/y-chinh?loai=…&slug=…[&lang=en] — SEO-M: ảnh tóm tắt (infographic dọc 1080×1350) của một trang kiến thức.
import { ImageResponse } from "next/og";
import { bam, ChanQr, CO_ANH, langTuThamSo, MAU, napPhong, saoRai } from "@/lib/og-chung";
import { GOC_QR, TEN_MIEN } from "@/lib/the-chia-se";
import { duongTheo } from "@/lib/duong-en";
import { ganNgonNgu } from "@/lib/engine-ngon-ngu";
import { CHU_DE, CHU_DE_THEO_LOAI, duongTrang, TEN_MANG_SILO, trang, truCua, type LoaiTrang, type TrangKienThuc } from "@/lib/kien-thuc";

export const runtime = "nodejs";

const ENGINE_URL = process.env.ENGINE_URL ?? "http://localhost:8000";
const ENGINE_API_KEY = process.env.ENGINE_API_KEY;

async function taiTrangEn(loai: LoaiTrang, slug: string): Promise<TrangKienThuc | null> {
  const nn = ganNgonNgu(`/v1/kb/trang/${loai}/${encodeURIComponent(slug)}`, "en");
  const r = await fetch(`${ENGINE_URL}${nn.duong}`, {
    headers: { ...(ENGINE_API_KEY ? { "x-engine-key": ENGINE_API_KEY } : {}), ...nn.dau },
    next: { revalidate: 60 * 60 * 6 },
    signal: AbortSignal.timeout(15_000),
  });
  return r.ok ? ((await r.json()) as TrangKienThuc) : null;
}

const TEN_MANG_SILO_EN: Record<string, string> = {
  "/than-so": "Numerology",
  "/hop-doi": "Compatibility",
  "/tu-vi": "Zi Wei Dou Shu",
  "/bat-tu": "BaZi",
  "/kinh-dich": "I Ching",
  "/phong-thuy": "Feng Shui",
  "/nhan-tuong": "Face Reading",
  "/tarot": "Tarot",
  "/chiem-tinh": "Astrology",
};

export async function GET(req: Request) {
  const url = new URL(req.url);
  const lang = langTuThamSo(url.searchParams.get("lang"));
  const en = lang === "en";
  const loai = url.searchParams.get("loai") as LoaiTrang | null;
  const slug = url.searchParams.get("slug") ?? "";
  let t: TrangKienThuc | null = null;
  if (loai && loai in CHU_DE_THEO_LOAI && /^[a-z0-9-]{1,80}$/.test(slug)) {
    try { t = en ? await taiTrangEn(loai, slug) : await trang(loai, slug); } catch { t = null; }
  }
  const { width: W, height: H } = CO_ANH.doc;
  const fonts = await napPhong();
  const duongVi = t ? duongTrang(t.loai, t.slug) : "/kien-thuc";
  const duong = en ? duongTheo("en", duongVi, t?.slug_en ? `/${t.slug_en}` : undefined) : duongVi;
  const qr = `${GOC_QR}${duong}`;
  const cum = t ? CHU_DE[CHU_DE_THEO_LOAI[t.loai]] : undefined;
  const tru = cum ? truCua(cum.duong) : "";
  const mang = en ? (TEN_MANG_SILO_EN[tru] ?? "Library") : (cum ? (TEN_MANG_SILO[tru] ?? "Kiến thức") : "Kiến thức");
  const y = (t?.y_chinh ?? []).slice(0, 5);
  const tieuDe = (t?.tieu_de ?? (en ? "Hieuban Reference Library" : "Thư viện kiến thức Hiểu Bản Thân")).split(" — ")[0] ?? "";
  const sao = saoRai(bam(`yc${duong}`), 70, W, 420);
  const sang = t?.loai === "dau_hieu";
  const m = sang ? { nen: "linear-gradient(180deg, #fbf7ee 0%, #f4ecda 60%, #ece0c6 100%)", chu: "#241f38", mo2: "#5f5878", vang: "#9a6f1c", so: MAU.giay }
    : { nen: "linear-gradient(180deg, #0a0a17 0%, #15132e 60%, #1f1838 100%)", chu: MAU.chu, mo2: MAU.mo2, vang: MAU.vang, so: MAU.nen };
  const fallbackY = en
    ? ["Core meaning, calculation, and reading examples", "Quick reference table", "Frequently asked questions"]
    : ["Ý nghĩa, cách tính và ví dụ đọc", "Bảng tra nhanh", "Câu hỏi thường gặp"];

  return new ImageResponse(
    (
      <div style={{
        width: "100%", height: "100%", display: "flex", flexDirection: "column", position: "relative",
        background: m.nen, color: m.chu, fontFamily: "Sans",
        padding: "72px 72px 56px",
      }}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", top: 0, left: 0 }}>
          {sao.map(([x, yy, r, o], i) => <circle key={i} cx={x} cy={yy} r={r} fill={sang ? m.vang : MAU.chu} fillOpacity={o * (sang ? 0.35 : 0.7)} />)}
        </svg>
        <div style={{ display: "flex", fontSize: 30, letterSpacing: 6, color: m.vang, textTransform: "uppercase" }}>{mang}</div>
        <div style={{ display: "flex", fontSize: tieuDe.length > 48 ? 58 : 68, marginTop: 18, fontFamily: "Serif", lineHeight: 1.12 }}>{tieuDe}</div>
        <div style={{ display: "flex", flexDirection: "column", marginTop: 44, gap: 26 }}>
          {(y.length ? y : fallbackY).map((s, i) => (
            <div key={i} style={{ display: "flex", alignItems: "flex-start", fontSize: 36, lineHeight: 1.3, color: m.chu }}>
              <div style={{ display: "flex", width: 46, height: 46, borderRadius: 23, background: m.vang, color: m.so, fontSize: 26,
                alignItems: "center", justifyContent: "center", marginRight: 22, flexShrink: 0, marginTop: 2 }}>{i + 1}</div>
              <div style={{ display: "flex", flex: 1 }}>{s}</div>
            </div>
          ))}
        </div>
        <div style={{ display: "flex", position: "absolute", left: 72, right: 72, bottom: 56, justifyContent: "space-between", alignItems: "flex-end" }}>
          <div style={{ display: "flex", flexDirection: "column", maxWidth: 640 }}>
            <div style={{ display: "flex", fontSize: 24, color: m.mo2 }}>{en ? "Read full guide at" : "Đọc đầy đủ tại"}</div>
            <div style={{ display: "flex", fontSize: 26, color: m.chu, marginTop: 6 }}>{`${TEN_MIEN}${duong}`.slice(0, 70)}</div>
          </div>
          <ChanQr url={qr} canh={190} loiMoi={en ? "Scan to read" : "Quét để đọc bài"} doc mauChu={m.chu} mauMo={m.mo2} lang={lang} />
        </div>
      </div>
    ),
    {
      width: W, height: H, ...(fonts.length ? { fonts } : {}),
      headers: { "cache-control": t ? "public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400" : "no-store" },
    },
  );
}

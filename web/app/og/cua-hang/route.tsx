// GET /og/cua-hang?ma=…[&khung=doc][&lang=en] — CN-BV: ảnh thẻ "Sơ đồ cửa hàng".
import { ImageResponse } from "next/og";
import { CUNG_9, docMaCuaHang, HUONG_8, tuTuMa } from "@/lib/ma-moi";
import { bam, ChanQr, CO_ANH, khungTuThamSo, langTuThamSo, MAU, napPhong, saoRai } from "@/lib/og-chung";
import { GOC_QR, MAU_MUC_THE, TEN_KHU_THE, TEN_LOAI_HINH_THE, tenCuaHangThe, urlQr } from "@/lib/the-chia-se";
import { huongEn, TEN_KHU_THE_EN, TEN_LOAI_HINH_THE_EN, tenCuaHangTheEn } from "@/lib/chu/the-chia-se";

export const runtime = "nodejs";

const O_9: Record<(typeof CUNG_9)[number], [number, number]> = {
  "Tây Bắc": [0, 0], "Bắc": [1, 0], "Đông Bắc": [2, 0], "Tây": [0, 1], "Trung cung": [1, 1], "Đông": [2, 1],
  "Tây Nam": [0, 2], "Nam": [1, 2], "Đông Nam": [2, 2],
};
const THU_TU = { can_chu_dong: 0, can_bang: 1, thuan: 2 } as const;

export async function GET(req: Request) {
  const url = new URL(req.url);
  const lang = langTuThamSo(url.searchParams.get("lang"));
  const en = lang === "en";
  const ma = url.searchParams.get("ma") ?? "";
  const nd = docMaCuaHang(ma);
  const khung = khungTuThamSo(url.searchParams.get("khung"));
  const doc = khung === "doc";
  const { width: W, height: H } = CO_ANH[khung];
  const fonts = await napPhong();
  const tu = nd ? tuTuMa("ch", ma) : null;
  const qr = en
    ? (nd && tu ? urlQr(`${GOC_QR}/en/card/cua-hang/${ma}?tu=${tu}`, `${GOC_QR}/en/business-advisor?tu=${tu}`) : `${GOC_QR}/en/business-advisor`)
    : (nd && tu ? urlQr(`${GOC_QR}/the/cua-hang/${ma}?tu=${tu}`, `${GOC_QR}/co-van-kinh-doanh?tu=${tu}`) : `${GOC_QR}/co-van-kinh-doanh`);
  const sao = saoRai(bam(ma || "cua-hang"), doc ? 100 : 70, W, H);
  const ten = nd ? (en ? tenCuaHangTheEn(nd.t) : tenCuaHangThe(nd.t)) : (en ? "Storefront layout" : "Sơ đồ cửa hàng");
  const mauMuc = MAU.vang;

  const L = doc ? { o: 250, gap: 12, x0: 72, y0: 300, chu: 26, phong: 30, tieu: 70, qr: 190 } : { o: 150, gap: 8, x0: 64, y0: 128, chu: 17, phong: 20, tieu: 44, qr: 136 };
  const tenKhu = en ? TEN_KHU_THE_EN : TEN_KHU_THE;
  const theoO = new Map<string, { ten: string; muc: string | null }[]>();
  for (const [k, c, m] of nd?.k ?? []) { const l = theoO.get(c) ?? []; l.push({ ten: tenKhu[k] ?? k, muc: m }); theoO.set(c, l); }
  if (nd?.m) { const l = theoO.get(nd.m) ?? []; l.push({ ten: en ? "Castle Gate" : "Thành Môn", muc: "thuan" }); theoO.set(nd.m, l); }
  const mucO = (c: string) => {
    const ms = (theoO.get(c) ?? []).map((x) => x.muc).filter((m): m is keyof typeof THU_TU => Boolean(m));
    return ms.length ? ms.sort((a, b) => THU_TU[a] - THU_TU[b])[0]! : null;
  };
  const tuyetDoi = (top: number, left: number, width: number) => ({ display: "flex", position: "absolute" as const, top, left, width });
  const luoiRong = 3 * L.o + 2 * L.gap;
  const x0 = doc ? (W - luoiRong) / 2 : L.x0;
  const cua = nd ? O_9[nd.h] : null;

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", fontFamily: "Sans", color: MAU.chu,
        background: `radial-gradient(circle at 50% ${doc ? 40 : 50}%, #1d2a3a 0%, #121a2c 40%, ${MAU.nen} 75%)` }}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", top: 0, left: 0 }}>
          {sao.map(([x, y, r, o], i) => <circle key={i} cx={x} cy={y} r={r} fill={MAU.chu} fillOpacity={o} />)}
          {CUNG_9.map((c) => {
            const [cx, cy] = O_9[c];
            const m = mucO(c);
            const x = x0 + cx * (L.o + L.gap), y = L.y0 + cy * (L.o + L.gap);
            const mau = m ? MAU_MUC_THE[m]! : null;
            return (
              <g key={c}>
                <rect x={x} y={y} width={L.o} height={L.o} rx={Math.round(L.o * 0.08)} fill={mau ? `${mau}2b` : "rgba(255,255,255,0.05)"}
                  stroke={mau ?? "rgba(255,255,255,0.16)"} strokeWidth={cua && cua[0] === cx && cua[1] === cy ? 3 : 1.5} />
                {cua && cua[0] === cx && cua[1] === cy && (
                  <path d={`M${x + L.o - 22} ${y + 8} l-10 14 h20 z`} fill={MAU.vang} />
                )}
              </g>
            );
          })}
        </svg>
        {CUNG_9.map((c) => {
          const [cx, cy] = O_9[c];
          const x = x0 + cx * (L.o + L.gap), y = L.y0 + cy * (L.o + L.gap);
          const ds = theoO.get(c) ?? [];
          const nhanCung = en ? huongEn(c) : (c === "Trung cung" ? "Giữa nhà" : c);
          return (
            <div key={c} style={{ ...tuyetDoi(y + 10, x + 12, L.o - 24), flexDirection: "column", height: L.o - 20 }}>
              <div style={{ display: "flex", fontSize: L.chu * 0.75, letterSpacing: 2, color: MAU.mo, textTransform: "uppercase" }}>{nhanCung}</div>
              <div style={{ display: "flex", flexDirection: "column", marginTop: "auto" }}>
                {ds.slice(0, 2).map((p, i) => (
                  <div key={i} style={{ display: "flex", fontFamily: "Serif", fontSize: L.phong, color: p.muc ? MAU_MUC_THE[p.muc] : MAU.chu, lineHeight: 1.15 }}>{p.ten}</div>
                ))}
              </div>
            </div>
          );
        })}

        <div style={{ ...tuyetDoi(doc ? 70 : 30, doc ? 0 : x0 + luoiRong + 48, doc ? W : W - x0 - luoiRong - 96), flexDirection: "column", alignItems: doc ? "center" : "flex-start", textAlign: doc ? "center" : "left" }}>
          <div style={{ display: "flex", fontSize: doc ? 26 : 17, letterSpacing: 6, color: MAU.mo, textTransform: "uppercase" }}>
            {nd
              ? (en ? `${TEN_LOAI_HINH_THE_EN[nd.l] ?? nd.l} facing ${huongEn(nd.h)}` : `${TEN_LOAI_HINH_THE[nd.l]} cửa hướng ${nd.h}`)
              : (en ? "Business layout" : "Mặt bằng kinh doanh")}
          </div>
          <div style={{ display: "flex", fontFamily: "Serif", fontSize: L.tieu, marginTop: 8, lineHeight: 1.1 }}>{ten}</div>
          <div style={{ display: "flex", fontFamily: "Serif", fontSize: doc ? 40 : 30, marginTop: 10, color: mauMuc }}>
            {nd ? (en ? `${nd.n} floor plan` : `Sơ đồ năm ${nd.n}`) : (en ? "Where should key zones go?" : "Đặt quầy, chỗ ngồi ở đâu?")}
          </div>
          {!doc && (
            <div style={{ display: "flex", fontSize: 18, color: MAU.mo2, marginTop: 18, lineHeight: 1.4 }}>
              {en
                ? "Green = favorable for key activity · amber = keep quiet this year. North at top, arrow marks entrance."
                : "Lục = nên đặt việc chính · cam = giữ yên năm nay. Bắc ở trên, mũi tên là phía cửa."}
            </div>
          )}
        </div>

        {doc ? (
          <div style={{ ...tuyetDoi(1090, 0, W), flexDirection: "column", alignItems: "center" }}>
            <div style={{ display: "flex", fontSize: 24, color: MAU.mo2, marginBottom: 22 }}>
              {en ? "Green = favorable · amber = keep quiet this year · North at top" : "Lục = nên đặt việc chính · cam = giữ yên năm nay · Bắc ở trên"}
            </div>
            <ChanQr url={qr} canh={L.qr} loiMoi={en ? "Scan to map your storefront — 2 minutes" : "Quét để lập sơ đồ mặt bằng của bạn — 2 phút"} doc lang={lang} />
          </div>
        ) : (
          <div style={{ ...tuyetDoi(H - L.qr - 40, W - L.qr - 48 - 300, L.qr + 300), justifyContent: "flex-end", alignItems: "flex-end" }}>
            <ChanQr url={qr} canh={L.qr} loiMoi={en ? "Scan to map your space" : "Quét để lập sơ đồ của bạn"} lang={lang} />
          </div>
        )}
      </div>
    ),
    { width: W, height: H, ...(fonts.length ? { fonts } : {}) },
  );
}

void HUONG_8;

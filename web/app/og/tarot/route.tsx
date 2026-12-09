// GET /og/tarot?ma=…[&khung=doc][&lang=en] — TR-3: ảnh thẻ "Câu trả lời của lá bài".
import { ImageResponse } from "next/og";
import { docMaTarot, tuTuMa } from "@/lib/ma-moi";
import { anhLaOg, bam, ChanQr, CO_ANH, khungTuThamSo, langTuThamSo, MAU, napPhong, saoRai } from "@/lib/og-chung";
import { GOC_QR, urlQr } from "@/lib/the-chia-se";
import { tenTheTarotEn } from "@/lib/chu/the-chia-se";

export const runtime = "nodejs";
const MAU_NG = { tien: MAU.ngoc, dieu_kien: MAU.vang, cho: "#f0b35c" } as const;

export async function GET(req: Request) {
  const url = new URL(req.url);
  const lang = langTuThamSo(url.searchParams.get("lang"));
  const en = lang === "en";
  const ma = url.searchParams.get("ma") ?? "";
  const nd = docMaTarot(ma);
  const khung = khungTuThamSo(url.searchParams.get("khung"));
  const doc = khung === "doc";
  const { width: W, height: H } = CO_ANH[khung];
  const fonts = await napPhong();
  const tu = nd ? tuTuMa("ta", ma) : null;
  const qr = en
    ? (nd && tu ? urlQr(`${GOC_QR}/en/card/tarot/${ma}?tu=${tu}`, `${GOC_QR}/en/tarot?tu=${tu}`) : `${GOC_QR}/en/tarot`)
    : (nd && tu ? urlQr(`${GOC_QR}/the/tarot/${ma}?tu=${tu}`, `${GOC_QR}/tarot?tu=${tu}`) : `${GOC_QR}/tarot`);
  const sao = saoRai(bam(ma || "tarot"), doc ? 110 : 70, W, H);
  const la = (nd?.l ?? [["dai_0", false, en ? "The Fool" : "Chàng Khờ", en ? "Card for your question" : "Lá cho câu hỏi"]]).slice(0, 5);
  const ten = en
    ? (nd ? tenTheTarotEn(nd.t) : "My Tarot answer")
    : (nd?.t.trim() ? `Lá bài trả lời ${nd.t.trim()}` : "Lá bài trả lời tôi");
  const tranh = await Promise.all(la.map(([id]) => anhLaOg(id)));
  const rong = doc ? Math.min(170, (W - 120) / la.length - 16) : Math.min(120, 560 / la.length - 14);
  const cao = rong * (200 / 120);
  const mauNg = nd ? MAU_NG[nd.n] : MAU.vang;
  const abs = (top: number, left: number, width: number) => ({ display: "flex", position: "absolute" as const, top, left, width });
  const nhanNguoc = en ? "REV" : "NGƯỢC";

  const hangLa = (
    <div style={{ display: "flex", gap: 14, justifyContent: "center" }}>
      {la.map(([id, nguoc, tenLa, vt], i) => (
        <div key={`${id}${i}`} style={{ display: "flex", flexDirection: "column", alignItems: "center", width: rong }}>
          {tranh[i] ? (
            <div style={{ display: "flex", width: rong, height: cao, borderRadius: 12, border: `4px solid ${MAU.vang}`, background: MAU.giay, position: "relative", overflow: "hidden" }}>
              {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
              <img src={tranh[i]!} width={rong - 8} height={cao - 8} style={{ objectFit: "cover", borderRadius: 8, ...(nguoc ? { transform: "rotate(180deg)" } : {}) }} />
              {nguoc ? <div style={{ display: "flex", position: "absolute", top: 8, right: 8, background: "#b9772f", color: "#fff8e6", fontSize: doc ? 16 : 12, padding: "2px 8px", borderRadius: 10 }}>{nhanNguoc}</div> : null}
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "space-between", width: rong, height: cao,
              borderRadius: 12, background: MAU.giay, border: `4px solid ${MAU.vang}`, padding: 10, position: "relative" }}>
              {nguoc ? <div style={{ display: "flex", position: "absolute", top: 8, right: 8, background: "#b9772f", color: "#fff8e6", fontSize: doc ? 16 : 12, padding: "2px 8px", borderRadius: 10 }}>{nhanNguoc}</div> : null}
              <div style={{ display: "flex", flex: 1, alignItems: "center", justifyContent: "center" }}>
                <svg width={rong * 0.42} height={rong * 0.42} viewBox="0 0 20 20"><path d="M10,0 L12.2,7.8 L20,10 L12.2,12.2 L10,20 L7.8,12.2 L0,10 L7.8,7.8 Z" fill="#2a2140" fillOpacity={nguoc ? 0.45 : 0.85} /></svg>
              </div>
              <div style={{ display: "flex", fontFamily: "Serif", fontSize: doc ? 22 : 16, color: "#2a2140", textAlign: "center", lineHeight: 1.1 }}>{tenLa}</div>
            </div>
          )}
          <div style={{ display: "flex", marginTop: 8, fontFamily: "Serif", fontSize: doc ? 22 : 15, color: MAU.chu, textAlign: "center", lineHeight: 1.1 }}>{tenLa}</div>
          <div style={{ display: "flex", marginTop: 4, fontSize: doc ? 18 : 13, color: MAU.mo2, textAlign: "center" }}>{vt}</div>
        </div>
      ))}
    </div>
  );

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", fontFamily: "Sans", color: MAU.chu,
        background: `radial-gradient(circle at 50% 30%, #1d1a3f 0%, #121632 45%, ${MAU.nen} 80%)` }}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", top: 0, left: 0 }}>
          {sao.map(([x, y, r, o], i) => <circle key={i} cx={x} cy={y} r={r} fill={MAU.chu} fillOpacity={o} />)}
        </svg>
        <div style={{ ...abs(doc ? 90 : 46, 0, W), flexDirection: "column", alignItems: "center", textAlign: "center" }}>
          <div style={{ display: "flex", fontSize: doc ? 26 : 17, letterSpacing: 6, color: MAU.mo, textTransform: "uppercase" }}>
            Tarot · {nd?.w ?? (en ? "one question, a few cards" : "một câu hỏi, vài lá bài")}
          </div>
          <div style={{ display: "flex", fontFamily: "Serif", fontSize: doc ? 62 : 42, marginTop: 8 }}>{ten}</div>
          <div style={{ display: "flex", fontFamily: "Serif", fontSize: doc ? 52 : 36, marginTop: 6, color: mauNg }}>
            {nd?.h ?? (en ? "Yes, conditional, or pause first?" : "Có, có điều kiện hay chưa nên vội?")}
          </div>
        </div>
        <div style={{ ...abs(doc ? 400 : 210, 0, W), justifyContent: "center" }}>{hangLa}</div>
        {doc && nd ? (
          <div style={{ ...abs(400 + cao + 90, 90, W - 180), justifyContent: "center", textAlign: "center", fontSize: 30, lineHeight: 1.45, color: MAU.mo2 }}>{nd.c}</div>
        ) : null}
        {doc ? (
          <div style={{ ...abs(1060, 0, W), flexDirection: "column", alignItems: "center" }}>
            <div style={{ display: "flex", fontSize: 22, color: MAU.mo2, marginBottom: 20 }}>
              {en ? "Cards offer perspective — the decision is always yours" : "Lá bài cho hướng nghiêng, quyết định là của người hỏi"}
            </div>
            <ChanQr url={qr} canh={190} loiMoi={en ? "Scan to pull cards for your question — 1 minute, no account needed" : "Quét để rút bài cho việc của bạn — 1 phút, không cần tài khoản"} doc lang={lang} />
          </div>
        ) : (
          <div style={{ ...abs(H - 176, W - 136 - 48 - 300, 136 + 300), justifyContent: "flex-end", alignItems: "flex-end" }}>
            <ChanQr url={qr} canh={136} loiMoi={en ? "Scan to pull your cards" : "Quét để rút bài cho việc của bạn"} lang={lang} />
          </div>
        )}
      </div>
    ),
    { width: W, height: H, ...(fonts.length ? { fonts } : {}) },
  );
}

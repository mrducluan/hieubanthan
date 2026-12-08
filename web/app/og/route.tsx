// GET /og?ma=…[&kieu=moi][&khung=doc][&lang=en] — ảnh thẻ chia sẻ (OG + tải về). Dữ liệu CHỈ từ mã đã ký.
import type { ReactElement } from "react";
import { ImageResponse } from "next/og";
import { docMa, tuTuMa, type NoiDungMa } from "@/lib/ma-moi";
import { anhLaOg, bam, ChanQr, CO_ANH, khungTuThamSo, langTuThamSo, MAU, napPhong, saoRai } from "@/lib/og-chung";
import { GOC_QR, urlQr } from "@/lib/the-chia-se";
import { TEN_SO_EN } from "@/lib/chu/the-chia-se";
import { HinhMang, MANG_HINH, NHAN_MANG, NHAN_MANG_EN, type MangHinh } from "./hinh";

export const runtime = "nodejs";

const TEN = ["Đường đời", "Sứ mệnh", "Linh hồn", "Nhân cách"];
const goc = (s: number) => (s > 9 ? String(s).split("").reduce((a, c) => a + Number(c), 0) : s);

function VongSo({ cx, cy, r, so }: { cx: number; cy: number; r: number; so: number[] }) {
  const diem = (n: number) => {
    const g = -Math.PI / 2 + (2 * Math.PI * (n - 1)) / 9;
    return [cx + r * Math.cos(g), cy + r * Math.sin(g)] as const;
  };
  const co = new Set(so.map(goc));
  const p = so.map((s) => diem(goc(s)));
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={MAU.vang} strokeOpacity="0.22" strokeWidth="2" />
      <circle cx={cx} cy={cy} r={r + 44} fill="none" stroke={MAU.trang} strokeOpacity="0.14" strokeWidth="2" strokeDasharray="4 14" />
      <circle cx={cx} cy={cy} r={r * 0.55} fill="none" stroke={MAU.trang} strokeOpacity="0.1" strokeWidth="1.5" />
      {p.length > 1 && <polygon points={p.map(([x, y]) => `${x},${y}`).join(" ")} fill={MAU.vang} fillOpacity="0.07" stroke={MAU.vang} strokeOpacity="0.8" strokeWidth="2.5" strokeLinejoin="round" />}
      {Array.from({ length: 9 }, (_, i) => {
        const [x, y] = diem(i + 1);
        const sang = co.has(i + 1);
        return <circle key={i} cx={x} cy={y} r={sang ? 13 : 6} fill={sang ? MAU.vang : MAU.chu} fillOpacity={sang ? 1 : 0.5} />;
      })}
    </g>
  );
}

function NhanVong({ cx, cy, r, co }: { cx: number; cy: number; r: number; co: number }) {
  return Array.from({ length: 9 }, (_, i) => {
    const g = -Math.PI / 2 + (2 * Math.PI * i) / 9;
    const x = cx + (r + co * 1.25) * Math.cos(g), y = cy + (r + co * 1.25) * Math.sin(g);
    return (
      <div key={i} style={{ display: "flex", position: "absolute", left: x - co, top: y - co * 0.7, width: co * 2, justifyContent: "center", fontSize: co, color: MAU.mo2, fontFamily: "Serif" }}>
        {String(i + 1)}
      </div>
    );
  });
}

function TheHoSo({ nd, doc, qr, W, H, lang = "vi" }: { nd: NoiDungMa; doc: boolean; qr: string; W: number; H: number; lang?: "vi" | "en" }) {
  const en = lang === "en";
  const ten = en ? TEN_SO_EN : TEN;
  const sao = saoRai(bam(nd.t + nd.so.join()), doc ? 80 : 60, W, H);
  const v = doc ? { cx: 540, cy: 505, r: 232 } : { cx: 900, cy: 262, r: 168 };
  const chips = (
    <div style={{ display: "flex", gap: doc ? 22 : 16 }}>
      {nd.so.map((s, i) => (
        <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: doc ? "14px 26px" : "10px 18px", borderRadius: 18, background: "rgba(255,255,255,0.05)", border: "1px solid rgba(233,196,106,0.18)" }}>
          <div style={{ display: "flex", fontSize: doc ? 50 : 38, color: MAU.vang, fontFamily: "Serif", lineHeight: 1.1 }}>{String(s)}</div>
          <div style={{ display: "flex", fontSize: doc ? 20 : 15, color: MAU.mo }}>{ten[i]}</div>
        </div>
      ))}
    </div>
  );
  return (
    <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: `radial-gradient(circle at ${Math.round((v.cx / W) * 100)}% ${Math.round((v.cy / H) * 100)}%, #2a2350 0%, ${MAU.nen} 60%)`, color: MAU.chu, fontFamily: "Sans" }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", top: 0, left: 0 }}>
        {sao.map(([x, y, r, o], i) => <circle key={i} cx={x} cy={y} r={r} fill={MAU.chu} fillOpacity={o} />)}
        {VongSo({ cx: v.cx, cy: v.cy, r: v.r, so: nd.so })}
      </svg>
      {NhanVong({ cx: v.cx, cy: v.cy, r: v.r, co: doc ? 30 : 22 })}
      {doc ? (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", position: "absolute", top: 0, left: 0, width: W, height: H }}>
          <div style={{ display: "flex", marginTop: 64, fontSize: 28, letterSpacing: 6, color: MAU.mo, textTransform: "uppercase" }}>{en ? "Numerology profile" : "Hồ sơ bản thân"}</div>
          <div style={{ display: "flex", marginTop: 10, fontSize: 52, fontFamily: "Serif" }}>{nd.t}</div>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", position: "absolute", top: v.cy - 120, left: 0, width: W }}>
            <div style={{ display: "flex", fontSize: 190, lineHeight: 1, color: MAU.vang, fontFamily: "Serif" }}>{String(nd.so[0])}</div>
            <div style={{ display: "flex", fontSize: 24, color: MAU.mo2 }}>{en ? "Life Path" : "Đường đời"}</div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", position: "absolute", top: 832, left: 0, width: W }}>
            {nd.k && <div style={{ display: "flex", fontSize: 44, fontFamily: "Serif", marginBottom: 26, maxWidth: 940, textAlign: "center" }}>{nd.k}</div>}
            {chips}
          </div>
          <div style={{ display: "flex", position: "absolute", top: 1050, left: 0, width: W, justifyContent: "center" }}>
            <ChanQr url={qr} canh={190} loiMoi={en ? "Scan to see your numbers" : "Quét để xem con số của bạn"} doc lang={lang} />
          </div>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", position: "absolute", top: 54, left: 70, width: 600 }}>
          <div style={{ display: "flex", fontSize: 22, letterSpacing: 6, color: MAU.mo, textTransform: "uppercase" }}>{en ? "Numerology profile" : "Hồ sơ bản thân"}</div>
          <div style={{ display: "flex", marginTop: 10, fontSize: 46, fontFamily: "Serif" }}>{nd.t}</div>
          <div style={{ display: "flex", alignItems: "flex-end", marginTop: 6 }}>
            <div style={{ display: "flex", fontSize: 168, lineHeight: 1, color: MAU.vang, fontFamily: "Serif" }}>{String(nd.so[0])}</div>
            <div style={{ display: "flex", fontSize: 22, color: MAU.mo2, marginLeft: 16, marginBottom: 26 }}>{en ? "Life Path" : "Đường đời"}</div>
          </div>
          {nd.k && <div style={{ display: "flex", fontSize: 32, fontFamily: "Serif", marginTop: 2, marginBottom: 22 }}>{nd.k}</div>}
          {chips}
        </div>
      )}
      {!doc && (
        <div style={{ display: "flex", position: "absolute", top: H - 24 - 128, left: 70, width: W - 70 - 32, justifyContent: "space-between", alignItems: "flex-end" }}>
          <div style={{ display: "flex", fontSize: 18, color: MAU.mo }}>{en ? "Hieuban · Numerology" : "Hiểu Bản Thân · thần số học"}</div>
          <ChanQr url={qr} canh={128} loiMoi={en ? "Scan to see your numbers" : "Quét để xem con số của bạn"} lang={lang} />
        </div>
      )}
    </div>
  );
}

function TheMoi({ nd, qr, W, H, lang = "vi" }: { nd: NoiDungMa; qr: string; W: number; H: number; lang?: "vi" | "en" }) {
  const en = lang === "en";
  const sao = saoRai(bam(`moi${nd.t}`), 60, W, H);
  const cx = 900, cy = 280;
  return (
    <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: `radial-gradient(circle at 72% 44%, #2b2152 0%, ${MAU.nen} 60%)`, color: MAU.chu, fontFamily: "Sans" }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", top: 0, left: 0 }}>
        {sao.map(([x, y, r, o], i) => <circle key={i} cx={x} cy={y} r={r} fill={MAU.chu} fillOpacity={o} />)}
        <ellipse cx={cx - 70} cy={cy} rx="180" ry="104" fill="none" stroke={MAU.vang} strokeOpacity="0.7" strokeWidth="2.5" transform={`rotate(-18 ${cx - 70} ${cy})`} />
        <ellipse cx={cx + 70} cy={cy} rx="180" ry="104" fill="none" stroke={MAU.trang} strokeOpacity="0.7" strokeWidth="2.5" strokeDasharray="6 10" transform={`rotate(18 ${cx + 70} ${cy})`} />
        <circle cx={cx} cy={cy} r="10" fill={MAU.chu} fillOpacity="0.9" />
        <circle cx={cx - 215} cy={cy + 60} r="46" fill="#3a2f12" stroke={MAU.vang} strokeWidth="3" />
        <circle cx={cx + 215} cy={cy + 60} r="46" fill="#241d4a" stroke={MAU.trang} strokeWidth="3" />
      </svg>
      <div style={{ display: "flex", position: "absolute", left: cx - 215 - 46, top: cy + 60 - 34, width: 92, justifyContent: "center", fontSize: 52, fontFamily: "Serif", color: MAU.vang }}>{String(nd.so[0])}</div>
      <div style={{ display: "flex", position: "absolute", left: cx + 215 - 46, top: cy + 60 - 34, width: 92, justifyContent: "center", fontSize: 52, fontFamily: "Serif", color: MAU.trang }}>?</div>
      <div style={{ display: "flex", flexDirection: "column", position: "absolute", top: 70, left: 70, width: 520 }}>
        <div style={{ display: "flex", fontSize: 22, letterSpacing: 6, color: MAU.mo, textTransform: "uppercase" }}>{en ? "Compatibility invite" : "Lời mời hợp đôi"}</div>
        <div style={{ display: "flex", marginTop: 16, fontSize: 52, lineHeight: 1.15, fontFamily: "Serif" }}>{en ? `${nd.t} invited you to compare charts` : `${nd.t} mời bạn xem hai người`}</div>
        <div style={{ display: "flex", marginTop: 22, fontSize: 26, color: MAU.mo2 }}>
          {en ? `${nd.t}'s Life Path: ${nd.so[0]}${nd.k ? ` — ${nd.k}` : ""}` : `Đường đời của ${nd.t}: ${nd.so[0]}${nd.k ? ` — ${nd.k}` : ""}`}
        </div>
        <div style={{ display: "flex", marginTop: 26, fontSize: 30, color: MAU.vang, fontFamily: "Serif" }}>
          {en ? "Where do your numbers align and differ?" : "Con số của bạn hoà ở đâu, khác ở đâu?"}
        </div>
      </div>
      <div style={{ display: "flex", position: "absolute", top: H - 24 - 128, left: 70, width: W - 70 - 32, justifyContent: "space-between", alignItems: "flex-end" }}>
        <div style={{ display: "flex", fontSize: 18, color: MAU.mo }}>{en ? "Hieuban · Numerology compatibility, no arbitrary scores" : "Hiểu Bản Thân · hợp đôi thần số, không chấm điểm"}</div>
        <ChanQr url={qr} canh={128} loiMoi={en ? "Scan to accept invite" : "Quét để nhận lời mời"} lang={lang} />
      </div>
    </div>
  );
}

function TheKienThuc({ tieuDe, qr, W, H, lang = "vi" }: { tieuDe: string; qr: string; W: number; H: number; lang?: "vi" | "en" }) {
  const en = lang === "en";
  const sao = saoRai(bam(tieuDe || "hbt"), 70, W, H);
  return (
    <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: `radial-gradient(circle at 50% 0%, #2a2350 0%, ${MAU.nen} 60%)`, color: MAU.chu, fontFamily: "Sans" }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", top: 0, left: 0 }}>
        {sao.map(([x, y, r, o], i) => <circle key={i} cx={x} cy={y} r={r} fill={MAU.chu} fillOpacity={o} />)}
        <path d="M600 350 C 500 310, 330 310, 210 342 L 210 440 C 330 408, 500 408, 600 448 Z" fill="rgba(233,196,106,0.06)" stroke={MAU.vang} strokeOpacity="0.45" strokeWidth="2" />
        <path d="M600 350 C 700 310, 870 310, 990 342 L 990 440 C 870 408, 700 408, 600 448 Z" fill="rgba(185,167,255,0.05)" stroke={MAU.trang} strokeOpacity="0.4" strokeWidth="2" />
        <line x1="600" y1="350" x2="600" y2="448" stroke={MAU.vang} strokeOpacity="0.5" strokeWidth="2" />
        <circle cx="600" cy="320" r="5" fill={MAU.vang} />
        <circle cx="520" cy="282" r="3" fill={MAU.chu} fillOpacity="0.8" />
        <circle cx="690" cy="276" r="3.5" fill={MAU.chu} fillOpacity="0.8" />
        <polyline points="520,282 600,320 690,276" fill="none" stroke={MAU.vang} strokeOpacity="0.5" strokeWidth="1.5" />
      </svg>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", position: "absolute", top: 70, left: 100, width: W - 200 }}>
        <div style={{ display: "flex", fontSize: 24, letterSpacing: 6, color: MAU.mo, textTransform: "uppercase" }}>
          {en ? (tieuDe ? "Hieuban · Library" : "Hieuban") : tieuDe ? "Thư viện kiến thức" : "Hiểu Bản Thân"}
        </div>
        <div style={{ display: "flex", marginTop: 24, fontSize: tieuDe.length > 60 ? 50 : 60, fontFamily: "Serif", textAlign: "center", lineHeight: 1.2, justifyContent: "center" }}>
          {tieuDe || (en ? "Eastern & Western self-understanding" : "Bạn là số mấy?")}
        </div>
      </div>
      <div style={{ display: "flex", position: "absolute", top: H - 24 - 112, left: 40, width: W - 40 - 32, justifyContent: "space-between", alignItems: "flex-end" }}>
        <div style={{ display: "flex", fontSize: 18, color: MAU.mo }}>
          {en ? "Eastern & Western self-understanding · BaZi · Zi Wei · Tarot · Numerology" : "Thần số học · Tử vi · Bát tự · Kinh Dịch · Phong thuỷ"}
        </div>
        <ChanQr url={qr} canh={112} loiMoi={en ? "Scan to read more" : "Quét để đọc tiếp"} lang={lang} />
      </div>
    </div>
  );
}

function TheMang({ mang, tieuDe, nhan, tot, so, hao, tranh, qr, W, H, lang = "vi" }: {
  mang: MangHinh; tieuDe: string; nhan: string; tot: string[]; so: string; hao: number[]; tranh?: string | null; qr: string; W: number; H: number; lang?: "vi" | "en";
}) {
  const en = lang === "en";
  return (
    <div style={{ width: "100%", height: "100%", display: "flex", position: "relative",
      background: `radial-gradient(circle at 78% 50%, #2a2350 0%, ${MAU.nen} 60%)`, color: MAU.chu, fontFamily: "Sans" }}>
      {tranh ? (
        <div style={{ display: "flex", position: "absolute", left: 930 - 150, top: 315 - 250, width: 300, height: 500, borderRadius: 14, border: "4px solid #E9C46A", overflow: "hidden" }}>
          {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
          <img src={tranh} width={292} height={492} style={{ objectFit: "cover" }} />
        </div>
      ) : <HinhMang mang={mang} tot={tot} so={so || "?"} hao={hao} en={en} />}
      <div style={{ position: "absolute", left: 64, top: 70, width: 600, display: "flex", flexDirection: "column" }}>
        <div style={{ display: "flex", fontSize: 24, letterSpacing: 5, color: MAU.vang, textTransform: "uppercase" }}>
          {en ? NHAN_MANG_EN[mang] : NHAN_MANG[mang]}
        </div>
        <div style={{ display: "flex", fontSize: tieuDe.length > 70 ? 44 : tieuDe.length > 45 ? 52 : 60, marginTop: 22, fontFamily: "Serif", lineHeight: 1.18 }}>
          {tieuDe}
        </div>
        {nhan && <div style={{ display: "flex", fontSize: 26, marginTop: 26, color: MAU.mo2 }}>{nhan}</div>}
      </div>
      <div style={{ display: "flex", position: "absolute", top: H - 24 - 112, left: 40, width: 600, alignItems: "flex-end" }}>
        <ChanQr url={qr} canh={112} loiMoi={en ? "Scan to read more" : "Quét để đọc tiếp"} lang={lang} />
      </div>
    </div>
  );
}

export async function GET(req: Request) {
  const url = new URL(req.url);
  const lang = langTuThamSo(url.searchParams.get("lang"));
  const en = lang === "en";
  const ma = url.searchParams.get("ma") ?? "";
  const nd = docMa(ma);
  const moi = url.searchParams.get("kieu") === "moi";
  const tieuDe = (url.searchParams.get("tieu_de") ?? "").slice(0, 110);
  const khung = khungTuThamSo(url.searchParams.get("khung"));
  const fonts = await napPhong();

  let anh: ReactElement;
  let co = CO_ANH.ngang;
  if (nd && moi) {
    const tu = tuTuMa("hd", ma);
    const qr = en
      ? urlQr(`${GOC_QR}/en/compatibility/${ma}?tu=${tu}`, `${GOC_QR}/en/compatibility?tu=${tu}`)
      : urlQr(`${GOC_QR}/hop-doi/${ma}?tu=${tu}`, `${GOC_QR}/hop-doi?tu=${tu}`);
    anh = <TheMoi nd={nd} qr={qr} W={co.width} H={co.height} lang={lang} />;
  } else if (nd) {
    co = CO_ANH[khung];
    const tu = tuTuMa("th", ma);
    const qr = en
      ? urlQr(`${GOC_QR}/en/card/${ma}?tu=${tu}`, `${GOC_QR}/en?tu=${tu}`)
      : urlQr(`${GOC_QR}/the/${ma}?tu=${tu}`, `${GOC_QR}/?tu=${tu}`);
    anh = <TheHoSo nd={nd} doc={khung === "doc"} qr={qr} W={co.width} H={co.height} lang={lang} />;
  } else {
    const duongRaw = url.searchParams.get("duong") ?? "";
    const duongQr = /^\/(?!\/)[a-z0-9/_-]{0,180}$/i.test(duongRaw) ? duongRaw : "";
    const qrMacDinh = duongQr ? `${GOC_QR}${duongQr}` : en ? `${GOC_QR}/en` : GOC_QR;
    const mangTs = url.searchParams.get("mang") ?? "";
    const mang = tieuDe && (MANG_HINH as readonly string[]).includes(mangTs) ? (mangTs as MangHinh) : null;
    anh = mang ? (
      <TheMang mang={mang} tieuDe={tieuDe} nhan={(url.searchParams.get("nhan") ?? "").slice(0, 60)}
        tot={(url.searchParams.get("tot") ?? "").split(",").map((x) => x.trim()).filter(Boolean).slice(0, 8)}
        so={(url.searchParams.get("so") ?? "").replace(/[^0-9]/g, "").slice(0, 2)}
        hao={(url.searchParams.get("hao") ?? "").replace(/[^01]/g, "").slice(0, 6).split("").map(Number)}
        tranh={mang === "tarot" ? await anhLaOg(url.searchParams.get("la") ?? "") : null}
        qr={qrMacDinh} W={co.width} H={co.height} lang={lang} />
    ) : <TheKienThuc tieuDe={tieuDe} qr={qrMacDinh} W={co.width} H={co.height} lang={lang} />;
  }
  return new ImageResponse(anh, { ...co, ...(fonts.length ? { fonts } : {}),
    ...(!nd ? { headers: { "cache-control": "public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400" } } : {}) });
}

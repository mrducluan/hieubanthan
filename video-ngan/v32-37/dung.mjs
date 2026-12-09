// Dựng video lô v32–37 (HyperFrames) từ kich-ban.json + ảnh chụp giao diện thật ui/ (chup-ui.mjs) + giọng giong/ (giong.py).
//   node dung.mjs [mã video…]      → hf-<mã>/index.html + assets/
// Khác bộ v28–31:
//  · bố cục theo vùng an toàn TikTok/Reels/Shorts (chữ quan trọng trong y 288–1248, x 120–888); phụ đề ở đáy vùng đó;
//  · kiểu cảnh "hook" (ảnh phủ kín + câu hỏi to có sẵn từ khung 0), "the" (câu tự soi), "ket" (lời mời cuối);
//  · khoanh sáng đúng lúc giọng đọc nói tới (mốc từng chữ của giọng), nhiều khung cùng lúc, màu cam/xanh, phóng nhẹ + tiếng ting;
//  · phụ đề sáng từng chữ theo giọng.
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const DIR = path.dirname(fileURLToPath(import.meta.url));
const KB = JSON.parse(fs.readFileSync(path.join(DIR, "kich-ban.json"), "utf8"));
const UI = JSON.parse(fs.readFileSync(path.join(DIR, "ui", "ui.json"), "utf8"));
const GIONG_TEP = path.join(DIR, "giong", "giong.json");
const GIONG = fs.existsSync(GIONG_TEP) ? JSON.parse(fs.readFileSync(GIONG_TEP, "utf8")) : {};
const chon = process.argv.slice(2);
const W = 1080, H = 1920;
const KHUNG = { x: 112, y: 540, w: 800, thanh: 70 };          // khung trình duyệt (chữ trong khung lọt vùng an toàn)
const THAN_Y = KHUNG.y + KHUNG.thanh, THAN_H = H - THAN_Y;
const NEO = 238;                                               // tâm vùng đang nói, tính từ đầu thân khung (≈ y 850)
const CUA_SO = 470;                                            // phần thân khung nhìn rõ (trên phụ đề)
const KHE = 26;
const VAO = 0.12;                                              // giọng vào sau đầu cảnh
const MAU = { cam: "#F4A261", xanh: "#7BD389" };

const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const r2 = x => Math.round(x * 100) / 100;
const nhan = s => String(s).split(/(\*[^*]+\*)/).map(p => p.startsWith("*") ? `<em>${esc(p.slice(1, -1))}</em>` : esc(p)).join("");
const tieuDe = s => String(s).split("|").map(dong => tieuDe1(dong.trim())).join("<br>");
const tieuDe1 = s => String(s).split(/\s+/).reduce((o, w) => { const mo = (o.trong ? 1 : 0); let h = ""; for (const ch of w) { if (ch === "*") { o.trong = !o.trong; h += o.trong ? "<em>" : "</em>"; } else h += esc(ch); } if (o.trong) h += "</em>"; o.out.push(`<span class="w">${(mo ? "<em>" : "") + h}</span>`.replace(/<em><\/em>/g, "")); return o; }, { out: [], trong: false }).out.join(" ");
const chuan = s => s.normalize("NFC").toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, "").trim();

// Giây giọng đọc nói tới cụm chữ `cum` (theo mốc từng chữ); không thấy → null
function lucNoi(tu, cum) {
  if (!tu || !cum) return null;
  const can = chuan(cum).split(/\s+/); const ds = tu.map(t => chuan(t.w));
  for (let i = 0; i + can.length <= ds.length; i++) if (can.every((w, j) => ds[i + j] === w)) return tu[i].a;
  return null;
}

// Phụ đề từ mốc từng chữ: cụm ≤ 7 chữ, ngắt ở dấu câu; "hiểu bản chấm com" → "hieuban.com"
function phuDeTu(tu, giay) {
  const tu2 = [];
  // cụm đọc thành chữ → chữ số trên phụ đề (thử cụm dài trước)
  const THAY = { "hiểu bản chấm com": "hieuban.com", "hai không hai bảy": "2027", "hai không hai tám": "2028", "hai không hai sáu": "2026",
    "sáu mươi bảy trên một trăm": "67/100", "hai mươi trên hai mươi": "20/20", "năm trên mười lăm": "5/15", "sáu mươi bảy": "67", "hai mươi hai": "22", "mười một": "11" };
  for (let i = 0; i < tu.length; i++) {
    let xong = false;
    for (let n = 6; n >= 2 && !xong; n--) {
      if (i + n > tu.length) continue;
      const thay = THAY[tu.slice(i, i + n).map(t => chuan(t.w)).join(" ")];
      if (!thay) continue;
      if (/[.,?!:;…]$/.test(tu.slice(i, i + n - 1).map(t => t.w).join(" "))) continue;
      const cuoi = tu[i + n - 1]; tu2.push({ w: thay + (cuoi.w.match(/[.,?!:;…]+$/) || [""])[0], a: tu[i].a, b: cuoi.b }); i += n - 1; xong = true;
    }
    if (!xong) tu2.push(tu[i]);
  }
  const cum = []; let cur = [];
  for (const t of tu2) { cur.push(t); const dai = t.b - cur[0].a; if ((/[.?!]$/.test(t.w) && cur.length >= 3) || (/[,:;…]$/.test(t.w) && dai >= 1.8) || cur.length >= 10) { cum.push(cur); cur = []; } }
  if (cur.length) { if (cum.length && (cur.length < 4 || cur[cur.length - 1].b - cur[0].a < 1) && cum[cum.length - 1].length + cur.length <= 13) cum[cum.length - 1].push(...cur); else cum.push(cur); }
  return cum.map((c, i) => ({ a: c[0].a, b: i < cum.length - 1 ? cum[i + 1][0].a : Math.min(giay + .3, c[c.length - 1].b + .45), tu: c }));
}

// Cột ảnh của một cảnh giao diện + các điểm dừng cuộn (mỗi điểm dừng có thể nhiều khung)
function cot(c) {
  const ten = [];
  for (const n of c.nhin) { const a = n.split("/")[0]; if (!ten.includes(a)) ten.push(a); }
  for (const a of c.duoi ?? []) if (!ten.includes(a)) ten.push(a);
  let y = 0; const anh = {};
  for (const a of ten) { const m = UI[a]; if (!m) throw new Error("thiếu ảnh " + a); const ty = KHUNG.w / m.w; anh[a] = { y, ty, h: m.h * ty }; y += m.h * ty + KHE; }
  const cao = y - KHE;
  const dung = c.nhin.map(n => {
    const [a, rest] = n.split("/"); const A = anh[a];
    const [vungs, mau] = (rest ?? "").split("@");
    const hop = (vungs ? vungs.split(",") : []).map(g => {
      const o = g.split("+").map(x => UI[a].vung[x]);
      if (!o.every(Boolean)) throw new Error("thiếu vùng " + n);
      const v = o.reduce((g2, b) => { const x = Math.min(g2.x, b.x), y2 = Math.min(g2.y, b.y); return { x, y: y2, w: Math.max(g2.x + g2.w, b.x + b.w) - x, h: Math.max(g2.y + g2.h, b.y + b.h) - y2 }; });
      return { x: v.x * A.ty, y: A.y + v.y * A.ty, w: v.w * A.ty, h: v.h * A.ty };
    });
    let dich = -A.y;
    if (hop.length) {
      const y0 = Math.min(...hop.map(b => b.y)), y1 = Math.max(...hop.map(b => b.y + b.h));
      dich = (y1 - y0) > CUA_SO - 40 ? 30 - y0 : NEO - (y0 + y1) / 2;
    }
    dich = Math.min(0, Math.max(Math.min(0, THAN_H - cao), dich));
    return { dich: r2(dich), hop, mau: MAU[mau] };
  });
  return { ten, anh, dung, cao };
}

function dung(v) {
  const ra = path.join(DIR, `hf-${v.ma}`), as = path.join(ra, "assets");
  fs.rmSync(as, { recursive: true, force: true });
  fs.mkdirSync(path.join(as, "vo"), { recursive: true });
  const duAn = { "package.json": { name: `hf-${v.ma}`, private: true, type: "module" }, "meta.json": { id: `hf-${v.ma}`, name: `hf-${v.ma}` } };
  for (const [f, noi] of Object.entries(duAn)) if (!fs.existsSync(path.join(ra, f))) fs.writeFileSync(path.join(ra, f), JSON.stringify(noi, null, 2) + "\n");
  fs.copyFileSync(path.join(DIR, "../../web/public/thuong-hieu/logo-doc-nen-toi-trong-suot.svg"), path.join(as, "logo.svg"));

  let S = 0;
  const ds = v.canh.map((c, i) => {
    const g = GIONG[`${v.ma}-${i + 1}`];
    const giay = g ? g.giay : 4;
    if (g) fs.copyFileSync(path.join(DIR, "giong", g.tep), path.join(as, "vo", g.tep));
    const cuoi = i === v.canh.length - 1;
    const kieu = c.kieu ?? "ui";
    const D = r2(giay + VAO + (kieu === "hook" ? .3 : .45) + (cuoi ? 1.8 : 0));
    const r = { c, k: i + 1, S: r2(S), D, giay, g, tu: g?.tu ?? [], cuoi, kieu, ...(kieu === "ui" ? cot(c) : {}) };
    S += D; return r;
  });
  const T = r2(S);
  for (const d of ds) for (const a of d.ten ?? []) fs.copyFileSync(path.join(DIR, "ui", `${a}.png`), path.join(as, `${a}.png`));
  for (const a of new Set([...ds.map(d => d.c.anh).filter(Boolean), "linh_vat_mui", "hoa_mai"])) fs.copyFileSync(path.join(DIR, "anh", `${a}.jpg`), path.join(as, `${a}.jpg`));

  let seed = 17 + v.ma.charCodeAt(2); const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  const canhHoa = (k, n) => Array.from({ length: n }, (_, j) => `<i class="hoa ${j % 3 ? "dao" : "mai"}" id="p${k}-${j}" style="left:${(rnd() * (W - 40)).toFixed(0)}px;top:-60px;transform:scale(${(0.7 + rnd() * .8).toFixed(2)})"></i>`).join("");
  const sao = Array.from({ length: 44 }, () => `<i class="star" style="left:${(rnd() * W).toFixed(0)}px;top:${(rnd() * 520).toFixed(0)}px;width:${(2 + rnd() * 3).toFixed(1)}px;height:${(2 + rnd() * 3).toFixed(1)}px;opacity:${(.25 + rnd() * .6).toFixed(2)}"></i>`).join("");
  const brand = `<div class="brand"><span>hieuban<b>.com</b></span><em>${esc(v.mang)}</em></div>`;

  const ting = [];
  const js = [];
  const canh = ds.map(d => {
    const { c, k, S, D, kieu, tu } = d;
    const luc = cum => { const x = lucNoi(tu, cum); return x == null ? null : r2(S + VAO + x); };
    if (kieu === "hook" || kieu === "the") {
      const dong = (c.dong ?? []).map((l, j) => `<div class="dl ${l.replace(/\*/g, "").length <= 6 ? "so" : ""}" id="d${k}-${j}">${nhan(l)}</div>`).join("");
      const bat = c.bat ? `<div class="bat" id="bat${k}">${nhan(c.bat)}</div>` : "";
      js.push(`tl.fromTo("#a${k}",{scale:1.02},{scale:1.14,duration:${D},ease:"none"},${S});`);
      if (k === 1) {
        // khung 0 là ảnh bìa: câu hỏi đã nằm sẵn; chỉ "thở" nhẹ để có chuyển động
        js.push(`tl.fromTo("#s${k} .so",{scale:1},{scale:1.06,duration:.35,yoyo:true,repeat:1,ease:"power2.out"},${r2(S + .45)});`);
      } else {
        if (c.dong_tu) {
          // phép tính: từng dòng hiện đúng lúc giọng đọc tới cụm chữ của dòng đó
          c.dong_tu.forEach((cum, j) => {
            const t = (cum && luc(cum)) ?? r2(S + .05 + j * .6);
            const lon = c.dong[j].replace(/\*/g, "").length <= 6;
            js.push(`tl.fromTo("#d${k}-${j}",{opacity:0,y:40,scale:${lon ? 1.6 : 1}},{opacity:1,y:0,scale:1,duration:${lon ? .4 : .35},ease:"${lon ? "back.out(2)" : "power3.out"}"},${r2(t - .08)});`);
            if (lon) ting.push(r2(t - .05));
          });
        } else js.push(`tl.fromTo("#s${k} .dl",{opacity:0,y:40},{opacity:1,y:0,duration:.45,stagger:.12,ease:"power3.out"},${r2(S + .05)});`);
        if (c.phu) js.push(`tl.fromTo("#s${k} .phu",{opacity:0},{opacity:1,duration:.4},${r2(S + .5)});`);
      }
      if (c.bat) { const t = luc(c.bat_tu ?? "tháng nào") ?? r2(S + D * .55); js.push(`tl.fromTo("#bat${k}",{opacity:0,scale:.6,y:30},{opacity:1,scale:1,y:0,duration:.42,ease:"back.out(2.2)"},${r2(t - .1)});`); ting.push(r2(t - .05)); }
      const nHoa = kieu === "hook" ? 12 : 0;
      for (let j = 0; j < nHoa; j++) js.push(`tl.fromTo("#p${k}-${j}",{y:${-60 - j * 70},x:0,rotation:0},{y:${H + 80},x:${(rnd() * 160 - 80).toFixed(0)},rotation:${(rnd() * 540 - 270).toFixed(0)},duration:${r2(D * (1.1 + rnd() * .6))},ease:"none"},${S});`);
      return `<section id="s${k}" class="clip scene ${kieu}" data-start="${S}" data-duration="${D}" data-track-index="1">
  <div class="nenanh"><img id="a${k}" src="assets/${c.anh}.jpg" alt=""><i></i></div>
  ${brand}
  <div class="hk">${dong}${c.phu ? `<div class="phu">${esc(c.phu)}</div>` : ""}${bat}</div>
  ${canhHoa(k, nHoa)}
</section>`;
    }
    if (kieu === "ket") {
      const dong = (c.dong ?? []).map((l, j) => `<div class="dl" id="d${k}-${j}">${nhan(l)}</div>`).join("");
      const phao = [[230, 360], [850, 330], [540, 250]].map(([x, y], b) => `<div class="phao" style="left:${x}px;top:${y}px">${Array.from({ length: 14 }, (_, j) => `<i id="f${k}-${b}-${j}"></i>`).join("")}</div>`).join("");
      js.push(`tl.fromTo("#lv${k}",{scale:.4,opacity:0,rotation:-25},{scale:1,opacity:1,rotation:0,duration:.7,ease:"back.out(1.6)"},${r2(S + .05)});`);
      js.push(`tl.to("#lv${k}",{rotation:6,duration:2.2,yoyo:true,repeat:3,ease:"sine.inOut"},${r2(S + .8)});`);
      js.push(`tl.fromTo("#s${k} .dl",{opacity:0,y:40},{opacity:1,y:0,duration:.45,stagger:.14,ease:"power3.out"},${r2(S + .35)});`);
      js.push(`tl.fromTo("#ket${k}",{opacity:0,y:60},{opacity:1,y:0,duration:.55,ease:"back.out(1.4)"},${r2(S + 1.1)});`);
      js.push(`tl.fromTo("#ket${k} .nut",{scale:1},{scale:1.07,duration:.45,yoyo:true,repeat:${Math.max(1, Math.floor((D - 2) / .9))},ease:"sine.inOut"},${r2(S + 1.8)});`);
      [0, 1, 2].forEach(b => { const t0 = r2(S + .3 + b * 1.1); for (let j = 0; j < 14; j++) { const g = j / 14 * Math.PI * 2; js.push(`tl.fromTo("#f${k}-${b}-${j}",{x:0,y:0,opacity:1,scale:1},{x:${(Math.cos(g) * 150).toFixed(0)},y:${(Math.sin(g) * 150 + 40).toFixed(0)},opacity:0,scale:.4,duration:1.3,ease:"power2.out"},${t0});`); } });
      return `<section id="s${k}" class="clip scene ket" data-start="${S}" data-duration="${D}" data-track-index="1">
  <div class="nenket"><img src="assets/hoa_mai.jpg" alt=""><i></i></div>
  ${brand}
  ${phao}
  <div class="lv" id="lv${k}"><img src="assets/linh_vat_mui.jpg" alt=""></div>
  <div class="hk ket-hk">${dong}${c.phu ? `<div class="phu">${esc(c.phu)}</div>` : ""}</div>
  <div class="ketthe" id="ket${k}"><b>${esc(v.ket.url)}</b><span class="nut">${esc(v.ket.nut)}</span></div>
</section>`;
    }
    // ---- cảnh giao diện thật ----
    const { ten, anh, dung: dg } = d;
    const tin = c.anh ? Math.min(c.giu ?? 1.5, D * .4) : 0;
    const imgs = ten.map(a => `<img src="assets/${a}.png" style="top:${r2(anh[a].y)}px" alt="">`).join("");
    const hl = dg.map((p, j) => p.hop.map((b, q) => `<div class="hl" id="h${k}-${j}-${q}" style="left:${r2(Math.max(6, b.x - 10))}px;top:${r2(b.y - 10)}px;width:${r2(Math.min(KHUNG.w - 12, b.w + 20))}px;height:${r2(b.h + 20)}px${p.mau ? `;border-color:${p.mau};box-shadow:0 0 34px ${p.mau}` : ""}"></div>`).join("")).join("");
    const nen = c.anh ? `<div class="nenanh"><img id="a${k}" src="assets/${c.anh}.jpg" alt=""><i></i></div>` : "";
    // mốc từng điểm dừng: theo cụm chữ trong c.moc (khớp giọng), thiếu thì chia đều
    const moc = dg.map((_, j) => (c.moc?.[j] ? luc(c.moc[j]) : null));
    const bd = dg.map((_, j) => moc[j] != null ? r2(Math.max(S + tin, moc[j] - .45)) : r2(S + tin + j * (D - tin) / dg.length));
    if (tin) {
      js.push(`tl.fromTo("#a${k}",{scale:1.04},{scale:1.16,duration:${D},ease:"none"},${S});`);
      js.push(`tl.fromTo("#kh${k}",{y:${H - KHUNG.y}},{y:0,duration:.6,ease:"power3.out"},${r2(S + tin)});`);
    } else js.push(`tl.fromTo("#kh${k}",{opacity:.3},{opacity:1,duration:.3},${S});`);
    js.push(`tl.fromTo("#s${k} .head .w",{opacity:0,y:26},{opacity:1,y:0,duration:.38,stagger:.045,ease:"power2.out"},${r2(S + .02)});`);
    js.push(`tl.fromTo("#s${k} .head p",{opacity:0},{opacity:1,duration:.4},${r2(S + .3)});`);
    dg.forEach((p, j) => {
      const t0 = bd[j], het = j < dg.length - 1 ? bd[j + 1] : S + D;
      const tu0 = j === 0 ? Math.min(0, p.dich + 110) : dg[j - 1].dich;
      js.push(`tl.fromTo("#c${k}",{y:${tu0}},{y:${p.dich},duration:${r2(Math.min(.8, (het - t0) * .5))},ease:"power2.inOut",immediateRender:${j === 0}},${t0});`);
      if (p.hop.length) {
        const hien = r2(t0 + Math.min(.55, (het - t0) * .35));
        p.hop.forEach((_, q) => js.push(`tl.fromTo("#h${k}-${j}-${q}",{opacity:0,scale:1.08},{opacity:1,scale:1,duration:.32,ease:"power2.out"},${r2(hien + q * .12)});`));
        if (j < dg.length - 1) p.hop.forEach((_, q) => js.push(`tl.fromTo("#h${k}-${j}-${q}",{opacity:1},{opacity:0,duration:.22,immediateRender:false},${r2(het - .12)});`));
        // phóng nhẹ vào chỗ đang nói
        const b0 = p.hop[0]; const ox = r2(b0.x + b0.w / 2), oy = r2(KHUNG.thanh + NEO);
        js.push(`tl.set("#kh${k}",{transformOrigin:"${ox}px ${oy}px"},${hien});`);
        js.push(`tl.fromTo("#kh${k}",{scale:1},{scale:1.045,duration:.4,ease:"power2.out",immediateRender:false},${hien});`);
        js.push(`tl.to("#kh${k}",{scale:1,duration:.26,ease:"power2.inOut"},${r2(het - .34)});`);
        ting.push(hien);
      }
    });
    let so = "";
    if (c.so) {
      const t = luc(c.so_tu ?? "") ?? r2(bd[dg.length - 1] + .4);
      so = `<div class="sodap" id="so${k}"><b>${esc(c.so)}</b></div>`;
      js.push(`tl.fromTo("#so${k}",{opacity:0,scale:1.9},{opacity:1,scale:1,duration:.38,ease:"power3.out"},${r2(t - .05)});`);
      js.push(`tl.to("#so${k}",{opacity:0,scale:.85,duration:.3,ease:"power2.in"},${r2(t + 1.15)});`);
      ting.push(r2(t - .05));
    }
    return `<section id="s${k}" class="clip scene ui" data-start="${S}" data-duration="${D}" data-track-index="1">
  ${nen}
  ${brand}
  <div class="head"><h1>${tieuDe(c.chu)}</h1><p>${esc(c.phu)}</p></div>
  <div class="khung" id="kh${k}"><div class="thanh"><i></i><i></i><i></i><span>🔒 ${esc(c.url)}</span></div>
    <div class="than" data-layout-allow-overflow><div class="cot" id="c${k}">${imgs}${hl}</div></div></div>
  ${so}
</section>`;
  }).join("\n");

  // phụ đề sáng từng chữ (không đặt ở cảnh hook / tự soi: chữ đã to giữa màn)
  const caps = [];
  for (const d of ds) {
    if (d.kieu === "hook" || d.kieu === "the" || !d.tu.length) continue;
    phuDeTu(d.tu, d.giay).forEach((p, j) => {
      const id = `cap${d.k}-${j}`, bd = r2(d.S + VAO + p.a), het = r2(Math.min(d.S + d.D - .05, d.S + VAO + p.b));
      caps.push(`<div id="${id}" class="clip cap" data-start="${bd}" data-duration="${r2(Math.max(.3, het - bd))}" data-track-index="2"><span>${p.tu.map((t, q) => `<i id="${id}-${q}">${esc(t.w)}</i>`).join(" ")}</span></div>`);
      js.push(`tl.fromTo("#${id} span",{opacity:0,y:12},{opacity:1,y:0,duration:.16},${bd});`);
      p.tu.forEach((t, q) => js.push(`tl.fromTo("#${id}-${q}",{color:"#ffffff"},{color:"${v.mau}",duration:.08,immediateRender:false},${r2(d.S + VAO + t.a)});`));
    });
  }
  const flashes = ds.slice(1).map(({ S }, j) => { js.push(`tl.fromTo("#fx${j} i",{x:0,opacity:0},{x:1500,opacity:1,duration:.6,ease:"power2.inOut"},${r2(Math.max(0, S - .25))});`); return `<div id="fx${j}" class="clip flash" data-start="${r2(Math.max(0, S - .25))}" data-duration=".6" data-track-index="3"><i></i></div>`; }).join("\n");
  const voice = ds.filter(d => d.g).map(({ k, S, g }) => `<audio id="vo${k}" class="clip" src="assets/vo/${g.tep}" data-start="${r2(S + VAO)}" data-duration="${r2(g.giay)}" data-track-index="5" data-volume="1"></audio>`).join("\n");
  const coGiong = ds.some(d => d.g);
  execFileSync("python3", [path.join(DIR, "nhac.py"), path.join(as, "nhac.wav"), String(T), v.ma, ds.map(d => d.S.toFixed(2)).join(","),
    ds.filter(d => d.g).map(d => `${r2(d.S + VAO)}-${r2(d.S + VAO + d.giay)}`).join(";"), ting.join(",")]);

  const html = `<!doctype html>
<html lang="vi">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=${W}, height=${H}" />
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
<style>
:root{--acc:${v.mau};--son:#C8102E}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:${W}px;height:${H}px;overflow:hidden;background:#07081a;font-family:Montserrat,sans-serif;color:#f4f2fb}
#bg{position:absolute;inset:0;background:radial-gradient(90% 40% at 20% 6%,rgba(233,196,106,.26),transparent 70%),radial-gradient(120% 60% at 80% 0%,#3a1630 0%,#16102e 45%,#07081a 100%)}
#bg .star{position:absolute;border-radius:50%;background:#fff;box-shadow:0 0 6px #fff}
.scene{position:absolute;inset:0;overflow:hidden}
.brand{z-index:8;position:absolute;left:64px;right:64px;top:84px;display:flex;justify-content:space-between;align-items:center;font-size:36px;font-weight:800;text-shadow:0 2px 10px rgba(0,0,0,.6)}
.brand b{color:var(--acc)}
.brand em{font-style:normal;font-size:28px;color:#fff;background:var(--son);border:2px solid var(--acc);border-radius:999px;padding:8px 26px}
.nenanh{position:absolute;inset:0;overflow:hidden;z-index:0}
.nenanh img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.nenanh i{position:absolute;inset:0;background:linear-gradient(180deg,rgba(7,8,26,.78) 0%,rgba(7,8,26,.35) 16%,rgba(7,8,26,.42) 45%,rgba(7,8,26,.55) 70%,rgba(7,8,26,.9) 100%)}
.hook .nenanh i,.the .nenanh i{background:radial-gradient(85% 42% at 32% 46%,rgba(5,6,18,.78) 0%,rgba(5,6,18,.5) 55%,rgba(5,6,18,0) 100%),linear-gradient(180deg,rgba(7,8,26,.8) 0%,rgba(7,8,26,.35) 16%,rgba(7,8,26,.4) 50%,rgba(7,8,26,.6) 75%,rgba(7,8,26,.92) 100%)}
.ui .nenanh i{background:linear-gradient(180deg,rgba(7,8,26,.86) 0%,rgba(7,8,26,.7) 26%,rgba(7,8,26,.45) 50%,rgba(7,8,26,.86) 100%)}
/* hook / tự soi: câu hỏi to, căn giữa, trong vùng an toàn */
.hk{z-index:5;position:absolute;left:120px;width:768px;top:330px;height:900px;display:flex;flex-direction:column;justify-content:center;align-items:flex-start;text-align:left;gap:6px}
.hk .dl:not(.so),.hk .phu{max-width:660px}
.hk .dl{font-size:78px;font-weight:900;line-height:1.08;letter-spacing:-.01em;text-shadow:0 6px 26px rgba(0,0,0,.85),0 0 2px #000}
.hk .dl em{font-style:normal;color:var(--acc)}
.hk .dl.so{font-size:214px;line-height:.95;color:var(--acc);-webkit-text-stroke:5px rgba(48,14,0,.9);paint-order:stroke fill;text-shadow:0 0 40px rgba(233,196,106,.65),0 10px 40px rgba(0,0,0,.8)}
.the .hk .dl{font-size:70px}
.hk .phu{margin-top:22px;font-size:34px;font-weight:700;color:#f2e8d0;text-shadow:0 3px 12px rgba(0,0,0,.9)}
.bat{max-width:660px;margin-top:40px;font-size:52px;font-weight:900;line-height:1.12;padding:22px 38px;border-radius:30px;background:var(--son);border:4px solid var(--acc);box-shadow:0 18px 60px rgba(0,0,0,.6),0 0 40px rgba(200,16,46,.6);opacity:0}
.bat em{font-style:normal;color:#ffe08a}
.hoa{position:absolute;z-index:4;width:46px;height:32px;box-shadow:0 2px 8px rgba(0,0,0,.35);border-radius:60% 40% 60% 40%}
.hoa.mai{background:radial-gradient(circle at 40% 40%,#fff3b0,#f2c230 60%,#c98c08)}
.hoa.dao{background:radial-gradient(circle at 40% 40%,#ffe4ee,#f48fb1 60%,#d8578a)}
/* cảnh giao diện thật */
.head{z-index:3;position:absolute;left:120px;width:768px;top:300px;height:220px;display:flex;flex-direction:column;justify-content:center;gap:14px}
.head h1{font-size:56px;font-weight:900;line-height:1.12;letter-spacing:-.01em;text-shadow:0 4px 18px rgba(0,0,0,.75)}
.head h1 em{font-style:normal;color:var(--acc)}
.head .w{display:inline-block}
.head p{font-size:30px;font-weight:600;color:#e6e4f6;text-shadow:0 3px 12px rgba(0,0,0,.8)}
.khung{z-index:4;position:absolute;left:${KHUNG.x}px;top:${KHUNG.y}px;width:${KHUNG.w}px;height:${H - KHUNG.y}px;background:#0f1022;border-radius:40px 40px 0 0;box-shadow:0 0 0 3px rgba(233,196,106,.6),0 -10px 60px rgba(0,0,0,.55);overflow:hidden}
.thanh{height:${KHUNG.thanh}px;display:flex;align-items:center;gap:10px;padding:0 24px;background:#1b1d38;border-bottom:2px solid rgba(255,255,255,.1)}
.thanh i{width:16px;height:16px;border-radius:50%;background:#4a4d70}
.thanh span{margin-left:12px;flex:1;background:#0b0c1c;border-radius:999px;padding:8px 22px;font-size:28px;font-weight:700;color:#f4f2fb;white-space:nowrap;overflow:hidden}
.than{position:relative;height:${THAN_H}px;overflow:hidden}
.cot{position:absolute;left:0;top:0;width:${KHUNG.w}px}
.cot img{position:absolute;left:0;width:${KHUNG.w}px;height:auto;display:block}
.hl{position:absolute;border:7px solid var(--acc);border-radius:26px;box-shadow:0 0 34px var(--acc);opacity:0}
.sodap{z-index:7;position:absolute;left:120px;width:768px;top:560px;height:190px;display:flex;align-items:center;justify-content:center;opacity:0}
.sodap b{font-size:118px;font-weight:900;color:#1b0f02;background:var(--acc);border-radius:40px;padding:10px 48px;box-shadow:0 24px 80px rgba(0,0,0,.7),0 0 0 8px rgba(200,16,46,.9);white-space:nowrap}
/* phụ đề: đáy vùng an toàn */
.cap{z-index:9;position:absolute;left:120px;width:660px;top:1088px;height:160px;display:flex;align-items:flex-end;justify-content:flex-start}
.cap span{display:inline-block;text-align:left;font-size:42px;font-weight:800;line-height:1.25;background:rgba(5,6,20,.92);border:2px solid rgba(255,255,255,.16);padding:14px 26px;border-radius:24px;box-shadow:0 12px 40px rgba(0,0,0,.6)}
.cap i{font-style:normal}
/* lời mời cuối */
.nenket{position:absolute;inset:0;background:radial-gradient(70% 45% at 50% 30%,#a3122c 0%,#5c0716 55%,#22030a 100%)}
.nenket img{position:absolute;left:0;top:0;width:100%;height:54%;object-fit:cover;opacity:.3}
.nenket i{position:absolute;inset:0;background:linear-gradient(180deg,rgba(34,3,10,.3),rgba(34,3,10,.15) 40%,rgba(20,2,6,.92) 100%)}
.lv{z-index:4;position:absolute;left:648px;top:300px;width:236px;height:236px;border-radius:50%;overflow:hidden;box-shadow:0 0 0 6px var(--acc),0 0 60px rgba(233,196,106,.6);opacity:0}
.lv img{width:100%;height:100%;object-fit:cover;transform:scale(1.08)}
.ket-hk{top:330px;height:480px;justify-content:flex-end}
.ket-hk .dl{font-size:64px}
.ketthe{z-index:6;position:absolute;left:120px;width:660px;top:828px;display:flex;flex-direction:column;align-items:flex-start;gap:14px;padding:26px 24px;border-radius:36px;background:rgba(14,6,10,.9);border:4px solid var(--acc);box-shadow:0 20px 80px rgba(0,0,0,.7);opacity:0}
.ketthe img{width:170px;height:auto}
.ketthe b{font-size:40px;color:var(--acc)}
.ketthe .nut{font-size:32px;font-weight:900;color:#2a0a05;background:var(--acc);border-radius:999px;padding:14px 40px}
.phao{position:absolute;z-index:3;width:0;height:0}
.phao i{position:absolute;left:-6px;top:-6px;width:12px;height:12px;border-radius:50%;background:#ffe08a;box-shadow:0 0 14px #ffd257;opacity:0}
.flash{position:absolute;inset:0;pointer-events:none;z-index:20}
.flash i{position:absolute;left:-40%;top:0;width:60%;height:100%;background:linear-gradient(100deg,rgba(255,255,255,0),rgba(255,226,160,.42),rgba(255,255,255,0));opacity:0}
</style>
</head>
<body>
<div id="root" data-composition-id="main" data-start="0" data-duration="${T}" data-width="${W}" data-height="${H}">
<div id="bg" class="clip" data-start="0" data-duration="${T}" data-track-index="0">${sao}</div>
${canh}
${caps.join("\n")}
${flashes}
<audio id="nhac" class="clip" src="assets/nhac.wav" data-start="0" data-duration="${T}" data-track-index="6" data-volume="${coGiong ? 0.5 : 0.8}"></audio>
${voice}
</div>
<script>
const tl = gsap.timeline({ paused: true });
${js.join("\n")}
window.__timelines["main"] = tl;
tl.seek(0);
</script>
</body>
</html>
`;
  fs.writeFileSync(path.join(ra, "index.html"), html);
  console.log(`${v.ma}: ${ds.length} cảnh, ${T}s ${coGiong ? "(giọng thật)" : "(chưa có giọng)"} · ting ${ting.length}`);
}

for (const v of KB.video) if (!chon.length || chon.includes(v.ma)) dung(v);

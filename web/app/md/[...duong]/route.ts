// Bản Markdown cho bot AI: /<đường dẫn>.md được rewrite sang /md/<đường dẫn> (next.config.mjs).
// /index.md · /huyen-hoc.md · /kien-thuc.md · /<mảng>/<cụm>.md · /<mảng>/<cụm>/<trang>.md · /phong-thuy/huong-hop-tuoi[/<tuổi>].md · /tu-dien.md
// Bản Anh: /en.md · /en/index.md · /en/<công-cụ>.md · /en/library.md · /en/chinese-metaphysics.md · /en/glossary.md · /en/<mảng>/<cụm>[/<trang>].md · /en/blog/<slug>.md
import { namTuoiSeo } from "@/lib/nam";
import { CHU_DE, cungPhi, dsCumTru, dsCungPhi, duongTrang, duongTuoi, khoaTheoDuong, mucLuc, trang, tuDien, type CungPhi, type DongTuoiCung, type MucCungPhi, type MucLuc, type MucTuDien, type TrangKienThuc } from "@/lib/kien-thuc";
import { mdChuDe, mdDsTuoi, mdHuyenHoc, mdThuVien, mdTrang, mdTuDien, mdCung, TEN_MANG, traMd } from "@/lib/markdown";
import { MANG_HH, TRA_CUU_THEM, lichHH, namNayVn } from "@/lib/huyen-hoc";
import { CHU_HUYEN_HOC, SO_HOI_DAP_HUYEN_HOC } from "@/lib/chu/trang-tinh";
import { mucSoTrang } from "@/lib/so-trang";
import { boNhan, taoChu } from "@/lib/chu-trang";
import { taoLlmsTxt, taoLlmsTxtEn } from "@/lib/llms";
import { taoPricingMd } from "@/lib/pricing-md";
import { urlDayDu } from "@/lib/seo";
import { baiCms, tinhNangCms } from "@/lib/cms";
import { htmlSangMd, locHtmlCms } from "@/lib/cms-html";
import { layDauNhieuTrang, layNoiDungTrang, mdKhoi } from "@/lib/noi-dung-trang";
import { DUONG_SINH_NN, dmy, duongSinhNN, mucLucSinhNN, nuocSinhNN, type MucNuocSinhNN, type NuocSinhNN } from "@/lib/sinh-nuoc-ngoai";
import { banAnh, banViet } from "@/lib/duong-en";
import { CUM_EN, SO_TRANG_EN, trangCongCuEn } from "@/lib/so-trang-en";

/** ND-5: chữ khối CMS (mẫu cụm + ghi đè) nối vào cuối bản Markdown — cùng nội dung với trang HTML. */
async function voiKhoi(md: string, duong: string, bien: Record<string, string>) {
  const nd = await layNoiDungTrang(duong, bien);
  const them = mdKhoi([...nd.khoi.tren, ...nd.khoi.duoi, ...nd.khoi.cuoi]);
  return them ? `${md.trimEnd()}\n\n${them}\n` : md;
}

export const revalidate = 21600;

const KHONG_CO = () => new Response("Không có bản Markdown cho trang này.\n", { status: 404, headers: { "content-type": "text/plain; charset=utf-8" } });
const KHONG_CO_EN = () => new Response("No Markdown edition available for this page.\n", { status: 404, headers: { "content-type": "text/plain; charset=utf-8" } });

const ENGINE_URL = process.env.ENGINE_URL ?? "http://localhost:8000";
const ENGINE_API_KEY = process.env.ENGINE_API_KEY;
const BAN_DEPLOY = (process.env.VERCEL_GIT_COMMIT_SHA ?? "").slice(0, 12);

async function layEngineEn<T>(path: string): Promise<T | null> {
  try {
    const url = `${ENGINE_URL}${path}${path.includes("?") ? "&" : "?"}ngon_ngu=en`;
    const r = await fetch(url, {
      headers: { "x-ngon-ngu": "en", ...(ENGINE_API_KEY ? { "x-engine-key": ENGINE_API_KEY } : {}) },
      next: { revalidate },
      signal: AbortSignal.timeout(20_000),
    });
    return r.ok ? ((await r.json()) as T) : null;
  } catch {
    return null;
  }
}

const TEN_MANG_EN: Record<string, string> = {
  tuvi: "Zi Wei Dou Shu", battu: "BaZi (Four Pillars)", kinhdich: "I Ching", phongthuy: "Feng Shui",
  thanso: "Numerology", tarot: "Tarot", chiemtinh: "Western Astrology", nhantuong: "Face Reading",
};

function enUrlForKbItem(loai: TrangKienThuc["loai"], slug: string, slugEn?: string | null): string | null {
  if (loai === "so") {
    const num = slug.match(/^so-(\d{1,2})$/)?.[1];
    return num ? `/en/numerology/life-path/${num}` : null;
  }
  const vi = duongTrang(loai, slug);
  const cluster = vi.slice(0, vi.lastIndexOf("/"));
  return banAnh(cluster, `/${slugEn || slug}`);
}

function mdTrangEn(t: TrangKienThuc, enPath: string): string {
  const d: string[] = [
    `# ${t.tieu_de}`, "", `> ${t.mo_ta}`, "",
    `URL: ${urlDayDu(enPath)}`,
    "Editorial: Hieuban Editorial Team · Editor-in-Chief: Duc Luan",
    `${t.ngay_dang ? `Published: ${t.ngay_dang} · ` : ""}Updated: ${t.cap_nhat}`, "",
    "## Quick answer", "", t.tra_loi_nhanh, "",
  ];
  for (const m of t.muc) {
    d.push(`## ${m.tieu_de}`, "");
    if (m.doan) d.push(m.doan, "");
    if (m.danh_sach) d.push(...m.danh_sach.map((x) => `- ${x}`), "");
    if (m.bang) {
      const o = (x: string) => x.replace(/\|/g, "\\|");
      d.push(`| ${m.bang.cot.map(o).join(" | ")} |`, `|${m.bang.cot.map(() => " --- ").join("|")}|`,
        ...m.bang.dong.map((r) => `| ${r.map(o).join(" | ")} |`), "");
    }
    for (const x of m.trich_dan ?? []) {
      if (x.nguyen_van) d.push(`> ${x.nguyen_van}`, ...(x.phien_am ? [`> _${x.phien_am}_`] : []), ">");
      if (x.nghia) d.push(`> ${x.nghia}`);
      if (x.khi) d.push(`> Applies to charts with ${x.khi}.`);
      if (x.chu_thich) d.push(`> Note: ${x.chu_thich}`);
      d.push(`> — ${x.sach}${x.chuong ? `, ${x.chuong}` : ""}`, "");
    }
    if (m.xem_them?.length) {
      for (const x of m.xem_them) {
        const u = enUrlForKbItem(x.loai, x.slug, x.slug_en);
        if (u) d.push(`- See: [${x.tieu_de}](${urlDayDu(u)}.md)`);
      }
      d.push("");
    }
  }
  for (const n of [t.trang_con, t.trang_con_hoa]) {
    if (n?.ds.length) {
      d.push(`## ${n.tieu_de}`, "");
      for (const x of n.ds) {
        const u = enUrlForKbItem(x.loai, x.slug, x.slug_en);
        if (u) d.push(`- [${x.tieu_de}](${urlDayDu(u)}.md)`);
      }
      d.push("");
    }
  }
  if (t.hoi_dap.length) {
    d.push("## Frequently asked questions", "", ...t.hoi_dap.flatMap((x) => [`**${x.hoi}**`, "", x.dap, ""]));
  }
  if (t.nguon.length) d.push("## Sources", "", ...t.nguon.map((x) => `- ${x}`), "");
  if (t.lien_quan?.length) {
    const rel = t.lien_quan.map((x) => ({ x, u: enUrlForKbItem(x.loai, x.slug, x.slug_en) })).filter((r) => r.u);
    if (rel.length) d.push("## Related", "", ...rel.map((r) => `- [${r.x.tieu_de}](${urlDayDu(r.u!)}.md)`), "");
  }
  return d.join("\n").replace(/\n{3,}/g, "\n\n");
}

function mdCongCuEn(viPath: string, enPath: string): string | null {
  const t = trangCongCuEn(viPath);
  if (!t) return null;
  const d: string[] = [
    `# ${t.ten}`, "", `> ${t.mo_ta_seo}`, "", `URL: ${urlDayDu(enPath)}`, "",
    `## ${t.tra_loi_nhanh.hoi}`, "", t.tra_loi_nhanh.dap, "",
    `## ${t.gioi_thieu.tieu_de}`, "", ...t.gioi_thieu.doan.flatMap((p) => [p, ""]),
  ];
  if (t.gioi_thieu.hoi_dap.length) {
    d.push(`## ${t.gioi_thieu.hoi_dap_tieu_de}`, "",
      ...t.gioi_thieu.hoi_dap.flatMap((h) => [`### ${h.hoi}`, "", h.dap, ""]));
  }
  if (t.kien_thuc) {
    d.push(`## ${t.kien_thuc.tieu_de}`, "");
    for (const [kVi, info] of Object.entries(t.kien_thuc.cum)) {
      const kEn = banAnh(kVi);
      if (kEn) d.push(`- [${info.ten}](${urlDayDu(kEn)}): ${info.mo_ta}`);
    }
    d.push("");
  }
  if (t.gioi_thieu.doc_them?.lien_ket.length) {
    d.push(`## ${t.gioi_thieu.doc_them.tieu_de}`, "",
      ...t.gioi_thieu.doc_them.lien_ket.map((l) => `- [${l.ten}](${urlDayDu(l.href)})`), "");
  }
  return d.join("\n").replace(/\n{3,}/g, "\n\n");
}

async function xuLyEn(sub: string[]): Promise<Response> {
  if (sub.length === 0 || (sub.length === 1 && sub[0] === "index")) {
    return traMd(await taoLlmsTxtEn(), "/en");
  }
  const enPath = `/en/${sub.join("/")}`;

  if (sub.length === 1 && sub[0] === "library") {
    const ml = (await layEngineEn<{ trang: MucLuc[] }>(BAN_DEPLOY ? `/v1/kb/trang?b=${BAN_DEPLOY}` : "/v1/kb/trang"))?.trang ?? [];
    const lines = ["# Reference Library — Hieuban", "", "> Sourced guides across numerology, tarot, Western astrology, BaZi, Zi Wei Dou Shu, feng shui, the I Ching, and face reading.", "", `URL: ${urlDayDu("/en/library")}`, ""];
    for (const [viCluster, info] of Object.entries(CUM_EN)) {
      const enCluster = banAnh(viCluster);
      if (!enCluster) continue;
      const khoa = khoaTheoDuong(viCluster);
      const count = khoa && CHU_DE[khoa] ? ml.filter((t) => t.loai === CHU_DE[khoa]!.loai && t.index).length : 0;
      lines.push(`## [${info.ten}](${urlDayDu(enCluster)}.md)`, "", info.mo_ta, ...(count ? [`(${count} pages)`] : []), "");
    }
    return traMd(lines.join("\n"), "/en/library");
  }

  if (sub.length === 1 && sub[0] === "chinese-metaphysics") {
    const lines = [
      "# Chinese Metaphysics & Self-Understanding — Hieuban", "",
      "> Deterministic calculators and sourced cultural guides across Zi Wei Dou Shu, BaZi, I Ching, Feng Shui, Face Reading, Numerology, Tarot, and Western Astrology.", "",
      `URL: ${urlDayDu("/en/chinese-metaphysics")}`, "",
      "## Disciplines & interactive tools", "",
    ];
    for (const [viPath, t] of Object.entries(SO_TRANG_EN)) {
      const u = banAnh(viPath);
      if (u) lines.push(`- [${t.ten}](${urlDayDu(u)}): ${t.mo_ta_seo}`);
    }
    lines.push("", "## Reference library", "", `- [Browse all reference topics](${urlDayDu("/en/library")}) · [Glossary](${urlDayDu("/en/glossary")})`, "");
    return traMd(lines.join("\n"), "/en/chinese-metaphysics");
  }

  if (sub.length === 1 && sub[0] === "glossary") {
    const d = await layEngineEn<{ muc: MucTuDien[] }>("/v1/tu-dien");
    if (!d) return KHONG_CO_EN();
    const lines = ["# Metaphysics Glossary — Hieuban", "", `URL: ${urlDayDu("/en/glossary")}`, "Compiled by the Hieuban Editorial Team from classical texts and reference sources.", ""];
    for (const [ma, ten] of Object.entries(TEN_MANG_EN)) {
      const group = d.muc.filter((m) => m.mo_dun === ma);
      if (!group.length) continue;
      lines.push(`## ${ten}`, "");
      for (const m of group) lines.push(`- **${m.ten}**${m.han ? ` (${m.han})` : ""}: ${m.de_hieu}${m.vi_du ? ` Example: ${m.vi_du}` : ""}`);
      lines.push("");
    }
    return traMd(lines.join("\n"), "/en/glossary");
  }

  if (sub[0] === "blog" && sub.length === 2) {
    const [tn, c] = await Promise.all([tinhNangCms(), baiCms(sub[1]!, false, "en")]);
    if (!tn.ban_markdown || !c || !("bai" in c) || c.bai.noindex) return KHONG_CO_EN();
    const b = c.bai;
    const md = [
      `# ${b.tieu_de}`, "", b.mo_ta_ngan ?? "", "",
      ...(b.tra_loi_nhanh ? ["## Quick answer", "", b.tra_loi_nhanh, ""] : []),
      htmlSangMd(locHtmlCms(b.noi_dung_html).html), "",
      ...((b.hoi_dap ?? []).length ? ["## Frequently asked questions", "", ...(b.hoi_dap ?? []).flatMap((h) => [`### ${h.cau_hoi}`, "", h.tra_loi, ""])] : []),
      ...((b.nguon ?? []).length ? ["## Sources & references", "", ...(b.nguon ?? []).map((n) => `- ${n.url ? `[${n.ten}](${n.url})` : n.ten}`), ""] : []),
    ].join("\n").replace(/\n{3,}/g, "\n\n");
    return traMd(md, `/en/blog/${b.slug}`);
  }

  if (sub[0] === "feng-shui" && sub[1] === "best-directions" && sub.length <= 3) {
    if (sub.length === 2) {
      const d = await layEngineEn<{ cung: MucCungPhi[]; tuoi: DongTuoiCung[] }>("/v1/phongthuy/cung-phi");
      if (!d) return KHONG_CO_EN();
      const lines = [
        "# Best Feng Shui Directions by Birth Year (1960–2005)", "", `URL: ${urlDayDu("/en/feng-shui/best-directions")}`, "",
        "Eight Mansions (Ba Zhai) favorable directions follow your Kua number (life trigram), calculated from birth year and sex using the Start of Spring cut-off.", "",
        "## The 8 Kua profiles", "",
        ...d.cung.map((c) => `- [Kua ${c.quai}](${urlDayDu(`/en/feng-shui/best-directions/${c.slug}`)}) — ${c.nhom}`), "",
        "## Kua lookup table by birth year", "", "| Year | Stem-Branch | Start of Spring | Male | Female | Shared favorable directions |", "|---|---|---|---|---|---|",
        ...d.tuoi.map((t) => `| ${t.nam} | ${t.can_chi} | ${t.lap_xuan} | ${t.nam_gioi.quai} | ${t.nu_gioi.quai} | ${t.huong_chung.join(", ") || "—"} |`), "",
      ];
      return traMd(lines.join("\n"), "/en/feng-shui/best-directions");
    }
    const slug = sub[2]!;
    if (!/^cung-[a-z-]+$/.test(slug)) return KHONG_CO_EN();
    const c = await layEngineEn<CungPhi>(`/v1/phongthuy/cung-phi/${slug}?nam_xem=${await namTuoiSeo()}`);
    if (!c) return KHONG_CO_EN();
    const lines = [
      `# ${c.tieu_de}`, "", `> ${c.mo_ta}`, "", `URL: ${urlDayDu(`/en/feng-shui/best-directions/${c.slug}`)}`,
      `Kua ${c.so} · ${c.nhom}${c.thong_tin.ngu_hanh ? ` · ${c.thong_tin.ngu_hanh} element` : ""} · Updated ${c.cap_nhat}`, "",
      "## Quick answer", "", c.tra_loi_nhanh, "",
      "## 4 Favorable directions", "", ...c.huong_tot.map((h) => `- **${h.huong}** — ${h.du_nien}: ${h.y_nghia}`), "",
      "## 4 Unfavorable directions", "", ...c.huong_xau.map((h) => `- **${h.huong}** — ${h.du_nien}: ${h.y_nghia}`), "",
      "## Doors, stove, bed, and desk", "", ...c.goi_y.map((x) => `- ${x.tieu_de}: ${x.huong.join(" → ")}. ${x.noi_dung}`), "",
      ...(c.hoi_dap.length ? ["## Frequently asked questions", "", ...c.hoi_dap.flatMap((h) => [`**${h.hoi}**`, "", h.dap, ""])] : []),
      `Sources: ${c.nguon}.`, "",
    ];
    return traMd(lines.join("\n"), `/en/feng-shui/best-directions/${c.slug}`);
  }

  if (sub[0] === "born-abroad" && sub.length <= 2) {
    if (sub.length === 1) {
      const ds = (await layEngineEn<{ nuoc: MucNuocSinhNN[] }>("/v1/sinh-nuoc-ngoai"))?.nuoc ?? [];
      if (!ds.length) return KHONG_CO_EN();
      const lines = [
        "# Born Abroad: Time Zones, DST & Lunar Calendar Conversion", "",
        `URL: ${urlDayDu("/en/born-abroad")}`, "", "## Choose your birth country", "",
        ...ds.map((n) => `- [${n.ten_en || n.ten}](${urlDayDu(`/en/born-abroad/${n.ma}`)}): ${n.mui_gio.join(" · ")} · ${n.gio_mua_he ? "observes DST" : "no DST"}${n.nam_ban_cau ? " · Southern Hemisphere" : ""}`), "",
      ];
      return traMd(lines.join("\n"), "/en/born-abroad");
    }
    const code = sub[1]!;
    const d = /^[a-z]{2}$/.test(code) ? await layEngineEn<NuocSinhNN>(`/v1/sinh-nuoc-ngoai/${code}`) : null;
    if (!d) return KHONG_CO_EN();
    const lines = [
      `# ${d.tieu_de}`, "", "## Quick answer", "", d.tra_loi_nhanh, "",
      ...(d.ghi_chu_nuoc ? [d.ghi_chu_nuoc, ""] : []),
      `## Time zones and daylight saving time in ${d.nam}`, "",
      "| City | Standard time | Daylight saving | Solar time offset |", "|---|---|---|---|",
      ...d.thanh_pho.map((t) => `| ${t.ten} | ${t.nhan_utc} | ${t.gio_mua_he ? t.doi_gio.map((m) => `${m.ngay} ${m.gio} → ${m.sang}`).join("; ") : "none"} | ${t.lech_mat_troi_phut === null ? "—" : `${t.lech_mat_troi_phut > 0 ? "+" : ""}${t.lech_mat_troi_phut} min`} |`), "",
      "## Lunar calendar notes", "", `${d.cau.lich_am} ${d.cau.tet}`, "",
      "## Frequently asked questions", "", ...d.hoi_dap.flatMap((h) => [`### ${h.hoi}`, "", h.dap, ""]),
    ];
    return traMd(lines.join("\n"), `/en/born-abroad/${d.ma}`);
  }

  // Core EN tool pages (/en/numerology.md, /en/bazi.md, /en/tarot.md, etc.)
  if (sub.length === 1) {
    const vi = banViet(enPath);
    if (vi) {
      const md = mdCongCuEn(vi, enPath);
      if (md) return traMd(md, enPath);
    }
    return KHONG_CO_EN();
  }

  // EN KB cluster (/en/<discipline>/<cluster>.md) and entry (/en/<discipline>/<cluster>/<slug>.md)
  if (sub.length === 2 || sub.length === 3) {
    const enCluster = `/en/${sub[0]}/${sub[1]}`;
    const viCluster = banViet(enCluster);
    const khoa = viCluster ? khoaTheoDuong(viCluster) : null;
    const cd = khoa ? CHU_DE[khoa] : undefined;
    if (!viCluster || !khoa || !cd) return KHONG_CO_EN();
    const info = CUM_EN[viCluster];
    const ml = (await layEngineEn<{ trang: MucLuc[] }>(BAN_DEPLOY ? `/v1/kb/trang?b=${BAN_DEPLOY}` : "/v1/kb/trang"))?.trang ?? [];
    if (sub.length === 2) {
      const items = ml.filter((t) => t.loai === cd.loai && t.index);
      const lines = [
        `# ${info?.h1 ?? cd.ten}`, "", `> ${info?.mo_ta ?? cd.mo_ta}`, "", `URL: ${urlDayDu(enCluster)}`, "",
        ...items.map((t) => {
          const u = enUrlForKbItem(t.loai, t.slug, t.slug_en);
          return u ? `- [${t.tieu_de}](${urlDayDu(u)}.md): ${t.mo_ta}` : null;
        }).filter(Boolean) as string[], "",
      ];
      return traMd(lines.join("\n"), enCluster);
    }
    const reqSlug = sub[2]!;
    const hit = ml.find((t) => t.loai === cd.loai && (t.slug_en === reqSlug || t.slug === reqSlug || (cd.loai === "so" && t.slug === `so-${reqSlug}`)));
    const viSlug = hit?.slug ?? (cd.loai === "so" && /^\d{1,2}$/.test(reqSlug) ? `so-${reqSlug}` : reqSlug);
    const t = await layEngineEn<TrangKienThuc>(`/v1/kb/trang/${cd.loai}/${encodeURIComponent(viSlug)}`);
    if (!t) return KHONG_CO_EN();
    const canonicalEn = enUrlForKbItem(t.loai, t.slug, t.slug_en ?? hit?.slug_en) ?? enPath;
    return traMd(mdTrangEn(t, canonicalEn), canonicalEn);
  }

  return KHONG_CO_EN();
}

export async function GET(_req: Request, { params: thamSo }: { params: Promise<{ duong: string[] }> }) {
  const params = await thamSo;
  const p = params.duong.map(decodeURIComponent);
  if (p[0] === "en") return xuLyEn(p.slice(1));
  if (p.length === 1 && p[0] === "index") return traMd(await taoLlmsTxt(), "/");
  if (p.length === 1 && (p[0] === "pricing" || p[0] === "goi-xem")) return traMd(await taoPricingMd(), "/goi-xem");
  if (p.length === 1 && p[0] === "tu-dien") {
    const d = await tuDien();
    return d ? traMd(mdTuDien(d.muc, TEN_MANG), "/tu-dien") : KHONG_CO();
  }
  if (p[0] === "phong-thuy" && p[1] === "huong-hop-tuoi" && p.length <= 3) {
    if (p.length === 2) { const d = await dsCungPhi(); return traMd(mdDsTuoi(d.cung, d.tuoi), duongTuoi("huong-hop-tuoi")); }
    const c = await cungPhi(p[2]!, await namTuoiSeo());   // AUD-Q2: trang cung phi (trang năm .md đã 308 về mục lục .md)
    return c ? traMd(await voiKhoi(mdCung(c), duongTuoi(c.slug), { tieu_de: c.tieu_de }), duongTuoi(c.slug)) : KHONG_CO();
  }
  if (p[0] === "blog" && p.length === 2) {
    // Bài CMS: bản Markdown cùng nội dung trang HTML (tắt được ở CMS → Tính năng nội dung).
    const [tn, c] = await Promise.all([tinhNangCms(), baiCms(p[1]!)]);
    if (!tn.ban_markdown || !c || !("bai" in c) || c.bai.noindex) return KHONG_CO();
    const b = c.bai;
    const md = [`# ${b.tieu_de}`, "", b.mo_ta_ngan ?? "", "",
      ...(b.tra_loi_nhanh ? ["## Trả lời nhanh", "", b.tra_loi_nhanh, ""] : []),
      htmlSangMd(locHtmlCms(b.noi_dung_html).html), "",
      ...((b.hoi_dap ?? []).length ? ["## Câu hỏi thường gặp", "", ...(b.hoi_dap ?? []).flatMap((h) => [`### ${h.cau_hoi}`, "", h.tra_loi, ""])] : []),
      ...((b.nguon ?? []).length ? ["## Nguồn tham khảo", "", ...(b.nguon ?? []).map((n) => `- ${n.url ? `[${n.ten}](${n.url})` : n.ten}`), ""] : []),
    ].join("\n").replace(/\n{3,}/g, "\n\n");
    return traMd(md, `/blog/${b.slug}`);
  }
  if (p.length === 1 && p[0] === "kien-thuc") return traMd(mdThuVien(await mucLuc()), "/kien-thuc");
  if (p.length === 1 && p[0] === "huyen-hoc") {
    // HH-1: hub Huyền học — chữ CMS (bảng chữ, H1, lời dẫn) như trang HTML; số trang mỗi cụm tra cứu từ mục lục engine.
    const [nd, ds] = await Promise.all([layNoiDungTrang("/huyen-hoc"), mucLuc()]);
    const md = mucSoTrang("/huyen-hoc")!.mac_dinh, nam = namNayVn();
    const cumGoc = Object.fromEntries(MANG_HH.map((m) => [m.khoa, [...dsCumTru(m.href), ...(TRA_CUU_THEM[m.khoa] ?? [])].slice(0, 4)]));
    const dau = await layDauNhieuTrang(Object.values(cumGoc).flat().map((x) => x.duong));   // tên cụm = H1 CMS như trang HTML
    const cum = Object.fromEntries(MANG_HH.map((m) => [m.khoa, cumGoc[m.khoa]!.map((x) => ({ duong: x.duong, ten: dau[x.duong]?.ten ?? x.ten,
      n: x.khoa ? ds.filter((t) => t.loai === CHU_DE[x.khoa!]!.loai).length : 0,
      md: Boolean(x.khoa) || x.duong === duongTuoi("huong-hop-tuoi") }))]));   // chỉ cụm có route .md ở trên
    const noi = mdHuyenHoc({ c: taoChu(CHU_HUYEN_HOC, nd.chu), h1: boNhan(nd.dau.h1 ?? md.h1!), loiDan: boNhan(nd.dau.loiDan ?? md.loi_dan!),
      nam, lich: lichHH(nam), soDap: SO_HOI_DAP_HUYEN_HOC, cum });
    return traMd(await voiKhoi(noi, "/huyen-hoc", {}), "/huyen-hoc");
  }
  // Ý3: /sinh-o-nuoc-ngoai(.md) + /sinh-o-nuoc-ngoai/{nước}(.md) — cùng dữ kiện engine với trang HTML.
  if (p[0] === "sinh-o-nuoc-ngoai" && p.length <= 2) {
    if (p.length === 1) {
      const ds = await mucLucSinhNN();
      const md = mucSoTrang(DUONG_SINH_NN)!.mac_dinh;
      const noi = [`# ${md.h1}`, "", md.loi_dan ?? "", "", "## Chọn nước nơi bạn sinh", "",
        ...ds.map((n) => `- [${n.ten}](${urlDayDu(duongSinhNN(n.ma))}): ${n.mui_gio.join(" · ")} · ${n.gio_mua_he ? "có giờ mùa hè" : "không giờ mùa hè"}${n.nam_ban_cau ? " · Nam bán cầu" : ""}`), ""].join("\n");
      return traMd(await voiKhoi(noi, DUONG_SINH_NN, {}), DUONG_SINH_NN);
    }
    const d = /^[a-z]{2}$/.test(p[1]!) ? await nuocSinhNN(p[1]!) : null;
    if (!d) return KHONG_CO();
    const duong = duongSinhNN(d.ma);
    const noi = [`# ${d.tieu_de}`, "", "## Trả lời nhanh", "", d.tra_loi_nhanh, "", ...(d.ghi_chu_nuoc ? [d.ghi_chu_nuoc, ""] : []),
      `## Múi giờ và giờ mùa hè từng thành phố năm ${d.nam}`, "", "| Thành phố | Giờ chuẩn | Giờ mùa hè | Lệch giờ mặt trời |", "|---|---|---|---|",
      ...d.thanh_pho.map((t) => `| ${t.ten} | ${t.nhan_utc} | ${t.gio_mua_he ? t.doi_gio.map((m) => `${dmy(m.ngay)} ${m.gio} → ${m.sang}`).join("; ") : "không"} | ${t.lech_mat_troi_phut === null ? "—" : `${t.lech_mat_troi_phut > 0 ? "+" : ""}${t.lech_mat_troi_phut} phút`} |`), "",
      "## Năm bạn sinh có giờ mùa hè không?", "", `| Vùng giờ | ${d.nam_mau.join(" | ")} |`, `|---|${d.nam_mau.map(() => "---").join("|")}|`,
      ...d.lich_su_gio_mua_he.map((z) => `| ${z.zone} | ${z.cac_nam.map((o) => (o.co ? `Có (${o.moc.join("; ")})` : "Không")).join(" | ")} |`), "",
      "## Lịch âm Việt – Trung", "", `${d.cau.lich_am} ${d.cau.tet}`, "",
      ...(d.cong_tac.gio_mat_troi || d.cong_tac.mua_noi_sinh ? ["## Hai cách xem thêm", "", ...(d.cong_tac.gio_mat_troi ? [`- Giờ mặt trời thực: ${d.cau.mat_troi}`] : []), ...(d.cong_tac.mua_noi_sinh ? [`- Mùa nơi sinh (Bát tự): ${d.cau.mua}`] : []), ""] : []),
      "## Nhập hồ sơ", "", ...d.huong_dan.map((h) => `- ${h}`), "", d.cau.ket, "",
      "## Câu hỏi thường gặp", "", ...d.hoi_dap.flatMap((h) => [`### ${h.hoi}`, "", h.dap, ""])].join("\n");
    return traMd(await voiKhoi(noi, duong, { nuoc: d.ma, ten: d.ten, nam: String(d.nam) }), duong);
  }
  // QH-URL: cụm /{mảng}/{cụm}(.md) và trang /{mảng}/{cụm}/{trang}(.md)
  if (p.length < 2 || p.length > 3) return KHONG_CO();
  const khoa = khoaTheoDuong(`/${p[0]}/${p[1]}`), slug = p[2];
  const cd = khoa ? CHU_DE[khoa] : undefined;
  if (!khoa || !cd) return KHONG_CO();
  if (!slug) {
    const md = mdChuDe(khoa, await mucLuc());
    return md ? traMd(md, cd.duong) : KHONG_CO();
  }
  const t = await trang(cd.loai, slug);
  const duong = `${cd.duong}/${slug}`;
  return t ? traMd(await voiKhoi(mdTrang(t), duong, { tieu_de: t.tieu_de, mo_ta: t.mo_ta, ten_chu_de: cd.ten }), duong) : KHONG_CO();
}

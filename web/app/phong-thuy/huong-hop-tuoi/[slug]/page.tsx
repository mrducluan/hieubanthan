// SEO-F → SEO-K → AUD-Q2 (chủ dự án duyệt 2026-11-03): trang "Cung X hợp hướng nào?" — 8 trang theo CUNG PHI (mệnh quái
// Bát trạch), server-render từ engine (bảng du niên, KB, danh sách năm sinh có cung đó). Thay 46 trang năm sinh gần trùng
// (cung phi lặp 9 năm). Trang năm cũ "tuoi-1990(-nam|-nu)" 308 về dòng năm trên mục lục (next.config.mjs; trang này tự
// chuyển khi ai gọi thẳng). Cấu trúc GEO: câu hỏi làm tiêu đề · trả lời nhanh tự đứng · la bàn · 4 tốt / 4 xấu ·
// bố trí · năm sinh có cung này · cung cùng nhóm · hỏi đáp.
import { KhoiCms } from "@/components/cms/KhoiCms";
import { kemHreflang, layNoiDungTrang, voiAnhChiaSe } from "@/lib/noi-dung-trang";
import type { Metadata } from "next";
import Link from "@/components/khung/Lien";
import { notFound, permanentRedirect } from "next/navigation";
import { ArrowRight, Compass } from "lucide-react";
import { Button } from "@/components/ui/button";
import { JsonLd } from "@/components/seo/JsonLd";
import { LaBan } from "@/components/huyen-hoc/LaBan";
import { SachXuaNoi } from "@/components/huyen-hoc/SachXuaNoi";
import { SachXuaGhi } from "@/components/huyen-hoc/SachXuaGhi";
import { CauHan } from "@/components/huyen-hoc/CauHan";
import { LaBanSong } from "@/components/phong-thuy/LaBanSong";
import { KyMonHuongHop } from "@/components/ky-mon/KyMonTheoNgay";
import { namTuoiSeo } from "@/lib/nam";
import { cungPhi, dsCungPhi, duongTuoi, type CungPhi, type HuongChiTiet, type HuongDuNien } from "@/lib/kien-thuc";
import { anhBai, catMoTa, goiLd, ldAnh, ldDuongDan, ldHoiDap, siteUrl, TEN_SITE, tieuDeSeo, urlDayDu } from "@/lib/seo";
import { DuongDan } from "@/components/khung/DuongDan";
import { duongDanCum } from "@/lib/duong-dan";
import { ngonNguMayChu } from "@/lib/ngon-ngu-may-chu";
import { duongTheo } from "@/lib/duong-en";
import { ldBaiEn, ldDuongDanEn, metaTrangEn } from "@/lib/en/seo";
import { dinhNgay } from "@/lib/dinh-dang";
import { tenTheo, type DocTen } from "@/lib/ten-hien";

export const revalidate = 21600;

type Props = { params: Promise<{ slug: string }> };
const dmy = (iso: string) => iso.split("-").reverse().join("/");

const anhCung = (c: CungPhi) => anhBai({
  tieuDe: c.tieu_de, mang: "phong-thuy", tot: c.huong_tot.map((h) => h.huong), nhan: `Cung ${c.quai} · ${c.nhom}`,
});

async function metaGoc({ params: thamSo }: Props): Promise<Metadata> {
  const [params, { ngonNgu }] = await Promise.all([thamSo, ngonNguMayChu()]);
  const en = ngonNgu === "en";
  const c = await cungPhi(params.slug);
  if (!c) return { title: en ? "Not found" : "Không tìm thấy", robots: { index: false } };
  const duong = duongTuoi(c.slug);
  if (en) return metaTrangEn({ tieuDe: c.tieu_de, moTa: c.mo_ta, duongVi: duong });
  const anh = anhCung(c);
  return kemHreflang({
    title: tieuDeSeo(c.tieu_de),
    description: catMoTa(c.mo_ta),
    alternates: { canonical: duong, types: { "text/markdown": `${duong}.md` } },
    openGraph: { type: "article", title: c.tieu_de, description: catMoTa(c.mo_ta), url: duong, locale: "vi_VN", siteName: TEN_SITE,
      images: [{ url: anh, width: 1200, height: 630, alt: c.tieu_de }] },
    twitter: { card: "summary_large_image", title: c.tieu_de, description: catMoTa(c.mo_ta), images: [anh] },
  }, duong);
}

function The({ ten, h, en, docTen }: { ten: string; h: HuongDuNien; en: boolean; docTen: DocTen }) {
  return (
    <li className="rounded-xl border border-line/70 p-4">
      <p className="text-sm text-fg-faint">{ten}</p>
      <p className="mt-1 text-lg text-fg"><b>{docTen("huong", h.huong)}</b> · {docTen("du_nien", h.du_nien)}</p>
      <p className="mt-1 text-sm leading-relaxed text-fg-muted">{h.y_nghia} <span className="text-fg-faint">{en ? "Good for: " : "Hợp cho: "}{h.dung_cho}.</span></p>
    </li>
  );
}

/** UI-HHT: một hướng dạng mục gập — tóm tắt luôn hiện, lời đầy đủ nằm trong HTML (bấm mới mở). */
function MucHuong({ h, ct, en, docTen }: { h: HuongDuNien; ct?: HuongChiTiet; en: boolean; docTen: DocTen }) {
  const so = (x: number) => (en ? String(x) : String(x).replace(".", ","));
  return (
    <details className="group rounded-xl border border-line/70 open:border-gold/40">
      <summary className="flex cursor-pointer list-none items-center gap-3 p-3.5 [&::-webkit-details-marker]:hidden">
        <span className={`grid size-7 shrink-0 place-items-center rounded-full text-xs font-semibold ${ct?.hang ? "bg-jade/20 text-jade" : "bg-cinnabar/10 text-cinnabar"}`}>
          {ct?.hang ?? "×"}
        </span>
        <span className="min-w-0 flex-1">
          <span className="text-fg"><b>{docTen("huong", h.huong)}</b> · {docTen("du_nien", h.du_nien)}</span>
          {ct?.mot_cau && <span className="block text-sm text-fg-muted">{ct.mot_cau}</span>}
        </span>
        <ArrowRight className="size-4 shrink-0 text-fg-faint transition-transform group-open:rotate-90 motion-reduce:transition-none" aria-hidden />
      </summary>
      <div className="border-t border-line/50 px-3.5 pb-3.5 pt-2 text-sm leading-relaxed text-fg-muted">
        <p>{h.y_nghia} <span className="text-fg-faint">{en ? "Good for: " : "Hợp cho: "}{h.dung_cho}.</span></p>
        {ct && (
          <p className="mt-1.5">
            {en
              ? `Compass arc: ${so(ct.do.tu)}°–${so(ct.do.den)}° (Three Mountains: ${ct.son.map((s) => docTen("son", s)).join(", ")}).`
              : `Trên la bàn: ${so(ct.do.tu)}°–${so(ct.do.den)}° (sơn ${ct.son.join(", ")}).`}
          </p>
        )}
      </div>
    </details>
  );
}

export default async function Page({ params: thamSo }: Props) {
  const [params, { ngonNgu, ma }] = await Promise.all([thamSo, ngonNguMayChu()]);
  const en = ngonNgu === "en";
  const docTen = tenTheo(null, en);
  const tq = (s: string) => docTen("quai", s);
  const tnh = (s: string) => docTen("nhom_trach", s);
  const th = (s: string) => docTen("huong", s);
  const tdn = (s: string) => docTen("du_nien", s);
  const tdnNgan = (s: string) => tdn(s).split(" (")[0]!;
  const tha = (s: string) => docTen("hanh", s);
  const tson = (s: string) => docTen("son", s);
  const dg = (d: string) => duongTheo(ngonNgu, d);
  // Trang năm cũ một giới tính (tuoi-1990-nu): biết giới tính → 308 thẳng tới trang cung của người đó, đúng dòng năm sinh.
  const g = params.slug.match(/^tuoi-(\d{4})-(nam|nu)$/);
  if (g) {
    const dong = (await dsCungPhi()).tuoi.find((t) => t.nam === Number(g[1]));
    if (!dong) notFound();
    permanentRedirect(`${dg(duongTuoi((g[2] === "nam" ? dong.nam_gioi : dong.nu_gioi).slug))}#${g[2]}-${g[1]}`);
  }
  const m = params.slug.match(/^(tuoi-\d{4})$/);
  if (m) permanentRedirect(dg(duongTuoi(m[1]!)));
  const namXem = await namTuoiSeo();
  const c = await cungPhi(params.slug, namXem);
  if (!c) notFound();
  const bs = c.bo_sung_cung ?? null;
  const ctTheo = new Map((bs?.huong ?? []).map((h) => [h.huong, h]));
  const duong = duongTuoi(c.slug);
  const duongHien = dg(duong);
  const nd = en ? null : await layNoiDungTrang(duong, { tieu_de: c.tieu_de });
  const anh = anhCung(c);
  const theoGioi = (gt: "nam" | "nu") => c.nam_sinh.filter((x) => x.gioi_tinh === gt);
  const ddHien = en
    ? [{ ten: "Home", duong: "/en" }, { ten: "Feng Shui", duong: "/en/feng-shui" }, { ten: "Best directions", duong: "/en/feng-shui/best-directions" }, { ten: `Kua ${tq(c.quai)}`, duong: duongHien }]
    : duongDanCum({ ten: "Hướng hợp tuổi", duong: "/phong-thuy/huong-hop-tuoi" }, { ten: `Cung ${c.quai}`, duong });
  const ld = en ? goiLd(
    ldBaiEn({ tieuDe: c.tieu_de, duong: duongHien, moTa: c.mo_ta, ngayDang: c.ngay_dang, capNhat: c.cap_nhat, about: ["Eight Mansions Feng Shui", `Kua ${tq(c.quai)}`] }),
    ldHoiDap(c.hoi_dap),
    ldDuongDanEn([{ ten: "Feng Shui", duong: "/en/feng-shui" }, { ten: "Best directions", duong: "/en/feng-shui/best-directions" }, { ten: `Kua ${tq(c.quai)}`, duong: duongHien }]),
  ) : goiLd(
    {
      "@type": "Article", "@id": `${urlDayDu(duong)}#bai`, headline: c.tieu_de, description: c.mo_ta, inLanguage: "vi-VN",
      mainEntityOfPage: { "@id": `${urlDayDu(duong)}#trang` }, image: ldAnh(anh, `La bàn 8 hướng cung ${c.quai}`),
      author: { "@type": "Organization", name: `Ban biên tập ${TEN_SITE}`, url: siteUrl() },
      editor: { "@id": `${siteUrl()}/tac-gia/duc-luan#nguoi` },
      publisher: { "@id": `${siteUrl()}/#to-chuc` }, isPartOf: { "@id": `${siteUrl()}/#website` },
      isAccessibleForFree: true,
      citation: c.sach_xua?.length ? [c.nguon, "Dương Trạch Thập Thư (陽宅十書), chép trong Cổ Kim Đồ Thư Tập Thành, 1725"] : c.nguon,
      abstract: c.tra_loi_nhanh,
      datePublished: c.ngay_dang, dateModified: c.cap_nhat,
      about: [
        { "@type": "Thing", name: "Phong thuỷ Bát trạch", sameAs: "https://en.wikipedia.org/wiki/Feng_shui" },
        { "@type": "Thing", name: `Cung ${c.quai}` },
      ],
      keywords: `cung ${c.quai} hợp hướng nào, mệnh quái ${c.quai}, ${c.nhom}, hướng nhà cung ${c.quai}, hướng bếp, hướng giường`,
      ...(c.trang_thai === "da_duyet" ? { creativeWorkStatus: "Published" } : {}),
    },
    { "@type": "WebPage", "@id": `${urlDayDu(duong)}#trang`, url: urlDayDu(duong), name: c.tieu_de, inLanguage: "vi-VN",
      isPartOf: { "@id": `${siteUrl()}/#website` }, primaryImageOfPage: ldAnh(anh, c.tieu_de) },
    ldHoiDap(c.hoi_dap),
    ldDuongDan(duongDanCum({ ten: "Hướng hợp tuổi", duong: "/phong-thuy/huong-hop-tuoi" }, { ten: `Cung ${c.quai}`, duong })),
  );
  const ngayCapNhat = en ? dinhNgay(c.cap_nhat, ma, "ngan") : dmy(c.cap_nhat);
  return (
    <article className="mx-auto max-w-3xl" data-testid="cung-phi">
      <JsonLd data={ld} />
      <DuongDan ds={ddHien} />
      <header className="mt-4">
        <h1 className="text-3xl leading-tight sm:text-5xl">{c.tieu_de}</h1>
        <p className="mt-3 text-sm text-fg-muted">
          {en ? `Kua ${c.so}` : `Mệnh quái số ${c.so}`} · {tnh(c.nhom)}
          {c.thong_tin.ngu_hanh && <> · {en ? `Element: ${tha(c.thong_tin.ngu_hanh)}` : `hành ${c.thong_tin.ngu_hanh}`}</>}
          {c.thong_tin.phuong && <> · {en ? `Home sector: ${th(c.thong_tin.phuong)}` : `phương gốc ${c.thong_tin.phuong}`}</>}
          {c.thong_tin.tinh_chat && <> · {en ? `Quality: ${c.thong_tin.tinh_chat}` : `tính chất: ${c.thong_tin.tinh_chat}`}</>}
          {" · "}{en ? "Updated " : "Cập nhật "}<time dateTime={c.cap_nhat}>{ngayCapNhat}</time>
        </p>
      </header>

      <section aria-label={en ? "Quick answer" : "Trả lời nhanh"} className="mt-6 rounded-2xl border border-gold/30 bg-gold/5 p-5">
        <p className="eyebrow">{en ? "Quick answer" : "Trả lời nhanh"}</p>
        <p className="mt-2 text-lg leading-relaxed text-fg">{c.tra_loi_nhanh}</p>
      </section>
      {nd && <KhoiCms ds={nd.khoi.tren} duong={duong} viTri="tren" className="mt-6" />}

      <section className="mt-8" aria-labelledby="la-ban">
        <h2 id="la-ban" className="text-2xl">{en ? `8-direction compass for Kua ${tq(c.quai)}` : `La bàn 8 hướng của cung ${c.quai}`}</h2>
        {bs ? (
          <>
            <p className="mt-2 text-sm text-fg-muted">
              {en
                ? "Numbers rank your favorable directions (1 = strongest). Tap any wedge to see room placement, compass degrees, and classical notes."
                : "Số trên ô là thứ hạng hướng tốt. Bấm từng hướng để xem hợp đặt gì, khoảng độ trên la bàn và sách xưa ghi."}
            </p>
            <div className="mt-4">
              <LaBanSong
                huong={en ? bs.huong.map((h) => ({ ...h, du_nien: h.du_nien ? tdnNgan(h.du_nien) : h.du_nien, son: h.son?.map(tson) })) : bs.huong}
                quai={tq(c.quai)} nhom={tnh(c.nhom)} namNay={bs.nam_nay}
              />
            </div>
            {!en && (
              <KyMonHuongHop huongCat={c.huong_tot.map((h) => h.huong)} maDo="cung_phi"
                tieuDe={`Hôm nay, 4 hướng tốt của cung ${c.quai} thuận vào giờ nào?`} ghiChu={"Bốn hướng tốt theo Bát trạch (thứ hạng không đổi) ghép với hướng thuận của từng canh giờ theo Kỳ Môn — chỉ để chọn lúc làm việc quan trọng."} />
            )}
          </>
        ) : (
          <div className="mt-4"><LaBan quai={c.quai} nhom={c.nhom} bang={c.bang_huong} huongCat={c.huong_tot.map((h) => h.huong)} /></div>
        )}
      </section>
      {bs && (
        <aside className="glass mt-6 flex flex-col items-start gap-3 rounded-2xl p-5 sm:flex-row sm:items-center" data-nosnippet="">
          <Compass className="size-6 shrink-0 text-gold" aria-hidden />
          <p className="flex-1 text-sm text-fg-muted">
            {en
              ? `Stand at your front door, measure your home's facing direction with your phone compass, and see how it aligns with Kua ${tq(c.quai)}.`
              : `Đứng ở cửa, đo hướng nhà bằng la bàn điện thoại và xem nhà hợp cung ${c.quai} tới đâu.`}
          </p>
          <Button asChild size="sm"><Link href={dg("/phong-thuy")}>{en ? "Measure my home" : "Đo hướng nhà"} <ArrowRight aria-hidden /></Link></Button>
        </aside>
      )}

      {bs ? (
        <div className="mt-10 grid gap-6 sm:grid-cols-2">
          <section aria-labelledby="huong-tot">
            <h2 id="huong-tot" className="text-xl">{en ? `4 favorable directions for Kua ${tq(c.quai)}` : `4 hướng tốt của cung ${c.quai} (xếp từ tốt nhất)`}</h2>
            <ol className="mt-3 grid gap-2">{c.huong_tot.map((h) => <li key={h.huong}><MucHuong en={en} h={h} ct={ctTheo.get(h.huong)} docTen={docTen} /></li>)}</ol>
          </section>
          <section aria-labelledby="huong-xau">
            <h2 id="huong-xau" className="text-xl">{en ? `4 weaker directions for Kua ${tq(c.quai)}` : `4 hướng cung ${c.quai} nên tránh`}</h2>
            <ol className="mt-3 grid gap-2">{c.huong_xau.map((h) => <li key={h.huong}><MucHuong en={en} h={h} ct={ctTheo.get(h.huong)} docTen={docTen} /></li>)}</ol>
          </section>
        </div>
      ) : (
        <div className="mt-10 grid gap-6 sm:grid-cols-2">
          <section aria-labelledby="huong-tot">
            <h2 id="huong-tot" className="text-xl">{en ? "4 favorable directions (strongest first)" : "4 hướng tốt (xếp từ tốt nhất)"}</h2>
            <ol className="mt-3 grid gap-3">{c.huong_tot.map((h, i) => <The key={h.huong} en={en} ten={en ? `Favorable #${i + 1}` : `Hướng tốt ${i + 1}`} h={h} docTen={docTen} />)}</ol>
          </section>
          <section aria-labelledby="huong-xau">
            <h2 id="huong-xau" className="text-xl">{en ? "4 weaker directions" : "4 hướng nên tránh"}</h2>
            <ol className="mt-3 grid gap-3">{c.huong_xau.map((h, i) => <The key={h.huong} en={en} ten={en ? `Weaker #${i + 1}` : `Hướng xấu ${i + 1}`} h={h} docTen={docTen} />)}</ol>
          </section>
        </div>
      )}

      {bs && (
        <section className="mt-10 rounded-2xl border border-moon/40 bg-moon/5 p-5" aria-labelledby="nam-nay">
          <h2 id="nam-nay" className="text-xl">
            {en ? `${bs.nam_nay.nam}: which favorable sectors for Kua ${tq(c.quai)} should stay calm?` : `Năm ${bs.nam_nay.nam}: hướng tốt nào của cung ${c.quai} cần giữ yên?`}
          </h2>
          {bs.nam_nay.lap_xuan && (
            <p className="mt-1 text-sm text-fg-faint">
              {en
                ? `Feng shui year ${bs.nam_nay.nam} begins on the Start of Spring (${dinhNgay(bs.nam_nay.lap_xuan, ma, "ngan")}); dates before that count under ${bs.nam_nay.nam - 1}.`
                : `Năm phong thuỷ ${bs.nam_nay.nam} bắt đầu từ Lập xuân ${dmy(bs.nam_nay.lap_xuan)}; trước ngày đó vẫn tính theo năm ${bs.nam_nay.nam - 1}.`}
            </p>
          )}
          <p className="mt-2 leading-relaxed text-fg-muted">{bs.nam_nay.loi}</p>
          <p className="mt-2 text-sm text-fg-faint">
            {en ? (
              <>Annual afflicted sectors in {bs.nam_nay.nam} (from Start of Spring): Five Yellow {th(bs.nam_nay.ngu_hoang)}, Tai Sui {th(bs.nam_nay.thai_tue)}, Sui Po {th(bs.nam_nay.tue_pha)}, Three Killings {th(bs.nam_nay.tam_sat)}. See full{" "}
                <Link href={dg(`/phong-thuy/huong-xau-nam/${bs.nam_nay.nam}`)} className="text-gold underline">{bs.nam_nay.nam} annual afflictions</Link>.</>
            ) : (
              <>Hướng kiêng chung của năm {bs.nam_nay.nam} (tính từ Lập xuân): Ngũ Hoàng {bs.nam_nay.ngu_hoang}, Thái Tuế {bs.nam_nay.thai_tue},
              Tuế Phá {bs.nam_nay.tue_pha}, Tam Sát {bs.nam_nay.tam_sat}. Xem đủ ở{" "}
              <Link href={`/phong-thuy/huong-xau-nam/${bs.nam_nay.nam}`} className="text-gold underline">hướng xấu năm {bs.nam_nay.nam}</Link>.</>
            )}
          </p>
        </section>
      )}

      <section className="mt-10" aria-labelledby="bo-tri">
        <h2 id="bo-tri" className="text-2xl">{en ? `Doors, stove, bed & desk for Kua ${tq(c.quai)}` : `Cửa, bếp, giường, bàn làm việc cho người cung ${c.quai}`}</h2>
        <div className="mt-3 space-y-3">
          {c.goi_y.map((x) => (
            <div key={x.ma} className="rounded-xl border border-line/70 p-4">
              <p className="font-medium text-fg">{x.tieu_de}: <span className="text-gold">{x.huong.map(th).join(" → ")}</span></p>
              {bs && x.du_nien?.length ? <p className="text-xs text-fg-faint">{en ? "in order: " : "theo thứ tự "}{x.du_nien.map(tdnNgan).join(" → ")}</p> : null}
              <p className="mt-1 text-sm leading-relaxed text-fg-muted">{x.noi_dung}{x.nguon === "dan_gian" ? (en ? " (folk custom)" : " (quan niệm dân gian)") : ""}</p>
            </div>
          ))}
          {bs?.phong_khac.map((x) => (
            <div key={x.ma} className="rounded-xl border border-line/70 p-4">
              <p className="font-medium text-fg">{x.tieu_de}: <span className={x.ma === "ve_sinh" ? "text-fg-muted" : "text-gold"}>{x.huong.map(th).join(", ")}</span></p>
              <p className="mt-1 text-sm leading-relaxed text-fg-muted">{x.noi_dung} {x.thuc_te}{x.nguon === "dan_gian" ? (en ? " (folk custom)" : " (quan niệm dân gian)") : ""}</p>
            </div>
          ))}
        </div>
      </section>

      {c.sach_xua?.length ? (
        <div className="mt-10">
          <SachXuaNoi ds={c.sach_xua} moDun="phongthuy" tinh
            tieuDe={en ? `What classical texts say about Kua ${tq(c.quai)}` : `Sách xưa nói gì về người cung ${c.quai}`}
            moTa={en
              ? `Passages from Yang Zhai Shi Shu (1725 edition) regarding Kua ${tq(c.quai)}. Plain-English summary by our editorial team; open each entry to see the original Chinese.`
              : `Câu chép trong Dương Trạch Thập Thư (bản trong Cổ Kim Đồ Thư Tập Thành, 1725) nói về người cung ${c.quai}. Lời Việt là phần tóm ý của ban biên tập; mở từng câu để xem nguyên văn.`} />
        </div>
      ) : null}
      {bs?.cung_menh ? (
        <div className="mt-6">
          <SachXuaGhi khoi={bs.cung_menh} moDun="phongthuy" tinh
            tieuDe={en ? `Classical placement notes for Kua ${tq(c.quai)}` : `Những điều sách dặn người cung ${c.quai}`}
            moTa={en
              ? `${bs.cung_menh.so_muc} notes from Yang Zhai Shi Shu specifically for Kua ${tq(c.quai)}: rooms, doors, stove, walkways, and water.`
              : `${bs.cung_menh.so_muc} điều Dương Trạch Thập Thư dặn riêng người cung ${c.quai}: phòng ở, cửa, bếp, lối đi, nước… Lời Việt trước, chữ Hán sau.`} />
        </div>
      ) : null}

      <section className="mt-10" aria-labelledby="nam-sinh">
        <h2 id="nam-sinh" className="text-2xl">{en ? `Birth years with Kua ${tq(c.quai)} (1960–2005)` : `Năm sinh có cung ${c.quai} (1960–2005)`}</h2>
        <p className="mt-2 text-sm leading-relaxed text-fg-muted">
          {en ? (
            <>Your Kua number is computed from your birth year and sex starting at the Start of Spring. Browse the full table in the{" "}
              <Link href={dg("/phong-thuy/huong-hop-tuoi")} className="text-gold underline">best directions directory</Link>.</>
          ) : (
            <>Cung phi tính theo năm sinh và giới tính, mốc đầu năm là Lập xuân: sinh trước ngày Lập xuân của năm đó thì tính theo
            năm trước — xem cả bảng ở <Link href="/phong-thuy/huong-hop-tuoi" className="text-gold underline">mục lục hướng hợp tuổi</Link>.</>
          )}
        </p>
        {bs && (
          <div className="mt-3 rounded-xl border border-line/70 p-4 text-sm leading-relaxed text-fg-muted">
            <p><b className="text-fg">{en ? "Why do men and women born in the same year have different Kua numbers?" : "Vì sao cùng năm sinh mà nam, nữ khác cung?"}</b> {bs.nam_nu.so_5}</p>
            {bs.nam_nu.vi_du.length > 0 && (
              <p className="mt-2">
                {en ? "Examples: " : "Ví dụ: "}
                {bs.nam_nu.vi_du.map((v) => en
                  ? `born ${v.nam} — male Kua ${tq(v.nam_gioi)}, female Kua ${tq(v.nu_gioi)}`
                  : `sinh ${v.nam} — nam cung ${v.nam_gioi}, nữ cung ${v.nu_gioi}`).join("; ")}.
              </p>
            )}
          </div>
        )}
        <div className="mt-4 grid gap-6 sm:grid-cols-2">
          {(["nam", "nu"] as const).map((gt) => (
            <div key={gt}>
              <h3 className="text-lg">{en ? (gt === "nam" ? "Male" : "Female") : (gt === "nam" ? "Nam giới" : "Nữ giới")}</h3>
              {theoGioi(gt).length ? (
                <ul className="mt-2 space-y-1.5 text-sm">
                  {theoGioi(gt).map((x) => (
                    <li key={x.nam} id={`${gt}-${x.nam}`} className="text-fg-muted">
                      <b className="text-fg">{x.nam}</b> ({x.can_chi}) — {en ? `from Start of Spring ${dinhNgay(x.lap_xuan, ma, "ngan")}` : `sinh từ Lập xuân ${dmy(x.lap_xuan)}`}
                    </li>
                  ))}
                </ul>
              ) : <p className="mt-2 text-sm text-fg-muted">{en ? "No years in the 1960–2005 range." : "Không có năm nào trong khoảng 1960–2005."}</p>}
            </div>
          ))}
        </div>
      </section>

      {bs && (
        <section className="mt-10" aria-labelledby="vo-chong">
          <h2 id="vo-chong" className="text-2xl">
            {en ? `Different Kua groups with Kua ${tq(c.quai)}: how should couples balance directions?` : `Vợ chồng khác nhóm với cung ${c.quai} thì chọn hướng theo ai?`}
          </h2>
          <p className="mt-2 leading-relaxed text-fg-muted">{bs.vo_chong.cach_lam}</p>
          <p className="mt-2 leading-relaxed text-fg-muted">{en ? "Classical note: " : "Sách xưa ghi: "}{bs.vo_chong.y}</p>
          <p className="mt-1 border-l-2 border-gold/40 pl-3 text-sm text-fg-faint"><CauHan han={bs.vo_chong.han} am={bs.vo_chong.am} /></p>
          <p className="mt-3"><Link href={dg("/phong-thuy/huong-hop-tuoi#hai-nguoi")} className="text-gold underline">{en ? "Compare two birth years for shared directions" : "Nhập năm sinh hai người để xem hướng chung"}</Link></p>
          {bs.quy_tac.length > 0 && (
            <details className="mt-4 rounded-xl border border-line/70 p-4 text-sm">
              <summary className="cursor-pointer text-fg">{en ? "Two practical reminders" : "Hai lưu ý thực hành"}</summary>
              {bs.quy_tac.map((q) => <p key={q.ma} className="mt-2 leading-relaxed text-fg-muted"><b className="text-fg">{q.tieu_de}.</b> {q.noi_dung}</p>)}
            </details>
          )}
        </section>
      )}

      <nav className="mt-10" aria-labelledby="cung-khac">
        <h2 id="cung-khac" className="text-xl">{en ? `Other Kua profiles in ${tnh(c.nhom)} (same 4 favorable directions)` : `Cung cùng nhóm ${c.nhom} (chung 4 hướng tốt)`}</h2>
        <ul className="mt-3 flex flex-wrap gap-2 text-sm">
          {c.cung_cung_nhom.map((x) => (
            <li key={x.slug}><Link href={dg(duongTuoi(x.slug))} className="inline-flex min-h-10 items-center rounded-full border border-jade/40 px-3.5 py-2 text-fg-muted hover:text-fg">{en ? `Kua ${tq(x.quai)}` : `Cung ${x.quai}`}</Link></li>
          ))}
        </ul>
        <p className="mt-4 text-sm text-fg-muted">{en ? "Other group: " : "Nhóm còn lại: "}
          {c.cung_khac_nhom.map((x, i) => (
            <span key={x.slug}>{i ? ", " : ""}<Link href={dg(duongTuoi(x.slug))} className="underline decoration-line underline-offset-2 hover:text-fg">{en ? `Kua ${tq(x.quai)}` : `cung ${x.quai}`}</Link></span>
          ))}.
        </p>
      </nav>

      <section className="mt-10" aria-labelledby="hoi-dap">
        <h2 id="hoi-dap" className="text-2xl">{en ? "Frequently asked questions" : "Câu hỏi thường gặp"}</h2>
        <dl className="mt-4 space-y-4">
          {c.hoi_dap.map((h) => (
            <div key={h.hoi} className="rounded-xl border border-line/70 p-4">
              <dt className="font-medium text-fg">{h.hoi}</dt>
              <dd className="mt-1.5 text-sm leading-relaxed text-fg-muted">{h.dap}</dd>
            </div>
          ))}
        </dl>
      </section>

      {nd && <KhoiCms ds={nd.khoi.duoi} duong={duong} viTri="duoi" className="mt-10" />}
      <aside className="glass mt-10 flex flex-col items-start gap-4 rounded-2xl p-6 sm:flex-row sm:items-center" data-nosnippet="">
        <Compass className="size-6 shrink-0 text-gold" aria-hidden />
        <p className="flex-1 text-fg-muted">
          {en
            ? <>Compute from your <b className="text-fg">exact birth date</b> (Start of Spring / Lunar New Year option), measure your doorway with a phone compass, and view room-by-room placement.</>
            : <>Tính theo <b className="text-fg">ngày sinh chính xác</b> của bạn (tự xét Lập xuân/Tết), đo hướng nhà bằng la bàn điện thoại, xem bố cục cả nhà.</>}
        </p>
        <Button asChild><Link href={dg("/phong-thuy")}>{en ? "Open tool" : "Mở công cụ"} <ArrowRight aria-hidden /></Link></Button>
      </aside>

      {nd && <KhoiCms ds={nd.khoi.cuoi} duong={duong} viTri="cuoi" className="mt-10" />}
      {!en && bs && (
        <figure className="mt-10">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={anh} alt={`La bàn 8 hướng cung ${c.quai}: hướng tốt ${c.huong_tot.map((h) => h.huong).join(", ")}`}
            width={1200} height={630} loading="lazy" className="h-auto w-full rounded-2xl border border-line/60" />
          <figcaption className="mt-2 text-xs text-fg-faint">Ảnh tóm tắt bốn hướng tốt của cung {c.quai} — lưu hoặc gửi cho người nhà.</figcaption>
        </figure>
      )}
      <footer className="mt-10 border-t border-line/60 pt-5 text-xs leading-relaxed text-fg-faint">
        <p>
          {en
            ? `Source: ${c.nguon}. Prepared by the Hieuban editorial team; editor-in-chief Duc Luan.`
            : `Nguồn: ${c.nguon}. Lời giải thích do Ban biên tập Hiểu Bản Thân biên soạn · Chủ biên Đức Luân duyệt xuất bản.`}
        </p>
        {c.luu_y.filter(Boolean).map((l) => <p key={l} className="mt-2">{l}</p>)}
      </footer>
    </article>
  );
}

// ND-7 đợt 2: ảnh chia sẻ của cụm (CMS → Mẫu cụm trang → "Hình trên trang") thay ảnh /og tự vẽ khi có.
export const generateMetadata = async (...a: Parameters<typeof metaGoc>) => {
  const m = await metaGoc(...a);
  return (await ngonNguMayChu()).ngonNgu === "en" ? m : voiAnhChiaSe(m);
};

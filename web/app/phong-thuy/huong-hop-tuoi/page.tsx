// SEO-F → SEO-K → AUD-Q2 (chủ dự án duyệt 2026-11-03): mục lục "tuổi nào hợp hướng nào" — 8 trang CUNG PHI + BẢNG 46 năm
// sinh (1960–2005) × nam / nữ, mỗi dòng có neo #tuoi-{năm} (trang năm cũ 308 về đúng dòng). Dữ liệu do engine tính.
import type { Metadata } from "next";
import Link from "@/components/khung/Lien";
import { JsonLd } from "@/components/seo/JsonLd";
import { dsCungPhi, duongTuoi } from "@/lib/kien-thuc";
import { goiLd, ldDuongDan, metaTrang, urlDayDu } from "@/lib/seo";
import { KhoiCms } from "@/components/cms/KhoiCms";
import { LoiDanCms } from "@/components/cms/DauTrangCms";
import { apDungSeo, kemHreflang, layNoiDungTrang } from "@/lib/noi-dung-trang";
import { DuongDan } from "@/components/khung/DuongDan";
import { duongDanCum } from "@/lib/duong-dan";
import { TraHuongTuoi } from "@/components/phong-thuy/TraHuongTuoi";
import { HaiNguoiHuong } from "@/components/phong-thuy/HaiNguoiHuong";
import { ArrowRight, Compass } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ngonNguMayChu } from "@/lib/ngon-ngu-may-chu";
import { duongTheo } from "@/lib/duong-en";
import { ldDuongDanEn, metaEn } from "@/lib/en/seo";
import { dinhNgay } from "@/lib/dinh-dang";
import { tenTheo } from "@/lib/ten-hien";

export const revalidate = 21600;

const META: Metadata = metaTrang({
  tieuDe: "Hướng hợp tuổi: tuổi nào hợp hướng nào (1960–2005)",
  moTa: "Bảng cung phi nam và nữ sinh 1960–2005, hướng tốt chung của vợ chồng cùng tuổi, và 8 trang hướng tốt, xấu, cách đặt cửa, bếp, giường theo từng cung (Bát trạch).",
  duong: "/phong-thuy/huong-hop-tuoi",
  md: "/phong-thuy/huong-hop-tuoi.md",
});

const DUONG = "/phong-thuy/huong-hop-tuoi";
const DD = duongDanCum({ ten: "Hướng hợp tuổi", duong: DUONG });
const dm = (iso: string) => iso.slice(8, 10) + "/" + iso.slice(5, 7);

export async function generateMetadata(): Promise<Metadata> {
  if ((await ngonNguMayChu()).ngonNgu === "en") {
    return metaEn({
      title: "Best Feng Shui Directions by Birth Year (1960–2005) · Hieuban",
      description: "Look up your Eight Mansions Kua number (1960–2005), four favorable and four weaker directions, couple shared directions, and room-by-room placement.",
      path: "/en/feng-shui/best-directions",
      vi: DUONG,
    });
  }
  return kemHreflang(apDungSeo(META, await layNoiDungTrang(DUONG)), DUONG);
}

export default async function Page() {
  const { ngonNgu, ma } = await ngonNguMayChu();
  const en = ngonNgu === "en";
  const ten = tenTheo(null, en);
  const tq = (s: string) => ten("quai", s);
  const th = (s: string) => ten("huong", s);
  const dg = (d: string) => duongTheo(ngonNgu, d);
  const [{ cung, tuoi }, nd] = await Promise.all([dsCungPhi(), en ? Promise.resolve(null) : layNoiDungTrang(DUONG)]);
  const vd = tuoi.find((t) => t.nam === 1990);
  const duongCung = Object.fromEntries(cung.map((c) => [c.slug, dg(duongTuoi(c.slug))]));
  const ddHien = en
    ? [{ ten: "Home", duong: "/en" }, { ten: "Feng Shui", duong: "/en/feng-shui" }, { ten: "Best directions", duong: "/en/feng-shui/best-directions" }]
    : DD;
  const laDong = (nh: string) => nh.startsWith("Đông") || nh.toLowerCase().includes("east");
  return (
    <div className="mx-auto max-w-4xl" data-testid="huong-hop-tuoi">
      <JsonLd data={en ? goiLd(
        { "@type": "CollectionPage", name: "Best Feng Shui Directions by Birth Year", url: urlDayDu("/en/feng-shui/best-directions"), inLanguage: "en-US",
          mainEntity: { "@type": "ItemList", numberOfItems: cung.length,
            itemListElement: cung.map((c, i) => ({ "@type": "ListItem", position: i + 1, url: urlDayDu(dg(duongTuoi(c.slug))), name: c.tieu_de })) } },
        ldDuongDanEn([{ ten: "Feng Shui", duong: "/en/feng-shui" }, { ten: "Best directions", duong: "/en/feng-shui/best-directions" }]),
      ) : goiLd(
        { "@type": "CollectionPage", name: "Hướng hợp tuổi", url: urlDayDu(DUONG), inLanguage: "vi-VN",
          mainEntity: { "@type": "ItemList", numberOfItems: cung.length,
            itemListElement: cung.map((c, i) => ({ "@type": "ListItem", position: i + 1, url: urlDayDu(duongTuoi(c.slug)), name: c.tieu_de })) } },
        ldDuongDan(DD),
      )} />
      <DuongDan ds={ddHien} className="mb-4" />
      <p className="eyebrow">{en ? "Feng Shui · Eight Mansions" : "Phong thuỷ · Bát trạch"}</p>
      <h1 className="mt-2 text-3xl leading-tight sm:text-5xl">{en ? "Best feng shui directions by birth year" : (nd?.dau.h1 ?? "Tuổi nào hợp hướng nào?")}</h1>
      {en ? (
        <p className="mt-3 max-w-2xl text-fg-muted">
          Eight Mansions (Ba Zhai) feng shui assigns one of 8 Kua numbers (life trigrams) from your birth year and sex — each with 4 favorable directions and 4 weaker ones. Find your birth year below or open your Kua profile.
        </p>
      ) : (
        <LoiDanCms nd={nd!} className="mt-3 max-w-2xl text-fg-muted">
          Hướng hợp tuổi theo Bát trạch đi theo cung phi (mệnh quái) — tính từ năm sinh và giới tính, chia 8 cung, mỗi cung
          có 4 hướng tốt và 4 hướng nên tránh. Tìm năm sinh trong bảng rồi mở trang cung của mình.
        </LoiDanCms>
      )}
      {vd && (
        <section aria-label={en ? "Quick answer" : "Trả lời nhanh"} className="mt-6 rounded-2xl border border-gold/30 bg-gold/5 p-5">
          <p className="eyebrow">{en ? "Quick answer" : "Trả lời nhanh"}</p>
          <p className="mt-2 text-lg leading-relaxed text-fg">
            {en ? (
              <>Your Eight Mansions directions come from your Kua number, which differs for men and women born in the same year. For example, in 1990 ({vd.can_chi}): men are Kua {tq(vd.nam_gioi.quai)} (best direction: {th(vd.nam_gioi.tot[0] ?? "")}); women are Kua {tq(vd.nu_gioi.quai)} (best direction: {th(vd.nu_gioi.tot[0] ?? "")}). Born before the Start of Spring ({dinhNgay(vd.lap_xuan, ma, "ngay_thang")})? Count under the prior year.</>
            ) : (
              <>Hướng hợp tuổi theo Bát trạch do cung phi quyết định, và cung phi của nam, nữ cùng năm thường khác nhau. Ví dụ sinh
              năm 1990 ({vd.can_chi}): nam cung {vd.nam_gioi.quai}, hướng tốt nhất {vd.nam_gioi.tot[0]}; nữ cung {vd.nu_gioi.quai},
              hướng tốt nhất {vd.nu_gioi.tot[0]}. Sinh trước Lập xuân ({dm(vd.lap_xuan)}) thì tính theo năm trước.</>
            )}
          </p>
        </section>
      )}
      {/* UI-HHT: tra một chạm — la bàn của chính người đọc ngay đầu trang (dữ liệu bảng engine đã trả). */}
      {tuoi.length > 0 && <TraHuongTuoi tuoi={tuoi} duongCung={duongCung} />}
      {nd && <KhoiCms ds={nd.khoi.tren} duong={DUONG} viTri="tren" className="mt-8" />}
      {cung.length === 0 ? <p className="mt-8 text-fg-muted">{en ? "The directory is loading — please check back shortly." : "Danh sách đang tải, vui lòng quay lại sau ít phút."}</p> : (
        <>
          <section className="mt-8" aria-labelledby="tam-cung">
            <h2 id="tam-cung" className="text-2xl">{en ? "The 8 Kua profiles" : "8 cung phi"}</h2>
            <p className="mt-2 text-sm text-fg-muted">
              {en
                ? "The four Kua profiles in the same group share four favorable directions (ranked differently): East group favors North, South, East, Southeast; West group favors West, Northwest, Southwest, Northeast."
                : "Bốn cung cùng nhóm chung bốn hướng tốt, chỉ khác thứ hạng: Đông tứ mệnh hợp Bắc, Nam, Đông, Đông Nam; Tây tứ mệnh hợp Tây, Tây Bắc, Tây Nam, Đông Bắc."}
            </p>
            <div className="mt-3 grid gap-4 sm:grid-cols-2">
              {([
                { key: "east", ten: en ? "East Group" : "Đông tứ mệnh", loc: (nh: string) => laDong(nh), border: "border-jade/40" },
                { key: "west", ten: en ? "West Group" : "Tây tứ mệnh", loc: (nh: string) => !laDong(nh), border: "border-gold/40" },
              ]).map((nh) => (
                <div key={nh.key} className={`rounded-2xl border p-4 ${nh.border}`}>
                  <h3 className="text-lg">{nh.ten}</h3>
                  <ul className="mt-2 grid grid-cols-2 gap-2">
                    {cung.filter((c) => nh.loc(c.nhom)).map((c) => (
                      <li key={c.slug}>
                        <Link href={dg(duongTuoi(c.slug))} className="block min-h-11 rounded-xl border border-line/70 px-3 py-2 text-sm hover:border-gold/50">
                          <span className="text-fg">{en ? `Kua ${tq(c.quai)}` : `Cung ${c.quai}`}</span>
                          <span className="block text-xs text-fg-faint">
                            {en ? `No. ${c.so}${c.phuong ? ` · ${th(c.phuong)}` : ""}` : `số ${c.so}${c.phuong ? ` · phương ${c.phuong}` : ""}`}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          <section className="mt-10" aria-labelledby="bang-tuoi">
            <h2 id="bang-tuoi" className="text-2xl">{en ? "Kua lookup table by birth year (1960–2005)" : "Bảng cung phi theo năm sinh (1960–2005)"}</h2>
            <p className="mt-2 text-sm text-fg-muted">
              {en
                ? "Years change at the Start of Spring: if born before that date, check the previous year. Last column: shared favorable directions for partners born in the same year."
                : "Năm tính từ Lập xuân: sinh trước ngày ở cột Lập xuân thì xem dòng năm trước. Cột cuối: hướng tốt chung khi vợ chồng sinh cùng năm."}
            </p>
            <div className="mt-4 max-h-[70vh] overflow-auto rounded-xl border border-line/50">
              <table className="w-full min-w-[34rem] text-left text-sm">
                <thead className="sticky top-0 z-10 bg-surface text-fg-faint">
                  <tr>
                    <th className="sticky left-0 bg-surface py-2 pl-3 pr-3 font-normal">{en ? "Birth year" : "Năm sinh"}</th>
                    <th className="py-2 pr-3 font-normal">{en ? "Start of Spring" : "Lập xuân"}</th>
                    <th className="py-2 pr-3 font-normal">{en ? "Male" : "Nam"}</th>
                    <th className="py-2 pr-3 font-normal">{en ? "Female" : "Nữ"}</th>
                    <th className="py-2 font-normal">{en ? "Same-year couple: shared directions" : "Vợ chồng cùng năm: hướng tốt chung"}</th>
                  </tr>
                </thead>
                <tbody>
                  {tuoi.map((t) => (
                    <tr key={t.nam} id={t.slug} className="scroll-mt-24 border-t border-line/50 target:bg-gold/10">
                      <td className="sticky left-0 bg-surface py-2 pl-3 pr-3 text-fg [tr:target_&]:border-l-2 [tr:target_&]:border-gold [tr:target_&]:bg-gold/10"><b>{t.nam}</b> <span className="block text-xs text-fg-muted sm:inline sm:text-sm">{t.can_chi}</span></td>
                      <td className="py-2 pr-3 text-fg-muted">{en ? dinhNgay(t.lap_xuan, ma, "ngay_thang_ngan") : dm(t.lap_xuan)}</td>
                      <td className="py-2 pr-3"><Link href={`${dg(duongTuoi(t.nam_gioi.slug))}#nam-${t.nam}`} className="text-gold underline decoration-gold/40 underline-offset-2">{tq(t.nam_gioi.quai)}</Link>
                        <span className="block text-xs text-fg-muted">{en ? "best " : "tốt nhất "}{th(t.nam_gioi.tot[0] ?? "")}, {th(t.nam_gioi.tot[1] ?? "")}</span></td>
                      <td className="py-2 pr-3"><Link href={`${dg(duongTuoi(t.nu_gioi.slug))}#nu-${t.nam}`} className="text-gold underline decoration-gold/40 underline-offset-2">{tq(t.nu_gioi.quai)}</Link>
                        <span className="block text-xs text-fg-muted">{en ? "best " : "tốt nhất "}{th(t.nu_gioi.tot[0] ?? "")}, {th(t.nu_gioi.tot[1] ?? "")}</span></td>
                      <td className="py-2 pr-3 text-fg-muted">
                        {t.huong_chung.length ? t.huong_chung.map(th).join(", ") : (
                          en
                            ? <>Different groups — <a href="#hai-nguoi" className="underline decoration-line underline-offset-2 hover:text-fg">see how to balance</a></>
                            : <>Khác nhóm — <a href="#hai-nguoi" className="underline decoration-line underline-offset-2 hover:text-fg">xem cách chia</a></>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
      {cung.length > 0 && <HaiNguoiHuong duongCung={duongCung} />}
      <aside className="glass mt-10 flex flex-col items-start gap-4 rounded-2xl p-6 sm:flex-row sm:items-center" data-nosnippet="">
        <Compass className="size-6 shrink-0 text-gold" aria-hidden />
        <p className="flex-1 text-fg-muted">
          {en
            ? <>Calculate from your <b className="text-fg">exact birth date</b> (automatic Start of Spring check), measure your home with your phone compass, and check every room.</>
            : <>Tính theo <b className="text-fg">ngày sinh chính xác</b> (tự xét Lập xuân), đo hướng nhà bằng la bàn điện thoại, xem bố cục cả nhà.</>}
        </p>
        <Button asChild><Link href={dg("/phong-thuy")}>{en ? "Open Feng Shui tool" : "Mở công cụ Phong thuỷ"} <ArrowRight aria-hidden /></Link></Button>
      </aside>
      {nd && <KhoiCms ds={nd.khoi.duoi} duong={DUONG} viTri="duoi" className="mt-12" />}
      {nd && <KhoiCms ds={nd.khoi.cuoi} duong={DUONG} viTri="cuoi" className="mt-12" />}
    </div>
  );
}

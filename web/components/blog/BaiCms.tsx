// Bài blog từ CMS. Bố cục theo trang kiến thức: H1 → sapo → Trả lời nhanh → mục lục → thân bài →
// hỏi đáp (FAQPage) → nguồn → chữ ký biên soạn (thu gọn) → mời dùng công cụ → đọc tiếp. Thân bài là HTML CMS đã lọc lại ở web (lib/cms-html.ts).
// Chữ ký theo EEAT-1 / BM-1 / DX-1 (components/blog/KhungKyBai.tsx, đặt ở CUỐI bài): chưa có chuyên gia đọc → "Ban biên tập …
// · Chủ biên duyệt xuất bản" (author = Organization); chỉ khi CMS ghi "tác giả"/"thẩm định" (có xác nhận, có ngày) mới đứng tên người.
import { NutChiaSeTrang } from "@/components/chia-se/NutChiaSeTrang";
import { duongBlog } from "@/lib/blog-gop";
import Link from "@/components/khung/Lien";
import { CalendarDays, Clock, Eye } from "lucide-react";
import { JsonLd } from "@/components/seo/JsonLd";
import { duongChuyenMuc } from "@/components/blog/LuoiBai";
import { CtaBen } from "@/components/blog/CtaBen";
import { CtaBlogChanBai } from "@/components/blog/CtaBlogKhung";
import { KhungBaiDoc, MucLucGon, THAN_BAI_ID } from "@/components/blog/KhungBaiDoc";
import { KhungKyBai, nguoiKy } from "@/components/blog/KhungKyBai";
import { MANG_THUC_THE, trangTruCuaBai } from "@/lib/trang-tru-bai";
import { duongMangBlog, lienKetKienThuc, mangCuaBai, THONG_TIN_MANG } from "@/lib/blog-mang";
import { altAnhBia } from "@/lib/alt-anh-blog";
import { MocDocXong } from "@/components/khung/MocDocXong";
import { TheLap } from "@/components/khung/TheLap";
import { DoKhoiCuoi } from "@/components/khung/DoKhoiCuoi";
import { theLapBlog, type TuyChonLap } from "@/lib/the-lap";
import { CHUYEN_GIA, ldNguoi, ngayVN } from "@/lib/chuyen-gia";
import { anhCms, srcSetCms, SIZES_ANH_BAI, cacChuyenMuc, KIEU_LD, NHAN_LOAI, phutDoc, type BaiCms as Bai, type BaiCmsTomTat, type NguoiCms, type TinhNangCms } from "@/lib/cms";
import { locHtmlCms } from "@/lib/cms-html";
import { suaHoiDap } from "@/lib/faq-sua";
import { OTraBlogTre } from "@/components/blog/OTraBlogTre";
import { DaiMua } from "@/components/blog/KeMua";
import { chenMocOTra, loaiOTra } from "@/lib/o-tra-blog";
import { baiThuocMua, ngayVN as homNayVN, type KeMua } from "@/lib/ke-mua";
import { goiLd, ldDuongDan, ldHoiDap, ldThucThe, siteUrl, urlDayDu } from "@/lib/seo";
import nf from "@/app/blog/notfair-article.module.css";
import st from "@/app/blog/cms-bai.module.css";

const ngayIso = (s?: string | null) => (s ? s.slice(0, 10) : null);

function ldNguoiCms(n: NguoiCms) {
  const cg = n.slug ? CHUYEN_GIA[n.slug] : undefined;
  // EEAT: chuyên gia nội bộ → Person đầy đủ (jobTitle, knowsAbout, sameAs hồ sơ công khai) ngay trong bài, không chỉ @id.
  if (cg) return ldNguoi(cg);
  return {
    "@type": "Person", name: n.ten, ...(n.chuc_danh ? { jobTitle: n.chuc_danh } : {}),
    ...(n.trang_ho_so ? { url: urlDayDu(n.trang_ho_so) } : {}),
    ...(n.lien_ket?.length ? { sameAs: n.lien_ket.map((l) => l.url) } : {}),
  };
}

export function BaiCms({ bai, tn, lienQuan, nhap, lapCms, namXem, keMua }: {
  bai: Bai; tn: TinhNangCms; lienQuan: BaiCmsTomTat[]; nhap: boolean;
  /** BLOG-14: năm của ô "năm theo tuổi" (năm menu) + kệ mùa đang mở (null = ngoài mùa). */ namXem?: number; keMua?: KeMua | null;
  /** CTA-2: cấu hình "Lối đi tiếp" CMS + tỉ lệ bấm cho thẻ bù ở "Đọc tiếp" */ lapCms?: Pick<TuyChonLap, "cauHinh" | "tiLe">;
}) {
  const duong = duongBlog(bai.slug);       // cùng dạng với canonical (audit P2)
  const { html: htmlGoc, mucLuc } = locHtmlCms(bai.noi_dung_html);
  const anh = anhCms(bai.anh_bia, "vua");
  const anhOg = anhCms(bai.meta?.image ?? bai.anh_bia, "og");
  const ky = nguoiKy(bai);
  // BLOG-EN 4.3: câu máy ghép lỗi "… là gì?" sửa / bỏ lúc hiển thị — thân trang và schema FAQPage dùng cùng danh sách.
  const hd = suaHoiDap((bai.hoi_dap ?? []).filter((h) => h.cau_hoi && h.tra_loi));
  const nguon = (bai.nguon ?? []).filter((n) => n.ten);
  // CTA chân bài + thẻ bên lề đổi theo mảng: ban biên tập chọn `mang` thì theo đó; "chung" → đoán theo tiêu đề/thẻ.
  const mang = mangCuaBai({ mang: bai.mang, tieuDe: bai.tieu_de, slug: bai.slug, the: bai.the, moTa: bai.mo_ta_ngan });
  // BLOG-14: ô tra giữa bài (theo mảng / ô CMS) — mốc rỗng chèn ở máy chủ, ô vẽ sau khi hydrate.
  const loaiO = namXem ? loaiOTra(bai.o_tra, mang) : null;
  // Audit BLOG-EN 3.1 (SEO-1): bài trùng từ khoá với trang kiến thức / trang trụ → trỏ về trang sở hữu từ khoá ngay đầu bài.
  const tru = trangTruCuaBai({ tieuDe: bai.tieu_de, slug: bai.slug, mang });
  const thucThe = MANG_THUC_THE[mang] ? ldThucThe(MANG_THUC_THE[mang]) : undefined;
  const coMoc = loaiO ? chenMocOTra(htmlGoc) : null;
  const html = coMoc ?? htmlGoc;
  const muaBai = keMua && keMua.daiTrongBai && baiThuocMua({ slug: bai.slug, tieuDe: bai.tieu_de, moTa: bai.mo_ta_ngan, the: bai.the }, keMua) ? keMua : null;
  const xb = ngayIso(bai.publishedAt), suaLuc = bai.noi_dung_sua_luc ?? bai.updatedAt, sua = ngayIso(suaLuc);
  const coChuyenGiaNoiBo = ky && ky.n.slug && CHUYEN_GIA[ky.n.slug];
  const cm = cacChuyenMuc(bai)[0];
  const loai = bai.loai_bai ?? "bai_viet";
  // Cấp giữa của đường dẫn: chuyên mục CMS nếu bài có, không thì trang chuyên đề của môn (đủ 12 môn, luôn là trang thật).
  const cap = cm ? { ten: cm.ten, duong: duongChuyenMuc(cm.slug) } : { ten: THONG_TIN_MANG[mang].ten, duong: duongMangBlog(mang) };
  // Tin tức ghi kèm giờ đăng (giờ Việt Nam) — người đọc và Google News cần biết tin mới tới đâu.
  const gioVN = (iso: string) => new Date(iso).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Ho_Chi_Minh" });

  return (
    <KhungBaiDoc mucLuc={tn.muc_luc ? mucLuc : []} tieuDe={bai.tieu_de} nguon="cms" phut={phutDoc(bai.noi_dung_html)} ben={tn.keu_goi_cong_cu ? <CtaBen mang={mang} /> : undefined}>
    <article data-mang-bai={mang}>
      {!nhap && <JsonLd data={goiLd(
        {
          "@type": KIEU_LD[bai.loai_bai ?? "bai_viet"] ?? "BlogPosting",
          "@id": `${urlDayDu(duong)}#bai`,
          headline: bai.tieu_de,
          ...(bai.meta?.description || bai.mo_ta_ngan ? { description: bai.meta?.description || bai.mo_ta_ngan } : {}),
          ...(anhOg ? { image: anhOg.src } : {}),
          inLanguage: "vi-VN",
          ...(bai.publishedAt ? { datePublished: bai.publishedAt } : {}),
          dateModified: suaLuc,
          mainEntityOfPage: urlDayDu(duong),
          author: ky ? ldNguoiCms(ky.n) : { "@id": `${siteUrl()}/#to-chuc` },
          ...(ky?.vai === "tham_dinh" ? { reviewedBy: ldNguoiCms(ky.n) } : {}),
          publisher: { "@id": `${siteUrl()}/#to-chuc` },
          isPartOf: { "@id": `${siteUrl()}/#website` },
          articleSection: THONG_TIN_MANG[mang].ten,
          ...(thucThe ? { about: thucThe } : {}),
          ...(bai.tu_khoa_chinh || bai.the?.length
            ? { keywords: [bai.tu_khoa_chinh, ...(bai.tu_khoa_phu ?? []), ...(bai.the ?? [])].filter(Boolean).join(", ") } : {}),
          ...(nguon.length ? { citation: nguon.map((n) => (n.url ? { "@type": "CreativeWork", name: n.ten, url: n.url } : n.ten)) } : {}),
          wordCount: html.replace(/<[^>]+>/g, " ").trim().split(/\s+/).length,
        },
        ...(coChuyenGiaNoiBo ? [ldNguoi(CHUYEN_GIA[ky!.n.slug!]!)] : []),
        ...(hd.length ? [ldHoiDap(hd.map((h) => ({ hoi: h.cau_hoi, dap: h.tra_loi })))] : []),
        ldDuongDan([{ ten: "Trang chủ", duong: "/" }, { ten: "Blog", duong: "/blog" },
          cap, { ten: bai.tieu_de, duong }]),
      )} />}

      {nhap && (
        <div role="status" data-testid="dang-xem-nhap"
          className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gold/50 bg-gold/10 p-4 text-sm">
          <span className="inline-flex items-center gap-2"><Eye className="size-4" aria-hidden /> Đang xem <b>bản nháp</b> — người đọc chưa thấy bản này.</span>
          <a href={`/api/cms/thoat-xem-truoc?slug=${bai.slug}`} className="text-gold underline">Thoát xem trước</a>
        </div>
      )}

      <nav aria-label="Đường dẫn" className="text-xs text-fg-faint">
        <ol className="flex flex-wrap gap-1.5">
          <li><Link href="/blog" className="hover:text-fg">Blog</Link> ›</li>
          <li><Link href={cap.duong} className="hover:text-fg">{cap.ten}</Link></li>
        </ol>
      </nav>
      {loai !== "bai_viet" && (
        <p className="mt-4"><span className="rounded-full bg-gold/15 px-2.5 py-0.5 text-xs font-medium text-gold" data-loai-bai={loai}>{NHAN_LOAI[loai]}</span></p>
      )}

      <h1 className="mt-4 text-3xl leading-tight sm:text-5xl">{bai.tieu_de}</h1>
      {bai.mo_ta_ngan && <p className="mt-4 text-lg text-fg-muted">{bai.mo_ta_ngan}</p>}

      <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-fg-faint">
        {xb && <span className="inline-flex items-center gap-1"><CalendarDays className="size-3.5" aria-hidden />
          Đăng <time dateTime={bai.publishedAt!}>{loai === "tin_tuc" ? `${gioVN(bai.publishedAt!)} · ` : ""}{ngayVN(xb)}</time></span>}
        {sua && sua !== xb && <span>· Cập nhật <time dateTime={suaLuc}>{ngayVN(sua)}</time></span>}
        <span className="inline-flex items-center gap-1"><Clock className="size-3.5" aria-hidden />{phutDoc(bai.noi_dung_html)} phút đọc</span>
      </div>
      <NutChiaSeTrang tieuDe={bai.tieu_de} traLoi={bai.mo_ta_ngan} className="mt-4" />

      {bai.tra_loi_nhanh && (
        <section aria-label="Trả lời nhanh" className="mt-6 rounded-2xl border border-gold/30 bg-gold/5 p-5" data-testid="tra-loi-nhanh">
          <p className="eyebrow">Trả lời nhanh</p>
          <p className="mt-2 leading-relaxed text-fg">{bai.tra_loi_nhanh}</p>
        </section>
      )}

      {tru && (
        <p className="mt-4 rounded-2xl border border-line/70 bg-surface/40 p-4 text-sm leading-relaxed text-fg-muted" data-testid="trang-tru">
          {tru.loi}{" "}
          <Link href={tru.duong} className="font-medium text-gold underline underline-offset-2 hover:text-fg">{tru.chu} →</Link>
        </p>
      )}

      {anh && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={anh.src} alt={altAnhBia({ alt: anh.alt, tieuDe: bai.tieu_de, mon: THONG_TIN_MANG[mang].ten })} width={anh.w} height={anh.h} srcSet={srcSetCms(bai.anh_bia)} sizes={SIZES_ANH_BAI} fetchPriority="high"
          className="anh-sang mt-6 aspect-video w-full rounded-2xl object-cover" />
      )}


      {tn.muc_luc && <MucLucGon mucLuc={mucLuc} tieuDe={bai.tieu_de} phut={phutDoc(bai.noi_dung_html)} />}

      <div id={THAN_BAI_ID} className={`mt-8 ${nf.articleContent} ${st.noiDung}`} dangerouslySetInnerHTML={{ __html: html }} />
      {coMoc && loaiO && namXem && <OTraBlogTre loai={loaiO} namXem={namXem} />}
      {!nhap && <MocDocXong moDun="blog" them={{ mang }} />}

      {hd.length > 0 && (
        <section aria-labelledby="hoi-dap" className="mt-12">
          <h2 id="hoi-dap" className="text-2xl">Câu hỏi thường gặp</h2>
          <div className="mt-4 space-y-3">
            {hd.map((h) => (
              <details key={h.cau_hoi} className="group rounded-2xl border border-line/70 p-4 open:border-gold/40">
                <summary className="cursor-pointer list-none font-medium text-fg marker:hidden">{h.cau_hoi}</summary>
                <p className="mt-2 whitespace-pre-line text-fg-muted">{h.tra_loi}</p>
              </details>
            ))}
          </div>
        </section>
      )}

      {nguon.length > 0 && (
        <section aria-labelledby="nguon" className="mt-10 text-sm text-fg-muted">
          <h2 id="nguon" className="text-lg text-fg">Nguồn tham khảo</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            {nguon.map((n) => (
              <li key={n.ten}>{n.url ? <a href={n.url} rel="noopener noreferrer" target="_blank" className="underline underline-offset-2">{n.ten}</a> : n.ten}</li>
            ))}
          </ul>
        </section>
      )}

      {/* BLOG-8: chữ ký biên soạn ở CUỐI bài, thu gọn 2–3 dòng, bấm xổ ra (chủ dự án 2026-10-26). */}
      <KhungKyBai ky={ky} ngayThamDinh={bai.ngay_tham_dinh} coNguon={nguon.length > 0} />

      {muaBai && <DaiMua k={muaBai} homNay={homNayVN()} />}

      {tn.keu_goi_cong_cu && <CtaBlogChanBai mang={mang} className="mt-12" />}

      {tn.bai_lien_quan && (
        <section aria-labelledby="bai-cung-chu-de" className="mt-12">
          <h2 id="bai-cung-chu-de" className="text-2xl">{lienQuan.length ? "Bài viết cùng chủ đề" : `Xem thêm về ${THONG_TIN_MANG[mang].ten}`}</h2>
        <DoKhoiCuoi khoi="doc_tiep" />
          <ul className="mt-4 grid gap-3 sm:grid-cols-3">
            {lienQuan.map((b) => (
              <li key={b.slug}>
                <Link href={`/blog/${b.slug}`} className="glass block h-full rounded-2xl p-4 text-sm hover:border-gold/50">
                  <span className="font-medium text-fg">{b.tieu_de}</span>
                  {b.mo_ta_ngan && <span className="mt-1 line-clamp-2 block text-fg-faint">{b.mo_ta_ngan}</span>}
                </Link>
              </li>
            ))}
            {theLapBlog(lienQuan.length, mang, lienKetKienThuc(mang).map((x) => x.duong), lapCms).map((t) => <TheLap key={t.duong} t={t} kieu="chu-nho" />)}
          </ul>
        </section>
      )}

      <footer className="mt-10 border-t border-line/60 pt-5 text-xs leading-relaxed text-fg-faint">
        <p>Nội dung mang tính tham khảo văn hoá, giúp tự soi — không phải lời phán định mệnh, không thay lời khuyên y tế, pháp lý, tài chính.</p>
        <Link href="/blog" className="mt-2 inline-block text-gold hover:underline">← Tất cả bài viết</Link>
      </footer>
    </article>
    </KhungBaiDoc>
  );
}

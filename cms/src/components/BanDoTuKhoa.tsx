// CMS-11 — trang /admin/ban-do-tu-khoa: mỗi từ khoá chính đang thuộc trang nào, bài nào tranh nhau, nên đổi thành gì. Chỉ ban biên tập.
import { DefaultTemplate } from "@payloadcms/next/templates";
import type { AdminViewServerProps } from "payload";
import { laChuBien, laNguoiViet } from "../access";
import { banDoTuKhoa, goiYTuKhoa } from "../lib/ban-lam-viec.ts";
import { napBai } from "../lib/ban-lam-viec-may-chu";
import { webUrl } from "../lib/web";
import { BangTuKhoa } from "./BangTuKhoa";

export async function BanDoTuKhoa({ initPageResult, params, searchParams }: AdminViewServerProps) {
  const { req, permissions, visibleEntities, locale } = initPageResult;
  const duoc = laNguoiViet(req);
  const bai = duoc ? await napBai(req.payload) : [];
  const trong = bai.filter((b) => b.dang_chay && !b.noindex && !(b.tu_khoa_chinh ?? "").trim())
    .map((b) => ({ id: b.id, tieu_de: b.tieu_de, nhap_cho: b.nhap_cho, goi_y: goiYTuKhoa(b.tieu_de) }));
  return (
    <DefaultTemplate i18n={req.i18n} locale={locale} params={params} payload={req.payload} permissions={permissions} searchParams={searchParams}
      user={req.user || undefined} visibleEntities={visibleEntities} req={req}>
      <div className="gutter--left gutter--right hbt-tk">
        <h1>Bản đồ từ khoá</h1>
        {!duoc ? <p>Trang này dành cho ban biên tập.</p> : <>
          <p>Mỗi từ khoá chính chỉ nên thuộc một trang. Tên môn trần (“tử vi”, “bát tự”…) thuộc trang công cụ, bài viết nên lấy cụm dài hơn.</p>
          <BangTuKhoa ds={banDoTuKhoa(bai)} trong={trong} web={webUrl()} suaDuoc={laChuBien(req)} />
        </>}
      </div>
    </DefaultTemplate>
  );
}

import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

// BLOG-13 — gắn lại "Mảng" cho các bài đang lạc chỗ trên /blog (rà 29/11/2026): bài Tam tai, Kim lâu, Hoang ốc, xông đất,
// sao hạn đang "chung" (hiện ở "Hiểu bản thân") → Lịch & tuổi; bài xem tướng → Nhân tướng; bài Astrology (chiêm tinh
// phương Tây) đang xếp Tử vi → Chiêm tinh; hai bài hợp đôi / hợp sếp đang xếp Thần số → Hợp đôi.
// Chỉ đổi khi giá trị còn ĐÚNG như cũ (biên tập đã sửa tay thì không đụng). Sửa bản chính + phiên bản mới nhất,
// không tạo phiên bản mới, không chạy hook (không đổi chữ, ảnh, ngày sửa). down trả giá trị cũ cùng điều kiện.

const DOI: [slug: string, cu: string, moi: string][] = [
  ['tam-tai-la-gi-cach-tinh', 'chung', 'xem_ngay'],
  ['sao-la-hau-ke-do-nam-2027-nen-lam-gi', 'chung', 'xem_ngay'],
  ['muon-tuoi-lam-nha-nhu-the-nao', 'chung', 'xem_ngay'],
  ['kim-lau-la-gi-cach-tinh-tuoi-kim-lau', 'chung', 'xem_ngay'],
  ['khong-co-nguoi-hop-tuoi-xong-dat-thi-lam-sao', 'chung', 'xem_ngay'],
  ['hoang-oc-la-gi-cach-dem-tuoi-lam-nha', 'chung', 'xem_ngay'],
  ['cach-chon-nguoi-xong-dat-dau-nam', 'chung', 'xem_ngay'],
  ['xem-tuong-cach-hieu-net-mat-theo-truyen-thong-va-gioi-han-can-biet', 'chung', 'nhan_tuong'],
  ['astrology-la-gi-cach-doc-ban-do-sao-va-hieu-gioi-han-cua-chiem-tinh', 'tu_vi', 'chiem_tinh'],
  ['xem-boi-dong-nghiep-xem-boi-sep-xem-hop-sep-dung-the-nao-cho-huu-ich', 'than_so', 'hop_doi'],
  ['xem-hop-doi-xem-tinh-yeu-boi-tinh-yeu-boi-nguoi-do-doc-sao-cho-tinh-tao', 'than_so', 'hop_doi'],
]

async function chay(db: MigrateUpArgs['db'], tu: 1 | 2, sang: 1 | 2): Promise<void> {
  for (const d of DOI) {
    const slug = d[0], a = d[tu], b = d[sang]
    await db.execute(sql`UPDATE "cms"."bai_viet" SET "mang" = ${b} WHERE "slug" = ${slug} AND "mang"::text = ${a}`)
    await db.execute(sql`UPDATE "cms"."_bai_viet_v" v SET "version_mang" = ${b}
      FROM "cms"."bai_viet" p WHERE v."parent_id" = p."id" AND p."slug" = ${slug} AND v."latest" = true AND v."version_mang"::text = ${a}`)
  }
}

export async function up({ db, payload }: MigrateUpArgs): Promise<void> {
  await chay(db, 1, 2)
  payload.logger.info(`[blog-13] gắn lại mảng cho tối đa ${DOI.length} bài`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await chay(db, 2, 1)
}

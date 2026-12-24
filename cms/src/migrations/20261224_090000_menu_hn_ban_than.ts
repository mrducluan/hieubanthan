import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

// MENU-HN (chủ dự án giao 2026-12-24) — /ban-than đã gộp vào /hom-nay (HN-GOP): mục cha "Bản thân" trỏ THẲNG /hom-nay,
// thêm hai menu con mở đúng nhịp của trang ("Tuần & tháng này", "Về tôi") ngay sau "Hôm nay của bạn".
// Chỉ đổi DỮ LIỆU menu đã lưu ở CMS (menu trống → web dùng mặc định trong code, đã đổi cùng lượt). Từ migration
// en_localization, chữ (nhan, mo_ta) nằm ở bảng *_locales — chỉ ghi bản 'vi'; chữ bản Anh của menu ở web/lib/khung-en.ts.
// Không thêm khi đã có cùng đường dẫn hoặc mục cha đã đủ 12 menu con; mô tả "Hôm nay của bạn" chỉ đổi khi còn TRÙNG ĐÚNG
// mặc định cũ. Down chỉ gỡ dòng trùng đúng mặc định (đường dẫn + nhãn) và trả đường dẫn mục cha.
const CU = '/ban-than'
const MOI = '/hom-nay'
const MO_TA_CU = 'Ngày cá nhân, âm lịch và một câu tự soi mỗi ngày'
const MO_TA_MOI = 'Thẻ ngày, ba lá, việc nên làm và nên cân nhắc'
const THEM = [
  { duong_dan: '/hom-nay#tuan-thang', nhan: 'Tuần & tháng này', mo_ta: 'Bảy ngày tới, tháng và năm cá nhân của bạn' },
  { duong_dan: '/hom-nay#ve-toi', nhan: 'Về tôi', mo_ta: 'Bốn con số, các cách nhìn về bạn, huy hiệu, bài đã lưu' },
]

type Db = MigrateUpArgs['db']
const cacCha = async (db: Db, duong: string) => (await db.execute(sql`SELECT "id" FROM "cms"."menu_dau_trang_muc"
  WHERE "duong_dan" = ${duong} AND COALESCE("loai"::text, 'duong_dan') = 'duong_dan'`)).rows as { id: string }[]

export async function up({ db, payload }: MigrateUpArgs): Promise<void> {
  // 1) Mục cha /ban-than → /hom-nay (bỏ qua khi đã có một mục cha khác trỏ /hom-nay — không tạo hai mục cùng đường dẫn).
  const daCo = (await cacCha(db, MOI)).length > 0
  const doi = daCo ? { rows: [] } : await db.execute(sql`UPDATE "cms"."menu_dau_trang_muc" SET "duong_dan" = ${MOI}
    WHERE "duong_dan" = ${CU} AND COALESCE("loai"::text, 'duong_dan') = 'duong_dan' RETURNING "id"`)
  let them = 0
  for (const { id: cha } of doi.rows as { id: string }[]) {
    // 2) Hai menu con mới đứng ngay sau "/hom-nay" (không có thì đứng đầu).
    const con = (await db.execute(sql`SELECT "duong_dan", "_order" FROM "cms"."menu_dau_trang_muc_con"
      WHERE "_parent_id" = ${cha} ORDER BY "_order"`)).rows as { duong_dan: string | null; _order: number }[]
    const moc = con.find((c) => c.duong_dan === MOI)
    let sau = moc ? Number(moc._order) : (con.length ? Number(con[0]!._order) - 1 : 0)
    let so = con.length
    for (const m of THEM) {
      if (so >= 12 || con.some((c) => c.duong_dan === m.duong_dan)) continue
      await db.execute(sql`UPDATE "cms"."menu_dau_trang_muc_con" SET "_order" = "_order" + 1 WHERE "_parent_id" = ${cha} AND "_order" > ${sau}`)
      const r = await db.execute(sql`INSERT INTO "cms"."menu_dau_trang_muc_con" ("_order", "_parent_id", "id", "loai", "duong_dan")
        VALUES (${sau + 1}, ${cha}, md5(random()::text || clock_timestamp()::text), 'duong_dan', ${m.duong_dan}) RETURNING "id"`)
      await db.execute(sql`INSERT INTO "cms"."menu_dau_trang_muc_con_locales" ("nhan", "mo_ta", "_locale", "_parent_id")
        VALUES (${m.nhan}, ${m.mo_ta}, 'vi', ${(r.rows[0] as { id: string }).id})`)
      sau += 1; so += 1; them += 1
    }
    // 3) Mô tả "Hôm nay của bạn" nói đúng trang đang có — chỉ khi còn là mặc định cũ.
    await db.execute(sql`UPDATE "cms"."menu_dau_trang_muc_con_locales" l SET "mo_ta" = ${MO_TA_MOI}
      FROM "cms"."menu_dau_trang_muc_con" c WHERE c."id" = l."_parent_id" AND c."_parent_id" = ${cha}
        AND c."duong_dan" = ${MOI} AND l."_locale" = 'vi' AND l."mo_ta" = ${MO_TA_CU}`)
  }
  payload?.logger.info(`MENU-HN: ${doi.rows.length} mục cha /ban-than → /hom-nay, thêm ${them} menu con`)
}

export async function down({ db, payload }: MigrateDownArgs): Promise<void> {
  // Chỉ trả mục cha có ĐÚNG dấu của lượt up (còn một menu con mặc định của THEM) — mục /hom-nay biên tập tự đặt thì không đụng.
  let tra = 0
  for (const { id: cha } of await cacCha(db, MOI)) {
    let xoa = 0
    for (const m of THEM) {
      const r = await db.execute(sql`DELETE FROM "cms"."menu_dau_trang_muc_con" c USING "cms"."menu_dau_trang_muc_con_locales" l
        WHERE l."_parent_id" = c."id" AND l."_locale" = 'vi' AND c."_parent_id" = ${cha}
          AND c."duong_dan" = ${m.duong_dan} AND l."nhan" = ${m.nhan} RETURNING c."id"`)
      xoa += r.rows.length
    }
    if (!xoa) continue
    await db.execute(sql`UPDATE "cms"."menu_dau_trang_muc_con_locales" l SET "mo_ta" = ${MO_TA_CU}
      FROM "cms"."menu_dau_trang_muc_con" c WHERE c."id" = l."_parent_id" AND c."_parent_id" = ${cha}
        AND c."duong_dan" = ${MOI} AND l."_locale" = 'vi' AND l."mo_ta" = ${MO_TA_MOI}`)
    await db.execute(sql`UPDATE "cms"."menu_dau_trang_muc" SET "duong_dan" = ${CU} WHERE "id" = ${cha}`)
    tra += 1
  }
  payload?.logger.info(`MENU-HN: trả ${tra} mục cha về /ban-than`)
}

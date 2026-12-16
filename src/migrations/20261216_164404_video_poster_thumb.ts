import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "videos" ADD COLUMN "poster_thumb" varchar;`)
  // превью уже загруженных роликов: маленькая копия их обложки (дальше заполняет хук)
  await db.execute(sql`
   UPDATE "videos" v
   SET "poster_thumb" = '/api/media/file/' || COALESCE(m."sizes_thumb_filename", m."filename")
   FROM "media" m
   WHERE v."poster_id" = m."id";`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "videos" DROP COLUMN "poster_thumb";`)
}

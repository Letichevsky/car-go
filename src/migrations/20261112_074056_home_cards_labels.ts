import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "home" ADD COLUMN "about_photos_card_cover_id" integer;
  ALTER TABLE "home" ADD COLUMN "about_video_card_cover_id" integer;
  ALTER TABLE "home_locales" ADD COLUMN "about_photos_card_title" varchar;
  ALTER TABLE "home_locales" ADD COLUMN "about_photos_card_text" varchar;
  ALTER TABLE "home_locales" ADD COLUMN "about_video_card_title" varchar;
  ALTER TABLE "home_locales" ADD COLUMN "about_video_card_text" varchar;
  ALTER TABLE "_home_v" ADD COLUMN "version_about_photos_card_cover_id" integer;
  ALTER TABLE "_home_v" ADD COLUMN "version_about_video_card_cover_id" integer;
  ALTER TABLE "_home_v_locales" ADD COLUMN "version_about_photos_card_title" varchar;
  ALTER TABLE "_home_v_locales" ADD COLUMN "version_about_photos_card_text" varchar;
  ALTER TABLE "_home_v_locales" ADD COLUMN "version_about_video_card_title" varchar;
  ALTER TABLE "_home_v_locales" ADD COLUMN "version_about_video_card_text" varchar;
  ALTER TABLE "settings_locales" ADD COLUMN "labels_photos_title" varchar;
  ALTER TABLE "settings_locales" ADD COLUMN "labels_videos_title" varchar;
  ALTER TABLE "settings_locales" ADD COLUMN "labels_see_all" varchar;
  ALTER TABLE "settings_locales" ADD COLUMN "labels_all_photos" varchar;
  ALTER TABLE "settings_locales" ADD COLUMN "labels_all_videos" varchar;
  ALTER TABLE "settings_locales" ADD COLUMN "labels_all_works" varchar;
  ALTER TABLE "_settings_v_locales" ADD COLUMN "version_labels_photos_title" varchar;
  ALTER TABLE "_settings_v_locales" ADD COLUMN "version_labels_videos_title" varchar;
  ALTER TABLE "_settings_v_locales" ADD COLUMN "version_labels_see_all" varchar;
  ALTER TABLE "_settings_v_locales" ADD COLUMN "version_labels_all_photos" varchar;
  ALTER TABLE "_settings_v_locales" ADD COLUMN "version_labels_all_videos" varchar;
  ALTER TABLE "_settings_v_locales" ADD COLUMN "version_labels_all_works" varchar;
  ALTER TABLE "home" ADD CONSTRAINT "home_about_photos_card_cover_id_media_id_fk" FOREIGN KEY ("about_photos_card_cover_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "home" ADD CONSTRAINT "home_about_video_card_cover_id_media_id_fk" FOREIGN KEY ("about_video_card_cover_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_home_v" ADD CONSTRAINT "_home_v_version_about_photos_card_cover_id_media_id_fk" FOREIGN KEY ("version_about_photos_card_cover_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_home_v" ADD CONSTRAINT "_home_v_version_about_video_card_cover_id_media_id_fk" FOREIGN KEY ("version_about_video_card_cover_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "home_about_photos_card_about_photos_card_cover_idx" ON "home" USING btree ("about_photos_card_cover_id");
  CREATE INDEX "home_about_video_card_about_video_card_cover_idx" ON "home" USING btree ("about_video_card_cover_id");
  CREATE INDEX "_home_v_version_about_photos_card_version_about_photos_c_idx" ON "_home_v" USING btree ("version_about_photos_card_cover_id");
  CREATE INDEX "_home_v_version_about_video_card_version_about_video_car_idx" ON "_home_v" USING btree ("version_about_video_card_cover_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "home" DROP CONSTRAINT "home_about_photos_card_cover_id_media_id_fk";
  
  ALTER TABLE "home" DROP CONSTRAINT "home_about_video_card_cover_id_media_id_fk";
  
  ALTER TABLE "_home_v" DROP CONSTRAINT "_home_v_version_about_photos_card_cover_id_media_id_fk";
  
  ALTER TABLE "_home_v" DROP CONSTRAINT "_home_v_version_about_video_card_cover_id_media_id_fk";
  
  DROP INDEX "home_about_photos_card_about_photos_card_cover_idx";
  DROP INDEX "home_about_video_card_about_video_card_cover_idx";
  DROP INDEX "_home_v_version_about_photos_card_version_about_photos_c_idx";
  DROP INDEX "_home_v_version_about_video_card_version_about_video_car_idx";
  ALTER TABLE "home" DROP COLUMN "about_photos_card_cover_id";
  ALTER TABLE "home" DROP COLUMN "about_video_card_cover_id";
  ALTER TABLE "home_locales" DROP COLUMN "about_photos_card_title";
  ALTER TABLE "home_locales" DROP COLUMN "about_photos_card_text";
  ALTER TABLE "home_locales" DROP COLUMN "about_video_card_title";
  ALTER TABLE "home_locales" DROP COLUMN "about_video_card_text";
  ALTER TABLE "_home_v" DROP COLUMN "version_about_photos_card_cover_id";
  ALTER TABLE "_home_v" DROP COLUMN "version_about_video_card_cover_id";
  ALTER TABLE "_home_v_locales" DROP COLUMN "version_about_photos_card_title";
  ALTER TABLE "_home_v_locales" DROP COLUMN "version_about_photos_card_text";
  ALTER TABLE "_home_v_locales" DROP COLUMN "version_about_video_card_title";
  ALTER TABLE "_home_v_locales" DROP COLUMN "version_about_video_card_text";
  ALTER TABLE "settings_locales" DROP COLUMN "labels_photos_title";
  ALTER TABLE "settings_locales" DROP COLUMN "labels_videos_title";
  ALTER TABLE "settings_locales" DROP COLUMN "labels_see_all";
  ALTER TABLE "settings_locales" DROP COLUMN "labels_all_photos";
  ALTER TABLE "settings_locales" DROP COLUMN "labels_all_videos";
  ALTER TABLE "settings_locales" DROP COLUMN "labels_all_works";
  ALTER TABLE "_settings_v_locales" DROP COLUMN "version_labels_photos_title";
  ALTER TABLE "_settings_v_locales" DROP COLUMN "version_labels_videos_title";
  ALTER TABLE "_settings_v_locales" DROP COLUMN "version_labels_see_all";
  ALTER TABLE "_settings_v_locales" DROP COLUMN "version_labels_all_photos";
  ALTER TABLE "_settings_v_locales" DROP COLUMN "version_labels_all_videos";
  ALTER TABLE "_settings_v_locales" DROP COLUMN "version_labels_all_works";`)
}

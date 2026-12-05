import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "site_settings" ADD COLUMN "brand_app_icon_id" integer;
  ALTER TABLE "site_settings" ADD COLUMN "brand_app_icon_maskable_id" integer;
  ALTER TABLE "site_settings" ADD CONSTRAINT "site_settings_brand_app_icon_id_media_id_fk" FOREIGN KEY ("brand_app_icon_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "site_settings" ADD CONSTRAINT "site_settings_brand_app_icon_maskable_id_media_id_fk" FOREIGN KEY ("brand_app_icon_maskable_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "site_settings_brand_brand_app_icon_idx" ON "site_settings" USING btree ("brand_app_icon_id");
  CREATE INDEX "site_settings_brand_brand_app_icon_maskable_idx" ON "site_settings" USING btree ("brand_app_icon_maskable_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "site_settings" DROP CONSTRAINT "site_settings_brand_app_icon_id_media_id_fk";
  
  ALTER TABLE "site_settings" DROP CONSTRAINT "site_settings_brand_app_icon_maskable_id_media_id_fk";
  
  DROP INDEX "site_settings_brand_brand_app_icon_idx";
  DROP INDEX "site_settings_brand_brand_app_icon_maskable_idx";
  ALTER TABLE "site_settings" DROP COLUMN "brand_app_icon_id";
  ALTER TABLE "site_settings" DROP COLUMN "brand_app_icon_maskable_id";`)
}

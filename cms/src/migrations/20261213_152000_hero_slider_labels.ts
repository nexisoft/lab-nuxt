import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages_blocks_hero_slides" ADD COLUMN "label" varchar;
  ALTER TABLE "pages_blocks_hero_slides" ADD COLUMN "image_mobile_id" integer;
  ALTER TABLE "pages_blocks_hero" ADD COLUMN "show_heading" boolean;
  ALTER TABLE "_pages_v_blocks_hero_slides" ADD COLUMN "label" varchar;
  ALTER TABLE "_pages_v_blocks_hero_slides" ADD COLUMN "image_mobile_id" integer;
  ALTER TABLE "_pages_v_blocks_hero" ADD COLUMN "show_heading" boolean;
  ALTER TABLE "campaigns" ADD COLUMN "hero_image_mobile_id" integer;
  ALTER TABLE "pages_blocks_hero_slides" ADD CONSTRAINT "pages_blocks_hero_slides_image_mobile_id_media_id_fk" FOREIGN KEY ("image_mobile_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_hero_slides" ADD CONSTRAINT "_pages_v_blocks_hero_slides_image_mobile_id_media_id_fk" FOREIGN KEY ("image_mobile_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "campaigns" ADD CONSTRAINT "campaigns_hero_image_mobile_id_media_id_fk" FOREIGN KEY ("hero_image_mobile_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "pages_blocks_hero_slides_image_mobile_idx" ON "pages_blocks_hero_slides" USING btree ("image_mobile_id");
  CREATE INDEX "_pages_v_blocks_hero_slides_image_mobile_idx" ON "_pages_v_blocks_hero_slides" USING btree ("image_mobile_id");
  CREATE INDEX "campaigns_hero_hero_image_mobile_idx" ON "campaigns" USING btree ("hero_image_mobile_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages_blocks_hero_slides" DROP CONSTRAINT "pages_blocks_hero_slides_image_mobile_id_media_id_fk";
  
  ALTER TABLE "_pages_v_blocks_hero_slides" DROP CONSTRAINT "_pages_v_blocks_hero_slides_image_mobile_id_media_id_fk";
  
  ALTER TABLE "campaigns" DROP CONSTRAINT "campaigns_hero_image_mobile_id_media_id_fk";
  
  DROP INDEX "pages_blocks_hero_slides_image_mobile_idx";
  DROP INDEX "_pages_v_blocks_hero_slides_image_mobile_idx";
  DROP INDEX "campaigns_hero_hero_image_mobile_idx";
  ALTER TABLE "pages_blocks_hero_slides" DROP COLUMN "label";
  ALTER TABLE "pages_blocks_hero_slides" DROP COLUMN "image_mobile_id";
  ALTER TABLE "pages_blocks_hero" DROP COLUMN "show_heading";
  ALTER TABLE "_pages_v_blocks_hero_slides" DROP COLUMN "label";
  ALTER TABLE "_pages_v_blocks_hero_slides" DROP COLUMN "image_mobile_id";
  ALTER TABLE "_pages_v_blocks_hero" DROP COLUMN "show_heading";
  ALTER TABLE "campaigns" DROP COLUMN "hero_image_mobile_id";`)
}

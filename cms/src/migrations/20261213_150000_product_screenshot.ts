import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "products" ADD COLUMN "screenshot_id" integer;
  ALTER TABLE "_products_v" ADD COLUMN "version_screenshot_id" integer;
  ALTER TABLE "products" ADD CONSTRAINT "products_screenshot_id_media_id_fk" FOREIGN KEY ("screenshot_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_products_v" ADD CONSTRAINT "_products_v_version_screenshot_id_media_id_fk" FOREIGN KEY ("version_screenshot_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "products_screenshot_idx" ON "products" USING btree ("screenshot_id");
  CREATE INDEX "_products_v_version_version_screenshot_idx" ON "_products_v" USING btree ("version_screenshot_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "products" DROP CONSTRAINT "products_screenshot_id_media_id_fk";
  
  ALTER TABLE "_products_v" DROP CONSTRAINT "_products_v_version_screenshot_id_media_id_fk";
  
  DROP INDEX "products_screenshot_idx";
  DROP INDEX "_products_v_version_version_screenshot_idx";
  ALTER TABLE "products" DROP COLUMN "screenshot_id";
  ALTER TABLE "_products_v" DROP COLUMN "version_screenshot_id";`)
}

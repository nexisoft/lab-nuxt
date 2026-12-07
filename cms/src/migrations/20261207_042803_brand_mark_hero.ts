import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_site_settings_brand_mark_paths_tone" AS ENUM('primary', 'accent');
  ALTER TYPE "public"."enum_pages_blocks_hero_variant" ADD VALUE 'mark';
  ALTER TYPE "public"."enum__pages_v_blocks_hero_variant" ADD VALUE 'mark';
  CREATE TABLE "site_settings_brand_mark_paths" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"d" varchar NOT NULL,
  	"tone" "enum_site_settings_brand_mark_paths_tone" DEFAULT 'primary'
  );
  
  ALTER TABLE "site_settings" ADD COLUMN "brand_mark_view_box" varchar;
  ALTER TABLE "site_settings_brand_mark_paths" ADD CONSTRAINT "site_settings_brand_mark_paths_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_settings"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "site_settings_brand_mark_paths_order_idx" ON "site_settings_brand_mark_paths" USING btree ("_order");
  CREATE INDEX "site_settings_brand_mark_paths_parent_id_idx" ON "site_settings_brand_mark_paths" USING btree ("_parent_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "site_settings_brand_mark_paths" CASCADE;
  ALTER TABLE "pages_blocks_hero" ALTER COLUMN "variant" SET DATA TYPE text;
  ALTER TABLE "pages_blocks_hero" ALTER COLUMN "variant" SET DEFAULT 'centered'::text;
  DROP TYPE "public"."enum_pages_blocks_hero_variant";
  CREATE TYPE "public"."enum_pages_blocks_hero_variant" AS ENUM('centered', 'split', 'banner', 'slider');
  ALTER TABLE "pages_blocks_hero" ALTER COLUMN "variant" SET DEFAULT 'centered'::"public"."enum_pages_blocks_hero_variant";
  ALTER TABLE "pages_blocks_hero" ALTER COLUMN "variant" SET DATA TYPE "public"."enum_pages_blocks_hero_variant" USING "variant"::"public"."enum_pages_blocks_hero_variant";
  ALTER TABLE "_pages_v_blocks_hero" ALTER COLUMN "variant" SET DATA TYPE text;
  ALTER TABLE "_pages_v_blocks_hero" ALTER COLUMN "variant" SET DEFAULT 'centered'::text;
  DROP TYPE "public"."enum__pages_v_blocks_hero_variant";
  CREATE TYPE "public"."enum__pages_v_blocks_hero_variant" AS ENUM('centered', 'split', 'banner', 'slider');
  ALTER TABLE "_pages_v_blocks_hero" ALTER COLUMN "variant" SET DEFAULT 'centered'::"public"."enum__pages_v_blocks_hero_variant";
  ALTER TABLE "_pages_v_blocks_hero" ALTER COLUMN "variant" SET DATA TYPE "public"."enum__pages_v_blocks_hero_variant" USING "variant"::"public"."enum__pages_v_blocks_hero_variant";
  ALTER TABLE "site_settings" DROP COLUMN "brand_mark_view_box";
  DROP TYPE "public"."enum_site_settings_brand_mark_paths_tone";`)
}

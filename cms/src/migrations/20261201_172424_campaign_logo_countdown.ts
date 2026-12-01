import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_pages_blocks_countdown_variant" AS ENUM('banner', 'inline');
  CREATE TYPE "public"."enum_pages_blocks_countdown_settings_background" AS ENUM('none', 'surface', 'primary');
  CREATE TYPE "public"."enum_pages_blocks_countdown_settings_spacing" AS ENUM('none', 'sm', 'md', 'lg');
  CREATE TYPE "public"."enum_pages_blocks_countdown_settings_animation" AS ENUM('none', 'fade-up', 'fade-in', 'slide-left', 'slide-right', 'zoom');
  CREATE TYPE "public"."enum__pages_v_blocks_countdown_variant" AS ENUM('banner', 'inline');
  CREATE TYPE "public"."enum__pages_v_blocks_countdown_settings_background" AS ENUM('none', 'surface', 'primary');
  CREATE TYPE "public"."enum__pages_v_blocks_countdown_settings_spacing" AS ENUM('none', 'sm', 'md', 'lg');
  CREATE TYPE "public"."enum__pages_v_blocks_countdown_settings_animation" AS ENUM('none', 'fade-up', 'fade-in', 'slide-left', 'slide-right', 'zoom');
  CREATE TYPE "public"."enum_campaigns_accessory_kind" AS ENUM('none', 'santa-hat', 'snow-cap', 'flag-pin', 'party-hat', 'crescent');
  CREATE TYPE "public"."enum_campaigns_accessory_corner" AS ENUM('top-left', 'top-right', 'bottom-left', 'bottom-right');
  CREATE TYPE "public"."enum_campaigns_accessory_size" AS ENUM('sm', 'md', 'lg');
  CREATE TABLE "pages_blocks_countdown" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "enum_pages_blocks_countdown_variant" DEFAULT 'banner',
  	"eyebrow" varchar,
  	"heading" varchar,
  	"text" varchar,
  	"target" timestamp(3) with time zone,
  	"hide_when_ended" boolean DEFAULT false,
  	"ended_text" varchar,
  	"cta_label" varchar,
  	"cta_to" varchar,
  	"settings_background" "enum_pages_blocks_countdown_settings_background" DEFAULT 'none',
  	"settings_spacing" "enum_pages_blocks_countdown_settings_spacing" DEFAULT 'md',
  	"settings_animation" "enum_pages_blocks_countdown_settings_animation" DEFAULT 'fade-up',
  	"settings_anchor" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_countdown" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"variant" "enum__pages_v_blocks_countdown_variant" DEFAULT 'banner',
  	"eyebrow" varchar,
  	"heading" varchar,
  	"text" varchar,
  	"target" timestamp(3) with time zone,
  	"hide_when_ended" boolean DEFAULT false,
  	"ended_text" varchar,
  	"cta_label" varchar,
  	"cta_to" varchar,
  	"settings_background" "enum__pages_v_blocks_countdown_settings_background" DEFAULT 'none',
  	"settings_spacing" "enum__pages_v_blocks_countdown_settings_spacing" DEFAULT 'md',
  	"settings_animation" "enum__pages_v_blocks_countdown_settings_animation" DEFAULT 'fade-up',
  	"settings_anchor" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  ALTER TABLE "campaigns" ADD COLUMN "hero_image_id" integer;
  ALTER TABLE "campaigns" ADD COLUMN "hero_cta_label" varchar;
  ALTER TABLE "campaigns" ADD COLUMN "hero_cta_to" varchar;
  ALTER TABLE "campaigns" ADD COLUMN "accessory_kind" "enum_campaigns_accessory_kind" DEFAULT 'none';
  ALTER TABLE "campaigns" ADD COLUMN "accessory_corner" "enum_campaigns_accessory_corner" DEFAULT 'top-left';
  ALTER TABLE "campaigns" ADD COLUMN "accessory_size" "enum_campaigns_accessory_size" DEFAULT 'md';
  ALTER TABLE "campaigns" ADD COLUMN "accessory_tilt" numeric DEFAULT -15;
  ALTER TABLE "campaigns" ADD COLUMN "accessory_offset_x" numeric DEFAULT 0;
  ALTER TABLE "campaigns" ADD COLUMN "accessory_offset_y" numeric DEFAULT 0;
  ALTER TABLE "campaigns" ADD COLUMN "logo_id" integer;
  ALTER TABLE "campaigns" ADD COLUMN "logo_on_dark_id" integer;
  ALTER TABLE "campaigns" ADD COLUMN "favicon_id" integer;
  ALTER TABLE "site_settings" ADD COLUMN "brand_logo_id" integer;
  ALTER TABLE "site_settings" ADD COLUMN "brand_logo_on_dark_id" integer;
  ALTER TABLE "site_settings" ADD COLUMN "brand_favicon_id" integer;
  ALTER TABLE "site_settings" ADD COLUMN "brand_show_name" boolean DEFAULT true;
  ALTER TABLE "pages_blocks_countdown" ADD CONSTRAINT "pages_blocks_countdown_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_countdown" ADD CONSTRAINT "_pages_v_blocks_countdown_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "pages_blocks_countdown_order_idx" ON "pages_blocks_countdown" USING btree ("_order");
  CREATE INDEX "pages_blocks_countdown_parent_id_idx" ON "pages_blocks_countdown" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_countdown_path_idx" ON "pages_blocks_countdown" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_countdown_order_idx" ON "_pages_v_blocks_countdown" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_countdown_parent_id_idx" ON "_pages_v_blocks_countdown" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_countdown_path_idx" ON "_pages_v_blocks_countdown" USING btree ("_path");
  ALTER TABLE "campaigns" ADD CONSTRAINT "campaigns_hero_image_id_media_id_fk" FOREIGN KEY ("hero_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "campaigns" ADD CONSTRAINT "campaigns_logo_id_media_id_fk" FOREIGN KEY ("logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "campaigns" ADD CONSTRAINT "campaigns_logo_on_dark_id_media_id_fk" FOREIGN KEY ("logo_on_dark_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "campaigns" ADD CONSTRAINT "campaigns_favicon_id_media_id_fk" FOREIGN KEY ("favicon_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "site_settings" ADD CONSTRAINT "site_settings_brand_logo_id_media_id_fk" FOREIGN KEY ("brand_logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "site_settings" ADD CONSTRAINT "site_settings_brand_logo_on_dark_id_media_id_fk" FOREIGN KEY ("brand_logo_on_dark_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "site_settings" ADD CONSTRAINT "site_settings_brand_favicon_id_media_id_fk" FOREIGN KEY ("brand_favicon_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "campaigns_hero_hero_image_idx" ON "campaigns" USING btree ("hero_image_id");
  CREATE INDEX "campaigns_logo_idx" ON "campaigns" USING btree ("logo_id");
  CREATE INDEX "campaigns_logo_on_dark_idx" ON "campaigns" USING btree ("logo_on_dark_id");
  CREATE INDEX "campaigns_favicon_idx" ON "campaigns" USING btree ("favicon_id");
  CREATE INDEX "site_settings_brand_brand_logo_idx" ON "site_settings" USING btree ("brand_logo_id");
  CREATE INDEX "site_settings_brand_brand_logo_on_dark_idx" ON "site_settings" USING btree ("brand_logo_on_dark_id");
  CREATE INDEX "site_settings_brand_brand_favicon_idx" ON "site_settings" USING btree ("brand_favicon_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages_blocks_countdown" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_countdown" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "pages_blocks_countdown" CASCADE;
  DROP TABLE "_pages_v_blocks_countdown" CASCADE;
  ALTER TABLE "campaigns" DROP CONSTRAINT "campaigns_hero_image_id_media_id_fk";
  
  ALTER TABLE "campaigns" DROP CONSTRAINT "campaigns_logo_id_media_id_fk";
  
  ALTER TABLE "campaigns" DROP CONSTRAINT "campaigns_logo_on_dark_id_media_id_fk";
  
  ALTER TABLE "campaigns" DROP CONSTRAINT "campaigns_favicon_id_media_id_fk";
  
  ALTER TABLE "site_settings" DROP CONSTRAINT "site_settings_brand_logo_id_media_id_fk";
  
  ALTER TABLE "site_settings" DROP CONSTRAINT "site_settings_brand_logo_on_dark_id_media_id_fk";
  
  ALTER TABLE "site_settings" DROP CONSTRAINT "site_settings_brand_favicon_id_media_id_fk";
  
  DROP INDEX "campaigns_hero_hero_image_idx";
  DROP INDEX "campaigns_logo_idx";
  DROP INDEX "campaigns_logo_on_dark_idx";
  DROP INDEX "campaigns_favicon_idx";
  DROP INDEX "site_settings_brand_brand_logo_idx";
  DROP INDEX "site_settings_brand_brand_logo_on_dark_idx";
  DROP INDEX "site_settings_brand_brand_favicon_idx";
  ALTER TABLE "campaigns" DROP COLUMN "hero_image_id";
  ALTER TABLE "campaigns" DROP COLUMN "hero_cta_label";
  ALTER TABLE "campaigns" DROP COLUMN "hero_cta_to";
  ALTER TABLE "campaigns" DROP COLUMN "accessory_kind";
  ALTER TABLE "campaigns" DROP COLUMN "accessory_corner";
  ALTER TABLE "campaigns" DROP COLUMN "accessory_size";
  ALTER TABLE "campaigns" DROP COLUMN "accessory_tilt";
  ALTER TABLE "campaigns" DROP COLUMN "accessory_offset_x";
  ALTER TABLE "campaigns" DROP COLUMN "accessory_offset_y";
  ALTER TABLE "campaigns" DROP COLUMN "logo_id";
  ALTER TABLE "campaigns" DROP COLUMN "logo_on_dark_id";
  ALTER TABLE "campaigns" DROP COLUMN "favicon_id";
  ALTER TABLE "site_settings" DROP COLUMN "brand_logo_id";
  ALTER TABLE "site_settings" DROP COLUMN "brand_logo_on_dark_id";
  ALTER TABLE "site_settings" DROP COLUMN "brand_favicon_id";
  ALTER TABLE "site_settings" DROP COLUMN "brand_show_name";
  DROP TYPE "public"."enum_pages_blocks_countdown_variant";
  DROP TYPE "public"."enum_pages_blocks_countdown_settings_background";
  DROP TYPE "public"."enum_pages_blocks_countdown_settings_spacing";
  DROP TYPE "public"."enum_pages_blocks_countdown_settings_animation";
  DROP TYPE "public"."enum__pages_v_blocks_countdown_variant";
  DROP TYPE "public"."enum__pages_v_blocks_countdown_settings_background";
  DROP TYPE "public"."enum__pages_v_blocks_countdown_settings_spacing";
  DROP TYPE "public"."enum__pages_v_blocks_countdown_settings_animation";
  DROP TYPE "public"."enum_campaigns_accessory_kind";
  DROP TYPE "public"."enum_campaigns_accessory_corner";
  DROP TYPE "public"."enum_campaigns_accessory_size";`)
}

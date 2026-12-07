import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_pages_blocks_logos_items_size" AS ENUM('small', 'medium', 'large');
  CREATE TYPE "public"."enum_pages_blocks_logos_variant" AS ENUM('marquee', 'row');
  CREATE TYPE "public"."enum_pages_blocks_logos_tone" AS ENUM('mono', 'original');
  CREATE TYPE "public"."enum_pages_blocks_logos_settings_background" AS ENUM('none', 'surface', 'primary');
  CREATE TYPE "public"."enum_pages_blocks_logos_settings_spacing" AS ENUM('none', 'sm', 'md', 'lg');
  CREATE TYPE "public"."enum_pages_blocks_logos_settings_animation" AS ENUM('none', 'fade-up', 'fade-in', 'slide-left', 'slide-right', 'zoom');
  CREATE TYPE "public"."enum_pages_blocks_divider_variant" AS ENUM('swoosh', 'wave', 'line');
  CREATE TYPE "public"."enum__pages_v_blocks_logos_items_size" AS ENUM('small', 'medium', 'large');
  CREATE TYPE "public"."enum__pages_v_blocks_logos_variant" AS ENUM('marquee', 'row');
  CREATE TYPE "public"."enum__pages_v_blocks_logos_tone" AS ENUM('mono', 'original');
  CREATE TYPE "public"."enum__pages_v_blocks_logos_settings_background" AS ENUM('none', 'surface', 'primary');
  CREATE TYPE "public"."enum__pages_v_blocks_logos_settings_spacing" AS ENUM('none', 'sm', 'md', 'lg');
  CREATE TYPE "public"."enum__pages_v_blocks_logos_settings_animation" AS ENUM('none', 'fade-up', 'fade-in', 'slide-left', 'slide-right', 'zoom');
  CREATE TYPE "public"."enum__pages_v_blocks_divider_variant" AS ENUM('swoosh', 'wave', 'line');
  ALTER TYPE "public"."enum_pages_blocks_cta_variant" ADD VALUE 'statement';
  ALTER TYPE "public"."enum_pages_blocks_services_variant" ADD VALUE 'tabs';
  ALTER TYPE "public"."enum__pages_v_blocks_cta_variant" ADD VALUE 'statement';
  ALTER TYPE "public"."enum__pages_v_blocks_services_variant" ADD VALUE 'tabs';
  CREATE TABLE "pages_blocks_services_group_lines" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"group" varchar,
  	"text" varchar
  );
  
  CREATE TABLE "pages_blocks_logos_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"size" "enum_pages_blocks_logos_items_size" DEFAULT 'medium',
  	"image_id" integer,
  	"url" varchar
  );
  
  CREATE TABLE "pages_blocks_logos" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "enum_pages_blocks_logos_variant" DEFAULT 'marquee',
  	"heading" varchar,
  	"tone" "enum_pages_blocks_logos_tone" DEFAULT 'mono',
  	"settings_background" "enum_pages_blocks_logos_settings_background" DEFAULT 'none',
  	"settings_spacing" "enum_pages_blocks_logos_settings_spacing" DEFAULT 'md',
  	"settings_animation" "enum_pages_blocks_logos_settings_animation" DEFAULT 'fade-up',
  	"settings_anchor" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_divider" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "enum_pages_blocks_divider_variant" DEFAULT 'swoosh',
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_services_group_lines" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"group" varchar,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_logos_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"size" "enum__pages_v_blocks_logos_items_size" DEFAULT 'medium',
  	"image_id" integer,
  	"url" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_logos" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"variant" "enum__pages_v_blocks_logos_variant" DEFAULT 'marquee',
  	"heading" varchar,
  	"tone" "enum__pages_v_blocks_logos_tone" DEFAULT 'mono',
  	"settings_background" "enum__pages_v_blocks_logos_settings_background" DEFAULT 'none',
  	"settings_spacing" "enum__pages_v_blocks_logos_settings_spacing" DEFAULT 'md',
  	"settings_animation" "enum__pages_v_blocks_logos_settings_animation" DEFAULT 'fade-up',
  	"settings_anchor" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_divider" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"variant" "enum__pages_v_blocks_divider_variant" DEFAULT 'swoosh',
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  ALTER TABLE "pages_blocks_cta" ADD COLUMN "whatsapp" boolean;
  ALTER TABLE "pages_blocks_cta" ADD COLUMN "show_contact" boolean;
  ALTER TABLE "_pages_v_blocks_cta" ADD COLUMN "whatsapp" boolean;
  ALTER TABLE "_pages_v_blocks_cta" ADD COLUMN "show_contact" boolean;
  ALTER TABLE "site_settings" ADD COLUMN "contact_phone2" varchar;
  ALTER TABLE "pages_blocks_services_group_lines" ADD CONSTRAINT "pages_blocks_services_group_lines_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_services"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_logos_items" ADD CONSTRAINT "pages_blocks_logos_items_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_logos_items" ADD CONSTRAINT "pages_blocks_logos_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_logos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_logos" ADD CONSTRAINT "pages_blocks_logos_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_divider" ADD CONSTRAINT "pages_blocks_divider_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_services_group_lines" ADD CONSTRAINT "_pages_v_blocks_services_group_lines_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_services"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_logos_items" ADD CONSTRAINT "_pages_v_blocks_logos_items_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_logos_items" ADD CONSTRAINT "_pages_v_blocks_logos_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_logos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_logos" ADD CONSTRAINT "_pages_v_blocks_logos_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_divider" ADD CONSTRAINT "_pages_v_blocks_divider_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "pages_blocks_services_group_lines_order_idx" ON "pages_blocks_services_group_lines" USING btree ("_order");
  CREATE INDEX "pages_blocks_services_group_lines_parent_id_idx" ON "pages_blocks_services_group_lines" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_logos_items_order_idx" ON "pages_blocks_logos_items" USING btree ("_order");
  CREATE INDEX "pages_blocks_logos_items_parent_id_idx" ON "pages_blocks_logos_items" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_logos_items_image_idx" ON "pages_blocks_logos_items" USING btree ("image_id");
  CREATE INDEX "pages_blocks_logos_order_idx" ON "pages_blocks_logos" USING btree ("_order");
  CREATE INDEX "pages_blocks_logos_parent_id_idx" ON "pages_blocks_logos" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_logos_path_idx" ON "pages_blocks_logos" USING btree ("_path");
  CREATE INDEX "pages_blocks_divider_order_idx" ON "pages_blocks_divider" USING btree ("_order");
  CREATE INDEX "pages_blocks_divider_parent_id_idx" ON "pages_blocks_divider" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_divider_path_idx" ON "pages_blocks_divider" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_services_group_lines_order_idx" ON "_pages_v_blocks_services_group_lines" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_services_group_lines_parent_id_idx" ON "_pages_v_blocks_services_group_lines" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_logos_items_order_idx" ON "_pages_v_blocks_logos_items" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_logos_items_parent_id_idx" ON "_pages_v_blocks_logos_items" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_logos_items_image_idx" ON "_pages_v_blocks_logos_items" USING btree ("image_id");
  CREATE INDEX "_pages_v_blocks_logos_order_idx" ON "_pages_v_blocks_logos" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_logos_parent_id_idx" ON "_pages_v_blocks_logos" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_logos_path_idx" ON "_pages_v_blocks_logos" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_divider_order_idx" ON "_pages_v_blocks_divider" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_divider_parent_id_idx" ON "_pages_v_blocks_divider" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_divider_path_idx" ON "_pages_v_blocks_divider" USING btree ("_path");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "pages_blocks_services_group_lines" CASCADE;
  DROP TABLE "pages_blocks_logos_items" CASCADE;
  DROP TABLE "pages_blocks_logos" CASCADE;
  DROP TABLE "pages_blocks_divider" CASCADE;
  DROP TABLE "_pages_v_blocks_services_group_lines" CASCADE;
  DROP TABLE "_pages_v_blocks_logos_items" CASCADE;
  DROP TABLE "_pages_v_blocks_logos" CASCADE;
  DROP TABLE "_pages_v_blocks_divider" CASCADE;
  ALTER TABLE "pages_blocks_cta" ALTER COLUMN "variant" SET DATA TYPE text;
  ALTER TABLE "pages_blocks_cta" ALTER COLUMN "variant" SET DEFAULT 'banner'::text;
  DROP TYPE "public"."enum_pages_blocks_cta_variant";
  CREATE TYPE "public"."enum_pages_blocks_cta_variant" AS ENUM('banner', 'centered');
  ALTER TABLE "pages_blocks_cta" ALTER COLUMN "variant" SET DEFAULT 'banner'::"public"."enum_pages_blocks_cta_variant";
  ALTER TABLE "pages_blocks_cta" ALTER COLUMN "variant" SET DATA TYPE "public"."enum_pages_blocks_cta_variant" USING "variant"::"public"."enum_pages_blocks_cta_variant";
  ALTER TABLE "pages_blocks_services" ALTER COLUMN "variant" SET DATA TYPE text;
  ALTER TABLE "pages_blocks_services" ALTER COLUMN "variant" SET DEFAULT 'rows'::text;
  DROP TYPE "public"."enum_pages_blocks_services_variant";
  CREATE TYPE "public"."enum_pages_blocks_services_variant" AS ENUM('rows', 'cards');
  ALTER TABLE "pages_blocks_services" ALTER COLUMN "variant" SET DEFAULT 'rows'::"public"."enum_pages_blocks_services_variant";
  ALTER TABLE "pages_blocks_services" ALTER COLUMN "variant" SET DATA TYPE "public"."enum_pages_blocks_services_variant" USING "variant"::"public"."enum_pages_blocks_services_variant";
  ALTER TABLE "_pages_v_blocks_cta" ALTER COLUMN "variant" SET DATA TYPE text;
  ALTER TABLE "_pages_v_blocks_cta" ALTER COLUMN "variant" SET DEFAULT 'banner'::text;
  DROP TYPE "public"."enum__pages_v_blocks_cta_variant";
  CREATE TYPE "public"."enum__pages_v_blocks_cta_variant" AS ENUM('banner', 'centered');
  ALTER TABLE "_pages_v_blocks_cta" ALTER COLUMN "variant" SET DEFAULT 'banner'::"public"."enum__pages_v_blocks_cta_variant";
  ALTER TABLE "_pages_v_blocks_cta" ALTER COLUMN "variant" SET DATA TYPE "public"."enum__pages_v_blocks_cta_variant" USING "variant"::"public"."enum__pages_v_blocks_cta_variant";
  ALTER TABLE "_pages_v_blocks_services" ALTER COLUMN "variant" SET DATA TYPE text;
  ALTER TABLE "_pages_v_blocks_services" ALTER COLUMN "variant" SET DEFAULT 'rows'::text;
  DROP TYPE "public"."enum__pages_v_blocks_services_variant";
  CREATE TYPE "public"."enum__pages_v_blocks_services_variant" AS ENUM('rows', 'cards');
  ALTER TABLE "_pages_v_blocks_services" ALTER COLUMN "variant" SET DEFAULT 'rows'::"public"."enum__pages_v_blocks_services_variant";
  ALTER TABLE "_pages_v_blocks_services" ALTER COLUMN "variant" SET DATA TYPE "public"."enum__pages_v_blocks_services_variant" USING "variant"::"public"."enum__pages_v_blocks_services_variant";
  ALTER TABLE "pages_blocks_cta" DROP COLUMN "whatsapp";
  ALTER TABLE "pages_blocks_cta" DROP COLUMN "show_contact";
  ALTER TABLE "_pages_v_blocks_cta" DROP COLUMN "whatsapp";
  ALTER TABLE "_pages_v_blocks_cta" DROP COLUMN "show_contact";
  ALTER TABLE "site_settings" DROP COLUMN "contact_phone2";
  DROP TYPE "public"."enum_pages_blocks_logos_items_size";
  DROP TYPE "public"."enum_pages_blocks_logos_variant";
  DROP TYPE "public"."enum_pages_blocks_logos_tone";
  DROP TYPE "public"."enum_pages_blocks_logos_settings_background";
  DROP TYPE "public"."enum_pages_blocks_logos_settings_spacing";
  DROP TYPE "public"."enum_pages_blocks_logos_settings_animation";
  DROP TYPE "public"."enum_pages_blocks_divider_variant";
  DROP TYPE "public"."enum__pages_v_blocks_logos_items_size";
  DROP TYPE "public"."enum__pages_v_blocks_logos_variant";
  DROP TYPE "public"."enum__pages_v_blocks_logos_tone";
  DROP TYPE "public"."enum__pages_v_blocks_logos_settings_background";
  DROP TYPE "public"."enum__pages_v_blocks_logos_settings_spacing";
  DROP TYPE "public"."enum__pages_v_blocks_logos_settings_animation";
  DROP TYPE "public"."enum__pages_v_blocks_divider_variant";`)
}

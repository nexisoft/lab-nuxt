import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_campaigns_decoration_options_amount" AS ENUM('few', 'normal', 'lots');
  CREATE TYPE "public"."enum_campaigns_decoration_options_speed" AS ENUM('slow', 'normal', 'fast');
  CREATE TYPE "public"."enum_campaigns_decoration_options_size" AS ENUM('sm', 'md', 'lg');
  CREATE TYPE "public"."enum_campaigns_decoration_options_thickness" AS ENUM('thin', 'normal', 'thick');
  CREATE TABLE "campaigns_decoration_options_colors" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"color" varchar
  );
  
  ALTER TABLE "campaigns" ADD COLUMN "decoration_options_amount" "enum_campaigns_decoration_options_amount" DEFAULT 'normal';
  ALTER TABLE "campaigns" ADD COLUMN "decoration_options_speed" "enum_campaigns_decoration_options_speed" DEFAULT 'normal';
  ALTER TABLE "campaigns" ADD COLUMN "decoration_options_size" "enum_campaigns_decoration_options_size" DEFAULT 'md';
  ALTER TABLE "campaigns" ADD COLUMN "decoration_options_thickness" "enum_campaigns_decoration_options_thickness" DEFAULT 'normal';
  ALTER TABLE "campaigns" ADD COLUMN "decoration_options_loop" boolean;
  ALTER TABLE "campaigns" ADD COLUMN "announcement_background" varchar;
  ALTER TABLE "campaigns" ADD COLUMN "announcement_text_color" varchar;
  ALTER TABLE "campaigns_decoration_options_colors" ADD CONSTRAINT "campaigns_decoration_options_colors_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."campaigns"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "campaigns_decoration_options_colors_order_idx" ON "campaigns_decoration_options_colors" USING btree ("_order");
  CREATE INDEX "campaigns_decoration_options_colors_parent_id_idx" ON "campaigns_decoration_options_colors" USING btree ("_parent_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "campaigns_decoration_options_colors" CASCADE;
  ALTER TABLE "campaigns" DROP COLUMN "decoration_options_amount";
  ALTER TABLE "campaigns" DROP COLUMN "decoration_options_speed";
  ALTER TABLE "campaigns" DROP COLUMN "decoration_options_size";
  ALTER TABLE "campaigns" DROP COLUMN "decoration_options_thickness";
  ALTER TABLE "campaigns" DROP COLUMN "decoration_options_loop";
  ALTER TABLE "campaigns" DROP COLUMN "announcement_background";
  ALTER TABLE "campaigns" DROP COLUMN "announcement_text_color";
  DROP TYPE "public"."enum_campaigns_decoration_options_amount";
  DROP TYPE "public"."enum_campaigns_decoration_options_speed";
  DROP TYPE "public"."enum_campaigns_decoration_options_size";
  DROP TYPE "public"."enum_campaigns_decoration_options_thickness";`)
}

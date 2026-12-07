import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_pages_blocks_paye_calculator_variant" AS ENUM('standard');
  CREATE TYPE "public"."enum_pages_blocks_paye_calculator_settings_background" AS ENUM('none', 'surface', 'primary');
  CREATE TYPE "public"."enum_pages_blocks_paye_calculator_settings_spacing" AS ENUM('none', 'sm', 'md', 'lg');
  CREATE TYPE "public"."enum_pages_blocks_paye_calculator_settings_animation" AS ENUM('none', 'fade-up', 'fade-in', 'slide-left', 'slide-right', 'zoom');
  CREATE TYPE "public"."enum_pages_blocks_tax_deadlines_variant" AS ENUM('standard');
  CREATE TYPE "public"."enum_pages_blocks_tax_deadlines_settings_background" AS ENUM('none', 'surface', 'primary');
  CREATE TYPE "public"."enum_pages_blocks_tax_deadlines_settings_spacing" AS ENUM('none', 'sm', 'md', 'lg');
  CREATE TYPE "public"."enum_pages_blocks_tax_deadlines_settings_animation" AS ENUM('none', 'fade-up', 'fade-in', 'slide-left', 'slide-right', 'zoom');
  CREATE TYPE "public"."enum__pages_v_blocks_paye_calculator_variant" AS ENUM('standard');
  CREATE TYPE "public"."enum__pages_v_blocks_paye_calculator_settings_background" AS ENUM('none', 'surface', 'primary');
  CREATE TYPE "public"."enum__pages_v_blocks_paye_calculator_settings_spacing" AS ENUM('none', 'sm', 'md', 'lg');
  CREATE TYPE "public"."enum__pages_v_blocks_paye_calculator_settings_animation" AS ENUM('none', 'fade-up', 'fade-in', 'slide-left', 'slide-right', 'zoom');
  CREATE TYPE "public"."enum__pages_v_blocks_tax_deadlines_variant" AS ENUM('standard');
  CREATE TYPE "public"."enum__pages_v_blocks_tax_deadlines_settings_background" AS ENUM('none', 'surface', 'primary');
  CREATE TYPE "public"."enum__pages_v_blocks_tax_deadlines_settings_spacing" AS ENUM('none', 'sm', 'md', 'lg');
  CREATE TYPE "public"."enum__pages_v_blocks_tax_deadlines_settings_animation" AS ENUM('none', 'fade-up', 'fade-in', 'slide-left', 'slide-right', 'zoom');
  CREATE TYPE "public"."enum_tax_tools_deadlines_months" AS ENUM('1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12');
  CREATE TYPE "public"."enum_tax_tools_deadlines_rule" AS ENUM('monthly', 'monthlyWorkingDay', 'yearly', 'months');
  CREATE TYPE "public"."enum_tax_tools_deadlines_month" AS ENUM('1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12');
  CREATE TABLE "pages_blocks_paye_calculator" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "enum_pages_blocks_paye_calculator_variant" DEFAULT 'standard',
  	"eyebrow" varchar,
  	"heading" varchar,
  	"text" varchar,
  	"link_label" varchar,
  	"link_to" varchar,
  	"second_link_label" varchar,
  	"second_link_to" varchar,
  	"settings_background" "enum_pages_blocks_paye_calculator_settings_background" DEFAULT 'none',
  	"settings_spacing" "enum_pages_blocks_paye_calculator_settings_spacing" DEFAULT 'md',
  	"settings_animation" "enum_pages_blocks_paye_calculator_settings_animation" DEFAULT 'fade-up',
  	"settings_anchor" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_tax_deadlines" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "enum_pages_blocks_tax_deadlines_variant" DEFAULT 'standard',
  	"eyebrow" varchar,
  	"heading" varchar,
  	"text" varchar,
  	"months" numeric DEFAULT 12,
  	"link_label" varchar,
  	"link_to" varchar,
  	"settings_background" "enum_pages_blocks_tax_deadlines_settings_background" DEFAULT 'none',
  	"settings_spacing" "enum_pages_blocks_tax_deadlines_settings_spacing" DEFAULT 'md',
  	"settings_animation" "enum_pages_blocks_tax_deadlines_settings_animation" DEFAULT 'fade-up',
  	"settings_anchor" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_paye_calculator" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"variant" "enum__pages_v_blocks_paye_calculator_variant" DEFAULT 'standard',
  	"eyebrow" varchar,
  	"heading" varchar,
  	"text" varchar,
  	"link_label" varchar,
  	"link_to" varchar,
  	"second_link_label" varchar,
  	"second_link_to" varchar,
  	"settings_background" "enum__pages_v_blocks_paye_calculator_settings_background" DEFAULT 'none',
  	"settings_spacing" "enum__pages_v_blocks_paye_calculator_settings_spacing" DEFAULT 'md',
  	"settings_animation" "enum__pages_v_blocks_paye_calculator_settings_animation" DEFAULT 'fade-up',
  	"settings_anchor" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_tax_deadlines" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"variant" "enum__pages_v_blocks_tax_deadlines_variant" DEFAULT 'standard',
  	"eyebrow" varchar,
  	"heading" varchar,
  	"text" varchar,
  	"months" numeric DEFAULT 12,
  	"link_label" varchar,
  	"link_to" varchar,
  	"settings_background" "enum__pages_v_blocks_tax_deadlines_settings_background" DEFAULT 'none',
  	"settings_spacing" "enum__pages_v_blocks_tax_deadlines_settings_spacing" DEFAULT 'md',
  	"settings_animation" "enum__pages_v_blocks_tax_deadlines_settings_animation" DEFAULT 'fade-up',
  	"settings_anchor" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "tax_tools_rates_bands" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"up_to" numeric,
  	"rate" numeric NOT NULL
  );
  
  CREATE TABLE "tax_tools_deadlines_months" (
  	"order" integer NOT NULL,
  	"parent_id" varchar NOT NULL,
  	"value" "enum_tax_tools_deadlines_months",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "tax_tools_deadlines" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"rule" "enum_tax_tools_deadlines_rule" DEFAULT 'monthly' NOT NULL,
  	"day" numeric NOT NULL,
  	"month" "enum_tax_tools_deadlines_month",
  	"for_previous_month" boolean DEFAULT true,
  	"text" varchar,
  	"link_label" varchar,
  	"link_to" varchar
  );
  
  CREATE TABLE "tax_tools_holidays" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"date" varchar NOT NULL,
  	"name" varchar NOT NULL
  );
  
  CREATE TABLE "tax_tools" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"rates_effective_from" varchar NOT NULL,
  	"rates_personal_relief" numeric NOT NULL,
  	"rates_nssf_rate" numeric NOT NULL,
  	"rates_nssf_lower_limit" numeric NOT NULL,
  	"rates_nssf_upper_limit" numeric NOT NULL,
  	"rates_shif_rate" numeric NOT NULL,
  	"rates_shif_minimum" numeric NOT NULL,
  	"rates_housing_levy_rate" numeric NOT NULL,
  	"rates_deduct_before_paye_nssf" boolean DEFAULT true,
  	"rates_deduct_before_paye_shif" boolean DEFAULT true,
  	"rates_deduct_before_paye_housing_levy" boolean DEFAULT true,
  	"rates_note" varchar,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  ALTER TABLE "pages_blocks_paye_calculator" ADD CONSTRAINT "pages_blocks_paye_calculator_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_tax_deadlines" ADD CONSTRAINT "pages_blocks_tax_deadlines_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_paye_calculator" ADD CONSTRAINT "_pages_v_blocks_paye_calculator_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_tax_deadlines" ADD CONSTRAINT "_pages_v_blocks_tax_deadlines_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "tax_tools_rates_bands" ADD CONSTRAINT "tax_tools_rates_bands_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."tax_tools"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "tax_tools_deadlines_months" ADD CONSTRAINT "tax_tools_deadlines_months_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."tax_tools_deadlines"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "tax_tools_deadlines" ADD CONSTRAINT "tax_tools_deadlines_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."tax_tools"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "tax_tools_holidays" ADD CONSTRAINT "tax_tools_holidays_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."tax_tools"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "pages_blocks_paye_calculator_order_idx" ON "pages_blocks_paye_calculator" USING btree ("_order");
  CREATE INDEX "pages_blocks_paye_calculator_parent_id_idx" ON "pages_blocks_paye_calculator" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_paye_calculator_path_idx" ON "pages_blocks_paye_calculator" USING btree ("_path");
  CREATE INDEX "pages_blocks_tax_deadlines_order_idx" ON "pages_blocks_tax_deadlines" USING btree ("_order");
  CREATE INDEX "pages_blocks_tax_deadlines_parent_id_idx" ON "pages_blocks_tax_deadlines" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_tax_deadlines_path_idx" ON "pages_blocks_tax_deadlines" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_paye_calculator_order_idx" ON "_pages_v_blocks_paye_calculator" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_paye_calculator_parent_id_idx" ON "_pages_v_blocks_paye_calculator" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_paye_calculator_path_idx" ON "_pages_v_blocks_paye_calculator" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_tax_deadlines_order_idx" ON "_pages_v_blocks_tax_deadlines" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_tax_deadlines_parent_id_idx" ON "_pages_v_blocks_tax_deadlines" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_tax_deadlines_path_idx" ON "_pages_v_blocks_tax_deadlines" USING btree ("_path");
  CREATE INDEX "tax_tools_rates_bands_order_idx" ON "tax_tools_rates_bands" USING btree ("_order");
  CREATE INDEX "tax_tools_rates_bands_parent_id_idx" ON "tax_tools_rates_bands" USING btree ("_parent_id");
  CREATE INDEX "tax_tools_deadlines_months_order_idx" ON "tax_tools_deadlines_months" USING btree ("order");
  CREATE INDEX "tax_tools_deadlines_months_parent_idx" ON "tax_tools_deadlines_months" USING btree ("parent_id");
  CREATE INDEX "tax_tools_deadlines_order_idx" ON "tax_tools_deadlines" USING btree ("_order");
  CREATE INDEX "tax_tools_deadlines_parent_id_idx" ON "tax_tools_deadlines" USING btree ("_parent_id");
  CREATE INDEX "tax_tools_holidays_order_idx" ON "tax_tools_holidays" USING btree ("_order");
  CREATE INDEX "tax_tools_holidays_parent_id_idx" ON "tax_tools_holidays" USING btree ("_parent_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "pages_blocks_paye_calculator" CASCADE;
  DROP TABLE "pages_blocks_tax_deadlines" CASCADE;
  DROP TABLE "_pages_v_blocks_paye_calculator" CASCADE;
  DROP TABLE "_pages_v_blocks_tax_deadlines" CASCADE;
  DROP TABLE "tax_tools_rates_bands" CASCADE;
  DROP TABLE "tax_tools_deadlines_months" CASCADE;
  DROP TABLE "tax_tools_deadlines" CASCADE;
  DROP TABLE "tax_tools_holidays" CASCADE;
  DROP TABLE "tax_tools" CASCADE;
  DROP TYPE "public"."enum_pages_blocks_paye_calculator_variant";
  DROP TYPE "public"."enum_pages_blocks_paye_calculator_settings_background";
  DROP TYPE "public"."enum_pages_blocks_paye_calculator_settings_spacing";
  DROP TYPE "public"."enum_pages_blocks_paye_calculator_settings_animation";
  DROP TYPE "public"."enum_pages_blocks_tax_deadlines_variant";
  DROP TYPE "public"."enum_pages_blocks_tax_deadlines_settings_background";
  DROP TYPE "public"."enum_pages_blocks_tax_deadlines_settings_spacing";
  DROP TYPE "public"."enum_pages_blocks_tax_deadlines_settings_animation";
  DROP TYPE "public"."enum__pages_v_blocks_paye_calculator_variant";
  DROP TYPE "public"."enum__pages_v_blocks_paye_calculator_settings_background";
  DROP TYPE "public"."enum__pages_v_blocks_paye_calculator_settings_spacing";
  DROP TYPE "public"."enum__pages_v_blocks_paye_calculator_settings_animation";
  DROP TYPE "public"."enum__pages_v_blocks_tax_deadlines_variant";
  DROP TYPE "public"."enum__pages_v_blocks_tax_deadlines_settings_background";
  DROP TYPE "public"."enum__pages_v_blocks_tax_deadlines_settings_spacing";
  DROP TYPE "public"."enum__pages_v_blocks_tax_deadlines_settings_animation";
  DROP TYPE "public"."enum_tax_tools_deadlines_months";
  DROP TYPE "public"."enum_tax_tools_deadlines_rule";
  DROP TYPE "public"."enum_tax_tools_deadlines_month";`)
}

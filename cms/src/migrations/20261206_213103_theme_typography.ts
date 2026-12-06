import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_campaigns_theme_typography" AS ENUM('standard', 'editorial');
  CREATE TYPE "public"."enum_presets_theme_typography" AS ENUM('standard', 'editorial');
  CREATE TYPE "public"."enum_site_settings_theme_overrides_typography" AS ENUM('standard', 'editorial');
  ALTER TABLE "campaigns" ADD COLUMN "theme_typography" "enum_campaigns_theme_typography";
  ALTER TABLE "presets" ADD COLUMN "theme_typography" "enum_presets_theme_typography" DEFAULT 'standard' NOT NULL;
  ALTER TABLE "site_settings" ADD COLUMN "theme_overrides_typography" "enum_site_settings_theme_overrides_typography";`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "campaigns" DROP COLUMN "theme_typography";
  ALTER TABLE "presets" DROP COLUMN "theme_typography";
  ALTER TABLE "site_settings" DROP COLUMN "theme_overrides_typography";
  DROP TYPE "public"."enum_campaigns_theme_typography";
  DROP TYPE "public"."enum_presets_theme_typography";
  DROP TYPE "public"."enum_site_settings_theme_overrides_typography";`)
}

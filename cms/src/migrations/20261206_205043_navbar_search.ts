import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_site_settings_navbar_search" AS ENUM('preset', 'on', 'off');
  ALTER TABLE "presets" ADD COLUMN "navbar_search" boolean DEFAULT true;
  ALTER TABLE "site_settings" ADD COLUMN "navbar_search" "enum_site_settings_navbar_search" DEFAULT 'preset';`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "presets" DROP COLUMN "navbar_search";
  ALTER TABLE "site_settings" DROP COLUMN "navbar_search";
  DROP TYPE "public"."enum_site_settings_navbar_search";`)
}

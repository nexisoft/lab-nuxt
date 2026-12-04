import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_site_settings_contact_opening_hours_days" AS ENUM('mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun');
  CREATE TYPE "public"."enum_site_settings_contact_opening_hours_opens" AS ENUM('00:00', '00:30', '01:00', '01:30', '02:00', '02:30', '03:00', '03:30', '04:00', '04:30', '05:00', '05:30', '06:00', '06:30', '07:00', '07:30', '08:00', '08:30', '09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30', '13:00', '13:30', '14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00', '17:30', '18:00', '18:30', '19:00', '19:30', '20:00', '20:30', '21:00', '21:30', '22:00', '22:30', '23:00', '23:30');
  CREATE TYPE "public"."enum_site_settings_contact_opening_hours_closes" AS ENUM('00:00', '00:30', '01:00', '01:30', '02:00', '02:30', '03:00', '03:30', '04:00', '04:30', '05:00', '05:30', '06:00', '06:30', '07:00', '07:30', '08:00', '08:30', '09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30', '13:00', '13:30', '14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00', '17:30', '18:00', '18:30', '19:00', '19:30', '20:00', '20:30', '21:00', '21:30', '22:00', '22:30', '23:00', '23:30');
  CREATE TYPE "public"."enum_site_settings_contact_whatsapp_button" AS ENUM('phones', 'all', 'hidden');
  CREATE TABLE "site_settings_contact_opening_hours_days" (
  	"order" integer NOT NULL,
  	"parent_id" varchar NOT NULL,
  	"value" "enum_site_settings_contact_opening_hours_days",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "site_settings_contact_opening_hours" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"opens" "enum_site_settings_contact_opening_hours_opens" DEFAULT '09:00' NOT NULL,
  	"closes" "enum_site_settings_contact_opening_hours_closes" DEFAULT '17:00' NOT NULL
  );
  
  ALTER TABLE "site_settings" ALTER COLUMN "contact_hours" DROP NOT NULL;
  ALTER TABLE "site_settings" ADD COLUMN "contact_whatsapp" varchar;
  ALTER TABLE "site_settings" ADD COLUMN "contact_whatsapp_button" "enum_site_settings_contact_whatsapp_button" DEFAULT 'phones';
  ALTER TABLE "site_settings" ADD COLUMN "contact_whatsapp_message" varchar;
  ALTER TABLE "site_settings_contact_opening_hours_days" ADD CONSTRAINT "site_settings_contact_opening_hours_days_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."site_settings_contact_opening_hours"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_settings_contact_opening_hours" ADD CONSTRAINT "site_settings_contact_opening_hours_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_settings"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "site_settings_contact_opening_hours_days_order_idx" ON "site_settings_contact_opening_hours_days" USING btree ("order");
  CREATE INDEX "site_settings_contact_opening_hours_days_parent_idx" ON "site_settings_contact_opening_hours_days" USING btree ("parent_id");
  CREATE INDEX "site_settings_contact_opening_hours_order_idx" ON "site_settings_contact_opening_hours" USING btree ("_order");
  CREATE INDEX "site_settings_contact_opening_hours_parent_id_idx" ON "site_settings_contact_opening_hours" USING btree ("_parent_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "site_settings_contact_opening_hours_days" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_settings_contact_opening_hours" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "site_settings_contact_opening_hours_days" CASCADE;
  DROP TABLE "site_settings_contact_opening_hours" CASCADE;
  ALTER TABLE "site_settings" ALTER COLUMN "contact_hours" SET NOT NULL;
  ALTER TABLE "site_settings" DROP COLUMN "contact_whatsapp";
  ALTER TABLE "site_settings" DROP COLUMN "contact_whatsapp_button";
  ALTER TABLE "site_settings" DROP COLUMN "contact_whatsapp_message";
  DROP TYPE "public"."enum_site_settings_contact_opening_hours_days";
  DROP TYPE "public"."enum_site_settings_contact_opening_hours_opens";
  DROP TYPE "public"."enum_site_settings_contact_opening_hours_closes";
  DROP TYPE "public"."enum_site_settings_contact_whatsapp_button";`)
}

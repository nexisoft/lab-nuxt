import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "site_settings_nav_children_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"to" varchar NOT NULL
  );
  
  ALTER TABLE "site_settings_nav_children" ADD COLUMN "description" varchar;
  ALTER TABLE "site_settings_nav" ADD COLUMN "all_label" varchar;
  ALTER TABLE "site_settings_nav_children_links" ADD CONSTRAINT "site_settings_nav_children_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_settings_nav_children"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "site_settings_nav_children_links_order_idx" ON "site_settings_nav_children_links" USING btree ("_order");
  CREATE INDEX "site_settings_nav_children_links_parent_id_idx" ON "site_settings_nav_children_links" USING btree ("_parent_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "site_settings_nav_children_links" CASCADE;
  ALTER TABLE "site_settings_nav_children" DROP COLUMN "description";
  ALTER TABLE "site_settings_nav" DROP COLUMN "all_label";`)
}

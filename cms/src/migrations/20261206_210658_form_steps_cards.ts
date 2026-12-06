import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "forms_blocks_step" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"description" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "forms_blocks_cards_options" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"value" varchar NOT NULL,
  	"description" varchar
  );
  
  CREATE TABLE "forms_blocks_cards" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"label" varchar,
  	"required" boolean,
  	"multiple" boolean,
  	"block_name" varchar
  );
  
  ALTER TABLE "forms_blocks_step" ADD CONSTRAINT "forms_blocks_step_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."forms"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "forms_blocks_cards_options" ADD CONSTRAINT "forms_blocks_cards_options_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."forms_blocks_cards"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "forms_blocks_cards" ADD CONSTRAINT "forms_blocks_cards_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."forms"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "forms_blocks_step_order_idx" ON "forms_blocks_step" USING btree ("_order");
  CREATE INDEX "forms_blocks_step_parent_id_idx" ON "forms_blocks_step" USING btree ("_parent_id");
  CREATE INDEX "forms_blocks_step_path_idx" ON "forms_blocks_step" USING btree ("_path");
  CREATE INDEX "forms_blocks_cards_options_order_idx" ON "forms_blocks_cards_options" USING btree ("_order");
  CREATE INDEX "forms_blocks_cards_options_parent_id_idx" ON "forms_blocks_cards_options" USING btree ("_parent_id");
  CREATE INDEX "forms_blocks_cards_order_idx" ON "forms_blocks_cards" USING btree ("_order");
  CREATE INDEX "forms_blocks_cards_parent_id_idx" ON "forms_blocks_cards" USING btree ("_parent_id");
  CREATE INDEX "forms_blocks_cards_path_idx" ON "forms_blocks_cards" USING btree ("_path");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "forms_blocks_step" CASCADE;
  DROP TABLE "forms_blocks_cards_options" CASCADE;
  DROP TABLE "forms_blocks_cards" CASCADE;`)
}

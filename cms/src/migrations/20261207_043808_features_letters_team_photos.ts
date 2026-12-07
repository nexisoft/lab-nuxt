import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TYPE "public"."enum_pages_blocks_features_variant" ADD VALUE 'letters';
  ALTER TYPE "public"."enum_pages_blocks_features_variant" ADD VALUE 'steps';
  ALTER TYPE "public"."enum_pages_blocks_features_columns" ADD VALUE '5';
  ALTER TYPE "public"."enum__pages_v_blocks_features_variant" ADD VALUE 'letters';
  ALTER TYPE "public"."enum__pages_v_blocks_features_variant" ADD VALUE 'steps';
  ALTER TYPE "public"."enum__pages_v_blocks_features_columns" ADD VALUE '5';
  ALTER TABLE "pages_blocks_team_items" ADD COLUMN "photo_id" integer;
  ALTER TABLE "pages_blocks_team" ADD COLUMN "duotone" boolean;
  ALTER TABLE "_pages_v_blocks_team_items" ADD COLUMN "photo_id" integer;
  ALTER TABLE "_pages_v_blocks_team" ADD COLUMN "duotone" boolean;
  ALTER TABLE "pages_blocks_team_items" ADD CONSTRAINT "pages_blocks_team_items_photo_id_media_id_fk" FOREIGN KEY ("photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_team_items" ADD CONSTRAINT "_pages_v_blocks_team_items_photo_id_media_id_fk" FOREIGN KEY ("photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "pages_blocks_team_items_photo_idx" ON "pages_blocks_team_items" USING btree ("photo_id");
  CREATE INDEX "_pages_v_blocks_team_items_photo_idx" ON "_pages_v_blocks_team_items" USING btree ("photo_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages_blocks_team_items" DROP CONSTRAINT "pages_blocks_team_items_photo_id_media_id_fk";
  
  ALTER TABLE "_pages_v_blocks_team_items" DROP CONSTRAINT "_pages_v_blocks_team_items_photo_id_media_id_fk";
  
  ALTER TABLE "pages_blocks_features" ALTER COLUMN "variant" SET DATA TYPE text;
  ALTER TABLE "pages_blocks_features" ALTER COLUMN "variant" SET DEFAULT 'cards'::text;
  DROP TYPE "public"."enum_pages_blocks_features_variant";
  CREATE TYPE "public"."enum_pages_blocks_features_variant" AS ENUM('cards', 'minimal');
  ALTER TABLE "pages_blocks_features" ALTER COLUMN "variant" SET DEFAULT 'cards'::"public"."enum_pages_blocks_features_variant";
  ALTER TABLE "pages_blocks_features" ALTER COLUMN "variant" SET DATA TYPE "public"."enum_pages_blocks_features_variant" USING "variant"::"public"."enum_pages_blocks_features_variant";
  ALTER TABLE "pages_blocks_features" ALTER COLUMN "columns" SET DATA TYPE text;
  ALTER TABLE "pages_blocks_features" ALTER COLUMN "columns" SET DEFAULT '3'::text;
  DROP TYPE "public"."enum_pages_blocks_features_columns";
  CREATE TYPE "public"."enum_pages_blocks_features_columns" AS ENUM('2', '3', '4');
  ALTER TABLE "pages_blocks_features" ALTER COLUMN "columns" SET DEFAULT '3'::"public"."enum_pages_blocks_features_columns";
  ALTER TABLE "pages_blocks_features" ALTER COLUMN "columns" SET DATA TYPE "public"."enum_pages_blocks_features_columns" USING "columns"::"public"."enum_pages_blocks_features_columns";
  ALTER TABLE "_pages_v_blocks_features" ALTER COLUMN "variant" SET DATA TYPE text;
  ALTER TABLE "_pages_v_blocks_features" ALTER COLUMN "variant" SET DEFAULT 'cards'::text;
  DROP TYPE "public"."enum__pages_v_blocks_features_variant";
  CREATE TYPE "public"."enum__pages_v_blocks_features_variant" AS ENUM('cards', 'minimal');
  ALTER TABLE "_pages_v_blocks_features" ALTER COLUMN "variant" SET DEFAULT 'cards'::"public"."enum__pages_v_blocks_features_variant";
  ALTER TABLE "_pages_v_blocks_features" ALTER COLUMN "variant" SET DATA TYPE "public"."enum__pages_v_blocks_features_variant" USING "variant"::"public"."enum__pages_v_blocks_features_variant";
  ALTER TABLE "_pages_v_blocks_features" ALTER COLUMN "columns" SET DATA TYPE text;
  ALTER TABLE "_pages_v_blocks_features" ALTER COLUMN "columns" SET DEFAULT '3'::text;
  DROP TYPE "public"."enum__pages_v_blocks_features_columns";
  CREATE TYPE "public"."enum__pages_v_blocks_features_columns" AS ENUM('2', '3', '4');
  ALTER TABLE "_pages_v_blocks_features" ALTER COLUMN "columns" SET DEFAULT '3'::"public"."enum__pages_v_blocks_features_columns";
  ALTER TABLE "_pages_v_blocks_features" ALTER COLUMN "columns" SET DATA TYPE "public"."enum__pages_v_blocks_features_columns" USING "columns"::"public"."enum__pages_v_blocks_features_columns";
  DROP INDEX "pages_blocks_team_items_photo_idx";
  DROP INDEX "_pages_v_blocks_team_items_photo_idx";
  ALTER TABLE "pages_blocks_team_items" DROP COLUMN "photo_id";
  ALTER TABLE "pages_blocks_team" DROP COLUMN "duotone";
  ALTER TABLE "_pages_v_blocks_team_items" DROP COLUMN "photo_id";
  ALTER TABLE "_pages_v_blocks_team" DROP COLUMN "duotone";`)
}

import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_pages_blocks_hero_variant" AS ENUM('centered', 'split', 'banner', 'slider');
  CREATE TYPE "public"."enum_pages_blocks_hero_text_position" AS ENUM('left', 'center');
  CREATE TYPE "public"."enum_pages_blocks_hero_height" AS ENUM('medium', 'tall', 'full');
  CREATE TYPE "public"."enum_pages_blocks_hero_settings_background" AS ENUM('none', 'surface', 'primary');
  CREATE TYPE "public"."enum_pages_blocks_hero_settings_spacing" AS ENUM('none', 'sm', 'md', 'lg');
  CREATE TYPE "public"."enum_pages_blocks_hero_settings_animation" AS ENUM('none', 'fade-up', 'fade-in', 'slide-left', 'slide-right', 'zoom');
  CREATE TYPE "public"."enum_pages_blocks_features_variant" AS ENUM('cards', 'minimal');
  CREATE TYPE "public"."enum_pages_blocks_features_columns" AS ENUM('2', '3', '4');
  CREATE TYPE "public"."enum_pages_blocks_features_settings_background" AS ENUM('none', 'surface', 'primary');
  CREATE TYPE "public"."enum_pages_blocks_features_settings_spacing" AS ENUM('none', 'sm', 'md', 'lg');
  CREATE TYPE "public"."enum_pages_blocks_features_settings_animation" AS ENUM('none', 'fade-up', 'fade-in', 'slide-left', 'slide-right', 'zoom');
  CREATE TYPE "public"."enum_pages_blocks_stats_variant" AS ENUM('inline', 'cards');
  CREATE TYPE "public"."enum_pages_blocks_stats_settings_background" AS ENUM('none', 'surface', 'primary');
  CREATE TYPE "public"."enum_pages_blocks_stats_settings_spacing" AS ENUM('none', 'sm', 'md', 'lg');
  CREATE TYPE "public"."enum_pages_blocks_stats_settings_animation" AS ENUM('none', 'fade-up', 'fade-in', 'slide-left', 'slide-right', 'zoom');
  CREATE TYPE "public"."enum_pages_blocks_testimonials_variant" AS ENUM('grid', 'single');
  CREATE TYPE "public"."enum_pages_blocks_testimonials_settings_background" AS ENUM('none', 'surface', 'primary');
  CREATE TYPE "public"."enum_pages_blocks_testimonials_settings_spacing" AS ENUM('none', 'sm', 'md', 'lg');
  CREATE TYPE "public"."enum_pages_blocks_testimonials_settings_animation" AS ENUM('none', 'fade-up', 'fade-in', 'slide-left', 'slide-right', 'zoom');
  CREATE TYPE "public"."enum_pages_blocks_cta_variant" AS ENUM('banner', 'centered');
  CREATE TYPE "public"."enum_pages_blocks_cta_settings_background" AS ENUM('none', 'surface', 'primary');
  CREATE TYPE "public"."enum_pages_blocks_cta_settings_spacing" AS ENUM('none', 'sm', 'md', 'lg');
  CREATE TYPE "public"."enum_pages_blocks_cta_settings_animation" AS ENUM('none', 'fade-up', 'fade-in', 'slide-left', 'slide-right', 'zoom');
  CREATE TYPE "public"."enum_pages_blocks_rich_text_variant" AS ENUM('narrow', 'wide');
  CREATE TYPE "public"."enum_pages_blocks_rich_text_settings_background" AS ENUM('none', 'surface', 'primary');
  CREATE TYPE "public"."enum_pages_blocks_rich_text_settings_spacing" AS ENUM('none', 'sm', 'md', 'lg');
  CREATE TYPE "public"."enum_pages_blocks_rich_text_settings_animation" AS ENUM('none', 'fade-up', 'fade-in', 'slide-left', 'slide-right', 'zoom');
  CREATE TYPE "public"."enum_pages_blocks_team_variant" AS ENUM('grid');
  CREATE TYPE "public"."enum_pages_blocks_team_settings_background" AS ENUM('none', 'surface', 'primary');
  CREATE TYPE "public"."enum_pages_blocks_team_settings_spacing" AS ENUM('none', 'sm', 'md', 'lg');
  CREATE TYPE "public"."enum_pages_blocks_team_settings_animation" AS ENUM('none', 'fade-up', 'fade-in', 'slide-left', 'slide-right', 'zoom');
  CREATE TYPE "public"."enum_pages_blocks_faq_variant" AS ENUM('accordion', 'two-column');
  CREATE TYPE "public"."enum_pages_blocks_faq_settings_background" AS ENUM('none', 'surface', 'primary');
  CREATE TYPE "public"."enum_pages_blocks_faq_settings_spacing" AS ENUM('none', 'sm', 'md', 'lg');
  CREATE TYPE "public"."enum_pages_blocks_faq_settings_animation" AS ENUM('none', 'fade-up', 'fade-in', 'slide-left', 'slide-right', 'zoom');
  CREATE TYPE "public"."enum_pages_blocks_contact_variant" AS ENUM('split');
  CREATE TYPE "public"."enum_pages_blocks_contact_settings_background" AS ENUM('none', 'surface', 'primary');
  CREATE TYPE "public"."enum_pages_blocks_contact_settings_spacing" AS ENUM('none', 'sm', 'md', 'lg');
  CREATE TYPE "public"."enum_pages_blocks_contact_settings_animation" AS ENUM('none', 'fade-up', 'fade-in', 'slide-left', 'slide-right', 'zoom');
  CREATE TYPE "public"."enum_pages_blocks_image_banner_variant" AS ENUM('full', 'contained');
  CREATE TYPE "public"."enum_pages_blocks_image_banner_settings_background" AS ENUM('none', 'surface', 'primary');
  CREATE TYPE "public"."enum_pages_blocks_image_banner_settings_spacing" AS ENUM('none', 'sm', 'md', 'lg');
  CREATE TYPE "public"."enum_pages_blocks_image_banner_settings_animation" AS ENUM('none', 'fade-up', 'fade-in', 'slide-left', 'slide-right', 'zoom');
  CREATE TYPE "public"."enum_pages_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__pages_v_blocks_hero_variant" AS ENUM('centered', 'split', 'banner', 'slider');
  CREATE TYPE "public"."enum__pages_v_blocks_hero_text_position" AS ENUM('left', 'center');
  CREATE TYPE "public"."enum__pages_v_blocks_hero_height" AS ENUM('medium', 'tall', 'full');
  CREATE TYPE "public"."enum__pages_v_blocks_hero_settings_background" AS ENUM('none', 'surface', 'primary');
  CREATE TYPE "public"."enum__pages_v_blocks_hero_settings_spacing" AS ENUM('none', 'sm', 'md', 'lg');
  CREATE TYPE "public"."enum__pages_v_blocks_hero_settings_animation" AS ENUM('none', 'fade-up', 'fade-in', 'slide-left', 'slide-right', 'zoom');
  CREATE TYPE "public"."enum__pages_v_blocks_features_variant" AS ENUM('cards', 'minimal');
  CREATE TYPE "public"."enum__pages_v_blocks_features_columns" AS ENUM('2', '3', '4');
  CREATE TYPE "public"."enum__pages_v_blocks_features_settings_background" AS ENUM('none', 'surface', 'primary');
  CREATE TYPE "public"."enum__pages_v_blocks_features_settings_spacing" AS ENUM('none', 'sm', 'md', 'lg');
  CREATE TYPE "public"."enum__pages_v_blocks_features_settings_animation" AS ENUM('none', 'fade-up', 'fade-in', 'slide-left', 'slide-right', 'zoom');
  CREATE TYPE "public"."enum__pages_v_blocks_stats_variant" AS ENUM('inline', 'cards');
  CREATE TYPE "public"."enum__pages_v_blocks_stats_settings_background" AS ENUM('none', 'surface', 'primary');
  CREATE TYPE "public"."enum__pages_v_blocks_stats_settings_spacing" AS ENUM('none', 'sm', 'md', 'lg');
  CREATE TYPE "public"."enum__pages_v_blocks_stats_settings_animation" AS ENUM('none', 'fade-up', 'fade-in', 'slide-left', 'slide-right', 'zoom');
  CREATE TYPE "public"."enum__pages_v_blocks_testimonials_variant" AS ENUM('grid', 'single');
  CREATE TYPE "public"."enum__pages_v_blocks_testimonials_settings_background" AS ENUM('none', 'surface', 'primary');
  CREATE TYPE "public"."enum__pages_v_blocks_testimonials_settings_spacing" AS ENUM('none', 'sm', 'md', 'lg');
  CREATE TYPE "public"."enum__pages_v_blocks_testimonials_settings_animation" AS ENUM('none', 'fade-up', 'fade-in', 'slide-left', 'slide-right', 'zoom');
  CREATE TYPE "public"."enum__pages_v_blocks_cta_variant" AS ENUM('banner', 'centered');
  CREATE TYPE "public"."enum__pages_v_blocks_cta_settings_background" AS ENUM('none', 'surface', 'primary');
  CREATE TYPE "public"."enum__pages_v_blocks_cta_settings_spacing" AS ENUM('none', 'sm', 'md', 'lg');
  CREATE TYPE "public"."enum__pages_v_blocks_cta_settings_animation" AS ENUM('none', 'fade-up', 'fade-in', 'slide-left', 'slide-right', 'zoom');
  CREATE TYPE "public"."enum__pages_v_blocks_rich_text_variant" AS ENUM('narrow', 'wide');
  CREATE TYPE "public"."enum__pages_v_blocks_rich_text_settings_background" AS ENUM('none', 'surface', 'primary');
  CREATE TYPE "public"."enum__pages_v_blocks_rich_text_settings_spacing" AS ENUM('none', 'sm', 'md', 'lg');
  CREATE TYPE "public"."enum__pages_v_blocks_rich_text_settings_animation" AS ENUM('none', 'fade-up', 'fade-in', 'slide-left', 'slide-right', 'zoom');
  CREATE TYPE "public"."enum__pages_v_blocks_team_variant" AS ENUM('grid');
  CREATE TYPE "public"."enum__pages_v_blocks_team_settings_background" AS ENUM('none', 'surface', 'primary');
  CREATE TYPE "public"."enum__pages_v_blocks_team_settings_spacing" AS ENUM('none', 'sm', 'md', 'lg');
  CREATE TYPE "public"."enum__pages_v_blocks_team_settings_animation" AS ENUM('none', 'fade-up', 'fade-in', 'slide-left', 'slide-right', 'zoom');
  CREATE TYPE "public"."enum__pages_v_blocks_faq_variant" AS ENUM('accordion', 'two-column');
  CREATE TYPE "public"."enum__pages_v_blocks_faq_settings_background" AS ENUM('none', 'surface', 'primary');
  CREATE TYPE "public"."enum__pages_v_blocks_faq_settings_spacing" AS ENUM('none', 'sm', 'md', 'lg');
  CREATE TYPE "public"."enum__pages_v_blocks_faq_settings_animation" AS ENUM('none', 'fade-up', 'fade-in', 'slide-left', 'slide-right', 'zoom');
  CREATE TYPE "public"."enum__pages_v_blocks_contact_variant" AS ENUM('split');
  CREATE TYPE "public"."enum__pages_v_blocks_contact_settings_background" AS ENUM('none', 'surface', 'primary');
  CREATE TYPE "public"."enum__pages_v_blocks_contact_settings_spacing" AS ENUM('none', 'sm', 'md', 'lg');
  CREATE TYPE "public"."enum__pages_v_blocks_contact_settings_animation" AS ENUM('none', 'fade-up', 'fade-in', 'slide-left', 'slide-right', 'zoom');
  CREATE TYPE "public"."enum__pages_v_blocks_image_banner_variant" AS ENUM('full', 'contained');
  CREATE TYPE "public"."enum__pages_v_blocks_image_banner_settings_background" AS ENUM('none', 'surface', 'primary');
  CREATE TYPE "public"."enum__pages_v_blocks_image_banner_settings_spacing" AS ENUM('none', 'sm', 'md', 'lg');
  CREATE TYPE "public"."enum__pages_v_blocks_image_banner_settings_animation" AS ENUM('none', 'fade-up', 'fade-in', 'slide-left', 'slide-right', 'zoom');
  CREATE TYPE "public"."enum__pages_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_posts_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__posts_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_campaigns_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_campaigns_decoration" AS ENUM('none', 'flag-ribbon', 'snow', 'confetti');
  CREATE TYPE "public"."enum_campaigns_theme_fonts_heading" AS ENUM('Inter', 'DM Sans', 'Poppins', 'Nunito', 'Space Grotesk', 'Outfit', 'Playfair Display', 'Merriweather', 'Lora', 'Fraunces');
  CREATE TYPE "public"."enum_campaigns_theme_fonts_body" AS ENUM('Inter', 'DM Sans', 'Poppins', 'Nunito', 'Space Grotesk', 'Outfit', 'Playfair Display', 'Merriweather', 'Lora', 'Fraunces');
  CREATE TYPE "public"."enum_campaigns_theme_radius" AS ENUM('none', 'sm', 'md', 'lg', 'full');
  CREATE TYPE "public"."enum_campaigns_theme_spacing" AS ENUM('compact', 'normal', 'airy');
  CREATE TYPE "public"."enum_campaigns_theme_button_style" AS ENUM('solid', 'outline', 'soft', 'pill');
  CREATE TYPE "public"."enum_campaigns_theme_motion" AS ENUM('none', 'subtle', 'lively');
  CREATE TYPE "public"."enum_presets_header" AS ENUM('simple', 'centered', 'split', 'minimal');
  CREATE TYPE "public"."enum_presets_footer" AS ENUM('columns', 'minimal');
  CREATE TYPE "public"."enum_presets_navbar_mobile_menu" AS ENUM('dropdown', 'drawer', 'fullscreen');
  CREATE TYPE "public"."enum_presets_theme_fonts_heading" AS ENUM('Inter', 'DM Sans', 'Poppins', 'Nunito', 'Space Grotesk', 'Outfit', 'Playfair Display', 'Merriweather', 'Lora', 'Fraunces');
  CREATE TYPE "public"."enum_presets_theme_fonts_body" AS ENUM('Inter', 'DM Sans', 'Poppins', 'Nunito', 'Space Grotesk', 'Outfit', 'Playfair Display', 'Merriweather', 'Lora', 'Fraunces');
  CREATE TYPE "public"."enum_presets_theme_radius" AS ENUM('none', 'sm', 'md', 'lg', 'full');
  CREATE TYPE "public"."enum_presets_theme_spacing" AS ENUM('compact', 'normal', 'airy');
  CREATE TYPE "public"."enum_presets_theme_button_style" AS ENUM('solid', 'outline', 'soft', 'pill');
  CREATE TYPE "public"."enum_presets_theme_motion" AS ENUM('none', 'subtle', 'lively');
  CREATE TYPE "public"."enum_users_role" AS ENUM('admin', 'editor', 'author');
  CREATE TYPE "public"."enum_payload_jobs_log_task_slug" AS ENUM('inline', 'schedulePublish');
  CREATE TYPE "public"."enum_payload_jobs_log_state" AS ENUM('failed', 'succeeded');
  CREATE TYPE "public"."enum_payload_jobs_task_slug" AS ENUM('inline', 'schedulePublish');
  CREATE TYPE "public"."enum_site_settings_header" AS ENUM('preset', 'simple', 'centered', 'split', 'minimal');
  CREATE TYPE "public"."enum_site_settings_footer" AS ENUM('preset', 'columns', 'minimal');
  CREATE TYPE "public"."enum_site_settings_navbar_transparent" AS ENUM('preset', 'on', 'off');
  CREATE TYPE "public"."enum_site_settings_navbar_sticky" AS ENUM('preset', 'on', 'off');
  CREATE TYPE "public"."enum_site_settings_navbar_shrink_on_scroll" AS ENUM('preset', 'on', 'off');
  CREATE TYPE "public"."enum_site_settings_navbar_top_bar" AS ENUM('preset', 'on', 'off');
  CREATE TYPE "public"."enum_site_settings_navbar_mobile_menu" AS ENUM('preset', 'dropdown', 'drawer', 'fullscreen');
  CREATE TYPE "public"."enum_site_settings_theme_overrides_fonts_heading" AS ENUM('Inter', 'DM Sans', 'Poppins', 'Nunito', 'Space Grotesk', 'Outfit', 'Playfair Display', 'Merriweather', 'Lora', 'Fraunces');
  CREATE TYPE "public"."enum_site_settings_theme_overrides_fonts_body" AS ENUM('Inter', 'DM Sans', 'Poppins', 'Nunito', 'Space Grotesk', 'Outfit', 'Playfair Display', 'Merriweather', 'Lora', 'Fraunces');
  CREATE TYPE "public"."enum_site_settings_theme_overrides_radius" AS ENUM('none', 'sm', 'md', 'lg', 'full');
  CREATE TYPE "public"."enum_site_settings_theme_overrides_spacing" AS ENUM('compact', 'normal', 'airy');
  CREATE TYPE "public"."enum_site_settings_theme_overrides_button_style" AS ENUM('solid', 'outline', 'soft', 'pill');
  CREATE TYPE "public"."enum_site_settings_theme_overrides_motion" AS ENUM('none', 'subtle', 'lively');
  CREATE TABLE "pages_blocks_hero_slides" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"heading" varchar,
  	"text" varchar,
  	"cta_label" varchar,
  	"cta_to" varchar,
  	"image_id" integer,
  	"show_from" timestamp(3) with time zone,
  	"show_until" timestamp(3) with time zone
  );
  
  CREATE TABLE "pages_blocks_hero" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "enum_pages_blocks_hero_variant" DEFAULT 'centered',
  	"eyebrow" varchar,
  	"heading" varchar,
  	"text" varchar,
  	"primary_cta_label" varchar,
  	"primary_cta_to" varchar,
  	"secondary_cta_label" varchar,
  	"secondary_cta_to" varchar,
  	"image_id" integer,
  	"overlay" numeric DEFAULT 45,
  	"text_position" "enum_pages_blocks_hero_text_position" DEFAULT 'center',
  	"height" "enum_pages_blocks_hero_height" DEFAULT 'tall',
  	"autoplay_seconds" numeric DEFAULT 6,
  	"settings_background" "enum_pages_blocks_hero_settings_background" DEFAULT 'none',
  	"settings_spacing" "enum_pages_blocks_hero_settings_spacing" DEFAULT 'md',
  	"settings_animation" "enum_pages_blocks_hero_settings_animation" DEFAULT 'fade-up',
  	"settings_anchor" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_features_items_bullets" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "pages_blocks_features_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"tag" varchar,
  	"meta" varchar,
  	"text" varchar,
  	"link_label" varchar,
  	"link_to" varchar
  );
  
  CREATE TABLE "pages_blocks_features" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "enum_pages_blocks_features_variant" DEFAULT 'cards',
  	"eyebrow" varchar,
  	"heading" varchar,
  	"text" varchar,
  	"columns" "enum_pages_blocks_features_columns" DEFAULT '3',
  	"settings_background" "enum_pages_blocks_features_settings_background" DEFAULT 'none',
  	"settings_spacing" "enum_pages_blocks_features_settings_spacing" DEFAULT 'md',
  	"settings_animation" "enum_pages_blocks_features_settings_animation" DEFAULT 'fade-up',
  	"settings_anchor" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_stats_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"value" varchar,
  	"label" varchar
  );
  
  CREATE TABLE "pages_blocks_stats" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "enum_pages_blocks_stats_variant" DEFAULT 'inline',
  	"settings_background" "enum_pages_blocks_stats_settings_background" DEFAULT 'none',
  	"settings_spacing" "enum_pages_blocks_stats_settings_spacing" DEFAULT 'md',
  	"settings_animation" "enum_pages_blocks_stats_settings_animation" DEFAULT 'fade-up',
  	"settings_anchor" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_testimonials_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"quote" varchar,
  	"author" varchar,
  	"role" varchar
  );
  
  CREATE TABLE "pages_blocks_testimonials" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "enum_pages_blocks_testimonials_variant" DEFAULT 'grid',
  	"eyebrow" varchar,
  	"heading" varchar,
  	"settings_background" "enum_pages_blocks_testimonials_settings_background" DEFAULT 'none',
  	"settings_spacing" "enum_pages_blocks_testimonials_settings_spacing" DEFAULT 'md',
  	"settings_animation" "enum_pages_blocks_testimonials_settings_animation" DEFAULT 'fade-up',
  	"settings_anchor" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_cta" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "enum_pages_blocks_cta_variant" DEFAULT 'banner',
  	"heading" varchar,
  	"text" varchar,
  	"cta_label" varchar,
  	"cta_to" varchar,
  	"settings_background" "enum_pages_blocks_cta_settings_background" DEFAULT 'none',
  	"settings_spacing" "enum_pages_blocks_cta_settings_spacing" DEFAULT 'md',
  	"settings_animation" "enum_pages_blocks_cta_settings_animation" DEFAULT 'fade-up',
  	"settings_anchor" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_rich_text" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "enum_pages_blocks_rich_text_variant" DEFAULT 'narrow',
  	"heading" varchar,
  	"content" jsonb,
  	"settings_background" "enum_pages_blocks_rich_text_settings_background" DEFAULT 'none',
  	"settings_spacing" "enum_pages_blocks_rich_text_settings_spacing" DEFAULT 'md',
  	"settings_animation" "enum_pages_blocks_rich_text_settings_animation" DEFAULT 'fade-up',
  	"settings_anchor" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_team_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"role" varchar,
  	"initials" varchar,
  	"bio" varchar
  );
  
  CREATE TABLE "pages_blocks_team" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "enum_pages_blocks_team_variant" DEFAULT 'grid',
  	"heading" varchar,
  	"text" varchar,
  	"settings_background" "enum_pages_blocks_team_settings_background" DEFAULT 'none',
  	"settings_spacing" "enum_pages_blocks_team_settings_spacing" DEFAULT 'md',
  	"settings_animation" "enum_pages_blocks_team_settings_animation" DEFAULT 'fade-up',
  	"settings_anchor" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_faq_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"q" varchar,
  	"a" varchar
  );
  
  CREATE TABLE "pages_blocks_faq" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "enum_pages_blocks_faq_variant" DEFAULT 'accordion',
  	"heading" varchar,
  	"settings_background" "enum_pages_blocks_faq_settings_background" DEFAULT 'none',
  	"settings_spacing" "enum_pages_blocks_faq_settings_spacing" DEFAULT 'md',
  	"settings_animation" "enum_pages_blocks_faq_settings_animation" DEFAULT 'fade-up',
  	"settings_anchor" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_contact" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "enum_pages_blocks_contact_variant" DEFAULT 'split',
  	"eyebrow" varchar,
  	"heading" varchar,
  	"text" varchar,
  	"settings_background" "enum_pages_blocks_contact_settings_background" DEFAULT 'none',
  	"settings_spacing" "enum_pages_blocks_contact_settings_spacing" DEFAULT 'md',
  	"settings_animation" "enum_pages_blocks_contact_settings_animation" DEFAULT 'fade-up',
  	"settings_anchor" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_image_banner" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "enum_pages_blocks_image_banner_variant" DEFAULT 'full',
  	"image_id" integer,
  	"heading" varchar,
  	"text" varchar,
  	"link_label" varchar,
  	"link_to" varchar,
  	"overlay" numeric DEFAULT 40,
  	"settings_background" "enum_pages_blocks_image_banner_settings_background" DEFAULT 'none',
  	"settings_spacing" "enum_pages_blocks_image_banner_settings_spacing" DEFAULT 'md',
  	"settings_animation" "enum_pages_blocks_image_banner_settings_animation" DEFAULT 'fade-up',
  	"settings_anchor" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"slug" varchar,
  	"seo_title" varchar,
  	"seo_description" varchar,
  	"seo_noindex" boolean,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_pages_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "_pages_v_blocks_hero_slides" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"heading" varchar,
  	"text" varchar,
  	"cta_label" varchar,
  	"cta_to" varchar,
  	"image_id" integer,
  	"show_from" timestamp(3) with time zone,
  	"show_until" timestamp(3) with time zone,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_hero" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"variant" "enum__pages_v_blocks_hero_variant" DEFAULT 'centered',
  	"eyebrow" varchar,
  	"heading" varchar,
  	"text" varchar,
  	"primary_cta_label" varchar,
  	"primary_cta_to" varchar,
  	"secondary_cta_label" varchar,
  	"secondary_cta_to" varchar,
  	"image_id" integer,
  	"overlay" numeric DEFAULT 45,
  	"text_position" "enum__pages_v_blocks_hero_text_position" DEFAULT 'center',
  	"height" "enum__pages_v_blocks_hero_height" DEFAULT 'tall',
  	"autoplay_seconds" numeric DEFAULT 6,
  	"settings_background" "enum__pages_v_blocks_hero_settings_background" DEFAULT 'none',
  	"settings_spacing" "enum__pages_v_blocks_hero_settings_spacing" DEFAULT 'md',
  	"settings_animation" "enum__pages_v_blocks_hero_settings_animation" DEFAULT 'fade-up',
  	"settings_anchor" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_features_items_bullets" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_features_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"tag" varchar,
  	"meta" varchar,
  	"text" varchar,
  	"link_label" varchar,
  	"link_to" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_features" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"variant" "enum__pages_v_blocks_features_variant" DEFAULT 'cards',
  	"eyebrow" varchar,
  	"heading" varchar,
  	"text" varchar,
  	"columns" "enum__pages_v_blocks_features_columns" DEFAULT '3',
  	"settings_background" "enum__pages_v_blocks_features_settings_background" DEFAULT 'none',
  	"settings_spacing" "enum__pages_v_blocks_features_settings_spacing" DEFAULT 'md',
  	"settings_animation" "enum__pages_v_blocks_features_settings_animation" DEFAULT 'fade-up',
  	"settings_anchor" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_stats_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"value" varchar,
  	"label" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_stats" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"variant" "enum__pages_v_blocks_stats_variant" DEFAULT 'inline',
  	"settings_background" "enum__pages_v_blocks_stats_settings_background" DEFAULT 'none',
  	"settings_spacing" "enum__pages_v_blocks_stats_settings_spacing" DEFAULT 'md',
  	"settings_animation" "enum__pages_v_blocks_stats_settings_animation" DEFAULT 'fade-up',
  	"settings_anchor" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_testimonials_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"quote" varchar,
  	"author" varchar,
  	"role" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_testimonials" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"variant" "enum__pages_v_blocks_testimonials_variant" DEFAULT 'grid',
  	"eyebrow" varchar,
  	"heading" varchar,
  	"settings_background" "enum__pages_v_blocks_testimonials_settings_background" DEFAULT 'none',
  	"settings_spacing" "enum__pages_v_blocks_testimonials_settings_spacing" DEFAULT 'md',
  	"settings_animation" "enum__pages_v_blocks_testimonials_settings_animation" DEFAULT 'fade-up',
  	"settings_anchor" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_cta" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"variant" "enum__pages_v_blocks_cta_variant" DEFAULT 'banner',
  	"heading" varchar,
  	"text" varchar,
  	"cta_label" varchar,
  	"cta_to" varchar,
  	"settings_background" "enum__pages_v_blocks_cta_settings_background" DEFAULT 'none',
  	"settings_spacing" "enum__pages_v_blocks_cta_settings_spacing" DEFAULT 'md',
  	"settings_animation" "enum__pages_v_blocks_cta_settings_animation" DEFAULT 'fade-up',
  	"settings_anchor" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_rich_text" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"variant" "enum__pages_v_blocks_rich_text_variant" DEFAULT 'narrow',
  	"heading" varchar,
  	"content" jsonb,
  	"settings_background" "enum__pages_v_blocks_rich_text_settings_background" DEFAULT 'none',
  	"settings_spacing" "enum__pages_v_blocks_rich_text_settings_spacing" DEFAULT 'md',
  	"settings_animation" "enum__pages_v_blocks_rich_text_settings_animation" DEFAULT 'fade-up',
  	"settings_anchor" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_team_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"role" varchar,
  	"initials" varchar,
  	"bio" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_team" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"variant" "enum__pages_v_blocks_team_variant" DEFAULT 'grid',
  	"heading" varchar,
  	"text" varchar,
  	"settings_background" "enum__pages_v_blocks_team_settings_background" DEFAULT 'none',
  	"settings_spacing" "enum__pages_v_blocks_team_settings_spacing" DEFAULT 'md',
  	"settings_animation" "enum__pages_v_blocks_team_settings_animation" DEFAULT 'fade-up',
  	"settings_anchor" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_faq_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"q" varchar,
  	"a" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_faq" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"variant" "enum__pages_v_blocks_faq_variant" DEFAULT 'accordion',
  	"heading" varchar,
  	"settings_background" "enum__pages_v_blocks_faq_settings_background" DEFAULT 'none',
  	"settings_spacing" "enum__pages_v_blocks_faq_settings_spacing" DEFAULT 'md',
  	"settings_animation" "enum__pages_v_blocks_faq_settings_animation" DEFAULT 'fade-up',
  	"settings_anchor" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_contact" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"variant" "enum__pages_v_blocks_contact_variant" DEFAULT 'split',
  	"eyebrow" varchar,
  	"heading" varchar,
  	"text" varchar,
  	"settings_background" "enum__pages_v_blocks_contact_settings_background" DEFAULT 'none',
  	"settings_spacing" "enum__pages_v_blocks_contact_settings_spacing" DEFAULT 'md',
  	"settings_animation" "enum__pages_v_blocks_contact_settings_animation" DEFAULT 'fade-up',
  	"settings_anchor" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_image_banner" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"variant" "enum__pages_v_blocks_image_banner_variant" DEFAULT 'full',
  	"image_id" integer,
  	"heading" varchar,
  	"text" varchar,
  	"link_label" varchar,
  	"link_to" varchar,
  	"overlay" numeric DEFAULT 40,
  	"settings_background" "enum__pages_v_blocks_image_banner_settings_background" DEFAULT 'none',
  	"settings_spacing" "enum__pages_v_blocks_image_banner_settings_spacing" DEFAULT 'md',
  	"settings_animation" "enum__pages_v_blocks_image_banner_settings_animation" DEFAULT 'fade-up',
  	"settings_anchor" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_title" varchar,
  	"version_slug" varchar,
  	"version_seo_title" varchar,
  	"version_seo_description" varchar,
  	"version_seo_noindex" boolean,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__pages_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "posts" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"slug" varchar,
  	"published_at" timestamp(3) with time zone,
  	"excerpt" varchar,
  	"cover_id" integer,
  	"content" jsonb,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_posts_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "_posts_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_title" varchar,
  	"version_slug" varchar,
  	"version_published_at" timestamp(3) with time zone,
  	"version_excerpt" varchar,
  	"version_cover_id" integer,
  	"version_content" jsonb,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__posts_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "media" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"alt" varchar NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"url" varchar,
  	"thumbnail_u_r_l" varchar,
  	"filename" varchar,
  	"mime_type" varchar,
  	"filesize" numeric,
  	"width" numeric,
  	"height" numeric,
  	"focal_x" numeric,
  	"focal_y" numeric,
  	"sizes_thumbnail_url" varchar,
  	"sizes_thumbnail_width" numeric,
  	"sizes_thumbnail_height" numeric,
  	"sizes_thumbnail_mime_type" varchar,
  	"sizes_thumbnail_filesize" numeric,
  	"sizes_thumbnail_filename" varchar,
  	"sizes_card_url" varchar,
  	"sizes_card_width" numeric,
  	"sizes_card_height" numeric,
  	"sizes_card_mime_type" varchar,
  	"sizes_card_filesize" numeric,
  	"sizes_card_filename" varchar,
  	"sizes_hero_url" varchar,
  	"sizes_hero_width" numeric,
  	"sizes_hero_height" numeric,
  	"sizes_hero_mime_type" varchar,
  	"sizes_hero_filesize" numeric,
  	"sizes_hero_filename" varchar
  );
  
  CREATE TABLE "campaigns" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"status" "enum_campaigns_status" DEFAULT 'draft' NOT NULL,
  	"priority" numeric DEFAULT 10 NOT NULL,
  	"starts_at" timestamp(3) with time zone NOT NULL,
  	"ends_at" timestamp(3) with time zone NOT NULL,
  	"recurring_yearly" boolean DEFAULT true,
  	"decoration" "enum_campaigns_decoration" DEFAULT 'none',
  	"announcement_text" varchar,
  	"announcement_link_label" varchar,
  	"announcement_link_to" varchar,
  	"hero_eyebrow" varchar,
  	"hero_heading" varchar,
  	"hero_text" varchar,
  	"theme_colors_light_primary" varchar,
  	"theme_colors_light_primary_fg" varchar,
  	"theme_colors_light_secondary" varchar,
  	"theme_colors_light_accent" varchar,
  	"theme_colors_light_bg" varchar,
  	"theme_colors_light_surface" varchar,
  	"theme_colors_light_fg" varchar,
  	"theme_colors_light_muted" varchar,
  	"theme_colors_light_border" varchar,
  	"theme_colors_dark_primary" varchar,
  	"theme_colors_dark_primary_fg" varchar,
  	"theme_colors_dark_secondary" varchar,
  	"theme_colors_dark_accent" varchar,
  	"theme_colors_dark_bg" varchar,
  	"theme_colors_dark_surface" varchar,
  	"theme_colors_dark_fg" varchar,
  	"theme_colors_dark_muted" varchar,
  	"theme_colors_dark_border" varchar,
  	"theme_fonts_heading" "enum_campaigns_theme_fonts_heading",
  	"theme_fonts_body" "enum_campaigns_theme_fonts_body",
  	"theme_radius" "enum_campaigns_theme_radius",
  	"theme_spacing" "enum_campaigns_theme_spacing",
  	"theme_button_style" "enum_campaigns_theme_button_style",
  	"theme_motion" "enum_campaigns_theme_motion",
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "presets" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"key" varchar NOT NULL,
  	"description" varchar,
  	"header" "enum_presets_header" DEFAULT 'simple' NOT NULL,
  	"footer" "enum_presets_footer" DEFAULT 'columns' NOT NULL,
  	"navbar_transparent" boolean DEFAULT false,
  	"navbar_sticky" boolean DEFAULT false,
  	"navbar_shrink_on_scroll" boolean DEFAULT false,
  	"navbar_top_bar" boolean DEFAULT false,
  	"navbar_mobile_menu" "enum_presets_navbar_mobile_menu" DEFAULT 'dropdown' NOT NULL,
  	"theme_colors_light_primary" varchar NOT NULL,
  	"theme_colors_light_primary_fg" varchar NOT NULL,
  	"theme_colors_light_secondary" varchar NOT NULL,
  	"theme_colors_light_accent" varchar NOT NULL,
  	"theme_colors_light_bg" varchar NOT NULL,
  	"theme_colors_light_surface" varchar NOT NULL,
  	"theme_colors_light_fg" varchar NOT NULL,
  	"theme_colors_light_muted" varchar NOT NULL,
  	"theme_colors_light_border" varchar NOT NULL,
  	"theme_colors_dark_primary" varchar NOT NULL,
  	"theme_colors_dark_primary_fg" varchar NOT NULL,
  	"theme_colors_dark_secondary" varchar NOT NULL,
  	"theme_colors_dark_accent" varchar NOT NULL,
  	"theme_colors_dark_bg" varchar NOT NULL,
  	"theme_colors_dark_surface" varchar NOT NULL,
  	"theme_colors_dark_fg" varchar NOT NULL,
  	"theme_colors_dark_muted" varchar NOT NULL,
  	"theme_colors_dark_border" varchar NOT NULL,
  	"theme_fonts_heading" "enum_presets_theme_fonts_heading" DEFAULT 'Inter' NOT NULL,
  	"theme_fonts_body" "enum_presets_theme_fonts_body" DEFAULT 'Inter' NOT NULL,
  	"theme_radius" "enum_presets_theme_radius" DEFAULT 'md' NOT NULL,
  	"theme_spacing" "enum_presets_theme_spacing" DEFAULT 'normal' NOT NULL,
  	"theme_button_style" "enum_presets_theme_button_style" DEFAULT 'solid' NOT NULL,
  	"theme_motion" "enum_presets_theme_motion" DEFAULT 'subtle' NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "users_sessions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"created_at" timestamp(3) with time zone,
  	"expires_at" timestamp(3) with time zone NOT NULL
  );
  
  CREATE TABLE "users" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"role" "enum_users_role" DEFAULT 'editor' NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"email" varchar NOT NULL,
  	"reset_password_token" varchar,
  	"reset_password_expiration" timestamp(3) with time zone,
  	"salt" varchar,
  	"hash" varchar,
  	"reset_password_requested_at" timestamp(3) with time zone,
  	"login_attempts" numeric DEFAULT 0,
  	"lock_until" timestamp(3) with time zone
  );
  
  CREATE TABLE "payload_kv" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar NOT NULL,
  	"data" jsonb NOT NULL
  );
  
  CREATE TABLE "payload_jobs_log" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"executed_at" timestamp(3) with time zone NOT NULL,
  	"completed_at" timestamp(3) with time zone NOT NULL,
  	"task_slug" "enum_payload_jobs_log_task_slug" NOT NULL,
  	"task_i_d" varchar NOT NULL,
  	"input" jsonb,
  	"output" jsonb,
  	"state" "enum_payload_jobs_log_state" NOT NULL,
  	"error" jsonb
  );
  
  CREATE TABLE "payload_jobs" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"input" jsonb,
  	"completed_at" timestamp(3) with time zone,
  	"total_tried" numeric DEFAULT 0,
  	"has_error" boolean DEFAULT false,
  	"error" jsonb,
  	"task_slug" "enum_payload_jobs_task_slug",
  	"queue" varchar DEFAULT 'default',
  	"wait_until" timestamp(3) with time zone,
  	"processing" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_locked_documents" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"global_slug" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_locked_documents_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"pages_id" integer,
  	"posts_id" integer,
  	"media_id" integer,
  	"campaigns_id" integer,
  	"presets_id" integer,
  	"users_id" integer
  );
  
  CREATE TABLE "payload_preferences" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar,
  	"value" jsonb,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_preferences_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"users_id" integer
  );
  
  CREATE TABLE "payload_migrations" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"batch" numeric,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "site_settings_socials" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"url" varchar NOT NULL
  );
  
  CREATE TABLE "site_settings_nav_children" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"to" varchar NOT NULL
  );
  
  CREATE TABLE "site_settings_nav" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"to" varchar NOT NULL
  );
  
  CREATE TABLE "site_settings_footer_links_company" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"to" varchar NOT NULL
  );
  
  CREATE TABLE "site_settings_footer_links_resources" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"to" varchar NOT NULL
  );
  
  CREATE TABLE "site_settings_footer_links_legal" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"to" varchar NOT NULL
  );
  
  CREATE TABLE "site_settings" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"brand_name" varchar NOT NULL,
  	"brand_tagline" varchar NOT NULL,
  	"brand_description" varchar NOT NULL,
  	"contact_email" varchar NOT NULL,
  	"contact_phone" varchar NOT NULL,
  	"contact_address" varchar NOT NULL,
  	"contact_hours" varchar NOT NULL,
  	"preset_id" integer NOT NULL,
  	"header" "enum_site_settings_header" DEFAULT 'preset',
  	"footer" "enum_site_settings_footer" DEFAULT 'preset',
  	"navbar_transparent" "enum_site_settings_navbar_transparent" DEFAULT 'preset',
  	"navbar_sticky" "enum_site_settings_navbar_sticky" DEFAULT 'preset',
  	"navbar_shrink_on_scroll" "enum_site_settings_navbar_shrink_on_scroll" DEFAULT 'preset',
  	"navbar_top_bar" "enum_site_settings_navbar_top_bar" DEFAULT 'preset',
  	"navbar_mobile_menu" "enum_site_settings_navbar_mobile_menu",
  	"theme_overrides_colors_light_primary" varchar,
  	"theme_overrides_colors_light_primary_fg" varchar,
  	"theme_overrides_colors_light_secondary" varchar,
  	"theme_overrides_colors_light_accent" varchar,
  	"theme_overrides_colors_light_bg" varchar,
  	"theme_overrides_colors_light_surface" varchar,
  	"theme_overrides_colors_light_fg" varchar,
  	"theme_overrides_colors_light_muted" varchar,
  	"theme_overrides_colors_light_border" varchar,
  	"theme_overrides_colors_dark_primary" varchar,
  	"theme_overrides_colors_dark_primary_fg" varchar,
  	"theme_overrides_colors_dark_secondary" varchar,
  	"theme_overrides_colors_dark_accent" varchar,
  	"theme_overrides_colors_dark_bg" varchar,
  	"theme_overrides_colors_dark_surface" varchar,
  	"theme_overrides_colors_dark_fg" varchar,
  	"theme_overrides_colors_dark_muted" varchar,
  	"theme_overrides_colors_dark_border" varchar,
  	"theme_overrides_fonts_heading" "enum_site_settings_theme_overrides_fonts_heading",
  	"theme_overrides_fonts_body" "enum_site_settings_theme_overrides_fonts_body",
  	"theme_overrides_radius" "enum_site_settings_theme_overrides_radius",
  	"theme_overrides_spacing" "enum_site_settings_theme_overrides_spacing",
  	"theme_overrides_button_style" "enum_site_settings_theme_overrides_button_style",
  	"theme_overrides_motion" "enum_site_settings_theme_overrides_motion",
  	"cta_label" varchar NOT NULL,
  	"cta_to" varchar NOT NULL,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  ALTER TABLE "pages_blocks_hero_slides" ADD CONSTRAINT "pages_blocks_hero_slides_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_hero_slides" ADD CONSTRAINT "pages_blocks_hero_slides_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_hero"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_hero" ADD CONSTRAINT "pages_blocks_hero_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_hero" ADD CONSTRAINT "pages_blocks_hero_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_features_items_bullets" ADD CONSTRAINT "pages_blocks_features_items_bullets_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_features_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_features_items" ADD CONSTRAINT "pages_blocks_features_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_features"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_features" ADD CONSTRAINT "pages_blocks_features_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_stats_items" ADD CONSTRAINT "pages_blocks_stats_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_stats"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_stats" ADD CONSTRAINT "pages_blocks_stats_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_testimonials_items" ADD CONSTRAINT "pages_blocks_testimonials_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_testimonials"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_testimonials" ADD CONSTRAINT "pages_blocks_testimonials_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_cta" ADD CONSTRAINT "pages_blocks_cta_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_rich_text" ADD CONSTRAINT "pages_blocks_rich_text_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_team_items" ADD CONSTRAINT "pages_blocks_team_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_team"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_team" ADD CONSTRAINT "pages_blocks_team_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_faq_items" ADD CONSTRAINT "pages_blocks_faq_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_faq"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_faq" ADD CONSTRAINT "pages_blocks_faq_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_contact" ADD CONSTRAINT "pages_blocks_contact_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_image_banner" ADD CONSTRAINT "pages_blocks_image_banner_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_image_banner" ADD CONSTRAINT "pages_blocks_image_banner_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_hero_slides" ADD CONSTRAINT "_pages_v_blocks_hero_slides_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_hero_slides" ADD CONSTRAINT "_pages_v_blocks_hero_slides_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_hero"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_hero" ADD CONSTRAINT "_pages_v_blocks_hero_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_hero" ADD CONSTRAINT "_pages_v_blocks_hero_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_features_items_bullets" ADD CONSTRAINT "_pages_v_blocks_features_items_bullets_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_features_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_features_items" ADD CONSTRAINT "_pages_v_blocks_features_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_features"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_features" ADD CONSTRAINT "_pages_v_blocks_features_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_stats_items" ADD CONSTRAINT "_pages_v_blocks_stats_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_stats"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_stats" ADD CONSTRAINT "_pages_v_blocks_stats_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_testimonials_items" ADD CONSTRAINT "_pages_v_blocks_testimonials_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_testimonials"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_testimonials" ADD CONSTRAINT "_pages_v_blocks_testimonials_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_cta" ADD CONSTRAINT "_pages_v_blocks_cta_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_rich_text" ADD CONSTRAINT "_pages_v_blocks_rich_text_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_team_items" ADD CONSTRAINT "_pages_v_blocks_team_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_team"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_team" ADD CONSTRAINT "_pages_v_blocks_team_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_faq_items" ADD CONSTRAINT "_pages_v_blocks_faq_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_faq"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_faq" ADD CONSTRAINT "_pages_v_blocks_faq_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_contact" ADD CONSTRAINT "_pages_v_blocks_contact_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_image_banner" ADD CONSTRAINT "_pages_v_blocks_image_banner_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_image_banner" ADD CONSTRAINT "_pages_v_blocks_image_banner_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v" ADD CONSTRAINT "_pages_v_parent_id_pages_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "posts" ADD CONSTRAINT "posts_cover_id_media_id_fk" FOREIGN KEY ("cover_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_posts_v" ADD CONSTRAINT "_posts_v_parent_id_posts_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."posts"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_posts_v" ADD CONSTRAINT "_posts_v_version_cover_id_media_id_fk" FOREIGN KEY ("version_cover_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "users_sessions" ADD CONSTRAINT "users_sessions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_jobs_log" ADD CONSTRAINT "payload_jobs_log_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."payload_jobs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_locked_documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_pages_fk" FOREIGN KEY ("pages_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_posts_fk" FOREIGN KEY ("posts_id") REFERENCES "public"."posts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_campaigns_fk" FOREIGN KEY ("campaigns_id") REFERENCES "public"."campaigns"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_presets_fk" FOREIGN KEY ("presets_id") REFERENCES "public"."presets"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_preferences"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_settings_socials" ADD CONSTRAINT "site_settings_socials_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_settings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_settings_nav_children" ADD CONSTRAINT "site_settings_nav_children_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_settings_nav"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_settings_nav" ADD CONSTRAINT "site_settings_nav_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_settings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_settings_footer_links_company" ADD CONSTRAINT "site_settings_footer_links_company_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_settings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_settings_footer_links_resources" ADD CONSTRAINT "site_settings_footer_links_resources_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_settings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_settings_footer_links_legal" ADD CONSTRAINT "site_settings_footer_links_legal_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_settings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_settings" ADD CONSTRAINT "site_settings_preset_id_presets_id_fk" FOREIGN KEY ("preset_id") REFERENCES "public"."presets"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "pages_blocks_hero_slides_order_idx" ON "pages_blocks_hero_slides" USING btree ("_order");
  CREATE INDEX "pages_blocks_hero_slides_parent_id_idx" ON "pages_blocks_hero_slides" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_hero_slides_image_idx" ON "pages_blocks_hero_slides" USING btree ("image_id");
  CREATE INDEX "pages_blocks_hero_order_idx" ON "pages_blocks_hero" USING btree ("_order");
  CREATE INDEX "pages_blocks_hero_parent_id_idx" ON "pages_blocks_hero" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_hero_path_idx" ON "pages_blocks_hero" USING btree ("_path");
  CREATE INDEX "pages_blocks_hero_image_idx" ON "pages_blocks_hero" USING btree ("image_id");
  CREATE INDEX "pages_blocks_features_items_bullets_order_idx" ON "pages_blocks_features_items_bullets" USING btree ("_order");
  CREATE INDEX "pages_blocks_features_items_bullets_parent_id_idx" ON "pages_blocks_features_items_bullets" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_features_items_order_idx" ON "pages_blocks_features_items" USING btree ("_order");
  CREATE INDEX "pages_blocks_features_items_parent_id_idx" ON "pages_blocks_features_items" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_features_order_idx" ON "pages_blocks_features" USING btree ("_order");
  CREATE INDEX "pages_blocks_features_parent_id_idx" ON "pages_blocks_features" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_features_path_idx" ON "pages_blocks_features" USING btree ("_path");
  CREATE INDEX "pages_blocks_stats_items_order_idx" ON "pages_blocks_stats_items" USING btree ("_order");
  CREATE INDEX "pages_blocks_stats_items_parent_id_idx" ON "pages_blocks_stats_items" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_stats_order_idx" ON "pages_blocks_stats" USING btree ("_order");
  CREATE INDEX "pages_blocks_stats_parent_id_idx" ON "pages_blocks_stats" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_stats_path_idx" ON "pages_blocks_stats" USING btree ("_path");
  CREATE INDEX "pages_blocks_testimonials_items_order_idx" ON "pages_blocks_testimonials_items" USING btree ("_order");
  CREATE INDEX "pages_blocks_testimonials_items_parent_id_idx" ON "pages_blocks_testimonials_items" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_testimonials_order_idx" ON "pages_blocks_testimonials" USING btree ("_order");
  CREATE INDEX "pages_blocks_testimonials_parent_id_idx" ON "pages_blocks_testimonials" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_testimonials_path_idx" ON "pages_blocks_testimonials" USING btree ("_path");
  CREATE INDEX "pages_blocks_cta_order_idx" ON "pages_blocks_cta" USING btree ("_order");
  CREATE INDEX "pages_blocks_cta_parent_id_idx" ON "pages_blocks_cta" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_cta_path_idx" ON "pages_blocks_cta" USING btree ("_path");
  CREATE INDEX "pages_blocks_rich_text_order_idx" ON "pages_blocks_rich_text" USING btree ("_order");
  CREATE INDEX "pages_blocks_rich_text_parent_id_idx" ON "pages_blocks_rich_text" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_rich_text_path_idx" ON "pages_blocks_rich_text" USING btree ("_path");
  CREATE INDEX "pages_blocks_team_items_order_idx" ON "pages_blocks_team_items" USING btree ("_order");
  CREATE INDEX "pages_blocks_team_items_parent_id_idx" ON "pages_blocks_team_items" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_team_order_idx" ON "pages_blocks_team" USING btree ("_order");
  CREATE INDEX "pages_blocks_team_parent_id_idx" ON "pages_blocks_team" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_team_path_idx" ON "pages_blocks_team" USING btree ("_path");
  CREATE INDEX "pages_blocks_faq_items_order_idx" ON "pages_blocks_faq_items" USING btree ("_order");
  CREATE INDEX "pages_blocks_faq_items_parent_id_idx" ON "pages_blocks_faq_items" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_faq_order_idx" ON "pages_blocks_faq" USING btree ("_order");
  CREATE INDEX "pages_blocks_faq_parent_id_idx" ON "pages_blocks_faq" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_faq_path_idx" ON "pages_blocks_faq" USING btree ("_path");
  CREATE INDEX "pages_blocks_contact_order_idx" ON "pages_blocks_contact" USING btree ("_order");
  CREATE INDEX "pages_blocks_contact_parent_id_idx" ON "pages_blocks_contact" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_contact_path_idx" ON "pages_blocks_contact" USING btree ("_path");
  CREATE INDEX "pages_blocks_image_banner_order_idx" ON "pages_blocks_image_banner" USING btree ("_order");
  CREATE INDEX "pages_blocks_image_banner_parent_id_idx" ON "pages_blocks_image_banner" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_image_banner_path_idx" ON "pages_blocks_image_banner" USING btree ("_path");
  CREATE INDEX "pages_blocks_image_banner_image_idx" ON "pages_blocks_image_banner" USING btree ("image_id");
  CREATE UNIQUE INDEX "pages_slug_idx" ON "pages" USING btree ("slug");
  CREATE INDEX "pages_updated_at_idx" ON "pages" USING btree ("updated_at");
  CREATE INDEX "pages_created_at_idx" ON "pages" USING btree ("created_at");
  CREATE INDEX "pages__status_idx" ON "pages" USING btree ("_status");
  CREATE INDEX "_pages_v_blocks_hero_slides_order_idx" ON "_pages_v_blocks_hero_slides" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_hero_slides_parent_id_idx" ON "_pages_v_blocks_hero_slides" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_hero_slides_image_idx" ON "_pages_v_blocks_hero_slides" USING btree ("image_id");
  CREATE INDEX "_pages_v_blocks_hero_order_idx" ON "_pages_v_blocks_hero" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_hero_parent_id_idx" ON "_pages_v_blocks_hero" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_hero_path_idx" ON "_pages_v_blocks_hero" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_hero_image_idx" ON "_pages_v_blocks_hero" USING btree ("image_id");
  CREATE INDEX "_pages_v_blocks_features_items_bullets_order_idx" ON "_pages_v_blocks_features_items_bullets" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_features_items_bullets_parent_id_idx" ON "_pages_v_blocks_features_items_bullets" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_features_items_order_idx" ON "_pages_v_blocks_features_items" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_features_items_parent_id_idx" ON "_pages_v_blocks_features_items" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_features_order_idx" ON "_pages_v_blocks_features" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_features_parent_id_idx" ON "_pages_v_blocks_features" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_features_path_idx" ON "_pages_v_blocks_features" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_stats_items_order_idx" ON "_pages_v_blocks_stats_items" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_stats_items_parent_id_idx" ON "_pages_v_blocks_stats_items" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_stats_order_idx" ON "_pages_v_blocks_stats" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_stats_parent_id_idx" ON "_pages_v_blocks_stats" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_stats_path_idx" ON "_pages_v_blocks_stats" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_testimonials_items_order_idx" ON "_pages_v_blocks_testimonials_items" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_testimonials_items_parent_id_idx" ON "_pages_v_blocks_testimonials_items" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_testimonials_order_idx" ON "_pages_v_blocks_testimonials" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_testimonials_parent_id_idx" ON "_pages_v_blocks_testimonials" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_testimonials_path_idx" ON "_pages_v_blocks_testimonials" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_cta_order_idx" ON "_pages_v_blocks_cta" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_cta_parent_id_idx" ON "_pages_v_blocks_cta" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_cta_path_idx" ON "_pages_v_blocks_cta" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_rich_text_order_idx" ON "_pages_v_blocks_rich_text" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_rich_text_parent_id_idx" ON "_pages_v_blocks_rich_text" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_rich_text_path_idx" ON "_pages_v_blocks_rich_text" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_team_items_order_idx" ON "_pages_v_blocks_team_items" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_team_items_parent_id_idx" ON "_pages_v_blocks_team_items" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_team_order_idx" ON "_pages_v_blocks_team" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_team_parent_id_idx" ON "_pages_v_blocks_team" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_team_path_idx" ON "_pages_v_blocks_team" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_faq_items_order_idx" ON "_pages_v_blocks_faq_items" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_faq_items_parent_id_idx" ON "_pages_v_blocks_faq_items" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_faq_order_idx" ON "_pages_v_blocks_faq" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_faq_parent_id_idx" ON "_pages_v_blocks_faq" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_faq_path_idx" ON "_pages_v_blocks_faq" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_contact_order_idx" ON "_pages_v_blocks_contact" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_contact_parent_id_idx" ON "_pages_v_blocks_contact" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_contact_path_idx" ON "_pages_v_blocks_contact" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_image_banner_order_idx" ON "_pages_v_blocks_image_banner" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_image_banner_parent_id_idx" ON "_pages_v_blocks_image_banner" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_image_banner_path_idx" ON "_pages_v_blocks_image_banner" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_image_banner_image_idx" ON "_pages_v_blocks_image_banner" USING btree ("image_id");
  CREATE INDEX "_pages_v_parent_idx" ON "_pages_v" USING btree ("parent_id");
  CREATE INDEX "_pages_v_version_version_slug_idx" ON "_pages_v" USING btree ("version_slug");
  CREATE INDEX "_pages_v_version_version_updated_at_idx" ON "_pages_v" USING btree ("version_updated_at");
  CREATE INDEX "_pages_v_version_version_created_at_idx" ON "_pages_v" USING btree ("version_created_at");
  CREATE INDEX "_pages_v_version_version__status_idx" ON "_pages_v" USING btree ("version__status");
  CREATE INDEX "_pages_v_created_at_idx" ON "_pages_v" USING btree ("created_at");
  CREATE INDEX "_pages_v_updated_at_idx" ON "_pages_v" USING btree ("updated_at");
  CREATE INDEX "_pages_v_latest_idx" ON "_pages_v" USING btree ("latest");
  CREATE UNIQUE INDEX "posts_slug_idx" ON "posts" USING btree ("slug");
  CREATE INDEX "posts_cover_idx" ON "posts" USING btree ("cover_id");
  CREATE INDEX "posts_updated_at_idx" ON "posts" USING btree ("updated_at");
  CREATE INDEX "posts_created_at_idx" ON "posts" USING btree ("created_at");
  CREATE INDEX "posts__status_idx" ON "posts" USING btree ("_status");
  CREATE INDEX "_posts_v_parent_idx" ON "_posts_v" USING btree ("parent_id");
  CREATE INDEX "_posts_v_version_version_slug_idx" ON "_posts_v" USING btree ("version_slug");
  CREATE INDEX "_posts_v_version_version_cover_idx" ON "_posts_v" USING btree ("version_cover_id");
  CREATE INDEX "_posts_v_version_version_updated_at_idx" ON "_posts_v" USING btree ("version_updated_at");
  CREATE INDEX "_posts_v_version_version_created_at_idx" ON "_posts_v" USING btree ("version_created_at");
  CREATE INDEX "_posts_v_version_version__status_idx" ON "_posts_v" USING btree ("version__status");
  CREATE INDEX "_posts_v_created_at_idx" ON "_posts_v" USING btree ("created_at");
  CREATE INDEX "_posts_v_updated_at_idx" ON "_posts_v" USING btree ("updated_at");
  CREATE INDEX "_posts_v_latest_idx" ON "_posts_v" USING btree ("latest");
  CREATE INDEX "media_updated_at_idx" ON "media" USING btree ("updated_at");
  CREATE INDEX "media_created_at_idx" ON "media" USING btree ("created_at");
  CREATE UNIQUE INDEX "media_filename_idx" ON "media" USING btree ("filename");
  CREATE INDEX "media_sizes_thumbnail_sizes_thumbnail_filename_idx" ON "media" USING btree ("sizes_thumbnail_filename");
  CREATE INDEX "media_sizes_card_sizes_card_filename_idx" ON "media" USING btree ("sizes_card_filename");
  CREATE INDEX "media_sizes_hero_sizes_hero_filename_idx" ON "media" USING btree ("sizes_hero_filename");
  CREATE INDEX "campaigns_updated_at_idx" ON "campaigns" USING btree ("updated_at");
  CREATE INDEX "campaigns_created_at_idx" ON "campaigns" USING btree ("created_at");
  CREATE UNIQUE INDEX "presets_key_idx" ON "presets" USING btree ("key");
  CREATE INDEX "presets_updated_at_idx" ON "presets" USING btree ("updated_at");
  CREATE INDEX "presets_created_at_idx" ON "presets" USING btree ("created_at");
  CREATE INDEX "users_sessions_order_idx" ON "users_sessions" USING btree ("_order");
  CREATE INDEX "users_sessions_parent_id_idx" ON "users_sessions" USING btree ("_parent_id");
  CREATE INDEX "users_updated_at_idx" ON "users" USING btree ("updated_at");
  CREATE INDEX "users_created_at_idx" ON "users" USING btree ("created_at");
  CREATE UNIQUE INDEX "users_email_idx" ON "users" USING btree ("email");
  CREATE UNIQUE INDEX "payload_kv_key_idx" ON "payload_kv" USING btree ("key");
  CREATE INDEX "payload_jobs_log_order_idx" ON "payload_jobs_log" USING btree ("_order");
  CREATE INDEX "payload_jobs_log_parent_id_idx" ON "payload_jobs_log" USING btree ("_parent_id");
  CREATE INDEX "payload_jobs_completed_at_idx" ON "payload_jobs" USING btree ("completed_at");
  CREATE INDEX "payload_jobs_total_tried_idx" ON "payload_jobs" USING btree ("total_tried");
  CREATE INDEX "payload_jobs_has_error_idx" ON "payload_jobs" USING btree ("has_error");
  CREATE INDEX "payload_jobs_task_slug_idx" ON "payload_jobs" USING btree ("task_slug");
  CREATE INDEX "payload_jobs_queue_idx" ON "payload_jobs" USING btree ("queue");
  CREATE INDEX "payload_jobs_wait_until_idx" ON "payload_jobs" USING btree ("wait_until");
  CREATE INDEX "payload_jobs_processing_idx" ON "payload_jobs" USING btree ("processing");
  CREATE INDEX "payload_jobs_updated_at_idx" ON "payload_jobs" USING btree ("updated_at");
  CREATE INDEX "payload_jobs_created_at_idx" ON "payload_jobs" USING btree ("created_at");
  CREATE INDEX "payload_locked_documents_global_slug_idx" ON "payload_locked_documents" USING btree ("global_slug");
  CREATE INDEX "payload_locked_documents_updated_at_idx" ON "payload_locked_documents" USING btree ("updated_at");
  CREATE INDEX "payload_locked_documents_created_at_idx" ON "payload_locked_documents" USING btree ("created_at");
  CREATE INDEX "payload_locked_documents_rels_order_idx" ON "payload_locked_documents_rels" USING btree ("order");
  CREATE INDEX "payload_locked_documents_rels_parent_idx" ON "payload_locked_documents_rels" USING btree ("parent_id");
  CREATE INDEX "payload_locked_documents_rels_path_idx" ON "payload_locked_documents_rels" USING btree ("path");
  CREATE INDEX "payload_locked_documents_rels_pages_id_idx" ON "payload_locked_documents_rels" USING btree ("pages_id");
  CREATE INDEX "payload_locked_documents_rels_posts_id_idx" ON "payload_locked_documents_rels" USING btree ("posts_id");
  CREATE INDEX "payload_locked_documents_rels_media_id_idx" ON "payload_locked_documents_rels" USING btree ("media_id");
  CREATE INDEX "payload_locked_documents_rels_campaigns_id_idx" ON "payload_locked_documents_rels" USING btree ("campaigns_id");
  CREATE INDEX "payload_locked_documents_rels_presets_id_idx" ON "payload_locked_documents_rels" USING btree ("presets_id");
  CREATE INDEX "payload_locked_documents_rels_users_id_idx" ON "payload_locked_documents_rels" USING btree ("users_id");
  CREATE INDEX "payload_preferences_key_idx" ON "payload_preferences" USING btree ("key");
  CREATE INDEX "payload_preferences_updated_at_idx" ON "payload_preferences" USING btree ("updated_at");
  CREATE INDEX "payload_preferences_created_at_idx" ON "payload_preferences" USING btree ("created_at");
  CREATE INDEX "payload_preferences_rels_order_idx" ON "payload_preferences_rels" USING btree ("order");
  CREATE INDEX "payload_preferences_rels_parent_idx" ON "payload_preferences_rels" USING btree ("parent_id");
  CREATE INDEX "payload_preferences_rels_path_idx" ON "payload_preferences_rels" USING btree ("path");
  CREATE INDEX "payload_preferences_rels_users_id_idx" ON "payload_preferences_rels" USING btree ("users_id");
  CREATE INDEX "payload_migrations_updated_at_idx" ON "payload_migrations" USING btree ("updated_at");
  CREATE INDEX "payload_migrations_created_at_idx" ON "payload_migrations" USING btree ("created_at");
  CREATE INDEX "site_settings_socials_order_idx" ON "site_settings_socials" USING btree ("_order");
  CREATE INDEX "site_settings_socials_parent_id_idx" ON "site_settings_socials" USING btree ("_parent_id");
  CREATE INDEX "site_settings_nav_children_order_idx" ON "site_settings_nav_children" USING btree ("_order");
  CREATE INDEX "site_settings_nav_children_parent_id_idx" ON "site_settings_nav_children" USING btree ("_parent_id");
  CREATE INDEX "site_settings_nav_order_idx" ON "site_settings_nav" USING btree ("_order");
  CREATE INDEX "site_settings_nav_parent_id_idx" ON "site_settings_nav" USING btree ("_parent_id");
  CREATE INDEX "site_settings_footer_links_company_order_idx" ON "site_settings_footer_links_company" USING btree ("_order");
  CREATE INDEX "site_settings_footer_links_company_parent_id_idx" ON "site_settings_footer_links_company" USING btree ("_parent_id");
  CREATE INDEX "site_settings_footer_links_resources_order_idx" ON "site_settings_footer_links_resources" USING btree ("_order");
  CREATE INDEX "site_settings_footer_links_resources_parent_id_idx" ON "site_settings_footer_links_resources" USING btree ("_parent_id");
  CREATE INDEX "site_settings_footer_links_legal_order_idx" ON "site_settings_footer_links_legal" USING btree ("_order");
  CREATE INDEX "site_settings_footer_links_legal_parent_id_idx" ON "site_settings_footer_links_legal" USING btree ("_parent_id");
  CREATE INDEX "site_settings_preset_idx" ON "site_settings" USING btree ("preset_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "pages_blocks_hero_slides" CASCADE;
  DROP TABLE "pages_blocks_hero" CASCADE;
  DROP TABLE "pages_blocks_features_items_bullets" CASCADE;
  DROP TABLE "pages_blocks_features_items" CASCADE;
  DROP TABLE "pages_blocks_features" CASCADE;
  DROP TABLE "pages_blocks_stats_items" CASCADE;
  DROP TABLE "pages_blocks_stats" CASCADE;
  DROP TABLE "pages_blocks_testimonials_items" CASCADE;
  DROP TABLE "pages_blocks_testimonials" CASCADE;
  DROP TABLE "pages_blocks_cta" CASCADE;
  DROP TABLE "pages_blocks_rich_text" CASCADE;
  DROP TABLE "pages_blocks_team_items" CASCADE;
  DROP TABLE "pages_blocks_team" CASCADE;
  DROP TABLE "pages_blocks_faq_items" CASCADE;
  DROP TABLE "pages_blocks_faq" CASCADE;
  DROP TABLE "pages_blocks_contact" CASCADE;
  DROP TABLE "pages_blocks_image_banner" CASCADE;
  DROP TABLE "pages" CASCADE;
  DROP TABLE "_pages_v_blocks_hero_slides" CASCADE;
  DROP TABLE "_pages_v_blocks_hero" CASCADE;
  DROP TABLE "_pages_v_blocks_features_items_bullets" CASCADE;
  DROP TABLE "_pages_v_blocks_features_items" CASCADE;
  DROP TABLE "_pages_v_blocks_features" CASCADE;
  DROP TABLE "_pages_v_blocks_stats_items" CASCADE;
  DROP TABLE "_pages_v_blocks_stats" CASCADE;
  DROP TABLE "_pages_v_blocks_testimonials_items" CASCADE;
  DROP TABLE "_pages_v_blocks_testimonials" CASCADE;
  DROP TABLE "_pages_v_blocks_cta" CASCADE;
  DROP TABLE "_pages_v_blocks_rich_text" CASCADE;
  DROP TABLE "_pages_v_blocks_team_items" CASCADE;
  DROP TABLE "_pages_v_blocks_team" CASCADE;
  DROP TABLE "_pages_v_blocks_faq_items" CASCADE;
  DROP TABLE "_pages_v_blocks_faq" CASCADE;
  DROP TABLE "_pages_v_blocks_contact" CASCADE;
  DROP TABLE "_pages_v_blocks_image_banner" CASCADE;
  DROP TABLE "_pages_v" CASCADE;
  DROP TABLE "posts" CASCADE;
  DROP TABLE "_posts_v" CASCADE;
  DROP TABLE "media" CASCADE;
  DROP TABLE "campaigns" CASCADE;
  DROP TABLE "presets" CASCADE;
  DROP TABLE "users_sessions" CASCADE;
  DROP TABLE "users" CASCADE;
  DROP TABLE "payload_kv" CASCADE;
  DROP TABLE "payload_jobs_log" CASCADE;
  DROP TABLE "payload_jobs" CASCADE;
  DROP TABLE "payload_locked_documents" CASCADE;
  DROP TABLE "payload_locked_documents_rels" CASCADE;
  DROP TABLE "payload_preferences" CASCADE;
  DROP TABLE "payload_preferences_rels" CASCADE;
  DROP TABLE "payload_migrations" CASCADE;
  DROP TABLE "site_settings_socials" CASCADE;
  DROP TABLE "site_settings_nav_children" CASCADE;
  DROP TABLE "site_settings_nav" CASCADE;
  DROP TABLE "site_settings_footer_links_company" CASCADE;
  DROP TABLE "site_settings_footer_links_resources" CASCADE;
  DROP TABLE "site_settings_footer_links_legal" CASCADE;
  DROP TABLE "site_settings" CASCADE;
  DROP TYPE "public"."enum_pages_blocks_hero_variant";
  DROP TYPE "public"."enum_pages_blocks_hero_text_position";
  DROP TYPE "public"."enum_pages_blocks_hero_height";
  DROP TYPE "public"."enum_pages_blocks_hero_settings_background";
  DROP TYPE "public"."enum_pages_blocks_hero_settings_spacing";
  DROP TYPE "public"."enum_pages_blocks_hero_settings_animation";
  DROP TYPE "public"."enum_pages_blocks_features_variant";
  DROP TYPE "public"."enum_pages_blocks_features_columns";
  DROP TYPE "public"."enum_pages_blocks_features_settings_background";
  DROP TYPE "public"."enum_pages_blocks_features_settings_spacing";
  DROP TYPE "public"."enum_pages_blocks_features_settings_animation";
  DROP TYPE "public"."enum_pages_blocks_stats_variant";
  DROP TYPE "public"."enum_pages_blocks_stats_settings_background";
  DROP TYPE "public"."enum_pages_blocks_stats_settings_spacing";
  DROP TYPE "public"."enum_pages_blocks_stats_settings_animation";
  DROP TYPE "public"."enum_pages_blocks_testimonials_variant";
  DROP TYPE "public"."enum_pages_blocks_testimonials_settings_background";
  DROP TYPE "public"."enum_pages_blocks_testimonials_settings_spacing";
  DROP TYPE "public"."enum_pages_blocks_testimonials_settings_animation";
  DROP TYPE "public"."enum_pages_blocks_cta_variant";
  DROP TYPE "public"."enum_pages_blocks_cta_settings_background";
  DROP TYPE "public"."enum_pages_blocks_cta_settings_spacing";
  DROP TYPE "public"."enum_pages_blocks_cta_settings_animation";
  DROP TYPE "public"."enum_pages_blocks_rich_text_variant";
  DROP TYPE "public"."enum_pages_blocks_rich_text_settings_background";
  DROP TYPE "public"."enum_pages_blocks_rich_text_settings_spacing";
  DROP TYPE "public"."enum_pages_blocks_rich_text_settings_animation";
  DROP TYPE "public"."enum_pages_blocks_team_variant";
  DROP TYPE "public"."enum_pages_blocks_team_settings_background";
  DROP TYPE "public"."enum_pages_blocks_team_settings_spacing";
  DROP TYPE "public"."enum_pages_blocks_team_settings_animation";
  DROP TYPE "public"."enum_pages_blocks_faq_variant";
  DROP TYPE "public"."enum_pages_blocks_faq_settings_background";
  DROP TYPE "public"."enum_pages_blocks_faq_settings_spacing";
  DROP TYPE "public"."enum_pages_blocks_faq_settings_animation";
  DROP TYPE "public"."enum_pages_blocks_contact_variant";
  DROP TYPE "public"."enum_pages_blocks_contact_settings_background";
  DROP TYPE "public"."enum_pages_blocks_contact_settings_spacing";
  DROP TYPE "public"."enum_pages_blocks_contact_settings_animation";
  DROP TYPE "public"."enum_pages_blocks_image_banner_variant";
  DROP TYPE "public"."enum_pages_blocks_image_banner_settings_background";
  DROP TYPE "public"."enum_pages_blocks_image_banner_settings_spacing";
  DROP TYPE "public"."enum_pages_blocks_image_banner_settings_animation";
  DROP TYPE "public"."enum_pages_status";
  DROP TYPE "public"."enum__pages_v_blocks_hero_variant";
  DROP TYPE "public"."enum__pages_v_blocks_hero_text_position";
  DROP TYPE "public"."enum__pages_v_blocks_hero_height";
  DROP TYPE "public"."enum__pages_v_blocks_hero_settings_background";
  DROP TYPE "public"."enum__pages_v_blocks_hero_settings_spacing";
  DROP TYPE "public"."enum__pages_v_blocks_hero_settings_animation";
  DROP TYPE "public"."enum__pages_v_blocks_features_variant";
  DROP TYPE "public"."enum__pages_v_blocks_features_columns";
  DROP TYPE "public"."enum__pages_v_blocks_features_settings_background";
  DROP TYPE "public"."enum__pages_v_blocks_features_settings_spacing";
  DROP TYPE "public"."enum__pages_v_blocks_features_settings_animation";
  DROP TYPE "public"."enum__pages_v_blocks_stats_variant";
  DROP TYPE "public"."enum__pages_v_blocks_stats_settings_background";
  DROP TYPE "public"."enum__pages_v_blocks_stats_settings_spacing";
  DROP TYPE "public"."enum__pages_v_blocks_stats_settings_animation";
  DROP TYPE "public"."enum__pages_v_blocks_testimonials_variant";
  DROP TYPE "public"."enum__pages_v_blocks_testimonials_settings_background";
  DROP TYPE "public"."enum__pages_v_blocks_testimonials_settings_spacing";
  DROP TYPE "public"."enum__pages_v_blocks_testimonials_settings_animation";
  DROP TYPE "public"."enum__pages_v_blocks_cta_variant";
  DROP TYPE "public"."enum__pages_v_blocks_cta_settings_background";
  DROP TYPE "public"."enum__pages_v_blocks_cta_settings_spacing";
  DROP TYPE "public"."enum__pages_v_blocks_cta_settings_animation";
  DROP TYPE "public"."enum__pages_v_blocks_rich_text_variant";
  DROP TYPE "public"."enum__pages_v_blocks_rich_text_settings_background";
  DROP TYPE "public"."enum__pages_v_blocks_rich_text_settings_spacing";
  DROP TYPE "public"."enum__pages_v_blocks_rich_text_settings_animation";
  DROP TYPE "public"."enum__pages_v_blocks_team_variant";
  DROP TYPE "public"."enum__pages_v_blocks_team_settings_background";
  DROP TYPE "public"."enum__pages_v_blocks_team_settings_spacing";
  DROP TYPE "public"."enum__pages_v_blocks_team_settings_animation";
  DROP TYPE "public"."enum__pages_v_blocks_faq_variant";
  DROP TYPE "public"."enum__pages_v_blocks_faq_settings_background";
  DROP TYPE "public"."enum__pages_v_blocks_faq_settings_spacing";
  DROP TYPE "public"."enum__pages_v_blocks_faq_settings_animation";
  DROP TYPE "public"."enum__pages_v_blocks_contact_variant";
  DROP TYPE "public"."enum__pages_v_blocks_contact_settings_background";
  DROP TYPE "public"."enum__pages_v_blocks_contact_settings_spacing";
  DROP TYPE "public"."enum__pages_v_blocks_contact_settings_animation";
  DROP TYPE "public"."enum__pages_v_blocks_image_banner_variant";
  DROP TYPE "public"."enum__pages_v_blocks_image_banner_settings_background";
  DROP TYPE "public"."enum__pages_v_blocks_image_banner_settings_spacing";
  DROP TYPE "public"."enum__pages_v_blocks_image_banner_settings_animation";
  DROP TYPE "public"."enum__pages_v_version_status";
  DROP TYPE "public"."enum_posts_status";
  DROP TYPE "public"."enum__posts_v_version_status";
  DROP TYPE "public"."enum_campaigns_status";
  DROP TYPE "public"."enum_campaigns_decoration";
  DROP TYPE "public"."enum_campaigns_theme_fonts_heading";
  DROP TYPE "public"."enum_campaigns_theme_fonts_body";
  DROP TYPE "public"."enum_campaigns_theme_radius";
  DROP TYPE "public"."enum_campaigns_theme_spacing";
  DROP TYPE "public"."enum_campaigns_theme_button_style";
  DROP TYPE "public"."enum_campaigns_theme_motion";
  DROP TYPE "public"."enum_presets_header";
  DROP TYPE "public"."enum_presets_footer";
  DROP TYPE "public"."enum_presets_navbar_mobile_menu";
  DROP TYPE "public"."enum_presets_theme_fonts_heading";
  DROP TYPE "public"."enum_presets_theme_fonts_body";
  DROP TYPE "public"."enum_presets_theme_radius";
  DROP TYPE "public"."enum_presets_theme_spacing";
  DROP TYPE "public"."enum_presets_theme_button_style";
  DROP TYPE "public"."enum_presets_theme_motion";
  DROP TYPE "public"."enum_users_role";
  DROP TYPE "public"."enum_payload_jobs_log_task_slug";
  DROP TYPE "public"."enum_payload_jobs_log_state";
  DROP TYPE "public"."enum_payload_jobs_task_slug";
  DROP TYPE "public"."enum_site_settings_header";
  DROP TYPE "public"."enum_site_settings_footer";
  DROP TYPE "public"."enum_site_settings_navbar_transparent";
  DROP TYPE "public"."enum_site_settings_navbar_sticky";
  DROP TYPE "public"."enum_site_settings_navbar_shrink_on_scroll";
  DROP TYPE "public"."enum_site_settings_navbar_top_bar";
  DROP TYPE "public"."enum_site_settings_navbar_mobile_menu";
  DROP TYPE "public"."enum_site_settings_theme_overrides_fonts_heading";
  DROP TYPE "public"."enum_site_settings_theme_overrides_fonts_body";
  DROP TYPE "public"."enum_site_settings_theme_overrides_radius";
  DROP TYPE "public"."enum_site_settings_theme_overrides_spacing";
  DROP TYPE "public"."enum_site_settings_theme_overrides_button_style";
  DROP TYPE "public"."enum_site_settings_theme_overrides_motion";`)
}

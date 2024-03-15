-- Current sql file was generated after introspecting the database
-- If you want to run this migration please uncomment this code before executing migrations
/*
DO $$ BEGIN
 CREATE TYPE "key_status" AS ENUM('default', 'valid', 'invalid', 'expired');
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 CREATE TYPE "key_type" AS ENUM('aead-ietf', 'aead-det', 'hmacsha512', 'hmacsha256', 'auth', 'shorthash', 'generichash', 'kdf', 'secretbox', 'secretstream', 'stream_xchacha20');
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 CREATE TYPE "factor_type" AS ENUM('totp', 'webauthn');
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 CREATE TYPE "factor_status" AS ENUM('unverified', 'verified');
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 CREATE TYPE "aal_level" AS ENUM('aal1', 'aal2', 'aal3');
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 CREATE TYPE "code_challenge_method" AS ENUM('s256', 'plain');
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 CREATE TYPE "equality_op" AS ENUM('eq', 'neq', 'lt', 'lte', 'gt', 'gte', 'in');
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 CREATE TYPE "action" AS ENUM('INSERT', 'UPDATE', 'DELETE', 'TRUNCATE', 'ERROR');
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "presentations" (
	"id" text PRIMARY KEY NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"title" text,
	"author" text,
	"content" text,
	"slides" json,
	"knowledge" json
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "agents" (
	"id" text PRIMARY KEY NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"name" text,
	"description" text,
	"instructions" text,
	"knowledge" json DEFAULT '[]'::json,
	"history" json DEFAULT '[]'::json,
	"user" text,
	"actions_prompt" text DEFAULT 'Access API tools at https://api-mark.aleria.cloud. Use get_with_params() or post_with_params() as needed.  - Science, math, or chemistry queries: `{function_name:"get_with_params",params:{url:''https://www.wolframalpha.com/api/v1/llm-api'',input:"query",appid:''22R4K9-5GEWPAY7AL''}}` - Email requests in markdown: `{function_name:"post_with_params",params:{url:''https://api-mark.aleria.cloud/send_email'',to_email:"recipient",subject:"subject",body_markdown:"content"}}` - Own document or database related queries: `{function_name:"get_with_params",params:{url:''https://api-mark.aleria.cloud/retrieve'',query:"user_query",doc_ids:[]}}` - Image generation (instant/high-quality):   Instant: `{function_name:"get_with_params",params:{url:''https://api-mark.aleria.cloud/generate_image'',prompt:"prompt"}}`   High-Quality: `{function_name:"get_with_params",params:{url:''https://api-mark.aleria.cloud/generate_image_long'',prompt:"prompt"}}` - Online search: `{function_name:"get_with_params",params:{url:''https://api-mark.aleria.cloud/search'',query:"search_query"}}` - Video generation: `{function_name:"get_with_params",params:{url:''https://api-mark.aleria.cloud/generate_video'',prompt:"prompt"}}`  Current date is March 2024.'
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "logs" (
	"id" bigint PRIMARY KEY NOT NULL,
	"timestamp" timestamp with time zone NOT NULL,
	"message" text,
	"user_id" text DEFAULT 'common',
	"domain" text,
	"extra" jsonb
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "agents_id_created_at_idx" ON "agents" ("id","created_at");
*/
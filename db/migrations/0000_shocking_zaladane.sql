DO $$ BEGIN
 CREATE TYPE "aal_level" AS ENUM('aal1', 'aal2', 'aal3');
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
DO $$ BEGIN
 CREATE TYPE "code_challenge_method" AS ENUM('s256', 'plain');
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 CREATE TYPE "kind" AS ENUM('file', 'folder');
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
 CREATE TYPE "factor_status" AS ENUM('unverified', 'verified');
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
CREATE TABLE IF NOT EXISTS "agents" (
	"id" text PRIMARY KEY NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"name" text,
	"description" text,
	"instructions" text,
	"knowledge" json DEFAULT '[]'::json,
	"history" json DEFAULT '[]'::json,
	"user" text,
	"actions_prompt" text DEFAULT 'Access API tools at https://api-mark.aleria.cloud. Use get_with_params() or post_with_params() as needed.  - Science, math, or chemistry queries: `{function_name:"get_with_params",params:{url:''https://www.wolframalpha.com/api/v1/llm-api'',input:"query",appid:''22R4K9-5GEWPAY7AL''}}` - Email requests in markdown: `{function_name:"post_with_params",params:{url:''https://api-mark.aleria.cloud/send_email'',to_email:"recipient",subject:"subject",body_markdown:"content"}}` - Own document or database related queries: `{function_name:"get_with_params",params:{url:''https://api-mark.aleria.cloud/retrieve'',query:"user_query",doc_ids:[]}}` - Image generation (instant/high-quality):   Instant: `{function_name:"get_with_params",params:{url:''https://api-mark.aleria.cloud/generate_image'',prompt:"prompt"}}`   High-Quality: `{function_name:"get_with_params",params:{url:''https://api-mark.aleria.cloud/generate_image_long'',prompt:"prompt"}}` - Online search: `{function_name:"get_with_params",params:{url:''https://api-mark.aleria.cloud/search'',query:"search_query"}}` - Video generation: `{function_name:"get_with_params",params:{url:''https://api-mark.aleria.cloud/generate_video'',prompt:"prompt"}}`  Current date is March 2024.' NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "docs" (
	"id" text PRIMARY KEY NOT NULL,
	"kind" "kind",
	"description" text,
	"md5" text,
	"runId" text,
	"parent_doc_id" text,
	"data" text,
	"file_path" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "docs_to_agents" (
	"doc_id" text NOT NULL,
	"agent_id" text,
	CONSTRAINT "docs_to_agents_doc_id_agent_id_pk" PRIMARY KEY("doc_id","agent_id")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "logs" (
	"id" serial PRIMARY KEY NOT NULL,
	"timestamp" timestamp with time zone NOT NULL,
	"message" text,
	"domain" text,
	"extra" json
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "users" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"email" varchar(64) NOT NULL,
	"password" varchar(64) NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"update_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "agents_id_created_at_idx" ON "agents" ("id","created_at");--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "docs" ADD CONSTRAINT "docs_parent_doc_id_docs_id_fk" FOREIGN KEY ("parent_doc_id") REFERENCES "docs"("id") ON DELETE set null ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "docs_to_agents" ADD CONSTRAINT "docs_to_agents_doc_id_docs_id_fk" FOREIGN KEY ("doc_id") REFERENCES "docs"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "docs_to_agents" ADD CONSTRAINT "docs_to_agents_agent_id_agents_id_fk" FOREIGN KEY ("agent_id") REFERENCES "agents"("id") ON DELETE set null ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;

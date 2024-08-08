DO $$ BEGIN
 CREATE TYPE "public"."chat_kind" AS ENUM('dataroom', 'meeting', 'workspace', 'notes');
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 CREATE TYPE "public"."user_role" AS ENUM('whitelisted', 'owner', 'member');
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "docs_to_chats" (
	"doc_id" text NOT NULL,
	"chat_id" text NOT NULL,
	CONSTRAINT "docs_to_chats_doc_id_chat_id_pk" PRIMARY KEY("doc_id","chat_id")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "teams" (
	"id" text PRIMARY KEY NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"name" text,
	"ownerId" uuid NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "users_to_chats" (
	"user_id" uuid NOT NULL,
	"chat_id" text NOT NULL,
	CONSTRAINT "users_to_chats_user_id_chat_id_pk" PRIMARY KEY("user_id","chat_id")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "users_to_teams" (
	"user_id" uuid NOT NULL,
	"team_id" varchar(64) NOT NULL,
	CONSTRAINT "users_to_teams_user_id_team_id_pk" PRIMARY KEY("user_id","team_id")
);
--> statement-breakpoint
DROP TABLE "agents_settings";--> statement-breakpoint
ALTER TABLE "agents" RENAME TO "chats";--> statement-breakpoint
ALTER TABLE "events" RENAME COLUMN "agent_id" TO "chat_id";--> statement-breakpoint
ALTER TABLE "chunks" RENAME COLUMN "agent_id" TO "chat_id";--> statement-breakpoint
ALTER TABLE "messages" RENAME COLUMN "agent_id" TO "chat_id";--> statement-breakpoint
ALTER TABLE "workspaces" RENAME COLUMN "agent_id" TO "chat_id";--> statement-breakpoint
ALTER TABLE "events" DROP CONSTRAINT "events_agent_id_agents_id_fk";
--> statement-breakpoint
ALTER TABLE "chats" ADD COLUMN "chat_kind" "chat_kind";--> statement-breakpoint
ALTER TABLE "chats" ADD COLUMN "is_pinned" boolean DEFAULT false;--> statement-breakpoint
ALTER TABLE "messages" ADD COLUMN "team_id" text;--> statement-breakpoint
ALTER TABLE "workspaces" ADD COLUMN "public" boolean DEFAULT false;--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "docs_to_chats" ADD CONSTRAINT "docs_to_chats_doc_id_docs_id_fk" FOREIGN KEY ("doc_id") REFERENCES "public"."docs"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "docs_to_chats" ADD CONSTRAINT "docs_to_chats_chat_id_chats_id_fk" FOREIGN KEY ("chat_id") REFERENCES "public"."chats"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "teams" ADD CONSTRAINT "teams_ownerId_users_id_fk" FOREIGN KEY ("ownerId") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "users_to_chats" ADD CONSTRAINT "users_to_chats_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "users_to_chats" ADD CONSTRAINT "users_to_chats_chat_id_chats_id_fk" FOREIGN KEY ("chat_id") REFERENCES "public"."chats"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "users_to_teams" ADD CONSTRAINT "users_to_teams_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "users_to_teams" ADD CONSTRAINT "users_to_teams_team_id_teams_id_fk" FOREIGN KEY ("team_id") REFERENCES "public"."teams"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "events" ADD CONSTRAINT "events_chat_id_chats_id_fk" FOREIGN KEY ("chat_id") REFERENCES "public"."chats"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
ALTER TABLE "chats" DROP COLUMN IF EXISTS "instructions";--> statement-breakpoint
ALTER TABLE "chats" DROP COLUMN IF EXISTS "agent_kind";
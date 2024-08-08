CREATE TABLE IF NOT EXISTS "steps" (
	"id" text PRIMARY KEY NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"name" text NOT NULL,
	"details" text NOT NULL,
	"result" text,
	"completed" boolean DEFAULT false NOT NULL,
	"order" integer NOT NULL,
	"workspace_id" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "strategies" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" uuid,
	"plan" jsonb NOT NULL,
	"name" text NOT NULL,
	"prompt" text NOT NULL
);
--> statement-breakpoint
DROP TABLE "docs_to_events";--> statement-breakpoint
DROP TABLE "docs_to_workspaces";--> statement-breakpoint
DROP TABLE "workspaceStrategies";--> statement-breakpoint
DROP TABLE "workspaces_to_agents";--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "steps" ADD CONSTRAINT "steps_workspace_id_workspaces_id_fk" FOREIGN KEY ("workspace_id") REFERENCES "public"."workspaces"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "strategies" ADD CONSTRAINT "strategies_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
ALTER TABLE "workspaces" DROP COLUMN IF EXISTS "plan";
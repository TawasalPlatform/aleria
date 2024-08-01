ALTER TABLE "docs_to_agents" DROP CONSTRAINT "docs_to_agents_agent_id_agents_id_fk";
--> statement-breakpoint
ALTER TABLE "docs_to_workspaces" DROP CONSTRAINT "docs_to_workspaces_workspace_id_workspaces_id_fk";
--> statement-breakpoint
ALTER TABLE "users_to_agents" DROP CONSTRAINT "users_to_agents_agent_id_agents_id_fk";
--> statement-breakpoint
ALTER TABLE "workspaces_to_agents" DROP CONSTRAINT "workspaces_to_agents_agent_id_agents_id_fk";
--> statement-breakpoint
ALTER TABLE "workspaces_to_users" DROP CONSTRAINT "workspaces_to_users_user_id_users_id_fk";
--> statement-breakpoint
ALTER TABLE "docs_to_agents" ALTER COLUMN "agent_id" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "docs_to_workspaces" ALTER COLUMN "workspace_id" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "users_to_agents" ALTER COLUMN "agent_id" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "workspaces_to_agents" ALTER COLUMN "agent_id" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "workspaces_to_users" ALTER COLUMN "user_id" SET NOT NULL;--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "docs_to_agents" ADD CONSTRAINT "docs_to_agents_agent_id_agents_id_fk" FOREIGN KEY ("agent_id") REFERENCES "public"."agents"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "docs_to_workspaces" ADD CONSTRAINT "docs_to_workspaces_workspace_id_workspaces_id_fk" FOREIGN KEY ("workspace_id") REFERENCES "public"."workspaces"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "users_to_agents" ADD CONSTRAINT "users_to_agents_agent_id_agents_id_fk" FOREIGN KEY ("agent_id") REFERENCES "public"."agents"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "workspaces_to_agents" ADD CONSTRAINT "workspaces_to_agents_agent_id_agents_id_fk" FOREIGN KEY ("agent_id") REFERENCES "public"."agents"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "workspaces_to_users" ADD CONSTRAINT "workspaces_to_users_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;

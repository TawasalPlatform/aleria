ALTER TABLE "agents_settings" RENAME COLUMN "agent_id" TO "id";--> statement-breakpoint
ALTER TABLE "agents_settings" DROP CONSTRAINT "agents_settings_agent_id_agents_id_fk";
--> statement-breakpoint
ALTER TABLE "agents_settings" ALTER COLUMN "id" SET NOT NULL;--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "agents_settings" ADD CONSTRAINT "agents_settings_id_agents_id_fk" FOREIGN KEY ("id") REFERENCES "agents"("id") ON DELETE set null ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;

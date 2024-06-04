CREATE TABLE IF NOT EXISTS "users_to_agents" (
	"user_id" uuid NOT NULL,
	"agent_id" text,
	CONSTRAINT "users_to_agents_user_id_agent_id_pk" PRIMARY KEY("user_id","agent_id")
);
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "users_to_agents" ADD CONSTRAINT "users_to_agents_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "users_to_agents" ADD CONSTRAINT "users_to_agents_agent_id_agents_id_fk" FOREIGN KEY ("agent_id") REFERENCES "agents"("id") ON DELETE set null ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;

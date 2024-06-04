ALTER TABLE "agents_widgets" ADD COLUMN "content" text;--> statement-breakpoint
ALTER TABLE "agents_widgets" ADD COLUMN "agent_id" text;--> statement-breakpoint
ALTER TABLE "agents_widgets" DROP COLUMN IF EXISTS "message_id";
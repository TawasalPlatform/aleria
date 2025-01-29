ALTER TABLE "docs" ADD COLUMN "size" integer;--> statement-breakpoint
ALTER TABLE "messages" ADD COLUMN "retries" integer DEFAULT 0;--> statement-breakpoint
ALTER TABLE "teams" ADD COLUMN "invite_token" text;--> statement-breakpoint
ALTER TABLE "user_settings" ADD COLUMN "messages_used" integer DEFAULT 0;--> statement-breakpoint
ALTER TABLE "user_settings" ADD COLUMN "storage_used" integer DEFAULT 0;
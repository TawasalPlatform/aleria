ALTER TYPE "status" ADD VALUE 'planning';--> statement-breakpoint
ALTER TABLE "user_settings" ADD PRIMARY KEY ("user_id");--> statement-breakpoint
ALTER TABLE "user_settings" ADD COLUMN "model" text;
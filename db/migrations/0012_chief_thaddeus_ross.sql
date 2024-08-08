ALTER TABLE "workspaces" ADD COLUMN "result" text;--> statement-breakpoint
ALTER TABLE "steps" DROP COLUMN IF EXISTS "result";
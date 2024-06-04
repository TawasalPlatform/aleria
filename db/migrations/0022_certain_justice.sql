ALTER TABLE "docs" ADD COLUMN "version_id" text;--> statement-breakpoint
ALTER TABLE "docs_to_agents" DROP COLUMN IF EXISTS "is_active";
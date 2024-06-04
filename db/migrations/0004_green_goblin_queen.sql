ALTER TABLE "docs" RENAME COLUMN "data" TO "summary";--> statement-breakpoint
ALTER TABLE "docs" ADD COLUMN "agentId" text;
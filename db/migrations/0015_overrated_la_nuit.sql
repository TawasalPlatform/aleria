ALTER TABLE "docs" RENAME COLUMN "runId" TO "run_id";--> statement-breakpoint
ALTER TABLE "docs" RENAME COLUMN "file_path" TO "path";--> statement-breakpoint
ALTER TABLE "docs" RENAME COLUMN "link" TO "minio_path";
ALTER TABLE "users" RENAME COLUMN "update_at" TO "updated_at";--> statement-breakpoint
ALTER TABLE "users" ADD CONSTRAINT "users_email_unique" UNIQUE("email");
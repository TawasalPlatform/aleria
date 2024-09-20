DO $$ BEGIN
 CREATE TYPE "public"."attendee_status" AS ENUM('invited', 'accepted', 'declined');
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
ALTER TABLE "attendees" ALTER COLUMN "status" SET DATA TYPE attendee_status;--> statement-breakpoint
ALTER TABLE "attendees" ALTER COLUMN "status" DROP NOT NULL;
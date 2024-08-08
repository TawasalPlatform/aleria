DO $$ BEGIN
 CREATE TYPE "public"."agent_kind" AS ENUM('dataroom', 'meeting', 'workspace');
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
ALTER TABLE "docs_to_events" DROP CONSTRAINT "docs_to_events_event_id_events_id_fk";
--> statement-breakpoint
ALTER TABLE "events_to_attendees" DROP CONSTRAINT "events_to_attendees_attendee_id_attendees_id_fk";
--> statement-breakpoint
ALTER TABLE "docs_to_events" ALTER COLUMN "event_id" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "events_to_attendees" ALTER COLUMN "attendee_id" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "agents" ADD COLUMN "agent_kind" "agent_kind";--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "docs_to_events" ADD CONSTRAINT "docs_to_events_event_id_events_id_fk" FOREIGN KEY ("event_id") REFERENCES "public"."events"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "events_to_attendees" ADD CONSTRAINT "events_to_attendees_attendee_id_attendees_id_fk" FOREIGN KEY ("attendee_id") REFERENCES "public"."attendees"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
ALTER TABLE "agents" DROP COLUMN IF EXISTS "description";
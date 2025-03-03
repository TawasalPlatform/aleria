--> statement-breakpoint
ALTER TABLE "subscriptions" ADD COLUMN "upgrade_requested" boolean DEFAULT false;--> statement-breakpoint
ALTER TABLE "user_settings" ADD COLUMN "limit_renewal_at" timestamp with time zone;--> statement-breakpoint

--> statement-breakpoint
ALTER TABLE "user_settings" DROP COLUMN IF EXISTS "menus";--> statement-breakpoint
ALTER TABLE "user_settings" DROP COLUMN IF EXISTS "voice_activated";
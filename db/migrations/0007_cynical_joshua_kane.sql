DO $$ BEGIN
 CREATE TYPE "public"."chat_role" AS ENUM('read', 'chat');
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
ALTER TABLE "chats" ADD COLUMN "invite_token" text;--> statement-breakpoint
ALTER TABLE "users_to_chats" ADD COLUMN "role" "chat_role" DEFAULT 'read' NOT NULL;

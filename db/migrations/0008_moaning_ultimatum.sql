--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "email_integrations" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" uuid NOT NULL,
	"token" text NOT NULL,
	"service" text,
	"email" text NOT NULL,
	CONSTRAINT "email_integrations_user_id_email_unique" UNIQUE("user_id","email")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "embeddings" (
	"id" text PRIMARY KEY NOT NULL,
	"embedding" jsonb NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "messages_to_embeddings" (
	"message_id" text NOT NULL,
	"embedding_id" text NOT NULL,
	CONSTRAINT "messages_to_embeddings_message_id_embedding_id_pk" PRIMARY KEY("message_id","embedding_id")
);
--> statement-breakpoint
ALTER TABLE "chats" ALTER COLUMN "chat_kind" SET DATA TYPE text;--> statement-breakpoint
ALTER TABLE "docs" ALTER COLUMN "kind" SET DATA TYPE text;--> statement-breakpoint
ALTER TABLE "workspaces" ALTER COLUMN "status" SET DATA TYPE text;--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "email_integrations" ADD CONSTRAINT "email_integrations_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "messages_to_embeddings" ADD CONSTRAINT "messages_to_embeddings_message_id_messages_id_fk" FOREIGN KEY ("message_id") REFERENCES "public"."messages"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "messages_to_embeddings" ADD CONSTRAINT "messages_to_embeddings_embedding_id_embeddings_id_fk" FOREIGN KEY ("embedding_id") REFERENCES "public"."embeddings"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
ALTER TABLE "attendees" DROP COLUMN IF EXISTS "status";--> statement-breakpoint

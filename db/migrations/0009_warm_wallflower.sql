CREATE TABLE IF NOT EXISTS "push_tokens" (
	"token" text NOT NULL,
	"device_id" text NOT NULL,
	"platform" text NOT NULL,
	"user_id" uuid NOT NULL,
	CONSTRAINT "pushTokensUnique" UNIQUE("token","device_id","user_id")
);
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "push_tokens" ADD CONSTRAINT "push_tokens_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "pushTokensUserIdIndex" ON "push_tokens" USING btree ("user_id");
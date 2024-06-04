CREATE TABLE IF NOT EXISTS "agents_settings" (
	"agent_id" text,
	"voice_enabled" boolean DEFAULT true
);
--> statement-breakpoint
ALTER TABLE "agents" ALTER COLUMN "actions_prompt" SET DEFAULT 'Access API tools at https://api-mark.aleria.cloud. Use get_with_params() or post_with_params() as needed.  - Science, math, or chemistry queries: `{function_name:"get_with_params",params:{url:''https://www.wolframalpha.com/api/v1/llm-api'',input:"query",appid:''22R4K9-5GEWPAY7AL''}}` - Email requests in markdown: `{function_name:"post_with_params",params:{url:''https://api-mark.aleria.cloud/send_email'',to_email:"recipient",subject:"subject",body_markdown:"content"}}` - Image generation: `{function_name:"get_with_params",params:{url:''https://api-mark.aleria.cloud/generate_image_long'',prompt:"prompt"}}` - Online search: `{function_name:"get_with_params",params:{url:''https://api-mark.aleria.cloud/search'',query:"search_query"}}` - Video generation: `{function_name:"get_with_params",params:{url:''https://api-mark.aleria.cloud/generate_video'',prompt:"prompt"}}`  Current date is March 2024.';--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "agents_settings" ADD CONSTRAINT "agents_settings_agent_id_agents_id_fk" FOREIGN KEY ("agent_id") REFERENCES "agents"("id") ON DELETE set null ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;

import { pgTable, pgEnum, text, timestamp, json, index, bigint, jsonb } from "drizzle-orm/pg-core"
  import { sql } from "drizzle-orm"

export const keyStatus = pgEnum("key_status", ['default', 'valid', 'invalid', 'expired'])
export const keyType = pgEnum("key_type", ['aead-ietf', 'aead-det', 'hmacsha512', 'hmacsha256', 'auth', 'shorthash', 'generichash', 'kdf', 'secretbox', 'secretstream', 'stream_xchacha20'])
export const factorType = pgEnum("factor_type", ['totp', 'webauthn'])
export const factorStatus = pgEnum("factor_status", ['unverified', 'verified'])
export const aalLevel = pgEnum("aal_level", ['aal1', 'aal2', 'aal3'])
export const codeChallengeMethod = pgEnum("code_challenge_method", ['s256', 'plain'])
export const equalityOp = pgEnum("equality_op", ['eq', 'neq', 'lt', 'lte', 'gt', 'gte', 'in'])
export const action = pgEnum("action", ['INSERT', 'UPDATE', 'DELETE', 'TRUNCATE', 'ERROR'])


export const presentations = pgTable("presentations", {
	id: text("id").primaryKey().notNull(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	title: text("title"),
	author: text("author"),
	content: text("content"),
	slides: json("slides"),
	knowledge: json("knowledge"),
});

export const agents = pgTable("agents", {
	id: text("id").primaryKey().notNull(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	name: text("name"),
	description: text("description"),
	instructions: text("instructions"),
	knowledge: json("knowledge").default([]),
	history: json("history").default([]),
	user: text("user"),
	actionsPrompt: text("actions_prompt").default('Access API tools at https://api-mark.aleria.cloud. Use get_with_params() or post_with_params() as needed.  - Science, math, or chemistry queries: `{function_name:"get_with_params",params:{url:\'\'https://www.wolframalpha.com/api/v1/llm-api\'\',input:"query",appid:\'\'22R4K9-5GEWPAY7AL\'\'}}` - Email requests in markdown: `{function_name:"post_with_params",params:{url:\'\'https://api-mark.aleria.cloud/send_email\'\',to_email:"recipient",subject:"subject",body_markdown:"content"}}` - Own document or database related queries: `{function_name:"get_with_params",params:{url:\'\'https://api-mark.aleria.cloud/retrieve\'\',query:"user_query",doc_ids:[]}}` - Image generation (instant/high-quality):   Instant: `{function_name:"get_with_params",params:{url:\'\'https://api-mark.aleria.cloud/generate_image\'\',prompt:"prompt"}}`   High-Quality: `{function_name:"get_with_params",params:{url:\'\'https://api-mark.aleria.cloud/generate_image_long\'\',prompt:"prompt"}}` - Online search: `{function_name:"get_with_params",params:{url:\'\'https://api-mark.aleria.cloud/search\'\',query:"search_query"}}` - Video generation: `{function_name:"get_with_params",params:{url:\'\'https://api-mark.aleria.cloud/generate_video\'\',prompt:"prompt"}}`  Current date is March 2024.'),
},
(table) => {
	return {
		idCreatedAtIdx: index("agents_id_created_at_idx").on(table.id, table.createdAt),
	}
});

export const logs = pgTable("logs", {
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	id: bigint("id", { mode: "number" }).primaryKey().notNull(),
	timestamp: timestamp("timestamp", { withTimezone: true, mode: 'string' }).notNull(),
	message: text("message"),
	userId: text("user_id").default('common'),
	domain: text("domain"),
	extra: jsonb("extra"),
});
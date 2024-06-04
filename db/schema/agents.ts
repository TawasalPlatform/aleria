import { relations } from "drizzle-orm";
import { boolean, index, pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { docsToAgents } from "./docs";
import { messages } from "./messages";
import { usersToAgents } from "./users";

const defaultActionsPrompt =
  "Access API tools at https://api.aleria.cloud. Use get_with_params() or post_with_params() as needed.  - Science, math, or chemistry queries: `{function_name:\"get_with_params\",params:{url:''https://www.wolframalpha.com/api/v1/llm-api'',input:\"query\",appid:''22R4K9-5GEWPAY7AL''}}` - Email requests in markdown: `{function_name:\"post_with_params\",params:{url:''https://api.aleria.cloud/send_email'',to_email:\"recipient\",subject:\"subject\",body_markdown:\"content\"}}` - Image generation: `{function_name:\"get_with_params\",params:{url:''https://api.aleria.cloud/generate_image_long'',prompt:\"prompt\"}}` - Online search: `{function_name:\"get_with_params\",params:{url:''https://api.aleria.cloud/search'',query:\"search_query\"}}` - Video generation: `{function_name:\"get_with_params\",params:{url:''https://api.aleria.cloud/generate_video'',prompt:\"prompt\"}}`  Current date is March 2024.";

export const agents = pgTable(
  "agents",
  {
    id: text("id").primaryKey().notNull(),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
      .defaultNow()
      .notNull(),
    name: text("name"),
    description: text("description"),
    instructions: text("instructions"),
    user: text("user"),
    actionsPrompt: text("actions_prompt")
      .default(defaultActionsPrompt)
      .notNull(),
  },
  (table) => {
    return {
      idCreatedAtIdx: index("agents_id_created_at_idx").on(
        table.id,
        table.createdAt,
      ),
    };
  },
);

export const agentsSettings = pgTable("agents_settings", {
  agentId: text("id")
    .notNull()
    .references(() => agents.id, {
      onDelete: "set null",
    }),
  voiceEnabled: boolean("voice_enabled").default(true),
});

export const settingsRelations = relations(agentsSettings, ({ one }) => ({
  agent: one(agents, {
    fields: [agentsSettings.agentId],
    references: [agents.id],
  }),
}));

export const agentsRelations = relations(agents, ({ many, one }) => ({
  docsToAgents: many(docsToAgents),
  usersToAgents: many(usersToAgents),
  messages: many(messages),
  settings: one(agentsSettings),
}));

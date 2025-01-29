import { relations, sql } from "drizzle-orm";
import {
  boolean,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";

import { ChatRoles, Menu, Model, TeamRoles, UserRoles } from "../types";

import { calendars } from "./calendars";
import { chats } from "./chats";
import { docs } from "./docs";
import { emailIntegrations } from "./email-integrations";
import { messages } from "./messages";
import { teams } from "./teams";

export const users = pgTable("users", {
  id: uuid("id")
    .default(sql`gen_random_uuid()`)
    .primaryKey()
    .notNull(),
  createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true, mode: "string" })
    .defaultNow()
    .notNull()
    .$onUpdate(() => sql`CURRENT_TIMESTAMP`),

  email: varchar("email", { length: 64 }).notNull().unique(),
  password: varchar("password", { length: 64 }).notNull(),

  name: varchar("name", { length: 64 }),
});

export const usersRelations = relations(users, ({ many, one }) => ({
  usersToChats: many(usersToChats),
  docs: many(docs),
  roles: many(usersToRoles),
  teams: many(usersToTeams),
  messages: many(messages),
  calendars: many(usersToCalendars),
  settings: one(userSettings),
  emailIntegrations: many(emailIntegrations),
}));

export const usersToChats = pgTable(
  "users_to_chats",
  {
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id),
    chatId: text("chat_id")
      .notNull()
      .references(() => chats.id),
    role: text("role").$type<ChatRoles>().default("read").notNull(),
  },
  (t) => ({
    pk: primaryKey({ columns: [t.userId, t.chatId] }),
  }),
);

export const usersToChatsRelations = relations(usersToChats, ({ one }) => ({
  chat: one(chats, {
    fields: [usersToChats.chatId],
    references: [chats.id],
  }),
  user: one(users, {
    fields: [usersToChats.userId],
    references: [users.id],
  }),
}));

export const userRoles = pgTable("user_roles", {
  role: varchar("role", { length: 64 })
    .primaryKey()
    .notNull()
    .$type<UserRoles>(),
});

export const userSettings = pgTable("user_settings", {
  model: text("model").$type<Model>(),
  menus: jsonb("menus")
    .notNull()
    .$type<[Menu, Menu, Menu, Menu, Menu, Menu]>()
    .default(["workspaces", "dataroom", "calendar", "notes", "books", "mail"]),
  userId: uuid("user_id")
    .primaryKey()
    .notNull()
    .references(() => users.id),

  lang: varchar("lang").default("en"),
  voiceActivated: boolean("voice_activated").default(false),
  voiceType: text("voice_type").default("female-01"),
  voiceLang: text("voice_lang").default("default"),
  messagesUsed: integer("messages_used").default(0),
  storageUsed: integer("storage_used").default(0),
});

export const rolesRelations = relations(userRoles, ({ many }) => ({
  users: many(usersToRoles),
}));

export const usersToRoles = pgTable(
  "users_to_roles",
  {
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id),
    role: varchar("role", { length: 64 })
      .notNull()
      .references(() => userRoles.role)
      .$type<UserRoles>(),
  },
  (t) => ({
    pk: primaryKey({ columns: [t.userId, t.role] }),
  }),
);

export const usersToRolesRelations = relations(usersToRoles, ({ one }) => ({
  user: one(users, {
    fields: [usersToRoles.userId],
    references: [users.id],
  }),
  role: one(userRoles, {
    fields: [usersToRoles.role],
    references: [userRoles.role],
  }),
}));

export const usersToTeams = pgTable(
  "users_to_teams",
  {
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id),
    teamId: varchar("team_id", { length: 64 })
      .notNull()
      .references(() => teams.id),

    role: text("role").$type<TeamRoles>().default("member").notNull(),
    active: boolean("active").notNull().default(false),
  },
  (t) => ({
    pk: primaryKey({ columns: [t.userId, t.teamId] }),
  }),
);

export const usersToTeamsRelations = relations(usersToTeams, ({ one }) => ({
  user: one(users, {
    fields: [usersToTeams.userId],
    references: [users.id],
  }),
  team: one(teams, {
    fields: [usersToTeams.teamId],
    references: [teams.id],
  }),
}));

export const usersToCalendars = pgTable(
  "users_to_calendars",
  {
    userId: uuid("id")
      .notNull()
      .references(() => users.id),
    calendarId: text("calendar_id")
      .notNull()
      .references(() => calendars.id),
  },
  (t) => ({
    pk: primaryKey({ columns: [t.userId, t.calendarId] }),
  }),
);

export const usersToCalendarsRelations = relations(
  usersToCalendars,
  ({ one }) => ({
    calendar: one(calendars, {
      fields: [usersToCalendars.calendarId],
      references: [calendars.id],
    }),
    user: one(users, {
      fields: [usersToCalendars.userId],
      references: [users.id],
    }),
  }),
);

import { relations, sql } from "drizzle-orm";
import {
  jsonb,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";

import { Menu, Model } from "../types";

import { calendars } from "./calendars";
import { chats } from "./chats";
import { docs } from "./docs";
import { messages } from "./messages";
import { teams } from "./teams";

export const usersRoles = pgEnum("user_role", [
  "whitelisted",
  "owner",
  "member",
]);

export const chatRoles = pgEnum("chat_role", ["read", "chat"]);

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
});

export const usersRelations = relations(users, ({ many, one }) => ({
  usersToChats: many(usersToChats),
  docs: many(docs),
  roles: many(usersToRoles),
  teams: many(teams),
  messages: many(messages),
  calendars: many(usersToCalendars),
  settings: one(userSettings),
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
    role: chatRoles("role").default("read").notNull(),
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
  role: varchar("role", { length: 64 }).primaryKey().notNull(),
});

export const userSettings = pgTable("user_settings", {
  model: text("model").$type<Model>(),
  menus: jsonb("menus")
    .notNull()
    .$type<[Menu, Menu, Menu, Menu, Menu]>()
    .default(["workspaces", "dataroom", "calendar", "notes", "books"]),
  userId: uuid("user_id")
    .primaryKey()
    .notNull()
    .references(() => users.id),

  lang: varchar("lang").default("en"),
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
      .references(() => userRoles.role),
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
  },
  (t) => ({
    pk: primaryKey({ columns: [t.userId, t.teamId] }),
  }),
);

export const usersToTeamsRelations = relations(usersToTeams, ({ many }) => ({
  userId: many(users),
  teamId: many(teams),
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

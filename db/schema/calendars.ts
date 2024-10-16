import { relations, sql } from "drizzle-orm";
import {
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";
import { nanoid } from "nanoid";
import { chats } from "./chats";
import { users, usersToCalendars } from "./users";

// calendars

export const calendars = pgTable("calendars", {
  id: text("id")
    .primaryKey()
    .notNull()
    .$defaultFn(() => nanoid(7)),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true, mode: "string" })
    .defaultNow()
    .notNull()
    .$onUpdate(() => sql`CURRENT_TIMESTAMP`),

  userId: uuid("user_id").references(() => users.id, {
    onDelete: "cascade",
  }),
});

export const calendarsRelations = relations(calendars, ({ one, many }) => ({
  owner: one(users, {
    fields: [calendars.userId],
    references: [users.id],
  }),
  events: many(events),
  users: many(usersToCalendars),
}));

// events

export const events = pgTable("events", {
  id: text("id")
    .primaryKey()
    .notNull()
    .$defaultFn(() => nanoid(7)),
  title: varchar("title", { length: 255 }).notNull(),
  purpose: varchar("purpose", { length: 255 }).notNull(),

  startAt: timestamp("start_time", {
    withTimezone: true,
  }).notNull(),
  endAt: timestamp("end_time", {
    withTimezone: true,
  }).notNull(),

  createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true, mode: "string" })
    .defaultNow()
    .notNull()
    .$onUpdate(() => sql`CURRENT_TIMESTAMP`),
  news: text("news"),
  agenda: text("agenda"),
  related: text("related"),

  calendarId: text("calendar_id")
    .notNull()
    .references(() => calendars.id, {
      onDelete: "cascade",
    }),

  chatId: text("chat_id")
    .notNull()
    .references(() => chats.id, {
      onDelete: "cascade",
    }),
});

export const eventsRelations = relations(events, ({ one, many }) => ({
  calendar: one(calendars, {
    fields: [events.calendarId],
    references: [calendars.id],
  }),
  attendees: many(eventsToAttendees),
}));

export const eventsToAttendees = pgTable(
  "events_to_attendees",
  {
    eventId: text("event_id")
      .notNull()
      .references(() => events.id),
    attendeeId: text("attendee_id")
      .notNull()
      .references(() => attendees.id),
  },
  (t) => ({
    pk: primaryKey({ columns: [t.eventId, t.attendeeId] }),
  }),
);

export const eventsToAttendeesRelations = relations(
  eventsToAttendees,
  ({ one }) => ({
    event: one(events, {
      fields: [eventsToAttendees.eventId],
      references: [events.id],
    }),
    attendee: one(attendees, {
      fields: [eventsToAttendees.attendeeId],
      references: [attendees.id],
    }),
  }),
);

// attendees
export const attendeeStatus = pgEnum("attendee_status", [
  "invited",
  "accepted",
  "declined",
]);

export const attendees = pgTable("attendees", {
  id: text("id")
    .primaryKey()
    .notNull()
    .$defaultFn(() => nanoid()),
  createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true, mode: "string" })
    .defaultNow()
    .notNull()
    .$onUpdate(() => sql`CURRENT_TIMESTAMP`),

  name: varchar("name", { length: 64 }).notNull(),
  bio: text("bio"),

  status: attendeeStatus("status").default("invited"),

  eventId: text("event_id")
    .references(() => events.id, { onDelete: "cascade" })
    .notNull(),
});

export const attendeesRelations = relations(attendees, ({ many }) => ({
  events: many(eventsToAttendees),
}));

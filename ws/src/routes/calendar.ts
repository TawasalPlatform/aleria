import {
  addEventAttendee,
  addEventDoc,
  createCalendarEvent,
  getCalendarEvent,
  getCalendarWithEvents,
  getChunks,
  updateCalendarEvent,
} from "@aleria/db";
import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import { z } from "zod";

export const calendar = new Hono()
  .get("/", async (c) => {
    const user = c.var.user;

    const { events } = await getCalendarWithEvents(user.id);

    return c.json({ events }, 200);
  })
  .get("/:eventId", async (c) => {
    const { eventId } = c.req.param();

    const event = await getCalendarEvent(eventId);

    return c.json({ event }, 200);
  })
  .post(
    "/events",
    zValidator(
      "json",
      z.object({
        title: z.string(),
        purpose: z.string(),
        startAt: z.string(),
        endAt: z.string(),
      }),
    ),
    async (c) => {
      const user = c.var.user;
      const { title, purpose, startAt, endAt } = c.req.valid("json");

      const event = await createCalendarEvent(user.id, {
        title,
        purpose,
        startAt: new Date(startAt),
        endAt: new Date(endAt),
      });

      return c.json({ event }, 201);
    },
  )
  .put(
    "/events/:eventId",
    zValidator(
      "json",
      z
        .object({
          id: z.string().uuid(),
          createdAt: z.string().datetime(),
          updatedAt: z.string().datetime(),
          title: z.string(),
          purpose: z.string().min(1),
          startAt: z.coerce.date(),
          endAt: z.coerce.date(),
          news: z.string().nullable(),
          agenda: z.string().nullable(),
          related: z.string().nullable(),
          calendarId: z.string().uuid(),
          chatId: z.string().uuid(),
        })
        .partial(),
    ),
    async (c) => {
      const id = c.req.param("eventId");
      const body = await c.req.json();

      await updateCalendarEvent(id, body);

      return c.json({ message: "event updated" }, 200);
    },
  )
  .post(
    "/event-docs/:eventId",
    zValidator(
      "json",
      z.object({
        docId: z.string(),
      }),
    ),
    async (c) => {
      const eventId = c.req.param("eventId");
      const { docId } = await c.req.json();

      await addEventDoc(docId, eventId);

      return c.json({ message: "document added to event" }, 200);
    },
  )
  .post(
    "/event-attendees/:eventId",
    zValidator(
      "json",
      z.object({
        attendee: z.object({
          name: z.string(),
          bio: z.string(),
          status: z.string(),
        }),
      }),
    ),
    async (c) => {
      const eventId = c.req.param("eventId");
      const body = await c.req.json();

      const attendee = await addEventAttendee(eventId, body);

      return c.json({ attendee }, 201);
    },
  )
  .get("/event-chunks/:eventId", async (c) => {
    const eventId = c.req.param("eventId");

    const chunks = await getChunks(eventId);

    return c.json({ chunks }, 200);
  });

export type CalendarRoute = typeof calendar;

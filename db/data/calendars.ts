import {
  addChatDocs,
  attendees,
  docsToChats,
  EventInsert,
  eventsToAttendees,
  usersToChats,
  type Event,
} from "@aleria/db";
import { asc, desc, eq } from "drizzle-orm";
import { nanoid } from "nanoid";
import { calendars, chats, db, docs, events, type ExtendedEvent } from "..";

export async function getCalendarWithEvents(userId: string) {
  const calendar = await db.query.calendars.findFirst({
    where: eq(calendars.userId, userId),
    with: {
      events: true,
    },
  });

  const joinedEvents = (
    await db
      .select({ events, userId: chats.userId })
      .from(usersToChats)
      .where(eq(usersToChats.userId, userId))
      .innerJoin(events, eq(events.id, usersToChats.chatId))
      .innerJoin(chats, eq(chats.id, usersToChats.chatId))
      .orderBy(desc(events.createdAt))
  ).map(({ events, userId }) => {
    return { ...events, userId };
  });

  if (!calendar) {
    await db.insert(calendars).values({
      title: "New calendar",
      description: "",
      userId,
    });

    return getCalendarWithEvents(userId);
  }

  return { ...calendar, events: [...calendar.events, ...joinedEvents] };
}

export async function getCalendarEvent(eventId: string) {
  return (await db.query.events.findFirst({
    where: eq(events.id, eventId),
    with: {
      attendees: { with: { attendee: true } },
    },
  })) as ExtendedEvent;
}

export async function createCalendarEvent(
  userId: string,
  params: Omit<EventInsert, "calendarId" | "chatId">,
) {
  const calendar = await getCalendarWithEvents(userId);

  const id = nanoid(7);

  const [chat] = await db
    .insert(chats)
    .values({
      id,
      name: params?.title,
      userId,
      kind: "meeting",
    })
    .returning();

  const [event] = await db
    .insert(events)
    .values({
      id,
      title: params.title,
      purpose: params.purpose,
      startAt: new Date(params?.startAt),
      endAt: new Date(params?.endAt),
      calendarId: calendar.id,
      chatId: chat.id,
    })
    .returning();

  return event;
}

export async function updateCalendarEvent(
  eventId: string | undefined,
  event: Partial<Event>,
) {
  if (eventId) {
    await db
      .update(events)
      .set({
        title: event?.title,
        purpose: event?.purpose,
        startAt: event?.startAt && new Date(event?.startAt),
        endAt: event?.endAt && new Date(event?.endAt),
        news: JSON.stringify(event?.news),
        agenda: event?.agenda,
      })
      .where(eq(events.id, eventId));
  }
}

export async function addEventDoc(docId: string, eventId: string) {
  await addChatDocs(eventId, docId);
}

export async function addEventAttendee(
  eventId: string,
  attendee: {
    name: string;
    bio: string;
    status: "invited" | "accepted" | "declined";
  },
) {
  const [result] = await db
    .insert(attendees)
    .values({ ...attendee, name: attendee.name, eventId })
    .returning();

  await db.insert(eventsToAttendees).values({ eventId, attendeeId: result.id });

  return result;
}

export async function getChunks(chatId: string) {
  const chunks = (
    await db
      .select({ docs })
      .from(docsToChats)
      .where(eq(docsToChats.chatId, chatId))
      .innerJoin(docs, eq(docsToChats.docId, docs.id))
      .orderBy(asc(docs.createdAt))
  ).map(({ docs }) => docs);

  return chunks;
}

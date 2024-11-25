import { api } from "@/lib/hono-client";
import { type Event } from "@aleria/db";

export async function getEvents() {
  const res = await api().calendar.$get();

  return (await res.json()).events;
}

export async function getEvent(eventId: string) {
  const res = await api().calendar[":eventId"].$get({ param: { eventId } });

  return (await res.json()).event;
}

export async function createEvent(
  title: string,
  purpose: string,
  startAt: string,
  endAt: string,
) {
  const res = await api().calendar.events.$post({
    json: {
      title,
      purpose,
      startAt,
      endAt,
    },
  });
  return (await res.json()).event;
}

export async function updateEvent(eventId: string, body: Partial<Event>) {
  const res = await api().calendar.events[":eventId"].$put({
    param: { eventId },
    json: body,
  });

  return (await res.json()).message;
}

export async function addEventDoc(eventId: string, docId: string) {
  return await api().calendar["event-docs"][":eventId"].$post({
    param: { eventId },
    json: { docId },
  });
}

export async function addEventAttendee(
  eventId: string,
  body: {
    attendee: {
      name: string;
      bio: string;
      status: "invited" | "accepted" | "declined";
    };
  },
) {
  const res = await api().calendar["event-attendees"][":eventId"].$post({
    param: { eventId },
    json: body,
  });

  return (await res.json()).attendee;
}

export async function getEventChunks(eventId: string) {
  const res = await api().calendar["event-chunks"][":eventId"].$get({
    param: { eventId },
  });

  return (await res.json()).chunks;
}

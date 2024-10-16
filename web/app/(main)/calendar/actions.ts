"use server";

import { getMe } from "@/app/actions";

import { chats, chunks, db, events, getCalendarWithEvents } from "@aleria/db";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

export type Chunk = typeof chunks.$inferSelect;

export const summarizeAudio = async (chatId: string, transcript: string) => {
  try {
    const response = await fetch(
      `${process.env.JOBS_API_URL}/chunk/${chatId}`,
      {
        method: "POST",
        body: JSON.stringify(transcript),
        headers: {
          Accept: "application/json",
        },
      },
    );

    const res = await response.json();

    console.log({ res });

    return res;
  } catch (err) {
    console.error(`error sending to summary: ${err}`);

    throw err;
  }
};

export async function saveChunks(payload: Chunk[], chatId: string) {
  await db.transaction(async (tx) => {
    await tx.delete(chunks).where(eq(chunks.chatId, chatId));

    await tx.insert(chunks).values(payload);
  });

  revalidatePath(`/stream/${chatId}`);
}

export const getSummaries = async (chatId: string) => {
  const res = await db.query.messages.findMany({
    where: eq(chunks.chatId, chatId),
  });
  revalidatePath(`/stream/${chatId}`);
  return res;
};

export async function getChunks(chatId: string) {
  return await db.select().from(chunks).where(eq(chunks.chatId, chatId));
}

export type EventInsert = {
  title: string;
  purpose: string;
  startAt: Date;
  endAt: Date;
};

export async function createEvent(event: EventInsert) {
  const user = await getMe();
  const calendar = await getCalendarWithEvents(user.id);

  const [chat] = await db
    .insert(chats)
    .values({
      name: event?.title,
      userId: user.id,
      kind: "meeting",
    })
    .returning();

  console.log({ event });
  await db.insert(events).values({
    chatId: chat.id,
    title: event.title,
    purpose: "",
    startAt: event.startAt,
    endAt: event.endAt,
    calendarId: calendar.id,
  });

  revalidatePath("/calendar");
}

export async function deleteEvent(eventId: string) {
  await db.delete(chats).where(eq(chats.id, eventId));
  await db.delete(events).where(eq(events.id, eventId));

  revalidatePath("/calendar");
}

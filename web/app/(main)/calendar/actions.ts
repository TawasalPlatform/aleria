"use server";

import { chunks, db } from "@aleria/db";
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

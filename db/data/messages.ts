import {
  and,
  asc,
  eq,
  inArray,
  isNull,
  notInArray,
  notLike,
} from "drizzle-orm";
import { db, messages, type ExtendedMessage } from "..";

export const replaceHistory = async (history: ExtendedMessage[]) => {
  const messageIds = history.map(({ id }) => id);
  await db
    .update(messages)
    .set({ archived: true })
    .where(notInArray(messages.id, messageIds));
};

export async function getChatMessages(chatId: string | null | undefined) {
  if (chatId) {
    return await db.query.messages.findMany({
      where: and(
        eq(messages.chatId, chatId),
        notLike(messages.role, "%_archived%"),
        notLike(messages.role, "%_summarized%"),
        eq(messages.archived, false),
      ),
      orderBy: asc(messages.timestamp),
      with: { user: true },
    });
  } else {
    return [];
  }
}

export function upsertMessage(message: typeof messages.$inferInsert) {
  return db
    .insert(messages)
    .values(message)
    .onConflictDoUpdate({
      target: messages.id,
      set: message,
    })
    .returning();
}

export async function getFeed(userId: string) {
  const history = await db.query.messages.findMany({
    where: and(
      eq(messages.userId, userId),
      isNull(messages.chatId),
      isNull(messages.teamId),
      notLike(messages.role, "%_summarized%"),
      eq(messages.archived, false),
    ),
    orderBy: asc(messages.timestamp),
  });

  return history.filter(({ role }) => !role.endsWith("_summarized"));
}

export function getMessagesByIds(ids: string[]) {
  return db.query.messages.findMany({
    where: and(inArray(messages.id, ids), eq(messages.archived, false)),
    orderBy: [asc(messages.timestamp)],
  });
}

export async function getAllMessages() {
  return await db.query.users.findMany({
    with: {
      messages: {
        where: and(
          isNull(messages.chatId),
          notLike(messages.role, "%_summarized%"),
          notLike(messages.role, "%summary%"),
          eq(messages.archived, false),
        ),
        orderBy: asc(messages.timestamp),
      },
    },
    columns: { id: true },
  });
}

export async function getAllSummaries() {
  return await db.query.users.findMany({
    with: {
      messages: {
        where: and(
          isNull(messages.chatId),
          eq(messages.role, "summary"),
          eq(messages.archived, false),
        ),
        orderBy: asc(messages.timestamp),
      },
    },
    columns: { id: true },
  });
}

export async function getMessagesWithSummaries() {
  return await db.query.users.findMany({
    with: {
      messages: {
        where: and(
          isNull(messages.chatId),
          notLike(messages.role, "%_summarized%"),
          eq(messages.archived, false),
        ),
        orderBy: asc(messages.timestamp),
      },
    },
    columns: { id: true },
  });
}

export async function getTeamMessages(teamId: string) {
  return await db.query.messages.findMany({
    where: and(eq(messages.teamId, teamId), eq(messages.archived, false)),
    orderBy: asc(messages.timestamp),
  });
}

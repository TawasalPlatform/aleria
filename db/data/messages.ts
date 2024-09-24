import { and, asc, eq, inArray, isNull, notLike } from "drizzle-orm";
import { nanoid } from "nanoid";
import { db, messages, type ExtendedMessage } from "..";

export const replaceHistory = async (
  chatId: string | null | undefined,
  teamId: string | undefined,
  history: ExtendedMessage[],
  userId: string,
) => {
  if (teamId) {
    await db.delete(messages).where(eq(messages.teamId, teamId));
  }
  if (chatId) {
    await db.delete(messages).where(eq(messages.chatId, chatId));
  } else {
    await db
      .delete(messages)
      .where(and(eq(messages.userId, userId), isNull(messages.chatId)));
  }

  for (const message of history) {
    const { role, content, userId, teamId, forwardedFromChatId } = message;

    await db.insert(messages).values({
      id: nanoid(),
      chatId,
      userId,
      teamId,
      role,
      content,
      forwardedFromChatId,
    });
  }
};

export async function getChatMessages(chatId: string | null | undefined) {
  if (chatId) {
    return await db.query.messages.findMany({
      where: and(
        eq(messages.chatId, chatId),
        notLike(messages.role, "%_archived%"),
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

export function getFeedByIds(userId: string, ids: string[]) {
  return db.query.messages.findMany({
    where: and(
      eq(messages.userId, userId),
      isNull(messages.chatId),
      inArray(messages.id, ids),
      eq(messages.archived, false),
    ),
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

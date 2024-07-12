import { and, asc, eq, inArray, isNull, notLike } from "drizzle-orm";
import { nanoid } from "nanoid";
import { db, messages, type ExtendedMessage } from "..";

export const replaceHistory = async (
  agentId: string | null,
  history: ExtendedMessage[],
  userId: string,
) => {
  if (agentId) {
    await db.delete(messages).where(eq(messages.agentId, agentId));
  } else {
    await db
      .delete(messages)
      .where(and(eq(messages.userId, userId), isNull(messages.agentId)));
  }

  for (const message of history) {
    const { role, content, userId } = message;

    await db.insert(messages).values({
      id: nanoid(),
      agentId,
      userId,
      role,
      content,
    });
  }
};

export async function getAgentMessages(agentId: string) {
  return await db.query.messages.findMany({
    where: eq(messages.agentId, agentId),
    orderBy: asc(messages.timestamp),
    with: { user: true },
  });
}

export function addMessage(message: typeof messages.$inferInsert) {
  return db.insert(messages).values(message).returning({ id: messages.id });
}

export function updateMessage(
  id: string,
  message: typeof messages.$inferInsert,
) {
  return db
    .update(messages)
    .set(message)
    .where(eq(messages.id, id))
    .returning({ id: messages.id });
}

export async function getFeed(userId: string) {
  const history = await db.query.messages.findMany({
    where: and(
      eq(messages.userId, userId),
      isNull(messages.agentId),
      notLike(messages.role, "$_summarized$"),
    ),
    orderBy: asc(messages.timestamp),
  });

  return history.filter(({ role }) => !role.endsWith("_summarized"));
}

export function getFeedByIds(userId: string, ids: string[]) {
  return db.query.messages.findMany({
    where: and(
      eq(messages.userId, userId),
      isNull(messages.agentId),
      inArray(messages.id, ids),
    ),
    orderBy: [asc(messages.timestamp)],
  });
}

export async function getAllMessages() {
  return await db.query.users.findMany({
    with: {
      messages: {
        where: and(
          isNull(messages.agentId),
          notLike(messages.role, "%_summarized%"),
          notLike(messages.role, "%summary%"),
        ),
        orderBy: asc(messages.timestamp),
      },
    },
    columns: { id: true },
  });
}

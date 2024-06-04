import { asc, eq } from "drizzle-orm";
import { nanoid } from "nanoid";
import { db, messages, type Message, type MessageType } from "..";

export const replaceHistory = async (agentId: string, history: Message[]) => {
  await db.delete(messages).where(eq(messages.agentId, agentId));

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

export function get(agentId: string) {
  return db
    .select()
    .from(messages)
    .where(eq(messages.agentId, agentId))
    .orderBy(asc(messages.timestamp));
}

export function add(message: MessageType) {
  return db.insert(messages).values(message).returning({ id: messages.id });
}

export function update(id: MessageType["id"], message: MessageType) {
  return db
    .update(messages)
    .set(message)
    .where(eq(messages.id, id))
    .returning({ id: messages.id });
}

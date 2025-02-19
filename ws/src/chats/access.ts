import { chats, db, usersToChats } from "@aleria/db";
import { and, eq } from "drizzle-orm";

export async function checkUserAccess({
  userId,
  chatId,
}: {
  userId: string;
  chatId: string;
}): Promise<boolean> {
  const chat = await db.query.chats.findFirst({
    where: and(eq(chats.userId, userId), eq(chats.id, chatId)),
  });

  if (chat) {
    return true;
  }

  const joined = await db.query.usersToChats.findFirst({
    where: and(
      eq(usersToChats.userId, userId),
      eq(usersToChats.chatId, chatId),
      eq(usersToChats.role, "chat"),
    ),
  });

  if (joined) {
    return true;
  }

  return false;
}

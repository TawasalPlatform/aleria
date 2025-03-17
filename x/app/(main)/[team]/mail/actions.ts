"use server";

import { getMe } from "@/app/actions";
import { createGoogleAuthURL, scopeMail } from "@aleria/api/src/lib/google";
import * as queries from "@aleria/db";
import { and, desc, eq } from "drizzle-orm";
import { sortBy } from "lodash";

export async function getChatsList(limit?: number) {
  const user = await getMe();

  try {
    const chatList = await queries.db.query.chats.findMany({
      where: and(eq(queries.chats.kind, "mail")),
      orderBy: [desc(queries.chats.createdAt)],
      limit: limit,
    });

    const joinedChatsList = (
      await queries.db
        .select({ chats: queries.chats })
        .from(queries.usersToChats)
        .where(
          and(
            eq(queries.usersToChats.userId, user.id),
            eq(queries.chats.kind, "mail"),
          ),
        )
        .innerJoin(
          queries.chats,
          eq(queries.chats.id, queries.usersToChats.chatId),
        )
    ).map(({ chats }) => chats);

    return sortBy([...chatList, ...joinedChatsList], "created_at");
  } catch (error) {
    console.log("cannot get chats list", { error });
    throw error;
  }
}

export async function getGmailAuthLink({
  userId,
  returnURL,
}: {
  userId: string;
  returnURL: string;
}) {
  return createGoogleAuthURL({ userId, returnURL, scope: scopeMail });
}

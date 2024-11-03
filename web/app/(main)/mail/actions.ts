"use server";

import { getMe } from "@/app/actions";
import logger from "@/lib/logger";
import * as queries from "@aleria/db";
import { and, desc, eq } from "drizzle-orm";
import { google } from "googleapis";
import { sortBy } from "lodash";

export async function getGmailAuthLink(): Promise<string> {
  const SCOPES = ["https://www.googleapis.com/auth/gmail.readonly"];

  const oAuth2Client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URL,
  );

  return oAuth2Client.generateAuthUrl({
    access_type: "offline",
    scope: SCOPES,
  });
}

export async function getChatsList(limit?: number) {
  const user = await getMe();

  try {
    const chatList = await queries.db.query.chats.findMany({
      where: and(
        eq(queries.chats.userId, user.id),
        eq(queries.chats.kind, "mail"),
      ),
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
    logger.log("cannot get chats list", { error });
    throw error;
  }
}

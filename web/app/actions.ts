"use server";

import { Chat } from "@/types/common";
import { revalidatePath } from "next/cache";

import { whitelist } from "@/app/auth/whitelist";
import { auth } from "@/auth";
import logger from "@/lib/logger";
import {
  Attached,
  ChatKind,
  chats,
  db,
  findChats,
  getWorkspaces,
  nanoid,
  usersToChats,
} from "@aleria/db";
import { and, desc, eq } from "drizzle-orm";
import { sortBy } from "lodash";

import { getObjectUrl } from "@/app/minio";
import { uploadObjectFile } from "@aleria/jobs/src/minio";
import { redirect } from "next/navigation";

export async function getMe() {
  const user = (await auth())?.user;

  if (user) {
    return user;
  } else {
    redirect("/auth/sign-in");
  }
}

export async function attachFiles(formData: FormData): Promise<Attached[]> {
  const user = await getMe();
  const files = formData.getAll("files") as File[];

  try {
    const attached: Attached[] = [];

    await Promise.all(
      files.map(async (file) => {
        const filePath = `${user.id}/${file.name}`;

        await uploadObjectFile({
          bucket: "images",
          file,
          filePath,
        });

        attached.push({
          name: file.name,
          link: await getObjectUrl({ bucket: "images", name: filePath }),
        });
      }),
    );

    return attached;
  } catch (error) {
    console.error("Error: attaching files", { userId: user.id, error });
  }

  return [];
}

export async function createChat(id: string, name: string, kind?: ChatKind) {
  const user = await getMe();
  try {
    await db.insert(chats).values({
      id,
      kind,
      name,
      userId: user.id,
    });

    revalidatePath("/");
  } catch (error) {
    logger.error("error while creating chat: ", { error });
    throw error;
  }
}

export async function getChat(id: string): Promise<Chat | null> {
  const user = await getMe();

  try {
    logger.info("getting chat", { id });

    const chat = await db.query.chats.findFirst({
      where: eq(chats.id, id),
    });

    const access = (
      await db
        .select()
        .from(usersToChats)
        .where(eq(usersToChats.userId, user.id))
    )
      ?.map(({ chatId }) => chatId)
      ?.includes(id);

    if (chat?.userId === user.id || access || whitelist.includes(user.email)) {
      return chat as Chat;
    }

    return null;
  } catch (error) {
    logger.error("cannot get chat", { error });
    throw error;
  }
}

export async function getChatsList(limit?: number) {
  const user = await getMe();

  try {
    const chatList = await db.query.chats.findMany({
      where: and(eq(chats.userId, user.id), eq(chats.kind, "notes")),
      orderBy: [desc(chats.createdAt)],
      limit: limit,
    });

    const joinedChatsList = (
      await db
        .select({ chats })
        .from(usersToChats)
        .where(and(eq(usersToChats.userId, user.id), eq(chats.kind, "notes")))
        .innerJoin(chats, eq(chats.id, usersToChats.chatId))
    ).map(({ chats }) => chats);

    return sortBy([...chatList, ...joinedChatsList], "created_at");
  } catch (error) {
    logger.log("cannot get chats list", { error });
    throw error;
  }
}

export async function getChatsWithoutWorkspaces(limit?: number) {
  const user = await getMe();

  try {
    return await findChats(user.id, limit);
  } catch (error) {
    logger.log("cannot get chats list", { error });
    throw error;
  }
}

export async function getWorkspacesList(limit?: number) {
  const user = await getMe();

  try {
    const workspaceList = await getWorkspaces(user.id, limit);

    return workspaceList;
  } catch (error) {
    logger.log("cannot get chats list", { error });
    throw error;
  }
}

export async function updateChat(id: string, chat: typeof chats.$inferInsert) {
  const { name, kind } = chat;

  try {
    await db
      .insert(chats)
      .values({
        id,
        name,
        kind,
      })
      .onConflictDoUpdate({
        target: chats.id,
        set: {
          name,
          kind,
        },
      });

    revalidatePath("/chats/" + id);
    revalidatePath("/");
  } catch (error) {
    logger.log("cannot update chat", { error });
    throw error;
  }
}

export async function createNewChat() {
  const id = nanoid(7);
  await createChat(id, "new note", "notes");

  redirect(`/chats/${id}`);
}

"use server";

import { Chat } from "@/types/common";
import { revalidatePath } from "next/cache";

import { whitelist } from "@/app/auth/whitelist";
import { auth } from "@/auth";
import logger from "@/lib/logger";
import {
  ChatKind,
  chats,
  db,
  findChats,
  getUserRoles,
  getWorkspaces,
  Model,
  nanoid,
  userSettings,
  usersToChats,
  UserWithRoles,
} from "@aleria/db";
import { and, desc, eq } from "drizzle-orm";
import { sortBy } from "lodash";

import { uploadObjectFile } from "@aleria/jobs/src/minio";
import { redirect } from "next/navigation";

export async function getMe(): Promise<UserWithRoles> {
  const user = (await auth())?.user;

  if (user) {
    const roles = await getUserRoles(user.id);
    return { ...user, roles: roles?.map((role) => role.role) };
  } else {
    redirect("/auth/sign-in");
  }
}

export async function attachFiles(formData: FormData): Promise<string[]> {
  const user = await getMe();
  const files = formData.getAll("files") as File[];

  try {
    const attachments: string[] = [];

    await Promise.all(
      files.map(async (file) => {
        const filePath = `${nanoid(32)}-${file.name}`;

        await uploadObjectFile({
          bucket: "images",
          file,
          filePath,
        });

        attachments.push(
          `${process.env.NEXT_PUBLIC_JOBS_API_URL}/images/${encodeURIComponent(filePath)}`,
        );
      }),
    );

    return attachments;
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

export async function saveModel(model: Model) {
  const user = await getMe();
  try {
    await db
      .insert(userSettings)
      .values({
        userId: user.id,
        model,
      })
      .onConflictDoUpdate({
        target: userSettings.userId,
        targetWhere: eq(userSettings.userId, user.id),
        set: {
          model,
        },
      });
  } catch (error) {
    logger.error("error while setting model: ", { error });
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

    revalidatePath("/notes/" + id);
    revalidatePath("/");
  } catch (error) {
    logger.log("cannot update chat", { error });
    throw error;
  }
}

export async function createNewChat() {
  const id = nanoid(7);
  await createChat(id, "new note", "notes");

  redirect(`/notes/${id}`);
}

"use server";

import { whitelist } from "@/app/auth/whitelist";
import { auth } from "@/auth";
import logger from "@/lib/logger";
import {
  Chat,
  ChatKind,
  ChatRoles,
  chats,
  ChatUser,
  db,
  getUserRoles,
  getWorkspaces,
  Model,
  nanoid,
  UserSettings,
  userSettings,
  usersToChats,
  UserWithRoles,
} from "@aleria/db";

import { and, desc, eq } from "drizzle-orm";
import { sign } from "hono/jwt";
import { sortBy } from "lodash";
import { revalidatePath } from "next/cache";

import { kindToRoute } from "@/app/(main)/chats/[id]/page";
import { uploadObjectFile } from "@aleria/upload/src/minio";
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
  await updateSettings({ model });
}

export async function updateSettings(settings: Partial<UserSettings>) {
  const user = await getMe();
  try {
    await db
      .insert(userSettings)
      .values({
        userId: user.id,
        ...settings,
      })
      .onConflictDoUpdate({
        target: userSettings.userId,
        targetWhere: eq(userSettings.userId, user.id),
        set: {
          ...settings,
        },
      });
  } catch (error) {
    logger.error("error while setting model: ", { error });
    throw error;
  }
}
export type boba = Chat & { rights: ChatRoles; usersToChats: ChatUser[] };

export async function getChat(
  id: string,
): Promise<Chat & { rights: ChatRoles; usersToChats: ChatUser[] }> {
  const user = await getMe();

  try {
    logger.info("getting chat", { id });

    const chat = await db.query.chats.findFirst({
      where: eq(chats.id, id),
      with: {
        usersToChats: {
          orderBy: desc(usersToChats.userId),
          with: { user: { columns: { email: true } } },
        },
      },
    });

    if (chat) {
      const [access] = await db
        .select()
        .from(usersToChats)
        .where(
          and(eq(usersToChats.userId, user.id), eq(usersToChats.chatId, id)),
        );

      if (chat.userId === user.id || whitelist.includes(user.email)) {
        return { ...chat, rights: "chat" };
      }

      if (access) {
        return { ...chat, rights: access.role };
      }
    }

    redirect("/");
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
      limit,
      with: {
        usersToChats: {
          orderBy: desc(usersToChats.userId),
          with: { user: { columns: { email: true } } },
        },
      },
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

export async function getWorkspacesList() {
  const user = await getMe();

  try {
    const workspaceList = await getWorkspaces(user.id);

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

export async function createNewChat(name: string) {
  const id = nanoid(7);
  await createChat(id, name, "notes");

  redirect(`/notes/${id}`);
}

export async function setChatUserRole({
  userId,
  chatId,
  role,
}: {
  userId: string;
  chatId: string;
  role: ChatRoles;
}) {
  const chat = await getChat(chatId);

  await db
    .update(usersToChats)
    .set({ role })
    .where(
      and(eq(usersToChats.chatId, chatId), eq(usersToChats.userId, userId)),
    );

  revalidatePath(`/${chat.kind}/${chatId}`);
}

export async function generateInviteToken({
  chatId,
  role,
}: {
  chatId: string;
  role: ChatRoles;
}) {
  const user = await getMe();

  const payload = {
    sub: chatId,
    role,
    exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 30, // Token expires in 30 days
  };

  const secret = process.env.AUTH_SECRET!;
  const token = await sign(payload, secret);

  const [chat] = await db
    .update(chats)
    .set({ inviteToken: token })
    .where(and(eq(chats.id, chatId), eq(chats.userId, user.id)))
    .returning();

  revalidatePath(`/${kindToRoute[chat?.kind as ChatKind]}/${chatId}`);
}

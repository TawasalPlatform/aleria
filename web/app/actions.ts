"use server";

import { whitelist } from "@/app/auth/whitelist";
import logger from "@/lib/logger";
import {
  Chat,
  ChatKind,
  ChatRoles,
  chats,
  ChatUser,
  db,
  documentsExts,
  getWorkspaces,
  imagesExts,
  Model,
  tablesExts,
  UserSettings,
  userSettings,
  usersToChats,
  UserWithRoles,
} from "@aleria/db";
import path from "path";

import { nanoid } from "nanoid";

import { api } from "@/api-client";
import { kindToRoute } from "@/app/(main)/chats/[id]/kindToRote";
import { auth } from "@/auth";
import { uploadObjectStream } from "@aleria/upload/src/minio";
import { and, desc, eq } from "drizzle-orm";
import { sortBy } from "lodash";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function getMe(): Promise<UserWithRoles> {
  const { user } = await auth();
  if (user) {
    if (
      !user.roles.includes("whitelisted") &&
      !whitelist.includes(user.email)
    ) {
      redirect("/auth/waitlist");
    }
    return user;
  }
  redirect("/auth/sign-in");
}

const uploadBaseUrl = process.env.NEXT_PUBLIC_UPLOAD_URL;

export async function attachFiles(formData: FormData): Promise<string[]> {
  const user = await getMe();
  const files = formData.getAll("files") as File[];
  const chatId = formData.get("chatId");

  const attachments: string[] = [];

  try {
    await Promise.all(
      files.map(async (file) => {
        const ext = path.extname(file.name);

        if (imagesExts.includes(ext)) {
          const filePath = `${nanoid(32)}-${file.name}`;

          await uploadObjectStream({
            bucket: "images",
            file: file,
            filePath,
          });

          attachments.push(
            `${process.env.NEXT_PUBLIC_JOBS_API_URL}/images/${encodeURIComponent(filePath)}`,
          );
        }

        if (tablesExts.includes(ext) || documentsExts.includes(ext)) {
          const body = new FormData();

          body.append("files", file);
          body.append("userId", user.id);
          if (chatId) body.append("chatId", chatId!);

          const response = await fetch(uploadBaseUrl!, {
            method: "POST",
            body: body,
            headers: {
              Accept: "application/json",
            },
          });

          await response.json();
        }
      }),
    );

    return attachments;
  } catch (error) {
    console.error("error attaching files", { userId: user.id, error });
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

export async function getChat(
  id: string,
): Promise<Chat & { rights: ChatRoles; usersToChats: ChatUser[] }> {
  const user = await getMe();

  try {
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

      if (
        chat.userId === user.id ||
        whitelist.includes(user.email) ||
        user.roles.includes("superuser")
      ) {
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

export async function getChatsList(kind: ChatKind = "notes", limit?: number) {
  const user = await getMe();

  try {
    const chatList = await db.query.chats.findMany({
      where: and(eq(chats.userId, user.id), eq(chats.kind, kind)),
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
        .where(and(eq(usersToChats.userId, user.id), eq(chats.kind, kind)))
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

export async function generateInviteToken(formData: FormData) {
  const chatId = formData.get("chatId") as string;
  const role = formData.get("inviteRole") as ChatRoles;

  const res = await api().chats["invite-token"].$get({
    query: { role, chatId },
  });
  if (res.ok) {
    const { chat } = await res.json();

    revalidatePath(`/${kindToRoute[chat?.kind as ChatKind]}/${chatId}`);
  }
}

export async function removeChatUser({
  userId,
  chatId,
}: {
  userId: string;
  chatId: string;
}) {
  const res = await api().chats[":chatId"][":userId"].$delete({
    param: { userId, chatId },
  });

  if (res.ok) {
    const chat = await res.json();
    revalidatePath(`/${kindToRoute[chat.kind as ChatKind]}/${chatId}`);
  }
}

export async function changeTokenRole({
  chatId,
  role,
}: {
  chatId: string;
  role: ChatRoles;
}) {
  const user = await getMe();

  const [chat] = await db
    .update(chats)
    .set({ inviteRole: role })
    .where(and(eq(chats.id, chatId), eq(chats.userId, user.id)))
    .returning();

  revalidatePath(`/${kindToRoute[chat?.kind as ChatKind]}/${chatId}`);
}

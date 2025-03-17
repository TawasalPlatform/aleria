"use server";

import { whitelist } from "@/app/auth/whitelist";
import {
  Chat,
  ChatKind,
  ChatRoles,
  chats,
  ChatUser,
  db,
  ExtendedUser,
  Model,
  nanoid,
  userSettings,
  usersToChats,
} from "@aleria/db";

import { kindToRoute } from "@/app/(main)/[team]/chats/[id]/kindToRoute";
import { auth } from "@/auth";
import { uploadObjectFile } from "@aleria/upload/src/minio";
import { and, desc, eq } from "drizzle-orm";
import { sign } from "hono/jwt";
import { sortBy } from "lodash";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function getMe(): Promise<ExtendedUser> {
  const { user } = await auth();

  if (user) {
    if (
      !user.roles.includes("whitelisted") &&
      !whitelist.includes(user.email)
    ) {
      redirect("/auth/waitlist");
    }

    if (user.teams.length < 1) redirect("/onboarding");

    return user;
  }

  redirect("/auth/sign-in");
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
    await db.transaction(async (tx) => {
      await tx.insert(chats).values({
        id,
        kind,
        name,
      });

      await tx
        .insert(usersToChats)
        .values({ chatId: id, userId: user.id, role: "chat" });
    });

    revalidatePath("/");
  } catch (error) {
    console.error("error while creating chat: ", { error });
    throw error;
  }
}

export async function saveModel(model: Model) {
  await updateSettings({ model });
}

export async function updateSettings(
  settings: Partial<typeof userSettings.$inferInsert>,
) {
  try {
    await db.update(userSettings).set({
      ...settings,
    });
  } catch (error) {
    console.error("error while setting model: ", { error });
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

      if (whitelist.includes(user.email)) {
        return { ...chat, rights: "chat" };
      }

      if (access) {
        return { ...chat, rights: access.role };
      }
    }

    redirect("/");
  } catch (error) {
    console.error("cannot get chat", { error });
    throw error;
  }
}

export async function getChatsList(limit?: number) {
  const user = await getMe();

  try {
    const joinedChatsList = (
      await db
        .select({ chats })
        .from(usersToChats)
        .where(and(eq(usersToChats.userId, user.id), eq(chats.kind, "notes")))
        .innerJoin(chats, eq(chats.id, usersToChats.chatId))
    ).map(({ chats }) => chats);

    return sortBy([...joinedChatsList], "created_at");
  } catch (error) {
    console.log("cannot get chats list", { error });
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
    console.log("cannot update chat", { error });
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
    .where(and(eq(chats.id, chatId)))
    .returning();

  revalidatePath(`/${kindToRoute[chat?.kind as ChatKind]}/${chatId}`);
}

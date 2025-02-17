import { getDocs } from "@aleria/actions/src/dataroom/list_files";
import {
  Chat,
  ChatRoles,
  chats as chatsSchema,
  datalake,
  db,
  getChat,
  getChatDocs,
  usersToChats,
} from "@aleria/db";
import {
  changeName,
  createNewChat,
  deleteChat,
  getChatsList,
  repinChat,
} from "@aleria/ws/src/notes";
import { zValidator } from "@hono/zod-validator";
import { and, desc, eq } from "drizzle-orm";
import { Hono } from "hono";
import { nanoid } from "nanoid";
import { z } from "zod";
import { whitelist } from "./auth/whitelist";

export const chats = new Hono()
  .get("/", async (c) => {
    const user = c.var.user;
    const chats = await getChatsList(user.id, 20);

    return c.json({ chats }, 200);
  })

  .delete("/", async (c) => {
    const user = c.var.user;
    const chatId = c.req.query("chatId");

    await deleteChat(chatId!, user.id);

    return c.json({
      status: "ok",
      id: chatId,
    });
  })

  .post("/", async (c) => {
    const user = c.var.user;
    const name = c.req.query("name");

    const chat = await createNewChat(name!, user.id);

    return c.json(
      {
        chat,
      },
      200,
    );
  })

  .put("/", async (c) => {
    const { name, chat: oldChat } = await c.req.json();

    const chat = await changeName(name, oldChat);

    return c.json({
      status: "ok",
      chat,
    });
  })

  .put("/pin", async (c) => {
    const user = c.var.user;
    const chatId = c.req.query("chatId");

    await repinChat(chatId!, user.id);

    return c.json({ message: "ok" }, 200);
  })

  .get(
    "/invite-token",
    zValidator("query", z.object({ role: z.string(), chatId: z.string() })),
    async (c) => {
      const user = c.var.user;
      const { role, chatId } = c.req.valid("query");

      const [chat] = await db
        .update(chatsSchema)
        .set({ inviteToken: nanoid(12), inviteRole: role as ChatRoles })
        .where(
          and(eq(chatsSchema.id, chatId!), eq(chatsSchema.userId, user.id)),
        )
        .returning();

      return c.json({ chat }, 200);
    },
  )

  .delete(
    "/:chatId/:userId",
    zValidator("param", z.object({ chatId: z.string(), userId: z.string() })),
    async (c) => {
      const user = c.var.user;
      const { userId, chatId } = c.req.valid("param");

      const chat = await db.query.chats.findFirst({
        where: and(eq(chatsSchema.userId, user.id), eq(chatsSchema.id, chatId)),
      });

      if (!chat)
        return c.json({ error: "you are not an owner of this chat" }, 403);

      const tableIds = (await getDocs(userId, chatId))
        .filter(({ kind }) => kind === "sqltable")
        .map(({ id }) => id);

      for (const id of tableIds) {
        await datalake.revokeAccess(userId, id);
      }

      await db
        .delete(usersToChats)
        .where(
          and(eq(usersToChats.userId, userId), eq(usersToChats.chatId, chatId)),
        );

      return c.json(chat, 200);
    },
  )

  .get("/:chatId", async (c) => {
    const chatId = c.req.param("chatId");

    const chat = await getChat(chatId);

    return c.json({ chat }, 200);
  })

  .get("/:chatId/active", async (c) => {
    const chatId = c.req.param("chatId");

    const docs = await getChatDocs(chatId);

    return c.json({ docs }, 200);
  })

  .get("/rights/:chatId", async (c) => {
    const user = c.var.user;
    const chatId = c.req.param("chatId") as string;

    const chat = await db.query.chats.findFirst({
      where: eq(chatsSchema.id, chatId),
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
          and(
            eq(usersToChats.userId, user.id),
            eq(usersToChats.chatId, chatId),
          ),
        );

      if (chat.userId === user.id || whitelist.includes(user.email)) {
        return c.json({ ...chat, rights: "chat" } satisfies Chat, 200);
      }

      if (access) {
        return c.json({ ...chat, rights: access.role } satisfies Chat, 200);
      }
    }

    return c.json({ message: "chat not found" }, 404);
  })

  .put("/user-role", async (c) => {
    const chatId = c.req.query("chatId");
    const userId = c.req.query("userId");
    const role = c.req.query("role") as ChatRoles;

    if (!chatId || !userId) {
      return c.json({ message: "Missing required parameters" }, 400);
    }

    await db
      .update(usersToChats)
      .set({ role })
      .where(
        and(eq(usersToChats.chatId, chatId), eq(usersToChats.userId, userId)),
      );

    return c.json({ status: "ok" }, 200);
  });

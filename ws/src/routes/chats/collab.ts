import { chats, db, upsertMessage, users, usersToChats } from "@aleria/db";
import { io } from "@aleria/ws/src/index";
import { zValidator } from "@hono/zod-validator";
import { and, eq } from "drizzle-orm";
import { Hono } from "hono";
import { z } from "zod";

import { chats as chatsSchema, datalake } from "@aleria/db";
import { getDocs } from "@aleria/ws/src/actions/dataroom/list_files";

export default new Hono()
  .post(
    "/",
    zValidator("json", z.object({ userId: z.string() })),
    zValidator("param", z.object({ chatId: z.string() })),
    async (c) => {
      const me = c.var.user;

      const { userId } = c.req.valid("json");
      const { chatId } = c.req.valid("param");

      const chat = await db.query.chats.findFirst({
        where: and(eq(chats.userId, me.id), eq(chats.id, chatId)),
      });

      if (!chat) {
        return c.json({ message: "chat not found" }, 404);
      }

      const user = await db.query.users.findFirst({
        where: eq(users.id, userId),
      });

      if (!user) {
        return c.json({ message: "user not found" }, 404);
      }

      await db
        .insert(usersToChats)
        .values({
          userId,
          chatId,
          role: "chat",
        })
        .onConflictDoNothing();

      await upsertMessage({
        chatId: null,
        role: "collab_add",
        content: JSON.stringify({
          email: user.email,
          chatName: chat.name,
          chatId,
        }),
        userId,
      });

      io.to(`user-${user.id}`).emit("collab_add", {
        email: user.email,
        chatName: chat.name,
        chatId,
        userId,
      });

      return c.json({ chat, user }, 200);
    },
  )
  .delete(
    "/",
    zValidator("json", z.object({ userId: z.string() })),
    zValidator("param", z.object({ chatId: z.string() })),
    async (c) => {
      const me = c.var.user;

      const { userId } = c.req.valid("json");
      const { chatId } = c.req.valid("param");

      const chat = await db.query.chats.findFirst({
        where: and(eq(chatsSchema.userId, me.id), eq(chatsSchema.id, chatId)),
      });

      if (!chat) return c.json({ message: "chat not found" }, 404);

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

      await upsertMessage({
        chatId: null,
        role: "collab_kick",
        content: JSON.stringify({
          email: me.email,
          chatName: chat.name,
          chatId,
        }),
        userId,
      });

      io.to(`user-${userId}`).emit("collab_kick", {
        chatName: chat.name,
        chatId,
        userId,
      });

      return c.json(chat, 200);
    },
  );

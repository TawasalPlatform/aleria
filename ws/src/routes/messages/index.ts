import {
  db,
  getChatMessages,
  getFeed,
  getMessageById,
  Model,
  replaceHistory,
  messages as schema,
} from "@aleria/db";
import { getMessages, sendMessage } from "@aleria/ws/src/chats/send";
import { io } from "@aleria/ws/src/index";
import { zValidator } from "@hono/zod-validator";
import { eq } from "drizzle-orm";
import { Hono } from "hono";
import { z } from "zod";

export const messages = new Hono()

  .get("/:chatId?", async (c) => {
    const chatId = c.req.param("chatId");

    const user = c.var.user;

    if (chatId) {
      return c.json({
        messages: await getChatMessages(chatId),
      });
    }

    return c.json({
      messages: await getFeed(user.id),
    });
  })

  .post(
    "/:chatId?",
    zValidator(
      "json",
      z.object({
        content: z.string(),
        model: z.custom<Model>().default("aleria"),
        attachments: z.string().array().optional(),
      }),
    ),

    async (c) => {
      const { content, model, attachments } = c.req.valid("json");
      const { chatId } = c.req.param();
      const user = c.var.user;

      await sendMessage({
        chatId,
        content,
        role: "user",
        user,
      });
    },
  )

  // double messages because we have already /:chatId lol ↑
  .get("/messages/:messageId", async (c) => {
    const messageId = c.req.param("messageId");
    const message = await getMessageById(messageId);

    if (!message) {
      return c.json({ status: "error", error: "message not found" }, 404);
    }

    console.log({ message });

    return c.json({ message });
  })

  .put(
    "/:messageId",
    zValidator(
      "json",
      z.object({
        content: z.string(),
      }),
    ),
    async (c) => {
      const messageId = c.req.param("messageId");
      if (!messageId) {
        return c.json(
          { status: "error", error: "messageId not provided" },
          400,
        );
      }

      const { content } = c.req.valid("json");

      const existingMessage = await getMessageById(messageId);
      if (!existingMessage) {
        return c.json(
          { status: "error", error: "message does not exist" },
          404,
        );
      }
      if (existingMessage.role !== "user") {
        return c.json(
          { status: "error", error: "cannot edit non user message" },
          400,
        );
      }

      const messages = await getMessages(
        existingMessage.chatId,
        existingMessage.userId!,
      );
      const existingMessageIndex = messages.findIndex(
        (message) => message.id === messageId,
      );
      const sliced = messages.slice(existingMessageIndex);
      await replaceHistory(sliced);

      await sendMessage({
        chatId: existingMessage.chatId,
        content,
        role: "user",
        user: c.var.user,
      });

      return c.json({
        status: "ok",
      });
    },
  )
  .delete("/:messageId", async (c) => {
    const messageId = c.req.param("messageId");

    if (!messageId) {
      return c.json({ status: "error", error: "messageId not provided" }, 400);
    }

    const [message] = await db
      .update(schema)
      .set({ archived: true })
      .where(eq(schema.id, messageId))
      .returning();

    io.to(`user-${c.var.user.id}`).emit("message_removed", {
      id: messageId,
      chatId: message.chatId,
    });

    return c.json({
      status: "ok",
    });
  });

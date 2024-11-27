import {
  getChatMessages,
  getFeed,
  getMessageById,
  nanoid,
  replaceHistory,
} from "@aleria/db";
import { uploadObjectStream } from "@aleria/upload/src/minio";
import { getMessages, sendMessage } from "@aleria/ws/src/chats/send";
import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import { z } from "zod";
import { apiLogger } from "../../logger";

const logger = apiLogger();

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
        kind: z
          .enum(["dataroom", "meeting", "workspace", "notes", "books", "mail"])
          .nullable(),
        model: z.enum([
          "aleria",
          "llama",
          "qwen2_5",
          "aleria_th",
          "aleria_voice",
        ]),
        attachments: z.string().array().optional(),
      }),
    ),

    async (c) => {
      const { content, model, attachments, kind } = c.req.valid("json");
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

  // deprecated
  .post("/attachment", async (c) => {
    const body = await c.req.parseBody();
    const file = body["attachment"] as File;
    console.log(body, typeof file); // File | string
    if (!file) {
      return c.json({ error: "file not provided" }, 400);
    }

    const filePath = `${c.var.user.id}/${nanoid(32)}-${file.name}`;
    await uploadObjectStream({
      bucket: "images",
      file,
      filePath,
    });

    return c.json({
      result: `${process.env.NEXT_PUBLIC_JOBS_API_URL}/images/${encodeURIComponent(filePath)}`,
    });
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
  );

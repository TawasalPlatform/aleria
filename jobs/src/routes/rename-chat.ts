import { createChatName } from "@aleria/jobs/src/create_chat_name";
import "@aleria/jobs/src/jobs";

import { Hono } from "hono";

const rename_chat = new Hono();

rename_chat.post("/", async (c) => {
  const { messageId, chatId, userId } = await c.req.json();

  const jobRun = await createChatName.invoke({
    messageId,
    chatId,
    userId,
  });

  return c.json({ result: "ok", data: jobRun });
});

export default rename_chat;

import { summarizeHistoryManually } from "@aleria/jobs/src/summarize-history";

import { Hono } from "hono";

const summarize = new Hono();

summarize.post("/:userId", async (c) => {
  const userId = c.req.param("userId");
  const { messageIds, chatId } = await c.req.json();

  const jobRun = await summarizeHistoryManually.invoke({
    messageIds,
    userId,
    chatId,
  });

  return c.json({ result: "ok", data: jobRun });
});

export default summarize;

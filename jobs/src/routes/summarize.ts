import { summarizeHistoryManually } from "@aleria/jobs/src/summarize-history";

import { Hono } from "hono";

export const summarize = new Hono();

summarize.post("/:userId", async (c) => {
  const userId = c.req.param("userId");
  const { messageIds } = await c.req.json();

  const jobRun = await summarizeHistoryManually.invoke({
    userId,
    messageIds,
  });

  return c.json({ result: "ok", data: jobRun });
});

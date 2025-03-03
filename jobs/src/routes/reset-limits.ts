import "@aleria/jobs/src/jobs";
import { resetMessagesLimit } from "@aleria/jobs/src/jobs";

import { Hono } from "hono";

const reset_limits = new Hono();

reset_limits.post("/", async (c) => {
  const { userId } = await c.req.json();

  const jobRun = await resetMessagesLimit.invoke({
    userId,
  });

  return c.json({ result: "ok", data: jobRun });
});

export default reset_limits;

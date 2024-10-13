import "@aleria/jobs/src/jobs";
import { summarizeLoadUrl } from "@aleria/jobs/src/load-url-summarize";

import { Hono } from "hono";

const load_url = new Hono();

load_url.post("/", async (c) => {
  const { messageId } = await c.req.json();

  const jobRun = await summarizeLoadUrl.invoke({
    messageId,
  });

  return c.json({ result: "ok", data: jobRun });
});

export default load_url;

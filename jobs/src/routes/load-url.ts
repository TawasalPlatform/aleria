import "@/src/jobs";
import "dotenv/config";
import { Hono } from "hono";
import { summarizeLoadUrl } from "../jobs/load-url/job";

const load_url = new Hono();

load_url.post("/", async (c) => {
  const { messageId } = await c.req.json();

  const jobRun = await summarizeLoadUrl.invoke({
    messageId,
  });

  return c.json({ result: "ok", data: jobRun });
});

export default load_url;

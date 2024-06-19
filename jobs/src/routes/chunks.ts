import "@/src/jobs";
import { summarizeContent } from "@/src/jobs";
import "dotenv/config";
import { Hono } from "hono";

const chunks = new Hono();

chunks.post("/:agent", async (c) => {
  const agentId = c.req.param("agent");
  const transcript = await c.req.json();
  const jobRun = await summarizeContent.invoke({
    agentId: agentId,
    transcript: transcript,
  });
  return c.json({ result: "ok", data: jobRun });
});

export default chunks;

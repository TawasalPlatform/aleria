import "@/src/jobs";
import "dotenv/config";
import { Hono } from "hono";

const chunks = new Hono();

chunks.post("/:chat", async (c) => {
  const chatId = c.req.param("chat");
  const transcript = await c.req.json();
  // const jobRun = await summarizeContent.invoke({
  //   transcript: transcript,
  // });
  // return c.json({ result: "ok", data: jobRun });
});

export default chunks;

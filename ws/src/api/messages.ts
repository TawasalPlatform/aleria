import { getFeed, nanoid } from "@aleria/db";
import { uploadObjectFile } from "@aleria/upload/src/minio";
import { Hono } from "hono";
import { apiLogger } from "../logger";

const logger = apiLogger();
const messages = new Hono();

messages.get("/", async (c) => {
  try {
    const user = c.var.user;

    const messages = await getFeed(user.id);

    logger.debug("list messages", { user, messages });
    return c.json({
      messages,
      status: "ok",
    });
  } catch (e) {
    logger.error("messages list error error", { e });
    return c.json({ status: "error", e });
  }
});

messages.post("/attachment", async (c) => {
  const body = await c.req.parseBody();
  const file = body["attachment"] as File;
  console.log(body, typeof file); // File | string
  if (!file) {
    return c.json({ error: "file not provided" });
  }

  const filePath = `${c.var.user.id}/${nanoid(32)}-${file.name}`;
  await uploadObjectFile({
    bucket: "images",
    file,
    filePath,
  });

  return c.json({
    result: `${process.env.NEXT_PUBLIC_JOBS_API_URL}/images/${encodeURIComponent(filePath)}`,
  });
});

export default messages;

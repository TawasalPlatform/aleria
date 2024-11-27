import { uploadObjectBlob } from "@/minio";
import { Hono } from "hono";

const audio = new Hono();

audio.post("/chunks/:chatId", async (c) => {
  const { chatId } = c.req.param();
  const stream = await c.req.blob();

  try {
    await uploadObjectBlob(
      "audiorecordings",
      `${chatId}/${Date.now()}.webm`,
      stream,
    );

    return c.json({ ok: true });
  } catch (e) {
    return c.json({ error: true });
  }
});

export default audio;

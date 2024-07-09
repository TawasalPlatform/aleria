import { Hono } from "hono";
import { loadUrl } from "./action";

export const url = new Hono();

url.post("/", async (c) => {
  const actionParams = await c.req.json();
  console.log({ actionParams });

  try {
    await loadUrl(actionParams);
  } catch (err) {
    console.error("error loading url: ", { err });
  }

  return c.json({ result: "ok", data: "ok" });
});

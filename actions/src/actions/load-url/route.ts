import { Hono } from "hono";
import { loadUrl } from "./action";

export const url = new Hono();

url.post("/", async (c) => {
  const actionParams = await c.req.json();
  console.log({ actionParams });

  const result = await loadUrl(actionParams);
  console.error("error loading url: ", { result });

  return c.json({ result: "ok", data: result });
});

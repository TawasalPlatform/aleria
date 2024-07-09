import { Hono } from "hono";
import { retrieveFiles } from "./action";

export const retrieve = new Hono();

retrieve.post("/", async (c) => {
  const actionParams = await c.req.json();

  try {
    await retrieveFiles(actionParams);
  } catch (err) {
    console.error("error retrieving files: ", { err });
  }

  return c.json({ result: "ok", data: "ok" });
});

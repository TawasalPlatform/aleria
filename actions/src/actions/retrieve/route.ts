import { Hono } from "hono";
import { retrieveFiles } from "./action";

export const retrieve = new Hono();

retrieve.post("/", async (c) => {
  const actionParams = await c.req.json();

  const result = await retrieveFiles(actionParams);
  console.log("retrieving files result: ", { result });

  return c.json({ result: "ok", data: result });
});

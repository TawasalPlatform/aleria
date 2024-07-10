import { sqlQuery } from "@/src/actions/sql-query/action";
import { Hono } from "hono";

export const sql = new Hono();

sql.post("/", async (c) => {
  const actionParams = await c.req.json();

  const result = await sqlQuery(actionParams);
  console.error("error performing sql query", { result });

  return c.json({ result: "ok", data: result });
});

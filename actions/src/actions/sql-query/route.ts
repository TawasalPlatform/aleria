import { sqlQuery } from "@/src/actions/sql-query/action";
import { Hono } from "hono";

export const sql = new Hono();

sql.post("/", async (c) => {
  const actionParams = await c.req.json();

  const result = await sqlQuery(actionParams);
  console.log("performing sql query result: ", { result });

  return c.json({ result: "ok", data: result });
});

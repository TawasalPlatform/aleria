import { sqlQuery } from "@/src/actions/sql-query/action";
import { Hono } from "hono";

export const sql = new Hono();

sql.post("/", async (c) => {
  const actionParams = await c.req.json();

  try {
    await sqlQuery(actionParams);
  } catch (err) {
    console.error("error performing sql query", { err });
  }

  return c.json({ result: "ok", data: "ok" });
});

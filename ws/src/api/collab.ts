import { Hono } from "hono";

export const collab = new Hono().post("/join", async (c) => {
  const { token } = await c.req.json<{
    token: string;
  }>();
  const user = c.var.user;
});

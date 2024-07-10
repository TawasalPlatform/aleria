import { Hono } from "hono";
import { sendEmail } from "./action";

export const email = new Hono();

email.post("/", async (c) => {
  const actionParams = await c.req.json();

  const result = await sendEmail(actionParams);
  console.error("error sending email: ", { result });
  return c.json({ result: "ok", data: result });
});

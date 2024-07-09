import { Hono } from "hono";
import { sendEmail } from "./action";

export const email = new Hono();

email.post("/", async (c) => {
  const actionParams = await c.req.json();

  try {
    await sendEmail(actionParams);
  } catch (err) {
    console.error("error sending email: ", { err });
  }
  return c.json({ result: "ok", data: "ok" });
});

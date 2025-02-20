import { report } from "@aleria/db";
import "@aleria/jobs/src/jobs";

import { Hono } from "hono";

const update_email_status = new Hono();

update_email_status.post("/onboarding", async (c) => {
  const { type, data } = await c.req.json();
  const email = data?.to[0];

  if (type === "email.delivery_delayed")
    await report(
      `email delivery delayed for ${email}`,
    );

  if (type === "email.bounced") {
    await report(
      `email delivery bounced for ${email} \n cause: ${data?.bounce?.message}`,
    );
  }

  return c.json({ result: "ok" });
});

export default update_email_status;

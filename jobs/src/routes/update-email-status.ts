import { db, getSubByOwner, report, subscriptions } from "@aleria/db";
import "@aleria/jobs/src/jobs";

import { Hono } from "hono";

const update_email_status = new Hono();

update_email_status.post("/onboarding", async (c) => {
  const { type, data } = await c.req.json();
  const email = data?.to[0];
  const sub = await getSubByOwner(email);

  if (type === "email.delivery_delayed" && !sub?.emailBounced)
    await report(
      `email delivery delayed for ${email}\nsubscriptionId: \`${sub?.id}\``,
    );
  await db.update(subscriptions).set({ emailBounced: true });

  if (type === "email.bounced" && !sub?.emailBounced) {
    await report(
      `❗️ email delivery bounced for ${email}\nsubscriptionId: \`${sub?.id}\`\n\ncause: ${data?.bounce?.message}`,
    );
    await db.update(subscriptions).set({ emailBounced: true });
  }

  return c.json({ result: "ok" });
});

export default update_email_status;

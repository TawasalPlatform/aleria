import { db, getSubByOwner, report, subscriptions } from "@aleria/db";
import "@aleria/jobs/src/jobs";
import { eq } from "drizzle-orm";
import { Hono } from "hono";
import { Resend } from "resend";

const resend = new Resend("re_FYicP8ec_PEv72Jkbk61JYuJ2K5QYjZVV");
const update_email_status = new Hono();

update_email_status.post("/onboarding", async (c) => {
  const { type, data } = await c.req.json();
  const email = data?.to[0];
  const sub = await getSubByOwner(email);

  if (sub) {
    if (type === "email.delivery_delayed" && !sub?.emailBounced) {
      await report(
        `email delivery delayed for ${email}\nsubscriptionId: \`${sub?.id}\``,
      );
    }

    if (type === "email.bounced" && !sub?.emailBounced) {
      const reportMessage = `❗️ email delivery bounced for ${email}\nsubscriptionId: \`${sub?.id}\`\n\ncause: ${data?.bounce?.message}`;

      await report(reportMessage);

      await db
        .update(subscriptions)
        .set({ emailBounced: true })
        .where(eq(subscriptions.id, sub.id));

      if (sub?.source === "e&") {
        await resend.emails.send({
          from: "aleria support <aleria@support.aleria.com>",
          replyTo: "support@aleria.com",
          to: ["razabbas@eand.com"],
          cc: ["raneb@eand.com"],
          subject: `‼️ email delivery bounced for ${email}`,
          html: reportMessage.replaceAll("\n", "<br />"),
        });
      }
    }

    return c.json({ result: "ok" });
  }
  return c.json({ result: "user not found" });
});

export default update_email_status;

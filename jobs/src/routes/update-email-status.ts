import {
  db,
  getSubByOwner,
  getUserByEmail,
  report,
  subscriptions,
  usersToTeams,
} from "@aleria/db";
import "@aleria/jobs/src/jobs";
import { eq } from "drizzle-orm";

import { Hono } from "hono";

async function getMemberSub(id: string) {
  const [sub] = await db
    .select({ id: subscriptions.id, emailBounced: subscriptions.emailBounced })
    .from(usersToTeams)
    .innerJoin(subscriptions, eq(subscriptions.teamId, usersToTeams.teamId))
    .where(eq(usersToTeams.userId, id));
  return sub;
}

const update_email_status = new Hono();

update_email_status.post("/onboarding", async (c) => {
  const { type, data } = await c.req.json();
  const email = data?.to[0];
  const user = await getUserByEmail(email);

  if (user) {
    const sub = (await getSubByOwner(email)) || (await getMemberSub(user.id));

    if (type === "email.delivery_delayed" && !sub?.emailBounced) {
      await report(
        `email delivery delayed for ${email}\nsubscriptionId: \`${sub?.id}\``,
      );
      await db
        .update(subscriptions)
        .set({ emailBounced: true })
        .where(eq(subscriptions.id, sub.id));
    }

    if (type === "email.bounced" && !sub?.emailBounced) {
      await report(
        `❗️ email delivery bounced for ${email}\nsubscriptionId: \`${sub?.id}\`\n\ncause: ${data?.bounce?.message}`,
      );
      await db
        .update(subscriptions)
        .set({ emailBounced: true })
        .where(eq(subscriptions.id, sub.id));
    }

    return c.json({ result: "ok" });
  }
  return c.json({ result: "user not found" });
});

export default update_email_status;

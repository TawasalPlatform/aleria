import { db, emailIntegrations } from "@aleria/db";
import { downloadMessagesFromGmail } from "@aleria/jobs/src/jobs";
import { eq } from "drizzle-orm";
import { Hono } from "hono";
// import { sendEmails } from "../jobs/email/send";

const email = new Hono();

email.get("/:id", async (c) => {
  return c.json({ ok: true, id: c.req.param("id") });
});

email.post("/:id", async (c) => {
  const id = c.req.param("id");

  const [{ token }] = await db
    .select({
      token: emailIntegrations.token,
    })
    .from(emailIntegrations)
    .where(eq(emailIntegrations.id, id));

  if (!token) {
    return c.json({ error: "no credentials found" }, 403);
  }

  try {
    const jobId = await downloadMessagesFromGmail.invoke({
      id,
    });

    console.log({ jobId });

    return c.json({ ok: true, jobId });
  } catch (e) {
    console.error(e);

    return c.json({ error: "error starting download emails job" }, 500);
  }
});

email.post("/send", async (c) => {
  const body = await c.req.json<{
    userId: string;
    data: {
      to: string;
      text: string;
    }[];
  }>();

  try {
    console.log("register sending job");

    // await sendEmails.invoke(body);

    c.status(200);
    return c.json({ ok: true });
  } catch (e) {
    c.status(500);
    return c.json({ error: "error starting send email job" });
  }
});

export default email;

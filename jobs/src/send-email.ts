import { db, emailIntegrations } from "@aleria/db";
import { sendEmail as writeEmail } from "@aleria/jobs/src/email-sender";
import { client } from "@aleria/jobs/src/trigger";
import { invokeTrigger } from "@trigger.dev/sdk";
import { eq } from "drizzle-orm";
import { z } from "zod";

const sendEmail = client.defineJob({
  id: "send-email",
  name: "send email",
  version: "0.0.0",
  trigger: invokeTrigger({
    schema: z.object({
      userId: z.string(),
      to: z.string(),
      from: z.string(),
      subject: z.string(),
      text: z.string(),
      html: z.string().optional(),
    }),
  }),
  run: async (payload, io) => {
    await io.logger.info("Hello email");

    try {
      const [emailIntegration] = await db
        .select()
        .from(emailIntegrations)
        .where(eq(emailIntegrations.userId, payload.userId));

      if (emailIntegration && emailIntegration.service === "gmail") {
        await writeEmail({
          service: "google",
          payload: {
            accessToken: emailIntegration.token,
            to: [payload.to],
            from: payload.from,
            subject: payload.subject,
            text: payload.text,
            html: payload.html,
          },
        });
      } else {
        await writeEmail({
          service: "resend",
          payload: {
            to: [payload.to],
            from: payload.from,
            subject: payload.subject,
            text: payload.text,
            html: payload.html,
          },
        });
      }
    } catch (error) {
      await io.logger.error("Error when sending email: ");
    }
  },
});

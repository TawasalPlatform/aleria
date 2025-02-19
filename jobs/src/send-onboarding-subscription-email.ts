import { db, subscriptions } from "@aleria/db";
import { client } from "@aleria/jobs/src/trigger";
import { sendInvite } from "@aleria/ws/src/routes/subscriptions/invite";
import { invokeTrigger } from "@trigger.dev/sdk";
import { eq } from "drizzle-orm";
import { z } from "zod";

const sendOnboardingEmail = client.defineJob({
  id: "send-onboarding-subscription-email",
  name: "send onboarding email",
  version: "0.0.0",
  trigger: invokeTrigger({
    schema: z.object({
      subscriptionId: z.string(),
    }),
  }),
  run: async (payload, io) => {
    const { subscriptionId } = payload;
    try {
      const [subscription] = await db
        .select()
        .from(subscriptions)
        .where(eq(subscriptions.id, subscriptionId));
        
      const inviteLink = `${process.env.PUBLIC_URL}/onboarding/welcome/${subscription.id}`;

      await sendInvite(
        subscription.email,
        inviteLink,
        subscription.planId,
        "e&",
      );
    } catch (error) {
      await io.logger.error("error sending email: ");
    }
  },
});

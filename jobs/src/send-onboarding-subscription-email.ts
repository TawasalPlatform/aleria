import {
  getSubscription,
  getUserById,
  nanoid,
  report,
  updateSentEmailsCount,
} from "@aleria/db";
import { client } from "@aleria/jobs/src/trigger";
import { sendReport } from "@aleria/ws/src/routes/auth/report";
import { sendInvite } from "@aleria/ws/src/routes/subscriptions/invite";
import { invokeTrigger } from "@trigger.dev/sdk";
import { z } from "zod";

export const sendOnboardingEmail = client.defineJob({
  id: "send-onboarding-subscription-email",
  name: "send onboarding email",
  version: "0.0.0",
  trigger: invokeTrigger({
    schema: z.object({
      planId: z.string(),
      source: z.string(),
      inviteLink: z.string(),
      email: z.string(),
      subscriptionId: z.string(),
      userId: z.string().optional(),
      me: z.string().optional(),
    }),
  }),
  onFailure: async (run) => {
    const { email } = run.invocation.payload;
    const { organization, project, job } = run;
    const error = run.error.message;
    const jobLink = `${process.env.NEXT_PUBLIC_TRIGGER_API_URL}/orgs/${organization.slug}/projects/${project.slug}/jobs/${job.id}/runs/${run.id}`;

    await report(
      `error sending onboarding email to \`${email}\`: \n ${error} \n link: ${jobLink}`,
    );
  },
  run: async (payload, io, context) => {
    const { email, inviteLink, planId, source, me, subscriptionId, userId } =
      payload;
    const { organization, project, job, run } = context;

    const jobLink = `${process.env.NEXT_PUBLIC_TRIGGER_API_URL}/orgs/${organization.slug}/projects/${project.slug}/jobs/${job.id}/runs/${run.id}`;
    const subscription = await getSubscription(subscriptionId);
    const user = await getUserById(userId);
    const emailsSentCount = Number(subscription?.emailsSentCount);

    if (subscription.emailBounced) {
      return await io.logger.debug("onboarding email bounced");
    }
    if (subscription.canceled || subscription.suspended) {
      return await io.logger.debug("subscription canceled or suspended");
    }
    if (subscription.teamId) {
      return await io.logger.debug("subscription already activated");
    }

    if (emailsSentCount >= 3) {
      return await report(
        `🚨 ${email} didn't accept invite after 3 attempts \n ${jobLink}`,
      );
    }

    if (emailsSentCount > 0) {
      await io.wait(`wait for resend`, 24 * 60 * 60);
    }

    const res = await io.runTask(`send onboarding invite email`, async () => {
      return (await sendInvite(email, inviteLink, planId, source)) as any;
    });

    if (res?.error) {
      throw res?.error;
    }

    if (emailsSentCount === 0) {
      await io.runTask("send monitoring report", async () => {
        const message =
          source === "own"
            ? `✅ approved ${email} with subscription ${planId} and ${subscription.quantity} members by ${me}`
            : `✅ new e& ${planId} subscription added for ${email} with ${subscription.quantity} members`;

        await sendReport({
          message,
          jobLink,
          user,
        });
        return message;
      });
    }

    await updateSentEmailsCount(subscriptionId, emailsSentCount + 1);

    await sendOnboardingEmail.invoke(`resend email ${nanoid()}`, {
      email,
      inviteLink,
      planId,
      source,
      me,
      subscriptionId,
      userId,
    });
  },
});

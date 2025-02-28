import {
  getSubByOwner,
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
      email: z.string(),
      source: z.string().optional(),
      me: z.string().optional(),
      isResent: z.boolean().optional(),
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
    const { email, me, source, isResent } = payload;
    const { organization, project, job, run } = context;

    const subscription = await getSubByOwner(email);
    const emailsSentCount = Number(subscription?.emailsSentCount);
    const inviteLink = `${process.env.PUBLIC_URL}/onboarding/welcome/${subscription?.id}`;
    const jobLink = `${process.env.NEXT_PUBLIC_TRIGGER_API_URL}/orgs/${organization.slug}/projects/${project.slug}/jobs/${job.id}/runs/${run.id}`;

    if (!subscription) {
      return await io.logger.debug("subscription not found");
    }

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
      return (await sendInvite(
        email,
        inviteLink,
        subscription?.planId,
        source || "own",
      )) as any;
    });

    if (res?.error) {
      throw res?.error;
    }

    if (emailsSentCount === 0 && !isResent) {
      await io.runTask("send monitoring report", async () => {
        const message =
          source === "own"
            ? `✅ approved ${email} with subscription ${subscription?.planId} and ${subscription?.quantity} members by ${me}`
            : `✅ new e& ${subscription?.planId} subscription added for ${email} with ${subscription?.quantity} members`;

        await sendReport({
          message,
          jobLink,
          email,
        });
        return message;
      });
    }

    await updateSentEmailsCount(subscription?.id, emailsSentCount + 1);

    await sendOnboardingEmail.invoke(`resend email ${nanoid()}`, {
      email,
      me,
    });
  },
});

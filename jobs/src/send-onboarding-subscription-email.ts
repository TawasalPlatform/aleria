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
import dns from "dns";
import isValidEmail from "is-valid-email";
import nodemailer from "nodemailer";
import util from "util";
import { z } from "zod";

const resolveMx = util.promisify(dns.resolveMx);

async function getMXRecords(domain: string): Promise<string[] | null> {
  const records = await resolveMx(domain);

  return records.map((record) => record.exchange);
}

async function checkSMTP(email: string, mxRecord: string): Promise<boolean> {
  const transporter = nodemailer.createTransport({
    host: mxRecord,
    port: 25,
    secure: false,
  });

  return await transporter.verify();
}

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
      `error sending onboarding email to \`${email}\`:\n${error}\n\n[job link](${jobLink})`,
    );
  },
  run: async (payload, io, context) => {
    const { email, me, source, isResent } = payload;
    const { organization, project, job, run } = context;

    if (!isValidEmail(email)) {
      throw new Error("invalid email syntax");
    }

    const subscription = await getSubByOwner(email);
    const emailsSentCount = Number(subscription?.emailsSentCount);
    const inviteLink = `${process.env.PUBLIC_URL}/onboarding/welcome/${subscription?.id}`;
    const jobLink = `${process.env.NEXT_PUBLIC_TRIGGER_API_URL}/orgs/${organization.slug}/projects/${project.slug}/jobs/${job.id}/runs/${run.id}`;

    const mxRecords = await io.runTask(
      `get mx records for ${email}`,
      async () => {
        const domain = email.split("@")[1];

        return await getMXRecords(domain);
      },
    );

    if (!mxRecords || mxRecords.length === 0) {
      throw new Error("no MX records found for the domain");
    }

    const mailnjoyChecker = await io.runTask(
      `verify ${email} with Mailnjoy`,
      async () => {
        const res = await fetch(
          "https://api.mailnjoy.com/v1/unitary/?type=simple",
          {
            method: "POST",
            headers: {
              "mailnjoy-id":
                "Pa2wkqtKG9otca2xshJion40qiKE5u7gqFPl2Wsbhuz8A2QB3TP6ozT1bKof2vSApQKaNtzBU4RZweMp",
              "mailnjoy-secret":
                "LyMUqHdwQ9B9j39RWtWCyVGPFNSBb6a63mqBQUgKSjsl1EI8P8ZJLX24bK3xvsAhmrsHhHWrQ7KoMUmd",
              "Content-Type": "text/plain",
            },
            body: email,
          },
        );

        if (!res.ok) {
          throw new Error(`HTTP ${res.status}, ${await res.text()}`);
        }

        return await res.json();
      },
    );

    if (mailnjoyChecker.unitaryCheck.status !== "VALID") {
      throw new Error("email verification failed via Mailnjoy");
    }

    if (!subscription) {
      throw new Error("subscription not found");
    }

    if (subscription.emailBounced) {
      throw new Error("onboarding email bounced");
    }

    if (subscription.canceled || subscription.suspended) {
      throw new Error("subscription canceled or suspended");
    }

    if (subscription.teamId) {
      throw new Error("subscription already activated");
    }

    if (emailsSentCount >= 3) {
      throw new Error("didn't accept invite after 3 attempts");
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
